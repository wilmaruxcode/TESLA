import assert from "node:assert/strict";
import test from "node:test";
import { closeDatabase, openDatabase, setIndexedDBFactory } from "../src/db/database.js";
import { create, getById, update } from "../src/db/project.repository.js";
import {
  emptyProjectDraft,
  readProjectFormDraft,
  validateProjectDraft,
} from "../src/modules/projects/project.logic.js";
import {
  createProject,
  loadProjects,
  resetProjectCache,
  updateProject,
} from "../src/modules/projects/project.store.js";
import { createMemoryIndexedDB } from "./idb-adapter.js";

const baseTime = "2026-12-20T10:00:00.000Z";

function setupDb() {
  const adapter = createMemoryIndexedDB();
  closeDatabase();
  resetProjectCache();
  setIndexedDBFactory(adapter);
  return adapter;
}

test("readProjectFormDraft devuelve borrador vacío si no hay formulario", () => {
  assert.deepEqual(readProjectFormDraft(null), emptyProjectDraft());
  assert.deepEqual(readProjectFormDraft({}), emptyProjectDraft());
});

test("crear proyecto con descripción en repositorio", async () => {
  setupDb();
  await openDatabase();
  const stored = await create({
    id: "p1",
    name: "Alpha",
    description: "Primera descripción",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  assert.equal(stored.description, "Primera descripción");
  assert.equal((await getById("p1")).description, "Primera descripción");
});

test("crear proyecto con descripción vacía", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p2",
    name: "Sin notas",
    description: "",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  assert.equal((await getById("p2")).description, "");
});

test("editar descripción existente y conservar id y createdAt", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p3",
    name: "Editable",
    description: "Original",
    color: "#38BDF8",
    categoryId: null,
    createdAt: baseTime,
  });

  const updated = await update({
    id: "p3",
    name: "Editable",
    description: "Modificada",
    color: "#38BDF8",
    categoryId: null,
    createdAt: baseTime,
  });

  assert.equal(updated.description, "Modificada");
  const row = await getById("p3");
  assert.equal(row.description, "Modificada");
  assert.equal(row.id, "p3");
  assert.equal(row.createdAt, baseTime);
});

test("vaciar descripción en actualización", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p4",
    name: "Borrable",
    description: "Quitar esto",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  await update({
    id: "p4",
    name: "Borrable",
    description: "",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  assert.equal((await getById("p4")).description, "");
});

test("editar nombre y descripción simultáneamente", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p5",
    name: "Antiguo",
    description: "A",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  await update({
    id: "p5",
    name: "Nuevo nombre",
    description: "B",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  const row = await getById("p5");
  assert.equal(row.name, "Nuevo nombre");
  assert.equal(row.description, "B");
});

test("editar descripción y color simultáneamente", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p6",
    name: "Color",
    description: "Nota",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  await update({
    id: "p6",
    name: "Color",
    description: "Nota 2",
    color: "#FACC15",
    categoryId: null,
    createdAt: baseTime,
  });

  const row = await getById("p6");
  assert.equal(row.description, "Nota 2");
  assert.equal(row.color, "#FACC15");
});

test("store: crear y actualizar descripción", async () => {
  setupDb();
  await openDatabase();
  await loadProjects();

  const created = await createProject({
    name: "Store",
    description: "Inicial",
    color: null,
    categoryId: null,
  });

  const edited = await updateProject(created.id, {
    name: "Store",
    description: "Tras edición",
    color: "#69C18D",
    categoryId: null,
  });

  assert.equal(edited.description, "Tras edición");
  assert.equal(edited.createdAt, created.createdAt);
  const list = await loadProjects();
  assert.equal(list.find((p) => p.id === created.id)?.description, "Tras edición");
});

test("descripción persiste tras cerrar y reabrir la base de datos", async () => {
  setupDb();
  await openDatabase();
  await create({
    id: "p7",
    name: "Persistente",
    description: "Sigue aquí",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  closeDatabase();
  await openDatabase();
  assert.equal((await getById("p7")).description, "Sigue aquí");
});

test("actualización fallida no altera la descripción almacenada", async () => {
  const adapter = setupDb();
  await openDatabase();
  await create({
    id: "p8",
    name: "Falla",
    description: "Estable",
    color: null,
    categoryId: null,
    createdAt: baseTime,
  });

  adapter.failNextOperation();
  await assert.rejects(() =>
    update({
      id: "p8",
      name: "Falla",
      description: "No debe guardarse",
      color: null,
      categoryId: null,
      createdAt: baseTime,
    }),
  );

  assert.equal((await getById("p8")).description, "Estable");
});

test("integración: draft obsoleto en memoria pero valores de formulario válidos al guardar", async () => {
  setupDb();
  await openDatabase();
  await loadProjects();

  const created = await createProject({
    name: "UI",
    description: "Descripción anterior",
    color: null,
    categoryId: null,
  });

  const staleUiDraft = { name: "UI", description: "Descripción anterior", color: "" };
  const formAfterUserEdit = {
    name: "UI",
    description: "Descripción editada en el formulario",
    color: "",
  };

  assert.notEqual(staleUiDraft.description, formAfterUserEdit.description);

  const validated = validateProjectDraft(formAfterUserEdit);
  assert.equal(validated.ok, true);

  const saved = await updateProject(created.id, validated.value);
  assert.equal(saved.description, "Descripción editada en el formulario");

  closeDatabase();
  await openDatabase();
  assert.equal((await getById(created.id)).description, "Descripción editada en el formulario");
});