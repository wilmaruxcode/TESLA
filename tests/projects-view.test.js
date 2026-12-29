import assert from "node:assert/strict";
import test from "node:test";
import { renderProjectsView } from "../src/modules/projects/projects.view.js";

test("vista: tolera reassignModal nulo y muestra lista vacía", () => {
  const html = renderProjectsView({
    projects: [],
    tasksByProjectId: new Map(),
    today: "2026-12-27",
    loading: false,
    loadError: "",
    persistError: "",
    mode: "list",
    draft: { name: "", description: "", color: "" },
    formError: "",
    selectedProject: null,
    selectedTasks: [],
    deleteProject: null,
    deleteLinkedCount: 0,
    associateOpen: false,
    associateCandidates: [],
    projectsById: new Map(),
    reassignModal: null,
  });

  assert.match(html, /Aún no hay proyectos/);
  assert.match(html, /Nuevo proyecto/);
});

test("vista: el formulario incluye el selector de categoría", () => {
  const html = renderProjectsView({
    projects: [],
    tasksByProjectId: new Map(),
    today: "2026-12-27",
    loading: false,
    loadError: "",
    persistError: "",
    mode: "form",
    draft: { name: "", description: "", color: "", categoryId: "" },
    formError: "",
    selectedProject: null,
    selectedTasks: [],
    deleteProject: null,
    deleteLinkedCount: 0,
    associateOpen: false,
    associateCandidates: [],
    projectsById: new Map(),
    reassignModal: null,
    categories: [{ id: "c1", name: "Ingeniería" }],
  });

  assert.match(html, /id="project-category"/);
  assert.match(html, /Ingeniería/);
});