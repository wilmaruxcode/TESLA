/**
 * Pruebas de concurrencia del store de tareas.
 * Usan el adaptador inyectable; no usan IndexedDB nativo.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { closeDatabase, setIndexedDBFactory } from "../src/db/database.js";
import { create, getAll, getById } from "../src/db/task.repository.js";
import {
  createTask,
  deleteTask,
  listTasks,
  loadTasks,
  resetTaskCache,
  updateTask,
} from "../src/modules/tasks/task.store.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

const existingTask = {
  id: "task-existing",
  title: "Tarea existente",
  description: "",
  priority: "normal",
  status: "pending",
  dueDate: "2026-12-20",
  projectId: null,
  categoryId: null,
  createdAt: "2026-12-18T10:30:00.000Z",
};

function setupAdapter() {
  const adapter = createMemoryIndexedDB();
  closeDatabase();
  resetTaskCache();
  setIndexedDBFactory(adapter);
  return adapter;
}

function draft(title, extras = {}) {
  return {
    title,
    description: "",
    priority: "normal",
    status: "pending",
    dueDate: "2026-12-21",
    projectId: null,
    categoryId: null,
    ...extras,
  };
}

async function seedExisting() {
  await create(existingTask);
  resetTaskCache();
}

function titles(tasks) {
  return tasks.map((task) => task.title).sort();
}

test("concurrencia: una carga pendiente no oculta una tarea creada", async () => {
  const adapter = setupAdapter();
  await seedExisting();

  const hold = adapter.holdNextGetAll();
  const pendingLoad = loadTasks();
  await hold.started;

  const created = await createTask(draft("Tarea nueva"));
  assert.equal(listTasks().some((task) => task.id === created.id), true);

  hold.release();
  const loaded = await pendingLoad;

  assert.deepEqual(titles(loaded), ["Tarea existente", "Tarea nueva"]);
  assert.deepEqual(titles(listTasks()), ["Tarea existente", "Tarea nueva"]);
  assert.deepEqual(titles(await getAll()), ["Tarea existente", "Tarea nueva"]);
});

test("concurrencia: una carga pendiente no revierte una edición confirmada", async () => {
  const adapter = setupAdapter();
  await seedExisting();
  await loadTasks();

  const hold = adapter.holdNextGetAll();
  const pendingLoad = loadTasks();
  await hold.started;

  await updateTask(existingTask.id, draft("Título editado"));
  assert.equal(listTasks()[0].title, "Título editado");

  hold.release();
  const loaded = await pendingLoad;

  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].title, "Título editado");
  assert.equal((await getById(existingTask.id)).title, "Título editado");
});

test("concurrencia: una carga pendiente no revierte un cambio de estado", async () => {
  const adapter = setupAdapter();
  await seedExisting();
  await loadTasks();

  const hold = adapter.holdNextGetAll();
  const pendingLoad = loadTasks();
  await hold.started;

  await updateTask(existingTask.id, draft("Tarea existente", { status: "completed" }));
  assert.equal(listTasks()[0].status, "completed");

  hold.release();
  const loaded = await pendingLoad;

  assert.equal(loaded[0].status, "completed");
  assert.equal((await getById(existingTask.id)).status, "completed");
});

test("concurrencia: una carga pendiente no restaura una tarea eliminada", async () => {
  const adapter = setupAdapter();
  await seedExisting();
  await loadTasks();

  const hold = adapter.holdNextGetAll();
  const pendingLoad = loadTasks();
  await hold.started;

  assert.equal(await deleteTask(existingTask.id), true);
  assert.equal(listTasks().length, 0);

  hold.release();
  const loaded = await pendingLoad;

  assert.equal(loaded.length, 0);
  assert.equal((await getAll()).length, 0);
});

test("concurrencia: dos cargas consecutivas conservan el resultado más reciente", async () => {
  const adapter = setupAdapter();
  await seedExisting();

  const firstHold = adapter.holdNextGetAll();
  const firstLoad = loadTasks();
  await firstHold.started;

  await create({
    ...existingTask,
    id: "task-second",
    title: "Tarea posterior",
  });

  const secondLoad = loadTasks();
  const secondResult = await secondLoad;
  assert.deepEqual(titles(secondResult), ["Tarea existente", "Tarea posterior"]);

  firstHold.release();
  const firstResult = await firstLoad;

  assert.deepEqual(titles(firstResult), ["Tarea existente", "Tarea posterior"]);
  assert.deepEqual(titles(listTasks()), ["Tarea existente", "Tarea posterior"]);
});

test("concurrencia: una mutación fallida no impide aplicar la carga pendiente", async () => {
  const adapter = setupAdapter();
  await seedExisting();

  const hold = adapter.holdNextGetAll();
  const pendingLoad = loadTasks();
  await hold.started;

  adapter.failNextOperation();
  await assert.rejects(() => createTask(draft("No debe guardarse")), /falló|abortó|No se pudo crear/i);
  assert.equal(listTasks().length, 0);

  hold.release();
  const loaded = await pendingLoad;

  assert.deepEqual(titles(loaded), ["Tarea existente"]);
  assert.deepEqual(titles(await getAll()), ["Tarea existente"]);
});

test("concurrencia: el reintento de carga no recupera datos obsoletos", async () => {
  const adapter = setupAdapter();
  await seedExisting();

  adapter.failNextOperation();
  await assert.rejects(() => loadTasks(), /falló|abortó|No se pudieron leer/i);
  assert.equal(listTasks().length, 0);

  const created = await createTask(draft("Tarea tras error"));
  const retried = await loadTasks();

  assert.equal(retried.some((task) => task.id === created.id), true);
  assert.deepEqual(titles(retried), ["Tarea existente", "Tarea tras error"]);
  assert.deepEqual(titles(listTasks()), ["Tarea existente", "Tarea tras error"]);
});
