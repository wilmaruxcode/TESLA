export function normalizeCategoryName(name) {
  return String(name ?? "").trim().toLocaleLowerCase("es");
}

export function validateCategoryName(name) {
  const trimmed = String(name ?? "").trim();

  if (!trimmed) {
    return { ok: false, message: "El nombre de la categoría es obligatorio." };
  }

  return { ok: true, value: trimmed };
}