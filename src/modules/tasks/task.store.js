import {
  create as createRecord,
  deleteTask as deleteRecord,
  getAll,
  getById,
  update as updateRecord,
} from "../../db/task.repository.js";

let cache = [];
let loadGeneration = 0;
let mutationGeneration = 0;

function cloneTasks(tasks) {
  return tasks.map((task) => ({ ...task }));
}

function markMutation() {
  mutationGeneration += 1;
}

export function listTasks() {
  return cloneTasks(cache);
}

export async function loadTasks() {
  const generation = ++loadGeneration;
  const mutationsAtStart = mutationGeneration;
  const tasks = await getAll();

  if (generation !== loadGeneration) {
    return listTasks();
  }

  if (mutationsAtStart !== mutationGeneration) {
    return loadTasks();
  }

  cache = cloneTasks(tasks);
  return listTasks();
}

export async function createTask(value) {
  const task = {
    ...value,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const stored = await createRecord(task);
  cache = [...cache, stored];
  markMutation();
  return { ...stored };
}

export async function updateTask(id, value) {
  const current = cache.find((task) => task.id === id) ?? (await getById(id));

  if (!current) {
    return null;
  }

  const stored = await updateRecord({
    ...current,
    ...value,
    id: current.id,
    createdAt: current.createdAt,
  });

  if (!stored) {
    return null;
  }

  cache = cache.map((task) => (task.id === id ? stored : task));
  markMutation();
  return { ...stored };
}

export async function deleteTask(id) {
  const removed = await deleteRecord(id);

  if (!removed) {
    return false;
  }

  cache = cache.filter((task) => task.id !== id);
  markMutation();
  return true;
}

export function resetTaskCache() {
  cache = [];
  loadGeneration = 0;
  mutationGeneration = 0;
}
