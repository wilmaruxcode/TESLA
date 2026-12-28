# Plan de pruebas

## Estrategia de pruebas

### Pruebas unitarias

- Utilizar Jest como framework de testing JavaScript para verificar funciones y lógica de módulos.
- Por ejemplo, probar funciones de cálculo de métricas (estadísticas), validaciones de formularios, manipulación de listas de tareas.
- Mockear IndexedDB para probar repositorios sin navegador real (p.ej., usar `fake-indexeddb`).
- Verificar casos límite: títulos vacíos, fechas inválidas, volúmenes de datos grandes, etc.

### Pruebas de integración

- Flujo CRUD completo: probar crear/leer/editar/eliminar en interfaz real. Por ejemplo, crear tarea → comprobar que aparece en Dashboard/Estadísticas.
- Export/Import JSON: generar backup, borrar datos, reimportar; comprobar que todos los datos se restauran correctamente.
- Comprobación de persistencia: recargar la página y verificar que los datos siguen presentes.
- En el Hito 4, las pruebas con adaptador inyectable (`tests/task-repository.adapter.test.js`) se distinguen de las pruebas con IndexedDB nativo del navegador (`tests/idb-native.browser.js`).

### Hito 4 — persistencia de tareas y concurrencia del store

Ejecución automatizada con `node --test` (sin Jest; runner nativo de Node).

**Adaptador inyectable** (`tests/idb-adapter.js`, `tests/task-repository.adapter.test.js`):

- Esquema `tesla` v1, almacén `tasks`, índices no únicos.
- CRUD del repositorio, errores de transacción, apertura bloqueada o ausente.
- Integración del store con persistencia real vía adaptador.

**Concurrencia del store** (`tests/task-store.concurrency.test.js`), con orden determinista mediante `holdNextGetAll()`:

1. Carga pendiente y alta de tarea.
2. Carga pendiente y edición.
3. Carga pendiente y cambio de estado.
4. Carga pendiente y eliminación.
5. Dos cargas consecutivas; la más antigua no deja datos obsoletos.
6. Mutación fallida durante carga pendiente; la carga puede completarse con datos de IndexedDB.
7. Reintento de carga tras error sin restaurar datos obsoletos.

**IndexedDB nativo en Node** (`tests/task-repository.native.test.js`): se omite si no hay `indexedDB`.

**IndexedDB nativo en navegador** (`tests/idb-native.browser.js`): cuatro pruebas de integración contra la API real. **Destructivo:** elimina la base `tesla` al inicio y al final del runner; no usar sobre datos que deban conservarse.

**Resultados registrados al cierre del Hito 4 (27/12/2026):**

- Node: 25 aprobadas, 1 omitida, 0 fallidas.
- Navegador (nativo): 4 aprobadas.

### Hito 5 — proyectos, migración v2 y descripción

Ejecución con `node --test`:

- **Descripción de proyecto** (`tests/project-description.test.js`): crear/editar/vaciar descripción, combinaciones con nombre y color, persistencia tras cerrar DB, actualización fallida, integración store con draft obsoleto en memoria.
- **Lógica** (`tests/project-logic.test.js`): validación, colores, progreso, lectura de borrador de formulario.
- **Repositorio** (`tests/project-repository.adapter.test.js`): CRUD, unicidad, asociación transaccional, eliminación atómica.
- **Concurrencia** (`tests/project-store.concurrency.test.js`, `tests/task-store.concurrency.test.js`).
- **Migración** (`tests/database-migration.test.js`): v1→v2 conservando tareas; instalación nueva v2.
- **Router** (`tests/router.test.js`): `#/tasks?projectId=`.
- **Vista** (`tests/projects-view.test.js`): render compacto y formulario.

**Resultados al cierre del Hito 5 (27/12/2026):**

- Node: **57** aprobadas, **1** omitida (`task-repository.native.test.js` sin `indexedDB` en Node), **0** fallidas.
- Navegador manual en orígenes aislados `127.0.0.1:4176` (CRUD y descripción) y `4177` (migración v1 sintética).

### Pruebas de interfaz y accesibilidad

- **Responsive:** Cambiar el tamaño de ventana a móviles/tablets (320px, 768px) y asegurar que la UI se adapta (sidebar colapsa en menú, tablas se ajustan).
- **Teclado:** Navegar toda la app usando Tab y Enter. Elementos interactivos deben enfocarse en orden lógico. Formularios deben poder completarse sin mouse.
- **Lectores de pantalla:** Verificar que botones e inputs tienen etiquetas accesibles. Los gráficos deben tener `aria-label`.
- **Contraste y colores:** Verificar WCAG 2.2 nivel AA con herramientas (Lighthouse, WAVE u equivalente):
  - Texto normal ≥ 4.5:1.
  - Texto grande ≥ 3:1.
  - Componentes gráficos e indicadores ≥ 3:1 respecto a colores adyacentes relevantes.
  - Botón primario: fondo `#38BDF8` con texto e icono `#15191D`.
  - Superficies amarillas `#FACC15` con texto `#15191D`.
  - Rechazar texto claro (`#F2F4F5` o `#FFFFFF`) sobre `#38BDF8`, `#0EA5E9` o `#FACC15`.
- **Color no exclusivo:** Comprobar que estados de tareas, proyectos, calendario, alertas y series de gráficos también se entienden con texto, icono o patrón.
- **Iconografía:** Verificar que los iconos funcionales son Lucide Outline, sin mezclar familias ni usar emojis como iconos.
- **Identidad:** Verificar que la interfaz no usa `#F59E0B` como color de marca, acento activo o warning.

### Pruebas manuales / E2E

Realizar escenarios típicos:

- Crear varios proyectos y tareas, asignar fechas, marcar completadas.
- Navegar entre módulos, filtrar, buscar notas.
- Tratar de acciones erróneas: p.ej., guardar tarea sin nombre, ingresar letras en campo numérico (si existiera).
- Verificar mensajes y confirmaciones: cada acción crítica (crear/eliminar) debe pedir confirmación o dar feedback.
- Probar límites de rendimiento: generar gran cantidad de tareas (p.ej., 1000) y observar que la UI no colapse. Chart.js debe manejar datasets grandes (tiene optimizaciones integradas).

## Criterios de aceptación generales

- Todos los checks de funcionalidad deben pasar (cada requisito cumple su criterio).
- No debe haber errores en consola ni avisos de JS al usar la app.
- Se debe cumplir WCAG 2.2 AA: contraste verificable, navegación por teclado y estados comprensibles sin depender solo del color.
- Los tests automatizados (unitarios) cubren al menos las funciones críticas (idealmente >80% de cobertura lógica). El porcentaje mínimo obligatorio sigue pendiente de confirmación.
