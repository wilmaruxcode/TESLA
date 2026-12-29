import { formatIsoDate, parseIsoDate, todayIso } from "../../core/dates.js";
import { renderShellIcons } from "../../components/icons.js";
import { update as updateTaskRecord } from "../../db/task.repository.js";
import { refreshTasksAndProjects } from "../../core/coherence.js";
import { listEvents, loadEvents, createEvent } from "../events/event.store.js";
import { listProjects, loadProjects } from "../projects/project.store.js";
import { listTasks, loadTasks } from "../tasks/task.store.js";
import {
  buildMonthMatrix,
  buildWeekDays,
  groupDayItems,
  summarizeDay,
} from "./calendar.logic.js";
import { renderCalendarView } from "./calendar.view.js";
import { toStoredEvent } from "../../db/event.repository.js";

function readEventDraft(form) {
  const data = new FormData(form);
  return {
    title: String(data.get("title") ?? ""),
    date: String(data.get("date") ?? ""),
    note: String(data.get("note") ?? ""),
  };
}

export function mountCalendar(container) {
  const view = document.createElement("div");
  container.replaceChildren(view);

  const now = new Date();
  const ui = {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    viewMode: "month",
    selectedIso: todayIso(),
    anchorIso: todayIso(),
    projectFilter: "",
    loading: true,
    error: "",
    persistError: "",
    eventError: "",
    eventDraft: { title: "", date: todayIso(), note: "" },
    busy: false,
  };

  let active = true;
  let loadToken = 0;

  const projectsById = () => new Map(listProjects().map((project) => [project.id, project]));

  const filteredTasks = () => {
    const tasks = listTasks().filter((task) => task.dueDate);
    if (!ui.projectFilter) {
      return tasks;
    }

    return tasks.filter((task) => task.projectId === ui.projectFilter);
  };

  const dayMap = () =>
    groupDayItems({
      tasks: filteredTasks(),
      events: listEvents(),
      projectsById: projectsById(),
    });

  const render = () => {
    if (!active || !view.isConnected) {
      return;
    }

    const matrix = buildMonthMatrix(ui.year, ui.monthIndex);
    const weekDays = buildWeekDays(ui.anchorIso);
    const map = dayMap();
    const selectedDay = summarizeDay(map.get(ui.selectedIso), ui.selectedIso);

    view.innerHTML = renderCalendarView({
      year: ui.year,
      monthIndex: ui.monthIndex,
      viewMode: ui.viewMode,
      matrix,
      weekDays,
      dayMap: map,
      selectedDay,
      today: todayIso(),
      loading: ui.loading,
      error: ui.error,
      persistError: ui.persistError,
      eventDraft: { ...ui.eventDraft, date: ui.eventDraft.date || ui.selectedIso },
      eventError: ui.eventError,
      projectFilter: ui.projectFilter,
      projects: listProjects(),
    });

    renderShellIcons(view);
  };

  const refresh = async () => {
    const token = ++loadToken;
    ui.loading = true;
    ui.error = "";
    render();

    try {
      await Promise.all([loadTasks(), loadProjects(), loadEvents()]);
      if (!active || token !== loadToken) {
        return;
      }

      ui.loading = false;
      render();
    } catch (error) {
      if (!active || token !== loadToken) {
        return;
      }

      ui.loading = false;
      ui.error = error?.message ?? "No se pudo cargar el calendario.";
      render();
    }
  };

  view.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-action]") : null;
    if (!button || ui.busy) {
      return;
    }

    const action = button.dataset.action;

    if (action === "select-day") {
      ui.selectedIso = button.dataset.date ?? ui.selectedIso;
      ui.eventDraft.date = ui.selectedIso;
      render();
      return;
    }

    if (action === "prev-period") {
      if (ui.viewMode === "month") {
        ui.monthIndex -= 1;
        if (ui.monthIndex < 0) {
          ui.monthIndex = 11;
          ui.year -= 1;
        }
      } else {
        ui.anchorIso = formatIsoDate(
          new Date((parseIsoDate(ui.anchorIso) ?? new Date()).setDate((parseIsoDate(ui.anchorIso) ?? new Date()).getDate() - 7)),
        );
      }
      render();
      return;
    }

    if (action === "next-period") {
      if (ui.viewMode === "month") {
        ui.monthIndex += 1;
        if (ui.monthIndex > 11) {
          ui.monthIndex = 0;
          ui.year += 1;
        }
      } else {
        const base = parseIsoDate(ui.anchorIso) ?? new Date();
        base.setDate(base.getDate() + 7);
        ui.anchorIso = formatIsoDate(base);
      }
      render();
      return;
    }

    if (action === "go-today" || action === "today") {
      const today = new Date();
      ui.year = today.getFullYear();
      ui.monthIndex = today.getMonth();
      ui.anchorIso = todayIso();
      ui.selectedIso = todayIso();
      render();
      return;
    }

    if (action === "set-view") {
      ui.viewMode = button.dataset.view ?? "month";
      render();
      return;
    }

    if (action === "clear-task-date") {
      ui.busy = true;
      ui.persistError = "";

      try {
        const task = listTasks().find((item) => item.id === button.dataset.id);
        if (!task) {
          throw new Error("No se encontró la tarea.");
        }

        await updateTaskRecord({ ...task, dueDate: null });
        await refreshTasksAndProjects();
        render();
      } catch (error) {
        ui.persistError = error?.message ?? "No se pudo quitar la fecha.";
        render();
      } finally {
        ui.busy = false;
      }
    }
  });

  view.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || target.dataset.action !== "project-filter") {
      return;
    }

    ui.projectFilter = target.value;
    render();
  });

  view.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "calendar-event-form" || ui.busy) {
      return;
    }

    ui.busy = true;
    ui.eventError = "";
    ui.persistError = "";

    try {
      const draft = readEventDraft(form);
      toStoredEvent({ id: "draft-check", ...draft });
      await createEvent(draft);
      ui.eventDraft = { title: "", date: ui.selectedIso, note: "" };
      render();
    } catch (error) {
      ui.eventError = error?.message ?? "No se pudo guardar el evento.";
      render();
    } finally {
      ui.busy = false;
    }
  });

  refresh();

  return () => {
    active = false;
  };
}