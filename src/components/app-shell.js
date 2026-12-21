import { renderShellIcons } from "./icons.js";
import { mountDashboard } from "../modules/dashboard/dashboard.module.js";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard", current: true },
  { id: "tasks", label: "Tareas", icon: "list-todo", current: false },
  { id: "projects", label: "Proyectos", icon: "folder-kanban", current: false },
  { id: "calendar", label: "Calendario", icon: "calendar", current: false },
  { id: "notes", label: "Notas", icon: "sticky-note", current: false },
  { id: "stats", label: "Estadísticas", icon: "chart-column", current: false },
  { id: "settings", label: "Configuración", icon: "settings", current: false },
];

function renderNavItems() {
  return NAV_ITEMS.map((item) => {
    const currentClass = item.current ? " is-current" : "";
    const currentAttr = item.current ? ' aria-current="page"' : "";

    return `
      <li>
        <div class="nav-item${currentClass}"${currentAttr}>
          <i data-lucide="${item.icon}"></i>
          <span>${item.label}</span>
        </div>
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
          <h1 class="app-header__title">Dashboard</h1>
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

      <main class="app-main" id="contenido">
        <div class="app-main__inner" id="dashboard-root"></div>
      </main>
    </div>
  `;

  mountDashboard(root.querySelector("#dashboard-root"));
  renderShellIcons(root);

  const shell = root.querySelector(".app-shell");
  const toggle = root.querySelector(".menu-toggle");
  const sidebar = root.querySelector("#sidebar");
  const backdrop = root.querySelector(".sidebar-backdrop");

  const closeSidebar = () => setSidebarOpen(shell, toggle, sidebar, backdrop, false);

  setSidebarOpen(shell, toggle, sidebar, backdrop, false);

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
}
