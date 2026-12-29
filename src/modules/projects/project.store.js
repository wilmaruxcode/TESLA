import {
  create as createRecord,
  deleteProjectAndUnlinkTasks,
  getAll,
  getById,
  update as updateRecord,
} from "../../db/project.repository.js";

let cache = [];
let loadGeneration = 0;
let mutationGeneration = 0;

function cloneProjects(projects) {
  return projects.map((project) => ({ ...project }));
}

function markMutation() {
  mutationGeneration += 1;
}

export function listProjects() {
  return cloneProjects(cache);
}

export async function loadProjects() {
  const generation = ++loadGeneration;
  const mutationsAtStart = mutationGeneration;
  const projects = await getAll();

  if (generation !== loadGeneration) {
    return listProjects();
  }

  if (mutationsAtStart !== mutationGeneration) {
    return loadProjects();
  }

  cache = cloneProjects(projects);
  return listProjects();
}

export async function createProject(value) {
  const project = {
    ...value,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const stored = await createRecord(project);
  cache = [...cache, stored].sort((left, right) => left.name.localeCompare(right.name, "es"));
  markMutation();
  return { ...stored };
}

export async function updateProject(id, value) {
  const current = cache.find((project) => project.id === id) ?? (await getById(id));

  if (!current) {
    return null;
  }

  const stored = await updateRecord({
    ...current,
    ...value,
    id: current.id,
    createdAt: current.createdAt,
    categoryId: Object.hasOwn(value, "categoryId")
      ? value.categoryId || null
      : (current.categoryId ?? null),
  });

  if (!stored) {
    return null;
  }

  cache = cache
    .map((project) => (project.id === id ? stored : project))
    .sort((left, right) => left.name.localeCompare(right.name, "es"));
  markMutation();
  return { ...stored };
}

export async function removeProject(id) {
  const result = await deleteProjectAndUnlinkTasks(id);

  if (!result) {
    return null;
  }

  cache = cache.filter((project) => project.id !== id);
  markMutation();
  return result;
}

export function resetProjectCache() {
  cache = [];
  loadGeneration = 0;
  mutationGeneration = 0;
}