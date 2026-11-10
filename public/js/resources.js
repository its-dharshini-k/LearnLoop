
// =====================================
// LEARNLOOP - RESOURCES
// MongoDB API Integration
// =====================================

// 1. GET HTML ELEMENTS

const resourceForm = document.getElementById("resourceForm");
const resourceTitle = document.getElementById("resourceTitle");
const resourceSubject = document.getElementById("resourceSubject");
const resourceLink = document.getElementById("resourceLink");
const resourceList = document.getElementById("resourceList");
const showResourceFormBtn = document.getElementById("showResourceFormBtn");

const resourceFormSection = resourceForm.parentElement;
const submitButton = resourceForm.querySelector("button[type='submit']");


// 2. RESOURCE VARIABLES

let resources = [];
let editingResourceId = null;


// 3. API HELPER FUNCTION

async function resourceAPI(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (response.status === 401) {

        alert("Your session has expired. Please log in again.");
        window.location.href = "/index.html";

        throw new Error("Unauthorized");

    }

    if (!response.ok) {

        throw new Error(data.message || "Something went wrong.");

    }

    return data;

}


// 4. SHOW / HIDE RESOURCE FORM

showResourceFormBtn.addEventListener("click", function () {

    if (resourceFormSection.style.display === "none") {

        resourceFormSection.style.display = "block";
        showResourceFormBtn.textContent = "− Close Form";

        resourceForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        resourceTitle.focus();

    } else {

        resourceFormSection.style.display = "none";
        showResourceFormBtn.textContent = "+ Add Resource";

    }

});


// 5. LOAD RESOURCES FROM DATABASE

async function loadResources() {

    try {

        resources = await resourceAPI("/api/resources");

        renderResources();

    } catch (error) {

        console.error("Error loading resources:", error);

        resourceList.innerHTML = "";

        const errorMessage = document.createElement("p");

        errorMessage.className = "empty-message";
        errorMessage.textContent = error.message;

        resourceList.appendChild(errorMessage);

    }

}


// 6. DISPLAY RESOURCES

function renderResources() {

    resourceList.innerHTML = "";

    if (resources.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        emptyMessage.textContent =
            "No resources saved yet. Add your first learning resource!";

        resourceList.appendChild(emptyMessage);

        return;

    }

    resources.forEach(function (resource) {

        const card = document.createElement("div");
        card.className = "resource-card";


        // RESOURCE ICON

        const icon = document.createElement("div");

        icon.className = "resource-icon";
        icon.textContent = "📚";


        // RESOURCE TITLE

        const title = document.createElement("h3");

        title.textContent = resource.title;


        // RESOURCE SUBJECT

        const subject = document.createElement("span");

        subject.className = "resource-category";
        subject.textContent = resource.subject;


        // RESOURCE LINK

        const link = document.createElement("a");

        link.className = "resource-link";
        link.textContent = "View Resource ↗";
        link.href = resource.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-resource-btn";
        editButton.textContent = "Edit";
        editButton.title = "Edit Resource";

        editButton.addEventListener("click", function () {

            resourceTitle.value = resource.title;
            resourceSubject.value = resource.subject;
            resourceLink.value = resource.link;

            editingResourceId = resource._id;

            submitButton.textContent = "Update Resource";

            resourceFormSection.style.display = "block";
            showResourceFormBtn.textContent = "− Close Form";

            resourceForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            resourceTitle.focus();

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-resource-btn";
        deleteButton.textContent = "🗑";
        deleteButton.title = "Delete Resource";

        deleteButton.addEventListener("click", async function () {

            const confirmDelete = confirm(
                "Are you sure you want to delete this resource?"
            );

            if (!confirmDelete) {
                return;
            }

            try {

                await resourceAPI(`/api/resources/${resource._id}`, {
                    method: "DELETE"
                });

                if (editingResourceId === resource._id) {

                    editingResourceId = null;

                    resourceForm.reset();

                    submitButton.textContent = "Add Resource";

                }

                await loadResources();

            } catch (error) {

                console.error("Error deleting resource:", error);

                alert(error.message);

            }

        });


        // ADD ELEMENTS TO CARD

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(subject);
        card.appendChild(link);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        resourceList.appendChild(card);

    });

}


// 7. ADD OR UPDATE RESOURCE

resourceForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const title = resourceTitle.value.trim();
    const subject = resourceSubject.value.trim();
    const link = resourceLink.value.trim();


    // VALIDATE EMPTY FIELDS

    if (title === "" || subject === "" || link === "") {

        alert("Please fill in all the required fields.");

        return;

    }


    // VALIDATE URL

    let validURL;

    try {

        validURL = new URL(link);

        if (
            validURL.protocol !== "https:" &&
            validURL.protocol !== "http:"
        ) {

            throw new Error("Invalid URL");

        }

    } catch (error) {

        alert("Please enter a valid website link.");

        return;

    }


    const resourceData = {

        title: title,
        subject: subject,
        link: validURL.href

    };


    // PREVENT MULTIPLE SUBMISSIONS

    submitButton.disabled = true;

    try {

        if (editingResourceId !== null) {

            // UPDATE EXISTING RESOURCE

            await resourceAPI(`/api/resources/${editingResourceId}`, {

                method: "PUT",

                body: JSON.stringify(resourceData)

            });

        } else {

            // ADD NEW RESOURCE

            await resourceAPI("/api/resources", {

                method: "POST",

                body: JSON.stringify(resourceData)

            });

        }


        // RESET FORM

        editingResourceId = null;

        resourceForm.reset();

        submitButton.textContent = "Add Resource";

        resourceFormSection.style.display = "none";

        showResourceFormBtn.textContent = "+ Add Resource";


        // REFRESH RESOURCE LIST

        await loadResources();

    } catch (error) {

        console.error("Error saving resource:", error);

        alert(error.message);

    } finally {

        submitButton.disabled = false;

    }

});


// 8. INITIAL LOAD

loadResources();
