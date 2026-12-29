# Sistema de diseño de TESLA

Este documento describe el sistema visual implementado. La especificación histórica de identidad permanece en `docs/04-DESIGN-SYSTEM.md`. Los tokens viven en `src/styles/tokens.css`.

## Identidad

TESLA es un centro de control técnico: grafito, azul eléctrico y amarillo rayo. El naranja `#F59E0B` no es color de marca.

## Tokens

### Color (tema oscuro)

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-primary` | `#38BDF8` | Acción, selección, foco |
| `--color-primary-hover` | `#0EA5E9` | Hover de acción |
| `--color-secondary` | `#FACC15` | Destacado no crítico |
| `--color-background` | `#15191D` | Lienzo |
| `--color-surface` | `#20262C` | Paneles |
| `--color-surface-elevated` | `#30363C` | Controles y filas |
| `--color-border` | `#41474D` | Separadores |
| `--color-text-primary` | `#F2F4F5` | Texto principal |
| `--color-text-secondary` | `#A5ADB5` | Texto secundario |
| `--color-success` | `#69C18D` | Completado |
| `--color-danger` | `#E16D68` | Error / vencido |
| `--color-info` | `#69A9D9` | Información |
| `--color-on-primary` | `#15191D` | Texto sobre azul o amarillo |

`--color-accent` es alias de `--color-primary`.

### Tema claro

| Token | Valor |
| --- | --- |
| Fondo | `#EEF1F3` |
| Superficie | `#FFFFFF` |
| Superficie elevada | `#F6F8F9` |
| Borde | `#C5CCD3` |
| Texto principal | `#15191D` |
| Texto secundario | `#3F4A54` |
| Foco / enlace | `#0369A1` |

El azul de marca se mantiene en botones primarios con texto `#15191D`. Enlaces y anillos de foco usan `#0369A1` para cumplir 3:1 sobre blanco.

### Tipografía

- Inter: interfaz y contenido.
- IBM Plex Mono: métricas, fechas técnicas, atajos.

| Rol | Tamaño | Peso |
| --- | --- | --- |
| Título de página | 20px | 600 |
| Título de sección | 16px | 600 |
| Cuerpo | 14px | 400 |
| Meta / label | 12–13px | 500 |
| Métrica | 22px mono | 500 |

### Espaciado y forma

- Escala: 4, 8, 12, 16, 24, 32.
- Radio: 4px controles, 8px paneles.
- Elevación: borde 1px; sin sombras de color.
- Foco: anillo 2px con offset 2px.

## Componentes

- **Botones:** primario, secundario, peligro. Altura mínima 36px en escritorio, 40px táctil.
- **Búsqueda global:** paleta con `Ctrl/Cmd + K`, resultados reales de tareas, proyectos, notas y eventos.
- **Campos:** label visible, fondo elevado, borde, foco azul.
- **Badges:** prioridad y estado con texto.
- **Navegación:** ítem compacto, activo con barra e icono en acento.
- **Listas:** filas compactas con metadatos.
- **Modales y paleta:** overlay, diálogo, Escape, foco contenido.
- **Vacíos, carga y error:** texto explícito; el color no es la única señal.
- **Métricas:** valor mono + etiqueta.

## Accesibilidad

WCAG 2.2 AA. Sin texto claro sobre azul o amarillo. `prefers-reduced-motion` anula transiciones. Estados con texto.

## Microinteracciones

Hover 150ms, overlays 180–220ms. Feedback de guardado y confirmaciones existentes se conservan.
