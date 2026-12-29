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

function chartTheme() {
  const light = document.documentElement.dataset.theme === "light";
  return {
    pending: light ? "#5c6770" : "#a5adb5",
    in_progress: "#69a9d9",
    completed: light ? "#2f8a58" : "#69c18d",
    overdue: light ? "#c2413c" : "#e16d68",
    low: "#69a9d9",
    normal: light ? "#0369a1" : "#38bdf8",
    high: light ? "#a16207" : "#facc15",
    accent: light ? "#0369a1" : "#38bdf8",
    legend: light ? "#15191d" : "#f2f4f5",
    tick: light ? "#3f4a54" : "#a5adb5",
    grid: light ? "#c5ccd3" : "#41474d",
    fill: light ? "rgba(3, 105, 161, 0.16)" : "rgba(56, 189, 248, 0.2)",
    fillSuccess: light ? "rgba(47, 138, 88, 0.16)" : "rgba(105, 193, 141, 0.2)",
  };
}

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
    const colors = chartTheme();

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
                  colors.pending,
                  colors.in_progress,
                  colors.completed,
                  colors.overdue,
                ],
              },
            ],
          },
          options: { plugins: { legend: { labels: { color: colors.legend } } } },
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
                backgroundColor: [colors.low, colors.normal, colors.high],
              },
            ],
          },
          options: {
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: colors.tick }, grid: { color: colors.grid } },
              y: { ticks: { color: colors.tick }, grid: { color: colors.grid }, beginAtZero: true },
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
                borderColor: colors.accent,
                backgroundColor: colors.fill,
                tension: 0.25,
              },
              {
                label: "Completadas",
                data: activity.map((row) => row.completed),
                borderColor: colors.completed,
                backgroundColor: colors.fillSuccess,
                tension: 0.25,
              },
            ],
          },
          options: {
            plugins: { legend: { labels: { color: colors.legend } } },
            scales: {
              x: { ticks: { color: colors.tick }, grid: { color: colors.grid } },
              y: { ticks: { color: colors.tick }, grid: { color: colors.grid }, beginAtZero: true },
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
                backgroundColor: colors.accent,
              },
            ],
          },
          options: {
            indexAxis: "y",
            plugins: { legend: { display: false } },
            scales: {
              x: { max: 100, ticks: { color: colors.tick }, grid: { color: colors.grid } },
              y: { ticks: { color: colors.tick }, grid: { color: colors.grid } },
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