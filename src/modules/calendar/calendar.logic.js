import {
  addDays,
  daysInMonth,
  formatDisplayDate,
  formatIsoDate,
  parseIsoDate,
  startOfMonth,
  todayIso,
  weekdayOf,
} from "../../core/dates.js";
import { displayStatus, priorityLabel, statusLabel } from "../tasks/task.logic.js";

export const VIEW_MODES = ["month", "week", "agenda"];

export function buildMonthMatrix(year, monthIndex) {
  const firstIso = startOfMonth(year, monthIndex);
  const leading = weekdayOf(firstIso);
  const totalDays = daysInMonth(year, monthIndex);
  const cells = [];

  for (let i = 0; i < leading; i += 1) {
    const iso = addDays(firstIso, i - leading);
    cells.push({ iso, inMonth: false });
  }

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push({ iso: formatIsoDate(new Date(year, monthIndex, day)), inMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const lastIso = cells.at(-1).iso;
    cells.push({ iso: addDays(lastIso, 1), inMonth: false });
  }

  return cells;
}

export function buildWeekDays(anchorIso) {
  const anchor = parseIsoDate(anchorIso) ?? new Date();
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - anchor.getDay());

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return formatIsoDate(date);
  });
}

export function groupDayItems({ tasks, events, projectsById, today = todayIso() }) {
  const map = new Map();

  const ensure = (iso) => {
    if (!map.has(iso)) {
      map.set(iso, { tasks: [], events: [] });
    }

    return map.get(iso);
  };

  tasks.forEach((task) => {
    if (!task.dueDate) {
      return;
    }

    ensure(task.dueDate).tasks.push({
      ...task,
      visibleStatus: displayStatus(task, today),
      projectName: task.projectId ? projectsById.get(task.projectId)?.name ?? "" : "",
    });
  });

  events.forEach((event) => {
    ensure(event.date).events.push(event);
  });

  return map;
}

export function summarizeDay(bucket, iso, today = todayIso()) {
  if (!bucket) {
    return { iso, label: formatDisplayDate(iso), tasks: [], events: [], isToday: iso === today };
  }

  const tasks = [...bucket.tasks].sort((a, b) => a.title.localeCompare(b.title, "es"));
  const events = [...bucket.events].sort((a, b) => a.title.localeCompare(b.title, "es"));

  return {
    iso,
    label: formatDisplayDate(iso),
    isToday: iso === today,
    tasks,
    events,
    markers: {
      hasTasks: tasks.length > 0,
      hasEvents: events.length > 0,
      hasOverdue: tasks.some((task) => task.visibleStatus === "overdue"),
    },
  };
}

export function taskChipLabel(task) {
  return `${task.title} · ${statusLabel(task.visibleStatus)} · ${priorityLabel(task.priority)}`;
}