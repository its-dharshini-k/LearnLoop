
// =====================================
// LEARNLOOP - FRONTEND AUTHENTICATION
// =====================================


// 1. GET FORM ELEMENTS

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");


// 2. LOGIN FORM

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        try {

            const response = await fetch("/api/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (response.ok) {

                alert(data.message);

                window.location.href = "dashboard.html";

            } else {

                alert(data.message);

            }

        } catch (error) {

            alert("Unable to connect to the server. Please try again.");

            console.error(error);

        }

    });

}


// 3. REGISTRATION FORM

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {

            alert("Passwords do not match!");

            return;

        }

        try {

            const response = await fetch("/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (response.ok) {

                alert(data.message);

                window.location.href = "index.html";

            } else {

                alert(data.message);

            }

        } catch (error) {

            alert("Unable to connect to the server. Please try again.");

            console.error(error);

        }

    });

}
