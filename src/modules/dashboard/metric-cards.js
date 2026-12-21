const METRIC_CARDS = [
  { key: "totalTasks", label: "Tareas totales", icon: "list-todo" },
  { key: "completedTasks", label: "Tareas completadas", icon: "circle-check" },
  { key: "pendingTasks", label: "Tareas pendientes", icon: "clock" },
  { key: "projects", label: "Proyectos", icon: "folder-kanban" },
];

export function renderMetricCards(metrics) {
  if (!metrics) {
    return `
      <section class="dashboard-section" aria-labelledby="metrics-title">
        <h2 id="metrics-title">Métricas</h2>
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  const cards = METRIC_CARDS.map((card) => {
    const value = metrics[card.key];
    const displayValue = Number.isFinite(value) ? String(value) : "Sin datos";

    return `
      <article class="metric-card">
        <div class="metric-card__top">
          <h3 class="metric-card__label">${card.label}</h3>
          <i data-lucide="${card.icon}"></i>
        </div>
        <p class="metric-card__value">${displayValue}</p>
      </article>
    `;
  }).join("");

  return `
    <section class="dashboard-section" aria-labelledby="metrics-title">
      <h2 id="metrics-title">Métricas</h2>
      <div class="metric-grid">
        ${cards}
      </div>
    </section>
  `;
}
