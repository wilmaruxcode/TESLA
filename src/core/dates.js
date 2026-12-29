/** Utilidades de fechas date-only (YYYY-MM-DD) sin desplazamiento UTC. */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(iso) {
  const match = DATE_PATTERN.exec(iso ?? "");
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

export function formatIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso(now = new Date()) {
  return formatIsoDate(now);
}

export function addDays(iso, delta) {
  const base = parseIsoDate(iso);
  if (!base) {
    return "";
  }

  base.setDate(base.getDate() + delta);
  return formatIsoDate(base);
}

export function startOfMonth(year, monthIndex) {
  return formatIsoDate(new Date(year, monthIndex, 1));
}

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function weekdayOf(iso) {
  return parseIsoDate(iso)?.getDay() ?? 0;
}

export function monthLabel(year, monthIndex, locale = "es") {
  return new Date(year, monthIndex, 1).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}

export function formatDisplayDate(isoDate) {
  const match = DATE_PATTERN.exec(isoDate ?? "");
  if (!match) {
    return "";
  }

  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function isIsoDateInRange(iso, startIso, endIso) {
  if (!iso) {
    return false;
  }

  return iso >= startIso && iso <= endIso;
}