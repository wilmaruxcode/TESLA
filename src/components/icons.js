import {
  ArrowLeft,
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
  Plus,
  Search,
  Settings,
  StickyNote,
  Trash2,
  createIcons,
} from "lucide";

const shellIcons = {
  ArrowLeft,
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
  Plus,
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
