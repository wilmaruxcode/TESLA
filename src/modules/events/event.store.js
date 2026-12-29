import {
  create as createRecord,
  deleteEvent as deleteRecord,
  getAll,
  getById,
  update as updateRecord,
} from "../../db/event.repository.js";

let cache = [];
let loadGeneration = 0;
let mutationGeneration = 0;

function cloneEvents(events) {
  return events.map((event) => ({ ...event }));
}

function markMutation() {
  mutationGeneration += 1;
}

export function listEvents() {
  return cloneEvents(cache);
}

export async function loadEvents() {
  const generation = ++loadGeneration;
  const mutationsAtStart = mutationGeneration;
  const events = await getAll();

  if (generation !== loadGeneration || mutationsAtStart !== mutationGeneration) {
    return generation !== loadGeneration ? listEvents() : loadEvents();
  }

  cache = cloneEvents(events);
  return listEvents();
}

export async function createEvent(value) {
  const event = {
    ...value,
    id: crypto.randomUUID(),
  };

  const stored = await createRecord(event);
  cache = [...cache, stored].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "es"));
  markMutation();
  return { ...stored };
}

export async function updateEvent(id, value) {
  const current = cache.find((item) => item.id === id) ?? (await getById(id));
  if (!current) {
    return null;
  }

  const stored = await updateRecord({ ...current, ...value, id: current.id });
  if (!stored) {
    return null;
  }

  cache = cache
    .map((item) => (item.id === id ? stored : item))
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "es"));
  markMutation();
  return { ...stored };
}

export async function removeEvent(id) {
  const removed = await deleteRecord(id);
  if (!removed) {
    return null;
  }

  cache = cache.filter((item) => item.id !== id);
  markMutation();
  return removed;
}

export function resetEventCache() {
  cache = [];
  loadGeneration = 0;
  mutationGeneration = 0;
}