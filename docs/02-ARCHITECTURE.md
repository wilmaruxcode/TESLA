# Arquitectura

## Visión general

TESLA será una aplicación web SPA (Single Page App) modular, usando ES Modules y bundling con Vite para desarrollo rápido. No se emplearán frameworks frontend (como React/Vue) para mantener el control. La estructura lógica es:

- **Core:** Contiene el router y estado global. Maneja la navegación (p.ej., usando `history.pushState` o `hashchange` para mostrar módulos) y un almacén (store) global con el estado de la app.
- **Módulos principales:** Cada módulo (Dashboard, Tareas, Proyectos, Calendario, Estadísticas, Notas, Configuración) es independiente, con sus propias vistas y lógica. Se comunican entre sí solo mediante eventos o actualizando el store.
- **Base de datos (repositorios):** Capa para operaciones CRUD con IndexedDB. `src/db/database.js` abre la base `tesla` y `src/db/task.repository.js` encapsula el acceso a las tareas. IndexedDB es una API de bajo nivel para almacenamiento de datos estructurados de gran tamaño; sus operaciones son asíncronas (no bloquean la UI). El Hito 4 persiste solo tareas. El store de Tareas (`task.store.js`) mantiene una caché de lectura coordinada con `loadGeneration` y `mutationGeneration` para que lecturas antiguas no sobrescriban mutaciones ya confirmadas en IndexedDB.
- **Categorías globales:** No forman un módulo de navegación propio. El catálogo se gestiona desde Configuración. Tareas y Proyectos solo leen ese catálogo para asignar cero o una categoría. La categoría de una tarea no se deriva de la de su proyecto: cada módulo escribe su propio `categoryId`.
- **Eliminación de categorías:** Configuración confirma el borrado, informa cuántas tareas y proyectos están asociados y, tras la confirmación, pide a los repositorios de tareas y proyectos que pongan `categoryId = null` en los elementos afectados. No se eliminan tareas, proyectos ni otros datos relacionados.
- **Componentes reutilizables:** Botones, modales, notificaciones, tarjetas, inputs, etc., para homogeneizar la UI.
- **Estilos:** CSS global con variables semánticas (paleta, tipografías, espaciado) definidas en `docs/04-DESIGN-SYSTEM.md`, y CSS por componente para estilos específicos.

Cada módulo no debe alterar el DOM de otros, respetando separación de responsabilidades (similar a MVC ligero). Por ejemplo, el módulo de Tareas usa el repositorio de Tareas y emite eventos que pueden actualizar el Dashboard o Estadísticas.

La identidad visual no cambia esta arquitectura. Los módulos consumen los mismos tokens CSS y la misma familia de iconos.

## Flujo de datos

1. El usuario interactúa con la UI (clics, formularios).
2. El módulo correspondiente procesa la acción y actualiza el store global (por ejemplo, agregar tarea).
3. El store invoca al Repositorio para leer/escribir en IndexedDB. Dado que las operaciones son asíncronas, se usan promesas o async/await.
4. Al completar la operación de BD, el store actualiza su estado.
5. Se vuelven a renderizar las vistas necesarias: el módulo actual y cualquier otra sección dependiente (Dashboard, estadísticas, etc.).

Este flujo (estilo Flux) asegura que la interfaz siempre refleje datos reales. No habrá botones decorativos: cada acción del usuario modifica el estado verdadero.

## Enrutamiento y navegación

- Se implementará un enrutador simple (p.ej., usando History API de HTML5 o escuchando cambios en `window.location.hash`).
- La URL reflejará el módulo activo (`/#/tasks`, `/#/projects`, etc.) sin recargar la página completa.
- La barra lateral fija (desktop) o menú hamburguesa (móvil) permite cambiar de módulo.
- No se prevén rutas muy profundas (ni parámetros dinámicos) en esta fase.

## Manejo de errores

- Las promesas de IndexedDB deben capturar errores (p.ej., si se supera cuota) y mostrar notificaciones de fallo claras.
- Validación en frontend: antes de guardar, verificar que campos obligatorios (p.ej., título) no estén vacíos.
- Mensajes de error: contenedores modales o toasts que indiquen qué falló y cómo corregir (por ejemplo, “Debe ingresar un título para la tarea”).
- Los errores críticos usan el token de peligro y un texto explícito. Las alertas no críticas pueden usar el amarillo rayo, siempre con texto.

## Dependencias mínimas

- **Vite:** Servidor de desarrollo y compilación.
- **Chart.js:** Para gráficas en el módulo de Estadísticas.
- **Lucide:** Familia oficial de iconos, estilo Outline. No se mezclan Heroicons, Ionicons, Font Awesome ni Material Icons.
- Ningún framework CSS/JS adicional.
