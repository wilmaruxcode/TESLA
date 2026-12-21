# Workflow de Cursor

## Instrucciones iniciales para Cursor

1. **Leer documentación:** Al iniciar el desarrollo, lee detenidamente cada archivo en `docs/` (`00-PRODUCT-VISION.md`, `01-REQUIREMENTS.md`, etc.) en orden. Esto establece el contexto completo del producto.
2. **Planificación por hito:** Para cada nueva funcionalidad (basada en el `06-IMPLEMENTATION-ROADMAP.md`), escribe un plan paso a paso describiendo lo que vas a hacer. Ejemplo: “Implementar creación de tarea: (1) Escribir HTML del formulario, (2) Escribir JS para agregar a la DB, (3) Actualizar la lista en el DOM, (4) Validar campos”. Espera confirmación antes de escribir código.
3. **Implementar módulo completo:** Trabaja un módulo o sección a la vez. No avances a otro módulo hasta completar el actual. Cada commit debe corresponder a una pequeña tarea concreta (p.ej., “Agregar función de eliminar tarea en DB”).
4. **Verificar pruebas:** Después de implementar algo, ejecuta los tests pertinentes (unitarios si existen, o prueba manual). Usa la lista de la sección Test Plan. Asegúrate de que todos los criterios de aceptación se cumplen antes de avanzar.
5. **No reescrituras globales:** Evita cambios masivos en el repositorio. No modifiques la estructura o el estilo general sin discutirlo. Usa los componentes, clases y variables definidas.
6. **Documento de decisiones:** Si surge una duda (por ejemplo, cómo manejar un caso borde no especificado), agrega una entrada en `docs/DECISIONS.md` con la pregunta y posible solución, pero no la implementes sin confirmación.
7. **Comunicación constante:** Si el usuario pide confirmación (“¿desea tal funcionalidad?”) o tu planificación antes de codear, debes responder según la documentación. Si la doc no lo especifica, pregunta.
8. **Contexto persistente:** Mantén en mente el sistema de diseño y estándares. Refiérete a `04-DESIGN-SYSTEM.md` cuando apliques estilos. La identidad vigente es grafito, azul eléctrico y amarillo rayo; Lucide Outline es la única familia de iconos. Respeta las decisiones confirmadas en `DECISIONS.md`.

## Prompts de ejemplo

- **Al iniciar sesión:** “He leído los documentos de especificación de TESLA. ¿Qué funcionalidad quieres implementar primero?”
- **Planificando:** “Para el módulo de [Tareas/Proyectos/etc.], propongo estos pasos: … ¿Procedo?”
- **Después de codificar:** “He implementado [nueva funcionalidad]. Ahora realizaré las pruebas definidas.”

## Uso de git

Haz commits frecuentes con mensajes claros (“Añade validación de formulario de tarea”, “Gráficos de estadística con Chart.js”, etc.). Si surge un error grave, corrígelo antes del siguiente commit principal.

Sigue este workflow de forma disciplinada. La idea es que cada paso quede documentado y probado antes de pasar al siguiente. No avances sin leer bien y planificar.
