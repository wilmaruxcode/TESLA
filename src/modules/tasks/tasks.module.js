import { renderShellIcons } from "../../components/icons.js";
import {
  emptyTaskDraft,
  todayIso,
  validateTaskDraft,
} from "./task.logic.js";
import { createTask, deleteTask, listTasks, updateTask } from "./task.store.js";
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
  };
}

export function mountTasks(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    draft: emptyTaskDraft(),
    editingId: null,
    error: "",
    filters: emptyFilters(),
    deleteId: null,
    deleteTriggerId: null,
    restoreFocus: null,
  };

  const shellNodes = () => [
    document.querySelector(".skip-link"),
    document.querySelector(".app-header"),
    document.querySelector("#sidebar"),
    document.querySelector(".sidebar-backdrop"),
  ];

  const setDeleteModalIsolation = (open) => {
    const nodes = [
      ...shellNodes(),
      view.querySelector(".tasks-hero"),
      ...view.querySelectorAll(".task-panel"),
    ];

    nodes.forEach((node) => {
      if (node) {
        node.inert = open;
      }
    });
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

  const render = ({ focus } = {}) => {
    const tasks = listTasks();
    view.innerHTML = renderTasksView({
      tasks,
      draft: ui.draft,
      editing: Boolean(ui.editingId),
      error: ui.error,
      filters: ui.filters,
      deleteTask: tasks.find((task) => task.id === ui.deleteId) ?? null,
      today: todayIso(),
    });
    renderShellIcons(view);
    setDeleteModalIsolation(Boolean(ui.deleteId));

    if (ui.deleteId) {
      view.querySelector("[data-action='cancel-delete']")?.focus();
    } else if (ui.restoreFocus) {
      restoreDeleteFocus();
    } else if (focus === "title" || ui.error) {
      view.querySelector("#task-title")?.focus();
    }
  };

  view.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "task-form") {
      return;
    }

    ui.draft = readDraft(form);
    const result = validateTaskDraft(ui.draft);

    if (!result.ok) {
      ui.error = result.message;
      render({ focus: "title" });
      return;
    }

    if (ui.editingId) {
      updateTask(ui.editingId, result.value);
    } else {
      createTask(result.value);
    }

    ui.draft = emptyTaskDraft();
    ui.editingId = null;
    ui.error = "";
    render();
  });

  view.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const filter = target.dataset.filter;
    if (filter && target instanceof HTMLSelectElement) {
      ui.filters = { ...ui.filters, [filter]: target.value };
      ui.draft = readDraftFromForm();
      render();
      return;
    }

    if (target.dataset.action === "set-status" && target instanceof HTMLSelectElement) {
      const current = listTasks().find((task) => task.id === target.dataset.id);
      if (!current) {
        return;
      }

      updateTask(current.id, {
        title: current.title,
        description: current.description,
        priority: current.priority,
        status: target.value,
        dueDate: current.dueDate,
        projectId: current.projectId,
        categoryId: current.categoryId,
      });
      ui.draft = readDraftFromForm();
      render();
    }
  });

  view.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "edit") {
      const task = listTasks().find((item) => item.id === id);
      if (!task) {
        return;
      }

      ui.editingId = task.id;
      ui.error = "";
      ui.draft = {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ?? "",
      };
      render({ focus: "title" });
      return;
    }

    if (action === "cancel-edit") {
      ui.editingId = null;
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

    if (action === "confirm-delete" && ui.deleteId) {
      const removedId = ui.deleteId;
      deleteTask(removedId);
      if (ui.editingId === removedId) {
        ui.editingId = null;
        ui.draft = emptyTaskDraft();
        ui.error = "";
      }
      ui.deleteId = null;
      ui.restoreFocus = "after-delete";
      render();
    }
  });

  view.addEventListener("keydown", (event) => {
    if (!ui.deleteId) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      ui.deleteId = null;
      ui.restoreFocus = "trigger";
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

  function readDraftFromForm() {
    const form = view.querySelector("#task-form");
    return form ? readDraft(form) : ui.draft;
  }

  render();
}
