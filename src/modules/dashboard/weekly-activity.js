export function renderWeeklyActivity(weeklyActivity) {
  if (!Array.isArray(weeklyActivity) || weeklyActivity.length === 0) {
    return `
      <section class="dashboard-section" aria-labelledby="activity-title">
        <h2 id="activity-title">Actividad semanal</h2>
        <p class="empty-state">Sin datos</p>
      </section>
    `;
  }

  const maxValue = Math.max(...weeklyActivity.map((item) => item.value), 0);

  const rows = weeklyActivity
    .map((item) => {
      const width = maxValue > 0 ? Math.round((item.value / maxValue) * 100) : 0;

      return `
        <li class="activity-row">
          <span class="activity-row__day">${item.day}</span>
          <span class="activity-row__track" aria-hidden="true">
            <span class="activity-row__bar" style="width: ${width}%"></span>
          </span>
          <span class="activity-row__value">${item.value}</span>
        </li>
      `;
    })
    .join("");

  return `
    <section class="dashboard-section" aria-labelledby="activity-title">
      <h2 id="activity-title">Actividad semanal</h2>
      <p class="section-copy">Actividad registrada en cada día de la semana.</p>
      <ul class="activity-list">
        ${rows}
      </ul>
    </section>
  `;
}
