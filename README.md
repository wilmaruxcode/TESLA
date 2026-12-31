# TESLA – Productivity & Management System

TESLA es una aplicación web de productividad y gestión profesional, diseñada para uso personal/profesional. Sus módulos incluyen Dashboard, Tareas, Proyectos, Calendario, Notas, Estadísticas y Configuración. TESLA se desarrolla con HTML5, CSS3 y JavaScript moderno, compilado con Vite (herramienta de desarrollo rápida). Esto permite un servidor de desarrollo veloz y recarga instantánea de cambios.

Para el almacenamiento de datos se utiliza IndexedDB (API de almacenamiento en el navegador): IndexedDB es una API de bajo nivel para el almacenamiento de cantidades significativas de datos estructurados en el cliente. Esto nos permite guardar tareas, proyectos, notas, etc. localmente sin servidor. Los gráficos e informes se implementarán con Chart.js, una biblioteca open-source basada en Canvas, con 8 tipos de gráficos personalizables y diseño responsive.

La identidad visual vigente es TESLA — Pixel Automaton: negro profundo, placas de acero, blanco armadura, azul energético para actividad, oro tecnológico en detalles especiales y pixel art futurista como lenguaje complementario. El sistema implementado, las citas históricas verificadas y la paleta clara están en `docs/DESIGN-SYSTEM.md`. La especificación histórica permanece en `docs/04-DESIGN-SYSTEM.md`. TESLA es una marca propia y no imita la identidad comercial de Tesla, Inc.

Para abrir TESLA en Chrome, ejecuta `npm run dev` y entra en `http://127.0.0.1:5173/`. No abras `index.html` como archivo: Chrome no ejecuta así los módulos de la aplicación.

El código fuente se organiza de forma modular en `src/` (capas Core, Módulos, Base de datos, Componentes, Estilos). Todos los módulos persisten en IndexedDB (`tesla`, versión 3). La búsqueda global se abre con el control del encabezado o con `Ctrl/Cmd + K`. Se controla con Git/GitHub y se puede desplegar como sitio estático (p.ej. en Vercel). En `docs/` están los documentos de visión, requisitos, arquitectura, modelo de datos, diseño, plan de pruebas y roadmap.
