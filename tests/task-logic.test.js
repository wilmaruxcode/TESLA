import assert from "node:assert/strict";
import test from "node:test";
import {
  displayStatus,
  filterTasks,
  formatDisplayDate,
  validateTaskDraft,
} from "../src/modules/tasks/task.logic.js";

const today = "2026-12-23";

test("rechaza una tarea sin título", () => {
  const result = validateTaskDraft({
    title: "   ",
    description: "nota",
    priority: "high",
    status: "pending",
    dueDate: "",
  });

  assert.equal(result.ok, false);
  assert.equal(result.message, "Debe ingresar un título para la tarea");
});

test("acepta projectId en el borrador y normaliza vacío a null", () => {
  const withProject = validateTaskDraft({
    title: "T",
    description: "",
    priority: "normal",
    status: "pending",
    dueDate: "",
    projectId: "proj-1",
  });

  assert.equal(withProject.ok, true);
  assert.equal(withProject.value.projectId, "proj-1");
});

test("normaliza una tarea válida y deja categoría vacía", () => {
  const result = validateTaskDraft({
    title: "  Preparar informe ",
    description: " Revisar datos ",
    priority: "high",
    status: "in_progress",
    dueDate: "2026-12-20",
  });

  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    title: "Preparar informe",
    description: "Revisar datos",
    priority: "high",
    status: "in_progress",
    dueDate: "2026-12-20",
    projectId: null,
    categoryId: null,
  });
});

test("marca como vencida una tarea abierta con fecha anterior", () => {
  assert.equal(
    displayStatus({ status: "pending", dueDate: "2026-12-20" }, today),
    "overdue",
  );
  assert.equal(
    displayStatus({ status: "completed", dueDate: "2026-12-20" }, today),
    "completed",
  );
});

test("filtra por identificador concreto de proyecto", () => {
  const tasks = [
    { id: "1", title: "A", status: "pending", priority: "normal", dueDate: null, projectId: "p1", categoryId: null },
    { id: "2", title: "B", status: "pending", priority: "normal", dueDate: null, projectId: null, categoryId: null },
  ];

  const visible = filterTasks(tasks, {
    status: "all",
    priority: "all",
    project: "p1",
    category: "all",
  }, today);

  assert.deepEqual(visible.map((task) => task.id), ["1"]);
});

test("filtra por estado visible y prioridad", () => {
  const tasks = [
    { id: "1", title: "A", status: "pending", priority: "high", dueDate: "2026-12-20", projectId: null, categoryId: null },
    { id: "2", title: "B", status: "pending", priority: "low", dueDate: "2026-12-30", projectId: null, categoryId: null },
  ];

  const visible = filterTasks(tasks, {
    status: "overdue",
    priority: "high",
    project: "all",
    category: "all",
  }, today);

  assert.deepEqual(visible.map((task) => task.id), ["1"]);
});

test("muestra la fecha como DD/MM/YYYY", () => {
  assert.equal(formatDisplayDate("2026-12-20"), "20/12/2026");
  assert.equal(formatDisplayDate(""), "");
});
