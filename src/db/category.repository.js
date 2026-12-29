import {
  CATEGORY_STORE,
  PROJECT_STORE,
  TASK_STORE,
  runCategoryTransaction,
  runStoresTransaction,
} from "./database.js";
import { normalizeCategoryName } from "../modules/settings/category.logic.js";

export class DuplicateCategoryNameError extends Error {
  constructor(message = "Ya existe una categoría con ese nombre.") {
    super(message);
    this.name = "DuplicateCategoryNameError";
  }
}

function cloneCategory(category) {
  return category ? { ...category } : null;
}

export function toStoredCategory(category) {
  if (!category || typeof category.id !== "string" || !category.id) {
    throw new Error("La categoría necesita un identificador estable.");
  }

  const name = String(category.name ?? "").trim();
  if (!name) {
    throw new Error("El nombre de la categoría es obligatorio.");
  }

  return { id: category.id, name };
}

async function readAll(store, requestToPromise) {
  return requestToPromise(store.getAll(), { error: "No se pudieron leer las categorías." });
}

async function assertUniqueName(store, name, excludeId, requestToPromise) {
  const categories = await readAll(store, requestToPromise);
  const normalized = normalizeCategoryName(name);

  for (const category of categories) {
    if (excludeId && category.id === excludeId) {
      continue;
    }

    if (normalizeCategoryName(category.name) === normalized) {
      throw new DuplicateCategoryNameError();
    }
  }
}

export async function getAll() {
  const categories = await runCategoryTransaction("readonly", readAll);
  return categories.map((category) => cloneCategory(category)).sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export async function getById(id) {
  const category = await runCategoryTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(id), { error: "No se pudo leer la categoría." }),
  );

  return cloneCategory(category ?? null);
}

export async function create(category) {
  const stored = toStoredCategory(category);

  await runCategoryTransaction("readwrite", async (store, requestToPromise) => {
    await assertUniqueName(store, stored.name, null, requestToPromise);
    await requestToPromise(store.add(stored), {
      error: "No se pudo crear la categoría.",
      constraint: "Ya existe una categoría con ese nombre.",
    });
  });

  return cloneCategory(stored);
}

export async function update(category) {
  const stored = toStoredCategory(category);

  const updated = await runCategoryTransaction("readwrite", async (store, requestToPromise) => {
    const existing = await requestToPromise(store.get(stored.id), {
      error: "No se pudo leer la categoría.",
    });

    if (!existing) {
      return null;
    }

    await assertUniqueName(store, stored.name, stored.id, requestToPromise);
    await requestToPromise(store.put(stored), {
      error: "No se pudo actualizar la categoría.",
      constraint: "Ya existe una categoría con ese nombre.",
    });

    return stored;
  });

  return cloneCategory(updated);
}

export async function deleteCategoryAndUnlink(categoryId) {
  return runStoresTransaction(
    [CATEGORY_STORE, TASK_STORE, PROJECT_STORE],
    "readwrite",
    async (stores, requestToPromise) => {
      const category = await requestToPromise(stores[CATEGORY_STORE].get(categoryId), {
        error: "No se pudo leer la categoría.",
      });

      if (!category) {
        return null;
      }

      const tasks = await requestToPromise(
        stores[TASK_STORE].index("categoryId").getAll(categoryId),
        { error: "No se pudieron leer las tareas de la categoría." },
      );

      const projects = await requestToPromise(
        stores[PROJECT_STORE].index("categoryId").getAll(categoryId),
        { error: "No se pudieron leer los proyectos de la categoría." },
      );

      await requestToPromise(stores[CATEGORY_STORE].delete(categoryId), {
        error: "No se pudo eliminar la categoría.",
      });

      for (const task of tasks) {
        const next = { ...task, categoryId: null };
        await requestToPromise(stores[TASK_STORE].put(next), {
          error: "No se pudo desvincular una tarea de la categoría.",
        });
      }

      for (const project of projects) {
        const next = { ...project, categoryId: null };
        await requestToPromise(stores[PROJECT_STORE].put(next), {
          error: "No se pudo desvincular un proyecto de la categoría.",
        });
      }

      return {
        category: cloneCategory(category),
        unlinkedTasks: tasks.length,
        unlinkedProjects: projects.length,
      };
    },
  );
}