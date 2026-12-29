# Modelo de datos

TESLA almacenará las siguientes entidades en IndexedDB (claves y relaciones):

- **Tarea (tasks):** `{ id, title, description, priority, status, dueDate, projectId, categoryId, createdAt }`.
  - `id` (string único), `title` (string, no vacío), `priority` (`low` / `normal` / `high`), `status` (`pending` / `in_progress` / `completed` / `overdue`), `dueDate` (ISO date string, opcional), `projectId` (ID del proyecto o null), `categoryId` (ID de una categoría global o null), `createdAt` (ISO datetime).
  - `Task.categoryId` es opcional y admite `null`. Una tarea admite cero o una categoría global.
  - La categoría de la tarea es independiente de la categoría de su proyecto. No se hereda ni se sincroniza.
- **Proyecto (projects):** `{ id, name, description, color, categoryId, createdAt }`.
  - `id`, `name` (string, único), `description`, `color` (acento opcional para destacar el proyecto), `categoryId` (ID de una categoría global o null) y `createdAt`.
  - Si `color` se informa, debe ser un valor de la paleta oficial o un token semántico documentado. El nombre del proyecto siempre se muestra en texto. El color no sustituye al nombre ni comunica el estado por sí solo.
  - `Project.categoryId` es opcional y admite `null`. Un proyecto admite cero o una categoría del mismo catálogo global que las tareas. No tiene una lista de categorías propia.
  - Cambiar `Project.categoryId` no modifica el `categoryId` de sus tareas.
- **Evento (events):** `{ id, title, date, note }` para calendario.
  - `id`, `title`, `date` (ISO), `note` (opcional). Esto permite añadir citas/recordatorios aparte de las tareas.
- **Nota (notes):** `{ id, title, content, projectId, taskId, createdAt, updatedAt }`.
  - `projectId` y `taskId` son opcionales (`null`) y no pueden informarse a la vez. Las referencias se validan contra proyectos/tareas existentes al guardar.
- **Preferencia (settings):** Configuraciones (objeto clave-valor). Ejemplo: `theme: "dark"`, `locale: "es"`.
- **Categoría global (categories):** `{ id, name }`.
  - Catálogo único de la aplicación. `id` (string único), `name` (string, no vacío y único).
  - Las tareas y los proyectos referencian este catálogo mediante `categoryId`. Una categoría no pertenece a un proyecto concreto.
  - El catálogo se gestiona en Configuración.

## Ejemplo de tarea (JSON)

```json
{
  "id": "task-001",
  "title": "Preparar informe",
  "description": "Revisar datos del proyecto TSLA",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-12-20",
  "projectId": "project-001",
  "categoryId": "category-001",
  "createdAt": "2026-12-18T10:30:00Z"
}
```

## Relaciones y restricciones

- Una tarea puede pertenecer a un solo proyecto (`projectId`).
- Un proyecto tiene 0 o más tareas (unidireccional: las tareas referencian al proyecto).
- Si se elimina un proyecto (Hito 5), se pide confirmación, se informa cuántas tareas están vinculadas, se elimina el proyecto y todas las tareas asociadas quedan con `projectId = null`. Las tareas nunca se borran como consecuencia de eliminar un proyecto.
- Las notas son independientes en V1.
- Las categorías son globales. Tareas y proyectos comparten el mismo catálogo `categories`.
- Una tarea o un proyecto referencia cero o una categoría (`categoryId`). `null` significa sin categoría.
- `Task.categoryId` y `Project.categoryId` son independientes. Una tarea puede tener una categoría distinta a la de su proyecto. Las tareas no heredan la categoría del proyecto. Cambiar una no modifica la otra.
- Si se elimina una categoría, primero se pide confirmación y se informa cuántas tareas y proyectos están asociados. Tras confirmar, todos los elementos afectados quedan con `categoryId = null`. Las tareas y los proyectos se conservan íntegramente. No se elimina información histórica ni otros datos relacionados. No hay borrado en cascada.

## Índices en IndexedDB

Para consultas eficientes se crearán índices:

- Por ID: clave primaria implícita para cada tienda (tasks, projects, notes, events, categories).
- Tareas por proyecto: índice `projectId` en la tienda de tareas para listar tareas de un proyecto.
- Tareas por fecha: índice `dueDate` en tareas y eventos para mostrar en el calendario.
- Tareas por estado: índice `status` en tareas, facilita filtros rápidos de pendientes/completadas.
- Tareas por categoría: índice `categoryId` en la tienda de tareas.
- Proyectos por categoría: índice `categoryId` en la tienda de proyectos.

## Fechas y zonas horarias

- Se almacenan fechas en formato ISO (`YYYY-MM-DD` o `YYYY-MM-DDTHH:MM:SSZ`) para evitar ambigüedades.
- Al mostrar, se formatean como `DD/MM/YYYY` y hora en 24 h, según la zona local.
- Ejemplo: guardar `"2026-12-20T15:00:00Z"`, mostrar como `"20/12/2026 15:00"` cuando la zona local coincida con esa hora.
