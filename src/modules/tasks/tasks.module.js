import { playEnergyBurst } from "../../components/energy-burst.js";
import { readRouteSearchParams } from "../../core/router.js";
import { renderShellIcons } from "../../components/icons.js";
import { listProjects, loadProjects } from "../projects/project.store.js";
import { listCategories, loadCategories } from "../settings/category.store.js";
import {
  emptyTaskDraft,
  todayIso,
  validateTaskDraft,
} from "./task.logic.js";
import { createTask, deleteTask, listTasks, loadTasks, updateTask } from "./task.store.js";
import { renderTasksView } from "./tasks.view.js";

const emptyFilters = () => ({
  status: "all",
  priority: "all",
  project: "all",
  category: "all",
});

function readDraft(form) {
  const data = new FormData(form);
  return {
    title: String(data.get("title") ?? ""),
    description: String(data.get("description") ?? ""),
    priority: String(data.get("priority") ?? "normal"),
    status: String(data.get("status") ?? "pending"),
    dueDate: String(data.get("dueDate") ?? ""),
    projectId: String(data.get("projectId") ?? ""),
    categoryId: String(data.get("categoryId") ?? ""),
  };
}

function persistMessage(error) {
  return error?.message || "No se pudieron guardar los cambios de las tareas.";
}

function applyProjectFilterFromRoute(projects) {
  const params = readRouteSearchParams();
  const projectId = params.get("projectId");

  if (!projectId) {
    return { filters: emptyFilters(), notice: "" };
  }

  const project = projects.find((item) => item.id === projectId);
  if (!project) {
    return {
      filters: { ...emptyFilters(), project: projectId },
      notice: "El proyecto del filtro ya no existe. No se muestran tareas de otros proyectos.",
    };
  }

  return {
    filters: { ...emptyFilters(), project: projectId },
    notice: `Filtrando por el proyecto «${project.name}».`,
  };
}

export function mountTasks(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    draft: emptyTaskDraft(),
    editingId: null,
    error: "",
    persistError: "",
    loadError: "",
    loading: true,
    projectsLoading: true,
    filters: emptyFilters(),
    projectFilterNotice: "",
    deleteId: null,
    deleteTriggerId: null,
    restoreFocus: null,
    busy: false,
    composerOpen: false,
    composerRestore: null,
  };

  let active = true;
  let loadToken = 0;

  const shellNodes = () => [
    document.querySelector(".skip-link"),
    document.querySelector(".app-header"),
    document.querySelector("#sidebar"),
    document.querySelector(".sidebar-backdrop"),
  ];

  const composerIsOpen = () => Boolean(ui.composerOpen || ui.editingId || ui.error);

  const setNodesInert = (nodes, open) => {
    nodes.forEach((node) => {
      if (node) {
        node.inert = open;
      }
    });
  };

  const setDrawerInert = () => {
    const drawer = view.querySelector(".task-drawer");
    if (drawer) {
      drawer.inert = Boolean(ui.deleteId) || !composerIsOpen();
    }
  };

  const setDeleteModalIsolation = (open) => {
    setNodesInert(
      [
        ...shellNodes(),
        view.querySelector(".tasks-hero"),
        view.querySelector(".task-list-panel"),
      ],
      open,
    );
    setDrawerInert();
  };

  const setComposerIsolation = (open) => {
    setNodesInert(
      [...shellNodes(), view.querySelector(".tasks-hero"), view.querySelector(".task-list-panel")],
      open,
    );
  };

  const restoreDeleteFocus = () => {
    const triggerId = ui.deleteTriggerId;
    const restore = ui.restoreFocus;
    ui.deleteTriggerId = null;
    ui.restoreFocus = null;

    if (restore === "after-delete") {
      const nextDelete = view.querySelector("[data-action='ask-delete']");
      if (nextDelete) {
        nextDelete.focus();
        return;
      }

      view.querySelector("#task-title")?.focus();
      return;
    }

    if (!triggerId) {
      return;
    }

    view.querySelector(`[data-action="ask-delete"][data-id="${CSS.escape(triggerId)}"]`)?.focus();
  };

  const restoreComposerFocus = () => {
    const restore = ui.composerRestore;
    ui.composerRestore = null;

    if (restore && restore !== "new") {
      view.querySelector(`[data-action="edit"][data-id="${CSS.escape(restore)}"]`)?.focus();
      return;
    }

    view.querySelector("[data-action='open-composer']")?.focus();
  };

  const render = ({ focus } = {}) => {
    if (!active || !view.isConnected) {
      return;
    }

    const tasks = listTasks();
    const projects = listProjects();

    view.innerHTML = renderTasksView({
      tasks,
      projects,
      categories: listCategories(),
      draft: ui.draft,
      editing: Boolean(ui.editingId),
      error: ui.error,
      persistError: ui.persistError,
      filters: ui.filters,
      deleteTask: tasks.find((task) => task.id === ui.deleteId) ?? null,
      today: todayIso(),
      loading: ui.loading || ui.projectsLoading,
      loadError: ui.loadError,
      projectFilterNotice: ui.projectFilterNotice,
      composerOpen: ui.composerOpen,
    });
    renderShellIcons(view);
    setDeleteModalIsolation(Boolean(ui.deleteId));
    if (!ui.deleteId) {
      setComposerIsolation(composerIsOpen());
    }
    setDrawerInert();

    if (ui.deleteId) {
      view.querySelector("[data-action='cancel-delete']")?.focus();
    } else if (ui.restoreFocus) {
      restoreDeleteFocus();
    } else if (focus === "title" || ui.error) {
      view.querySelector("#task-title")?.focus();
    } else if (ui.composerRestore) {
      restoreComposerFocus();
    }
  };

  const syncRouteProjectFilter = () => {
    const projects = listProjects();
    const applied = applyProjectFilterFromRoute(projects);
    ui.filters = applied.filters;
    ui.projectFilterNotice = applied.notice;
  };

  const refreshFromStore = async () => {
    const token = ++loadToken;
    ui.loading = true;
    ui.projectsLoading = true;
    ui.loadError = "";
    render();

    try {
      await Promise.all([loadTasks(), loadProjects(), loadCategories()]);
      if (!active || token !== loadToken) {
        return;
      }
      ui.loading = false;
      ui.projectsLoading = false;
      syncRouteProjectFilter();
      render();
    } catch (error) {
      if (!active || token !== loadToken) {
        return;
      }
      ui.loading = false;
      ui.projectsLoading = false;
      ui.loadError = persistMessage(error);
      render();
    }
  };

  const onHashChange = () => {
    syncRouteProjectFilter();
    render();
  };

  window.addEventListener("hashchange", onHashChange);

  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "task-form" || ui.busy) {
      return;
    }

    ui.draft = readDraft(form);
    const result = validateTaskDraft(ui.draft);

    if (!result.ok) {
      ui.error = result.message;
      ui.composerOpen = true;
      render({ focus: "title" });
      return;
    }

    ui.busy = true;
    ui.persistError = "";

    try {
      if (ui.editingId) {
        const updated = await updateTask(ui.editingId, result.value);
        if (!updated) {
          throw new Error("No se encontró la tarea para actualizar.");
        }
      } else {
        await createTask(result.value);
      }

      await loadProjects();

      ui.composerRestore = ui.editingId || "new";
      ui.draft = emptyTaskDraft();
      ui.editingId = null;
      ui.composerOpen = false;
      ui.error = "";
      render();
    } catch (error) {
      ui.persistError = persistMessage(error);
      render();
    } finally {
      ui.busy = false;
    }
  });

  view.addEventListener("change", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const filter = target.dataset.filter;
    if (filter && target instanceof HTMLSelectElement) {
      ui.filters = { ...ui.filters, [filter]: target.value };
      ui.draft = readDraftFromForm();
      if (filter === "project") {
        ui.projectFilterNotice =
          target.value !== "all" && target.value !== "none"
            ? `Filtrando por el proyecto «${listProjects().find((p) => p.id === target.value)?.name ?? ""}».`
            : "";
      }
      render();
      return;
    }

    if (target.dataset.action === "set-status" && target instanceof HTMLSelectElement) {
      const current = listTasks().find((task) => task.id === target.dataset.id);
      if (!current || ui.busy) {
        return;
      }

      ui.busy = true;
      ui.persistError = "";

      try {
        const updated = await updateTask(current.id, {
          title: current.title,
          description: current.description,
          priority: current.priority,
          status: target.value,
          dueDate: current.dueDate,
          projectId: current.projectId,
          categoryId: current.categoryId,
        });

        if (!updated) {
          throw new Error("No se encontró la tarea para actualizar.");
        }

        await loadProjects();
        ui.draft = readDraftFromForm();
        render();

        if (updated.status === "completed" && current.status !== "completed") {
          playEnergyBurst(view.querySelector(`#task-${CSS.escape(updated.id)}-title`)?.closest(".task-card"));
        }
      } catch (error) {
        ui.persistError = persistMessage(error);
        render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "retry-load") {
      await refreshFromStore();
      return;
    }

    if (action === "open-composer") {
      ui.composerOpen = true;
      ui.error = "";
      if (!ui.editingId) {
        ui.draft = emptyTaskDraft();
      }
      render({ focus: "title" });
      return;
    }

    if (action === "close-composer") {
      ui.composerRestore = "new";
      ui.composerOpen = false;
      ui.editingId = null;
      ui.error = "";
      ui.draft = emptyTaskDraft();
      render();
      return;
    }

    if (action === "edit") {
      const task = listTasks().find((item) => item.id === id);
      if (!task) {
        return;
      }

      ui.editingId = task.id;
      ui.composerOpen = true;
      ui.error = "";
      ui.draft = {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ?? "",
        projectId: task.projectId ?? "",
        categoryId: task.categoryId ?? "",
      };
      render({ focus: "title" });
      return;
    }

    if (action === "cancel-edit") {
      ui.composerRestore = ui.editingId;
      ui.editingId = null;
      ui.composerOpen = false;
      ui.error = "";
      ui.draft = emptyTaskDraft();
      render();
      return;
    }

    if (action === "ask-delete") {
      ui.deleteTriggerId = id;
      ui.restoreFocus = null;
      ui.deleteId = id;
      ui.draft = readDraftFromForm();
      render();
      return;
    }

    if (action === "cancel-delete") {
      ui.deleteId = null;
      ui.restoreFocus = "trigger";
      render();
      return;
    }

    if (action === "confirm-delete" && ui.deleteId && !ui.busy) {
      const removedId = ui.deleteId;
      ui.busy = true;
      ui.persistError = "";

      try {
        const removed = await deleteTask(removedId);
        if (!removed) {
          throw new Error("No se encontró la tarea para eliminar.");
        }

        await loadProjects();

        if (ui.editingId === removedId) {
          ui.editingId = null;
          ui.draft = emptyTaskDraft();
          ui.error = "";
        }
        ui.deleteId = null;
        ui.restoreFocus = "after-delete";
        render();
      } catch (error) {
        ui.persistError = persistMessage(error);
        ui.deleteId = null;
        render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("keydown", (event) => {
    const composerOpen = composerIsOpen();
    if (!ui.deleteId && !composerOpen) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (ui.deleteId) {
        ui.deleteId = null;
        ui.restoreFocus = "trigger";
      } else {
        ui.composerRestore = ui.editingId || "new";
        ui.composerOpen = false;
        ui.editingId = null;
        ui.error = "";
        ui.draft = emptyTaskDraft();
      }
      render();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const dialog = ui.deleteId
      ? view.querySelector(".modal[role='dialog']")
      : view.querySelector("#task-composer");
    if (!dialog) {
      return;
    }

    const items = [
      ...dialog.querySelectorAll("button, [href], input, select, textarea"),
    ].filter((node) => !node.hasAttribute("disabled") && node.tabIndex !== -1);
    const first = items[0];
    const last = items[items.length - 1];

    if (!first || !last) {
      return;
    }

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function readDraftFromForm() {
    const form = view.querySelector("#task-form");
    return form ? readDraft(form) : ui.draft;
  }

  refreshFromStore();

  return () => {
    active = false;
    window.removeEventListener("hashchange", onHashChange);
  };
}