# Roadmap de implementación

| Hito | Tareas principales | Entregable (avance) | Dependencias |
| --- | --- | --- | --- |
| 1 | Inicialización del proyecto: configurar Vite, estructura de carpetas (`src/`, `public/`, `docs/`), HTML base, CSS global con los tokens de `docs/04-DESIGN-SYSTEM.md`, navbar lateral básica. | Wireframe funcional: HTML/CSS básico con sidebar sin lógica, usando la identidad grafito + azul eléctrico + amarillo rayo. | Ninguna |
| 2 | Dashboard: Implementar panel general con tarjetas estáticas (dummy) de métricas principales. Diseño del layout del dashboard. | Dashboard muestra contadores de ejemplo. | Hito 1 |
| 3 | Módulo Tareas (UI): Crear formulario y lista de tareas estática (sin persistencia). Interfaz para crear/editar tareas (datos en memoria). | UI de Tareas operativa, pero sin guardar realmente. | Hito 1 |
| 4 | Persistencia Tareas: Integrar IndexedDB para guardar tareas. Terminar CRUD completo de tareas (creadas, leídas, actualizadas, eliminadas de la DB). | Tareas reales guardadas; sobreviven recargas. | Hito 3 |
| 5 | Módulo Proyectos: Crear gestión de proyectos con CRUD. Vincular tareas a proyectos (filtrar lista por proyecto). | Proyectos funcionantes; tareas se pueden asignar. | Hito 4 |
| 6 | Calendario: Implementar vista de calendario (p. ej. librería ligera o propio). Mostrar tareas con vencimiento como eventos. | Calendario básico con eventos de ejemplo. | Hito 4, Hito 5 |
| 7 | Módulo Notas: CRUD de notas simples, listado y búsqueda (sin vincular por ahora). | Notas funcionales guardadas en la DB. | Hito 4 |
| 8 | Estadísticas: Integrar Chart.js para gráficos reales. Consumir datos de tareas/proyectos para generar un par de gráficos (estado, progreso). | Gráficos dinámicos que reflejan datos actuales. | Hito 4, Hito 5 |
| 9 | Configuración: Implementar exportar/importar JSON, ajustes de UI (tema, idioma) y gestión del catálogo global de categorías, incluida la eliminación con desvinculación (`categoryId = null`). Guardar preferencias en la DB. El tema claro usa la paleta documentada en `docs/DESIGN-SYSTEM.md`. | Backup/Restore operativo. Preferencias guardadas. Catálogo de categorías gestionable, sin pérdida de tareas ni proyectos al borrar una categoría. | Hito 4, Hito 5 |
| 10 | Pruebas finales y pulido: Realizar pruebas unitarias/integ. completas, corregir bugs, ajustar accesibilidad WCAG 2.2 AA y responsive. | Producto terminado listo para release. | Todos anteriores |

Cada hito se entrega con revisión de los criterios de aceptación correspondientes. Se debe confirmar con el usuario antes de cerrar cada hito (por ejemplo, demostrar el dashboard funcional, la gestión de tareas, etc.). Se trabajará en ramas o commits pequeños siguiendo este roadmap.

Las categorías son globales. Cada tarea o proyecto admite cero o una, con `categoryId` opcional y anulable. Las categorías de tareas y proyectos son independientes: no hay herencia automática. El catálogo se gestiona en Configuración (Hito 9). La asignación en Tareas y Proyectos se incorpora al planificar esos hitos. Al eliminar una categoría en uso, se confirma, se informa el número de tareas y proyectos asociados, y esos elementos se conservan con `categoryId = null`.
