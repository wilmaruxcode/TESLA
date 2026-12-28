# Requisitos

## 1. Dashboard (Visión general)

- **RF1:** Al abrir TESLA, el usuario ve un panel con resumen de métricas: total de proyectos, tareas pendientes, tareas completadas, próximos eventos.
  - **Criterio:** Se muestran al menos 4 métricas clave basadas en datos reales. Ejemplo: “Proyectos activos: 3”, “Tareas pendientes: 12”. Si no hay datos, se muestran mensajes de “Sin datos”.
- **RF2:** Panel con lista breve de “Tareas próximas” (por ejemplo, 5 tareas con vencimiento cercano).
  - **Criterio:** Si hay tareas, se listan ordenadas por fecha de vencimiento. Si no, muestra “No hay tareas próximas”.
- **RF3:** Panel de Actividad semanal: gráfico o indicadores de tareas completadas/creadas en la última semana.
  - **Criterio:** Si hay datos históricos, se calculan valores. Si no hay actividad, se indica con texto informativo.
- **Empty state:** Si no hay proyectos ni tareas, se muestra mensaje motivando a crearlos.

## 2. Módulo de Tareas

- **RF4:** Crear tarea nueva con campos: título (obligatorio), descripción (opcional), prioridad (baja/normal/alta), fecha de vencimiento (opcional), estado (“Pendiente” por defecto), proyecto asociado (opcional), categoría global (opcional, como máximo una).
  - **Criterio:** Si el título está vacío, se muestra validación. Al guardar, la tarea aparece en la lista de pendientes.
- **RF5:** Editar tarea existente (todos los campos editables).
  - **Criterio:** Los cambios se guardan en la base de datos y actualizan la vista. Los campos modificados deben validarse.
- **RF6:** Eliminar tarea (con confirmación modal “¿Eliminar esta tarea?”).
  - **Criterio:** Tras confirmación, la tarea desaparece y se actualizan estadísticas.
- **RF7:** Cambiar estado de tarea (p.ej., marcar como completada).
  - **Criterio:** Al cambiar estado, la tarea se mueve a sección apropiada (pendiente → completada).
- **RF8:** Filtrar tareas por estado, prioridad, proyecto o categoría global.
  - **Criterio:** Seleccionar filtro actualiza la lista instantáneamente.
- **RF9 (Accesibilidad):** Todos los formularios deben ser navegables con teclado y etiquetas claras (WCAG).
- **Empty state:** Si no hay tareas, mostrar mensaje “No hay tareas. Crea una”.
- Las tareas se clasifican con el catálogo global de categorías. Cada tarea admite cero o una categoría.
- La categoría de una tarea es independiente de la categoría de su proyecto. La tarea no hereda esa categoría. Cambiar la categoría de la tarea no modifica la del proyecto.

## 3. Módulo de Proyectos

- **RF10:** Crear proyecto nuevo con al menos nombre (obligatorio), descripción (opcional) y categoría global (opcional, como máximo una).
  - **Criterio:** Nombre único. Nuevo proyecto aparece en la lista de proyectos.
  - Un proyecto se clasifica con el mismo catálogo global de categorías. Admite cero o una categoría.
  - Cambiar la categoría del proyecto no modifica las categorías de sus tareas.
- **RF11:** Editar proyecto (nombre, descripción, color opcional, categoría global opcional).
  - El color opcional del proyecto es un acento decorativo. Debe elegirse entre los valores permitidos en `docs/04-DESIGN-SYSTEM.md` y el nombre del proyecto debe mostrarse siempre en texto. No puede reintroducir el naranja `#F59E0B` como color de marca.
- **RF12:** Eliminar proyecto (con confirmación). Las tareas vinculadas se conservan y quedan sin proyecto (`projectId = null`); no se eliminan tareas.
  - **Criterio:** Si el proyecto tiene tareas asociadas, preguntar al usuario si desea eliminar también esas tareas o cancelar.
- **RF13:** Al seleccionar un proyecto, ver tareas filtradas solo de ese proyecto.
  - **Criterio:** La lista de tareas muestra solo las vinculadas al proyecto seleccionado. Se puede volver a “Todos los proyectos” para lista completa.
- **Empty state:** Si no hay proyectos, mostrar “No hay proyectos. Crea uno nuevo.”
- Los proyectos usan las mismas categorías globales que las tareas. No existe un catálogo de categorías distinto por proyecto.

## 4. Módulo Calendario

- **RF14:** Ver calendario mensual (y alternar a vista semanal) con fechas habilitadas.
  - **Criterio:** Paginación por mes (adelantar/retroceder).
- **RF15:** Marcar eventos en fechas: por defecto se marcarán fechas con tareas vencidas o eventos propios.
  - Las marcas visuales deben ir acompañadas de texto o de un nombre accesible. El color solo no comunica el tipo de evento.
- **RF16:** Crear evento (fecha, título, descripción).
  - **Criterio:** Evento se guarda en base de datos y se ve reflejado en calendario (día marcado).
- **RF17:** Vincular tareas al calendario: asignar/arrastrar tarea a una fecha del calendario.
  - **Criterio:** La tarea actualiza su fecha de vencimiento al asignarla al calendario.
- **Empty state:** Si no hay eventos/tareas con fecha, calendario muestra “Sin eventos programados.”

## 5. Módulo Estadísticas

- **RF18:** Mostrar gráficos basados en datos reales:
  - Por ejemplo, gráfico de pastel con tareas por estado (pendientes/completadas/vencidas) y gráfico de barras con tareas por proyecto.
  - **Criterio:** Los datos se calculan de la base actual. Al modificar tareas/proyectos, los gráficos se actualizan.
- **RF19:** Filtrar período (última semana, mes, etc.) para estadísticas.
  - **Criterio:** Seleccionar diferente período recalcula los gráficos dinámicamente.
- **Accesibilidad:** Cada gráfico debe tener texto alternativo o descripción (p. ej. `aria-label`) para lectores de pantalla. Las series se distinguen también con etiquetas, patrones o texto, no solo con color.
- **Empty state:** Si no hay datos suficientes, mostrar “Sin datos para graficar”.

## 6. Módulo Notas

- **RF20:** Crear nota con título y contenido (texto enriquecido o markdown).
  - **Criterio:** Nota guardada en DB; aparece en lista de notas.
- **RF21:** Editar nota y eliminar nota (con confirmación).
- **RF22:** Buscar notas por texto (en título o contenido).
  - **Criterio:** La búsqueda filtra notas en tiempo real.
- **Empty state:** Si no hay notas, mostrar “No hay notas. Crea una nueva.”
- En V1 las notas son independientes. No se vinculan a proyectos ni a tareas.

## 7. Módulo Configuración

- **RF23:** Elegir tema (oscuro/claro) – por defecto oscuro.
  - **Criterio:** El cambio se aplica de inmediato. El tema oscuro usa la paleta oficial de `docs/04-DESIGN-SYSTEM.md`. La paleta del tema claro todavía no está definida y requiere aprobación antes de implementarse.
- **RF24:** Exportar base de datos a archivo JSON (copia de seguridad).
  - **Criterio:** Archivo descargado contiene todas las entidades (tareas, proyectos, notas, eventos, categorías globales, settings).
- **RF25:** Importar base de datos desde JSON (restaurar copia).
  - **Criterio:** Al seleccionar archivo válido, las entidades existentes se reemplazan por las del JSON. Manejar errores de formato inválido.
- **RF26:** Otros ajustes: idioma de la interfaz (inicialmente solo español); confirmación de acciones.
- **RF30:** Gestionar en Configuración el catálogo global de categorías: crear, renombrar y eliminar.
  - **Criterio:** El nombre es obligatorio y único. Una categoría creada en Configuración queda disponible al crear o editar tareas y proyectos.
  - Al eliminar una categoría se aplica RF29.

## 8. Categorías globales

- **RF27:** El catálogo de categorías es global y único para toda la aplicación.
  - **Criterio:** Tareas y proyectos eligen categorías de esa misma lista. No hay categorías locales por proyecto.
- **RF28:** Asignar cero o una categoría global a una tarea o a un proyecto.
  - **Criterio:** La asignación es opcional. El nombre de la categoría se muestra en texto.
  - **Criterio de independencia:** Una tarea puede tener una categoría diferente a la de su proyecto. Las tareas no heredan automáticamente la categoría del proyecto. Cambiar la categoría de un proyecto no modifica las categorías de sus tareas. Cambiar la categoría de una tarea no modifica la categoría del proyecto. Ambas entidades usan el mismo catálogo global.
- **RF29:** Eliminar una categoría con confirmación.
  - **Criterio:** Antes de eliminar, se muestra una confirmación y se informa cuántas tareas y proyectos están asociados. Tras confirmar, todos los elementos afectados se desvinculan con `categoryId = null`. Las tareas y los proyectos se conservan íntegramente. No se elimina información histórica ni otros datos relacionados. No hay borrado en cascada.
- **Empty state:** Si no hay categorías, mostrar “No hay categorías. Crea una.”

## Accesibilidad general

Todos los módulos deben cumplir WCAG 2.2 nivel AA como mínimo:

- Contraste de texto normal ≥ 4.5:1.
- Contraste de texto grande ≥ 3:1.
- Contraste de componentes gráficos e indicadores visuales ≥ 3:1 respecto a colores adyacentes relevantes.
- Los estados no se comunican exclusivamente mediante color.
- Etiquetas ARIA en elementos dinámicos y navegación por teclado completa.
- Las modales y notificaciones deben ser accesibles.
- Botones primarios: fondo `#38BDF8`, texto e iconos `#15191D`.
- Elementos con fondo amarillo `#FACC15`: texto `#15191D`.
- No usar texto blanco sobre fondos azules o amarillos sin verificar el contraste. En la paleta oficial, el texto claro sobre `#38BDF8` o `#FACC15` no cumple AA.
