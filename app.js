// ============================================================
// app.js – Task Manager Extended
// Talks to the Supabase REST API using fetch().
// ============================================================

// These values are read from config.json when the page opens
let SUPABASE_URL = "";
let SUPABASE_KEY = "";

// The tasks currently shown on the page (needed when we click "Edit")
let tasks = [];

// Id of the task we are editing. null = we are adding a new task.
let editingTaskId = null;


// ---------- Small helper functions ----------

// Every request to Supabase must send the public key in the "apikey" header
function getHeaders() {
    return {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json"
    };
}

// Show a message at the top of the page
function showMessage(text) {
    document.getElementById("message").textContent = text;
}

// Read the Supabase URL and public key from config.json
async function loadConfig() {
    const response = await fetch("config.json");
    const config = await response.json();
    SUPABASE_URL = config.supabaseUrl;
    SUPABASE_KEY = config.supabasePublishableKey;
}


// ============================================================
// CATEGORIES
// ============================================================

// GET /categories?select=*
async function loadCategories() {
    const url = SUPABASE_URL + "/rest/v1/categories?select=*&order=id.asc";
    const response = await fetch(url, { headers: getHeaders() });
    const categories = await response.json();

    let listHtml = "";
    let optionsHtml = "";

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        listHtml += "<li>" + category.name + "</li>";
        // the user sees the name, but the value is the id (the foreign key)
        optionsHtml += "<option value='" + category.id + "'>" + category.name + "</option>";
    }

    // the list of categories
    document.getElementById("category-list").innerHTML = listHtml;

    // the dropdown in the task form
    document.getElementById("task-category").innerHTML = optionsHtml;

    // the dropdown in the filter (first option = all categories)
    document.getElementById("filter-category").innerHTML =
        "<option value='all'>All categories</option>" + optionsHtml;
}

// POST /categories
async function addCategory(event) {
    event.preventDefault();   // stop the form from reloading the page

    const name = document.getElementById("category-name").value;

    const response = await fetch(SUPABASE_URL + "/rest/v1/categories", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name: name })
    });

    if (response.ok) {
        showMessage("Category added.");
        document.getElementById("category-name").value = "";
        loadCategories();
    } else {
        showMessage("Error: could not add the category. Maybe it already exists?");
    }
}


// ============================================================
// TASKS
// ============================================================

// GET /tasks?select=*,categories(name)  + optional filters
async function loadTasks() {
    // categories(name) = also get the category name (through the foreign key)
    let url = SUPABASE_URL + "/rest/v1/tasks?select=*,categories(name)";

    const category = document.getElementById("filter-category").value;
    const status = document.getElementById("filter-status").value;

    if (category !== "all") {
        url += "&category_id=eq." + category;     // e.g. &category_id=eq.1
    }
    if (status !== "all") {
        url += "&completed=eq." + status;         // e.g. &completed=eq.false
    }
    url += "&order=id.desc";                      // newest first

    // show the request on the page, so we can see it during the demo
    document.getElementById("last-request").textContent = "GET " + url;

    const response = await fetch(url, { headers: getHeaders() });
    tasks = await response.json();

    showTasks();
}

// Put the tasks on the page
function showTasks() {
    let html = "";

    for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];

        let statusText = "Incomplete";
        let buttonText = "Mark Complete";
        if (task.completed) {
            statusText = "Completed";
            buttonText = "Mark Incomplete";
        }

        let description = "";
        if (task.description) {
            description = task.description;
        }

        html += "<li class='task' style='background-color: " + task.color + "'>" +
            "<h3>" + task.title + "</h3>" +
            "<p><span class='category-badge'>" + task.categories.name + "</span> " + statusText + "</p>" +
            "<p>" + description + "</p>" +
            "<button onclick='startEditing(" + task.id + ")'>Edit</button>" +
            "<button onclick='toggleCompleted(" + task.id + ", " + task.completed + ")'>" + buttonText + "</button>" +
            "<button class='delete-button' onclick='deleteTask(" + task.id + ")'>Delete</button>" +
            "</li>";
    }

    if (tasks.length === 0) {
        html = "<li>No tasks found.</li>";
    }

    document.getElementById("task-list").innerHTML = html;
}

// The same form is used for adding (POST) and editing (PATCH)
async function saveTask(event) {
    event.preventDefault();

    const task = {
        title: document.getElementById("task-title").value,
        description: document.getElementById("task-description").value,
        category_id: Number(document.getElementById("task-category").value),   // foreign key
        color: document.getElementById("task-color").value
    };

    let response;

    if (editingTaskId === null) {
        // ADD a new task: POST /tasks
        response = await fetch(SUPABASE_URL + "/rest/v1/tasks", {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(task)
        });
    } else {
        // EDIT a task (also its category): PATCH /tasks?id=eq.5
        response = await fetch(SUPABASE_URL + "/rest/v1/tasks?id=eq." + editingTaskId, {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify(task)
        });
    }

    if (response.ok) {
        showMessage("Task saved.");
        cancelEditing();
        loadTasks();
    } else {
        showMessage("Error: could not save the task.");
    }
}

// Copy the task into the form so the user can change it
function startEditing(id) {
    // find the task with this id
    let task = null;
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            task = tasks[i];
        }
    }

    editingTaskId = id;
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-description").value = task.description;
    document.getElementById("task-category").value = task.category_id;
    document.getElementById("task-color").value = task.color;

    document.getElementById("form-title").textContent = "Edit Task";
    document.getElementById("save-button").textContent = "Save Changes";
    document.getElementById("cancel-button").style.display = "inline";
}

// Empty the form and go back to "add" mode
function cancelEditing() {
    editingTaskId = null;
    document.getElementById("task-form").reset();

    document.getElementById("form-title").textContent = "Add a New Task";
    document.getElementById("save-button").textContent = "Add Task";
    document.getElementById("cancel-button").style.display = "none";
}

// PATCH /tasks?id=eq.5   body: { completed: true or false }
async function toggleCompleted(id, completed) {
    const response = await fetch(SUPABASE_URL + "/rest/v1/tasks?id=eq." + id, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ completed: !completed })   // ! = the opposite value
    });

    if (response.ok) {
        showMessage("Status changed.");
        loadTasks();
    } else {
        showMessage("Error: could not change the status.");
    }
}

// DELETE /tasks?id=eq.5
async function deleteTask(id) {
    if (!confirm("Delete this task?")) {
        return;
    }

    const response = await fetch(SUPABASE_URL + "/rest/v1/tasks?id=eq." + id, {
        method: "DELETE",
        headers: getHeaders()
    });

    if (response.ok) {
        showMessage("Task deleted.");
        loadTasks();
    } else {
        showMessage("Error: could not delete the task.");
    }
}


// ============================================================
// START
// ============================================================

// connect the forms, buttons and filters to the functions
document.getElementById("category-form").addEventListener("submit", addCategory);
document.getElementById("task-form").addEventListener("submit", saveTask);
document.getElementById("cancel-button").addEventListener("click", cancelEditing);
document.getElementById("filter-category").addEventListener("change", loadTasks);
document.getElementById("filter-status").addEventListener("change", loadTasks);

async function start() {
    await loadConfig();
    await loadCategories();
    await loadTasks();
}

start();
