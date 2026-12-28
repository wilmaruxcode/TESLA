import { loadProjects } from "../modules/projects/project.store.js";
import { loadTasks } from "../modules/tasks/task.store.js";

/**
 * Tras mutaciones que afectan tareas y proyectos (eliminar proyecto, reasignar, etc.),
 * recarga ambas cachés respetando loadGeneration/mutationGeneration de cada store.
 */
export async function refreshTasksAndProjects() {
  await Promise.all([loadTasks(), loadProjects()]);
}