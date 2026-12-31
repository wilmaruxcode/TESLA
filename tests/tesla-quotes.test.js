import assert from "node:assert/strict";
import test from "node:test";
import { FORBIDDEN_QUOTE_FRAGMENTS, TESLA_QUOTES } from "../src/data/tesla-quotes.js";
import { resetQuoteSlots, selectQuote, selectQuoteForSlot } from "../src/core/tesla-quotes.js";
import { renderTeslaQuote } from "../src/components/tesla-quote.js";

function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
  };
}

test("cada cita tiene atribución, fuente e idioma original", () => {
  assert.ok(TESLA_QUOTES.length >= 8);

  for (const quote of TESLA_QUOTES) {
    assert.equal(quote.author, "Nikola Tesla");
    assert.ok(quote.original.length > 12);
    assert.ok(quote.textEs.length > 12);
    assert.ok(quote.source.length > 12);
    assert.ok(quote.originalLanguage === "en" || quote.originalLanguage === "sr");
    assert.ok(quote.year >= 1891);
  }
});

test("el catálogo no incluye frases apócrifas atribuidas a Tesla", () => {
  const corpus = TESLA_QUOTES.map((quote) => `${quote.original} ${quote.textEs}`.toLowerCase()).join("\n");

  for (const fragment of FORBIDDEN_QUOTE_FRAGMENTS) {
    assert.equal(corpus.includes(fragment), false);
  }
});

test("la selección evita repetir la cita inmediatamente anterior", () => {
  const storage = memoryStorage();
  const first = selectQuote({ storage, random: () => 0 });
  const second = selectQuote({ storage, random: () => 0 });

  assert.notEqual(first.id, second.id);
});

test("la selección puede excluir una cita visible al mismo tiempo", () => {
  const storage = memoryStorage();
  const quote = selectQuote({
    topic: "dashboard",
    excludeIds: ["invention-1919"],
    storage,
    random: () => 0,
  });

  assert.notEqual(quote.id, "invention-1919");
});

test("un mismo hueco conserva la cita durante el redibujado", () => {
  resetQuoteSlots();
  const first = selectQuoteForSlot("thought", { topic: "dashboard", random: () => 0 });
  const second = selectQuoteForSlot("thought", { topic: "dashboard", random: () => 0.9 });
  assert.equal(first.id, second.id);
});

test("la cita renderizada incluye autor y fuente", () => {
  const html = renderTeslaQuote(TESLA_QUOTES[0], "thought");
  assert.match(html, /TESLA'S MIND/);
  assert.match(html, /Nikola Tesla/);
  assert.match(html, /Fuente:/);
  assert.match(html, /Electrical Experimenter/);
});
