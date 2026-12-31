import { pixelGlyph } from "../../components/pixel-graphics.js";

const TITLE = `<h2 id="activity-title" class="panel-title">${pixelGlyph("wave")}Actividad semanal</h2>`;

export function renderWeeklyActivity(weeklyActivity) {
  if (!Array.isArray(weeklyActivity) || weeklyActivity.length === 0) {
    return `
      <section class="dashboard-section dashboard-activity" aria-labelledby="activity-title">
        ${TITLE}
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  const maxValue = Math.max(...weeklyActivity.map((item) => item.value), 0);
  const total = weeklyActivity.reduce((sum, item) => sum + item.value, 0);
  const activeDays = weeklyActivity.filter((item) => item.value > 0).length;
  const last = weeklyActivity.length - 1;

  const columns = weeklyActivity
    .map((item, index) => {
      const height = maxValue > 0 ? Math.round((item.value / maxValue) * 100) : 0;
      const classes = [
        "activity-col",
        item.value === maxValue && maxValue > 0 ? "activity-col--peak" : "",
        item.value === 0 ? "activity-col--empty" : "",
        index === last ? "activity-col--today" : "",
      ]
        .filter(Boolean)
        .join(" ");

      return `
        <li class="${classes}" style="--i:${index}">
          <span class="activity-col__value">${item.value}</span>
          <span class="activity-col__track" aria-hidden="true">
            <span class="activity-col__bar" style="height: ${height}%"></span>
          </span>
          <span class="activity-col__day"><span class="activity-col__long">${item.day}</span><span class="activity-col__short" aria-hidden="true">${item.day.slice(0, 3)}</span></span>
        </li>
      `;
    })
    .join("");

  return `
    <section class="dashboard-section dashboard-activity" aria-labelledby="activity-title">
      <div class="activity-head">
        <div>
          ${TITLE}
          <p class="section-copy">${
            total > 0
              ? "Tareas creadas o completadas en los últimos 7 días."
              : "No hay actividad registrada en los últimos 7 días."
          }</p>
        </div>
        <dl class="activity-readout">
          <div><dt>Total</dt><dd>${total}</dd></div>
          <div><dt>Días activos</dt><dd>${activeDays}/${weeklyActivity.length}</dd></div>
          <div><dt>Máximo</dt><dd>${maxValue}</dd></div>
        </dl>
      </div>
      <ul class="activity-chart">
        ${columns}
      </ul>
      <ul class="chart-legend">
        <li><span class="legend-swatch legend-swatch--energy" aria-hidden="true"></span>Actividad</li>
        <li><span class="legend-swatch legend-swatch--gold" aria-hidden="true"></span>Día de mayor actividad</li>
        <li><span class="legend-swatch legend-swatch--today" aria-hidden="true"></span>Hoy (última columna)</li>
      </ul>
    </section>
  `;
}
