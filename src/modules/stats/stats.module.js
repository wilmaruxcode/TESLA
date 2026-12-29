import { Chart, registerables } from "chart.js";
import { renderShellIcons } from "../../components/icons.js";
import { loadProjects, listProjects } from "../projects/project.store.js";
import { loadTasks, listTasks } from "../tasks/task.store.js";
import {
  activityByDay,
  filterTasksByPeriod,
  projectProgressRows,
  summarizeTasks,
} from "./stats.logic.js";
import { renderStatsView } from "./stats.view.js";

Chart.register(...registerables);

const CHART_COLORS = {
  pending: "#a5adb5",
  in_progress: "#69a9d9",
  completed: "#69c18d",
  overdue: "#e16d68",
  low: "#69a9d9",
  normal: "#38bdf8",
  high: "#facc15",
  accent: "#38bdf8",
};

export function mountStats(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const ui = {
    loading: true,
    error: "",
    period: "30",
  };

  let active = true;
  let charts = [];

  const destroyCharts = () => {
    charts.forEach((chart) => chart.destroy());
    charts = [];
  };

  const tasksByProject = () => {
    const map = new Map();
    listTasks().forEach((task) => {
      if (!task.projectId) {
        return;
      }

      const bucket = map.get(task.projectId) ?? [];
      bucket.push(task);
      map.set(task.projectId, bucket);
    });

    return map;
  };

  const renderCharts = () => {
    destroyCharts();

    const tasks = filterTasksByPeriod(listTasks(), ui.period);
    const summary = summarizeTasks(tasks);
    const projects = listProjects();
    const progressRows = projectProgressRows(projects, tasksByProject()).filter((row) => row.taskCount > 0);
    const activity = activityByDay(listTasks(), ui.period === "all" ? 14 : Number(ui.period));

    const statusCanvas = view.querySelector("#chart-status");
    if (statusCanvas) {
      charts.push(
        new Chart(statusCanvas, {
          type: "doughnut",
          data: {
            labels: ["Pendientes", "En curso", "Completadas", "Vencidas"],
            datasets: [
              {
                data: [summary.pending, summary.in_progress, summary.completed, summary.overdue],
                backgroundColor: [
                  CHART_COLORS.pending,
                  CHART_COLORS.in_progress,
                  CHART_COLORS.completed,
                  CHART_COLORS.overdue,
                ],
              },
            ],
          },
          options: { plugins: { legend: { labels: { color: "#f2f4f5" } } } },
        }),
      );
    }

    const priorityCanvas = view.querySelector("#chart-priority");
    if (priorityCanvas) {
      charts.push(
        new Chart(priorityCanvas, {
          type: "bar",
          data: {
            labels: ["Baja", "Normal", "Alta"],
            datasets: [
              {
                label: "Tareas",
                data: [summary.low, summary.normal, summary.high],
                backgroundColor: [CHART_COLORS.low, CHART_COLORS.normal, CHART_COLORS.high],
              },
            ],
          },
          options: {
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: "#a5adb5" } },
              y: { ticks: { color: "#a5adb5" }, beginAtZero: true },
            },
          },
        }),
      );
    }

    const activityCanvas = view.querySelector("#chart-activity");
    if (activityCanvas) {
      charts.push(
        new Chart(activityCanvas, {
          type: "line",
          data: {
            labels: activity.map((row) => row.iso.slice(5)),
            datasets: [
              {
                label: "Creadas",
                data: activity.map((row) => row.created),
                borderColor: CHART_COLORS.accent,
                backgroundColor: "rgba(56, 189, 248, 0.2)",
                tension: 0.25,
              },
              {
                label: "Completadas",
                data: activity.map((row) => row.completed),
                borderColor: CHART_COLORS.completed,
                backgroundColor: "rgba(105, 193, 141, 0.2)",
                tension: 0.25,
              },
            ],
          },
          options: {
            plugins: { legend: { labels: { color: "#f2f4f5" } } },
            scales: {
              x: { ticks: { color: "#a5adb5" } },
              y: { ticks: { color: "#a5adb5" }, beginAtZero: true },
            },
          },
        }),
      );
    }

    const projectsCanvas = view.querySelector("#chart-projects");
    if (projectsCanvas && progressRows.length) {
      charts.push(
        new Chart(projectsCanvas, {
          type: "bar",
          data: {
            labels: progressRows.map((row) => row.name),
            datasets: [
              {
                label: "Progreso %",
                data: progressRows.map((row) => row.percent ?? 0),
                backgroundColor: CHART_COLORS.accent,
              },
            ],
          },
          options: {
            indexAxis: "y",
            plugins: { legend: { display: false } },
            scales: {
              x: { max: 100, ticks: { color: "#a5adb5" } },
              y: { ticks: { color: "#a5adb5" } },
            },
          },
        }),
      );
    }
  };

  const render = async () => {
    if (!active || !view.isConnected) {
      return;
    }

    const tasks = filterTasksByPeriod(listTasks(), ui.period);
    const summary = summarizeTasks(tasks);
    const projects = listProjects();
    const withTasks = projects.filter((project) => (tasksByProject().get(project.id) ?? []).length > 0).length;

    view.innerHTML = renderStatsView({
      loading: ui.loading,
      error: ui.error,
      period: ui.period,
      summary,
      projectsCount: projects.length,
      projectsWithTasks: withTasks,
      hasData: tasks.length > 0 || projects.length > 0,
    });

    renderShellIcons(view);

    if (!ui.loading) {
      renderCharts();
    }
  };

  const refresh = async () => {
    ui.loading = true;
    ui.error = "";
    await render();

    try {
      await Promise.all([loadTasks(), loadProjects()]);
      ui.loading = false;
      await render();
    } catch (error) {
      ui.loading = false;
      ui.error = error?.message ?? "No se pudieron cargar las estadísticas.";
      await render();
    }
  };

  view.addEventListener("change", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || target.id !== "stats-period") {
      return;
    }

    ui.period = target.value;
    await render();
  });

  refresh();

  return () => {
    active = false;
    destroyCharts();
  };
}