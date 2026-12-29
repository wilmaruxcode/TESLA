export const DB_NAME = "tesla";
export const DB_VERSION = 3;
export const TASK_STORE = "tasks";
export const PROJECT_STORE = "projects";
export const EVENT_STORE = "events";
export const NOTE_STORE = "notes";
export const CATEGORY_STORE = "categories";
export const SETTINGS_STORE = "settings";
export const SETTINGS_KEY = "preferences";

export const TASK_INDEXES = [
  { name: "projectId", keyPath: "projectId" },
  { name: "dueDate", keyPath: "dueDate" },
  { name: "status", keyPath: "status" },
  { name: "categoryId", keyPath: "categoryId" },
];

export const PROJECT_INDEXES = [
  { name: "categoryId", keyPath: "categoryId", unique: false },
  { name: "name", keyPath: "name", unique: true },
];

export const EVENT_INDEXES = [{ name: "date", keyPath: "date", unique: false }];

export const NOTE_INDEXES = [
  { name: "projectId", keyPath: "projectId", unique: false },
  { name: "taskId", keyPath: "taskId", unique: false },
  { name: "updatedAt", keyPath: "updatedAt", unique: false },
];

export const CATEGORY_INDEXES = [{ name: "name", keyPath: "name", unique: true }];

export const ALL_STORE_NAMES = [
  TASK_STORE,
  PROJECT_STORE,
  EVENT_STORE,
  NOTE_STORE,
  CATEGORY_STORE,
  SETTINGS_STORE,
];

let idbFactory = globalThis.indexedDB ?? null;
let connection = null;
let opening = null;

export class DatabaseError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = "DatabaseError";
    this.cause = cause;
  }
}

export function setIndexedDBFactory(factory) {
  closeDatabase();
  idbFactory = factory ?? null;
}

export function getIndexedDBFactory() {
  return idbFactory;
}

function requestToPromise(request, messages) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      const name = request.error?.name ?? "";
      const constraint =
        name === "ConstraintError"
          ? new DatabaseError(messages.constraint ?? messages.error, request.error)
          : null;
      reject(constraint ?? new DatabaseError(messages.error, request.error));
    };
  });
}

function ensureIndexes(store, indexes) {
  indexes.forEach((index) => {
    if (!store.indexNames.contains(index.name)) {
      store.createIndex(index.name, index.keyPath, { unique: Boolean(index.unique) });
    }
  });
}

function upgradeDatabase(db, _oldVersion, transaction) {
  const taskStore = db.objectStoreNames.contains(TASK_STORE)
    ? transaction.objectStore(TASK_STORE)
    : db.createObjectStore(TASK_STORE, { keyPath: "id" });
  ensureIndexes(taskStore, TASK_INDEXES);

  const projectStore = db.objectStoreNames.contains(PROJECT_STORE)
    ? transaction.objectStore(PROJECT_STORE)
    : db.createObjectStore(PROJECT_STORE, { keyPath: "id" });
  ensureIndexes(projectStore, PROJECT_INDEXES);

  const eventStore = db.objectStoreNames.contains(EVENT_STORE)
    ? transaction.objectStore(EVENT_STORE)
    : db.createObjectStore(EVENT_STORE, { keyPath: "id" });
  ensureIndexes(eventStore, EVENT_INDEXES);

  const noteStore = db.objectStoreNames.contains(NOTE_STORE)
    ? transaction.objectStore(NOTE_STORE)
    : db.createObjectStore(NOTE_STORE, { keyPath: "id" });
  ensureIndexes(noteStore, NOTE_INDEXES);

  const categoryStore = db.objectStoreNames.contains(CATEGORY_STORE)
    ? transaction.objectStore(CATEGORY_STORE)
    : db.createObjectStore(CATEGORY_STORE, { keyPath: "id" });
  ensureIndexes(categoryStore, CATEGORY_INDEXES);

  if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
    db.createObjectStore(SETTINGS_STORE, { keyPath: "id" });
  }
}

function attachConnectionHandlers(db) {
  db.onversionchange = () => {
    db.close();
    if (connection === db) {
      connection = null;
      opening = null;
    }
  };

  db.onclose = () => {
    if (connection === db) {
      connection = null;
      opening = null;
    }
  };
}

export function closeDatabase() {
  if (connection) {
    connection.close();
  }

  connection = null;
  opening = null;
}

export function openDatabase() {
  if (!idbFactory || typeof idbFactory.open !== "function") {
    return Promise.reject(
      new DatabaseError("IndexedDB no está disponible en este navegador."),
    );
  }

  if (connection) {
    return Promise.resolve(connection);
  }

  if (opening) {
    return opening;
  }

  opening = new Promise((resolve, reject) => {
    let request;

    try {
      request = idbFactory.open(DB_NAME, DB_VERSION);
    } catch (error) {
      opening = null;
      reject(new DatabaseError("No se pudo abrir la base de datos de TESLA.", error));
      return;
    }

    request.onupgradeneeded = (event) => {
      upgradeDatabase(request.result, event.oldVersion, event.target.transaction);
    };

    request.onblocked = () => {
      opening = null;
      reject(
        new DatabaseError(
          "La base de datos de TESLA está bloqueada por otra conexión abierta.",
        ),
      );
    };

    request.onerror = () => {
      opening = null;
      reject(new DatabaseError("No se pudo abrir la base de datos de TESLA.", request.error));
    };

    request.onsuccess = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(TASK_STORE)) {
        opening = null;
        db.close();
        reject(new DatabaseError("La base de datos de TESLA no contiene el almacén de tareas."));
        return;
      }

      if (!db.objectStoreNames.contains(PROJECT_STORE)) {
        opening = null;
        db.close();
        reject(new DatabaseError("La base de datos de TESLA no contiene el almacén de proyectos."));
        return;
      }

      for (const storeName of [EVENT_STORE, NOTE_STORE, CATEGORY_STORE, SETTINGS_STORE]) {
        if (!db.objectStoreNames.contains(storeName)) {
          opening = null;
          db.close();
          reject(new DatabaseError(`La base de datos de TESLA no contiene el almacén ${storeName}.`));
          return;
        }
      }

      attachConnectionHandlers(db);
      connection = db;
      opening = null;
      resolve(db);
    };
  });

  return opening;
}

async function runStoreTransaction(storeName, mode, label, executor) {
  const db = await openDatabase();

  let transaction;

  try {
    transaction = db.transaction(storeName, mode);
  } catch (error) {
    throw new DatabaseError(`No se pudo iniciar una transacción de ${label}.`, error);
  }

  const completed = waitForTransaction(transaction, label);

  try {
    const result = await executor(transaction.objectStore(storeName), requestToPromise);
    await completed;
    return result;
  } catch (error) {
    abortTransaction(transaction, completed);

    if (error instanceof DatabaseError) {
      throw error;
    }

    throw error;
  }
}

function waitForTransaction(transaction, label) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => {
      reject(new DatabaseError(`La transacción de ${label} se abortó.`, transaction.error));
    };
    transaction.onerror = () => {
      reject(new DatabaseError(`La transacción de ${label} falló.`, transaction.error));
    };
  });
}

function abortTransaction(transaction, completed) {
  try {
    transaction.abort();
  } catch {
    // La transacción ya pudo haber terminado.
  }

  completed.catch(() => {});
}

export async function runTaskTransaction(mode, executor) {
  return runStoreTransaction(TASK_STORE, mode, "tareas", executor);
}

export async function runProjectTransaction(mode, executor) {
  return runStoreTransaction(PROJECT_STORE, mode, "proyectos", executor);
}

export async function runEventTransaction(mode, executor) {
  return runStoreTransaction(EVENT_STORE, mode, "eventos", executor);
}

export async function runNoteTransaction(mode, executor) {
  return runStoreTransaction(NOTE_STORE, mode, "notas", executor);
}

export async function runCategoryTransaction(mode, executor) {
  return runStoreTransaction(CATEGORY_STORE, mode, "categorías", executor);
}

export async function runSettingsTransaction(mode, executor) {
  return runStoreTransaction(SETTINGS_STORE, mode, "preferencias", executor);
}

export async function runStoresTransaction(storeNames, mode, executor) {
  const db = await openDatabase();
  const label = storeNames.join("+");
  let transaction;

  try {
    transaction = db.transaction(storeNames, mode);
  } catch (error) {
    throw new DatabaseError(`No se pudo iniciar una transacción de ${label}.`, error);
  }

  const completed = waitForTransaction(transaction, label);
  const stores = Object.fromEntries(
    storeNames.map((name) => [name, transaction.objectStore(name)]),
  );

  try {
    const result = await executor(stores, requestToPromise);
    await completed;
    return result;
  } catch (error) {
    abortTransaction(transaction, completed);

    if (error instanceof DatabaseError) {
      throw error;
    }

    throw error;
  }
}