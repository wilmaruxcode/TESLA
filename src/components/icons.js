import {
  Calendar,
  ChartColumn,
  CircleCheck,
  Clock,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  Settings,
  StickyNote,
  createIcons,
} from "lucide";

const shellIcons = {
  Calendar,
  ChartColumn,
  CircleCheck,
  Clock,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  Settings,
  StickyNote,
};

export function renderShellIcons(root = document) {
  createIcons({
    icons: shellIcons,
    root,
    attrs: {
      "stroke-width": 1.75,
      "aria-hidden": "true",
    },
  });
}
