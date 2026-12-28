import assert from "node:assert/strict";
import test from "node:test";
import { closeDatabase, openDatabase, setIndexedDBFactory } from "../src/db/database.js";
import { DuplicateProjectNameError, create, deleteProjectAndUnlinkTasks, getById } from "../src/db/project.repository.js";
import {
  create as createTask,
  getById as getTaskById,
  getByProjectId,
  setTaskProjectId,
} from "../src/db/task.repository.js";
import { resetProjectCache } from "../src/modules/projects/project.store.js";
import { resetTaskCache } from "../src/modules/tasks/task.store.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

const projectA = {
  id: "proj-a",
  name: "Alpha",
  description: "",
  color: "#38BDF8",
  categoryId: null,
  createdAt: "2026-12-20T10:00:00.000Z",
};

const projectB = {
  id: "proj-b",
  name: "Beta",
  description: "",
  color: null,
  categoryId: null,
  createdAt: "2026-12-20T10:00:00.000Z",
};

const taskLinked = {
  id: "task-1",
  title: "Tarea",
  description: "",
  priority: "normal",
  status: "pending",
  dueDate: null,
  projectId: "proj-a",
  categoryId: null,
  createdAt: "2026-12-20T10:00:00.000Z",
};

function setup() {
  const adapter = createMemoryIndexedDB();
  closeDatabase();
  resetTaskCache();
  resetProjectCache();
  setIndexedDBFactory(adapter);
  return adapter;
}

test("CRUD de proyectos y nombres duplicados normalizados", async () => {
  setup();
  await openDatabase();
  await create(projectA);

  await assert.rejects(() => create({ ...projectB, name: " alpha " }), DuplicateProjectNameError);
});

test("asocia tarea validando proyecto en la misma transacción", async () => {
  setup();
  await openDatabase();
  await create(projectA);
  await createTask({ ...taskLinked, projectId: null });

  const linked = await setTaskProjectId("task-1", "proj-a");
  assert.equal(linked.projectId, "proj-a");
  await assert.rejects(() => setTaskProjectId("task-1", "missing"), /no existe/);
});

test("elimina proyecto y desvincula tareas de forma atómica", async () => {
  setup();
  await openDatabase();
  await create(projectA);
  await createTask(taskLinked);

  const result = await deleteProjectAndUnlinkTasks("proj-a");
  assert.equal(result.unlinkedCount, 1);
  assert.equal(await getById("proj-a"), null);

  const tasks = await getByProjectId("proj-a");
  assert.equal(tasks.length, 0);
  assert.equal((await getTaskById("task-1")).projectId, null);
});

test("aborta si falla una operación durante la eliminación", async () => {
  const adapter = setup();
  await openDatabase();
  await create(projectA);
  await createTask(taskLinked);

  adapter.failNextOperation();
  await assert.rejects(() => deleteProjectAndUnlinkTasks("proj-a"));
  assert.ok(await getById("proj-a"));
  assert.equal((await getByProjectId("proj-a")).length, 1);
  assert.equal((await getTaskById("task-1")).projectId, "proj-a");
});