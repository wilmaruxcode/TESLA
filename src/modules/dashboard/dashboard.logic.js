import { addDays, parseIsoDate, todayIso } from "../../core/dates.js";
import { activityByDay } from "../stats/stats.logic.js";

function weekdayLabel(iso) {
  const date = parseIsoDate(iso);
  if (!date) {
    return "";
  }

  const label = date.toLocaleDateString("es", { weekday: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function summarizeDashboardMetrics(tasks, projects) {
  const completedTasks = tasks.filter((task) => task.status === "completed").length;

  return {
    totalTasks: tasks.length,
    completedTasks,
    pendingTasks: tasks.length - completedTasks,
    projects: projects.length,
  };
}

export function buildWeeklyActivity(tasks, today = todayIso()) {
  return activityByDay(tasks, 7, today).map((item) => ({
    iso: item.iso,
    day: weekdayLabel(item.iso),
    value: item.created + item.completed,
  }));
}

export function buildDashboardData(tasks, projects, today = todayIso()) {
  return {
    source: "live",
    metrics: summarizeDashboardMetrics(tasks, projects),
    weeklyActivity: buildWeeklyActivity(tasks, today),
    weekStart: addDays(today, -6),
    weekEnd: today,
  };
}

export function hasDashboardRecords(data) {
  if (!data?.metrics) {
    return false;
  }

  return data.metrics.totalTasks > 0 || data.metrics.projects > 0;
}
