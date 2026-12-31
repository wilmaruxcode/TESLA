import assert from "node:assert/strict";
import test from "node:test";
import {
  computeProgress,
  normalizeProjectNameForComparison,
  readProjectFormDraft,
  validateProjectColor,
  validateProjectDraft,
} from "../src/modules/projects/project.logic.js";

test("rechaza nombre vacío o solo espacios", () => {
  const result = validateProjectDraft({ name: "  ", description: "", color: "" });
  assert.equal(result.ok, false);
});

test("normaliza unicidad ignorando mayúsculas tras recortar", () => {
  assert.equal(
    normalizeProjectNameForComparison("  Alfa "),
    normalizeProjectNameForComparison("alfa"),
  );
  assert.notEqual(
    normalizeProjectNameForComparison("Alfa"),
    normalizeProjectNameForComparison("Beta"),
  );
});

test("solo permite colores aprobados o vacío", () => {
  assert.equal(validateProjectColor("").ok, true);
  assert.equal(validateProjectColor("#38BDF8").ok, true);
  assert.equal(validateProjectColor("#237FC1").ok, true);
  assert.equal(validateProjectColor("#000000").ok, false);
});

test("el modelo validado no añade campos persistidos extra", () => {
  const result = validateProjectDraft({
    name: "Lanzamiento",
    description: "Q1",
    color: "#69C18D",
  });

  assert.equal(result.ok, true);
  assert.deepEqual(Object.keys(result.value).sort(), ["categoryId", "color", "description", "name"]);
  assert.equal(result.value.categoryId, null);
});

test("recorta espacios en la descripción validada", () => {
  const result = validateProjectDraft({
    name: "Proyecto",
    description: "  Notas internas  ",
    color: "",
  });

  assert.equal(result.ok, true);
  assert.equal(result.value.description, "Notas internas");
});

test("readProjectFormDraft ignora objetos que no son formulario HTML", () => {
  assert.deepEqual(readProjectFormDraft({ tagName: "FORM" }), {
    name: "",
    description: "",
    color: "",
    categoryId: "",
  });
});

test("calcula progreso solo cuando hay tareas", () => {
  assert.deepEqual(computeProgress([]), { percent: null, label: "Sin tareas" });
  assert.deepEqual(computeProgress([{ status: "completed" }, { status: "pending" }]), {
    percent: 50,
    label: "50%",
  });
});