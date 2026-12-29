# Design System de TESLA

Identidad visual oficial: electricidad azul y energía amarilla.

TESLA debe verse como un centro de control tecnológico e industrial moderno, profesional y organizado. Esta especificación sustituye la identidad anterior de acento naranja. El naranja `#F59E0B` deja de ser color de marca, de acción principal, de navegación activa y de warning.

Esta guía es la referencia obligatoria para cualquier implementación posterior. En esta fase solo se documenta; no implica crear todavía los archivos CSS de la aplicación.

## 1. Identidad y personalidad

TESLA mantiene estas características:

- Tecnológico
- Industrial
- Profesional
- Preciso
- Moderno
- Minimalista
- Organizado
- Legible

Conceptos de color:

- **Azul eléctrico** (`#38BDF8`): electricidad, tecnología, precisión e innovación. Marca acciones, foco y elementos activos.
- **Amarillo rayo** (`#FACC15`): energía, potencia, atención y elementos destacados. Se usa con moderación.
- **Grafito**: fondos, paneles, tarjetas y superficies. Es la base visual dominante.

El azul y el amarillo se complementan. No deben competir ni aparecer ambos con intensidad en todos los elementos.

Evitar:

- Apariencia de videojuego
- Efectos de neón excesivos
- Gradientes exagerados
- Sombras luminosas generalizadas
- Saturación excesiva de azul y amarillo
- Apariencia de plantilla administrativa genérica
- Imitar el logotipo, la identidad gráfica o el diseño comercial de Tesla, Inc.

TESLA es una marca propia, sin relación visual con Tesla, Inc.

## 2. Paleta cromática oficial

| Token | Color | Código | Uso |
| --- | --- | --- | --- |
| Primary | Azul eléctrico | `#38BDF8` | Acciones principales y elementos activos |
| Primary Hover | Azul intenso | `#0EA5E9` | Estados hover |
| Secondary | Amarillo rayo | `#FACC15` | Indicadores y destacados |
| Background | Grafito profundo | `#15191D` | Fondo principal |
| Surface | Grafito industrial | `#20262C` | Tarjetas y paneles |
| Surface Elevated | Gris industrial | `#30363C` | Superficies elevadas |
| Border | Gris acero | `#41474D` | Separadores y bordes decorativos |
| Text Primary | Blanco suave | `#F2F4F5` | Texto principal |
| Text Secondary | Gris claro | `#A5ADB5` | Texto secundario |
| Success | Verde | `#69C18D` | Estados satisfactorios |
| Danger | Rojo | `#E16D68` | Errores y estados críticos |
| Info | Azul informativo | `#69A9D9` | Información secundaria |

No existe un token de marca naranja. Si un documento o un valor de proyecto menciona `#F59E0B` o `#D9952E` como acento oficial, esa referencia queda anulada.

El antiguo texto muted `#77818A` no forma parte de la paleta oficial. Sobre grafito no alcanza 4.5:1 para texto normal (`4.45:1` sobre `#15191D`). El texto auxiliar usa `--color-text-secondary`.

## 3. Tokens CSS semánticos

Los valores siguientes son la especificación. No es necesario crear todavía los archivos CSS.

```css
:root {
  /* Marca y acción */
  --color-primary: #38BDF8;
  --color-primary-hover: #0EA5E9;
  --color-secondary: #FACC15;
  --color-on-primary: #15191D;
  --color-on-secondary: #15191D;

  /* Superficies */
  --color-background: #15191D;
  --color-surface: #20262C;
  --color-surface-elevated: #30363C;
  --color-border: #41474D;

  /* Texto */
  --color-text-primary: #F2F4F5;
  --color-text-secondary: #A5ADB5;

  /* Estados */
  --color-success: #69C18D;
  --color-warning: #FACC15;
  --color-danger: #E16D68;
  --color-info: #69A9D9;

  /* Tipografía */
  --font-primary: "Inter", sans-serif;
  --font-mono: "IBM Plex Mono", monospace;

  /* Espaciado */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;

  /* Bordes redondeados */
  --radius-sm: 4px;
  --radius-md: 8px;

  /* Animaciones */
  --transition-fast: 150ms ease;
  --transition-normal: 220ms ease;
}
```

`--color-warning` reutiliza el amarillo rayo. No introduce un color nuevo.

Los nombres antiguos `--color-brand`, `--color-brand-hover`, `--bg-primary`, `--bg-secondary`, `--bg-tertiary`, `--border-primary`, `--text-primary`, `--text-secondary`, `--text-muted`, `--status-success`, `--status-warning`, `--status-danger` y `--status-info` quedan sustituidos por los tokens semánticos de esta sección.

## 4. Reglas de utilización

### Azul eléctrico

Usar en:

- Botones primarios
- Acciones principales
- Navegación seleccionada
- Enlaces interactivos
- Elementos activos
- Indicadores de progreso
- Anillo de foco

### Amarillo rayo

Usar en:

- Prioridades importantes
- Alertas que no representen errores críticos
- Indicadores especiales
- Elementos que necesiten llamar la atención
- Acentos gráficos y pequeños detalles

No usar el amarillo como color de botón primario ni como fondo general de navegación.

### Grafito

Usar en:

- Fondos
- Paneles
- Tarjetas
- Contenedores y superficies

### Equilibrio

- La mayor parte de la interfaz es grafito y texto.
- El azul aparece cuando hay una acción, un estado activo o un foco.
- El amarillo aparece en pocos puntos de atención.
- No pintar iconos, bordes, títulos y fondos al mismo tiempo con azul y amarillo intensos.

## 5. Accesibilidad y contraste WCAG 2.2 AA

Requisitos mínimos obligatorios:

- WCAG 2.2 nivel AA.
- Texto normal: contraste mínimo `4.5:1`.
- Texto grande: contraste mínimo `3:1`. Texto grande significa 18 pt o más, o 14 pt en negrita o más.
- Componentes gráficos e indicadores visuales: contraste mínimo `3:1` respecto a colores adyacentes relevantes.
- Los estados no se comunican exclusivamente mediante color. Acompañar siempre con texto, icono Lucide o patrón.
- Los ratios se comparan sin redondear a favor del umbral. `4.45:1` no cumple `4.5:1`.

### Combinaciones de botones y destacados

| Uso | Fondo | Texto | Iconos |
| --- | --- | --- | --- |
| Botón primario | `#38BDF8` | `#15191D` | `#15191D` |
| Botón primario en hover | `#0EA5E9` | `#15191D` | `#15191D` |
| Elemento amarillo | `#FACC15` | `#15191D` | `#15191D` |

No utilizar texto blanco ni `#F2F4F5` sobre fondos azules o amarillos.

### Valores de contraste de las combinaciones principales

Cálculo según luminancia relativa WCAG.

| Primer plano | Fondo | Ratio | Texto normal 4.5:1 | Texto grande / UI 3:1 | Resultado |
| --- | --- | --- | --- | --- | --- |
| `#F2F4F5` | `#15191D` | 16.01:1 | Cumple | Cumple | Aprobado |
| `#F2F4F5` | `#20262C` | 13.84:1 | Cumple | Cumple | Aprobado |
| `#F2F4F5` | `#30363C` | 11.08:1 | Cumple | Cumple | Aprobado |
| `#A5ADB5` | `#15191D` | 7.78:1 | Cumple | Cumple | Aprobado |
| `#A5ADB5` | `#20262C` | 6.72:1 | Cumple | Cumple | Aprobado |
| `#A5ADB5` | `#30363C` | 5.38:1 | Cumple | Cumple | Aprobado |
| `#38BDF8` | `#15191D` | 8.25:1 | Cumple | Cumple | Aprobado para texto, enlace, icono y foco |
| `#38BDF8` | `#20262C` | 7.13:1 | Cumple | Cumple | Aprobado |
| `#38BDF8` | `#30363C` | 5.70:1 | Cumple | Cumple | Aprobado |
| `#0EA5E9` | `#15191D` | 6.37:1 | Cumple | Cumple | Aprobado |
| `#FACC15` | `#15191D` | 11.54:1 | Cumple | Cumple | Aprobado |
| `#FACC15` | `#20262C` | 9.97:1 | Cumple | Cumple | Aprobado |
| `#FACC15` | `#30363C` | 7.98:1 | Cumple | Cumple | Aprobado |
| `#69C18D` | `#15191D` | 8.09:1 | Cumple | Cumple | Aprobado |
| `#69C18D` | `#20262C` | 6.99:1 | Cumple | Cumple | Aprobado |
| `#69C18D` | `#30363C` | 5.59:1 | Cumple | Cumple | Aprobado |
| `#E16D68` | `#15191D` | 5.54:1 | Cumple | Cumple | Aprobado |
| `#E16D68` | `#20262C` | 4.79:1 | Cumple | Cumple | Aprobado |
| `#E16D68` | `#30363C` | 3.83:1 | No cumple | Cumple | Ajuste: no usar rojo como texto normal sobre superficie elevada |
| `#69A9D9` | `#15191D` | 6.96:1 | Cumple | Cumple | Aprobado |
| `#69A9D9` | `#20262C` | 6.02:1 | Cumple | Cumple | Aprobado |
| `#69A9D9` | `#30363C` | 4.82:1 | Cumple | Cumple | Aprobado |
| `#15191D` | `#38BDF8` | 8.25:1 | Cumple | Cumple | Aprobado: botón primario |
| `#15191D` | `#0EA5E9` | 6.37:1 | Cumple | Cumple | Aprobado: hover primario |
| `#15191D` | `#FACC15` | 11.54:1 | Cumple | Cumple | Aprobado: elemento amarillo |
| `#15191D` | `#69C18D` | 8.09:1 | Cumple | Cumple | Aprobado si se usa texto sobre verde |
| `#15191D` | `#E16D68` | 5.54:1 | Cumple | Cumple | Aprobado si se usa texto sobre rojo |
| `#15191D` | `#69A9D9` | 6.96:1 | Cumple | Cumple | Aprobado si se usa texto sobre info |
| `#F2F4F5` | `#38BDF8` | 1.94:1 | No cumple | No cumple | Prohibido |
| `#F2F4F5` | `#0EA5E9` | 2.51:1 | No cumple | No cumple | Prohibido |
| `#F2F4F5` | `#FACC15` | 1.39:1 | No cumple | No cumple | Prohibido |
| `#FFFFFF` | `#38BDF8` | 2.14:1 | No cumple | No cumple | Prohibido |
| `#FFFFFF` | `#FACC15` | 1.53:1 | No cumple | No cumple | Prohibido |
| `#F2F4F5` | `#69C18D` | 1.98:1 | No cumple | No cumple | Prohibido |
| `#F2F4F5` | `#E16D68` | 2.89:1 | No cumple | No cumple | Prohibido |
| `#F2F4F5` | `#69A9D9` | 2.30:1 | No cumple | No cumple | Prohibido |
| `#41474D` | `#15191D` | 1.88:1 | No aplica | No cumple 3:1 | Solo separador decorativo |
| `#41474D` | `#20262C` | 1.62:1 | No aplica | No cumple 3:1 | Solo separador decorativo |
| `#41474D` | `#30363C` | 1.30:1 | No aplica | No cumple 3:1 | Solo separador decorativo |
| `#38BDF8` | `#69A9D9` | 1.18:1 | No aplica | No cumple 3:1 | No distinguir series solo con estos dos azules |
| `#38BDF8` | `#FACC15` | 1.40:1 | No aplica | No cumple 3:1 | No usar como único contraste entre sí |
| `#77818A` (retirado) | `#15191D` | 4.45:1 | No cumple | Cumple | No usar para texto normal |

### Ajustes obligatorios derivados del contraste

1. Botón primario: texto e icono `#15191D` sobre `#38BDF8`. El texto claro queda prohibido.
2. Hover primario: texto e icono `#15191D` sobre `#0EA5E9`.
3. Badges o avisos amarillos: texto `#15191D` sobre `#FACC15`.
4. Texto de peligro `#E16D68` sobre `#30363C` (`3.83:1`) solo puede usarse como texto grande. Para texto normal de error, colocar el mensaje sobre `#15191D` o `#20262C`, o usar `#F2F4F5` junto a un icono y la palabra “Error”.
5. El borde `#41474D` no identifica por sí solo un control. Inputs, selects y botones secundarios se reconocen por etiqueta visible, texto o icono, y por el anillo de foco `#38BDF8`, que sí supera 3:1 sobre grafito.
6. Un borde de control más claro, capaz de alcanzar 3:1, queda pendiente de aprobación. Hasta entonces no se inventa un hex fuera de la paleta oficial.
7. En gráficos, `#38BDF8` y `#69A9D9` no se distinguen entre sí con contraste suficiente. Cada serie necesita etiqueta, y si dos series quedan adyacentes se añade patrón o un token distinto (`#FACC15`, `#69C18D`, `#E16D68`) además del nombre.

## 6. Tipografía

Se conserva la propuesta tipográfica existente:

- **Inter:** interfaz, títulos, formularios y contenido general.
- **IBM Plex Mono:** identificadores, datos técnicos, códigos y métricas cuando resulte apropiado.

Carga: Google Fonts o equivalente (CDN), cuando se implemente la aplicación.

Jerarquía:

| Rol | Fuente | Tamaño | Peso | Color |
| --- | --- | --- | --- | --- |
| Título de vista | Inter | 24px | 600 | `--color-text-primary` |
| Título de tarjeta | Inter | 16px | 600 | `--color-text-primary` |
| Cuerpo | Inter | 16px | 400 | `--color-text-primary` |
| Texto secundario y etiquetas | Inter | 14px | 400 | `--color-text-secondary` |
| Métricas e identificadores | IBM Plex Mono | 16px a 24px | 500 | `--color-text-primary` |
| Códigos y metadatos | IBM Plex Mono | 12px a 14px | 400 | `--color-text-secondary` |

El tamaño base del cuerpo es 16px. La jerarquía debe permanecer clara y legible. No usar amarillo o azul como color de párrafos largos.

## 7. Iconografía

Familia oficial: **Lucide**.

Reglas:

- Estilo Outline.
- Grosor uniforme de línea: `1.75px`.
- Navegación: `18–20px`.
- Controles: `16px`.
- Iconos activos: azul eléctrico `#38BDF8`, cuando el icono está sobre grafito.
- Iconos dentro de un botón primario: `#15191D`, porque el fondo es `#38BDF8`.
- Amarillo `#FACC15` solo para indicadores especiales, siempre sobre grafito o acompañado de texto `#15191D` si el icono va sobre fondo amarillo.
- Iconos inactivos: `#A5ADB5`.
- No mezclar familias de iconos.
- No utilizar emojis como iconografía funcional.
- Los iconos sin texto visible llevan `aria-label`.

## 8. Espaciado y estructura

Se conserva la estructura ya definida:

- Escala de espaciado: 4px, 8px, 12px, 16px, 24px, 32px.
- Radios: 4px (`--radius-sm`) y 8px (`--radius-md`).
- Ancho mínimo móvil: 320px.
- Breakpoints: móvil (≤640px), tablet (641–1024px), desktop (>1024px).
- Sidebar fija de 240px en desktop; menú hamburguesa en móvil.
- Header de 72px.
- Contenedor de contenido centrado con max-width ~1200px.

## 9. Componentes

Las reglas siguientes describen la aplicación visual de la identidad. No añaden funcionalidades nuevas.

### 9.1 Botones

**Primario**

- Fondo `#38BDF8`, texto e icono `#15191D`.
- Hover: fondo `#0EA5E9`, texto e icono `#15191D`.
- Uso: una acción principal por vista o por bloque (guardar, crear, confirmar).
- Sombra sutil, sin resplandor. Transición 150ms.

**Secundario**

- Fondo `#20262C`, texto `#F2F4F5`, borde `#41474D`.
- El texto visible identifica el botón. El borde es de apoyo, no el único indicador.
- Hover: fondo `#30363C` y texto `#F2F4F5`.
- Uso: acciones alternativas (cancelar, volver, filtrar).

**Terciario**

- Sin fondo sólido. Texto `#38BDF8` sobre grafito.
- Hover: texto `#0EA5E9` y subrayado.
- Uso: acciones de baja jerarquía, enlaces de texto y “ver más”.
- No usar amarillo en botones terciarios.

**Peligro**

- Fondo `#20262C` o transparente, texto e icono `#E16D68`, más la etiqueta de la acción (“Eliminar”).
- Si el botón de peligro usa fondo `#E16D68`, el texto es `#15191D`.
- La confirmación destructiva sigue exigiendo modal. El color no sustituye esa confirmación.

**Deshabilitado**

- Opacidad reducida.
- Conserva el texto de la acción.
- No depende solo del cambio de color. El control queda inerte y, si hace falta, `aria-disabled="true"`.

### 9.2 Navegación lateral

- Fondo `#15191D` o `#20262C`, borde derecho `#41474D`.
- Ítem en reposo: icono Lucide 18–20px `#A5ADB5` y texto `#A5ADB5`.
- Ítem hover: texto `#F2F4F5` y fondo `#30363C`.
- Ítem seleccionado: texto `#F2F4F5`, icono `#38BDF8` y un indicador lateral o fondo activo en azul a baja presencia. El nombre del módulo permanece visible.
- El amarillo no marca la sección activa.
- En móvil, el mismo criterio se aplica al menú hamburguesa.

### 9.3 Barra superior

- Altura 72px, fondo `#20262C`, borde inferior `#41474D`.
- Título de la vista en Inter, `#F2F4F5`.
- Acciones de cabecera: iconos Lucide 16px. El icono activo o la acción principal usa `#38BDF8` sobre grafito; si la acción es un botón primario, aplica la regla del botón primario.
- Un aviso no crítico en cabecera puede usar un punto o badge amarillo, con texto accesible.

### 9.4 Tarjetas y paneles

- Fondo `#20262C`, padding 16px, borde 1px `#41474D`, radio 8px.
- Título `#F2F4F5`, metadatos `#A5ADB5`.
- Métricas en IBM Plex Mono.
- Un acento amarillo pequeño puede señalar una prioridad alta. El azul puede señalar un dato activo o un enlace interno.
- No rellenar tarjetas enteras de azul o amarillo.

### 9.5 Formularios e inputs

- Fondo `#30363C`, texto `#F2F4F5`, etiqueta visible `#A5ADB5` o `#F2F4F5`.
- Placeholder `#A5ADB5`.
- Borde `#41474D`.
- Foco: outline 2px `#38BDF8`. El foco no depende solo del borde gris.
- Error: borde o texto de apoyo `#E16D68`, más mensaje escrito. Sobre `#30363C`, el mensaje de error en rojo se limita a texto grande; si el mensaje es de 14–16px, usar `#F2F4F5` y un icono de peligro, o situar el mensaje fuera del campo sobre `#20262C`.
- Validación: el campo vacío obligatorio muestra el mensaje definido en requisitos, por ejemplo “Debe ingresar un título para la tarea”.

### 9.6 Selectores y filtros

- Mismo tratamiento que inputs: fondo `#30363C`, texto `#F2F4F5`, foco `#38BDF8`.
- Opción seleccionada: texto `#F2F4F5` y marca azul, más el nombre de la opción.
- Filtro activo: se distingue por el valor visible (“Estado: Pendiente”) y por el azul, no solo por el color.
- Los filtros de prioridad alta pueden mostrar un indicador amarillo junto a la palabra “Alta”.

### 9.7 Etiquetas y badges

- Badge neutro: fondo `#30363C`, texto `#F2F4F5`.
- Badge activo o informativo: texto `#38BDF8` o `#69A9D9` sobre grafito, con la palabra del estado.
- Badge de prioridad alta o aviso: fondo `#FACC15`, texto `#15191D`.
- Badge de éxito: texto `#69C18D` sobre grafito, con la palabra “Completada” o equivalente.
- Badge de error o vencida: texto `#E16D68` sobre `#15191D` o `#20262C`, con la palabra del estado.
- Todo badge incluye texto. El color solo no basta.

### 9.8 Estados de tareas

Cada estado combina palabra, y si hay icono, un Lucide Outline:

| Estado | Texto visible | Color de apoyo | Nota |
| --- | --- | --- | --- |
| Pendiente | Pendiente | `#A5ADB5` | Neutro |
| En curso | En curso | `#38BDF8` | Azul = actividad actual |
| Completada | Completada | `#69C18D` | Verde de éxito |
| Vencida | Vencida | `#E16D68` | Rojo crítico, más la fecha |

Prioridad:

| Prioridad | Texto visible | Color de apoyo |
| --- | --- | --- |
| Baja | Baja | `#A5ADB5` |
| Normal | Normal | `#69A9D9` |
| Alta | Alta | `#FACC15` sobre grafito, o badge amarillo con texto `#15191D` |

La prioridad alta usa amarillo porque es un destacado, no un error. Una tarea vencida usa rojo y la palabra “Vencida”.

### 9.9 Estados de proyectos

Los requisitos no definen un flujo de estados de proyecto distinto del listado, el detalle y el color opcional. La representación visual se limita a eso:

- Nombre del proyecto en `#F2F4F5`.
- Descripción y recuento de tareas en `#A5ADB5`.
- Color opcional del proyecto: punto o barra pequeña. Valores permitidos: `#38BDF8`, `#FACC15`, `#69C18D`, `#69A9D9`, `#E16D68`, `#A5ADB5`. El nombre sigue siendo el identificador principal.
- Proyecto seleccionado en el filtro: el mismo criterio que la navegación activa, con azul y el nombre visible.
- No se inventan estados como “archivado” o “pausado” en esta especificación.

### 9.10 Calendario

- Fondo del calendario `#20262C`, celdas `#15191D` o `#20262C`, divisores `#41474D`.
- Día actual: número `#15191D` sobre `#38BDF8`, o número `#38BDF8` con la palabra o `aria-label` “Hoy”.
- Día con evento propio: marca azul pequeña y el título del evento disponible al abrir el día o en texto accesible.
- Día con tarea vencida: marca `#E16D68` y texto “Vencida” en el detalle del día.
- Recordatorio o prioridad destacada no crítica: marca amarilla, con título visible.
- El mes y el año se leen en texto. El color de la celda no es la única pista.
- Vista mensual y semanal conservan la misma semántica de color.

### 9.11 Gráficos y estadísticas

- Fondo del gráfico: transparente o `#20262C`.
- Texto de ejes y leyenda: `#A5ADB5` o `#F2F4F5`.
- Serie principal o progreso: `#38BDF8`.
- Serie destacada no crítica: `#FACC15`.
- Completadas o éxito: `#69C18D`.
- Vencidas o crítico: `#E16D68`.
- Información secundaria: `#69A9D9`.
- Pendientes: `#A5ADB5`.

Reglas:

- Cada gráfico tiene `aria-label` o descripción textual.
- La leyenda nombra cada serie.
- No usar `#38BDF8` y `#69A9D9` como únicas series adyacentes sin etiqueta y sin un segundo recurso visual.
- Chart.js debe leer estos hex; no introducir una paleta arcoíris ajena al sistema.
- Si no hay datos, se muestra “Sin datos para graficar” y no un gráfico vacío decorativo.

### 9.12 Indicadores de progreso

- Pista: `#30363C`.
- Relleno: `#38BDF8`.
- El porcentaje se muestra en texto, en IBM Plex Mono, por ejemplo `68%`.
- Un progreso bloqueado o vencido puede usar `#E16D68` y la palabra del estado.
- El amarillo solo destaca un hito o una prioridad, no el relleno habitual.
- El indicador cumple 3:1 entre relleno `#38BDF8` y pista `#30363C` (`5.70:1`).

### 9.13 Ventanas modales

- Fondo de la modal `#20262C`, borde `#41474D`, radio 8px.
- Overlay oscuro semitransparente sobre `#15191D`. Sin desenfoque luminoso.
- Título `#F2F4F5`, cuerpo `#A5ADB5` o `#F2F4F5`.
- Acción principal: botón primario.
- Acción secundaria: botón secundario.
- Acción destructiva: botón de peligro y texto de confirmación, por ejemplo “¿Eliminar esta tarea?”.
- Foco atrapado dentro de la modal, cierre con teclado y nombre accesible.

### 9.14 Notificaciones y alertas

- Base: fondo `#20262C`, texto `#F2F4F5`, borde `#41474D`.
- Éxito: icono y borde de apoyo `#69C18D`, más la palabra o el mensaje de éxito.
- Información: icono `#69A9D9` y mensaje escrito.
- Aviso no crítico: icono o borde `#FACC15` y mensaje escrito. Si el aviso usa fondo `#FACC15`, el texto es `#15191D`.
- Error crítico: icono `#E16D68` y mensaje escrito que diga qué falló y cómo corregirlo.
- El toast no comunica el resultado solo con el color del borde.
- Duración y persistencia siguen el comportamiento funcional ya previsto; esta sección solo fija el aspecto.

### 9.15 Estados hover, focus, active y disabled

| Estado | Regla visual |
| --- | --- |
| Hover | Primario pasa a `#0EA5E9`. Superficies pasan a `#30363C`. Enlaces y terciarios pasan a `#0EA5E9`. Transición 150ms. |
| Focus | Anillo visible 2px `#38BDF8`, separado del control. Obligatorio en teclado. Contraste del anillo sobre grafito: 8.25:1 sobre `#15191D`, 7.13:1 sobre `#20262C`, 5.70:1 sobre `#30363C`. |
| Active | Primario mantiene `#0EA5E9` y texto `#15191D`. Navegación activa usa azul e icono o texto identificable. |
| Disabled | Opacidad reducida, sin hover, sin foco operativo. El texto de la acción sigue leyéndose. No se usa solo un gris más apagado como única señal. |

No añadir glow, neón ni sombras de color alrededor de estos estados.

## 10. Tema claro

El tema por defecto es oscuro. El rediseño de diciembre de 2026 autorizó una paleta clara complementaria. El sistema implementado vive en `docs/DESIGN-SYSTEM.md` y `src/styles/tokens.css`.

| Rol | Color |
| --- | --- |
| Fondo | `#EEF1F3` |
| Superficie | `#FFFFFF` |
| Superficie elevada | `#F6F8F9` |
| Borde | `#C5CCD3` |
| Texto principal | `#15191D` |
| Texto secundario | `#3F4A54` |
| Foco y enlaces | `#0369A1` |

El azul de marca `#38BDF8` se conserva en botones primarios con texto `#15191D`. Sobre blanco, foco y enlaces usan `#0369A1` para cumplir contraste AA.

## 11. Interacciones

- Transiciones de hover y modales: 150–220ms.
- Feedback discreto. Carga con spinner o placeholder, sin estética de juego.
- Confirmación de guardado con texto, por ejemplo “Guardado”.
- Todos los elementos interactivos son focusables.
- Formularios con labels explícitas.

## 12. Control para implementación futura

Cuando se autorice el desarrollo, la interfaz debe poder verificarse así:

- No aparece `#F59E0B` ni `#D9952E` como marca, hover, warning o foco.
- Los tokens usados coinciden con los hex de esta guía.
- Botones primarios y superficies amarillas usan texto `#15191D`.
- Los iconos funcionales son Lucide Outline.
- Los estados se entienden con texto aunque se elimine el color.
