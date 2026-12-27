# Estado del Hito 4

Estado: **cerrado**.

Fecha de cierre: 27/12/2026.

## Objetivo

Sustituir el almacenamiento en memoria del módulo Tareas por persistencia real en IndexedDB, con CRUD completo, estados de interfaz claros y coherencia entre base de datos, caché del store y UI.

## Arquitectura final

Flujo: **vista y módulo de Tareas** → `src/modules/tasks/task.store.js` → `src/db/task.repository.js` → `src/db/database.js` → **IndexedDB nativo**.

- Base `tesla`, versión `1`.
- Almacén `tasks`, clave primaria `id`.
- Índices no únicos: `projectId`, `dueDate`, `status`, `categoryId`.
- Repositorio: `getAll`, `getById`, `create`, `update`, `deleteTask`.
- La caché en `task.store.js` es un espejo de lectura actualizado solo tras escrituras confirmadas en IndexedDB. No hay fallback silencioso a memoria ni LocalStorage.

## Alcance cubierto

- CRUD de tareas persistido en IndexedDB.
- Carga inicial asíncrona con estado «Cargando tareas…».
- Estado vacío «No hay tareas. Crea una».
- Errores de lectura o escritura visibles, con botón «Reintentar carga» cuando corresponde.
- `dueDate` almacenado como `YYYY-MM-DD`.
- Estados persistidos: `pending`, `in_progress`, `completed`. `overdue` se deriva en la vista.
- `projectId` y `categoryId` admiten `null`.
- Protección de concurrencia entre cargas y mutaciones:
  - `loadGeneration` invalida cargas obsoletas entre sí.
  - `mutationGeneration` y `mutationsAtStart` impiden que un `getAll()` antiguo sobrescriba la caché tras una mutación confirmada.
  - `markMutation()` solo se ejecuta tras éxito en IndexedDB.

## Protección de concurrencia (resumen)

| Mecanismo | Función |
| --- | --- |
| `loadGeneration` | Descarta resultados de lecturas superadas por otra carga. |
| `mutationGeneration` | Cuenta mutaciones confirmadas en el store. |
| `mutationsAtStart` | Compara el contador al inicio y al final de `loadTasks()`. |
| `markMutation()` | Incrementa el contador solo tras `create` / `update` / `delete` exitosos. |

Pruebas deterministas en `tests/task-store.concurrency.test.js` con `holdNextGetAll()` del adaptador inyectable (`tests/idb-adapter.js`).

## Pruebas y resultados

### Node (`node --test`)

Resultado verificado al cierre:

- **25 aprobadas**
- **1 omitida** (`tests/task-repository.native.test.js`: Node no expone IndexedDB nativo)
- **0 fallidas**

Archivos:

- `tests/task-logic.test.js` — lógica de tareas (Hito 3).
- `tests/task-repository.adapter.test.js` — repositorio y store con adaptador inyectable (no usa IndexedDB nativo).
- `tests/task-store.concurrency.test.js` — siete escenarios de concurrencia carga/mutación.
- `tests/task-repository.native.test.js` — comprobación de entorno; se omite en Node.

### IndexedDB nativo en navegador

`tests/idb-native.browser.js` — **4 pruebas aprobadas** en navegador real (API nativa).

**Advertencia:** este runner llama a `deleteNativeDatabase()` al **inicio** y al **final**. Borra la base `tesla` del navegador donde se ejecuta. No ejecutarlo sobre una base con datos que deban conservarse.

### Build

- `vite build` mediante `node ./node_modules/vite/bin/vite.js build` (npm no estaba en PATH del entorno de verificación).
- Compilación correcta al cierre (HTML, CSS y JS de producción generados en `dist/`, ignorado por Git).

### Verificación manual

Comprobado en `http://127.0.0.1:5173/#/tasks`:

- Crear, editar, cambiar estado y eliminar tareas.
- Persistencia tras recargar la página.
- Error de carga con IndexedDB no disponible y recuperación con reintento.
- El Dashboard sigue usando datos de demostración, sin leer tareas persistidas.

## Limitaciones conocidas

Del alcance del producto:

- El Dashboard no consume las tareas de IndexedDB.
- No hay catálogos funcionales de proyectos ni categorías.
- No hay LocalStorage, backend ni sincronización.
- IndexedDB no indexa claves `null`; esos registros se conservan y se listan con `getAll`.

Menores (documentadas, sin corrección en este hito):

- Bajo mutaciones muy continuas durante lecturas lentas, `loadTasks()` puede relanzar lecturas y realizar `getAll()` adicionales.
- Apertura de base: si `onblocked` rechaza la promesa, una apertura tardía podría quedar sin coordinar con el llamador.
- `mountTasks()` devuelve una función de desmontaje que `app-shell.js` aún no invoca al cambiar de ruta.

El Hito 5 (Proyectos) no debe comenzar sin autorización explícita del usuario.