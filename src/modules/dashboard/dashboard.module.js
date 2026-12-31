import { renderShellIcons } from "../../components/icons.js";
import { markWelcomeSeen } from "../../core/tesla-quotes.js";
import { listProjects, loadProjects } from "../projects/project.store.js";
import { listTasks, loadTasks } from "../tasks/task.store.js";
import { buildDashboardData } from "./dashboard.logic.js";
import { renderDashboardView } from "./dashboard.view.js";

export function mountDashboard(container) {
  if (!container) {
    throw new Error("No se encontró el contenedor del Dashboard.");
  }

  const state = {
    loading: true,
    error: "",
    data: null,
  };

  let active = true;

  const render = () => {
    container.innerHTML = renderDashboardView(state);
    renderShellIcons(container);
  };

  const load = async () => {
    state.loading = true;
    state.error = "";
    render();

    try {
      await Promise.all([loadTasks(), loadProjects()]);
      if (!active) {
        return;
      }

      state.data = buildDashboardData(listTasks(), listProjects());
      state.loading = false;
    } catch {
      if (!active) {
        return;
      }

      state.loading = false;
      state.error = "No se pudieron cargar las métricas del Dashboard.";
      state.data = null;
    }

    render();
  };

  const onClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) {
      return;
    }

    if (target.closest("[data-action='dismiss-welcome']")) {
      markWelcomeSeen();
      render();
      return;
    }

    if (target.closest("[data-action='retry-dashboard']")) {
      load();
    }
  };

  container.addEventListener("click", onClick);
  load();

  return () => {
    active = false;
    container.removeEventListener("click", onClick);
  };
}
