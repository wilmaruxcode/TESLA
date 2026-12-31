import assert from "node:assert/strict";
import test from "node:test";
import { renderTasksView } from "../src/modules/tasks/tasks.view.js";

const base = {
  draft: {
    title: "",
    description: "",
    priority: "normal",
    status: "pending",
    dueDate: "",
    projectId: "",
    categoryId: "",
  },
  editing: false,
  error: "",
  filters: { status: "all", priority: "all", project: "all", category: "all" },
  deleteTask: null,
  today: "2026-12-29",
};

test("muestra el nombre de la categoría persistida", () => {
  const html = renderTasksView({
    ...base,
    tasks: [
      {
        id: "t1",
        title: "Revisar esquema",
        description: "",
        priority: "high",
        status: "pending",
        dueDate: "",
        projectId: null,
        categoryId: "c1",
      },
    ],
    categories: [{ id: "c1", name: "Ingeniería" }],
  });

  assert.match(html, /<li>Ingeniería<\/li>/);
});

test("indica categoría no disponible si el catálogo no la contiene", () => {
  const html = renderTasksView({
    ...base,
    tasks: [
      {
        id: "t2",
        title: "Huérfana",
        description: "",
        priority: "normal",
        status: "pending",
        dueDate: "",
        projectId: null,
        categoryId: "missing",
      },
    ],
    categories: [],
  });

  assert.match(html, /Categoría no disponible/);
});

test("oculta el compositor hasta pedir una nueva tarea", () => {
  const html = renderTasksView({
    ...base,
    tasks: [],
  });

  assert.match(html, /id="task-composer"/);
  assert.match(html, /hidden/);
  assert.match(html, /inert/);
  assert.match(html, /Nueva tarea/);
});
