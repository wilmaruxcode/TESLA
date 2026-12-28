# TESLA – Productivity & Management System

TESLA es una aplicación web de productividad y gestión profesional, diseñada para uso personal/profesional. Sus módulos incluyen Dashboard, Tareas, Proyectos, Calendario, Notas, Estadísticas y Configuración. TESLA se desarrolla con HTML5, CSS3 y JavaScript moderno, compilado con Vite (herramienta de desarrollo rápida). Esto permite un servidor de desarrollo veloz y recarga instantánea de cambios.

Para el almacenamiento de datos se utiliza IndexedDB (API de almacenamiento en el navegador): IndexedDB es una API de bajo nivel para el almacenamiento de cantidades significativas de datos estructurados en el cliente. Esto nos permite guardar tareas, proyectos, notas, etc. localmente sin servidor. Los gráficos e informes se implementarán con Chart.js, una biblioteca open-source basada en Canvas, con 8 tipos de gráficos personalizables y diseño responsive.

La identidad visual es propia de TESLA: centro de control tecnológico e industrial, con grafito, azul eléctrico (`#38BDF8`) y amarillo rayo (`#FACC15`). La especificación completa está en `docs/04-DESIGN-SYSTEM.md`. TESLA es una marca propia y no imita la identidad comercial de Tesla, Inc.

El código fuente se organiza de forma modular en `src/` (capas Core, Módulos, Base de datos, Componentes, Estilos). Los módulos de **Tareas** y **Proyectos** persisten en IndexedDB (`tesla`, versión 2). Se controlará con Git/GitHub y se desplegará como sitio estático (p.ej. en Vercel). En `docs/` están los documentos de visión, requisitos, arquitectura, modelo de datos, diseño, plan de pruebas y roadmap; el cierre del Hito 5 está en `docs/HITO-5-ESTADO.md`. Siguiendo esta guía, cualquier colaborador (o el agente Cursor) puede entender el alcance, la arquitectura y los siguientes pasos.
