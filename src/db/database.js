export const DB_NAME = "tesla";
export const DB_VERSION = 1;
export const TASK_STORE = "tasks";

export const TASK_INDEXES = [
  { name: "projectId", keyPath: "projectId" },
  { name: "dueDate", keyPath: "dueDate" },
  { name: "status", keyPath: "status" },
  { name: "categoryId", keyPath: "categoryId" },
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
      reject(new DatabaseError(messages.error, request.error));
    };
  });
}

function upgradeDatabase(db) {
  const store = db.objectStoreNames.contains(TASK_STORE)
    ? null
    : db.createObjectStore(TASK_STORE, { keyPath: "id" });

  const taskStore = store ?? null;
  if (!taskStore) {
    return;
  }

  TASK_INDEXES.forEach((index) => {
    if (!taskStore.indexNames.contains(index.name)) {
      taskStore.createIndex(index.name, index.keyPath, { unique: false });
    }
  });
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

    request.onupgradeneeded = () => {
      upgradeDatabase(request.result);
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

      attachConnectionHandlers(db);
      connection = db;
      opening = null;
      resolve(db);
    };
  });

  return opening;
}

export async function runTaskTransaction(mode, executor) {
  const db = await openDatabase();

  let transaction;

  try {
    transaction = db.transaction(TASK_STORE, mode);
  } catch (error) {
    throw new DatabaseError("No se pudo iniciar una transacción de tareas.", error);
  }

  const completed = new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => {
      reject(new DatabaseError("La transacción de tareas se abortó.", transaction.error));
    };
    transaction.onerror = () => {
      reject(new DatabaseError("La transacción de tareas falló.", transaction.error));
    };
  });

  try {
    const result = await executor(transaction.objectStore(TASK_STORE), requestToPromise);
    await completed;
    return result;
  } catch (error) {
    try {
      transaction.abort();
    } catch {
      // La transacción ya pudo haber terminado o abortado.
    }

    await completed.catch(() => {});

    if (error instanceof DatabaseError) {
      throw error;
    }

    throw new DatabaseError("La operación de tareas falló.", error);
  }
}
