import {
  Calendar,
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  Pencil,
  Search,
  Settings,
  StickyNote,
  Trash2,
  createIcons,
} from "lucide";

const shellIcons = {
  Calendar,
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  Pencil,
  Search,
  Settings,
  StickyNote,
  Trash2,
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
