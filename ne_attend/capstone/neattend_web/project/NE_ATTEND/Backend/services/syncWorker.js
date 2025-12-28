const {
  connectivity,
  isCloudOnline,
  getRegisteredModel,
  getCloudConnection,
} = require('../db/connectionManager');
const { getModel } = require('./dataStore');
const {
  claimNext,
  markSynced,
  markFailed,
} = require('./syncQueue');

let processing = false;
let initialized = false;

function ensureCloudModel(modelName) {
  // Ensure registration via proxy loader
  getModel(modelName);
  const model = getRegisteredModel(modelName, 'cloud');
  if (!model) return null;
  const ready =
    model.db && typeof model.db.readyState === 'number'
      ? model.db.readyState === 1
      : true;
  return ready ? model : null;
}

async function replaySave(change) {
  const cloudModel = ensureCloudModel(change.modelName);
  if (!cloudModel) {
    throw new Error(`No cloud model available for ${change.modelName}`);
  }

  const docPayload = (change.payload && change.payload.doc) || {};
  if (!docPayload._id) {
    throw new Error(`Cannot sync ${change.modelName} without _id`);
  }

  await cloudModel.updateOne(
    { _id: docPayload._id },
    docPayload,
    { upsert: true, setDefaultsOnInsert: true }
  );
}

async function replayUpdate(change) {
  const cloudModel = ensureCloudModel(change.modelName);
  if (!cloudModel) {
    throw new Error(`No cloud model available for ${change.modelName}`);
  }

  const payload = change.payload || {};
  const filter = payload.filter || {};
  const update = payload.update || {};
  const options = payload.options || {};
  const op = payload.op || 'updateOne';

  if (['findOneAndUpdate', 'findByIdAndUpdate'].includes(op)) {
    await cloudModel.findOneAndUpdate(filter, update, { ...options, upsert: options.upsert ?? true });
  } else if (['updateMany', 'updateOne'].includes(op)) {
    await cloudModel[op](filter, update, options);
  } else {
    await cloudModel.updateOne(filter, update, options);
  }
}

async function replayDelete(change) {
  const cloudModel = ensureCloudModel(change.modelName);
  if (!cloudModel) {
    throw new Error(`No cloud model available for ${change.modelName}`);
  }

  const payload = change.payload || {};
  const filter = payload.filter || {};
  const op = payload.op || 'deleteOne';

  if (['findOneAndDelete', 'findByIdAndDelete'].includes(op)) {
    await cloudModel.findOneAndDelete(filter);
  } else if (op === 'deleteMany') {
    await cloudModel.deleteMany(filter);
  } else {
    await cloudModel.deleteOne(filter);
  }
}

async function processQueueOnce() {
  if (processing) return;
  if (!isCloudOnline()) return;

  processing = true;
  try {
    // Touch registration for SyncChange model
    getModel('SyncChange');
    const localModel = getRegisteredModel('SyncChange', 'local');
    const localReady =
      localModel && localModel.db && typeof localModel.db.readyState === 'number'
        ? localModel.db.readyState === 1
        : !!localModel;
    if (!localReady) {
      return;
    }

    let change = await claimNext();
    while (change && isCloudOnline()) {
      try {
        if (change.operation === 'save') {
          await replaySave(change);
        } else if (change.operation === 'update') {
          await replayUpdate(change);
        } else if (change.operation === 'delete') {
          await replayDelete(change);
        } else {
          console.warn(`Unknown sync operation "${change.operation}" for ${change.modelName}, marking as synced`);
        }
        await markSynced(change._id);
      } catch (err) {
        await markFailed(change._id, err);
        console.error(`Failed to replay change for ${change.modelName}:`, err);
        break; // avoid burning CPU; wait for next tick/interval
      }

      change = await claimNext();
    }
  } finally {
    processing = false;
  }
}

function scheduleProcessing() {
  if (!isCloudOnline()) return;
  setTimeout(() => {
    processQueueOnce().catch((err) => console.error('Sync worker error:', err));
  }, 200);
}

function startSyncWorker() {
  if (initialized) return;
  initialized = true;

  connectivity.on('cloud:connected', () => {
    console.log('🌐 Cloud connection restored. Replaying queued changes...');
    scheduleProcessing();
  });

  connectivity.on('status', (status) => {
    if (status.cloud.status === 'connected') {
      scheduleProcessing();
    }
  });

  // Attempt initial processing if server boots with cloud online
  if (isCloudOnline()) {
    scheduleProcessing();
  }
}

module.exports = {
  startSyncWorker,
  processQueueOnce,
};

