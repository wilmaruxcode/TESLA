import { renderShellIcons } from "./icons.js";
import { loadEvents, listEvents } from "../modules/events/event.store.js";
import { loadNotes, listNotes } from "../modules/notes/note.store.js";
import { loadProjects, listProjects } from "../modules/projects/project.store.js";
import { loadTasks, listTasks } from "../modules/tasks/task.store.js";

const KIND_LABELS = {
  task: "Tarea",
  project: "Proyecto",
  note: "Nota",
  event: "Evento",
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase("es");
}

function matches(query, ...parts) {
  if (!query) {
    return true;
  }

  return parts.some((part) => normalize(part).includes(query));
}

export function collectSearchResults(query, sources) {
  const q = normalize(query);
  const results = [];

  (sources.tasks ?? []).forEach((task) => {
    if (matches(q, task.title, task.description)) {
      results.push({
        id: `task:${task.id}`,
        kind: "task",
        title: task.title,
        href: "#/tasks",
      });
    }
  });

  (sources.projects ?? []).forEach((project) => {
    if (matches(q, project.name, project.description)) {
      results.push({
        id: `project:${project.id}`,
        kind: "project",
        title: project.name,
        href: "#/projects",
      });
    }
  });

  (sources.notes ?? []).forEach((note) => {
    if (matches(q, note.title, note.content)) {
      results.push({
        id: `note:${note.id}`,
        kind: "note",
        title: note.title || "Nota sin título",
        href: "#/notes",
      });
    }
  });

  (sources.events ?? []).forEach((event) => {
    if (matches(q, event.title, event.note, event.date)) {
      results.push({
        id: `event:${event.id}`,
        kind: "event",
        title: event.title,
        href: "#/calendar",
      });
    }
  });

  return results.slice(0, 12);
}

export function mountCommandPalette(root) {
  const overlay = document.createElement("div");
  overlay.className = "command-overlay";
  overlay.hidden = true;
  root.append(overlay);

  const state = {
    open: false,
    query: "",
    results: [],
    activeIndex: 0,
    loading: false,
    error: "",
    trigger: null,
  };

  const render = () => {
    if (!state.open) {
      overlay.hidden = true;
      overlay.replaceChildren();
      return;
    }

    overlay.hidden = false;
    overlay.innerHTML = `
      <div class="command-palette" role="dialog" aria-modal="true" aria-labelledby="command-title">
        <h2 id="command-title" class="visually-hidden">Búsqueda global</h2>
        <div class="command-palette__search">
          <i data-lucide="search"></i>
          <input
            class="command-palette__input"
            id="command-input"
            type="search"
            autocomplete="off"
            placeholder="Buscar tareas, proyectos, notas o eventos"
            aria-controls="command-results"
            aria-autocomplete="list"
            value="${escapeHtml(state.query)}"
          />
        </div>
        <div id="command-results" role="listbox" aria-label="Resultados">
          ${
            state.loading
              ? '<p class="command-palette__empty" role="status">Cargando datos…</p>'
              : state.error
                ? `<p class="command-palette__empty" role="alert">${escapeHtml(state.error)}</p>`
                : state.results.length
                  ? `<ul class="command-palette__list">${state.results
                      .map(
                        (item, index) => `
                          <li>
                            <button
                              type="button"
                              class="command-palette__item ${index === state.activeIndex ? "is-active" : ""}"
                              role="option"
                              id="command-option-${index}"
                              data-href="${escapeHtml(item.href)}"
                              aria-selected="${index === state.activeIndex ? "true" : "false"}"
                            >
                              <span class="command-palette__kind">${escapeHtml(KIND_LABELS[item.kind])}</span>
                              <span>${escapeHtml(item.title)}</span>
                            </button>
                          </li>
                        `,
                      )
                      .join("")}</ul>`
                  : '<p class="command-palette__empty">No hay coincidencias.</p>'
          }
        </div>
        <div class="command-palette__footer">
          <span>Flechas para moverte</span>
          <span><span class="kbd">Esc</span> cierra</span>
        </div>
      </div>
    `;

    renderShellIcons(overlay);

    const input = overlay.querySelector("#command-input");
    if (input instanceof HTMLInputElement) {
      input.setAttribute("aria-activedescendant", state.results[state.activeIndex] ? `command-option-${state.activeIndex}` : "");
      input.focus();
      input.setSelectionRange(state.query.length, state.query.length);
    }
  };

  const readSources = async () => {
    state.loading = true;
    state.error = "";
    render();

    try {
      await Promise.all([loadTasks(), loadProjects(), loadNotes(), loadEvents()]);
      state.results = collectSearchResults(state.query, {
        tasks: listTasks(),
        projects: listProjects(),
        notes: listNotes(),
        events: listEvents(),
      });
    } catch (error) {
      state.error = error?.message ?? "No se pudieron leer los datos para buscar.";
      state.results = [];
    } finally {
      state.loading = false;
      render();
    }
  };

  const setShellInert = (inert) => {
    [
      document.querySelector(".skip-link"),
      document.querySelector(".app-header"),
      document.querySelector("#sidebar"),
      document.querySelector(".sidebar-backdrop"),
      document.querySelector("#contenido"),
    ].forEach((node) => {
      if (node) {
        node.inert = inert;
      }
    });
  };

  const close = () => {
    if (!state.open) {
      return;
    }

    state.open = false;
    state.query = "";
    state.results = [];
    state.activeIndex = 0;
    setShellInert(false);
    render();
    state.trigger?.focus();
    state.trigger = null;
  };

  const open = async (trigger) => {
    state.open = true;
    state.trigger = trigger ?? state.trigger;
    state.activeIndex = 0;
    setShellInert(true);
    await readSources();
  };

  const goTo = (href) => {
    close();
    if (href) {
      window.location.hash = href.replace(/^#/, "");
    }
  };

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      close();
      return;
    }

    const item = event.target instanceof Element ? event.target.closest("[data-href]") : null;
    if (item) {
      goTo(item.getAttribute("data-href"));
    }
  });

  overlay.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.id !== "command-input") {
      return;
    }

    state.query = target.value;
    state.results = collectSearchResults(state.query, {
      tasks: listTasks(),
      projects: listProjects(),
      notes: listNotes(),
      events: listEvents(),
    });
    state.activeIndex = 0;
    render();
  });

  overlay.addEventListener("keydown", (event) => {
    if (!state.open) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      state.activeIndex = Math.min(state.activeIndex + 1, Math.max(state.results.length - 1, 0));
      render();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      state.activeIndex = Math.max(state.activeIndex - 1, 0);
      render();
      return;
    }

    if (event.key === "Enter") {
      const current = state.results[state.activeIndex];
      if (current) {
        event.preventDefault();
        goTo(current.href);
      }
      return;
    }

    if (event.key === "Tab") {
      const focusable = [...overlay.querySelectorAll("input, button")];
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  return {
    open,
    close,
    isOpen: () => state.open,
  };
}
