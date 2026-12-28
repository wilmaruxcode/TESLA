import assert from "node:assert/strict";
import test from "node:test";
import { closeDatabase, setIndexedDBFactory } from "../src/db/database.js";
import {
  createProject,
  listProjects,
  loadProjects,
  removeProject,
  resetProjectCache,
} from "../src/modules/projects/project.store.js";
import { resetTaskCache } from "../src/modules/tasks/task.store.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

function setup() {
  const adapter = createMemoryIndexedDB();
  closeDatabase();
  resetTaskCache();
  resetProjectCache();
  setIndexedDBFactory(adapter);
  return adapter;
}

test("descarta cargas obsoletas y respeta mutaciones concurrentes", async () => {
  const adapter = setup();
  const hold = adapter.holdNextGetAll();

  const loadPromise = loadProjects();
  await hold.started;

  const created = await createProject({
    name: "Concurrente",
    description: "",
    color: null,
    categoryId: null,
  });

  hold.release();
  await loadPromise;

  const projects = listProjects();
  assert.equal(projects.length, 1);
  assert.equal(projects[0].id, created.id);
});

test("recarga coherente tras eliminar un proyecto", async () => {
  setup();
  const created = await createProject({
    name: "Borrar",
    description: "",
    color: null,
    categoryId: null,
  });

  await removeProject(created.id);
  await loadProjects();

  assert.equal(listProjects().length, 0);
});