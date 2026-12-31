import { confirmDialog } from "../../components/confirm-dialog.js";
import { renderShellIcons } from "../../components/icons.js";
import { exportBackup, importBackupMerge, importBackupReplace } from "../../db/backup.js";
import { DB_VERSION, openDatabase } from "../../db/database.js";
import { persistPreferences } from "../../core/preferences.js";
import { getPreferences } from "../../db/settings.repository.js";
import { refreshAllCaches } from "../../core/coherence.js";
import {
  createCategory,
  listCategories,
  loadCategories,
  removeCategory,
} from "./category.store.js";
import { validateCategoryName } from "./category.logic.js";
import { renderSettingsView } from "./settings.view.js";
import { listEvents } from "../events/event.store.js";
import { listNotes } from "../notes/note.store.js";
import { listProjects } from "../projects/project.store.js";
import { listTasks } from "../tasks/task.store.js";

export function mountSettings(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    loading: true,
    error: "",
    persistError: "",
    categoryError: "",
    categoryName: "",
    importMode: "merge",
    preferences: { theme: "dark", locale: "es", confirmActions: true },
    busy: false,
  };

  let active = true;

  const dbInfo = () => ({
    version: DB_VERSION,
    counts: {
      tasks: listTasks().length,
      projects: listProjects().length,
      events: listEvents().length,
      notes: listNotes().length,
      categories: listCategories().length,
    },
  });

  const render = async () => {
    if (!active || !view.isConnected) {
      return;
    }

    view.innerHTML = renderSettingsView({
      preferences: ui.preferences,
      categories: listCategories(),
      dbInfo: dbInfo(),
      loading: ui.loading,
      error: ui.error,
      persistError: ui.persistError,
      categoryName: ui.categoryName,
      categoryError: ui.categoryError,
      importMode: ui.importMode,
    });

    renderShellIcons(view);
  };

  const refresh = async () => {
    ui.loading = true;
    ui.error = "";
    await render();

    try {
      await openDatabase();
      ui.preferences = await getPreferences();
      await loadCategories();
      await refreshAllCaches();
      ui.loading = false;
      await render();
    } catch (error) {
      ui.loading = false;
      ui.error = error?.message ?? "No se pudo cargar la configuración.";
      await render();
    }
  };

  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || ui.busy) {
      return;
    }

    ui.busy = true;
    ui.persistError = "";
    ui.categoryError = "";

    try {
      if (form.id === "preferences-form") {
        const data = new FormData(form);
        ui.preferences = await persistPreferences({
          theme: String(data.get("theme") ?? "dark"),
          locale: String(data.get("locale") ?? "es"),
        });
      }

      if (form.id === "category-form") {
        const name = String(new FormData(form).get("name") ?? "");
        const validated = validateCategoryName(name);
        if (!validated.ok) {
          ui.categoryError = validated.message;
          await render();
          return;
        }

        await createCategory(validated.value);
        ui.categoryName = "";
      }

      await render();
    } catch (error) {
      ui.persistError = error?.message ?? "No se pudo guardar.";
      await render();
    } finally {
      ui.busy = false;
    }
  });

  view.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button || ui.busy) {
      return;
    }

    if (button.dataset.action === "export-backup") {
      ui.busy = true;
      try {
        const payload = await exportBackup();
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `tesla-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        ui.persistError = error?.message ?? "No se pudo exportar.";
        await render();
      } finally {
        ui.busy = false;
      }
      return;
    }

    if (button.dataset.action === "delete-category") {
      const linked = {
        tasks: listTasks().filter((task) => task.categoryId === button.dataset.id).length,
        projects: listProjects().filter((project) => project.categoryId === button.dataset.id).length,
      };

      if (
        !(await confirmDialog(
          `¿Eliminar la categoría? ${linked.tasks} tarea(s) y ${linked.projects} proyecto(s) quedarán sin categoría.`,
          { confirmLabel: "Eliminar" },
        ))
      ) {
        return;
      }

      ui.busy = true;
      try {
        await removeCategory(button.dataset.id);
        await refreshAllCaches();
        await render();
      } catch (error) {
        ui.persistError = error?.message ?? "No se pudo eliminar la categoría.";
        await render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("change", async (event) => {
    const target = event.target;
    if (target instanceof HTMLSelectElement && target.id === "import-mode") {
      ui.importMode = target.value;
      return;
    }

    if (!(target instanceof HTMLInputElement) || target.id !== "import-file" || !target.files?.[0]) {
      return;
    }

    ui.busy = true;
    ui.persistError = "";

    try {
      const text = await target.files[0].text();
      const data = JSON.parse(text);
      const mode = view.querySelector("#import-mode")?.value ?? "merge";

      if (mode === "replace") {
        if (!(await confirmDialog("Esto reemplazará todos los datos actuales. ¿Continuar?", { confirmLabel: "Reemplazar" }))) {
          return;
        }

        await importBackupReplace(data);
      } else {
        await importBackupMerge(data);
      }

      await refreshAllCaches();
      ui.preferences = await getPreferences();
      await render();
    } catch (error) {
      ui.persistError = error?.message ?? "Importación inválida.";
      await render();
    } finally {
      ui.busy = false;
      target.value = "";
    }
  });

  refresh();

  return () => {
    active = false;
  };
}