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

  if (percent === null) {
    return `
      <section class="dashboard-section" aria-labelledby="progress-title">
        <h2 id="progress-title">Progreso general</h2>
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  return `
    <section class="dashboard-section" aria-labelledby="progress-title">
      <div class="section-heading">
        <h2 id="progress-title">Progreso general</h2>
        <p class="progress-percent">${percent}%</p>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${percent}"
        aria-label="Progreso general: ${percent} por ciento"
      >
        <div class="progress-fill" style="width: ${percent}%"></div>
      </div>
      <p class="progress-copy">
        ${metrics.completedTasks} tareas completadas de ${metrics.totalTasks} tareas totales.
      </p>
    </section>
  `;
}
