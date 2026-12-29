import assert from "node:assert/strict";
import test from "node:test";
import { closeDatabase, openDatabase, setIndexedDBFactory } from "../src/db/database.js";
import { exportBackup, importBackupReplace, validateBackupPayload } from "../src/db/backup.js";
import { resetCategoryCache } from "../src/modules/settings/category.store.js";
import { resetEventCache } from "../src/modules/events/event.store.js";
import { resetNoteCache } from "../src/modules/notes/note.store.js";
import { resetProjectCache } from "../src/modules/projects/project.store.js";
import { resetTaskCache } from "../src/modules/tasks/task.store.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

function setup() {
  const adapter = createMemoryIndexedDB();
  setIndexedDBFactory(adapter);
  closeDatabase();
  resetTaskCache();
  resetProjectCache();
  resetEventCache();
  resetNoteCache();
  resetCategoryCache();
  return adapter;
}

test("exporta e importa un respaldo válido", async () => {
  setup();
  await openDatabase();
  const empty = await exportBackup();

  const payload = {
    ...empty,
    tasks: [
      {
        id: "t1",
        title: "Demo",
        description: "",
        priority: "normal",
        status: "pending",
        dueDate: "2026-12-30",
        projectId: null,
        categoryId: null,
        createdAt: "2026-12-01T10:00:00.000Z",
      },
    ],
    categories: [{ id: "c1", name: "General" }],
  };

  validateBackupPayload(payload);
  await importBackupReplace(payload);
  const after = await exportBackup();
  assert.equal(after.tasks.length, 1);
  assert.equal(after.categories[0].name, "General");
});