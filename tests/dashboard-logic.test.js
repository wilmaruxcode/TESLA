import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDashboardData,
  buildWeeklyActivity,
  hasDashboardRecords,
  summarizeDashboardMetrics,
} from "../src/modules/dashboard/dashboard.logic.js";

const tasks = [
  {
    id: "t1",
    status: "completed",
    createdAt: "2026-12-28T10:00:00.000Z",
    dueDate: "2026-12-28",
  },
  {
    id: "t2",
    status: "pending",
    createdAt: "2026-12-29T09:00:00.000Z",
    dueDate: null,
  },
  {
    id: "t3",
    status: "in_progress",
    createdAt: "2026-12-20T09:00:00.000Z",
    dueDate: "2026-12-30",
  },
];

test("las métricas del dashboard salen de las tareas y proyectos reales", () => {
  const metrics = summarizeDashboardMetrics(tasks, [{ id: "p1" }]);

  assert.deepEqual(metrics, {
    totalTasks: 3,
    completedTasks: 1,
    pendingTasks: 2,
    projects: 1,
  });
});

test("la actividad semanal cuenta altas y completadas de los últimos 7 días", () => {
  const weekly = buildWeeklyActivity(tasks, "2026-12-29");

  assert.equal(weekly.length, 7);
  assert.equal(weekly[0].iso, "2026-12-23");
  assert.equal(weekly[6].iso, "2026-12-29");
  assert.equal(weekly.find((item) => item.iso === "2026-12-28")?.value, 2);
  assert.equal(weekly.find((item) => item.iso === "2026-12-29")?.value, 1);
  assert.equal(weekly.find((item) => item.iso === "2026-12-20"), undefined);
});

test("el tablero vacío solo aparece cuando no hay tareas ni proyectos", () => {
  assert.equal(hasDashboardRecords(buildDashboardData([], [])), false);
  assert.equal(hasDashboardRecords(buildDashboardData([], [{ id: "p1" }])), true);
  assert.equal(hasDashboardRecords(buildDashboardData(tasks, [])), true);
});
