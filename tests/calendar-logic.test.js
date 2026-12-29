import assert from "node:assert/strict";
import test from "node:test";
import { buildMonthMatrix, groupDayItems } from "../src/modules/calendar/calendar.logic.js";

test("la matriz mensual incluye celdas de relleno", () => {
  const cells = buildMonthMatrix(2026, 0);
  assert.equal(cells.length % 7, 0);
  assert.ok(cells.some((cell) => cell.inMonth));
});

test("agrupa tareas y eventos por fecha", () => {
  const map = groupDayItems({
    tasks: [{ id: "t1", title: "A", dueDate: "2026-12-10", status: "pending", priority: "normal" }],
    events: [{ id: "e1", title: "E", date: "2026-12-10", note: "" }],
    projectsById: new Map(),
    today: "2026-12-29",
  });

  assert.equal(map.get("2026-12-10").tasks.length, 1);
  assert.equal(map.get("2026-12-10").events.length, 1);
});