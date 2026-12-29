import {
  ALL_STORE_NAMES,
  CATEGORY_STORE,
  EVENT_STORE,
  NOTE_STORE,
  PROJECT_STORE,
  SETTINGS_STORE,
  TASK_STORE,
  closeDatabase,
  openDatabase,
  runStoresTransaction,
} from "./database.js";
import { toStoredCategory } from "./category.repository.js";
import { toStoredEvent } from "./event.repository.js";
import { toStoredNote } from "./note.repository.js";
import { toStoredProject } from "./project.storage.js";
import { toStoredTask } from "./task.repository.js";
import { toStoredPreferences } from "./settings.repository.js";

export const BACKUP_FORMAT_VERSION = 1;

export async function exportBackup() {
  await openDatabase();

  const payload = await runStoresTransaction(ALL_STORE_NAMES, "readonly", async (stores, requestToPromise) => {
    const readStore = async (name) =>
      requestToPromise(stores[name].getAll(), { error: `No se pudo leer ${name}.` });

    const settingsRows = await requestToPromise(stores[SETTINGS_STORE].getAll(), {
      error: "No se pudieron leer las preferencias.",
    });

    return {
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      tasks: await readStore(TASK_STORE),
      projects: await readStore(PROJECT_STORE),
      events: await readStore(EVENT_STORE),
      notes: await readStore(NOTE_STORE),
      categories: await readStore(CATEGORY_STORE),
      settings: settingsRows[0] ? toStoredPreferences(settingsRows[0]) : toStoredPreferences(),
    };
  });

  return payload;
}

function assertBackupShape(data) {
  if (!data || typeof data !== "object") {
    throw new Error("El archivo no contiene un respaldo válido.");
  }

  if (data.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error("La versión del respaldo no es compatible.");
  }

  for (const key of ["tasks", "projects", "events", "notes", "categories"]) {
    if (!Array.isArray(data[key])) {
      throw new Error(`El respaldo no incluye un arreglo válido de ${key}.`);
    }
  }
}

export function validateBackupPayload(data) {
  assertBackupShape(data);

  const tasks = data.tasks.map((row) => toStoredTask(row));
  const projects = data.projects.map((row) => toStoredProject(row));
  const events = data.events.map((row) => toStoredEvent(row));
  const notes = data.notes.map((row) => toStoredNote(row));
  const categories = data.categories.map((row) => toStoredCategory(row));
  const settingsSource = Array.isArray(data.settings) ? data.settings[0] : data.settings;
  const settings = toStoredPreferences(settingsSource ?? {});

  const projectIds = new Set(projects.map((project) => project.id));
  const taskIds = new Set(tasks.map((task) => task.id));
  const categoryIds = new Set(categories.map((category) => category.id));

  tasks.forEach((task) => {
    if (task.projectId && !projectIds.has(task.projectId)) {
      throw new Error(`La tarea ${task.id} referencia un proyecto inexistente.`);
    }

    if (task.categoryId && !categoryIds.has(task.categoryId)) {
      throw new Error(`La tarea ${task.id} referencia una categoría inexistente.`);
    }
  });

  projects.forEach((project) => {
    if (project.categoryId && !categoryIds.has(project.categoryId)) {
      throw new Error(`El proyecto ${project.id} referencia una categoría inexistente.`);
    }
  });

  notes.forEach((note) => {
    if (note.projectId && !projectIds.has(note.projectId)) {
      throw new Error(`La nota ${note.id} referencia un proyecto inexistente.`);
    }

    if (note.taskId && !taskIds.has(note.taskId)) {
      throw new Error(`La nota ${note.id} referencia una tarea inexistente.`);
    }
  });

  return { tasks, projects, events, notes, categories, settings };
}

async function replaceAllStores(normalized) {
  await runStoresTransaction(ALL_STORE_NAMES, "readwrite", async (stores, requestToPromise) => {
    for (const storeName of ALL_STORE_NAMES) {
      const store = stores[storeName];
      const rows = await requestToPromise(store.getAll(), { error: `No se pudo leer ${storeName}.` });

      for (const row of rows) {
        await requestToPromise(store.delete(row.id), { error: `No se pudo limpiar ${storeName}.` });
      }
    }

    const writeAll = async (storeName, items) => {
      const store = stores[storeName];
      for (const item of items) {
        await requestToPromise(store.add(item), { error: `No se pudo importar en ${storeName}.` });
      }
    };

    await writeAll(CATEGORY_STORE, normalized.categories);
    await writeAll(PROJECT_STORE, normalized.projects);
    await writeAll(TASK_STORE, normalized.tasks);
    await writeAll(EVENT_STORE, normalized.events);
    await writeAll(NOTE_STORE, normalized.notes);
    await requestToPromise(stores[SETTINGS_STORE].put(normalized.settings), {
      error: "No se pudieron importar las preferencias.",
    });
  });
}

function mergeById(existing, incoming) {
  const map = new Map(existing.map((item) => [item.id, item]));
  incoming.forEach((item) => {
    map.set(item.id, item);
  });
  return [...map.values()];
}

async function mergeStores(normalized, current) {
  const merged = {
    categories: mergeById(current.categories, normalized.categories),
    projects: mergeById(current.projects, normalized.projects),
    tasks: mergeById(current.tasks, normalized.tasks),
    events: mergeById(current.events, normalized.events),
    notes: mergeById(current.notes, normalized.notes),
    settings: normalized.settings,
  };

  validateBackupPayload({
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    ...merged,
  });

  await replaceAllStores(merged);
}

export async function importBackupReplace(data) {
  const normalized = validateBackupPayload(data);
  await replaceAllStores(normalized);
  closeDatabase();
  return normalized;
}

export async function importBackupMerge(data) {
  const normalized = validateBackupPayload(data);
  const currentPayload = await exportBackup();
  const current = validateBackupPayload(currentPayload);
  await mergeStores(normalized, current);
  closeDatabase();
  return normalized;
}