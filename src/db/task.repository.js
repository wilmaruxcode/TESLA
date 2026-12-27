import { runTaskTransaction } from "./database.js";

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

  return {
    id: task.id,
    title: String(task.title ?? ""),
    description: String(task.description ?? ""),
    priority: task.priority,
    status: task.status,
    dueDate: normalizeDueDate(task.dueDate),
    projectId: task.projectId ?? null,
    categoryId: task.categoryId ?? null,
    createdAt: String(task.createdAt ?? ""),
  };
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

export async function create(task) {
  const stored = toStoredTask(task);

  await runTaskTransaction("readwrite", (store, requestToPromise) =>
    requestToPromise(store.add(stored), {
      error: "No se pudo crear la tarea.",
    }),
  );

  return cloneTask(stored);
}

export async function update(task) {
  const stored = toStoredTask(task);
  const existing = await getById(stored.id);

  if (!existing) {
    return null;
  }

  await runTaskTransaction("readwrite", (store, requestToPromise) =>
    requestToPromise(store.put(stored), {
      error: "No se pudo actualizar la tarea.",
    }),
  );

  return cloneTask(stored);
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
