import { litSegments, pixelGlyph, pixelSegments } from "../../components/pixel-graphics.js";
import { renderSelectedQuote } from "../../components/tesla-quote.js";
import { PERIOD_OPTIONS } from "./stats.logic.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function shareMeter(value, total) {
  return pixelSegments(total ? litSegments((value / total) * 100, 10) : 0, 10, "pixel-energy--thin");
}

export function renderStatsView({ loading, error, period, summary, projectsCount, projectsWithTasks, hasData }) {
  return `
    <div class="stats">
      <header class="stats-hero">
        <div>
          <p class="stats-hero__kicker">${pixelGlyph("gauge")}Análisis experimental</p>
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

      ${renderSelectedQuote("analysis", { topic: "stats" })}

      ${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}
      ${loading ? `<div class="stats-status" role="status">Cargando estadísticas…${renderSelectedQuote("loading", { shortOnly: true })}</div>` : ""}

      ${
        !loading && !hasData
          ? '<p class="empty-state">Sin datos para graficar. Crea tareas o proyectos.</p>'
          : ""
      }

      ${
        !loading && hasData
          ? `
            <section class="stats-metrics" aria-labelledby="stats-metrics-title">
              <h3 id="stats-metrics-title" class="panel-title">${pixelGlyph("circuit")}Resumen</h3>
              <ul class="stats-metrics-grid">
                <li>
                  <span>Total tareas</span>
                  <strong>${summary.total}</strong>
                  <span class="stats-meter" aria-hidden="true"><span class="stats-meter__fill" style="width: ${summary.total ? Math.round((summary.completed / summary.total) * 100) : 0}%"></span></span>
                </li>
                <li><span>Completadas</span><strong>${summary.completed}</strong>${shareMeter(summary.completed, summary.total)}</li>
                <li><span>Pendientes</span><strong>${summary.pending}</strong>${shareMeter(summary.pending, summary.total)}</li>
                <li><span>En curso</span><strong>${summary.in_progress}</strong>${shareMeter(summary.in_progress, summary.total)}</li>
                <li><span>Vencidas</span><strong>${summary.overdue}</strong>${shareMeter(summary.overdue, summary.total)}</li>
                <li><span>Proyectos</span><strong>${projectsCount}</strong></li>
                <li><span>Proyectos con tareas</span><strong>${projectsWithTasks}</strong>${shareMeter(projectsWithTasks, projectsCount)}</li>
              </ul>
            </section>
            <div class="stats-charts">
              <section class="stats-chart-panel" aria-labelledby="status-chart-title">
                <h3 id="status-chart-title" class="panel-title">${pixelGlyph("core")}Distribución por estado</h3>
                <div class="stats-chart-wrap"><canvas id="chart-status" role="img" aria-label="Gráfico de tareas por estado"></canvas></div>
                <table class="stats-table"><caption class="visually-hidden">Tabla de estados</caption><tbody>
                  <tr><th><span class="legend-swatch legend-swatch--pending" aria-hidden="true"></span>Pendientes</th><td>${summary.pending}</td></tr>
                  <tr><th><span class="legend-swatch legend-swatch--in_progress" aria-hidden="true"></span>En curso</th><td>${summary.in_progress}</td></tr>
                  <tr><th><span class="legend-swatch legend-swatch--completed" aria-hidden="true"></span>Completadas</th><td>${summary.completed}</td></tr>
                  <tr><th><span class="legend-swatch legend-swatch--overdue" aria-hidden="true"></span>Vencidas</th><td>${summary.overdue}</td></tr>
                </tbody></table>
              </section>
              <section class="stats-chart-panel" aria-labelledby="priority-chart-title">
                <h3 id="priority-chart-title" class="panel-title">${pixelGlyph("bolt")}Distribución por prioridad</h3>
                <div class="stats-chart-wrap"><canvas id="chart-priority" role="img" aria-label="Gráfico de tareas por prioridad"></canvas></div>
              </section>
              <section class="stats-chart-panel stats-chart-panel--wide" aria-labelledby="activity-chart-title">
                <h3 id="activity-chart-title" class="panel-title">${pixelGlyph("wave")}Actividad reciente</h3>
                <div class="stats-chart-wrap"><canvas id="chart-activity" role="img" aria-label="Gráfico de actividad por día"></canvas></div>
              </section>
              <section class="stats-chart-panel stats-chart-panel--wide" aria-labelledby="projects-chart-title">
                <h3 id="projects-chart-title" class="panel-title">${pixelGlyph("coil")}Progreso por proyecto</h3>
                <div class="stats-chart-wrap"><canvas id="chart-projects" role="img" aria-label="Gráfico de progreso por proyecto"></canvas></div>
              </section>
            </div>
          `
          : ""
      }
    </div>
  `;
}