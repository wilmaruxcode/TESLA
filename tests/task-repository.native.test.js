/**
 * Pruebas de IndexedDB nativo.
 * En Node se omiten porque este entorno no expone IndexedDB.
 * La ejecución real se hace en el navegador, contra la API nativa.
 */
import assert from "node:assert/strict";
import test from "node:test";

const hasNativeIndexedDB = typeof indexedDB !== "undefined";

test("nativo: IndexedDB real solo se ejecuta cuando el entorno lo expone", { skip: !hasNativeIndexedDB }, async () => {
  assert.equal(typeof indexedDB, "object");
});
