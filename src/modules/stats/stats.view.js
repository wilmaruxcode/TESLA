import { PERIOD_OPTIONS } from "./stats.logic.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderStatsView({ loading, error, period, summary, projectsCount, projectsWithTasks, hasData }) {
  return `
    <div class="stats">
      <header class="stats-hero">
        <div>
          <h2 class="stats-hero__title">Estadísticas</h2>
          <p class="stats-hero__subtitle">Indicadores calculados desde tus tareas y proyectos reales.</p>
        </div>
        <label class="stats-period">
          <span>Periodo</span>
          <select id="stats-period" name="period">
            ${PERIOD_OPTIONS.map(
              (option) =>
                `<option value="${option.id}"${period === option.id ? " selected" : ""}>${escapeHtml(option.label)}</option>`,
            ).join("")}
          </select>
        </label>
      </header>

      ${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}
      ${loading ? '<p class="stats-status" role="status">Cargando estadísticas…</p>' : ""}

      ${
        !loading && !hasData
          ? '<p class="empty-state">Sin datos para graficar. Crea tareas o proyectos.</p>'
          : ""
      }

      ${
        !loading && hasData
          ? `
            <section class="stats-metrics" aria-labelledby="stats-metrics-title">
              <h3 id="stats-metrics-title">Resumen</h3>
              <ul class="stats-metrics-grid">
                <li><span>Total tareas</span><strong>${summary.total}</strong></li>
                <li><span>Completadas</span><strong>${summary.completed}</strong></li>
                <li><span>Pendientes</span><strong>${summary.pending}</strong></li>
                <li><span>En curso</span><strong>${summary.in_progress}</strong></li>
                <li><span>Vencidas</span><strong>${summary.overdue}</strong></li>
                <li><span>Proyectos</span><strong>${projectsCount}</strong></li>
                <li><span>Proyectos con tareas</span><strong>${projectsWithTasks}</strong></li>
              </ul>
            </section>
            <div class="stats-charts">
              <section class="stats-chart-panel" aria-labelledby="status-chart-title">
                <h3 id="status-chart-title">Distribución por estado</h3>
                <div class="stats-chart-wrap"><canvas id="chart-status" role="img" aria-label="Gráfico de tareas por estado"></canvas></div>
                <table class="stats-table"><caption class="visually-hidden">Tabla de estados</caption><tbody>
                  <tr><th>Pendientes</th><td>${summary.pending}</td></tr>
                  <tr><th>En curso</th><td>${summary.in_progress}</td></tr>
                  <tr><th>Completadas</th><td>${summary.completed}</td></tr>
                  <tr><th>Vencidas</th><td>${summary.overdue}</td></tr>
                </tbody></table>
              </section>
              <section class="stats-chart-panel" aria-labelledby="priority-chart-title">
                <h3 id="priority-chart-title">Distribución por prioridad</h3>
                <div class="stats-chart-wrap"><canvas id="chart-priority" role="img" aria-label="Gráfico de tareas por prioridad"></canvas></div>
              </section>
              <section class="stats-chart-panel stats-chart-panel--wide" aria-labelledby="activity-chart-title">
                <h3 id="activity-chart-title">Actividad reciente</h3>
                <div class="stats-chart-wrap"><canvas id="chart-activity" role="img" aria-label="Gráfico de actividad por día"></canvas></div>
              </section>
              <section class="stats-chart-panel stats-chart-panel--wide" aria-labelledby="projects-chart-title">
                <h3 id="projects-chart-title">Progreso por proyecto</h3>
                <div class="stats-chart-wrap"><canvas id="chart-projects" role="img" aria-label="Gráfico de progreso por proyecto"></canvas></div>
              </section>
            </div>
          `
          : ""
      }
    </div>
  `;
}