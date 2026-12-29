import { focusMainContent, startRouter } from "../core/router.js";
import { mountDashboard } from "../modules/dashboard/dashboard.module.js";
import { mountTasks } from "../modules/tasks/tasks.module.js";
import { mountCalendar } from "../modules/calendar/calendar.module.js";
import { mountNotes } from "../modules/notes/notes.module.js";
import { mountProjects } from "../modules/projects/projects.module.js";
import { mountSettings } from "../modules/settings/settings.module.js";
import { mountStats } from "../modules/stats/stats.module.js";
import { t } from "../core/i18n.js";
import { renderShellIcons } from "./icons.js";

const NAV_ITEMS = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: "layout-dashboard" },
  { id: "tasks", labelKey: "nav.tasks", icon: "list-todo" },
  { id: "projects", labelKey: "nav.projects", icon: "folder-kanban" },
  { id: "calendar", labelKey: "nav.calendar", icon: "calendar" },
  { id: "notes", labelKey: "nav.notes", icon: "sticky-note" },
  { id: "stats", labelKey: "nav.stats", icon: "chart-column" },
  { id: "settings", labelKey: "nav.settings", icon: "settings" },
];

function renderNavItems() {
  return NAV_ITEMS.map((item) => {
    return `
      <li>
        <a class="nav-item" href="#/${item.id}">
          <i data-lucide="${item.icon}"></i>
          <span data-i18n="${item.labelKey}">${t(item.labelKey)}</span>
        </a>
      </li>
    `;
  }).join("");
}

function isMobileViewport() {
  return window.matchMedia("(max-width: 640px)").matches;
}

function setSidebarOpen(shell, toggle, sidebar, backdrop, open) {
  const mobile = isMobileViewport();
  const shouldOpen = mobile && open;

  shell.classList.toggle("is-sidebar-open", shouldOpen);
  toggle.setAttribute("aria-expanded", String(shouldOpen));
  toggle.setAttribute("aria-label", shouldOpen ? "Cerrar menú" : "Abrir menú");
  backdrop.hidden = !shouldOpen;

  if (mobile && !shouldOpen) {
    sidebar.setAttribute("aria-hidden", "true");
  } else {
    sidebar.removeAttribute("aria-hidden");
  }
}

export function mountAppShell(root) {
  root.innerHTML = `
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <div class="app-shell">
      <header class="app-header">
        <button
          class="menu-toggle"
          type="button"
          aria-controls="sidebar"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <i data-lucide="menu"></i>
        </button>
        <div>
          <p class="app-header__brand">TESLA</p>
          <h1 class="app-header__title" id="vista-titulo">Dashboard</h1>
        </div>
      </header>

      <aside class="sidebar" id="sidebar">
        <div class="sidebar__brand">
          <p class="sidebar__name">TESLA</p>
          <p class="sidebar__caption">Centro de control</p>
        </div>
        <nav aria-label="Módulos">
          <ul class="sidebar__nav">
            ${renderNavItems()}
          </ul>
        </nav>
      </aside>

      <button class="sidebar-backdrop" type="button" tabindex="-1" aria-label="Cerrar menú" hidden></button>

      <main class="app-main" id="contenido" tabindex="-1">
        <div class="app-main__inner" id="module-root"></div>
      </main>
    </div>
  `;

  renderShellIcons(root);

  const shell = root.querySelector(".app-shell");
  const title = root.querySelector("#vista-titulo");
  const outlet = root.querySelector("#module-root");
  const toggle = root.querySelector(".menu-toggle");
  const sidebar = root.querySelector("#sidebar");
  const backdrop = root.querySelector(".sidebar-backdrop");

  const closeSidebar = () => setSidebarOpen(shell, toggle, sidebar, backdrop, false);

  setSidebarOpen(shell, toggle, sidebar, backdrop, false);

  const skipLink = root.querySelector(".skip-link");

  skipLink?.addEventListener("click", (event) => {
    event.preventDefault();
    focusMainContent();
  });

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    setSidebarOpen(shell, toggle, sidebar, backdrop, open);
  });

  backdrop.addEventListener("click", () => {
    closeSidebar();
    toggle.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeSidebar();
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!isMobileViewport()) {
      closeSidebar();
    } else if (toggle.getAttribute("aria-expanded") !== "true") {
      sidebar.setAttribute("aria-hidden", "true");
    }
  });

  const clearShellInert = () => {
    [skipLink, root.querySelector(".app-header"), sidebar, backdrop].forEach((node) => {
      if (node) {
        node.inert = false;
      }
    });
  };

  let disposeModule = null;

  const showRoute = (route) => {
    clearShellInert();
    disposeModule?.();
    disposeModule = null;
    title.textContent = route.title;
    document.title = `TESLA · ${route.title}`;

    root.querySelectorAll(".nav-item").forEach((link) => {
      const active = link.getAttribute("href") === `#/${route.id}`;
      link.classList.toggle("is-current", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (route.id === "dashboard") {
      mountDashboard(outlet);
    } else if (route.id === "tasks") {
      disposeModule = mountTasks(outlet);
    } else if (route.id === "projects") {
      disposeModule = mountProjects(outlet);
    } else if (route.id === "calendar") {
      disposeModule = mountCalendar(outlet);
    } else if (route.id === "notes") {
      disposeModule = mountNotes(outlet);
    } else if (route.id === "stats") {
      disposeModule = mountStats(outlet);
    } else if (route.id === "settings") {
      disposeModule = mountSettings(outlet);
    } else {
      outlet.innerHTML = `
        <section class="placeholder-panel">
          <h2>${route.title}</h2>
          <p>Este módulo se implementa en un hito posterior del roadmap.</p>
        </section>
      `;
    }

    renderShellIcons(root);
    closeSidebar();
  };

  startRouter(showRoute);
}
