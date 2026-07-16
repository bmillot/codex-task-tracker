// Renders the currently visible tasks in the task list.
function renderTasks(tasks, currentFilter) {
  list.innerHTML = "";

  const visibleTasks = getVisibleTasks(tasks, currentFilter);

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = task.completed ? "task-item completed" : "task-item";
    item.dataset.taskId = task.id;

    const checkboxId = `task-toggle-${task.id}`;

    const checkbox = document.createElement("input");
    checkbox.className = "toggle-task";
    checkbox.id = checkboxId;
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", getToggleLabel(task));

    const taskMain = document.createElement("div");
    taskMain.className = "task-main";

    const title = document.createElement("label");
    title.className = "task-title";
    title.htmlFor = checkboxId;
    title.textContent = task.title;

    const dates = document.createElement("span");
    dates.className = "task-dates";

    const createdDate = document.createElement("span");
    createdDate.textContent = `créée le ${formatTaskDate(task.createdAt)}`;
    dates.append(createdDate);

    if (task.completedAt) {
      const completedDate = document.createElement("span");
      completedDate.textContent = `terminée le ${formatTaskDate(task.completedAt)}`;
      dates.append(completedDate);
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.type = "button";
    deleteButton.textContent = "Supprimer";
    deleteButton.setAttribute("aria-label", `Supprimer la tâche "${task.title}"`);

    taskMain.append(title, dates);
    item.append(checkbox, taskMain, deleteButton);
    list.append(item);
  });

  updateFilterButtons(currentFilter);
  updateEmptyState(tasks, visibleTasks.length, currentFilter);
  updateTaskCount(visibleTasks.length, currentFilter);
  updateDeleteAllButton(tasks);
}

// Returns the tasks that match the active filter.
function getVisibleTasks(tasks, currentFilter) {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

// Updates filter button states to match the active filter.
function updateFilterButtons(currentFilter) {
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === currentFilter));
  });
}

// Updates the empty-state message for the current task view.
function updateEmptyState(tasks, visibleTaskCount, currentFilter) {
  emptyMessage.classList.toggle("hidden", visibleTaskCount > 0);

  if (tasks.length === 0) {
    emptyMessage.textContent = "Aucune tâche pour le moment.";
    return;
  }

  if (currentFilter === "active") {
    emptyMessage.textContent = "Aucune tâche active.";
    return;
  }

  if (currentFilter === "completed") {
    emptyMessage.textContent = "Aucune tâche terminée.";
    return;
  }

  emptyMessage.textContent = "Aucune tâche pour ce filtre.";
}

// Updates the task counter text for the current view.
function updateTaskCount(count, currentFilter) {
  const label = count > 1 ? "tâches" : "tâche";
  const filterLabel = getTaskCountFilterLabel(count, currentFilter);
  taskCount.textContent = `${count} ${label}${filterLabel}`;
}

// Disables the bulk delete button when there are no tasks.
function updateDeleteAllButton(tasks) {
  deleteAllButton.disabled = tasks.length === 0;
}

// Returns the filter-specific suffix for the task counter.
function getTaskCountFilterLabel(count, currentFilter) {
  if (currentFilter === "active") {
    return count > 1 ? " actives" : " active";
  }

  if (currentFilter === "completed") {
    return count > 1 ? " terminées" : " terminée";
  }

  return "";
}

// Builds the accessible label for a task toggle control.
function getToggleLabel(task) {
  if (task.completed) {
    return `Marquer la tâche "${task.title}" comme non terminée`;
  }

  return `Marquer la tâche "${task.title}" comme terminée`;
}
