const STORAGE_KEY = "task-tracker-tasks";

// Loads saved tasks from local storage and returns only valid unique tasks.
function loadTasks() {
  let savedTasks;

  try {
    savedTasks = localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error("Storage access failed");
  }

  if (!savedTasks) {
    return [];
  }

  try {
    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) {
      clearSavedTasks();
      return [];
    }

    const validTasks = parsedTasks.filter(isValidTask);
    const uniqueTasks = removeDuplicateTaskIds(validTasks);
    const normalizedTasks = uniqueTasks.map(normalizeTaskDates);
    if (
      normalizedTasks.length !== parsedTasks.length ||
      JSON.stringify(normalizedTasks) !== JSON.stringify(uniqueTasks)
    ) {
      saveTasksToStorage(normalizedTasks);
    }

    return normalizedTasks;
  } catch {
    clearSavedTasks();
    return [];
  }
}

// Saves the task list to local storage and reports whether it succeeded.
function saveTasksToStorage(tasksToSave) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
    return true;
  } catch {
    return false;
  }
}

// Removes the saved task list from local storage.
function clearSavedTasks() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // L'application reste utilisable même si le stockage local est indisponible.
  }
}

// Creates a unique identifier for a new task.
function createTaskId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Creates a timestamp that can be safely saved in local storage.
function createTaskTimestamp() {
  return new Date().toISOString();
}

// Formats a saved timestamp for French task metadata.
function formatTaskDate(timestamp) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(timestamp));
}

// Checks whether a task has the expected data shape.
function isValidTask(task) {
  return (
    task &&
    typeof task.id === "string" &&
    task.id.trim() !== "" &&
    typeof task.title === "string" &&
    task.title.trim() !== "" &&
    typeof task.completed === "boolean" &&
    (task.createdAt === undefined || isValidOptionalDate(task.createdAt)) &&
    (
      task.completedAt === undefined ||
      task.completedAt === null ||
      isValidOptionalDate(task.completedAt)
    )
  );
}

// Adds missing date fields to tasks saved before date management existed.
function normalizeTaskDates(task) {
  const createdAt = task.createdAt || createTaskTimestamp();

  return {
    ...task,
    createdAt,
    completedAt: task.completed ? task.completedAt || createdAt : null,
  };
}

// Checks whether an optional saved date can be rendered.
function isValidOptionalDate(date) {
  return typeof date === "string" && date.trim() !== "" && !Number.isNaN(Date.parse(date));
}

// Removes tasks with duplicate identifiers from a task list.
function removeDuplicateTaskIds(tasksToCheck) {
  const seenIds = new Set();

  return tasksToCheck.filter((task) => {
    if (seenIds.has(task.id)) {
      return false;
    }

    seenIds.add(task.id);
    return true;
  });
}
