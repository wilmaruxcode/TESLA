import assert from "node:assert/strict";
import test from "node:test";
import { readRouteId, readRouteSearchParams } from "../src/core/router.js";

test("lee el id de ruta ignorando parámetros de consulta", () => {
  globalThis.window = { location: { hash: "#/tasks?projectId=abc-123" } };
  assert.equal(readRouteId(), "tasks");
});

test("expone projectId desde el hash", () => {
  globalThis.window = { location: { hash: "#/tasks?projectId=abc-123" } };
  assert.equal(readRouteSearchParams().get("projectId"), "abc-123");
});

test("devuelve parámetros vacíos cuando no hay consulta", () => {
  globalThis.window = { location: { hash: "#/tasks" } };
  assert.equal(readRouteSearchParams().get("projectId"), null);
});