import { displayStatus, todayIso } from "../tasks/task.logic.js";

export const PROJECT_COLORS = [
  "#237FC1",
  "#43C8FF",
  "#D9B96E",
  "#AAB8C8",
  "#69C18D",
  "#E16D68",
];

const LEGACY_PROJECT_COLORS = ["#38BDF8", "#FACC15", "#69A9D9", "#A5ADB5"];

const COLOR_SET = new Set([...PROJECT_COLORS, ...LEGACY_PROJECT_COLORS]);

/**
 * Normaliza un nombre de proyecto para comparar unicidad:
 * recorta espacios exteriores y pasa a minúsculas (locale es).
 */
export function normalizeProjectNameForComparison(name) {
  return String(name ?? "").trim().toLocaleLowerCase("es");
}

export function emptyProjectDraft() {
  return {
    name: "",
    description: "",
    color: "",
    categoryId: "",
  };
}

export function readProjectFormDraft(form) {
  if (
    typeof HTMLFormElement === "undefined" ||
    !(form instanceof HTMLFormElement)
  ) {
    return emptyProjectDraft();
  }

  const data = new FormData(form);
  const color = String(data.get("color") ?? "");

  return {
    name: String(data.get("name") ?? ""),
    description: String(data.get("description") ?? ""),
    color,
    categoryId: String(data.get("categoryId") ?? ""),
  };
}

export function validateProjectColor(color) {
  if (color == null || color === "") {
    return { ok: true, value: null };
  }

  const value = String(color);
  if (!COLOR_SET.has(value)) {
    return { ok: false, message: "El color del proyecto no está permitido." };
  }

  return { ok: true, value };
}

export function validateProjectDraft(draft) {
  const trimmedName = String(draft.name ?? "").trim();

  if (!trimmedName) {
    return { ok: false, message: "Debe ingresar un nombre para el proyecto." };
  }

  const colorResult = validateProjectColor(draft.color);
  if (!colorResult.ok) {
    return colorResult;
  }

  const rawCategoryId = String(draft.categoryId ?? "").trim();

  return {
    ok: true,
    value: {
      name: trimmedName,
      description: String(draft.description ?? "").trim(),
      color: colorResult.value,
      categoryId: rawCategoryId || null,
    },
  };
}

export function prepareProjectModel(draftValue, { id, createdAt } = {}) {
  return {
    id: id ?? crypto.randomUUID(),
    name: draftValue.name,
    description: draftValue.description,
    color: draftValue.color,
    categoryId: draftValue.categoryId ?? null,
    createdAt: createdAt ?? new Date().toISOString(),
  };
}

export function assertUniqueProjectName(name, projects, excludeId = null) {
  const normalized = normalizeProjectNameForComparison(name);

  for (const project of projects) {
    if (excludeId && project.id === excludeId) {
      continue;
    }

    if (normalizeProjectNameForComparison(project.name) === normalized) {
      return { ok: false, message: "Ya existe un proyecto con ese nombre." };
    }
  }

  return { ok: true };
}

export function computeProgress(tasks) {
  if (!tasks.length) {
    return { percent: null, label: "Sin tareas" };
  }

  const completed = tasks.filter((task) => task.status === "completed").length;
  const percent = Math.round((completed / tasks.length) * 100);

  return { percent, label: `${percent}%` };
}

export function summarizeProjectTasks(tasks, today = todayIso()) {
  const summary = {
    total: tasks.length,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
  };

  tasks.forEach((task) => {
    const visible = displayStatus(task, today);
    if (visible === "overdue") {
      summary.overdue += 1;
    } else if (Object.hasOwn(summary, visible)) {
      summary[visible] += 1;
    }
  });

  return summary;
}

export function projectColorStyle(color) {
  if (!color || !COLOR_SET.has(color)) {
    return "";
  }

  return ` style="--project-color: ${color}"`;
}