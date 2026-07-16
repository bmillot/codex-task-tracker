const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");
const taskCount = document.querySelector("#task-count");
const filterButtons = document.querySelectorAll(".filter-button");
const storageError = document.querySelector("#storage-error");
const deleteAllButton = document.querySelector("#delete-all-button");
const deleteAllDialog = document.querySelector("#delete-all-dialog");
const cancelDeleteAllButton = document.querySelector("#cancel-delete-all");
const confirmDeleteAllButton = document.querySelector("#confirm-delete-all");

let currentFilter = "all";
let tasks = [];

try {
  tasks = loadTasks();
} catch {
  storageError.classList.remove("hidden");
}

function saveTasks() {
  const saved = saveTasksToStorage(tasks);
  storageError.classList.toggle("hidden", saved);
}

function saveAndRender() {
  saveTasks();
  renderTasks(tasks, currentFilter);
}

function toggleTask(taskId) {
  tasks = tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }

    const completed = !task.completed;

    return {
      ...task,
      completed,
      completedAt: completed ? createTaskTimestamp() : null,
    };
  });

  saveAndRender();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveAndRender();
}

function openDeleteAllDialog() {
  if (tasks.length === 0) {
    return;
  }
  deleteAllDialog.showModal();
}

function closeDeleteAllDialog() {
  deleteAllDialog.close();
}

function confirmDeleteAllTasks() {
  tasks = [];
  closeDeleteAllDialog();
  saveAndRender();
}

function isValidFilter(filter) {
  return filter === "all" || filter === "active" || filter === "completed";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) {
    return;
  }

  tasks.push({
    id: createTaskId(),
    title,
    completed: false,
    createdAt: createTaskTimestamp(),
    completedAt: null,
  });

  input.value = "";
  saveAndRender();
});

list.addEventListener("click", (event) => {
  const taskItem = event.target.closest("[data-task-id]");
  if (!taskItem) {
    return;
  }

  const taskId = taskItem.dataset.taskId;

  if (event.target.matches(".toggle-task")) {
    toggleTask(taskId);
  }

  if (event.target.matches(".delete-task")) {
    deleteTask(taskId);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextFilter = button.dataset.filter;
    if (!isValidFilter(nextFilter)) {
      return;
    }

    currentFilter = nextFilter;
    renderTasks(tasks, currentFilter);
  });
});

deleteAllButton.addEventListener("click", openDeleteAllDialog);
cancelDeleteAllButton.addEventListener("click", closeDeleteAllDialog);
confirmDeleteAllButton.addEventListener("click", confirmDeleteAllTasks);

renderTasks(tasks, currentFilter);
