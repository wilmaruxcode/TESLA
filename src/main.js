import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/dashboard.css";
import "./styles/tasks.css";
import "./styles/projects.css";
import { mountAppShell } from "./components/app-shell.js";

const root = document.querySelector("#app");

if (!root) {
  throw new Error("No se encontró el contenedor principal de TESLA.");
}

mountAppShell(root);
