import { confirmDialog } from "../../components/confirm-dialog.js";
import { renderShellIcons } from "../../components/icons.js";
import { loadProjects, listProjects } from "../projects/project.store.js";
import { loadTasks, listTasks } from "../tasks/task.store.js";
import {
  createNote,
  listNotes,
  loadNotes,
  removeNote,
  updateNote,
} from "./note.store.js";
import { emptyNoteDraft, filterNotes, validateNoteDraft } from "./note.logic.js";
import { renderNotesView } from "./notes.view.js";

function readNoteFormDraft(form) {
  if (typeof HTMLFormElement === "undefined" || !(form instanceof HTMLFormElement)) {
    return emptyNoteDraft();
  }

  const data = new FormData(form);
  return {
    title: String(data.get("title") ?? ""),
    content: String(data.get("content") ?? ""),
    projectId: String(data.get("projectId") ?? ""),
    taskId: String(data.get("taskId") ?? ""),
  };
}

export function mountNotes(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    loading: true,
    error: "",
    persistError: "",
    formError: "",
    search: "",
    selectedId: null,
    editing: false,
    dirty: false,
    draft: emptyNoteDraft(),
    savedDraft: emptyNoteDraft(),
    busy: false,
  };

  let active = true;
  let loadToken = 0;

  const selected = () => listNotes().find((note) => note.id === ui.selectedId) ?? null;

  const syncDraftFromForm = () => {
    if (!ui.editing) {
      return;
    }

    const form = view.querySelector("#note-form");
    if (form instanceof HTMLFormElement) {
      ui.draft = readNoteFormDraft(form);
      ui.dirty = JSON.stringify(ui.draft) !== JSON.stringify(ui.savedDraft);
    }
  };

  const render = () => {
    if (!active || !view.isConnected) {
      return;
    }

    syncDraftFromForm();
    const notes = filterNotes(listNotes(), ui.search);

    view.innerHTML = renderNotesView({
      notes,
      selected: selected(),
      draft: ui.draft,
      editing: ui.editing,
      dirty: ui.dirty,
      search: ui.search,
      loading: ui.loading,
      error: ui.error,
      persistError: ui.persistError,
      formError: ui.formError,
      projects: listProjects(),
      tasks: listTasks(),
    });

    renderShellIcons(view);
  };

  const refresh = async () => {
    const token = ++loadToken;
    ui.loading = true;
    ui.error = "";
    render();

    try {
      await Promise.all([loadNotes(), loadProjects(), loadTasks()]);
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
      ui.error = error?.message ?? "No se pudieron cargar las notas.";
      render();
    }
  };

  const openEditor = (note = null) => {
    ui.editing = true;
    ui.selectedId = note?.id ?? null;
    ui.draft = note
      ? {
          title: note.title,
          content: note.content,
          projectId: note.projectId ?? "",
          taskId: note.taskId ?? "",
        }
      : emptyNoteDraft();
    ui.savedDraft = { ...ui.draft };
    ui.dirty = false;
    ui.formError = "";
    render();
  };

  const confirmDiscard = () => {
    if (!ui.dirty) {
      return true;
    }

    return confirmDialog("Hay cambios sin guardar. ¿Descartarlos?", { confirmLabel: "Descartar" });
  };

  view.addEventListener("input", (event) => {
    if (event.target instanceof HTMLElement && event.target.closest("#note-form")) {
      syncDraftFromForm();
      ui.dirty = JSON.stringify(ui.draft) !== JSON.stringify(ui.savedDraft);
    }
  });

  view.addEventListener("input", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.dataset.action === "search-notes") {
      ui.search = target.value;
      render();
    }
  });

  view.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button || ui.busy) {
      return;
    }

    const action = button.dataset.action;

    if (action === "new-note") {
      if (!(await confirmDiscard())) {
        return;
      }

      openEditor(null);
      return;
    }

    if (action === "open-note") {
      if (!(await confirmDiscard())) {
        return;
      }

      const note = listNotes().find((item) => item.id === button.dataset.id);
      if (note) {
        openEditor(note);
      }
      return;
    }

    if (action === "cancel-note") {
      if (!(await confirmDiscard())) {
        return;
      }

      ui.editing = false;
      ui.selectedId = null;
      ui.draft = emptyNoteDraft();
      ui.savedDraft = emptyNoteDraft();
      ui.dirty = false;
      render();
      return;
    }

    if (action === "delete-note" && ui.selectedId) {
      if (!(await confirmDialog("¿Eliminar esta nota?", { confirmLabel: "Eliminar" }))) {
        return;
      }

      ui.busy = true;
      try {
        await removeNote(ui.selectedId);
        ui.editing = false;
        ui.selectedId = null;
        render();
      } catch (error) {
        ui.persistError = error?.message ?? "No se pudo eliminar la nota.";
        render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "note-form" || ui.busy) {
      return;
    }

    ui.draft = readNoteFormDraft(form);
    const result = validateNoteDraft(ui.draft);
    if (!result.ok) {
      ui.formError = result.message;
      render();
      return;
    }

    ui.busy = true;
    ui.persistError = "";
    ui.formError = "";

    try {
      if (ui.selectedId) {
        await updateNote(ui.selectedId, result.value);
      } else {
        const created = await createNote(result.value);
        ui.selectedId = created.id;
      }

      ui.savedDraft = { ...ui.draft };
      ui.dirty = false;
      render();
    } catch (error) {
      ui.persistError = error?.message ?? "No se pudo guardar la nota.";
      render();
    } finally {
      ui.busy = false;
    }
  });

  refresh();

  return () => {
    active = false;
  };
}