import {
  assertUniqueProjectName,
  validateProjectColor,
} from "../modules/projects/project.logic.js";

export class DuplicateProjectNameError extends Error {
  constructor(message = "Ya existe un proyecto con ese nombre.") {
    super(message);
    this.name = "DuplicateProjectNameError";
  }
}

const ALLOWED_FIELDS = new Set(["id", "name", "description", "color", "categoryId", "createdAt"]);

export function toStoredProject(project) {
  if (!project || typeof project.id !== "string" || !project.id) {
    throw new Error("El proyecto necesita un identificador estable.");
  }

  const name = String(project.name ?? "").trim();
  if (!name) {
    throw new Error("El nombre del proyecto es obligatorio.");
  }

  const colorResult = validateProjectColor(project.color);
  if (!colorResult.ok) {
    throw new Error(colorResult.message);
  }

  const categoryId = project.categoryId == null || project.categoryId === "" ? null : String(project.categoryId);

  const stored = {
    id: project.id,
    name,
    description: String(project.description ?? ""),
    color: colorResult.value,
    categoryId,
    createdAt: String(project.createdAt ?? ""),
  };

  const extraKeys = Object.keys(project).filter((key) => !ALLOWED_FIELDS.has(key));
  if (extraKeys.length > 0) {
    throw new Error("El modelo de proyecto contiene campos no permitidos.");
  }

  return stored;
}

export { assertUniqueProjectName };