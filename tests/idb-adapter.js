function clone(value) {
  return value == null ? value : structuredClone(value);
}

function createRequest() {
  return {
    result: undefined,
    error: null,
    onsuccess: null,
    onerror: null,
    onupgradeneeded: null,
    onblocked: null,
    transaction: null,
  };
}

function notify(request, type) {
  queueMicrotask(() => {
    if (type === "success") {
      request.onsuccess?.({ target: request });
    } else if (type === "error") {
      request.onerror?.({ target: request });
    } else if (type === "upgrade") {
      request.onupgradeneeded?.({ target: request });
    } else if (type === "blocked") {
      request.onblocked?.({ target: request });
    }
  });
}

function getRecordKey(record, keyPath) {
  return record?.[keyPath];
}

function enforceUniqueIndexes(storeState, record, { ignoreId = null } = {}) {
  for (const index of storeState.indexes.values()) {
    if (!index.unique) {
      continue;
    }

    const key = record[index.keyPath];
    for (const [id, existing] of storeState.records) {
      if (ignoreId && id === ignoreId) {
        continue;
      }

      if (existing[index.keyPath] === key) {
        const error = new Error("ConstraintError");
        error.name = "ConstraintError";
        throw error;
      }
    }
  }
}

class MemoryIndex {
  constructor(storeState, name, transaction) {
    this.storeState = storeState;
    this.definition = storeState.indexes.get(name);
    this.transaction = transaction;
  }

  getAll(key) {
    return this.transaction.enqueue(() => {
      const keyPath = this.definition.keyPath;
      return [...this.storeState.records.values()]
        .filter((record) => (record[keyPath] ?? null) === (key ?? null))
        .map((record) => clone(record));
    });
  }
}

class MemoryObjectStore {
  constructor(storeState, transaction) {
    this.state = storeState;
    this.transaction = transaction;
    this.indexNames = {
      contains: (name) => this.state.indexes.has(name),
    };
  }

  createIndex(name, keyPath, options = {}) {
    if (!this.state.indexes.has(name)) {
      this.state.indexes.set(name, {
        name,
        keyPath,
        unique: Boolean(options.unique),
      });
    }
  }

  index(name) {
    return new MemoryIndex(this.state, name, this.transaction);
  }

  add(value) {
    return this.transaction.enqueue(() => {
      const id = getRecordKey(value, this.state.keyPath);
      if (this.state.records.has(id)) {
        const error = new Error("ConstraintError");
        error.name = "ConstraintError";
        throw error;
      }

      enforceUniqueIndexes(this.state, value);
      this.state.records.set(id, clone(value));
      return id;
    });
  }

  put(value) {
    return this.transaction.enqueue(() => {
      const id = getRecordKey(value, this.state.keyPath);
      enforceUniqueIndexes(this.state, value, { ignoreId: id });
      this.state.records.set(id, clone(value));
      return id;
    });
  }

  get(id) {
    return this.transaction.enqueue(() => clone(this.state.records.get(id)));
  }

  getAll() {
    const hold = this.transaction.db?.takeGetAllHold?.() ?? null;

    return this.transaction.enqueue(() => {
      const rows = [...this.state.records.values()].map((item) => clone(item));

      if (!hold) {
        return rows;
      }

      hold.started();
      return hold.releasePromise.then(() => rows);
    });
  }

  delete(id) {
    return this.transaction.enqueue(() => {
      this.state.records.delete(id);
    });
  }
}

class MemoryTransaction {
  constructor(db, mode, storeNames) {
    this.db = db;
    this.mode = mode;
    this.storeNames = storeNames;
    this.error = null;
    this.oncomplete = null;
    this.onabort = null;
    this.onerror = null;
    this.pending = 0;
    this.finished = false;
    this.aborted = false;
    this.snapshots = new Map(
      storeNames.map((name) => {
        const store = db.getStoreState(name);
        return [name, clone([...store.records.entries()])];
      }),
    );
    queueMicrotask(() => this.finishIfIdle());
  }

  objectStore(name) {
    if (!this.storeNames.includes(name)) {
      throw new Error(`Store ${name} not in transaction`);
    }

    return new MemoryObjectStore(this.db.getStoreState(name), this);
  }

  enqueue(operation) {
    const request = createRequest();
    this.pending += 1;

    queueMicrotask(() => {
      const settle = () => {
        this.pending -= 1;
        this.finishIfIdle();
      };

      const fail = (error) => {
        request.error = error;
        this.error = error;
        request.onerror?.({ target: request });
        this.onerror?.({ target: this });
        this.abort();
      };

      if (this.aborted) {
        this.pending -= 1;
        return;
      }

      try {
        if (this.db.failNextOperation) {
          this.db.failNextOperation = false;
          throw new Error("ForcedOperationError");
        }

        Promise.resolve(operation())
          .then((result) => {
            if (!this.aborted) {
              request.result = result;
              request.onsuccess?.({ target: request });
            }
          })
          .catch(fail)
          .finally(settle);
      } catch (error) {
        fail(error);
        settle();
      }
    });

    return request;
  }

  abort() {
    if (this.finished) {
      return;
    }

    this.aborted = true;
    for (const [name, entries] of this.snapshots) {
      this.db.getStoreState(name).records = new Map(entries);
    }

    this.finished = true;
    queueMicrotask(() => this.onabort?.({ target: this }));
  }

  finishIfIdle() {
    if (this.finished || this.aborted || this.pending > 0) {
      return;
    }

    this.finished = true;
    this.oncomplete?.({ target: this });
  }
}

class MemoryUpgradeTransaction {
  constructor(db) {
    this.db = db;
  }

  objectStore(name) {
    const store = this.db.getStoreState(name);
    if (!store.created) {
      throw new Error("Store does not exist");
    }

    return new MemoryObjectStore(store, {
      enqueue: (operation) => {
        const request = createRequest();
        try {
          request.result = operation();
          queueMicrotask(() => request.onsuccess?.({ target: request }));
        } catch (error) {
          request.error = error;
          queueMicrotask(() => request.onerror?.({ target: request }));
        }
        return request;
      },
    });
  }
}

class MemoryDatabase {
  constructor(name, version, state) {
    this.name = name;
    this.version = version;
    this.state = state;
    this.closed = false;
    this.onversionchange = null;
    this.onclose = null;
    this.failNextOperation = false;
    this.takeGetAllHold = null;
    this.objectStoreNames = {
      contains: (storeName) => {
        const store = this.state.stores.get(storeName);
        return Boolean(store?.created);
      },
    };
  }

  getStoreState(name) {
    if (!this.state.stores.has(name)) {
      this.state.stores.set(name, {
        created: false,
        keyPath: "id",
        records: new Map(),
        indexes: new Map(),
      });
    }

    return this.state.stores.get(name);
  }

  createObjectStore(name, options) {
    const store = this.getStoreState(name);
    store.created = true;
    store.keyPath = options.keyPath ?? "id";
    return new MemoryObjectStore(store, {
      enqueue: (operation) => {
        const request = createRequest();
        try {
          request.result = operation();
          queueMicrotask(() => request.onsuccess?.({ target: request }));
        } catch (error) {
          request.error = error;
          queueMicrotask(() => request.onerror?.({ target: request }));
        }
        return request;
      },
    });
  }

  transaction(storeNames, mode) {
    if (this.closed) {
      throw new Error("InvalidStateError");
    }

    const names = Array.isArray(storeNames) ? storeNames : [storeNames];
    return new MemoryTransaction(this, mode, names);
  }

  close() {
    if (this.closed) {
      return;
    }

    this.closed = true;
    this.onclose?.({ target: this });
  }
}

export function createMemoryIndexedDB() {
  const databases = new Map();
  const openConnections = new Map();
  let blockNextOpen = false;
  let failNextOpen = false;
  let nextGetAllHold = null;

  function getState(name) {
    if (!databases.has(name)) {
      databases.set(name, {
        version: 0,
        stores: new Map(),
      });
    }

    return databases.get(name);
  }

  function getStoreState(dbState, storeName) {
    if (!dbState.stores.has(storeName)) {
      dbState.stores.set(storeName, {
        created: false,
        keyPath: "id",
        records: new Map(),
        indexes: new Map(),
      });
    }

    return dbState.stores.get(storeName);
  }

  return {
    blockNextOpen() {
      blockNextOpen = true;
    },
    failNextOpen() {
      failNextOpen = true;
    },
    failNextOperation(name = "tesla") {
      const connections = openConnections.get(name) ?? [];
      connections.forEach((db) => {
        db.failNextOperation = true;
      });
    },
    holdNextGetAll() {
      let started;
      let release;
      const startedPromise = new Promise((resolve) => {
        started = resolve;
      });
      const releasePromise = new Promise((resolve) => {
        release = resolve;
      });

      nextGetAllHold = {
        started,
        releasePromise,
      };

      return {
        started: startedPromise,
        release,
      };
    },
    seedV1(name, { tasks = [], taskIndexes = [] } = {}) {
      const state = getState(name);
      const taskStore = getStoreState(state, "tasks");
      taskStore.created = true;
      taskStore.keyPath = "id";
      taskStore.records = new Map(tasks.map((task) => [task.id, clone(task)]));
      taskStore.indexes = new Map();
      taskIndexes.forEach((index) => {
        taskStore.indexes.set(index.name, { ...index, unique: Boolean(index.unique) });
      });
      state.version = 1;
    },
    inspect(name = "tesla") {
      const state = getState(name);
      const stores = [...state.stores.entries()]
        .filter(([, store]) => store.created)
        .map(([storeName]) => storeName)
        .sort();

      const indexes = [];
      for (const [storeName, store] of state.stores) {
        if (!store.created) {
          continue;
        }

        for (const index of store.indexes.values()) {
          indexes.push({ store: storeName, ...index });
        }
      }

      return {
        version: state.version,
        stores,
        indexes,
        records: Object.fromEntries(
          [...state.stores.entries()]
            .filter(([, store]) => store.created)
            .map(([storeName, store]) => [
              storeName,
              [...store.records.values()].map((item) => clone(item)),
            ]),
        ),
      };
    },
    open(name, version) {
      const request = createRequest();

      queueMicrotask(() => {
        if (failNextOpen) {
          failNextOpen = false;
          request.error = new Error("OpenFailed");
          notify(request, "error");
          return;
        }

        if (blockNextOpen) {
          blockNextOpen = false;
          notify(request, "blocked");
          return;
        }

        const state = getState(name);
        const currentVersion = state.version;
        const db = new MemoryDatabase(name, version, state);
        db.takeGetAllHold = () => {
          const hold = nextGetAllHold;
          nextGetAllHold = null;
          return hold;
        };
        request.result = db;

        if (version > currentVersion) {
          request.transaction = new MemoryUpgradeTransaction(db);
          request.onupgradeneeded?.({
            target: request,
            oldVersion: currentVersion,
            newVersion: version,
          });
          state.version = version;
        } else if (version < currentVersion) {
          request.error = new Error("VersionError");
          notify(request, "error");
          return;
        }

        const connections = openConnections.get(name) ?? [];
        connections.push(db);
        openConnections.set(name, connections);
        notify(request, "success");
      });

      return request;
    },
  };
}