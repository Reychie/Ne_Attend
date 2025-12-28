const { registerModel, getActiveConnection } = require('./connectionManager');

function normalizeArgs(args) {
  return Array.isArray(args) ? args : [args];
}

function ensureModel(name, schema) {
  const models = registerModel(name, schema);
  const active = getActiveConnection();
  if (!active) {
    return null;
  }

  if (active.models[name]) {
    return active.models[name];
  }

  if (models) {
    const target = models.cloud || models.local;
    if (target) {
      return target;
    }
  }

  throw new Error(`Model ${name} is not registered on the active connection.`);
}

function createModelProxy(name, schema) {
  const proxyTarget = function proxyCallable(...args) {
    const model = ensureModel(name, schema);
    if (!model) {
      throw new Error('No database connection available');
    }
    return model.apply(model, normalizeArgs(args));
  };

  return new Proxy(
    proxyTarget,
    {
      get(_, prop) {
        if (prop === '__schema') return schema;
        if (prop === '__modelName') return name;

        const model = ensureModel(name, schema);
        if (!model) {
          throw new Error('No database connection available');
        }
        if (prop === 'prototype') {
          return model.prototype;
        }
        const value = model[prop];
        if (typeof value === 'function') {
          return (...args) => value.apply(model, normalizeArgs(args));
        }
        return value;
      },
      construct(_, args) {
        const model = ensureModel(name, schema);
        return new model(...args);
      },
      apply(_, thisArg, args) {
        const model = ensureModel(name, schema);
        return model.apply(thisArg, normalizeArgs(args));
      },
    }
  );
}

module.exports = {
  createModelProxy,
  ensureModel,
};

