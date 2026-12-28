import {
  PROJECT_STORE,
  TASK_STORE,
  runProjectTransaction,
  runStoresTransaction,
} from "./database.js";
import {
  assertUniqueProjectName,
  DuplicateProjectNameError,
  toStoredProject,
} from "./project.storage.js";
import { normalizeProjectNameForComparison } from "../modules/projects/project.logic.js";
import { getByProjectId, toStoredTask } from "./task.repository.js";

export { DuplicateProjectNameError, toStoredProject } from "./project.storage.js";
export { normalizeProjectNameForComparison };

function cloneProject(project) {
  return project ? { ...project } : null;
}

async function readAllProjects(store, requestToPromise) {
  const rows = await requestToPromise(store.getAll(), {
    error: "No se pudieron leer los proyectos.",
  });

  return rows.map((row) => cloneProject(row));
}

async function assertNameAvailable(store, name, excludeId, requestToPromise) {
  const projects = await readAllProjects(store, requestToPromise);
  const check = assertUniqueProjectName(name, projects, excludeId);

  if (!check.ok) {
    throw new DuplicateProjectNameError(check.message);
  }
}

export async function getAll() {
  return runProjectTransaction("readonly", async (store, requestToPromise) =>
    readAllProjects(store, requestToPromise),
  );
}

export async function getById(id) {
  const project = await runProjectTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(id), {
      error: "No se pudo leer el proyecto.",
    }),
  );

  return cloneProject(project ?? null);
}

export async function create(project) {
  const stored = toStoredProject(project);

  try {
    await runProjectTransaction("readwrite", async (store, requestToPromise) => {
      await assertNameAvailable(store, stored.name, null, requestToPromise);
      await requestToPromise(store.add(stored), {
        error: "No se pudo crear el proyecto.",
        constraint: "Ya existe un proyecto con ese nombre.",
      });
    });
  } catch (error) {
    if (error?.name === "DuplicateProjectNameError") {
      throw error;
    }

    if (error?.cause?.name === "ConstraintError" || error?.message?.includes("nombre")) {
      throw new DuplicateProjectNameError();
    }

    throw error;
  }

  return cloneProject(stored);
}

export async function update(project) {
  const stored = toStoredProject(project);

  const updated = await runProjectTransaction("readwrite", async (store, requestToPromise) => {
    const existing = await requestToPromise(store.get(stored.id), {
      error: "No se pudo leer el proyecto.",
    });

    if (!existing) {
      return null;
    }

    await assertNameAvailable(store, stored.name, stored.id, requestToPromise);

    await requestToPromise(store.put(stored), {
      error: "No se pudo actualizar el proyecto.",
      constraint: "Ya existe un proyecto con ese nombre.",
    });

    return stored;
  });

  return cloneProject(updated);
}

export async function countTasksByProjectId(projectId) {
  const tasks = await getTasksByProjectId(projectId);
  return tasks.length;
}

export async function getTasksByProjectId(projectId) {
  return getByProjectId(projectId);
}

export async function deleteProjectAndUnlinkTasks(projectId) {
  return runStoresTransaction([PROJECT_STORE, TASK_STORE], "readwrite", async (stores, requestToPromise) => {
    const project = await requestToPromise(stores[PROJECT_STORE].get(projectId), {
      error: "No se pudo leer el proyecto.",
    });

    if (!project) {
      return null;
    }

    const linked = await requestToPromise(
      stores[TASK_STORE].index("projectId").getAll(projectId),
      { error: "No se pudieron leer las tareas del proyecto." },
    );

    await requestToPromise(stores[PROJECT_STORE].delete(projectId), {
      error: "No se pudo eliminar el proyecto.",
    });

    for (const task of linked) {
      const next = toStoredTask({ ...task, projectId: null });
      await requestToPromise(stores[TASK_STORE].put(next), {
        error: "No se pudo desvincular una tarea del proyecto.",
      });
    }

    return {
      project: cloneProject(project),
      unlinkedCount: linked.length,
    };
  });
}

export function isNormalizedNameDuplicate(left, right) {
  return normalizeProjectNameForComparison(left) === normalizeProjectNameForComparison(right);
}