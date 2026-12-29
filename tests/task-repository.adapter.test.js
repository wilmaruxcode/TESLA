/**
 * Pruebas del repositorio con adaptador IndexedDB inyectable.
 * No usan IndexedDB nativo del navegador.
 */
import assert from "node:assert/strict";
import test from "node:test";
import {
  closeDatabase,
  openDatabase,
  setIndexedDBFactory,
  PROJECT_INDEXES,
  TASK_INDEXES,
} from "../src/db/database.js";
import {
  create,
  deleteTask,
  getAll,
  getById,
  update,
} from "../src/db/task.repository.js";
import {
  createTask,
  listTasks,
  loadTasks,
  resetTaskCache,
  updateTask,
} from "../src/modules/tasks/task.store.js";
import { renderTasksView } from "../src/modules/tasks/tasks.view.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

const sampleTask = {
  id: "task-001",
  title: "Preparar informe",
  description: "Revisar datos",
  priority: "high",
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

test("adaptador: abre la base tesla y crea el almacén de tareas", async () => {
  const adapter = setupAdapter();
  const db = await openDatabase();
  const schema = adapter.inspect();

  assert.equal(db.name, "tesla");
  assert.equal(schema.version, 3);
  assert.ok(schema.stores.includes("tasks"));
  assert.ok(schema.stores.includes("projects"));
  assert.ok(schema.stores.includes("events"));
});

test("adaptador: crea índices no únicos para projectId, dueDate, status y categoryId", async () => {
  const adapter = setupAdapter();
  await openDatabase();
  const indexes = adapter.inspect().indexes.filter((index) => index.store === "tasks");

  assert.deepEqual(
    indexes.map((index) => index.name).sort(),
    TASK_INDEXES.map((index) => index.name).sort(),
  );
  assert.equal(indexes.every((index) => index.unique === false), true);

  const projectIndexes = adapter.inspect().indexes.filter((index) => index.store === "projects");
  assert.deepEqual(
    projectIndexes.map((index) => index.name).sort(),
    PROJECT_INDEXES.map((index) => index.name).sort(),
  );
  assert.equal(projectIndexes.find((index) => index.name === "name")?.unique, true);
});

test("adaptador: inserta y lee una tarea", async () => {
  setupAdapter();
  await create(sampleTask);
  const tasks = await getAll();

  assert.equal(tasks.length, 1);
  assert.deepEqual(tasks[0], sampleTask);
});

test("adaptador: consulta por identificador y devuelve null si no existe", async () => {
  setupAdapter();
  await create(sampleTask);

  assert.deepEqual(await getById("task-001"), sampleTask);
  assert.equal(await getById("missing"), null);
});

test("adaptador: actualiza y elimina una tarea", async () => {
  setupAdapter();
  await create(sampleTask);

  const updated = await update({
    ...sampleTask,
    title: "Informe revisado",
    status: "in_progress",
    priority: "low",
  });

  assert.equal(updated.title, "Informe revisado");
  assert.equal((await getById("task-001")).status, "in_progress");
  assert.equal(await deleteTask("task-001"), true);
  assert.equal(await getById("task-001"), null);
});

test("adaptador: no actualiza ni elimina registros inexistentes", async () => {
  setupAdapter();

  assert.equal(await update(sampleTask), null);
  assert.equal(await deleteTask("missing"), false);
});

test("adaptador: informa el error de una transacción fallida y no confirma el dato", async () => {
  const adapter = setupAdapter();
  await openDatabase();
  adapter.failNextOperation();

  await assert.rejects(() => create(sampleTask), /falló|abortó|No se pudo crear/i);
  assert.equal((await getAll()).length, 0);
});

test("adaptador: conserva las tareas al cerrar y reabrir la conexión", async () => {
  setupAdapter();
  await create(sampleTask);
  closeDatabase();

  const tasks = await getAll();
  assert.deepEqual(tasks, [sampleTask]);
});

test("adaptador: conserva dueDate YYYY-MM-DD y los campos opcionales nulos", async () => {
  setupAdapter();
  await create({
    ...sampleTask,
    dueDate: "2026-12-20",
    projectId: null,
    categoryId: null,
  });
  closeDatabase();

  const stored = await getById("task-001");
  assert.equal(stored.dueDate, "2026-12-20");
  assert.equal(stored.projectId, null);
  assert.equal(stored.categoryId, null);
  assert.equal(stored.status, "pending");
});

test("adaptador: rechaza almacenar el estado derivado overdue", async () => {
  setupAdapter();

  await assert.rejects(
    () => create({ ...sampleTask, status: "overdue" }),
    /no se puede almacenar/,
  );
});

test("adaptador: informa errores de apertura, bloqueo y IndexedDB ausente", async () => {
  const adapter = setupAdapter();
  adapter.failNextOpen();
  await assert.rejects(() => openDatabase(), /No se pudo abrir/);

  const blocked = setupAdapter();
  blocked.blockNextOpen();
  await assert.rejects(() => openDatabase(), /bloqueada/);

  closeDatabase();
  setIndexedDBFactory(null);
  await assert.rejects(() => openDatabase(), /no está disponible/);
});

test("adaptador: el store de tareas persiste altas y cambios", async () => {
  setupAdapter();
  const created = await createTask({
    title: "Nueva",
    description: "",
    priority: "normal",
    status: "pending",
    dueDate: "2026-12-21",
    projectId: null,
    categoryId: null,
  });

  await updateTask(created.id, {
    title: "Nueva",
    description: "",
    priority: "high",
    status: "completed",
    dueDate: "2026-12-21",
    projectId: null,
    categoryId: null,
  });

  resetTaskCache();
  closeDatabase();
  const loaded = await loadTasks();

  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].priority, "high");
  assert.equal(loaded[0].status, "completed");
  assert.equal(loaded[0].dueDate, "2026-12-21");
  assert.deepEqual(listTasks(), loaded);
});

test("vista: muestra carga, vacío y error de persistencia", () => {
  const loadingHtml = renderTasksView({
    tasks: [],
    draft: { title: "", description: "", priority: "normal", status: "pending", dueDate: "" },
    editing: false,
    error: "",
    filters: { status: "all", priority: "all", project: "all", category: "all" },
    deleteTask: null,
    today: "2026-12-27",
    loading: true,
  });
  const emptyHtml = renderTasksView({
    tasks: [],
    draft: { title: "", description: "", priority: "normal", status: "pending", dueDate: "" },
    editing: false,
    error: "",
    filters: { status: "all", priority: "all", project: "all", category: "all" },
    deleteTask: null,
    today: "2026-12-27",
  });
  const errorHtml = renderTasksView({
    tasks: [],
    draft: { title: "", description: "", priority: "normal", status: "pending", dueDate: "" },
    editing: false,
    error: "",
    filters: { status: "all", priority: "all", project: "all", category: "all" },
    deleteTask: null,
    today: "2026-12-27",
    loadError: "IndexedDB no está disponible en este navegador.",
  });

  assert.match(loadingHtml, /Cargando tareas/);
  assert.doesNotMatch(loadingHtml, /No hay tareas. Crea una/);
  assert.match(emptyHtml, /No hay tareas. Crea una/);
  assert.match(errorHtml, /IndexedDB no está disponible/);
  assert.match(errorHtml, /Reintentar carga/);
});
