# Hito 5 — Proyectos: cierre

**Fecha de cierre:** 27/12/2026  
**Estado:** **CERRADO** (publicado en `66d122c`; verificado de nuevo en cierre multi-hito 29/12/2026)

## Resumen

- Módulo Proyectos con CRUD, lista compacta y detalle maestro-detalle en `#/projects`.
- IndexedDB `tesla` versión **2** con almacén `projects` y relación tarea↔proyecto transaccional.
- Integración en Tareas: selector, filtros por proyecto, navegación `#/tasks?projectId=…`.
- Corrección de defecto: **la descripción del proyecto ahora persiste al crear y al editar** (sincronización del borrador del formulario con el estado de la vista antes de cada render y en eventos `input`/`change`).
- Selector de color: radios visualmente ocultos pero focables; foco visible en chip (`:focus-visible`).

## Verificación automatizada (27/12/2026, cierre)

| Control | Resultado |
|--------|-----------|
| `node --test` | **57** pass, **1** skip (IndexedDB nativo en Node), **0** fail |
| `vite build` | OK |
| `git diff --check` | Sin conflictos de espacios en blanco |

Pruebas nuevas relevantes: `tests/project-description.test.js` (persistencia de descripción en repositorio, store e integración de flujo de edición).

## Verificación en navegador (orígenes aislados)

| Origen | Uso | Resultado |
|--------|-----|-----------|
| `http://127.0.0.1:4176/` | CRUD proyectos, **edición de descripción** | Crear «Hito5-QA» con descripción, editar a «Descripción editada tras fix», comprobado en UI e IndexedDB (`projects.description`) tras recarga |
| `http://127.0.0.1:4177/` | Migración v1→v2 | Seed sintético v1 con una tarea; tras cargar la app: versión **2**, almacenes `tasks` y `projects`, tarea conservada íntegra |

No se ejecutaron pruebas destructivas sobre el origen de desarrollo habitual (`4173`) ni sobre datos personales del usuario.

## Coherencia de cachés

- `src/core/coherence.js` → `refreshTasksAndProjects()` recarga ambos stores tras mutaciones cruzadas.
- Generaciones `loadGeneration` / `mutationGeneration` en `task.store` y `project.store`.

## Limitaciones conocidas (no bloqueantes)

- `categoryId` de proyecto permanece `null` (catálogo en Hito 9).
- Sin suite E2E en CI; regresión manual recomendada tras cambios de persistencia.
- `tests/idb-native.browser.js` sigue siendo destructivo; no usar sobre la base `tesla` del usuario.
- Auditoría con lector de pantalla no ejecutada en este cierre; se validaron etiquetas, foco en modales y selector de color vía inspección y pruebas parciales.

## Commit de publicación

- Mensaje: `feat: completar módulo de proyectos del hito 5`
- Rama: `main` → `origin/main`