import { TESLA_QUOTES } from "../data/tesla-quotes.js";

const LAST_KEY = "tesla.quotes.last";
const WELCOME_KEY = "tesla.edition.welcome";
const slotQuotes = new Map();
let slotHash = "";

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

const fallbackStorage = memoryStorage();

function resolveStorage(storage) {
  if (storage) {
    return storage;
  }

  try {
    if (typeof sessionStorage !== "undefined") {
      return sessionStorage;
    }
  } catch {
    return fallbackStorage;
  }

  return fallbackStorage;
}

function resolveLocalStorage(storage) {
  if (storage) {
    return storage;
  }

  try {
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
  } catch {
    return fallbackStorage;
  }

  return fallbackStorage;
}

export function listQuotes({ topic, shortOnly = false } = {}) {
  return TESLA_QUOTES.filter((quote) => {
    if (topic && !quote.topics.includes(topic)) {
      return false;
    }

    if (shortOnly && !quote.short) {
      return false;
    }

    return true;
  });
}

function currentHash() {
  return typeof location === "undefined" ? "" : location.hash;
}

function syncSlots() {
  const hash = currentHash();
  if (hash !== slotHash) {
    slotQuotes.clear();
    slotHash = hash;
  }
}

export function selectQuote({
  topic,
  shortOnly = false,
  excludeIds = [],
  storage,
  random = Math.random,
} = {}) {
  const pool = listQuotes({ topic, shortOnly });
  const source = pool.length ? pool : TESLA_QUOTES;
  const store = resolveStorage(storage);
  const lastId = store.getItem(LAST_KEY);
  const blocked = new Set([lastId, ...excludeIds].filter(Boolean));
  const candidates = source.filter((quote) => !blocked.has(quote.id));
  const usable = candidates.length ? candidates : source.filter((quote) => quote.id !== lastId);
  const chosen = usable.length ? usable : source;
  const index = Math.min(chosen.length - 1, Math.floor(random() * chosen.length));
  const quote = chosen[index];
  store.setItem(LAST_KEY, quote.id);
  return quote;
}

export function selectQuoteForSlot(slot, options = {}) {
  syncSlots();
  if (!slotQuotes.has(slot)) {
    slotQuotes.set(slot, selectQuote(options));
  }

  return slotQuotes.get(slot);
}

export function resetQuoteSlots() {
  slotQuotes.clear();
  slotHash = currentHash();
}

export function getQuoteById(id) {
  return TESLA_QUOTES.find((quote) => quote.id === id) ?? null;
}

export function shouldShowWelcome(storage) {
  return resolveLocalStorage(storage).getItem(WELCOME_KEY) !== "seen";
}

export function markWelcomeSeen(storage) {
  resolveLocalStorage(storage).setItem(WELCOME_KEY, "seen");
}

export function quoteDisplayText(quote, locale = "es") {
  if (!quote) {
    return "";
  }

  return locale === "en" ? quote.original : quote.textEs;
}
