import { displayStatus, todayIso } from "../tasks/task.logic.js";
import { computeProgress } from "../projects/project.logic.js";
import { addDays, todayIso as todayDateOnly } from "../../core/dates.js";

export const PERIOD_OPTIONS = [
  { id: "7", label: "Últimos 7 días", days: 7 },
  { id: "30", label: "Últimos 30 días", days: 30 },
  { id: "90", label: "Últimos 90 días", days: 90 },
  { id: "all", label: "Todo el periodo", days: null },
];

export function filterTasksByPeriod(tasks, periodId, today = todayDateOnly()) {
  const option = PERIOD_OPTIONS.find((item) => item.id === periodId) ?? PERIOD_OPTIONS[3];

  if (!option.days) {
    return tasks;
  }

  const start = addDays(today, -option.days + 1);
  return tasks.filter((task) => {
    const anchor = task.dueDate ?? task.createdAt.slice(0, 10);
    return anchor >= start && anchor <= today;
  });
}

export function summarizeTasks(tasks, today = todayIso()) {
  const summary = {
    total: tasks.length,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
    low: 0,
    normal: 0,
    high: 0,
  };

  tasks.forEach((task) => {
    const visible = displayStatus(task, today);
    if (Object.hasOwn(summary, visible)) {
      summary[visible] += 1;
    }

    if (Object.hasOwn(summary, task.priority)) {
      summary[task.priority] += 1;
    }
  });

  return summary;
}

export function projectProgressRows(projects, tasksByProject) {
  return projects.map((project) => {
    const tasks = tasksByProject.get(project.id) ?? [];
  return {
      id: project.id,
      name: project.name,
      ...computeProgress(tasks),
      taskCount: tasks.length,
    };
  });
}

export function activityByDay(tasks, days, today = todayDateOnly()) {
  const map = new Map();

  for (let i = days - 1; i >= 0; i -= 1) {
    const iso = addDays(today, -i);
    map.set(iso, { created: 0, completed: 0 });
  }

  tasks.forEach((task) => {
    const createdDay = task.createdAt.slice(0, 10);
    if (map.has(createdDay)) {
      map.get(createdDay).created += 1;
    }

    if (task.status === "completed") {
      const completedDay = task.dueDate ?? createdDay;
      if (map.has(completedDay)) {
        map.get(completedDay).completed += 1;
      }
    }
  });

  return [...map.entries()].map(([iso, counts]) => ({ iso, ...counts }));
}