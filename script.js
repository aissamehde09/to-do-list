// Elements HTML utilises dans l'application
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCounter = document.getElementById("taskCounter");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const pageRoot = document.documentElement;
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const STORAGE_KEY = "todo-list-tasks";
const THEME_STORAGE_KEY = "todo-list-theme";

// Tableau principal qui contient toutes les taches
let tasks = loadTasks();

// Affiche toutes les taches a l'ecran
function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "Commence doucement : ajoute ta premiere tache.";
    taskList.appendChild(emptyMessage);
    updateCounter();
    return;
  }

  tasks.forEach(function (task) {
    const taskItem = document.createElement("li");
    taskItem.className = "task-item";

    const taskContent = document.createElement("div");
    taskContent.className = "task-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    if (task.completed) {
      taskText.classList.add("completed");
    }

    // Quand on change la case, on bascule l'etat termine de la tache
    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Supprimer";

    // Le bouton retire la tache de la liste
    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });

    taskContent.appendChild(checkbox);
    taskContent.appendChild(taskText);

    taskItem.appendChild(taskContent);
    taskItem.appendChild(deleteBtn);

    taskList.appendChild(taskItem);
  });

  updateCounter();
}

// Ajoute une nouvelle tache dans le tableau
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Ecris d'abord une petite tache a faire.");
    return;
  }

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

// Supprime une tache grace a son identifiant
function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  renderTasks();
}

// Change l'etat termine / non termine d'une tache
function toggleTask(taskId) {
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return {
        ...task,
        completed: !task.completed
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// Met a jour le compteur de taches restantes
function updateCounter() {
  const remainingTasks = tasks.filter(function (task) {
    return !task.completed;
  }).length;

  if (remainingTasks === 0) {
    taskCounter.textContent = "Rien en attente pour le moment.";
    return;
  }

  if (remainingTasks === 1) {
    taskCounter.textContent = "Il te reste 1 tache en cours.";
    return;
  }

  taskCounter.textContent = "Il te reste " + remainingTasks + " taches en cours.";
}

// Sauvegarde le tableau dans localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Lit les taches sauvegardees dans localStorage
function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [];
  }

  try {
    return JSON.parse(savedTasks);
  } catch (error) {
    console.error("Impossible de lire les taches sauvegardees :", error);
    return [];
  }
}

// Applique le theme visuel sur la page
function applyTheme(theme) {
  pageRoot.setAttribute("data-theme", theme);

  if (theme === "dark") {
    themeToggleBtn.textContent = "Mode clair";
    themeToggleBtn.setAttribute("aria-label", "Activer le mode clair");

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", "#212529");
    }

    return;
  }

  themeToggleBtn.textContent = "Mode sombre";
  themeToggleBtn.setAttribute("aria-label", "Activer le mode sombre");

  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", "#0d6efd");
  }
}

// Lit le theme memorise ou retourne le theme par defaut
function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  return "light";
}

// Change de theme et sauvegarde le choix
function toggleTheme() {
  const currentTheme = pageRoot.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
}

// Clic sur le bouton Ajouter
addTaskBtn.addEventListener("click", addTask);
themeToggleBtn.addEventListener("click", toggleTheme);

// Touche Entree dans le champ texte
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// Premier affichage au chargement de la page
applyTheme(loadTheme());
renderTasks();
