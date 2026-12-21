# Instrucciones persistentes para el agente de desarrollo (Cursor)

- **Leer documentación:** Antes de codificar, lee toda la documentación en `docs/` (Visión, Requisitos, Arquitectura, etc.) para entender el producto completo. No omitas ningún archivo.
- **Planificar antes de implementar:** Por cada nueva funcionalidad, elabora un plan detallado (pasos a seguir) y solicita aprobación (p.ej. “Implementar CRUD de tareas: 1) crear interfaz, 2) agregar funciones CRUD, 3) integrar base de datos, 4) pruebas.”).
- **Módulo por módulo:** Trabaja en una funcionalidad completa a la vez (por ejemplo, primero el módulo de Tareas completo, luego Proyectos). Cada commit debe cubrir solo cambios relacionados con ese módulo.
- **Consistencia de diseño:** Sigue el Design System (`docs/04-DESIGN-SYSTEM.md`). La identidad oficial es grafito, azul eléctrico y amarillo rayo. No reintroduzcas el naranja `#F59E0B` como color de marca. Usa las variables CSS semánticas y los componentes definidos. La familia oficial de iconos es Lucide Outline. No agregues librerías de UI innecesarias.
- **Accesibilidad:** Cumple WCAG 2.2 nivel AA como mínimo. No comuniques estados solo mediante color. No uses texto blanco sobre azul eléctrico o amarillo rayo.
- **Pruebas constantes:** Después de cada cambio significativo, corre los tests (unitarios e integrados). Verifica que no aparezcan errores en consola y que los criterios de aceptación de los requisitos se cumplan.
- **No reescribir todo:** Evita cambios globales a gran escala. Modifica o amplía código existente de forma incremental. Si algo no está claro en la doc, pregunta antes de asumir.
- **Documentar decisiones:** Si surgen dudas o necesitas cambiar algo, anótalo en `docs/DECISIONS.md`. No tomes decisiones arbitrarias sobre características abiertas.
- **Comunicación con el usuario:** Si algún requisito no está claro o se contradice, consulta antes. El usuario está disponible para confirmar detalles.
- **Persistencia de contexto:** Mantén el contexto de trabajo. Cada sesión del agente debe recordar las instrucciones de este archivo (`AGENTS.md`) y del workflow (`docs/07-CURSOR-WORKFLOW.md`) hasta completar el proyecto.
