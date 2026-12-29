import { SETTINGS_KEY, runSettingsTransaction } from "./database.js";

const DEFAULT_PREFERENCES = {
  id: SETTINGS_KEY,
  theme: "dark",
  locale: "es",
  confirmActions: true,
};

function clonePreferences(value) {
  return value ? { ...value } : null;
}

export function toStoredPreferences(value) {
  const theme = value?.theme === "light" ? "light" : "dark";
  const locale = value?.locale === "en" ? "en" : "es";

  return {
    id: SETTINGS_KEY,
    theme,
    locale,
    confirmActions: value?.confirmActions !== false,
  };
}

export async function getPreferences() {
  const stored = await runSettingsTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(SETTINGS_KEY), { error: "No se pudieron leer las preferencias." }),
  );

  if (!stored) {
    return clonePreferences(DEFAULT_PREFERENCES);
  }

  return clonePreferences(toStoredPreferences(stored));
}

export async function savePreferences(preferences) {
  const stored = toStoredPreferences(preferences);

  await runSettingsTransaction("readwrite", (store, requestToPromise) =>
    requestToPromise(store.put(stored), { error: "No se pudieron guardar las preferencias." }),
  );

  return clonePreferences(stored);
}