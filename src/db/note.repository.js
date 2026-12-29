import {
  NOTE_STORE,
  PROJECT_STORE,
  TASK_STORE,
  runNoteTransaction,
  runStoresTransaction,
} from "./database.js";

function cloneNote(note) {
  return note ? { ...note } : null;
}

function normalizeLink(value) {
  const raw = value == null || value === "" ? null : String(value);
  return raw;
}

export function toStoredNote(note) {
  if (!note || typeof note.id !== "string" || !note.id) {
    throw new Error("La nota necesita un identificador estable.");
  }

  const title = String(note.title ?? "").trim();
  if (!title) {
    throw new Error("El título de la nota es obligatorio.");
  }

  const projectId = normalizeLink(note.projectId);
  const taskId = normalizeLink(note.taskId);

  if (projectId && taskId) {
    throw new Error("Una nota no puede estar vinculada a un proyecto y a una tarea a la vez.");
  }

  return {
    id: note.id,
    title,
    content: String(note.content ?? ""),
    projectId,
    taskId,
    createdAt: String(note.createdAt ?? ""),
    updatedAt: String(note.updatedAt ?? ""),
  };
}

async function assertLinks(stored, stores, requestToPromise) {
  if (stored.projectId) {
    const project = await requestToPromise(stores[PROJECT_STORE].get(stored.projectId), {
      error: "No se pudo verificar el proyecto de la nota.",
    });

    if (!project) {
      throw new Error("El proyecto asociado a la nota no existe.");
    }
  }

  if (stored.taskId) {
    const task = await requestToPromise(stores[TASK_STORE].get(stored.taskId), {
      error: "No se pudo verificar la tarea de la nota.",
    });

    if (!task) {
      throw new Error("La tarea asociada a la nota no existe.");
    }
  }
}

async function persistNote(stored, mode) {
  const needsLinks = Boolean(stored.projectId || stored.taskId);

  if (!needsLinks) {
    return runNoteTransaction("readwrite", async (store, requestToPromise) => {
      const request =
        mode === "add"
          ? requestToPromise(store.add(stored), { error: "No se pudo crear la nota." })
          : requestToPromise(store.put(stored), { error: "No se pudo actualizar la nota." });
      await request;
      return cloneNote(stored);
    });
  }

  return runStoresTransaction([NOTE_STORE, PROJECT_STORE, TASK_STORE], "readwrite", async (stores, requestToPromise) => {
    await assertLinks(stored, stores, requestToPromise);
    const noteStore = stores[NOTE_STORE];
    const request =
      mode === "add"
        ? requestToPromise(noteStore.add(stored), { error: "No se pudo crear la nota." })
        : requestToPromise(noteStore.put(stored), { error: "No se pudo actualizar la nota." });
    await request;
    return cloneNote(stored);
  });
}

export async function getAll() {
  const notes = await runNoteTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.getAll(), { error: "No se pudieron leer las notas." }),
  );

  return notes.map((note) => cloneNote(note));
}

export async function getById(id) {
  const note = await runNoteTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(id), { error: "No se pudo leer la nota." }),
  );

  return cloneNote(note ?? null);
}

export async function create(note) {
  return persistNote(note, "add");
}

export async function update(note) {
  const stored = toStoredNote(note);
  const updated = await persistNote(stored, "put");
  return updated;
}

export async function deleteNote(id) {
  return runNoteTransaction("readwrite", async (store, requestToPromise) => {
    const existing = await requestToPromise(store.get(id), { error: "No se pudo leer la nota." });

    if (!existing) {
      return null;
    }

    await requestToPromise(store.delete(id), { error: "No se pudo eliminar la nota." });
    return cloneNote(existing);
  });
}

export function clearInvalidLinks(note, { projectsById, tasksById }) {
  let projectId = note.projectId ?? null;
  let taskId = note.taskId ?? null;

  if (projectId && !projectsById.has(projectId)) {
    projectId = null;
  }

  if (taskId && !tasksById.has(taskId)) {
    taskId = null;
  }

  if (projectId && taskId) {
    taskId = null;
  }

  return { ...note, projectId, taskId };
}