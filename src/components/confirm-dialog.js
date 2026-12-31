// Sustituye a window.confirm para que el diálogo use la tipografía de TESLA.
export function confirmDialog(message, { confirmLabel = "Confirmar", danger = true } = {}) {
  return new Promise((resolve) => {
    const previous = document.activeElement;
    const dialog = document.createElement("dialog");
    dialog.className = "modal confirm-dialog";
    dialog.setAttribute("aria-labelledby", "confirm-dialog-title");

    const title = document.createElement("h2");
    title.id = "confirm-dialog-title";
    title.textContent = message;

    const actions = document.createElement("div");
    actions.className = "modal__actions";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "btn btn-secondary";
    cancel.textContent = "Cancelar";
    const accept = document.createElement("button");
    accept.type = "button";
    accept.className = `btn ${danger ? "btn-danger" : "btn-primary"}`;
    accept.textContent = confirmLabel;
    actions.append(cancel, accept);
    dialog.append(title, actions);

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("hashchange", onCancel);
      dialog.close();
      dialog.remove();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
      resolve(result);
    };
    const onCancel = () => finish(false);

    cancel.addEventListener("click", onCancel);
    accept.addEventListener("click", () => finish(true));
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });
    dialog.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      }
    });
    window.addEventListener("hashchange", onCancel);

    document.body.append(dialog);
    dialog.showModal();
    cancel.focus();
  });
}
