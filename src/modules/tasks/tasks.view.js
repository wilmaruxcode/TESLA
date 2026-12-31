import { pixelGlyph } from "../../components/pixel-graphics.js";
import { renderLoadingQuote } from "../../components/tesla-quote.js";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  compareTasks,
  displayStatus,
  filterTasks,
  formatDisplayDate,
  priorityLabel,
  statusLabel,
} from "./task.logic.js";

const SECTIONS = [
  { id: "overdue", title: "Vencidas" },
  { id: "in_progress", title: "En curso" },
  { id: "pending", title: "Pendientes" },
  { id: "completed", title: "Completadas" },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function optionList(options, selected, extra = []) {
  return [...extra, ...options]
    .map((option) => {
      const isSelected = option.id === selected ? " selected" : "";
      return `<option value="${escapeHtml(option.id)}"${isSelected}>${escapeHtml(option.label)}</option>`;
    })
    .join("");
}

function renderProjectOptions(projects, selectedId) {
  return projects
    .map((project) => {
      const selected = project.id === selectedId ? " selected" : "";
      const swatch = project.color
        ? ` data-color="${escapeHtml(project.color)}"`
        : "";
      return `<option value="${escapeHtml(project.id)}"${selected}${swatch}>${escapeHtml(project.name)}</option>`;
    })
    .join("");
}

function renderCategoryOptions(categories, selectedId) {
  return categories
    .map((category) => {
      const selected = category.id === selectedId ? " selected" : "";
      return `<option value="${escapeHtml(category.id)}"${selected}>${escapeHtml(category.name)}</option>`;
    })
    .join("");
}

function renderForm(draft, { editing, error, projects, categories = [], composerOpen }) {
  const titleId = "task-title";
  const errorId = "task-title-error";
  const describedBy = error ? ` aria-describedby="${errorId}"` : "";
  const invalid = error ? ' aria-invalid="true"' : "";
  const hidden = composerOpen ? "" : " hidden";
  const closeAction = editing ? "cancel-edit" : "close-composer";

  return `
    <div class="task-drawer" id="task-drawer"${hidden}${composerOpen ? "" : " inert"}>
      <button class="task-drawer__backdrop" type="button" data-action="${closeAction}" aria-label="Cerrar formulario de tarea"></button>
      <section class="task-composer" id="task-composer" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
      <div>
        <div class="task-composer__head">
          <div>
            <p class="task-composer__kicker">${editing ? "Edición de unidad" : "Alta de unidad"}</p>
            <h2 id="task-form-title">${editing ? "Editar tarea" : "Nueva tarea"}</h2>
          </div>
          <button class="btn btn-secondary btn-compact" type="button" data-action="${closeAction}">Cerrar</button>
        </div>
        <form class="task-form" id="task-form" novalidate>
          <div class="field field--wide">
            <label for="${titleId}">Título</label>
            <input id="${titleId}" name="title" type="text" required value="${escapeHtml(draft.title)}"${invalid}${describedBy} />
            ${
              error
                ? `<p class="form-error" id="${errorId}" role="alert"><i data-lucide="circle-alert"></i><span>${escapeHtml(error)}</span></p>`
                : ""
            }
          </div>
          <div class="field field--wide">
            <label for="task-description">Descripción</label>
            <textarea id="task-description" name="description" rows="2">${escapeHtml(draft.description)}</textarea>
          </div>
          <div class="field">
            <label for="task-priority">Prioridad</label>
            <select id="task-priority" name="priority">
              ${optionList(TASK_PRIORITIES, draft.priority)}
            </select>
          </div>
          <div class="field">
            <label for="task-status">Estado</label>
            <select id="task-status" name="status">
              ${optionList(TASK_STATUSES, draft.status)}
            </select>
          </div>
          <div class="field">
            <label for="task-due">Fecha de vencimiento</label>
            <input id="task-due" name="dueDate" type="date" value="${escapeHtml(draft.dueDate)}" />
          </div>
          <div class="field">
            <label for="task-project">Proyecto</label>
            <select id="task-project" name="projectId">
              <option value=""${!draft.projectId ? " selected" : ""}>Sin proyecto</option>
              ${renderProjectOptions(projects, draft.projectId)}
            </select>
          </div>
          <div class="task-form__actions">
            <button class="btn btn-primary" type="submit">${editing ? "Guardar cambios" : "Crear tarea"}</button>
            <button class="btn btn-secondary" type="button" data-action="${editing ? "cancel-edit" : "close-composer"}">Cancelar</button>
          </div>
        </form>
      </div>
      <aside class="task-composer__aside">
        <div class="field">
          <label for="task-category">Categoría</label>
          <select id="task-category" name="categoryId" form="task-form">
            <option value=""${!draft.categoryId ? " selected" : ""}>Sin categoría</option>
            ${renderCategoryOptions(categories, draft.categoryId)}
          </select>
        </div>
      </aside>
      </section>
    </div>
  `;
}

function renderFilters(filters, projects, categories = []) {
  const projectOptions = projects
    .map((project) => {
      const selected = filters.project === project.id ? " selected" : "";
      return `<option value="${escapeHtml(project.id)}"${selected}>${escapeHtml(project.name)}</option>`;
    })
    .join("");

  return `
    <form class="task-filters" aria-label="Filtrar tareas">
      <div class="field">
        <label for="filter-status">Estado</label>
        <select id="filter-status" data-filter="status">
          ${optionList(DISPLAY_FILTERS, filters.status, [{ id: "all", label: "Todos" }])}
        </select>
      </div>
      <div class="field">
        <label for="filter-priority">Prioridad</label>
        <select id="filter-priority" data-filter="priority">
          ${optionList(TASK_PRIORITIES, filters.priority, [{ id: "all", label: "Todas" }])}
        </select>
      </div>
      <div class="field">
        <label for="filter-project">Proyecto</label>
        <select id="filter-project" data-filter="project">
          <option value="all"${filters.project === "all" ? " selected" : ""}>Todos los proyectos</option>
          <option value="none"${filters.project === "none" ? " selected" : ""}>Sin proyecto</option>
          ${projectOptions}
        </select>
      </div>
      <div class="field">
        <label for="filter-category">Categoría</label>
        <select id="filter-category" data-filter="category">
          <option value="all"${filters.category === "all" ? " selected" : ""}>Todas las categorías</option>
          <option value="none"${filters.category === "none" ? " selected" : ""}>Sin categoría</option>
          ${categories
            .map(
              (category) =>
                `<option value="${escapeHtml(category.id)}"${filters.category === category.id ? " selected" : ""}>${escapeHtml(category.name)}</option>`,
            )
            .join("")}
        </select>
      </div>
    </form>
  `;
}

const DISPLAY_FILTERS = [
  { id: "pending", label: "Pendiente" },
  { id: "in_progress", label: "En curso" },
  { id: "completed", label: "Completada" },
  { id: "overdue", label: "Vencida" },
];

function projectLabel(task, projectById) {
  if (!task.projectId) {
    return "Sin proyecto";
  }

  const project = projectById.get(task.projectId);
  if (!project) {
    return "Proyecto no disponible";
  }

  return project.name;
}

function categoryLabel(task, categoryById) {
  if (!task.categoryId) {
    return "Sin categoría";
  }

  const category = categoryById.get(task.categoryId);
  if (!category) {
    return "Categoría no disponible";
  }

  return category.name;
}

function renderTaskCard(task, today, projectById, categoryById) {
  const visibleStatus = displayStatus(task, today);
  const due = formatDisplayDate(task.dueDate);
  const description = task.description
    ? `<p class="task-card__description">${escapeHtml(task.description)}</p>`
    : "";

  return `
    <article class="task-card task-card--${escapeHtml(task.priority)} task-card--${escapeHtml(visibleStatus)}" aria-labelledby="task-${task.id}-title">
      <span class="task-card__rail" aria-hidden="true"></span>
      <div class="task-card__main">
        <div class="task-card__title-row">
          <span class="task-card__pip" aria-hidden="true"></span>
          <h3 id="task-${task.id}-title">${escapeHtml(task.title)}</h3>
        </div>
        ${description}
        <ul class="task-meta">
          <li><span class="badge badge--${escapeHtml(task.priority)}">${escapeHtml(priorityLabel(task.priority))}</span></li>
          <li><span class="badge badge--${escapeHtml(visibleStatus)}">${escapeHtml(statusLabel(visibleStatus))}</span></li>
          <li class="task-card__date">${due ? `Vence ${escapeHtml(due)}` : "Sin fecha"}</li>
          <li>${escapeHtml(projectLabel(task, projectById))}</li>
          <li>${escapeHtml(categoryLabel(task, categoryById))}</li>
        </ul>
      </div>
      <div class="task-card__actions">
        <label class="field">
          <span>Cambiar estado</span>
          <select data-action="set-status" data-id="${escapeHtml(task.id)}" aria-label="Cambiar estado de ${escapeHtml(task.title)}">
            ${optionList(TASK_STATUSES, task.status)}
          </select>
        </label>
        <button class="btn btn-secondary btn-compact" type="button" data-action="edit" data-id="${escapeHtml(task.id)}">
          <i data-lucide="pencil"></i>
          <span>Editar</span>
        </button>
        <button class="btn btn-danger btn-compact" type="button" data-action="ask-delete" data-id="${escapeHtml(task.id)}">
          <i data-lucide="trash-2"></i>
          <span>Eliminar</span>
        </button>
      </div>
    </article>
  `;
}

function renderSections(tasks, today, projectById, categoryById) {
  return SECTIONS.map((section) => {
    const items = tasks
      .filter((task) => displayStatus(task, today) === section.id)
      .sort(compareTasks);

    if (items.length === 0) {
      return "";
    }

    return `
      <section class="task-section" aria-labelledby="section-${section.id}">
        <h3 id="section-${section.id}">${section.title}</h3>
        <div class="task-list">
          ${items.map((task) => renderTaskCard(task, today, projectById, categoryById)).join("")}
        </div>
      </section>
    `;
  }).join("");
}

function renderDeleteModal(task) {
  if (!task) {
    return "";
  }

  return `
    <div class="modal-overlay">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <h2 id="delete-title">¿Eliminar esta tarea?</h2>
        <p>Se quitará “${escapeHtml(task.title)}” de la lista.</p>
        <div class="modal__actions">
          <button class="btn btn-secondary" type="button" data-action="cancel-delete">Cancelar</button>
          <button class="btn btn-danger" type="button" data-action="confirm-delete">Eliminar</button>
        </div>
      </div>
    </div>
  `;
}

function renderLoadState({ loading, loadError }) {
  if (loading) {
    return `<div class="tasks-status" role="status" aria-live="polite">Cargando tareas…${renderLoadingQuote()}</div>`;
  }

  if (loadError) {
    return `
      <div class="tasks-status tasks-status--error" role="alert">
        <p class="form-error">
          <i data-lucide="circle-alert"></i>
          <span>${escapeHtml(loadError)}</span>
        </p>
        <button class="btn btn-secondary" type="button" data-action="retry-load">Reintentar carga</button>
      </div>
    `;
  }

  return "";
}

export function renderTasksView({
  tasks,
  projects = [],
  categories = [],
  draft,
  editing,
  error,
  filters,
  deleteTask,
  today,
  loading = false,
  loadError = "",
  persistError = "",
  projectFilterNotice = "",
  composerOpen = false,
}) {
  const projectById = new Map(projects.map((project) => [project.id, project]));
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const visible = filterTasks(tasks, filters, today).sort(compareTasks);
  const showComposer = Boolean(composerOpen || editing || error);
  let listContent = "";

  if (loading || loadError) {
    listContent = renderLoadState({ loading, loadError });
  } else if (tasks.length === 0) {
    listContent = '<p class="empty-state">No hay tareas. Crea una</p>';
  } else if (visible.length === 0) {
    listContent = '<p class="empty-state">Ninguna tarea coincide con los filtros.</p>';
  } else {
    listContent = renderSections(visible, today, projectById, categoryById);
  }

  const filterNotice = projectFilterNotice
    ? `<p class="tasks-filter-notice" role="status">${escapeHtml(projectFilterNotice)}</p>`
    : "";

  return `
    <div class="tasks">
      <header class="tasks-hero">
        <div>
          <p class="tasks-hero__kicker">${pixelGlyph("bolt")}Consola de ingeniería</p>
          <h2 class="tasks-hero__title">Tareas</h2>
          <p class="tasks-hero__subtitle">Crea, edita y organiza el trabajo. Las tareas se guardan en este navegador.</p>
          ${filterNotice}
        </div>
        <div class="tasks-hero__actions">
          <button class="btn btn-primary" type="button" data-action="open-composer">
            <i data-lucide="plus"></i>
            <span>Nueva tarea</span>
          </button>
        </div>
      </header>
      ${
        persistError
          ? `<p class="form-error" role="alert"><i data-lucide="circle-alert"></i><span>${escapeHtml(persistError)}</span></p>`
          : ""
      }
      ${renderForm(draft, { editing, error, projects, categories, composerOpen: showComposer })}
      <section class="task-list-panel" aria-labelledby="task-list-title">
        <h2 id="task-list-title">Lista</h2>
        ${loading || loadError ? "" : renderFilters(filters, projects, categories)}
        ${listContent}
      </section>
      ${renderDeleteModal(deleteTask)}
    </div>
  `;
}
