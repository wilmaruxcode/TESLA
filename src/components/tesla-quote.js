import { pixelGlyph, pixelTrace } from "./pixel-graphics.js";
import { getLocale } from "../core/i18n.js";
import { quoteDisplayText, selectQuoteForSlot, getQuoteById } from "../core/tesla-quotes.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function originalBlock(quote, locale) {
  if (!quote.original) {
    return "";
  }

  if (locale === "en") {
    return `<p class="tesla-quote__translation">${escapeHtml(quote.textEs)}</p>`;
  }

  const langLabel = quote.originalLanguage === "sr" ? "Original en serbio" : "Original en inglés";
  return `
    <p class="tesla-quote__original">
      <span class="tesla-quote__lang">${langLabel}</span>
      ${escapeHtml(quote.original)}
    </p>
  `;
}

export function renderTeslaQuote(quote, variant = "thought") {
  if (!quote) {
    return "";
  }

  const locale = getLocale();
  const text = quoteDisplayText(quote, locale);
  const heading =
    variant === "thought"
      ? "TESLA'S MIND"
      : variant === "welcome"
        ? "Bienvenida"
        : variant === "analysis"
          ? "Conocimiento"
          : variant === "editorial"
            ? "Nota editorial"
            : "";

  return `
    <figure class="tesla-quote tesla-quote--${escapeHtml(variant)}" data-quote-id="${escapeHtml(quote.id)}">
      ${heading ? `<figcaption class="tesla-quote__kicker">${pixelGlyph(variant === "thought" ? "atom" : "bolt")}${heading}</figcaption>` : ""}
      <blockquote class="tesla-quote__body">
        <span class="tesla-quote__mark" aria-hidden="true">${pixelGlyph("quote")}</span>
        <p class="tesla-quote__text">${escapeHtml(text)}</p>
      </blockquote>
      <p class="tesla-quote__author">${escapeHtml(quote.author)}</p>
      ${originalBlock(quote, locale)}
      <p class="tesla-quote__source">
        <span>Fuente:</span>
        ${escapeHtml(quote.source)}
      </p>
      ${variant === "loading" ? "" : pixelTrace()}
    </figure>
  `;
}

export function renderSelectedQuote(variant, options = {}) {
  const slot = options.slot ?? variant;
  return renderTeslaQuote(selectQuoteForSlot(slot, options), variant);
}

export function renderFixedQuote(id, variant) {
  return renderTeslaQuote(getQuoteById(id), variant);
}

export function renderLoadingQuote() {
  const slot =
    typeof location === "undefined" ? "loading" : `loading:${location.hash || "root"}`;
  return renderSelectedQuote("loading", { shortOnly: true, slot });
}
