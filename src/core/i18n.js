const STRINGS = {
  es: {
    "nav.dashboard": "Dashboard",
    "nav.tasks": "Tareas",
    "nav.projects": "Proyectos",
    "nav.calendar": "Calendario",
    "nav.notes": "Notas",
    "nav.stats": "Estadísticas",
    "nav.settings": "Configuración",
    "settings.title": "Configuración",
    "settings.theme": "Tema",
    "settings.locale": "Idioma",
    "theme.dark": "Oscuro",
    "theme.light": "Claro",
    "locale.es": "Español",
    "locale.en": "English",
  },
  en: {
    "nav.dashboard": "Dashboard",
    "nav.tasks": "Tasks",
    "nav.projects": "Projects",
    "nav.calendar": "Calendar",
    "nav.notes": "Notes",
    "nav.stats": "Statistics",
    "nav.settings": "Settings",
    "settings.title": "Settings",
    "settings.theme": "Theme",
    "settings.locale": "Language",
    "theme.dark": "Dark",
    "theme.light": "Light",
    "locale.es": "Spanish",
    "locale.en": "English",
  },
};

let locale = "es";

export function applyLocale(nextLocale) {
  locale = nextLocale === "en" ? "en" : "es";
  document.documentElement.lang = locale === "en" ? "en" : "es";
}

export function getLocale() {
  return locale;
}

export function t(key) {
  return STRINGS[locale]?.[key] ?? STRINGS.es[key] ?? key;
}