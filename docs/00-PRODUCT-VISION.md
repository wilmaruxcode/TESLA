# Visión del producto

## Contexto y problema

En entornos profesionales de ingeniería o técnicos, es clave organizar proyectos y tareas de forma eficiente. TESLA nace como herramienta de productividad personal/profesional: un panel de control completo para planificar y monitorear el trabajo diario. El objetivo es demostrar habilidades de desarrollo (por el hijo) y crear una solución real que el padre pueda usar.

## Usuarios objetivo

- **Usuario principal:** el desarrollador (hijo) y su padre (profesional técnico) utilizarán la app. Se asume que tienen conocimientos básicos de computación y valoran herramientas elegantes, precisas y funcionales.
- **Entorno de uso:** escritorio de oficina o laboratorio, con pantalla grande y ratón/teclado. También debe ser usable en tablets/móviles.

## Objetivos del producto

- Centralizar en un dashboard el estado de proyectos y tareas (pendientes, completadas, próximas actividades).
- Gestionar tareas y proyectos con niveles de prioridad, fechas de vencimiento y estado (pendiente, en curso, completada, vencida).
- Proveer un calendario visual (mensual/semanal) de eventos y plazos.
- Tomar notas rápidas. En V1 las notas son independientes; la asociación opcional a proyectos o tareas queda para una extensión futura.
- Ofrecer estadísticas y gráficos reales de productividad (por ejemplo, porcentaje de tareas cumplidas, progreso de proyectos) usando Chart.js.
- Almacenarse localmente sin servidor (fase 1). Los datos deben persistir al cerrar el navegador (IndexedDB).

## Alcance

- **Funcionalidades:** Dashboard, CRUD de Tareas y Proyectos, Calendario, Notas, Estadísticas y Configuración (exportar/importar datos JSON y gestionar el catálogo global de categorías). Tareas y proyectos pueden tener cero o una categoría global. Esas categorías son independientes: una tarea no hereda la categoría de su proyecto. Al eliminar una categoría en uso, las tareas y los proyectos se conservan y quedan sin esa categoría.
- **UI/UX:** Centro de control tecnológico e industrial. Tema oscuro con grafito, azul eléctrico (`#38BDF8`) para acciones y estados activos, y amarillo rayo (`#FACC15`) para destacados y alertas no críticas. Tipografía técnica (Inter + IBM Plex Mono). Interfaz clara, precisa y profesional. El detalle está en `docs/04-DESIGN-SYSTEM.md`.
- **Plataforma:** Aplicación web SPA (Single Page App), responsive (desktop/mobile).

## No-objetivos

- No se implementará multiusuario, cuentas o sincronización en la nube en la primera versión.
- No es un juego ni una simulación; solo una herramienta de gestión realista.
- No se integrarán APIs externas (como calendarios en línea) en V1.
- No se requiere servidor backend ni base de datos remota inicialmente.
- No se imita el logotipo, la identidad gráfica ni el diseño comercial de Tesla, Inc.

## Supuestos

- Los usuarios prefieren interfaces oscuras profesionales.
- Se dispone de navegadores modernos (Chrome, Firefox, Edge recientes).
- El volumen de datos será moderado (p.ej. <100 proyectos, <1000 tareas).
- Las tareas críticas se basan en fechas locales (uso de fechas ISO estandarizadas).
- La interfaz muestra fechas como `DD/MM/YYYY` y hora en formato 24 h.
