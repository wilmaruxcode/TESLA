/**
 * Pruebas de integración con IndexedDB nativo del navegador.
 * Deben ejecutarse en un navegador real, no con el adaptador inyectable.
 */
import {
  closeDatabase,
  openDatabase,
  setIndexedDBFactory,
  TASK_INDEXES,
} from "../src/db/database.js";
import {
  create,
  deleteTask,
  getAll,
  getById,
  update,
} from "../src/db/task.repository.js";

const DB_NAME = "tesla";

function deleteNativeDatabase() {
  closeDatabase();
  setIndexedDBFactory(globalThis.indexedDB);

  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => resolve();
  });
}

export async function runNativeIndexedDbTests() {
  const results = [];

  const record = async (name, fn) => {
    try {
      await fn();
      results.push({ name, ok: true });
    } catch (error) {
      results.push({ name, ok: false, error: String(error?.message ?? error) });
    }
  };

  await deleteNativeDatabase();

  await record("nativo: abre la base y crea el almacén e índices no únicos", async () => {
    const db = await openDatabase();
    if (db.name !== "tesla") {
      throw new Error("Nombre de base inesperado");
    }
    if (!db.objectStoreNames.contains("tasks")) {
      throw new Error("Falta el almacén tasks");
    }

    const tx = db.transaction("tasks", "readonly");
    const store = tx.objectStore("tasks");
    TASK_INDEXES.forEach((index) => {
      if (!store.indexNames.contains(index.name)) {
        throw new Error(`Falta el índice ${index.name}`);
      }
      if (store.index(index.name).unique) {
        throw new Error(`El índice ${index.name} no debe ser único`);
      }
    });
  });

  const sample = {
    id: "native-001",
    title: "Persistir",
    description: "Navegador",
    priority: "normal",
    status: "pending",
    dueDate: "2026-12-20",
    projectId: null,
    categoryId: null,
    createdAt: "2026-12-27T12:00:00.000Z",
  };

  await record("nativo: inserta, lee y conserva YYYY-MM-DD y nulos", async () => {
    await create(sample);
    const stored = await getById("native-001");
    if (stored.dueDate !== "2026-12-20") {
      throw new Error("La fecha cambió");
    }
    if (stored.projectId !== null || stored.categoryId !== null) {
      throw new Error("Los opcionales no se conservaron");
    }
  });

  await record("nativo: persiste después de cerrar y reabrir la conexión", async () => {
    closeDatabase();
    const tasks = await getAll();
    if (tasks.length !== 1 || tasks[0].id !== "native-001") {
      throw new Error("La tarea no sobrevivió al cierre de conexión");
    }
  });

  await record("nativo: actualiza, elimina y trata registros inexistentes", async () => {
    const updated = await update({ ...sample, status: "completed", priority: "high" });
    if (updated.status !== "completed") {
      throw new Error("No se actualizó");
    }
    if ((await update({ ...sample, id: "missing" })) !== null) {
      throw new Error("Actualizó un inexistente");
    }
    if ((await deleteTask("missing")) !== false) {
      throw new Error("Eliminó un inexistente");
    }
    if ((await deleteTask("native-001")) !== true) {
      throw new Error("No eliminó");
    }
    if ((await getAll()).length !== 0) {
      throw new Error("La tarea eliminada sigue presente");
    }
  });

  await deleteNativeDatabase();
  return results;
}
