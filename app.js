const STORAGE_KEY = "taskly.tasks.v1";

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDueDate = document.getElementById("taskDueDate");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

let tasks = loadTasks();
let activeFilter = "all";
let editingId = null;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function openForm(task = null) {
  editingId = task ? task.id : null;
  document.getElementById("formTitle").textContent = task ? "Edit task" : "Add a task";
  document.getElementById("saveButton").textContent = task ? "Save changes" : "Save task";
  taskTitle.value = task?.title || "";
  taskDescription.value = task?.description || "";
  taskDueDate.value = task?.dueDate || "";
  taskPriority.value = task?.priority || "medium";
  taskForm.classList.remove("hidden");
  taskTitle.focus();
  taskForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeForm() {
  taskForm.classList.add("hidden");
  taskForm.reset();
  taskPriority.value = "medium";
  editingId = null;
}

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

function render() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("todoCount").textContent = total - completed;
  document.getElementById("doneCount").textContent = completed;
  document.getElementById("footerCount").textContent = `${total} ${total === 1 ? "task" : "tasks"}`;

  const query = searchInput.value.trim().toLowerCase();
  const visibleTasks = tasks.filter(task => {
    const matchesFilter = activeFilter === "all" ||
      (activeFilter === "active" && !task.completed) ||
      (activeFilter === "completed" && task.completed);
    const matchesSearch = `${task.title} ${task.description || ""}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  }).sort((a, b) => {
    if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return b.createdAt - a.createdAt;
  });

  taskList.replaceChildren();
  visibleTasks.forEach(task => taskList.appendChild(createTaskElement(task)));
  const hasVisible = visibleTasks.length > 0;
  emptyState.classList.toggle("hidden", hasVisible);
  if (!hasVisible) {
    const hasAny = tasks.length > 0;
    emptyState.querySelector("h3").textContent = hasAny ? "No matching tasks" : "Nothing on your list yet";
    emptyState.querySelector("p").textContent = hasAny ? "Try another filter or search term." : "Add your first task and make a start.";
    document.getElementById("emptyAddButton").classList.toggle("hidden", hasAny);
  }
  document.getElementById("clearCompletedButton").classList.toggle("hidden", completed === 0);
}

function createTaskElement(task) {
  const item = document.createElement("article");
  item.className = `task-item${task.completed ? " completed" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark ${task.title} ${task.completed ? "to do" : "completed"}`);
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    render();
  });

  const content = document.createElement("div");
  content.className = "task-content";
  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;
  content.appendChild(title);

  if (task.description) {
    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description;
    content.appendChild(description);
  }

  const meta = document.createElement("div");
  meta.className = "task-meta";
  const priority = document.createElement("span");
  priority.className = `priority ${task.priority || "medium"}`;
  priority.textContent = `${task.priority || "medium"} priority`;
  meta.appendChild(priority);

  if (task.dueDate) {
    const due = document.createElement("span");
    due.textContent = `${isOverdue(task) ? "Overdue · " : "Due · "}${formatDate(task.dueDate)}`;
    if (isOverdue(task)) due.className = "overdue";
    meta.appendChild(due);
  }
  content.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "icon-button";
  edit.textContent = "✎";
  edit.setAttribute("aria-label", `Edit ${task.title}`);
  edit.addEventListener("click", () => openForm(task));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "icon-button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete ${task.title}`);
  remove.addEventListener("click", () => {
    if (confirm(`Delete "${task.title}"?`)) {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      render();
    }
  });
  actions.append(edit, remove);
  item.append(checkbox, content, actions);
  return item;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) {
    taskTitle.focus();
    return;
  }

  const values = {
    title,
    description: taskDescription.value.trim(),
    dueDate: taskDueDate.value,
    priority: taskPriority.value
  };

  if (editingId) {
    const existing = tasks.find(task => task.id === editingId);
    if (existing) Object.assign(existing, values);
  } else {
    tasks.push({ id: createId(), ...values, completed: false, createdAt: Date.now() });
  }

  saveTasks();
  closeForm();
  render();
});

document.getElementById("openFormButton").addEventListener("click", () => openForm());
document.getElementById("emptyAddButton").addEventListener("click", () => openForm());
document.getElementById("closeFormButton").addEventListener("click", closeForm);
document.getElementById("cancelButton").addEventListener("click", closeForm);
document.getElementById("clearCompletedButton").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
});
searchInput.addEventListener("input", render);

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

render();
