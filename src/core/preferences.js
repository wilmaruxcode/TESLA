import { getPreferences, savePreferences } from "../db/settings.repository.js";
import { applyLocale, getLocale } from "./i18n.js";

export function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
}

export async function bootstrapPreferences() {
  try {
    const preferences = await getPreferences();
    applyTheme(preferences.theme);
    applyLocale(preferences.locale);
    return preferences;
  } catch {
    applyTheme("dark");
    applyLocale("es");
    return null;
  }
}

export async function persistPreferences(patch) {
  const current = await getPreferences();
  const next = { ...current, ...patch };
  const stored = await savePreferences(next);
  applyTheme(stored.theme);
  applyLocale(stored.locale);
  return stored;
}

export function currentLocale() {
  return getLocale();
}