import { litSegments, pixelGlyph, pixelRing, pixelSegments } from "../../components/pixel-graphics.js";

export function calculateProgress(completedTasks, totalTasks) {
  if (!Number.isFinite(completedTasks) || !Number.isFinite(totalTasks) || totalTasks <= 0) {
    return null;
  }

  return Math.round((completedTasks / totalTasks) * 100);
}

export function renderProgressPanel(metrics) {
  const percent = metrics
    ? calculateProgress(metrics.completedTasks, metrics.totalTasks)
    : null;

  const title = `<h2 id="progress-title" class="panel-title">${pixelGlyph("gauge")}Progreso general</h2>`;

  if (percent === null) {
    return `
      <section class="dashboard-section dashboard-progress" aria-labelledby="progress-title">
        ${title}
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  return `
    <section class="dashboard-section dashboard-progress" aria-labelledby="progress-title">
      <div class="section-heading">
        ${title}
        <p class="section-copy">Instrumento de avance sobre las tareas registradas.</p>
      </div>
      <div class="progress-visual">
        <div class="progress-instrument" aria-hidden="true">
          ${pixelRing(percent)}
          <p class="progress-percent">${percent}%</p>
        </div>
        <div
          class="progress-meter"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percent}"
          aria-label="Progreso general: ${percent} por ciento"
        >${pixelSegments(litSegments(percent, 20), 20)}</div>
        <p class="progress-copy">
          ${metrics.completedTasks} tareas completadas de ${metrics.totalTasks} tareas totales.
        </p>
      </div>
    </section>
  `;
}
