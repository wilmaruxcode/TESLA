import { litSegments, pixelGlyph, pixelSegments } from "../../components/pixel-graphics.js";

const METRIC_CARDS = [
  { key: "totalTasks", label: "Tareas totales", icon: "list-todo" },
  { key: "completedTasks", label: "Tareas completadas", icon: "circle-check", share: true },
  { key: "pendingTasks", label: "Tareas pendientes", icon: "clock", share: true },
  { key: "projects", label: "Proyectos", icon: "folder-kanban" },
];

export function renderMetricCards(metrics) {
  if (!metrics) {
    return `
      <section class="dashboard-section dashboard-metrics" aria-labelledby="metrics-title">
        <h2 id="metrics-title">Métricas</h2>
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  const rows = METRIC_CARDS.map((card, index) => {
    const value = metrics[card.key];
    const displayValue = Number.isFinite(value) ? String(value) : "Sin datos";
    const meter =
      card.share && metrics.totalTasks > 0
        ? pixelSegments(litSegments((value / metrics.totalTasks) * 100, 10), 10, "pixel-energy--thin")
        : "";

    return `
      <article class="metric-card metric-card--${card.key}">
        <span class="metric-card__index" aria-hidden="true">M${index + 1}</span>
        <div class="metric-card__body">
          <div class="metric-card__top">
            <i data-lucide="${card.icon}"></i>
            <h3 class="metric-card__label">${card.label}</h3>
          </div>
          ${meter}
        </div>
        <p class="metric-card__value">${displayValue}</p>
      </article>
    `;
  }).join("");

  return `
    <section class="dashboard-section dashboard-metrics" aria-labelledby="metrics-title">
      <h2 id="metrics-title" class="panel-title">${pixelGlyph("circuit")}Métricas</h2>
      <div class="metric-stack">${rows}</div>
    </section>
  `;
}
