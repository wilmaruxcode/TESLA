import { dashboardDemoData } from "./dashboard.demo-data.js";
import { renderDashboardView } from "./dashboard.view.js";

export function mountDashboard(container, data = dashboardDemoData) {
  if (!container) {
    throw new Error("No se encontró el contenedor del Dashboard.");
  }

  container.innerHTML = renderDashboardView(data);
}
