# Estado del Hito 3

Estado: implementado en código local. El alcance funcional ha sido aprobado. **Pendiente de revisión y cierre oficial.** No está cerrado.

## Alcance cubierto

El Hito 3 entrega la UI de Tareas con datos en memoria, sin persistencia.

Funcionalidades implementadas:

- Crear, editar y eliminar tareas en memoria.
- Validación de título obligatorio.
- Cambio de estado y prioridad.
- Fechas de vencimiento, con estado visible «Vencida» cuando corresponde.
- Filtros por estado, prioridad, proyecto y categoría.
- Listas agrupadas por estado visible.
- Modal de confirmación «¿Eliminar esta tarea?».
- Estado vacío «No hay tareas. Crea una».
- Pruebas unitarias de la lógica de tareas.

Correcciones de accesibilidad de este cierre:

- «Saltar al contenido» mueve el foco a `#contenido` y conserva la ruta activa.
- Al cancelar o cerrar el modal con Escape, el foco vuelve al botón Eliminar que lo abrió.
- Al confirmar la eliminación, el foco pasa al siguiente botón Eliminar o al campo Título si no quedan tareas.
- Mientras el modal está abierto, el fondo queda inerte.

## Limitaciones conocidas

- No hay IndexedDB ni LocalStorage. Las tareas continúan funcionando en memoria. Al recargar la página, la lista de tareas se vacía.
- El Dashboard sigue usando datos de demostración y no lee las tareas del Hito 3.
- Proyecto y categoría aparecen en el formulario, pero todavía no hay catálogos funcionales.
- El Hito 4, persistencia de tareas, no ha comenzado.

## Pruebas

Las pruebas unitarias existentes están en `tests/task-logic.test.js`.

La auditoría técnica se realizó satisfactoriamente:

- Las cinco pruebas unitarias pasaron.
- La compilación Vite fue correcta.
- Las verificaciones manuales de CRUD, filtros, navegación y accesibilidad fueron satisfactorias.

No hay un nuevo push. El cierre oficial del Hito 3 requiere la revisión del usuario. El Hito 4 no debe comenzar antes de esa autorización.
