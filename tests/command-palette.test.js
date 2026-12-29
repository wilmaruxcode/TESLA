import assert from "node:assert/strict";
import test from "node:test";
import { collectSearchResults } from "../src/components/command-palette.js";

const sources = {
  tasks: [{ id: "t1", title: "Calibrar sensor", description: "banco" }],
  projects: [{ id: "p1", name: "Lanzamiento", description: "Q1" }],
  notes: [{ id: "n1", title: "Bitácora", content: "presión estable" }],
  events: [{ id: "e1", title: "Revisión", note: "sala 2", date: "2026-12-29" }],
};

test("busca sobre tareas, proyectos, notas y eventos reales", () => {
  assert.equal(collectSearchResults("sensor", sources)[0].kind, "task");
  assert.equal(collectSearchResults("lanzamiento", sources)[0].kind, "project");
  assert.equal(collectSearchResults("presión", sources)[0].kind, "note");
  assert.equal(collectSearchResults("revisión", sources)[0].kind, "event");
});

test("no inventa resultados cuando no hay coincidencias", () => {
  assert.deepEqual(collectSearchResults("zzzz", sources), []);
});
