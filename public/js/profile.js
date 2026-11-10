
// =====================================
// LEARNLOOP - PROFILE
// =====================================

// GET HTML ELEMENTS

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileCreated = document.getElementById("profileCreated");

const editProfileBtn = document.getElementById("editProfileBtn");
const editProfileSection = document.getElementById("editProfileSection");

const profileForm = document.getElementById("profileForm");
const editName = document.getElementById("editName");
const editEmail = document.getElementById("editEmail");

const cancelEditBtn = document.getElementById("cancelEditBtn");
const profileMessage = document.getElementById("profileMessage");


// STORE CURRENT USER DETAILS

let currentUser = {};


// =====================================
// LOAD USER PROFILE
// =====================================

async function loadProfile() {

    try {

        const response = await fetch("/api/profile");

        const data = await response.json();

        if (response.status === 401) {
            window.location.href = "/index.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile.");
        }

        currentUser = data;

        profileName.textContent = data.name;
        profileEmail.textContent = data.email;

        profileCreated.textContent = new Date(data.createdAt)
            .toLocaleDateString("en-IN");

        editName.value = data.name;
        editEmail.value = data.email;

    } catch (error) {

        console.error("Profile loading error:", error);

        profileMessage.textContent = error.message;
    }
}


// =====================================
// OPEN EDIT PROFILE
// =====================================

editProfileBtn.addEventListener("click", () => {

    editName.value = currentUser.name;
    editEmail.value = currentUser.email;

    editProfileSection.style.display = "block";

    profileMessage.textContent = "";

});


// =====================================
// CANCEL EDIT
// =====================================

cancelEditBtn.addEventListener("click", () => {

    editProfileSection.style.display = "none";

    editName.value = currentUser.name;
    editEmail.value = currentUser.email;

    profileMessage.textContent = "";

});


// =====================================
// SAVE PROFILE CHANGES
// =====================================

profileForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    try {

        const response = await fetch("/api/profile", {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: editName.value,
                email: editEmail.value
            })

        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.href = "/index.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to update profile.");
        }

        currentUser = data.user;

        profileName.textContent = currentUser.name;
        profileEmail.textContent = currentUser.email;

        profileCreated.textContent = new Date(currentUser.createdAt)
            .toLocaleDateString("en-IN");

        editProfileSection.style.display = "none";

        profileMessage.textContent = "Profile updated successfully!";

    } catch (error) {

        console.error("Profile update error:", error);

        profileMessage.textContent = error.message;

    }

});


// =====================================
// INITIALIZE PROFILE
// =====================================

loadProfile();
