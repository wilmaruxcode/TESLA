import { loadEvents } from "../modules/events/event.store.js";
import { loadNotes } from "../modules/notes/note.store.js";
import { loadProjects } from "../modules/projects/project.store.js";
import { loadCategories } from "../modules/settings/category.store.js";
import { loadTasks } from "../modules/tasks/task.store.js";

/**
 * Tras mutaciones que afectan tareas y proyectos (eliminar proyecto, reasignar, etc.),
 * recarga ambas cachés respetando loadGeneration/mutationGeneration de cada store.
 */
export async function refreshTasksAndProjects() {
  await Promise.all([loadTasks(), loadProjects()]);
}

export async function refreshAllCaches() {
  await Promise.all([loadTasks(), loadProjects(), loadEvents(), loadNotes(), loadCategories()]);
}