import { pixelCoil, pixelGlyph, pixelTrace } from "../../components/pixel-graphics.js";
import { renderFixedQuote, renderLoadingQuote, renderSelectedQuote } from "../../components/tesla-quote.js";
import { shouldShowWelcome } from "../../core/tesla-quotes.js";
import { hasDashboardRecords } from "./dashboard.logic.js";
import { renderMetricCards } from "./metric-cards.js";
import { renderProgressPanel } from "./progress-panel.js";
import { renderWeeklyActivity } from "./weekly-activity.js";

function formatContextDate(now = new Date()) {
  return now.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function renderDashboardView({ loading = false, error = "", data = null } = {}) {
  const showEmptyBoard = !loading && !error && !hasDashboardRecords(data);
  const showBoard = !loading && !error && hasDashboardRecords(data);
  const mind = renderSelectedQuote("thought", {
    topic: "dashboard",
    excludeIds: shouldShowWelcome() ? ["invention-1919"] : [],
  });

  return `
    <div class="dashboard">
      <header class="dashboard-hero">
        <div class="dashboard-hero__copy">
          <p class="dashboard-hero__kicker">${pixelGlyph("core")}CONTROL CENTER</p>
          <h2 class="dashboard-hero__title">Resumen</h2>
          <p class="dashboard-hero__subtitle">Estado del trabajo y del avance general, calculado con tus registros.</p>
          <div class="dashboard-hero__meta">
            <p class="dashboard-hero__date">${formatContextDate()}</p>
          </div>
          ${pixelTrace()}
        </div>
        <div class="dashboard-hero__reactor" aria-hidden="true">
          ${pixelCoil()}
          <span class="dashboard-hero__tag">NÚCLEO // SA-01</span>
        </div>
      </header>

      ${
        shouldShowWelcome()
          ? `
            <section class="dashboard-welcome" aria-labelledby="welcome-title">
              <h2 id="welcome-title" class="visually-hidden">Bienvenida a TESLA</h2>
              ${renderFixedQuote("invention-1919", "welcome")}
              <div class="dashboard-welcome__actions">
                <button class="btn btn-secondary" type="button" data-action="dismiss-welcome">Continuar</button>
              </div>
            </section>
          `
          : ""
      }

      ${
        loading
          ? `<div class="dashboard-status" role="status" aria-live="polite">Cargando resumen…${renderLoadingQuote()}</div>`
          : ""
      }

      ${
        error
          ? `
            <p class="form-error" role="alert">${error}</p>
            <button class="btn btn-secondary" type="button" data-action="retry-dashboard">Reintentar carga</button>
          `
          : ""
      }

      ${
        showEmptyBoard
          ? `
            <section class="dashboard-section dashboard-empty" aria-labelledby="empty-title">
              ${pixelGlyph("flask")}
              <h2 id="empty-title">Sin datos</h2>
              <p class="empty-state">Cuando existan tareas o proyectos, aquí aparecerán las métricas, el progreso y la actividad semanal.</p>
              <div class="dashboard-empty__actions">
                <a class="btn btn-primary" href="#/tasks">Ir a Tareas</a>
                <a class="btn btn-secondary" href="#/projects">Ir a Proyectos</a>
              </div>
            </section>
          `
          : ""
      }

      ${
        showBoard
          ? `
            <div class="dashboard-board">
              ${renderProgressPanel(data.metrics)}
              ${renderMetricCards(data.metrics)}
              ${mind}
              ${renderWeeklyActivity(data.weeklyActivity)}
            </div>
          `
          : mind
      }
    </div>
  `;
}
