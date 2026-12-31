# Sistema de diseño de TESLA

Este documento describe el sistema visual implementado. La especificación histórica permanece en `docs/04-DESIGN-SYSTEM.md`. La dirección vigente es **TESLA — Pixel Automaton**: una identidad original que combina ingeniería extraordinaria, ciencia ficción y pixel art futurista de alta calidad. No reproduce ilustraciones, personajes, logotipos ni diálogos de ninguna obra de ficción. No es una interfaz retro ni de 8 bits.

Los tokens viven en `src/styles/tokens.css`. Las citas viven en `src/data/tesla-quotes.js`.

## Identidad

TESLA se lee como un instrumento profesional de productividad: negro profundo, placas de acero, blanco armadura, azul de energía para actividad y oro tecnológico solo en detalles especiales.

- El azul energético marca acción, selección, foco, progreso e indicadores.
- El azul eléctrico se reserva para acentos estructurales y series de gráfico.
- El oro marca prioridad alta, bienvenida y el panel de pensamiento.
- El blanco armadura y el acero dan claridad y jerarquía, sin convertir la interfaz en una pantalla azul.

## Tokens

### Color (tema oscuro)

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-electric` | `#237FC1` | Azul eléctrico estructural |
| `--color-energy` / `--color-primary` | `#43C8FF` | Acción, selección, foco |
| `--color-primary-hover` | `#2EAEDF` | Hover de acción |
| `--color-secondary` | `#D9B96E` | Oro tecnológico |
| `--color-background` | `#10141D` | Negro profundo |
| `--color-graphite` | `#171D27` | Grafito de shell |
| `--color-surface` | `#202A36` | Superficie oscura |
| `--color-surface-elevated` | `#2B3745` | Superficie elevada |
| `--color-border` | `#4D5D70` | Separadores de placa |
| `--color-metal` | `#E8EDF3` | Blanco armadura |
| `--color-steel` / `--color-text-secondary` | `#AAB8C8` | Acero plateado y texto secundario |
| `--color-text-primary` | `#E8EDF3` | Texto principal |
| `--color-success` | `#69C18D` | Completado |
| `--color-danger` | `#E16D68` | Error / vencido |
| `--color-warning` | `#D9B96E` | Advertencia |
| `--color-info` | `#43C8FF` | Información |
| `--color-on-primary` | `#10141D` | Texto sobre azul energético u oro |

`--color-accent` es alias de `--color-energy`. `--color-plate` define el gradiente metálico de los paneles.

`#237FC1` no se usa como texto normal ni como fondo de botón: sobre negro profundo da 4.28:1 y con texto armadura da 3.66:1. Los controles primarios usan `#43C8FF` con texto `#10141D` (9.60:1).

`#E16D68` no se usa como texto normal sobre `#2B3745` (3.80:1).

### Tema claro

| Token | Valor |
| --- | --- |
| Fondo | `#E8EDF3` |
| Superficie | `#FFFFFF` |
| Superficie elevada | `#F4F7FA` |
| Borde | `#C3CED8` |
| Texto principal | `#10141D` |
| Texto secundario | `#3D4A58` |
| Acción / foco | `#155A8A` |
| Advertencia textual | `#6F5724` |

Los botones primarios del tema claro usan `#155A8A` con texto blanco (7.34:1). `#237FC1` con blanco da 4.31:1 y no se usa en controles.

### Tipografía

Todo texto visible usa tipografía pixel art autoalojada (`src/assets/fonts/`, licencia SIL OFL 1.1). La evaluación está en `docs/PIXEL-DESIGN-RESEARCH.md`.

- `--font-primary` — Jersey 25 (`size-adjust: 120%`): interfaz, títulos, contenido, formularios, notas, citas y diálogos.
- `--font-mono` — Departure Mono: métricas, fechas, insignias, autoría, atajos y gráficas de Chart.js.
- `--font-pixel` — Silkscreen: marca, rótulos técnicos e índices.
- Lucide Outline: iconografía única.

Las pilas de respaldo solo incluyen estas familias. Los controles, `option`, `dialog`, placeholders y el botón de archivo heredan la fuente desde `src/styles/base.css`. La síntesis de negrita y cursiva está desactivada.

| Rol | Token | Tamaño |
| --- | --- | --- |
| Título del Dashboard | — | 56px (40px en móvil) |
| Título principal | `--text-display` | 40px (32px en móvil) |
| Métrica | `--text-metric` / `--text-metric-lg` | 33px / 44px |
| Título secundario | `--text-section` | 24px |
| Cita protagonista | — | 22px |
| Título de panel | `--text-panel` | 20px |
| Navegación y énfasis | `--text-lg` | 18px |
| Cuerpo | `--text-md` | 16px |
| Auxiliar y gráficas | `--text-sm` / `--text-xs` | 14px |
| Rótulo técnico | `--text-label` | 12px |

### Estructura y controles

- Sidebar: 250px. Header: 76px.
- Padding horizontal: 36–44px en escritorio. Contenido máximo: 1600px.
- Separación entre secciones: 28–36px.
- Inputs: 42–46px. Botones: 38–46px. Compactos: 38px.
- Radio: 0 en controles, 2px en paneles.
- Foco: anillo 2px con offset 2px.

## Lenguaje visual

- Placas con esquina de calibración y brillo metálico interior.
- Anillo octogonal segmentado de progreso.
- Índices técnicos `01–07` y `P-01`.
- Un núcleo pixelado y una pista de circuito en la marca lateral.
- El oro aparece en pocos puntos: prioridad alta, bienvenida y `TESLA'S MIND`.
- El pixel art aparece como segundo lenguaje: circuitos, descargas, barras segmentadas, indicadores cuadrados y marcos geométricos, siempre con la paleta oficial.
- La estructura principal sigue siendo moderna: superficies metálicas, lectura cómoda y controles contemporáneos.
- Los recursos originales se generan en `src/components/pixel-graphics.js` y toman color de los tokens `--px-*`.
- Siluetas de estado: pendiente hueco, en curso escalonado, completada rombo, vencida cruz. Calendario: tarea cuadrada, evento rombo, vencida cruz.
- Las animaciones son escalonadas y se ejecutan una sola vez. Completar una tarea lanza una descarga breve.

## Citas históricas

Cada cita incluye texto original, traducción al español, autor, fuente verificable e idioma original.

Fuentes admitidas: escritos, conferencias, artículos y entrevistas documentadas de Nikola Tesla. Quedan fuera las frases apócrifas —como «energía, frecuencia y vibración»— y cualquier diálogo de manga o anime.

La selección evita repetir la cita inmediatamente anterior. Cada hueco de la interfaz conserva su cita mientras el usuario permanece en el mismo módulo.

Ubicaciones:

- Dashboard: bienvenida no modal en la primera entrada y panel `TESLA'S MIND`.
- Carga real de módulos: cita breve bajo el estado de carga.
- Notas: cita editorial secundaria.
- Estadísticas: cita sobre conocimiento o descubrimiento.

No hay ventanas emergentes obligatorias.

## Componentes

- **Botones:** primario, secundario, peligro. Texto `#10141D` sobre azul energético u oro.
- **Citas:** composiciones distintas para pensamiento, bienvenida, editorial, análisis y carga. Las comillas y la pista de cierre son SVG pixelados; el texto usa Jersey 25.
- **Confirmación:** `confirmDialog` (`src/components/confirm-dialog.js`) sustituye a `window.confirm`. El foco inicial queda en Cancelar.
- **Tooltip:** atributo `data-tooltip`; se cierra con Escape. No se usan atributos `title`.
- **Gráficas:** Chart.js toma `--font-mono` y espera a que la fuente cargue. Barras segmentadas y líneas escalonadas.
- **Búsqueda global:** paleta con `Ctrl/Cmd + K`.
- **Tareas:** lista protagonista; formulario en panel lateral accesible.
- **Proyectos:** unidades independientes. El selector ofrece la paleta nueva y acepta colores heredados ya persistidos.

## Módulos

- Dashboard: **CONTROL CENTER** con bobina de resonancia, anillo de progreso, columna de métricas, panel `TESLA'S MIND` y actividad semanal con lecturas y leyenda.
- Tareas, proyectos, calendario, notas, estadísticas y configuración conservan su función y reciben la paleta de la edición.

## Accesibilidad

WCAG 2.2 AA. Sin texto claro sobre azul energético u oro. `prefers-reduced-motion` anula transiciones y las microanimaciones pixeladas. Estados con texto. El drawer de tareas atrapa el foco, cierra con Escape y restaura el foco al control de origen.

## Datos

El Dashboard lee tareas y proyectos persistidos. Las métricas, el progreso y la actividad de los últimos 7 días se calculan con esos registros. IndexedDB no cambia.
