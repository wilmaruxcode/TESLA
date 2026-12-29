import {
  create as createRecord,
  deleteNote as deleteRecord,
  getAll,
  getById,
  update as updateRecord,
} from "../../db/note.repository.js";

let cache = [];
let loadGeneration = 0;
let mutationGeneration = 0;

function cloneNotes(notes) {
  return notes.map((note) => ({ ...note }));
}

function markMutation() {
  mutationGeneration += 1;
}

export function listNotes() {
  return cloneNotes(cache);
}

export async function loadNotes() {
  const generation = ++loadGeneration;
  const mutationsAtStart = mutationGeneration;
  const notes = await getAll();

  if (generation !== loadGeneration || mutationsAtStart !== mutationGeneration) {
    return generation !== loadGeneration ? listNotes() : loadNotes();
  }

  cache = cloneNotes(notes);
  return listNotes();
}

export async function createNote(value) {
  const now = new Date().toISOString();
  const note = {
    ...value,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  const stored = await createRecord(note);
  cache = [stored, ...cache].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  markMutation();
  return { ...stored };
}

export async function updateNote(id, value) {
  const current = cache.find((item) => item.id === id) ?? (await getById(id));
  if (!current) {
    return null;
  }

  const stored = await updateRecord({
    ...current,
    ...value,
    id: current.id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  });

  if (!stored) {
    return null;
  }

  cache = cache
    .map((item) => (item.id === id ? stored : item))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  markMutation();
  return { ...stored };
}

export async function removeNote(id) {
  const removed = await deleteRecord(id);
  if (!removed) {
    return null;
  }

  cache = cache.filter((item) => item.id !== id);
  markMutation();
  return removed;
}

export function resetNoteCache() {
  cache = [];
  loadGeneration = 0;
  mutationGeneration = 0;
}