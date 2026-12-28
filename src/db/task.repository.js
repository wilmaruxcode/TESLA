import { PROJECT_STORE, TASK_STORE, runStoresTransaction, runTaskTransaction } from "./database.js";

const STORED_STATUSES = new Set(["pending", "in_progress", "completed"]);
const STORED_PRIORITIES = new Set(["low", "normal", "high"]);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function cloneTask(task) {
  return task ? { ...task } : null;
}

function normalizeDueDate(dueDate) {
  if (dueDate == null || dueDate === "") {
    return null;
  }

  if (typeof dueDate !== "string" || !DATE_PATTERN.test(dueDate)) {
    throw new Error("La fecha de vencimiento debe usar el formato YYYY-MM-DD.");
  }

  return dueDate;
}

export function toStoredTask(task) {
  if (!task || typeof task.id !== "string" || !task.id) {
    throw new Error("La tarea necesita un identificador estable.");
  }

  if (!STORED_STATUSES.has(task.status)) {
    throw new Error("El estado de la tarea no se puede almacenar.");
  }

  if (!STORED_PRIORITIES.has(task.priority)) {
    throw new Error("La prioridad de la tarea no es válida.");
  }

  const projectId = task.projectId ?? null;

  return {
    id: task.id,
    title: String(task.title ?? ""),
    description: String(task.description ?? ""),
    priority: task.priority,
    status: task.status,
    dueDate: normalizeDueDate(task.dueDate),
    projectId: projectId === "" ? null : projectId,
    categoryId: task.categoryId ?? null,
    createdAt: String(task.createdAt ?? ""),
  };
}

async function assertProjectExistsIfNeeded(stored, stores, requestToPromise) {
  if (!stored.projectId) {
    return;
  }

  const project = await requestToPromise(stores[PROJECT_STORE].get(stored.projectId), {
    error: "No se pudo verificar el proyecto de la tarea.",
  });

  if (!project) {
    throw new Error("El proyecto seleccionado no existe.");
  }
}

async function writeTask(stored, mode, stores, requestToPromise) {
  const taskStore = stores[TASK_STORE];
  const request =
    mode === "add"
      ? requestToPromise(taskStore.add(stored), { error: "No se pudo crear la tarea." })
      : requestToPromise(taskStore.put(stored), { error: "No se pudo actualizar la tarea." });

  await request;
  return cloneTask(stored);
}

async function persistTask(stored, mode) {
  if (!stored.projectId) {
    return runTaskTransaction("readwrite", async (store, requestToPromise) =>
      writeTask(stored, mode, { [TASK_STORE]: store }, requestToPromise),
    );
  }

  return runStoresTransaction([PROJECT_STORE, TASK_STORE], "readwrite", async (stores, requestToPromise) => {
    await assertProjectExistsIfNeeded(stored, stores, requestToPromise);
    return writeTask(stored, mode, stores, requestToPromise);
  });
}

export async function getAll() {
  const tasks = await runTaskTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.getAll(), {
      error: "No se pudieron leer las tareas.",
    }),
  );

  return tasks.map((task) => cloneTask(task));
}

export async function getById(id) {
  const task = await runTaskTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(id), {
      error: "No se pudo leer la tarea.",
    }),
  );

  return cloneTask(task ?? null);
}

export async function getByProjectId(projectId) {
  const tasks = await runTaskTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.index("projectId").getAll(projectId), {
      error: "No se pudieron leer las tareas del proyecto.",
    }),
  );

  return tasks.map((task) => cloneTask(task));
}

export async function create(task) {
  const stored = toStoredTask(task);
  return persistTask(stored, "add");
}

export async function update(task) {
  const stored = toStoredTask(task);

  const existing = await getById(stored.id);
  if (!existing) {
    return null;
  }

  return persistTask(stored, "put");
}

export async function deleteTask(id) {
  const existing = await getById(id);

  if (!existing) {
    return false;
  }

  await runTaskTransaction("readwrite", (store, requestToPromise) =>
    requestToPromise(store.delete(id), {
      error: "No se pudo eliminar la tarea.",
    }),
  );

  return true;
}

export async function setTaskProjectId(taskId, projectId) {
  const nextProjectId = projectId === "" || projectId == null ? null : projectId;

  return runStoresTransaction([PROJECT_STORE, TASK_STORE], "readwrite", async (stores, requestToPromise) => {
    const existing = await requestToPromise(stores[TASK_STORE].get(taskId), {
      error: "No se pudo leer la tarea.",
    });

    if (!existing) {
      return null;
    }

    if (nextProjectId) {
      const project = await requestToPromise(stores[PROJECT_STORE].get(nextProjectId), {
        error: "No se pudo verificar el proyecto.",
      });

      if (!project) {
        throw new Error("El proyecto seleccionado no existe.");
      }
    }

    const stored = toStoredTask({ ...existing, projectId: nextProjectId });
    await requestToPromise(stores[TASK_STORE].put(stored), {
      error: "No se pudo actualizar la relación de la tarea.",
    });

    return cloneTask(stored);
  });
}