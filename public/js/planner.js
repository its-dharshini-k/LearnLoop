
// =====================================
// LEARNLOOP - STUDY PLANNER
// =====================================


// 1. CONNECT HTML ELEMENTS

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");
const taskStatus = document.getElementById("taskStatus");

const taskList = document.getElementById("taskList");

const showTaskFormBtn = document.getElementById("showTaskFormBtn");
const plannerFormSection = document.getElementById("plannerFormSection");

const filterButtons = document.querySelectorAll(".filter-btn");


// 2. STORE TASKS

let tasks = [];

let editingTaskId = null;
let editingTaskOriginalStatus = null;

let activeFilter = "all";


// 3. API HELPER FUNCTION

async function taskAPI(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (response.status === 401) {
        alert("Your session has expired. Please log in again.");
        window.location.href = "index.html";
        throw new Error("Session expired.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}


// 4. SHOW / HIDE TASK FORM

showTaskFormBtn.addEventListener("click", function () {

    plannerFormSection.classList.toggle("show-form");

});


// 5. DATE HELPER

function formatDate(dateValue) {

    if (!dateValue) {
        return "";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


function getInputDate(dateValue) {

    if (!dateValue) {
        return "";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "";
    }

    return date.toISOString().split("T")[0];

}


// 6. DISPLAY TASKS

function renderTasks(filter = activeFilter) {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (filter === "pending") {

        filteredTasks = tasks.filter(function (task) {
            return task.status === "pending";
        });

    } else if (filter === "completed") {

        filteredTasks = tasks.filter(function (task) {
            return task.status === "completed";
        });

    }


    // Empty message

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        if (tasks.length === 0) {

            emptyMessage.textContent =
                "No tasks added yet. Add your first study task!";

        } else {

            emptyMessage.textContent =
                "No tasks found in this category.";

        }

        taskList.appendChild(emptyMessage);

        return;
    }


    // Create task cards

    filteredTasks.forEach(function (task) {

        const taskCard = document.createElement("div");

        taskCard.className = "task-card";


        // Task completion indicator

        const check = document.createElement("div");

        check.className = "task-check";

        check.textContent =
            task.status === "completed" ? "✓" : "";


        // Task title

        const title = document.createElement("h3");

        title.className = "task-name";

        title.textContent = task.title;


        // Task subject

        const subject = document.createElement("span");

        subject.className = "task-subject";

        subject.textContent = task.subject;


        // Task due date

        const date = document.createElement("span");

        date.className = "task-date";

        date.textContent = formatDate(task.date);


        // Task status

        const status = document.createElement("span");

        status.className = "task-status " + task.status;

        status.textContent = task.status;


        // Task action container

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // 7. MARK TASK AS COMPLETED

        const completeButton = document.createElement("button");

        completeButton.type = "button";

        if (task.status === "pending") {

            completeButton.textContent = "Mark Complete";

            completeButton.className = "complete-task-btn";

            completeButton.addEventListener("click", async function () {

                try {

                    await taskAPI(`/api/tasks/${task._id}/status`, {
                        method: "PATCH",
                        body: JSON.stringify({
                            status: "completed"
                        })
                    });

                    await loadTasks();

                } catch (error) {

                    console.error("Complete task error:", error);

                    alert(error.message);

                }

            });

        } else {

            completeButton.textContent = "Completed ✓";

            completeButton.className = "completed-task-btn";

            completeButton.disabled = true;

        }


        // 8. EDIT TASK

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.textContent = "Edit";

        editButton.className = "edit-task-btn";

        editButton.addEventListener("click", function () {

            taskTitle.value = task.title;

            taskSubject.value = task.subject;

            taskDate.value = getInputDate(task.date);

            taskStatus.value = task.status;


            editingTaskId = task._id;

            editingTaskOriginalStatus = task.status;


            taskForm.querySelector("button[type='submit']").textContent =
                "Update Task";


            plannerFormSection.classList.add("show-form");

            plannerFormSection.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });


        // 9. DELETE TASK

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-task-btn";

        deleteButton.addEventListener("click", async function () {

            try {

                await taskAPI(`/api/tasks/${task._id}`, {
                    method: "DELETE"
                });


                // Reset form if the currently edited task is deleted

                if (editingTaskId === task._id) {

                    resetTaskForm();

                }

                await loadTasks();

            } catch (error) {

                console.error("Delete task error:", error);

                alert(error.message);

            }

        });


        // Add action buttons

        actions.appendChild(editButton);

        actions.appendChild(completeButton);

        actions.appendChild(deleteButton);


        // Add elements to task card

        taskCard.appendChild(check);

        taskCard.appendChild(title);

        taskCard.appendChild(subject);

        taskCard.appendChild(date);

        taskCard.appendChild(status);

        taskCard.appendChild(actions);


        // Display task card

        taskList.appendChild(taskCard);

    });

}


// 10. RESET TASK FORM

function resetTaskForm() {

    taskForm.reset();

    editingTaskId = null;

    editingTaskOriginalStatus = null;

    taskForm.querySelector("button[type='submit']").textContent =
        "Add Task";

}


// 11. ADD OR UPDATE TASK

taskForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    // Get form values

    const title = taskTitle.value.trim();

    const subject = taskSubject.value.trim();

    const date = taskDate.value;

    const status = taskStatus.value;


    // Validate form

    if (title === "" || subject === "" || date === "") {

        alert("Please fill in all the required fields.");

        return;

    }


    const taskData = {
        title: title,
        subject: subject,
        date: date
    };


    // Disable submit button while saving

    const submitButton = taskForm.querySelector("button[type='submit']");

    submitButton.disabled = true;

    try {

        if (editingTaskId !== null) {

            // UPDATE EXISTING TASK

            await taskAPI(`/api/tasks/${editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(taskData)
            });


            // Update status separately if it was changed

            if (status !== editingTaskOriginalStatus) {

                await taskAPI(`/api/tasks/${editingTaskId}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: status
                    })
                });

            }

            alert("Task updated successfully!");

        } else {

            // ADD NEW TASK

            const data = await taskAPI("/api/tasks", {
                method: "POST",
                body: JSON.stringify(taskData)
            });


            // New tasks are created as pending by the backend.
            // Update status if the user selected completed.

            if (status === "completed") {

                await taskAPI(`/api/tasks/${data.task._id}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: status
                    })
                });

            }

            alert("Task added successfully!");

        }


        // Reset form

        resetTaskForm();

        plannerFormSection.classList.remove("show-form");


        // Fetch updated tasks

        await loadTasks();

    } catch (error) {

        console.error("Save task error:", error);

        alert(error.message);

    } finally {

        submitButton.disabled = false;

    }

});


// 12. FILTER TASKS

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });


        button.classList.add("active");

        activeFilter = button.dataset.filter;

        renderTasks(activeFilter);

    });

});


// 13. FETCH TASKS FROM MONGODB

async function loadTasks() {

    try {

        const data = await taskAPI("/api/tasks");

        tasks = data;

        renderTasks(activeFilter);

    } catch (error) {

        console.error("Fetch tasks error:", error);

        if (error.message !== "Session expired.") {

            taskList.innerHTML = "";

            const errorMessage = document.createElement("p");

            errorMessage.className = "empty-message";

            errorMessage.textContent =
                "Unable to load tasks. Please refresh the page.";

            taskList.appendChild(errorMessage);

        }

    }

}


// 14. LOAD TASKS WHEN PAGE OPENS

loadTasks();
