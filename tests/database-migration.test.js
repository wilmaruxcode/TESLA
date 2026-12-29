import assert from "node:assert/strict";
import test from "node:test";
import {
  closeDatabase,
  openDatabase,
  PROJECT_INDEXES,
  PROJECT_STORE,
  setIndexedDBFactory,
  TASK_INDEXES,
  TASK_STORE,
} from "../src/db/database.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

const legacyTask = {
  id: "legacy-1",
  title: "Tarea heredada",
  description: "",
  priority: "normal",
  status: "pending",
  dueDate: null,
  projectId: null,
  categoryId: null,
  createdAt: "2026-12-01T08:00:00.000Z",
};

test("migra v1 con tareas a v2 conservando datos e índices", async () => {
  const adapter = createMemoryIndexedDB();
  adapter.seedV1("tesla", {
    tasks: [legacyTask],
    taskIndexes: TASK_INDEXES.map((index) => ({ ...index, unique: false })),
  });

  setIndexedDBFactory(adapter);
  closeDatabase();
  await openDatabase();
  const schema = adapter.inspect("tesla");

  assert.equal(schema.version, 3);
  assert.deepEqual(schema.records.tasks, [legacyTask]);
  assert.ok(schema.stores.includes(TASK_STORE));
  assert.ok(schema.stores.includes(PROJECT_STORE));
  assert.ok(schema.stores.includes("events"));
  assert.ok(schema.stores.includes("notes"));
  assert.ok(schema.stores.includes("categories"));
  assert.ok(schema.stores.includes("settings"));

  const projectNames = schema.indexes
    .filter((index) => index.store === PROJECT_STORE)
    .map((index) => index.name)
    .sort();
  assert.deepEqual(projectNames, PROJECT_INDEXES.map((index) => index.name).sort());
});

test("instalación nueva en v2 crea ambos almacenes", async () => {
  const adapter = createMemoryIndexedDB();
  setIndexedDBFactory(adapter);
  closeDatabase();
  await openDatabase();

  const schema = adapter.inspect("tesla");
  assert.equal(schema.version, 3);
  assert.ok(schema.stores.includes(TASK_STORE));
  assert.ok(schema.stores.includes(PROJECT_STORE));
  assert.ok(schema.stores.includes("events"));
});