const path = require('path');
const { isCloudOnline, getActiveConnection } = require('../db/connectionManager');
const { ensureModel } = require('../db/modelProxy');

const modelLoaders = {
  Attendance: () => require('../models/Attendance'),
  Session: () => require('../models/Session'),
  User: () => require('../models/User'),
  Group: () => require('../models/Group'),
  Subject: () => require('../models/Subject'),
  Note: () => require('../models/Note'),
  Announcement: () => require('../models/Announcement'),
  VerificationCode: () => require('../models/VerificationCode'),
  SyncChange: () => require('../models/SyncChange'),
};

const cache = {};

function getModel(name) {
  if (!modelLoaders[name]) {
    throw new Error(`Unknown model: ${name}`);
  }
  if (!cache[name]) {
    cache[name] = modelLoaders[name]();
    const proxy = cache[name];
    try {
      if (proxy && proxy.schema) {
        ensureModel(name, proxy.schema);
      }
    } catch (err) {
      // ignore missing connection initialization errors; model will register once connection is ready
      if (!/No database connection available/.test(err.message)) {
        throw err;
      }
    }
  }
  return cache[name];
}

async function runOnActiveConnection(callback) {
  const conn = getActiveConnection();
  if (!conn) {
    throw new Error('No available database connection');
  }
  return callback(conn);
}

module.exports = {
  getModel,
  runOnActiveConnection,
  isCloudOnline,
};

