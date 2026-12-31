import { pixelGlyph } from "../../components/pixel-graphics.js";
import { renderLoadingQuote } from "../../components/tesla-quote.js";
import {
  PROJECT_COLORS,
  computeProgress,
  projectColorStyle,
  summarizeProjectTasks,
} from "./project.logic.js";
import { compareTasks, displayStatus, formatDisplayDate, statusLabel } from "../tasks/task.logic.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function colorDot(project) {
  if (!project.color) {
    return "";
  }

  return `<span class="project-color-dot" aria-hidden="true"${projectColorStyle(project.color)}></span>`;
}

function projectStatusLabel(tasks, today) {
  const summary = summarizeProjectTasks(tasks, today);

  if (summary.total === 0) {
    return "Sin tareas";
  }

  if (summary.overdue > 0) {
    return "Con vencidas";
  }

  if (summary.completed === summary.total) {
    return "Completado";
  }

  if (summary.in_progress > 0) {
    return "En curso";
  }

  return "Pendiente";
}

function renderGauge(progress, color) {
  if (progress.percent == null) {
    return `<div class="project-gauge project-gauge--empty" aria-hidden="true">—</div>`;
  }

  const colorStyle = color ? ` --project-color: ${color};` : "";
  return `<div class="project-gauge" style="--progress: ${progress.percent};${colorStyle}" aria-hidden="true"><span class="project-gauge__value">${progress.percent}%</span></div>`;
}

function renderProgress(progress) {
  if (progress.percent == null) {
    return `<span class="project-progress project-progress--empty">${escapeHtml(progress.label)}</span>`;
  }

  return `
    <div class="project-progress" role="img" aria-label="Progreso ${progress.percent} por ciento">
      <div class="project-progress__track">
        <div class="project-progress__bar" style="width: ${progress.percent}%"></div>
      </div>
      <span class="project-progress__label">${escapeHtml(progress.label)}</span>
    </div>
  `;
}

function renderColorPicker(selected) {
  const options = PROJECT_COLORS.map((color) => {
    const checked = selected === color ? " checked" : "";
    return `
      <label class="color-swatch">
        <input type="radio" name="color" value="${color}"${checked} />
        <span class="color-swatch__chip" style="--project-color: ${color}"></span>
        <span class="visually-hidden">${color}</span>
      </label>
    `;
  }).join("");

  const noneChecked = !selected || selected === "" ? " checked" : "";

  return `
    <fieldset class="color-picker">
      <legend>Color</legend>
      <div class="color-picker__options">
        <label class="color-swatch color-swatch--none">
          <input type="radio" name="color" value=""${noneChecked} />
          <span class="color-swatch__chip color-swatch__chip--none">Sin color</span>
        </label>
        ${options}
      </div>
    </fieldset>
  `;
}

function categoryLabel(project, categories) {
  if (!project.categoryId) {
    return "Sin categoría";
  }

  const category = categories.find((item) => item.id === project.categoryId);
  return category?.name ?? "Categoría no disponible";
}

function renderCategoryOptions(categories, selectedId) {
  return categories
    .map((category) => {
      const selected = category.id === selectedId ? " selected" : "";
      return `<option value="${escapeHtml(category.id)}"${selected}>${escapeHtml(category.name)}</option>`;
    })
    .join("");
}

function renderProjectForm({ draft, editing, error, formId = "project-form", categories = [] }) {
  const nameId = "project-name";
  const errorId = "project-name-error";
  const describedBy = error ? ` aria-describedby="${errorId}"` : "";
  const invalid = error ? ' aria-invalid="true"' : "";

  return `
    <section class="project-form-panel" aria-labelledby="project-form-title">
      <h2 id="project-form-title">${editing ? "Editar proyecto" : "Nuevo proyecto"}</h2>
      <form class="project-form" id="${formId}" novalidate>
        <div class="field field--wide">
          <label for="${nameId}">Nombre</label>
          <input id="${nameId}" name="name" type="text" required value="${escapeHtml(draft.name)}"${invalid}${describedBy} />
          ${
            error
              ? `<p class="form-error" id="${errorId}" role="alert"><i data-lucide="circle-alert"></i><span>${escapeHtml(error)}</span></p>`
              : ""
          }
        </div>
        <div class="field field--wide">
          <label for="project-description">Descripción</label>
          <textarea id="project-description" name="description" rows="3">${escapeHtml(draft.description)}</textarea>
        </div>
        <div class="field">
          <label for="project-category">Categoría</label>
          <select id="project-category" name="categoryId">
            <option value=""${!draft.categoryId ? " selected" : ""}>Sin categoría</option>
            ${renderCategoryOptions(categories, draft.categoryId)}
          </select>
        </div>
        ${renderColorPicker(draft.color ?? "")}
        <div class="project-form__actions">
          <button class="btn btn-primary" type="submit">${editing ? "Guardar cambios" : "Crear proyecto"}</button>
          <button class="btn btn-secondary" type="button" data-action="cancel-project-form">Cancelar</button>
        </div>
      </form>
    </section>
  `;
}

function renderProjectRow(project, stats, categories, index, today) {
  const progress = computeProgress(stats.tasks);
  const description = project.description
    ? `<p class="project-row__description">${escapeHtml(project.description)}</p>`
    : "";
  const colorStyle = project.color ? projectColorStyle(project.color) : "";
  const status = projectStatusLabel(stats.tasks, today);

  return `
    <article class="project-row">
      <button class="project-row__open" type="button" data-action="open-project" data-id="${escapeHtml(project.id)}" ${colorStyle}>
        <div class="project-row__main">
          <p class="project-row__index">P-${String(index + 1).padStart(2, "0")}</p>
          <h3 class="project-row__title">${colorDot(project)}<span>${escapeHtml(project.name)}</span></h3>
          ${description}
          <p class="project-row__status">${escapeHtml(status)}</p>
          <p class="project-row__description">${escapeHtml(categoryLabel(project, categories))}</p>
          <ul class="project-row__meta">
            <li>${stats.tasks.length} tarea${stats.tasks.length === 1 ? "" : "s"} vinculadas</li>
            <li>${renderProgress(progress)}</li>
          </ul>
        </div>
        <div class="project-row__gauge">${renderGauge(progress, project.color)}</div>
      </button>
    </article>
  `;
}

function renderLinkedTask(task, today) {
  const visible = displayStatus(task, today);
  const due = formatDisplayDate(task.dueDate);

  return `
    <li class="project-task-item">
      <div class="project-task-item__main">
        <p class="project-task-item__title">${escapeHtml(task.title)}</p>
        <p class="project-task-item__meta">${escapeHtml(statusLabel(visible))}${due ? ` · Vence ${escapeHtml(due)}` : ""}</p>
      </div>
      <button class="btn btn-secondary" type="button" data-action="unlink-task" data-id="${escapeHtml(task.id)}">Quitar del proyecto</button>
    </li>
  `;
}

function renderDetail(project, tasks, today, categories) {
  const summary = summarizeProjectTasks(tasks, today);
  const progress = computeProgress(tasks);

  return `
    <section class="project-detail" aria-labelledby="project-detail-title">
      <header class="project-detail__header">
        <button class="btn btn-secondary project-detail__back" type="button" data-action="close-detail">
          <i data-lucide="arrow-left"></i>
          <span>Volver</span>
        </button>
        <div class="project-detail__heading">
          <h2 id="project-detail-title">${colorDot(project)}<span>${escapeHtml(project.name)}</span></h2>
          ${project.description ? `<p class="project-detail__description">${escapeHtml(project.description)}</p>` : ""}
          <p class="project-row__status">${escapeHtml(projectStatusLabel(tasks, today))}</p>
          <p class="project-detail__description">${escapeHtml(categoryLabel(project, categories))}</p>
        </div>
        <div class="project-detail__actions">
          <button class="btn btn-secondary" type="button" data-action="edit-project" data-id="${escapeHtml(project.id)}">Editar</button>
          <button class="btn btn-danger" type="button" data-action="ask-delete-project" data-id="${escapeHtml(project.id)}">Eliminar</button>
        </div>
      </header>

      <div class="project-detail__stats">
        ${renderProgress(progress)}
        <ul class="project-stats-grid">
          <li><span>Total</span><strong>${summary.total}</strong></li>
          <li><span>Pendientes</span><strong>${summary.pending}</strong></li>
          <li><span>En curso</span><strong>${summary.in_progress}</strong></li>
          <li><span>Completadas</span><strong>${summary.completed}</strong></li>
          <li><span>Vencidas</span><strong>${summary.overdue}</strong></li>
        </ul>
        <a class="btn btn-secondary" href="#/tasks?projectId=${encodeURIComponent(project.id)}">Ver tareas en Tareas</a>
      </div>

      <section class="project-detail__tasks" aria-labelledby="project-tasks-title">
        <div class="project-detail__tasks-header">
          <h3 id="project-tasks-title">Tareas vinculadas</h3>
          <button class="btn btn-primary" type="button" data-action="open-associate">Asociar tarea existente</button>
        </div>
        ${
          tasks.length
            ? `<ul class="project-task-list">${tasks
                .sort(compareTasks)
                .map((task) => renderLinkedTask(task, today))
                .join("")}</ul>`
            : '<p class="empty-state">Este proyecto aún no tiene tareas.</p>'
        }
      </section>
    </section>
  `;
}

function renderAssociatePanel(candidates, project, projectsById, today) {
  if (!candidates.length) {
    return '<p class="empty-state">No hay tareas disponibles para asociar.</p>';
  }

  return `
    <ul class="associate-task-list">
      ${candidates
        .map((task) => {
          const other = task.projectId ? projectsById.get(task.projectId) : null;
          const moveLabel = other
            ? `Mover desde «${escapeHtml(other.name)}»`
            : "Asociar a este proyecto";
          const action = other ? "confirm-reassign" : "associate-task";

          return `
            <li class="associate-task-item">
              <div>
                <p class="associate-task-item__title">${escapeHtml(task.title)}</p>
                <p class="associate-task-item__meta">${escapeHtml(statusLabel(displayStatus(task, today)))}${
                  other ? ` · Proyecto actual: ${escapeHtml(other.name)}` : " · Sin proyecto"
                }</p>
              </div>
              <button class="btn btn-secondary" type="button" data-action="${action}" data-id="${escapeHtml(task.id)}" data-from="${escapeHtml(task.projectId ?? "")}">
                ${moveLabel}
              </button>
            </li>
          `;
        })
        .join("")}
    </ul>
  `;
}

function renderDeleteModal(project, linkedCount) {
  if (!project) {
    return "";
  }

  return `
    <div class="modal-overlay">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="delete-project-title">
        <h2 id="delete-project-title">¿Eliminar «${escapeHtml(project.name)}»?</h2>
        <p>Se eliminará el proyecto. Las ${linkedCount} tarea${linkedCount === 1 ? "" : "s"} vinculada${linkedCount === 1 ? "" : "s"} se conservarán y quedarán sin proyecto.</p>
        <div class="modal__actions">
          <button class="btn btn-secondary" type="button" data-action="cancel-delete-project">Cancelar</button>
          <button class="btn btn-danger" type="button" data-action="confirm-delete-project">Eliminar proyecto</button>
        </div>
      </div>
    </div>
  `;
}

function renderReassignModal(reassignModal) {
  if (!reassignModal?.task) {
    return "";
  }

  const { task, fromProject, toProject } = reassignModal;

  const fromLabel = fromProject ? `«${escapeHtml(fromProject.name)}»` : "sin proyecto";
  const toLabel = `«${escapeHtml(toProject.name)}»`;

  return `
    <div class="modal-overlay">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="reassign-title">
        <h2 id="reassign-title">¿Mover esta tarea?</h2>
        <p>«${escapeHtml(task.title)}» pasará de ${fromLabel} a ${toLabel}.</p>
        <div class="modal__actions">
          <button class="btn btn-secondary" type="button" data-action="cancel-reassign">Cancelar</button>
          <button class="btn btn-primary" type="button" data-action="confirm-reassign-task" data-id="${escapeHtml(task.id)}">Mover tarea</button>
        </div>
      </div>
    </div>
  `;
}

export function renderProjectsView({
  projects,
  tasksByProjectId,
  today,
  loading,
  loadError,
  persistError,
  mode,
  draft,
  formError,
  selectedProject,
  selectedTasks,
  deleteProject,
  deleteLinkedCount,
  associateOpen,
  associateCandidates,
  projectsById,
  reassignModal,
  categories = [],
}) {
  const listPanel =
    mode === "form"
      ? renderProjectForm({
          draft,
          editing: Boolean(draft.editingId),
          error: formError,
          categories,
        })
      : `
        <section class="projects-list-panel" aria-labelledby="projects-list-title">
          <ul class="projects-list">
            ${
              projects.length
                ? projects
                    .map((project, index) =>
                      renderProjectRow(
                        project,
                        {
                          tasks: tasksByProjectId.get(project.id) ?? [],
                        },
                        categories,
                        index,
                        today,
                      ),
                    )
                    .join("")
                : '<li><p class="empty-state">Aún no hay proyectos. Crea el primero.</p></li>'
            }
          </ul>
        </section>
      `;

  const detailPanel =
    selectedProject && mode === "detail"
      ? renderDetail(selectedProject, selectedTasks, today, categories)
      : "";

  const associatePanel =
    associateOpen && selectedProject
      ? `
        <section class="project-associate-panel" aria-labelledby="associate-title">
          <h3 id="associate-title">Asociar tarea a «${escapeHtml(selectedProject.name)}»</h3>
          ${renderAssociatePanel(associateCandidates, selectedProject, projectsById, today)}
          <button class="btn btn-secondary" type="button" data-action="close-associate">Cerrar</button>
        </section>
      `
      : "";

  const loadBlock = loading
    ? `<div class="projects-status" role="status">Cargando proyectos…${renderLoadingQuote()}</div>`
    : loadError
      ? `<div class="projects-status projects-status--error" role="alert"><p class="form-error"><i data-lucide="circle-alert"></i><span>${escapeHtml(loadError)}</span></p><button class="btn btn-secondary" type="button" data-action="retry-load">Reintentar</button></div>`
      : "";

  return `
    <div class="projects ${selectedProject && mode === "detail" ? "projects--detail-open" : ""}">
      <header class="projects-hero">
        <div>
          <p class="projects-hero__kicker">${pixelGlyph("coil")}Unidades de trabajo</p>
          <h2 class="projects-hero__title">Proyectos</h2>
          <p class="projects-hero__subtitle">Agrupa el trabajo y revisa el progreso de cada iniciativa.</p>
        </div>
        ${
          mode !== "form"
            ? '<button class="btn btn-primary" type="button" data-action="new-project">Nuevo proyecto</button>'
            : ""
        }
      </header>
      ${persistError ? `<p class="form-error" role="alert"><i data-lucide="circle-alert"></i><span>${escapeHtml(persistError)}</span></p>` : ""}
      ${loadBlock}
      <div class="projects-layout">
        <div class="projects-layout__list ${mode === "detail" ? "projects-layout__list--hidden-mobile" : ""}">
          ${!loading && !loadError ? listPanel : ""}
        </div>
        <div class="projects-layout__detail">
          ${!loading && !loadError ? detailPanel : ""}
          ${associatePanel}
        </div>
      </div>
      ${renderDeleteModal(deleteProject, deleteLinkedCount)}
      ${renderReassignModal(reassignModal)}
    </div>
  `;
}