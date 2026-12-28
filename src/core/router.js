export const ROUTES = {
  dashboard: { id: "dashboard", title: "Dashboard" },
  tasks: { id: "tasks", title: "Tareas" },
  projects: { id: "projects", title: "Proyectos" },
  calendar: { id: "calendar", title: "Calendario" },
  notes: { id: "notes", title: "Notas" },
  stats: { id: "stats", title: "Estadísticas" },
  settings: { id: "settings", title: "Configuración" },
};

function hashWithoutLeading() {
  return window.location.hash.replace(/^#\//, "");
}

export function readRouteId() {
  const id = hashWithoutLeading().split(/[/?#]/)[0];
  return Object.hasOwn(ROUTES, id) ? id : "";
}

export function readRouteSearchParams() {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf("?");
  if (queryIndex === -1) {
    return new URLSearchParams();
  }

  return new URLSearchParams(hash.slice(queryIndex + 1));
}

export function focusMainContent() {
  const main = document.getElementById("contenido");
  if (!main) {
    return;
  }

  if (!main.hasAttribute("tabindex")) {
    main.setAttribute("tabindex", "-1");
  }

  main.focus();
}

export function startRouter(onRoute) {
  let activeRouteId = "";

  const handle = () => {
    const id = readRouteId();

    if (window.location.hash === "#contenido") {
      if (!activeRouteId) {
        activeRouteId = "dashboard";
        onRoute(ROUTES.dashboard);
      }

      history.replaceState(null, "", `${window.location.pathname}${window.location.search}#/${activeRouteId}`);
      focusMainContent();
      return;
    }

    if (!id) {
      window.location.replace("#/dashboard");
      return;
    }

    activeRouteId = id;
    onRoute(ROUTES[id]);
  };

  window.addEventListener("hashchange", handle);
  handle();
}
