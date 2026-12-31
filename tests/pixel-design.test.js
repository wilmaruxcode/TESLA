import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PIXEL_GLYPHS, litSegments, pixelCoil, pixelGlyph, pixelRing, pixelSegments } from "../src/components/pixel-graphics.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const files = (dir, ext) =>
  readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })
    .filter((name) => name.endsWith(ext))
    .map((name) => join(dir, name));

test("las pilas tipográficas solo contienen fuentes pixeladas", () => {
  const allowed = new Set(["Jersey 25", "Departure Mono", "Silkscreen"]);
  const stacks = [...read("src/styles/tokens.css").matchAll(/--font-[a-z]+:\s*([^;]+);/g)];
  assert.equal(stacks.length, 3);
  for (const [, stack] of stacks) {
    for (const family of stack.split(",")) assert.ok(allowed.has(family.trim().replaceAll('"', "")), family);
  }
});

test("los estilos no declaran familias fuera de los tokens", () => {
  for (const file of files("src/styles", ".css")) {
    if (file.endsWith("fonts.css")) continue;
    for (const [, value] of read(file).matchAll(/font(?:-family)?:\s*([^;]+);/g)) {
      assert.match(value.trim(), /^(inherit|var\(--font-(primary|mono|pixel)\))$/, file);
    }
  }
});

test("no quedan diálogos ni tooltips nativos", () => {
  for (const file of files("src", ".js")) {
    const code = read(file).replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(code, /(^|[^\w.])(window\.)?(confirm|alert|prompt)\(/m, file);
    assert.doesNotMatch(code, /window\.(confirm|alert|prompt)\(/, file);
    assert.doesNotMatch(code, /<[a-z][^>]*\stitle="/, file);
  }
});

test("los glifos pixelados tienen rejillas regulares", () => {
  for (const [name, rows] of Object.entries(PIXEL_GLYPHS)) {
    assert.ok(rows.every((row) => row.length === rows[0].length), name);
    assert.match(pixelGlyph(name), /aria-hidden="true"/);
  }
  assert.match(pixelCoil(), /aria-hidden="true"/);
});

test("los segmentos reflejan el avance", () => {
  assert.equal(litSegments(0, 10), 0);
  assert.equal(litSegments(1, 10), 1);
  assert.equal(litSegments(100, 10), 10);
  assert.equal(pixelSegments(3, 10).match(/is-on/g).length, 3);
  assert.equal(pixelRing(50, 24).match(/px-seg/g).length, 12);
});
