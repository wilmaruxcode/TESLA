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