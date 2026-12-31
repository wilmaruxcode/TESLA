import { pixelGlyph } from "../../components/pixel-graphics.js";
import { renderLoadingQuote } from "../../components/tesla-quote.js";
import { t } from "../../core/i18n.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderSettingsView({
  preferences,
  categories,
  dbInfo,
  loading,
  error,
  persistError,
  categoryName,
  categoryError,
  importMode,
}) {
  return `
    <div class="settings">
      <header class="settings-hero">
        <div>
          <p class="settings-hero__kicker">${pixelGlyph("circuit")}Consola de sistema</p>
          <h2 class="settings-hero__title">${escapeHtml(t("settings.title"))}</h2>
          <p class="settings-hero__subtitle">Preferencias, categorías globales y respaldos.</p>
        </div>
      </header>

      ${persistError ? `<p class="form-error" role="alert">${escapeHtml(persistError)}</p>` : ""}
      ${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}
      ${loading ? `<div class="settings-status" role="status">Cargando configuración…${renderLoadingQuote()}</div>` : ""}

      <div class="settings-grid">
        <section class="settings-panel" aria-labelledby="prefs-title">
          <h3 id="prefs-title">Preferencias</h3>
          <form id="preferences-form" class="settings-form">
            <div class="field">
              <label for="pref-theme">${escapeHtml(t("settings.theme"))}</label>
              <select id="pref-theme" name="theme">
                <option value="dark"${preferences.theme === "dark" ? " selected" : ""}>${escapeHtml(t("theme.dark"))}</option>
                <option value="light"${preferences.theme === "light" ? " selected" : ""}>${escapeHtml(t("theme.light"))}</option>
              </select>
            </div>
            <div class="field">
              <label for="pref-locale">${escapeHtml(t("settings.locale"))}</label>
              <select id="pref-locale" name="locale">
                <option value="es"${preferences.locale === "es" ? " selected" : ""}>${escapeHtml(t("locale.es"))}</option>
                <option value="en"${preferences.locale === "en" ? " selected" : ""}>${escapeHtml(t("locale.en"))}</option>
              </select>
            </div>
            <button class="btn btn-primary" type="submit">Guardar preferencias</button>
          </form>
        </section>

        <section class="settings-panel" aria-labelledby="categories-title">
          <h3 id="categories-title">Categorías globales</h3>
          <form id="category-form" class="settings-form" novalidate>
            <div class="field">
              <label for="category-name">Nombre</label>
              <input id="category-name" name="name" type="text" value="${escapeHtml(categoryName)}" required />
            </div>
            ${categoryError ? `<p class="form-error" role="alert">${escapeHtml(categoryError)}</p>` : ""}
            <button class="btn btn-primary" type="submit">Crear categoría</button>
          </form>
          <ul class="settings-list">
            ${
              categories.length
                ? categories
                    .map(
                      (category) => `
                        <li class="settings-list__item">
                          <span>${escapeHtml(category.name)}</span>
                          <button class="btn btn-danger" type="button" data-action="delete-category" data-id="${escapeHtml(category.id)}">Eliminar</button>
                        </li>
                      `,
                    )
                    .join("")
                : '<li><p class="empty-state">No hay categorías. Crea una.</p></li>'
            }
          </ul>
        </section>

        <section class="settings-panel" aria-labelledby="backup-title">
          <h3 id="backup-title">Respaldo JSON</h3>
          <div class="settings-form">
            <button class="btn btn-secondary" type="button" data-action="export-backup">Exportar</button>
            <label class="field">
              <span>Importar</span>
              <select id="import-mode">
                <option value="merge"${importMode === "merge" ? " selected" : ""}>Combinar</option>
                <option value="replace"${importMode === "replace" ? " selected" : ""}>Reemplazar todo</option>
              </select>
            </label>
            <label class="field">
              <span>Archivo JSON</span>
              <input type="file" id="import-file" accept="application/json,.json" />
            </label>
          </div>
        </section>

        <section class="settings-panel" aria-labelledby="db-title">
          <h3 id="db-title">Base de datos</h3>
          <dl class="settings-db">
            <div class="settings-db__row"><dt>Versión</dt><dd>${escapeHtml(String(dbInfo.version))}</dd></div>
            <div class="settings-db__row"><dt>Tareas</dt><dd>${dbInfo.counts.tasks}</dd></div>
            <div class="settings-db__row"><dt>Proyectos</dt><dd>${dbInfo.counts.projects}</dd></div>
            <div class="settings-db__row"><dt>Eventos</dt><dd>${dbInfo.counts.events}</dd></div>
            <div class="settings-db__row"><dt>Notas</dt><dd>${dbInfo.counts.notes}</dd></div>
            <div class="settings-db__row"><dt>Categorías</dt><dd>${dbInfo.counts.categories}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  `;
}