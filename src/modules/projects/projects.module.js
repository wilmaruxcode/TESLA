import { refreshTasksAndProjects } from "../../core/coherence.js";
import { renderShellIcons } from "../../components/icons.js";
import { setTaskProjectId } from "../../db/task.repository.js";
import { listTasks, loadTasks } from "../tasks/task.store.js";
import { listCategories, loadCategories } from "../settings/category.store.js";
import { todayIso } from "../tasks/task.logic.js";
import {
  emptyProjectDraft,
  readProjectFormDraft,
  validateProjectDraft,
} from "./project.logic.js";
import {
  createProject,
  listProjects,
  loadProjects,
  removeProject,
  updateProject,
} from "./project.store.js";
import { renderProjectsView } from "./projects.view.js";

function persistMessage(error) {
  return error?.message || "No se pudieron guardar los cambios de los proyectos.";
}

function groupTasksByProject(tasks) {
  const map = new Map();
  tasks.forEach((task) => {
    if (!task.projectId) {
      return;
    }

    const bucket = map.get(task.projectId) ?? [];
    bucket.push(task);
    map.set(task.projectId, bucket);
  });

  return map;
}

export function mountProjects(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    mode: "list",
    draft: emptyProjectDraft(),
    editingId: null,
    formError: "",
    persistError: "",
    loadError: "",
    loading: true,
    selectedId: null,
    deleteId: null,
    deleteLinkedCount: 0,
    associateOpen: false,
    reassignTaskId: null,
    busy: false,
    restoreFocus: null,
    deleteTriggerId: null,
  };

  let active = true;
  let loadToken = 0;

  const shellNodes = () => [
    document.querySelector(".skip-link"),
    document.querySelector(".app-header"),
    document.querySelector("#sidebar"),
    document.querySelector(".sidebar-backdrop"),
  ];

  const setModalIsolation = (open) => {
    const nodes = [
      ...shellNodes(),
      view.querySelector(".projects-hero"),
      ...view.querySelectorAll(".projects-list-panel, .projects-layout__detail, .project-form-panel"),
    ];

    nodes.forEach((node) => {
      if (node) {
        node.inert = open;
      }
    });
  };

  const projectsById = () => new Map(listProjects().map((project) => [project.id, project]));

  const syncDraftFromOpenForm = () => {
    if (ui.mode !== "form") {
      return;
    }

    const form = view.querySelector("#project-form");
    if (form instanceof HTMLFormElement) {
      ui.draft = readProjectFormDraft(form);
    }
  };

  const render = ({ focus } = {}) => {
    if (!active || !view.isConnected) {
      return;
    }

    syncDraftFromOpenForm();

    const projects = listProjects();
    const tasks = listTasks();
    const tasksByProjectId = groupTasksByProject(tasks);
    const selectedProject = projects.find((project) => project.id === ui.selectedId) ?? null;
    const selectedTasks = selectedProject ? (tasksByProjectId.get(selectedProject.id) ?? []) : [];

    const reassignTask = ui.reassignTaskId
      ? tasks.find((task) => task.id === ui.reassignTaskId)
      : null;
    const reassignModal =
      reassignTask && selectedProject
        ? {
            task: reassignTask,
            fromProject: reassignTask.projectId ? projectsById().get(reassignTask.projectId) : null,
            toProject: selectedProject,
          }
        : null;

    const associateCandidates = selectedProject
      ? tasks.filter((task) => task.projectId !== selectedProject.id)
      : [];

    view.innerHTML = renderProjectsView({
      projects,
      tasksByProjectId,
      today: todayIso(),
      loading: ui.loading,
      loadError: ui.loadError,
      persistError: ui.persistError,
      mode: ui.mode,
      draft: { ...ui.draft, editingId: ui.editingId },
      formError: ui.formError,
      selectedProject,
      selectedTasks,
      deleteProject: projects.find((project) => project.id === ui.deleteId) ?? null,
      deleteLinkedCount: ui.deleteLinkedCount,
      associateOpen: ui.associateOpen,
      associateCandidates,
      projectsById: projectsById(),
      reassignModal,
      categories: listCategories(),
    });

    renderShellIcons(view);
    setModalIsolation(Boolean(ui.deleteId || ui.reassignTaskId));

    if (focus === "name" || ui.formError) {
      view.querySelector("#project-name")?.focus();
    }

    if (ui.deleteId) {
      view.querySelector("[data-action='cancel-delete-project']")?.focus();
    }
  };

  const refreshFromStore = async () => {
    const token = ++loadToken;
    ui.loading = true;
    ui.loadError = "";
    render();

    try {
      await Promise.all([loadProjects(), loadTasks(), loadCategories()]);
      if (!active || token !== loadToken) {
        return;
      }
      ui.loading = false;
      render();
    } catch (error) {
      if (!active || token !== loadToken) {
        return;
      }
      ui.loading = false;
      ui.loadError = persistMessage(error);
      render();
    }
  };

  view.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const form = target.closest("#project-form");
    if (form instanceof HTMLFormElement) {
      ui.draft = readProjectFormDraft(form);
    }
  });

  view.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    if (target.closest("#project-form")) {
      const form = view.querySelector("#project-form");
      if (form instanceof HTMLFormElement) {
        ui.draft = readProjectFormDraft(form);
      }
    }
  });

  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "project-form" || ui.busy) {
      return;
    }

    ui.draft = readProjectFormDraft(form);
    const result = validateProjectDraft(ui.draft);

    if (!result.ok) {
      ui.formError = result.message;
      render({ focus: "name" });
      return;
    }

    ui.busy = true;
    ui.persistError = "";
    ui.formError = "";

    try {
      if (ui.editingId) {
        const updated = await updateProject(ui.editingId, result.value);
        if (!updated) {
          throw new Error("No se encontró el proyecto para actualizar.");
        }
      } else {
        await createProject(result.value);
      }

      ui.mode = ui.selectedId ? "detail" : "list";
      ui.draft = emptyProjectDraft();
      ui.editingId = null;
      render();
    } catch (error) {
      ui.persistError = persistMessage(error);
      ui.formError = persistMessage(error);
      render({ focus: "name" });
    } finally {
      ui.busy = false;
    }
  });

  view.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button || ui.busy) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "retry-load") {
      await refreshFromStore();
      return;
    }

    if (action === "new-project") {
      ui.mode = "form";
      ui.editingId = null;
      ui.draft = emptyProjectDraft();
      ui.formError = "";
      render({ focus: "name" });
      return;
    }

    if (action === "cancel-project-form") {
      ui.mode = ui.selectedId ? "detail" : "list";
      ui.editingId = null;
      ui.draft = emptyProjectDraft();
      ui.formError = "";
      render();
      return;
    }

    if (action === "open-project") {
      ui.selectedId = id;
      ui.mode = "detail";
      ui.associateOpen = false;
      render();
      return;
    }

    if (action === "close-detail") {
      ui.selectedId = null;
      ui.mode = "list";
      ui.associateOpen = false;
      render();
      return;
    }

    if (action === "edit-project") {
      const project = listProjects().find((item) => item.id === id);
      if (!project) {
        return;
      }

      ui.mode = "form";
      ui.editingId = project.id;
      ui.associateOpen = false;
      ui.draft = {
        name: project.name,
        description: project.description ?? "",
        color: project.color ?? "",
        categoryId: project.categoryId ?? "",
      };
      ui.formError = "";
      render({ focus: "name" });
      return;
    }

    if (action === "ask-delete-project") {
      const project = listProjects().find((item) => item.id === id);
      if (!project) {
        return;
      }

      const linked = listTasks().filter((task) => task.projectId === project.id).length;
      ui.deleteId = project.id;
      ui.deleteLinkedCount = linked;
      ui.deleteTriggerId = id;
      render();
      return;
    }

    if (action === "cancel-delete-project") {
      ui.deleteId = null;
      render();
      return;
    }

    if (action === "confirm-delete-project" && ui.deleteId) {
      ui.busy = true;
      ui.persistError = "";

      try {
        const removed = await removeProject(ui.deleteId);
        if (!removed) {
          throw new Error("No se encontró el proyecto para eliminar.");
        }

        await refreshTasksAndProjects();
        if (ui.selectedId === ui.deleteId) {
          ui.selectedId = null;
          ui.mode = "list";
        }
        ui.deleteId = null;
        render();
      } catch (error) {
        ui.persistError = persistMessage(error);
        ui.deleteId = null;
        render();
      } finally {
        ui.busy = false;
      }
      return;
    }

    if (action === "open-associate") {
      ui.associateOpen = true;
      render();
      return;
    }

    if (action === "close-associate") {
      ui.associateOpen = false;
      render();
      return;
    }

    if (action === "associate-task" && ui.selectedId) {
      ui.busy = true;
      ui.persistError = "";

      try {
        await setTaskProjectId(id, ui.selectedId);
        await refreshTasksAndProjects();
        ui.associateOpen = false;
        render();
      } catch (error) {
        ui.persistError = persistMessage(error);
        render();
      } finally {
        ui.busy = false;
      }
      return;
    }

    if (action === "confirm-reassign") {
      ui.reassignTaskId = id;
      render();
      return;
    }

    if (action === "cancel-reassign") {
      ui.reassignTaskId = null;
      render();
      return;
    }

    if (action === "confirm-reassign-task" && ui.selectedId) {
      ui.busy = true;
      ui.persistError = "";

      try {
        await setTaskProjectId(id, ui.selectedId);
        await refreshTasksAndProjects();
        ui.reassignTaskId = null;
        ui.associateOpen = false;
        render();
      } catch (error) {
        ui.persistError = persistMessage(error);
        render();
      } finally {
        ui.busy = false;
      }
      return;
    }

    if (action === "unlink-task") {
      ui.busy = true;
      ui.persistError = "";

      try {
        await setTaskProjectId(id, null);
        await refreshTasksAndProjects();
        render();
      } catch (error) {
        ui.persistError = persistMessage(error);
        render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("keydown", (event) => {
    if (!ui.deleteId && !ui.reassignTaskId) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      ui.deleteId = null;
      ui.reassignTaskId = null;
      render();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const dialog = view.querySelector("[role='dialog']");
    if (!dialog) {
      return;
    }

    const items = [...dialog.querySelectorAll("button")];
    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  refreshFromStore();

  return () => {
    active = false;
  };
}