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

class MemoryIndexNames {
  constructor(indexes) {
    this.indexes = indexes;
  }

  contains(name) {
    return this.indexes.has(name);
  }
}

class MemoryObjectStore {
  constructor(state, transaction) {
    this.state = state;
    this.transaction = transaction;
    this.indexNames = new MemoryIndexNames(state.indexes);
  }

  createIndex(name, keyPath, options = {}) {
    this.state.indexes.set(name, {
      name,
      keyPath,
      unique: Boolean(options.unique),
    });
  }

  add(value) {
    return this.transaction.enqueue(() => {
      if (this.state.records.has(value.id)) {
        throw new Error("ConstraintError");
      }
      this.state.records.set(value.id, clone(value));
      return value.id;
    });
  }

  put(value) {
    return this.transaction.enqueue(() => {
      this.state.records.set(value.id, clone(value));
      return value.id;
    });
  }

  get(id) {
    return this.transaction.enqueue(() => clone(this.state.records.get(id)));
  }

  getAll() {
    const hold = this.transaction.db.takeGetAllHold?.() ?? null;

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
  constructor(db, mode) {
    this.db = db;
    this.mode = mode;
    this.error = null;
    this.oncomplete = null;
    this.onabort = null;
    this.onerror = null;
    this.pending = 0;
    this.finished = false;
    this.aborted = false;
    this.snapshot = clone([...db.store.records.entries()]);
    queueMicrotask(() => this.finishIfIdle());
  }

  objectStore() {
    return new MemoryObjectStore(this.db.store, this);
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
    this.db.store.records = new Map(this.snapshot);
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

class MemoryDatabase {
  constructor(name, version, store) {
    this.name = name;
    this.version = version;
    this.store = store;
    this.closed = false;
    this.onversionchange = null;
    this.onclose = null;
    this.failNextOperation = false;
    this.takeGetAllHold = null;
    this.objectStoreNames = {
      contains: (storeName) => storeName === "tasks" && this.store.created,
    };
  }

  createObjectStore(name, options) {
    if (name !== "tasks") {
      throw new Error("Unknown store");
    }

    this.store.created = true;
    this.store.keyPath = options.keyPath;
    return new MemoryObjectStore(this.store, {
      enqueue: (operation) => {
        const request = createRequest();
        request.result = operation();
        return request;
      },
    });
  }

  transaction(_storeName, mode) {
    if (this.closed) {
      throw new Error("InvalidStateError");
    }

    return new MemoryTransaction(this, mode);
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
        created: false,
        keyPath: "id",
        records: new Map(),
        indexes: new Map(),
      });
    }

    return databases.get(name);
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
    inspect(name = "tesla") {
      const state = getState(name);
      return {
        version: state.version,
        stores: state.created ? ["tasks"] : [],
        indexes: [...state.indexes.values()],
        records: [...state.records.values()].map((item) => clone(item)),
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
        request.transaction = {
          objectStore: () => new MemoryObjectStore(state, {
            enqueue: (operation) => {
              const inner = createRequest();
              inner.result = operation();
              return inner;
            },
          }),
        };

        if (version > currentVersion) {
          request.onupgradeneeded?.({ target: request, oldVersion: currentVersion, newVersion: version });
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
