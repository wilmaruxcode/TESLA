import { renderMetricCards } from "./metric-cards.js";
import { renderProgressPanel } from "./progress-panel.js";
import { renderWeeklyActivity } from "./weekly-activity.js";

function hasDashboardData(data) {
  if (!data) {
    return false;
  }

  const metrics = data.metrics;
  const hasMetrics = Boolean(
    metrics &&
      [metrics.totalTasks, metrics.completedTasks, metrics.pendingTasks, metrics.projects].some(
        (value) => Number.isFinite(value) && value > 0,
      ),
  );
  const hasActivity = Array.isArray(data.weeklyActivity) && data.weeklyActivity.length > 0;

  return hasMetrics || hasActivity;
}

export function renderDashboardView(data) {
  const isDemo = data?.source === "demo";
  const showEmptyBoard = !hasDashboardData(data);

  return `
    <div class="dashboard">
      <header class="dashboard-hero">
        <div>
          <h2 class="dashboard-hero__title">Resumen</h2>
          <p class="dashboard-hero__subtitle">Métricas de demostración del trabajo y del avance general.</p>
        </div>
        ${
          isDemo
            ? '<p class="demo-badge">Datos de demostración</p>'
            : ""
        }
      </header>

      ${
        showEmptyBoard
          ? `
            <section class="dashboard-section" aria-labelledby="empty-title">
              <h2 id="empty-title">Sin datos</h2>
              <p class="empty-state">Cuando existan registros reales, aquí aparecerán las métricas, el progreso y la actividad semanal.</p>
            </section>
          `
          : `
            ${renderMetricCards(data.metrics)}
            <div class="dashboard-split">
              ${renderProgressPanel(data.metrics)}
              ${renderWeeklyActivity(data.weeklyActivity)}
            </div>
          `
      }
    </div>
  `;
}
