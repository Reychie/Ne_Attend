const { getModel } = require('./dataStore');
const { getRegisteredModel } = require('../db/connectionManager');

function ensureLocalSyncModel() {
  // Ensure model is registered through proxy loader
  getModel('SyncChange');
  const model = getRegisteredModel('SyncChange', 'local');
  if (!model) return null;
  const ready =
    model.db && typeof model.db.readyState === 'number'
      ? model.db.readyState === 1
      : true;
  return ready ? model : null;
}

async function queueChange(change) {
  const model = ensureLocalSyncModel();
  if (!model) {
    console.warn('No local database available to queue change. Change discarded.');
    return null;
  }

  const payload = {
    modelName: change.modelName,
    operation: change.operation,
    payload: change.payload,
    origin: change.origin || 'local',
    status: 'pending',
    attempts: 0,
  };

  return model.create(payload);
}

async function claimNext() {
  const model = ensureLocalSyncModel();
  if (!model) return null;

  const doc = await model.findOneAndUpdate(
    { status: { $in: ['pending', 'failed'] } },
    { status: 'processing', lastTriedAt: new Date(), $inc: { attempts: 1 } },
    { sort: { createdAt: 1 }, new: true }
  );

  return doc ? doc.toObject() : null;
}

async function markSynced(id) {
  const model = ensureLocalSyncModel();
  if (!model) return;

  await model.findByIdAndUpdate(id, {
    status: 'synced',
    error: null,
  });
}

async function markFailed(id, error) {
  const model = ensureLocalSyncModel();
  if (!model) return;

  const errPayload = error
    ? {
        code: error.code || null,
        message: error.message || String(error),
        stack: error.stack || null,
      }
    : null;

  await model.findByIdAndUpdate(id, {
    status: 'failed',
    error: errPayload,
  });
}

module.exports = {
  queueChange,
  claimNext,
  markSynced,
  markFailed,
};

