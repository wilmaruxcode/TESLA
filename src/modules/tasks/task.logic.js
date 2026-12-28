export const TASK_STATUSES = [
  { id: "pending", label: "Pendiente" },
  { id: "in_progress", label: "En curso" },
  { id: "completed", label: "Completada" },
];

export const TASK_PRIORITIES = [
  { id: "low", label: "Baja" },
  { id: "normal", label: "Normal" },
  { id: "high", label: "Alta" },
];

export const DISPLAY_STATUSES = [
  ...TASK_STATUSES,
  { id: "overdue", label: "Vencida" },
];

const STATUS_IDS = new Set(TASK_STATUSES.map((status) => status.id));
const PRIORITY_IDS = new Set(TASK_PRIORITIES.map((priority) => priority.id));

export function emptyTaskDraft() {
  return {
    title: "",
    description: "",
    priority: "normal",
    status: "pending",
    dueDate: "",
    projectId: "",
  };
}

export function todayIso(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDisplayDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate ?? "");
  if (!match) {
    return "";
  }

  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function statusLabel(statusId) {
  return DISPLAY_STATUSES.find((status) => status.id === statusId)?.label ?? "Pendiente";
}

export function priorityLabel(priorityId) {
  return TASK_PRIORITIES.find((priority) => priority.id === priorityId)?.label ?? "Normal";
}

export function displayStatus(task, today = todayIso()) {
  if (task.status !== "completed" && task.dueDate && task.dueDate < today) {
    return "overdue";
  }

  return task.status;
}

export function validateTaskDraft(draft) {
  const title = String(draft.title ?? "").trim();

  if (!title) {
    return { ok: false, message: "Debe ingresar un título para la tarea" };
  }

  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate ?? "") ? draft.dueDate : null;
  const rawProjectId = String(draft.projectId ?? "").trim();
  const projectId = rawProjectId === "" ? null : rawProjectId;

  return {
    ok: true,
    value: {
      title,
      description: String(draft.description ?? "").trim(),
      priority: PRIORITY_IDS.has(draft.priority) ? draft.priority : "normal",
      status: STATUS_IDS.has(draft.status) ? draft.status : "pending",
      dueDate,
      projectId,
      categoryId: null,
    },
  };
}

export function filterTasks(tasks, filters, today = todayIso()) {
  return tasks.filter((task) => {
    const visibleStatus = displayStatus(task, today);
    const statusOk = filters.status === "all" || visibleStatus === filters.status;
    const priorityOk = filters.priority === "all" || task.priority === filters.priority;
    const projectOk =
      filters.project === "all" ||
      (filters.project === "none" && !task.projectId) ||
      (filters.project !== "all" &&
        filters.project !== "none" &&
        task.projectId === filters.project);
    const categoryOk = filters.category === "all" || (filters.category === "none" && !task.categoryId);
    return statusOk && priorityOk && projectOk && categoryOk;
  });
}

export function compareTasks(left, right) {
  if (left.dueDate && right.dueDate && left.dueDate !== right.dueDate) {
    return left.dueDate < right.dueDate ? -1 : 1;
  }

  if (left.dueDate && !right.dueDate) {
    return -1;
  }

  if (!left.dueDate && right.dueDate) {
    return 1;
  }

  return left.title.localeCompare(right.title, "es");
}
