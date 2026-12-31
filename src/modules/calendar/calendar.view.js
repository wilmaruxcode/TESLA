import { pixelGlyph, pixelSegments } from "../../components/pixel-graphics.js";
import { renderLoadingQuote } from "../../components/tesla-quote.js";
import { formatDisplayDate, monthLabel } from "../../core/dates.js";
import { taskChipLabel } from "./calendar.logic.js";
import { priorityLabel, statusLabel } from "../tasks/task.logic.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderMarkers(markers) {
  const parts = [];

  if (markers.hasOverdue) {
    parts.push('<span class="calendar-marker calendar-marker--overdue" aria-hidden="true"></span>');
  }

  if (markers.hasEvents) {
    parts.push('<span class="calendar-marker calendar-marker--event" aria-hidden="true"></span>');
  }

  if (markers.hasTasks && !markers.hasOverdue) {
    parts.push('<span class="calendar-marker calendar-marker--task" aria-hidden="true"></span>');
  }

  return parts.join("");
}

function renderMonthGrid({ matrix, dayMap, selectedIso, today }) {
  const weekDays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  return `
    <div class="calendar-grid" role="grid" aria-label="Calendario mensual">
      <div class="calendar-grid__head" role="row">
        ${weekDays.map((day) => `<div class="calendar-grid__weekday" role="columnheader">${day}</div>`).join("")}
      </div>
      <div class="calendar-grid__body">
        ${matrix
          .map((cell) => {
            const bucket = dayMap.get(cell.iso);
            const summary = bucket
              ? {
                  markers: {
                    hasTasks: bucket.tasks.length > 0,
                    hasEvents: bucket.events.length > 0,
                    hasOverdue: bucket.tasks.some((task) => task.visibleStatus === "overdue"),
                  },
                }
              : { markers: { hasTasks: false, hasEvents: false, hasOverdue: false } };

            const classes = [
              "calendar-cell",
              cell.inMonth ? "" : "calendar-cell--muted",
              cell.iso === today ? "calendar-cell--today" : "",
              cell.iso === selectedIso ? "calendar-cell--selected" : "",
            ]
              .filter(Boolean)
              .join(" ");

            const total = bucket ? bucket.tasks.length + bucket.events.length : 0;
            const aria =
              (cell.iso === today
                ? `Hoy, ${formatDisplayDate(cell.iso)}`
                : formatDisplayDate(cell.iso)) +
              (total ? `, ${total} elemento${total === 1 ? "" : "s"}${summary.markers.hasOverdue ? ", con tareas vencidas" : ""}` : "");

            return `
              <button type="button" class="${classes}" role="gridcell" data-action="select-day" data-date="${escapeHtml(cell.iso)}" aria-label="${escapeHtml(aria)}">
                <span class="calendar-cell__day">${Number(cell.iso.slice(-2))}</span>
                <span class="calendar-cell__markers">${renderMarkers(summary.markers)}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    </div>
    <ul class="chart-legend" aria-label="Leyenda del calendario">
      <li><span class="calendar-marker calendar-marker--task" aria-hidden="true"></span>Tarea</li>
      <li><span class="calendar-marker calendar-marker--event" aria-hidden="true"></span>Evento</li>
      <li><span class="calendar-marker calendar-marker--overdue" aria-hidden="true"></span>Tarea vencida</li>
    </ul>
  `;
}

function renderWeekRow(weekDays, dayMap, selectedIso, today) {
  return `
    <div class="calendar-week" role="list">
      ${weekDays
        .map((iso) => {
          const bucket = dayMap.get(iso);
          const count = (bucket?.tasks.length ?? 0) + (bucket?.events.length ?? 0);
          return `
            <button type="button" class="calendar-week__day ${iso === selectedIso ? "calendar-week__day--selected" : ""} ${iso === today ? "calendar-week__day--today" : ""}" data-action="select-day" data-date="${escapeHtml(iso)}" role="listitem">
              <span class="calendar-week__label">${escapeHtml(formatDisplayDate(iso))}</span>
              <span class="calendar-week__count">${pixelSegments(Math.min(count, 8), 8, "pixel-energy--inline")}${count} elemento${count === 1 ? "" : "s"}</span>
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderDayDetail(day) {
  if (!day) {
    return '<p class="empty-state">Selecciona un día del calendario.</p>';
  }

  const items = [
    ...day.events.map(
      (event) => `
        <li class="calendar-item calendar-item--event">
          <p class="calendar-item__title">${escapeHtml(event.title)}</p>
          <p class="calendar-item__meta">Evento${event.note ? ` · ${escapeHtml(event.note)}` : ""}</p>
        </li>
      `,
    ),
    ...day.tasks.map(
      (task) => `
        <li class="calendar-item calendar-item--task calendar-item--${escapeHtml(task.visibleStatus)}">
          <p class="calendar-item__title">${escapeHtml(task.title)}</p>
          <p class="calendar-item__meta">${escapeHtml(statusLabel(task.visibleStatus))} · ${escapeHtml(priorityLabel(task.priority))}${task.projectName ? ` · ${escapeHtml(task.projectName)}` : ""}</p>
          <div class="calendar-item__actions">
            <a class="btn btn-secondary" href="#/tasks">Editar en Tareas</a>
            <button class="btn btn-secondary" type="button" data-action="clear-task-date" data-id="${escapeHtml(task.id)}">Quitar fecha</button>
          </div>
        </li>
      `,
    ),
  ];

  return `
    <section class="calendar-day" aria-labelledby="calendar-day-title">
      <h3 id="calendar-day-title">${escapeHtml(day.label)}${day.isToday ? " · Hoy" : ""}</h3>
      ${
        items.length
          ? `<ul class="calendar-day__list">${items.join("")}</ul>`
          : '<p class="empty-state">Sin eventos programados.</p>'
      }
    </section>
  `;
}

export function renderCalendarView({
  year,
  monthIndex,
  viewMode,
  matrix,
  weekDays,
  dayMap,
  selectedDay,
  today,
  loading,
  error,
  persistError,
  eventDraft,
  eventError,
  projectFilter,
  projects,
}) {
  const period = monthLabel(year, monthIndex);

  return `
    <div class="calendar">
      <header class="calendar-hero">
        <div>
          <p class="calendar-hero__kicker">${pixelGlyph("wave")}Planificación científica</p>
          <h2 class="calendar-hero__title">Calendario</h2>
          <p class="calendar-hero__subtitle">Tareas con vencimiento y eventos propios.</p>
        </div>
        <div class="calendar-hero__actions">
          <div class="calendar-view-toggle" role="group" aria-label="Vista">
            ${VIEW_TOGGLE.map(
              (mode) => `
                <button type="button" class="btn btn-secondary ${viewMode === mode.id ? "is-active" : ""}" data-action="set-view" data-view="${mode.id}">${mode.label}</button>
              `,
            ).join("")}
          </div>
        </div>
      </header>

      ${persistError ? `<p class="form-error" role="alert">${escapeHtml(persistError)}</p>` : ""}
      ${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}
      ${loading ? `<div class="calendar-status" role="status">Cargando calendario…${renderLoadingQuote()}</div>` : ""}

      <div class="calendar-toolbar">
        <button type="button" class="btn btn-secondary" data-action="prev-period" aria-label="Periodo anterior"><i data-lucide="chevron-left"></i></button>
        <button type="button" class="btn btn-secondary" data-action="today">${escapeHtml(period)}</button>
        <button type="button" class="btn btn-secondary" data-action="next-period" aria-label="Periodo siguiente"><i data-lucide="chevron-right"></i></button>
        <button type="button" class="btn btn-primary" data-action="go-today">Hoy</button>
        <label class="calendar-filter">
          <span>Proyecto</span>
          <select data-action="project-filter">
            <option value="">Todos</option>
            ${projects
              .map(
                (project) =>
                  `<option value="${escapeHtml(project.id)}"${projectFilter === project.id ? " selected" : ""}>${escapeHtml(project.name)}</option>`,
              )
              .join("")}
          </select>
        </label>
      </div>

      <div class="calendar-layout">
        <div class="calendar-layout__main">
          ${
            viewMode === "month"
              ? renderMonthGrid({ matrix, dayMap, selectedIso: selectedDay?.iso ?? "", today })
              : viewMode === "week"
                ? renderWeekRow(weekDays, dayMap, selectedDay?.iso ?? "", today)
                : `<div class="calendar-agenda">${renderDayDetail(selectedDay)}</div>`
          }
        </div>
        <aside class="calendar-layout__side">
          ${viewMode !== "agenda" ? renderDayDetail(selectedDay) : ""}
          <section class="calendar-event-form" aria-labelledby="event-form-title">
            <h3 id="event-form-title">Nuevo evento</h3>
            <form id="calendar-event-form" class="calendar-form" novalidate>
              <div class="field">
                <label for="event-title">Título</label>
                <input id="event-title" name="title" type="text" required value="${escapeHtml(eventDraft.title)}" />
              </div>
              <div class="field">
                <label for="event-date">Fecha</label>
                <input id="event-date" name="date" type="date" required value="${escapeHtml(eventDraft.date)}" />
              </div>
              <div class="field">
                <label for="event-note">Nota</label>
                <textarea id="event-note" name="note" rows="2">${escapeHtml(eventDraft.note)}</textarea>
              </div>
              ${eventError ? `<p class="form-error" role="alert">${escapeHtml(eventError)}</p>` : ""}
              <button class="btn btn-primary" type="submit">Guardar evento</button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  `;
}

const VIEW_TOGGLE = [
  { id: "month", label: "Mes" },
  { id: "week", label: "Semana" },
  { id: "agenda", label: "Agenda" },
];