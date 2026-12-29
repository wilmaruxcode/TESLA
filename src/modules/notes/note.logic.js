export function emptyNoteDraft() {
  return {
    title: "",
    content: "",
    projectId: "",
    taskId: "",
  };
}

export function validateNoteDraft(draft) {
  const title = String(draft.title ?? "").trim();

  if (!title) {
    return { ok: false, message: "El título de la nota es obligatorio." };
  }

  const projectId = String(draft.projectId ?? "").trim();
  const taskId = String(draft.taskId ?? "").trim();

  if (projectId && taskId) {
    return { ok: false, message: "Selecciona solo un vínculo: proyecto o tarea." };
  }

  return {
    ok: true,
    value: {
      title,
      content: String(draft.content ?? ""),
      projectId: projectId || null,
      taskId: taskId || null,
    },
  };
}

export function filterNotes(notes, query) {
  const term = String(query ?? "").trim().toLocaleLowerCase("es");

  if (!term) {
    return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  return notes
    .filter((note) => {
      const haystack = `${note.title}\n${note.content}`.toLocaleLowerCase("es");
      return haystack.includes(term);
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function formatNoteTimestamp(iso) {
  if (!iso) {
    return "";
  }

  const date = new Date(iso);
  return date.toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
}