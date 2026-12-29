import {
  create as createRecord,
  deleteCategoryAndUnlink,
  getAll,
  getById,
  update as updateRecord,
} from "../../db/category.repository.js";

let cache = [];
let loadGeneration = 0;
let mutationGeneration = 0;

function cloneCategories(categories) {
  return categories.map((category) => ({ ...category }));
}

function markMutation() {
  mutationGeneration += 1;
}

export function listCategories() {
  return cloneCategories(cache);
}

export async function loadCategories() {
  const generation = ++loadGeneration;
  const mutationsAtStart = mutationGeneration;
  const categories = await getAll();

  if (generation !== loadGeneration || mutationsAtStart !== mutationGeneration) {
    return generation !== loadGeneration ? listCategories() : loadCategories();
  }

  cache = cloneCategories(categories);
  return listCategories();
}

export async function createCategory(name) {
  const stored = await createRecord({ id: crypto.randomUUID(), name });
  cache = [...cache, stored].sort((a, b) => a.name.localeCompare(b.name, "es"));
  markMutation();
  return { ...stored };
}

export async function updateCategory(id, name) {
  const current = cache.find((item) => item.id === id) ?? (await getById(id));
  if (!current) {
    return null;
  }

  const stored = await updateRecord({ ...current, name });
  if (!stored) {
    return null;
  }

  cache = cache
    .map((item) => (item.id === id ? stored : item))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  markMutation();
  return { ...stored };
}

export async function removeCategory(id) {
  const result = await deleteCategoryAndUnlink(id);
  if (!result) {
    return null;
  }

  cache = cache.filter((item) => item.id !== id);
  markMutation();
  return result;
}

export function resetCategoryCache() {
  cache = [];
  loadGeneration = 0;
  mutationGeneration = 0;
}