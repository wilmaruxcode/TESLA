# Investigación de diseño — referentes para TESLA

Fecha: 29/12/2026.

Este documento recoge patrones observados en productos profesionales. TESLA no copia interfaces, marcas, logotipos ni identidades ajenas. Se adaptan principios útiles a una herramienta local de productividad técnica.

## 1. Linear

**Qué hace bien**

- La navegación recede: el sidebar es más discreto que el contenido de trabajo.
- Listas densas y compactas; las filas no son tarjetas aisladas.
- Jerarquía por contraste y peso, no por tamaños enormes.
- Estados y prioridades visibles con texto, no solo con color.
- Bordes suaves y estructura “sentida”, no ruidosa.

**Patrones aprovechables**

- Sidebar compacto, ítem activo con acento discreto.
- Listas de tareas en filas con metadatos alineados.
- Densidad equilibrada: mucha información, poco adorno.

**Qué no conviene**

- Copiar el acento naranja/violeta de equipos de Linear.
- Imitar el chrome de escritorio o atajos específicos de su producto.

**Adaptación a TESLA**

Grafito como lienzo, azul eléctrico solo en acción y selección, filas compactas en Tareas y Proyectos.

## 2. Notion

**Qué hace bien**

- Jerarquía de títulos y cuerpo cómoda para lectura y edición.
- El editor de notas es el protagonista; la lista queda al margen.
- Búsqueda inmediata sobre el contenido.

**Patrones aprovechables**

- Columna de lista + área de edición amplia.
- Título grande y contenido en lectura cómoda.
- Búsqueda en tiempo real.

**Qué no conviene**

- Bloques infinitos, bases de datos genéricas o chrome recargado.
- Markdown HTML sin sanitizar.

**Adaptación a TESLA**

Notas en layout lista/editor, tipografía de lectura, búsqueda por título y contenido, texto plano.

## 3. Vercel

**Qué hace bien**

- Minimalismo de ingeniería: superficies, bordes 1px, color solo para estado.
- Métricas y paneles alineados, números en monoespaciada.
- Contraste alto y tipografía contenida (cuerpo ~14px en UI densa).

**Patrones aprovechables**

- Tarjetas de métrica sobrias.
- Números técnicos en IBM Plex Mono.
- Paneles con borde y sin sombras llamativas.

**Qué no conviene**

- Paleta monocroma negra pura que borre la identidad grafito/azul/amarillo de TESLA.
- Glow o anillos luminosos.

**Adaptación a TESLA**

Dashboard y Estadísticas con paneles grafito, métricas mono, color de estado limitado a la paleta oficial.

## 4. Raycast

**Qué hace bien**

- Velocidad: búsqueda global, teclado, acciones visibles.
- Controles compactos y feedback inmediato.
- El atajo se muestra junto al control (p. ej. Ctrl/Cmd+K).

**Patrones aprovechables**

- Paleta de comandos / búsqueda global.
- Atajos documentados en la UI.
- Escape para cerrar overlays.

**Qué no conviene**

- Convertir TESLA en un launcher del sistema.
- Acciones ocultas sin alternativa visible.

**Adaptación a TESLA**

Búsqueda global real sobre tareas, proyectos y notas; atajo visible en el header; resultados navegables con teclado.

## 5. ClickUp

**Qué hace bien**

- Organización por proyecto, estado y filtros.
- Relación visible entre proyecto, progreso y tareas.
- Calendario como vista de plazos, no como decoración.

**Patrones aprovechables**

- Maestro-detalle en Proyectos.
- Filtros agrupados.
- Calendario con marcas textuales además del color.

**Qué no conviene**

- Saturación de widgets, vistas y colores de equipo.
- Tableros o métricas que TESLA no tiene.

**Adaptación a TESLA**

Proyectos con lista compacta y detalle; calendario mensual/semanal/agenda con tareas reales.

## 6. Stripe

**Qué hace bien**

- Consistencia de formularios, tablas y navegación.
- Datos presentados con claridad y jerarquía.
- Gráficas con leyenda y contexto, no como adorno.

**Patrones aprovechables**

- Formularios con labels, errores y acciones alineadas.
- Tablas/alternativas textuales junto a gráficos.
- Navegación predecible.

**Qué no conviene**

- Estética financiera o ilustraciones de marca Stripe.
- Comparaciones temporales inventadas.

**Adaptación a TESLA**

Estadísticas solo con datos reales; leyendas y tablas; Configuración con secciones claras.

## Auditoría de la interfaz actual de TESLA

Problemas de consistencia detectados antes del rediseño:

- Heroes duplicados: el header ya muestra el módulo y cada vista repite un título de 24px.
- Tareas y proyectos usan tarjetas altas; la densidad no es la de una herramienta de trabajo.
- Tokens incompletos: no hay escala tipográfica ni alias `--color-accent` (usado en proyectos).
- Configuración mezclada con el resto de la navegación, sin sección propia.
- El header no ofrece búsqueda ni atajos.
- Las tarjetas de tarea muestran siempre “Sin categoría” aunque el dato sí se persiste.
- Estilos de campo repetidos por módulo en lugar de un componente común.
- Tema claro implementado con tokens provisionales; el foco y el azul de marca sobre blanco no cumplen 3:1.

## Decisiones de adaptación

1. Conservar paleta oficial oscura y completar tema claro con contraste AA.
2. Compactar shell y listas; reducir títulos duplicados.
3. Añadir búsqueda global y atajos reales.
4. Unificar botones, campos, badges, vacíos, carga y error.
5. No alterar IndexedDB, modelos ni datos de demostración del Dashboard.
