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

function applyChartTypography() {
  const family =
    getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
    '"Departure Mono", "Jersey 25"';
  Chart.defaults.font.family = family;
  Chart.defaults.font.size = 14;
  Chart.defaults.font.weight = 400;
  const tooltip = Chart.defaults.plugins.tooltip;
  tooltip.titleFont = { family, size: 14, weight: 400 };
  tooltip.bodyFont = { family, size: 14, weight: 400 };
  tooltip.cornerRadius = 0;
  tooltip.boxWidth = 10;
  tooltip.boxHeight = 10;
  tooltip.padding = 10;
  Chart.defaults.plugins.legend.labels.boxWidth = 12;
  Chart.defaults.plugins.legend.labels.boxHeight = 12;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Chart.defaults.animation = false;
  }
  return family;
}

// Cortes finos sobre las barras para darles lectura segmentada sin alterar su longitud.
const segmentedBars = {
  id: "segmentedBars",
  afterDatasetsDraw(chart, _args, options) {
    if (chart.config.type !== "bar" || !options.color) return;
    const { ctx } = chart;
    const horizontal = chart.options.indexAxis === "y";
    ctx.save();
    ctx.fillStyle = options.color;
    chart.getSortedVisibleDatasetMetas().forEach((meta) => {
      meta.data.forEach((bar) => {
        const { x, y, base, width, height } = bar.getProps(["x", "y", "base", "width", "height"], true);
        if (horizontal) {
          for (let i = base + 8; i < x - 2; i += 10) ctx.fillRect(Math.round(i), y - height / 2, 2, height);
        } else {
          for (let i = base - 10; i > y + 2; i -= 10) ctx.fillRect(x - width / 2, Math.round(i), width, 2);
        }
      });
    });
    ctx.restore();
  },
};

function chartTheme() {
  const light = document.documentElement.dataset.theme === "light";
  return {
    pending: light ? "#3d4a58" : "#aab8c8",
    in_progress: light ? "#155a8a" : "#237fc1",
    completed: light ? "#2f8a58" : "#69c18d",
    overdue: light ? "#c2413c" : "#e16d68",
    low: light ? "#155a8a" : "#237fc1",
    normal: light ? "#155a8a" : "#43c8ff",
    high: light ? "#6f5724" : "#d9b96e",
    accent: light ? "#155a8a" : "#43c8ff",
    legend: light ? "#10141d" : "#e8edf3",
    tick: light ? "#3d4a58" : "#aab8c8",
    grid: light ? "#c3ced8" : "#4d5d70",
    cut: light ? "rgba(255, 255, 255, 0.55)" : "rgba(16, 20, 29, 0.45)",
    surface: light ? "#ffffff" : "#171d27",
    fill: light ? "rgba(21, 90, 138, 0.16)" : "rgba(67, 200, 255, 0.2)",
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
    const tooltip = Chart.defaults.plugins.tooltip;
    tooltip.backgroundColor = colors.surface;
    tooltip.titleColor = colors.legend;
    tooltip.bodyColor = colors.legend;
    tooltip.borderColor = colors.accent;
    tooltip.borderWidth = 1;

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
                borderColor: colors.surface,
                borderWidth: 3,
                spacing: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: colors.legend } } },
          },
        }),
      );
    }

    const priorityCanvas = view.querySelector("#chart-priority");
    if (priorityCanvas) {
      charts.push(
        new Chart(priorityCanvas, {
          type: "bar",
          plugins: [segmentedBars],
          data: {
            labels: ["Baja", "Normal", "Alta"],
            datasets: [
              {
                label: "Tareas",
                data: [summary.low, summary.normal, summary.high],
                backgroundColor: [colors.low, colors.normal, colors.high],
                maxBarThickness: 72,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, segmentedBars: { color: colors.cut } },
            scales: {
              x: { ticks: { color: colors.tick }, grid: { color: colors.grid } },
              y: { ticks: { color: colors.tick, precision: 0 }, grid: { color: colors.grid }, beginAtZero: true },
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
                backgroundColor: colors.accent,
                pointHitRadius: 8,
                stepped: "middle",
                borderWidth: 2,
                pointStyle: "rect",
                pointRadius: (ctx) => (ctx.raw > 0 ? 4 : 0),
              },
              {
                label: "Completadas",
                borderDash: [6, 4],
                data: activity.map((row) => row.completed),
                borderColor: colors.completed,
                backgroundColor: colors.completed,
                pointHitRadius: 8,
                stepped: "middle",
                borderWidth: 2,
                pointStyle: "rect",
                pointRadius: (ctx) => (ctx.raw > 0 ? 4 : 0),
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: colors.legend } } },
            scales: {
              x: { ticks: { color: colors.tick, maxRotation: 0, autoSkipPadding: 12 }, grid: { display: false } },
              y: { ticks: { color: colors.tick, precision: 0 }, grid: { color: colors.grid }, beginAtZero: true },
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
          plugins: [segmentedBars],
          data: {
            labels: progressRows.map((row) => row.name),
            datasets: [
              {
                label: "Progreso %",
                data: progressRows.map((row) => row.percent ?? 0),
                backgroundColor: colors.accent,
                maxBarThickness: 32,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y",
            plugins: { legend: { display: false }, segmentedBars: { color: colors.cut } },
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
      const family = applyChartTypography();
      // Canvas no vuelve a pintar solo cuando llega la fuente: se espera antes de dibujar.
      await Promise.all([
        loadTasks(),
        loadProjects(),
        document.fonts?.load(`14px ${family}`, "Aá0").catch(() => null),
      ]);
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