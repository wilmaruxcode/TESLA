import { pixelGlyph, pixelTrace } from "./pixel-graphics.js";
import { focusMainContent, startRouter } from "../core/router.js";
import { mountDashboard } from "../modules/dashboard/dashboard.module.js";
import { mountTasks } from "../modules/tasks/tasks.module.js";
import { mountCalendar } from "../modules/calendar/calendar.module.js";
import { mountNotes } from "../modules/notes/notes.module.js";
import { mountProjects } from "../modules/projects/projects.module.js";
import { mountSettings } from "../modules/settings/settings.module.js";
import { mountStats } from "../modules/stats/stats.module.js";
import { t } from "../core/i18n.js";
import { mountCommandPalette } from "./command-palette.js";
import { renderShellIcons } from "./icons.js";

const PRIMARY_NAV = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: "layout-dashboard" },
  { id: "tasks", labelKey: "nav.tasks", icon: "list-todo" },
  { id: "projects", labelKey: "nav.projects", icon: "folder-kanban" },
  { id: "calendar", labelKey: "nav.calendar", icon: "calendar" },
  { id: "notes", labelKey: "nav.notes", icon: "sticky-note" },
  { id: "stats", labelKey: "nav.stats", icon: "chart-column" },
];

const SETTINGS_NAV = [{ id: "settings", labelKey: "nav.settings", icon: "settings" }];

function renderNavItems(items, startIndex = 1) {
  return items
    .map((item, index) => {
      const order = String(startIndex + index).padStart(2, "0");
      return `
      <li>
        <a class="nav-item" href="#/${item.id}">
          <span class="nav-item__index" aria-hidden="true">${order}</span>
          <i data-lucide="${item.icon}"></i>
          <span data-i18n="${item.labelKey}">${t(item.labelKey)}</span>
        </a>
      </li>
    `;
    })
    .join("");
}

function isCompactViewport() {
  return window.matchMedia("(max-width: 768px)").matches;
}

function setSidebarOpen(shell, toggle, sidebar, backdrop, open) {
  const compact = isCompactViewport();
  const shouldOpen = compact && open;

  shell.classList.toggle("is-sidebar-open", shouldOpen);
  toggle.setAttribute("aria-expanded", String(shouldOpen));
  toggle.setAttribute("aria-label", shouldOpen ? "Cerrar menú" : "Abrir menú");
  backdrop.hidden = !shouldOpen;

  if (compact && !shouldOpen) {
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
        <div class="app-header__copy">
          <p class="app-header__context">TESLA</p>
          <h1 class="app-header__title" id="vista-titulo">Dashboard</h1>
        </div>
        <div class="app-header__actions">
          <button class="search-trigger" type="button" data-action="open-search" aria-keyshortcuts="Control+K Meta+K">
            <i data-lucide="search"></i>
            <span>Buscar</span>
            <span class="kbd">Ctrl K</span>
          </button>
          <a class="header-settings" href="#/settings" aria-label="Configuración" data-tooltip="Configuración">
            <i data-lucide="settings"></i>
          </a>
        </div>
      </header>

      <aside class="sidebar" id="sidebar">
        <div class="sidebar__brand">
          <p class="sidebar__name">TESLA</p>
          <p class="sidebar__caption">Pixel Automaton</p>
          ${pixelGlyph("core", "sidebar__emblem")}
          ${pixelTrace()}
        </div>
        <nav class="sidebar__group" aria-label="Módulos">
          <ul class="sidebar__nav">
            ${renderNavItems(PRIMARY_NAV)}
          </ul>
        </nav>
        <div class="sidebar__footer">
          <nav class="sidebar__group" aria-label="Sistema">
            <p class="sidebar__group-label">Sistema</p>
            <ul class="sidebar__nav">
              ${renderNavItems(SETTINGS_NAV, 7)}
            </ul>
          </nav>
        </div>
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
  const searchTrigger = root.querySelector("[data-action='open-search']");
  const palette = mountCommandPalette(root);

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

  searchTrigger?.addEventListener("click", () => {
    palette.open(searchTrigger);
  });

  const tooltipHost = root.querySelector("[data-tooltip]");
  ["mouseleave", "blur"].forEach((type) =>
    tooltipHost?.addEventListener(type, () => tooltipHost.classList.remove("is-tooltip-hidden")),
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      tooltipHost?.classList.add("is-tooltip-hidden");
    }

    const meta = event.ctrlKey || event.metaKey;
    if (meta && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (palette.isOpen()) {
        palette.close();
      } else {
        palette.open(searchTrigger);
      }
      return;
    }

    if (event.key === "Escape" && palette.isOpen()) {
      palette.close();
      return;
    }

    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeSidebar();
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!isCompactViewport()) {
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

    root.querySelectorAll(".nav-item, .header-settings").forEach((link) => {
      const active = link.getAttribute("href") === `#/${route.id}`;
      link.classList.toggle("is-current", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (route.id === "dashboard") {
      disposeModule = mountDashboard(outlet);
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
