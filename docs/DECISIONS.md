# Decisiones

## Decisiones confirmadas

- **Nombre del proyecto:** TESLA (marca propia, sin relación con Tesla, Inc.).
- **Tema visual:** Centro de control tecnológico e industrial en modo oscuro. Identidad oficial de electricidad azul y energía amarilla, con tipografía técnica (Inter + IBM Plex Mono).
  - Azul eléctrico `#38BDF8` para acciones principales, navegación activa, enlaces, foco y progreso.
  - Azul intenso `#0EA5E9` para hover.
  - Amarillo rayo `#FACC15` para prioridades importantes, alertas no críticas e indicadores destacados.
  - Grafito `#15191D`, `#20262C` y `#30363C` para fondos y superficies.
  - El naranja `#F59E0B` deja de ser color de marca.
- **Texto sobre color intenso:** Botones primarios con fondo `#38BDF8`, texto e iconos `#15191D`. Elementos amarillos con fondo `#FACC15` y texto `#15191D`.
- **Accesibilidad:** WCAG 2.2 nivel AA como mínimo. Contraste de texto normal ≥ 4.5:1, texto grande ≥ 3:1, componentes gráficos ≥ 3:1. Los estados no se comunican solo mediante color.
- **Iconos:** Lucide Outline es la familia oficial. Grosor 1.75px. Navegación 18–20px. Controles 16px. No se mezclan familias ni se usan emojis como iconos funcionales.
- **Stack principal:** HTML/CSS/JS puro, compilado con Vite.
- **Persistencia:** Sin backend; datos guardados en IndexedDB (API del navegador).
- **Gráficos:** Biblioteca Chart.js para métricas, con la paleta oficial y leyendas textuales.
- **Estructura de la aplicación:** SPA modular (Core + Módulos + Repositorios) sin frameworks externos.
- **Módulos básicos:** Dashboard, Tareas, Proyectos, Calendario, Estadísticas, Notas, Configuración (ver `06-IMPLEMENTATION-ROADMAP.md`).
- **Autenticación:** V1 es de un solo usuario, sin login ni cuentas.
- **Categorías:** TESLA tendrá categorías globales. Existe un único catálogo de categorías para toda la aplicación. Tareas y proyectos usan ese mismo catálogo; no hay categorías locales por proyecto ni listas separadas de etiquetas. El nombre de cada categoría es único. Cada tarea o proyecto admite cero o una categoría (`categoryId` opcional y anulable). El catálogo se gestiona en Configuración.
- **Independencia de categorías:** La categoría de una tarea y la de su proyecto son independientes. Una tarea puede tener una categoría distinta a la de su proyecto. Las tareas no heredan la categoría del proyecto. Cambiar la categoría de un proyecto no modifica las categorías de sus tareas. Cambiar la categoría de una tarea no modifica la categoría del proyecto.
- **Eliminación de categorías:** Al eliminar una categoría en uso se pide confirmación y se informa cuántas tareas y proyectos están asociados. Tras confirmar, todos los elementos afectados se desvinculan con `categoryId = null`. Las tareas y los proyectos se conservan íntegramente. No se elimina información histórica ni otros datos relacionados.
- **Formato de fecha y hora:** Interfaz en `DD/MM/YYYY` y reloj de 24 h. Almacenamiento en ISO.
- **Tema claro:** Habrá interruptor oscuro/claro en Configuración. El tema por defecto es oscuro. El rediseño de diciembre de 2026 definió la paleta clara complementaria en `docs/DESIGN-SYSTEM.md`.
- **Dirección visual radical (29/12/2026):** La interfaz adopta Electric Industrial Futurism. Conserva la paleta TESLA, cambia composición, proporciones y jerarquía, y no altera persistencia ni datos de demostración. Ver `docs/DISENO-ELECTRIC-INDUSTRIAL.md`.
- **Super Automaton Interface (29/12/2026):** Nueva identidad visual original: negro espacial `#10151C`, azul acero `#202B37`, superficie metálica `#303B48` y blanco metálico `#DCE6EF`. Conserva azul eléctrico, amarillo de energía, Lucide, persistencia y datos demo. El formulario de tareas pasa a un panel lateral accesible. Ver `docs/DESIGN-SYSTEM.md`.
- **Nikola Tesla Edition (29/12/2026):** Paleta definitiva de negro profundo `#10141D`, superficies `#202A36` / `#2B3745`, blanco armadura `#E8EDF3`, azul eléctrico `#237FC1`, azul energético `#43C8FF` y oro `#D9B96E`. Los controles usan `#43C8FF` porque `#237FC1` no alcanza 4.5:1. Se incorpora un catálogo de citas históricas verificadas, sin frases apócrifas ni diálogos de ficción. Ver `docs/DESIGN-SYSTEM.md`.
- **Notas:** En el cierre multi-hito (dic 2026) se amplió el modelo con `projectId` y `taskId` opcionales y mutuamente excluyentes, validados al guardar. Eliminar proyecto o tarea no borra la nota; referencias inválidas se ignoran al mostrar.
- **Dashboard con datos reales (29/12/2026):** El Dashboard deja de usar métricas de demostración. Lee tareas y proyectos de IndexedDB y calcula totales, progreso y actividad de los últimos 7 días. Si no hay registros, muestra el estado vacío. Ver `docs/DESIGN-SYSTEM.md`.
- **Pixel Automaton (29/12/2026):** La identidad incorpora pixel art futurista como lenguaje complementario. La paleta no cambia. Silkscreen se limita a kickers e identificadores. El panel de citas pasa a llamarse `TESLA'S MIND`. Ver `docs/DESIGN-SYSTEM.md`.
- **Tipografía pixel art total (30/12/2026):** Todo texto visible usa fuentes pixeladas autoalojadas. Jersey 25 es la principal porque Pixelify Sans confunde caracteres (`5/S`, `2/Z`, `C/G`); Departure Mono cubre datos y gráficas, y Silkscreen los rótulos. Se retiran Inter e IBM Plex Mono. `window.confirm` y `title` se sustituyen por componentes propios. El selector nativo de fecha conserva la apariencia del navegador al desplegarse. Ver `docs/PIXEL-DESIGN-RESEARCH.md`.
- **Cumplimiento:** Responsive, desde 320px, con navegación por teclado.

## Decisión registrada: categorías globales

Fecha de registro: 2026-12-21.

Las categorías no son etiquetas sueltas ni clasificaciones propias de cada proyecto. Son globales: se crean una vez y quedan disponibles para tareas y proyectos en toda la aplicación. Cada tarea o proyecto puede tener cero o una categoría. El alta, el renombrado y la eliminación del catálogo se hacen en Configuración.

## Decisión registrada: eliminación e independencia de categorías

Fecha de registro: 2026-12-21.
Estado: aprobada.

Eliminación de una categoría en uso:

- Mostrar una confirmación antes de eliminarla.
- Informar cuántas tareas y proyectos están asociados.
- Desvincular automáticamente todos los elementos afectados.
- Establecer `categoryId = null`.
- Conservar íntegramente las tareas y proyectos.
- No eliminar información histórica ni otros datos relacionados.

Independencia:

- Una tarea puede tener una categoría diferente a la de su proyecto.
- Las tareas no heredan automáticamente la categoría del proyecto.
- Cambiar la categoría de un proyecto no modifica las categorías de sus tareas.
- Cambiar la categoría de una tarea no modifica la categoría del proyecto.
- Ambas entidades utilizan el mismo catálogo global.
- Cada tarea y proyecto admite cero o una categoría.

Modelo:

- `Task.categoryId` es opcional y admite `null`.
- `Project.categoryId` es opcional y admite `null`.

## Decisión registrada: nueva identidad visual

Fecha de registro: 2026-12-21.

Se sustituye la identidad anterior de grafito y acento naranja por la paleta oficial de azul eléctrico, amarillo rayo y grafito. El Design System actualizado está en `docs/04-DESIGN-SYSTEM.md`.

Motivo: TESLA debe transmitir un centro de control tecnológico e industrial. El azul representa electricidad, tecnología, precisión e innovación. El amarillo representa energía, potencia, atención y destaque.

Alcance de esta decisión: solo documentación. No autoriza todavía a implementar la aplicación.

Contradicciones corregidas:

- Visión, Design System y tokens ya no usan `#F59E0B` ni `#D9952E` como marca.
- El warning deja de ser naranja y pasa a amarillo rayo `#FACC15`.
- Los botones primarios dejan de usar texto claro. El texto claro sobre `#38BDF8` da 1.94:1 y no cumple AA.
- La familia de iconos deja de estar abierta a Heroicons, Ionicons, Font Awesome o Material Icons. Queda Lucide.
- El texto muted `#77818A` se retira para texto normal porque da 4.45:1 sobre `#15191D`.
- La accesibilidad mínima pasa de una mención genérica a WCAG 2.2 AA.

## Decisión registrada: eliminación de proyectos (Hito 5)

Fecha de registro: 2026-12-27.
Estado: implementada. **Hito 5 cerrado el 27/12/2026.**

- Al eliminar un proyecto se ejecuta `deleteProjectAndUnlinkTasks` en una sola transacción IndexedDB sobre `projects` y `tasks`.
- Las tareas vinculadas conservan título, estado, fechas y categoría; solo cambia `projectId` a `null`.
- El progreso del proyecto es calculado (`completed / total`) y no se persiste.
- El nombre de proyecto es único tras recortar espacios y comparar sin distinguir mayúsculas. El índice único `name` en IndexedDB protege duplicados exactos.
- IndexedDB pasa a la versión `2` con el almacén `projects` (`categoryId` index no único, `name` index único).
- La coherencia entre cachés de tareas y proyectos se actualiza con `refreshTasksAndProjects()` y recargas dirigidas tras mutaciones cruzadas.

## Decisión registrada: borrador del formulario de proyecto (cierre Hito 5)

Fecha de registro: 2026-12-27.
Estado: implementada.

- El estado `ui.draft` del módulo Proyectos se sincroniza con el DOM del formulario (`readProjectFormDraft`) antes de cada `render()` en modo `form`, y en los eventos `input` y `change` del formulario.
- Motivo: un render disparado por la carga concurrente de proyectos/tareas reemplazaba el formulario con un borrador obsoleto; la descripción editada podía perderse en pantalla y persistirse el valor antiguo si el usuario guardaba tras un re-render intermedio.
- La lectura del formulario en `submit` sigue siendo la fuente de verdad al guardar; la sincronización evita pérdida visual y coherencia del borrador en memoria.

## Decisión registrada: persistencia de tareas del Hito 4

Fecha de registro: 2026-12-27.
Estado: implementada. **Hito 4 cerrado el 27/12/2026** tras verificación y publicación en `main`.

- La base IndexedDB se llama `tesla` y comienza en la versión `1`.
- El almacén `tasks` usa `id` como clave primaria.
- Los índices `projectId`, `dueDate`, `status` y `categoryId` son no únicos. Corresponden a los índices previstos en `docs/03-DATA-MODEL.md` para filtros, calendario y consultas por proyecto o categoría.
- IndexedDB no indexa claves `null`. Los registros con `projectId`, `categoryId` o `dueDate` nulos se conservan en el almacén y se obtienen con `getAll`. No se sustituyen los `null` por valores centinela.
- Se persisten solo los estados `pending`, `in_progress` y `completed`. `overdue` se calcula en la vista.
- `dueDate` se guarda exactamente como `YYYY-MM-DD`, sin convertirlo a `Date`.
- Las pruebas con adaptador inyectable se distinguen de las pruebas con IndexedDB nativo del navegador.
- Si IndexedDB falla, TESLA no vuelve en silencio a un almacenamiento en memoria.

## Decisiones pendientes (a confirmar con el usuario)

- **Paleta del tema claro:** Resuelta en el rediseño UI/UX de diciembre de 2026. Ver `docs/DESIGN-SYSTEM.md`.
- **Borde de controles con contraste 3:1:** `#41474D` sirve como separador decorativo, pero no alcanza 3:1 frente a `#15191D` (1.88:1), `#20262C` (1.62:1) ni `#30363C` (1.30:1). Hasta aprobar un token nuevo, los controles se identifican por etiqueta, texto, icono y foco `#38BDF8`. Falta decidir si se añade un borde más claro fuera de la paleta actual.
- **Internationalización:** Por ahora solo español. ¿Se requiere otro idioma más adelante?
- **Plan de pruebas:** El plan aspira a cubrir funciones críticas y menciona >80% como ideal. Falta confirmar si ese porcentaje es obligatorio.
- **Límite de datos:** Los índices de IndexedDB están definidos. Falta confirmar si hay que soportar volúmenes muy grandes o si basta el volumen moderado ya asumido (<100 proyectos, <1000 tareas).
- **Eliminación de proyecto con tareas:** Resuelto en el Hito 5. Se elimina el proyecto tras confirmación, se desvinculan las tareas (`projectId = null`) y se conservan todos los demás datos. No hay borrado en cascada de tareas.

Estas decisiones pendientes no bloquean la lectura del Design System oscuro. Sí bloquean inventar una paleta clara o un hex de borde nuevo. Las reglas de categorías globales, independencia y eliminación ya están aprobadas.
