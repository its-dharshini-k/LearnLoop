
// =====================================
// LEARNLOOP - COMMON JAVASCRIPT
// =====================================

// USER LOGOUT

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async function (event) {

        event.preventDefault();

        const confirmLogout = confirm("Are you sure you want to logout?");

        if (!confirmLogout) {
            return;
        }

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            const data = await response.json();

            if (response.ok) {

                alert(data.message);

                window.location.href = "index.html";

            } else {

                alert(data.message);

            }

        } catch (error) {

            console.error("Logout error:", error);

            alert("Unable to logout. Please try again.");

        }

    });

}

// =====================================
// PROFILE NAVIGATION
// =====================================

const profileButtons = document.querySelectorAll(".profile-btn");

profileButtons.forEach((button) => {

    button.addEventListener("click", () => {

        window.location.href = "/profile.html";

    });

});
