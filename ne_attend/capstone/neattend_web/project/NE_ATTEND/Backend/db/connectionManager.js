const mongoose = require('mongoose');
const EventEmitter = require('events');

const cloudUri = process.env.MONGODB_URI;
const localUri = process.env.LOCAL_MONGODB_URI || 'mongodb://127.0.0.1:27017/neattend_local';

const connectivity = new EventEmitter();

const state = {
  cloud: {
    uri: cloudUri,
    status: 'disconnected',
    connection: null,
    lastError: null,
  },
  local: {
    uri: localUri,
    status: 'disconnected',
    connection: null,
    lastError: null,
  },
  registeredModels: new Map(),
};

const trackedSchemas = new WeakSet();

function shouldQueue(name, connection) {
  return (
    name !== 'SyncChange' &&
    connection &&
    state.local.connection &&
    connection === state.local.connection &&
    !isCloudOnline()
  );
}

async function enqueueChange(change) {
  try {
    const { queueChange } = require('../services/syncQueue');
    await queueChange(change);
  } catch (error) {
    console.error('Failed to enqueue sync change:', error);
  }
}

function attachSyncPlugin(name, schema) {
  if (trackedSchemas.has(schema) || name === 'SyncChange') {
    return;
  }
  trackedSchemas.add(schema);

  schema.post('save', { document: true, query: false }, async function(doc, next) {
    try {
      const conn = doc.constructor.db;
      if (shouldQueue(name, conn)) {
        await enqueueChange({
          modelName: name,
          operation: 'save',
          payload: {
            doc: doc.toObject({ depopulate: true, getters: false, virtuals: false }),
            op: 'save',
          },
        });
      }
    } catch (err) {
      console.error('Sync save hook failed:', err);
    }
    next();
  });

  schema.post('insertMany', async function(result, next) {
    try {
      const docs = Array.isArray(result) ? result : [];
      const conn = this.db ? this.db : (docs[0] && docs[0].constructor.db);
      if (shouldQueue(name, conn)) {
        for (const doc of docs) {
          await enqueueChange({
            modelName: name,
            operation: 'save',
            payload: {
              doc: doc.toObject({ depopulate: true, getters: false, virtuals: false }),
              op: 'insertMany',
            },
          });
        }
      }
    } catch (err) {
      console.error('Sync insertMany hook failed:', err);
    }
    if (typeof next === 'function') next();
  });

  const queryOps = [
    'findOneAndUpdate',
    'findByIdAndUpdate',
    'updateOne',
    'updateMany',
    'findOneAndDelete',
    'findByIdAndDelete',
    'deleteOne',
    'deleteMany',
  ];

  queryOps.forEach((op) => {
    schema.post(op, async function(result, next) {
      try {
        const model = this.model || (result && result.constructor && result.constructor.model);
        const conn = model ? model.db : null;
        if (shouldQueue(name, conn)) {
          const filter = typeof this.getFilter === 'function' ? this.getFilter() : this._conditions;
          const update = typeof this.getUpdate === 'function' ? this.getUpdate() : this._update;
          const options = typeof this.getOptions === 'function' ? this.getOptions() : this.options;
          const action = op.startsWith('delete') ? 'delete' : 'update';
          await enqueueChange({
            modelName: name,
            operation: action,
            payload: {
              filter,
              update,
              options,
              op,
            },
          });
        }
      } catch (err) {
        console.error(`Sync ${op} hook failed:`, err);
      }
      if (typeof next === 'function') next();
    });
  });
}

function createConnection(uri, label) {
  if (!uri) {
    state[label].status = 'disabled';
    return null;
  }

  const conn = mongoose.createConnection(uri, {
    serverSelectionTimeoutMS: 4000,
    maxPoolSize: 5,
  });

  conn.on('connected', () => {
    state[label].status = 'connected';
    state[label].lastError = null;
    connectivity.emit(`${label}:connected`, conn);
    connectivity.emit('status', getStatus());
  });

  conn.on('disconnected', () => {
    state[label].status = 'disconnected';
    connectivity.emit(`${label}:disconnected`);
    connectivity.emit('status', getStatus());
  });

  conn.on('error', (err) => {
    state[label].status = 'error';
    state[label].lastError = err;
    connectivity.emit(`${label}:error`, err);
    connectivity.emit('status', getStatus());
  });

  return conn;
}

function ensureConnections() {
  if (!state.cloud.connection && cloudUri) {
    state.cloud.connection = createConnection(cloudUri, 'cloud');
  }

  if (!state.local.connection && localUri) {
    state.local.connection = createConnection(localUri, 'local');
  }
}

function registerModel(name, schema) {
  ensureConnections();

  if (state.registeredModels.has(name)) {
    return state.registeredModels.get(name);
  }

  attachSyncPlugin(name, schema);

  const models = { schema };

  if (state.cloud.connection) {
    models.cloud = state.cloud.connection.model(name, schema);
  }

  if (state.local.connection) {
    models.local = state.local.connection.model(name, schema);
  }

  state.registeredModels.set(name, models);
  return models;
}

function getStatus() {
  return {
    cloud: { ...state.cloud, connection: undefined },
    local: { ...state.local, connection: undefined },
  };
}

function getCloudConnection() {
  ensureConnections();
  return state.cloud.connection;
}

function getLocalConnection() {
  ensureConnections();
  return state.local.connection;
}

function isCloudOnline() {
  return state.cloud.status === 'connected';
}

function getActiveConnection() {
  ensureConnections();
  return isCloudOnline() && state.cloud.connection
    ? state.cloud.connection
    : state.local.connection;
}

function getRegisteredModel(name, target = 'active') {
  const entry = state.registeredModels.get(name);
  if (!entry) return null;

  if (target === 'cloud') return entry.cloud;
  if (target === 'local') return entry.local;

  const active = getActiveConnection();
  if (active === state.cloud.connection && entry.cloud) {
    return entry.cloud;
  }
  return entry.local || entry.cloud || null;
}

module.exports = {
  registerModel,
  getCloudConnection,
  getLocalConnection,
  getActiveConnection,
  isCloudOnline,
  getStatus,
  connectivity,
  getRegisteredModel,
};

