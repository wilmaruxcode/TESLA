import { runEventTransaction } from "./database.js";
import { parseIsoDate } from "../core/dates.js";

function cloneEvent(event) {
  return event ? { ...event } : null;
}

export function toStoredEvent(event) {
  if (!event || typeof event.id !== "string" || !event.id) {
    throw new Error("El evento necesita un identificador estable.");
  }

  const title = String(event.title ?? "").trim();
  if (!title) {
    throw new Error("El título del evento es obligatorio.");
  }

  const date = String(event.date ?? "").trim();
  if (!parseIsoDate(date)) {
    throw new Error("La fecha del evento debe usar YYYY-MM-DD.");
  }

  return {
    id: event.id,
    title,
    date,
    note: String(event.note ?? "").trim(),
  };
}

export async function getAll() {
  const events = await runEventTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.getAll(), { error: "No se pudieron leer los eventos." }),
  );

  return events.map((event) => cloneEvent(event));
}

export async function getById(id) {
  const event = await runEventTransaction("readonly", (store, requestToPromise) =>
    requestToPromise(store.get(id), { error: "No se pudo leer el evento." }),
  );

  return cloneEvent(event ?? null);
}

export async function create(event) {
  const stored = toStoredEvent(event);

  await runEventTransaction("readwrite", (store, requestToPromise) =>
    requestToPromise(store.add(stored), { error: "No se pudo crear el evento." }),
  );

  return cloneEvent(stored);
}

export async function update(event) {
  const stored = toStoredEvent(event);

  const updated = await runEventTransaction("readwrite", async (store, requestToPromise) => {
    const existing = await requestToPromise(store.get(stored.id), {
      error: "No se pudo leer el evento.",
    });

    if (!existing) {
      return null;
    }

    await requestToPromise(store.put(stored), { error: "No se pudo actualizar el evento." });
    return stored;
  });

  return cloneEvent(updated);
}

export async function deleteEvent(id) {
  return runEventTransaction("readwrite", async (store, requestToPromise) => {
    const existing = await requestToPromise(store.get(id), { error: "No se pudo leer el evento." });

    if (!existing) {
      return null;
    }

    await requestToPromise(store.delete(id), { error: "No se pudo eliminar el evento." });
    return cloneEvent(existing);
  });
}