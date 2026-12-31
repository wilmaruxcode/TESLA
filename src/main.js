import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/dashboard.css";
import "./styles/tasks.css";
import "./styles/projects.css";
import "./styles/calendar.css";
import "./styles/notes.css";
import "./styles/stats.css";
import "./styles/settings.css";
import "./styles/quotes.css";
import "./styles/pixel.css";
import { mountAppShell } from "./components/app-shell.js";
import { bootstrapPreferences } from "./core/preferences.js";

const root = document.querySelector("#app");

if (!root) {
  throw new Error("No se encontró el contenedor principal de TESLA.");
}

bootstrapPreferences().finally(() => {
  mountAppShell(root);
});
