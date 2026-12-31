import { pixelGlyph } from "../../components/pixel-graphics.js";
import { renderSelectedQuote } from "../../components/tesla-quote.js";
import { formatNoteTimestamp } from "./note.logic.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderNotesView({
  notes,
  selected,
  draft,
  editing,
  dirty,
  search,
  loading,
  error,
  persistError,
  formError,
  projects,
  tasks,
}) {
  const list = notes
    .map(
      (note) => `
        <li>
          <button type="button" class="notes-list__item ${selected?.id === note.id ? "is-active" : ""}" data-action="open-note" data-id="${escapeHtml(note.id)}">
            <span class="notes-list__title">${escapeHtml(note.title)}</span>
            <span class="notes-list__meta">Actualizada ${escapeHtml(formatNoteTimestamp(note.updatedAt))}</span>
          </button>
        </li>
      `,
    )
    .join("");

  return `
    <div class="notes ${editing ? "notes--editing" : ""}">
      <header class="notes-hero">
        <div>
          <p class="notes-hero__kicker">${pixelGlyph("flask")}Documentación técnica</p>
          <h2 class="notes-hero__title">Notas</h2>
          <p class="notes-hero__subtitle">Captura ideas y contexto. Markdown simple en texto plano.</p>
        </div>
        <button class="btn btn-primary" type="button" data-action="new-note">Nueva nota</button>
      </header>

      ${renderSelectedQuote("editorial", { topic: "notes", shortOnly: true })}

      ${persistError ? `<p class="form-error" role="alert">${escapeHtml(persistError)}</p>` : ""}
      ${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}

      <div class="notes-layout">
        <aside class="notes-layout__list" aria-label="Listado de notas">
          <label class="notes-search">
            <span class="visually-hidden">Buscar notas</span>
            <input type="search" name="notes-search" placeholder="Buscar por título o contenido" value="${escapeHtml(search)}" data-action="search-notes" />
          </label>
          ${loading ? `<div class="notes-status" role="status">Cargando notas…${renderSelectedQuote("loading", { shortOnly: true })}</div>` : ""}
          ${
            !loading && !notes.length
              ? '<p class="empty-state">No hay notas. Crea una nueva.</p>'
              : `<ul class="notes-list">${list}</ul>`
          }
        </aside>
        <section class="notes-editor" aria-labelledby="notes-editor-title">
          <h3 id="notes-editor-title" class="visually-hidden">Editor de nota</h3>
          ${
            editing
              ? `
                <form id="note-form" class="notes-form" novalidate>
                  ${dirty ? '<p class="notes-status" role="status">Cambios sin guardar</p>' : ""}
                  <div class="field">
                    <label for="note-title">Título</label>
                    <input id="note-title" name="title" type="text" required value="${escapeHtml(draft.title)}" />
                  </div>
                  <div class="field field--wide">
                    <label for="note-content">Contenido</label>
                    <textarea id="note-content" name="content" rows="12">${escapeHtml(draft.content)}</textarea>
                  </div>
                  <div class="field-row">
                    <div class="field">
                      <label for="note-project">Proyecto (opcional)</label>
                      <select id="note-project" name="projectId">
                        <option value="">Sin proyecto</option>
                        ${projects.map((p) => `<option value="${escapeHtml(p.id)}"${draft.projectId === p.id ? " selected" : ""}>${escapeHtml(p.name)}</option>`).join("")}
                      </select>
                    </div>
                    <div class="field">
                      <label for="note-task">Tarea (opcional)</label>
                      <select id="note-task" name="taskId">
                        <option value="">Sin tarea</option>
                        ${tasks.map((t) => `<option value="${escapeHtml(t.id)}"${draft.taskId === t.id ? " selected" : ""}>${escapeHtml(t.title)}</option>`).join("")}
                      </select>
                    </div>
                  </div>
                  ${formError ? `<p class="form-error" role="alert">${escapeHtml(formError)}</p>` : ""}
                  <div class="notes-form__actions">
                    <button class="btn btn-primary" type="submit">Guardar</button>
                    <button class="btn btn-secondary" type="button" data-action="cancel-note">Cancelar</button>
                    ${selected ? '<button class="btn btn-danger" type="button" data-action="delete-note">Eliminar</button>' : ""}
                  </div>
                </form>
              `
              : '<p class="empty-state">Selecciona una nota o crea una nueva.</p>'
          }
        </section>
      </div>
    </div>
  `;
}