
// =====================================
// LEARNLOOP - DASHBOARD
// MongoDB API Integration
// =====================================


// 1. CONNECT HTML ELEMENTS

const totalTasksElement = document.getElementById("totalTasks");

const pendingTasksElement = document.getElementById("pendingTasks");

const completedTasksElement = document.getElementById("completedTasks");

const progressPercentageElement =
    document.getElementById("progressPercentage");

const progressFillElement =
    document.getElementById("progressFill");

const progressCountElement =
    document.getElementById("progressCount");

const recentActivitiesElement =
    document.getElementById("recentActivities");


// 2. FETCH TASKS FROM MONGODB

async function loadDashboard() {

    try {

        const response = await fetch("/api/tasks");

        if (response.status === 401) {

            alert("Your session has expired. Please log in again.");

            window.location.href = "/index.html";

            return;

        }

        if (!response.ok) {

            throw new Error("Unable to load dashboard tasks.");

        }

        const tasks = await response.json();


        // 3. CALCULATE TASK STATISTICS

        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(function (task) {
            return task.status === "completed";
        }).length;

        const pendingTasks = tasks.filter(function (task) {
            return task.status === "pending";
        }).length;


        // 4. UPDATE DASHBOARD STATISTICS

        totalTasksElement.textContent = totalTasks;

        pendingTasksElement.textContent = pendingTasks;

        completedTasksElement.textContent = completedTasks;


        // 5. CALCULATE PROGRESS

        let progressPercentage = 0;

        if (totalTasks > 0) {

            progressPercentage = Math.round(
                (completedTasks / totalTasks) * 100
            );

        }

        progressPercentageElement.textContent =
            progressPercentage + "%";

        progressFillElement.style.width =
            progressPercentage + "%";

        progressCountElement.textContent =
            completedTasks + " of " + totalTasks + " tasks completed";


        // 6. DISPLAY RECENT ACTIVITIES

        recentActivitiesElement.innerHTML = "";

        if (tasks.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-message";

            emptyMessage.textContent =
                "Your recent study activities will appear here.";

            recentActivitiesElement.appendChild(emptyMessage);

        } else {

            // Display the latest five tasks

            const recentTasks = [...tasks]
                .sort(function (a, b) {
                    return new Date(b.createdAt) - new Date(a.createdAt);
                })
                .slice(0, 5);

            recentTasks.forEach(function (task) {

                const activity = document.createElement("div");

                activity.className = "activity-item";

                const activityTitle = document.createElement("h4");

                activityTitle.textContent = task.title;

                const activitySubject = document.createElement("p");

                activitySubject.textContent = task.subject;

                const activityStatus = document.createElement("span");

                activityStatus.textContent =
                    task.status === "completed"
                        ? "Completed ✓"
                        : "Pending";

                activity.appendChild(activityTitle);

                activity.appendChild(activitySubject);

                activity.appendChild(activityStatus);

                recentActivitiesElement.appendChild(activity);

            });

        }

    } catch (error) {

        console.error("Dashboard loading error:", error);

        recentActivitiesElement.innerHTML = "";

        const errorMessage = document.createElement("p");

        errorMessage.className = "empty-message";

        errorMessage.textContent =
            "Unable to load dashboard data. Please refresh the page.";

        recentActivitiesElement.appendChild(errorMessage);

    }

}


// 7. INITIALIZE DASHBOARD

loadDashboard();
