const tasks = [];
const listeners = new Set();

function notify() {
  const snapshot = listTasks();
  listeners.forEach((listener) => listener(snapshot));
}

export function listTasks() {
  return tasks.map((task) => ({ ...task }));
}

export function createTask(value) {
  const task = {
    ...value,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  notify();
  return { ...task };
}

export function updateTask(id, value) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return null;
  }

  tasks[index] = {
    ...tasks[index],
    ...value,
    id: tasks[index].id,
    createdAt: tasks[index].createdAt,
  };
  notify();
  return { ...tasks[index] };
}

export function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return false;
  }

  tasks.splice(index, 1);
  notify();
  return true;
}

export function subscribeTasks(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
