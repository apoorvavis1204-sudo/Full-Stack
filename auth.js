
const registerSection = document.getElementById("registerSection");
const loginSection = document.getElementById("loginSection");

// Switch to Login
document.getElementById("showLogin").onclick = function() {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
};

// Switch to Registration
document.getElementById("showRegister").onclick = function() {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
};

// Save login token
function saveLogin(result) {
    localStorage.setItem("token", result.token);
    alert(result.message);
    window.location.href = "index.html";
}

// Admin Registration
document.getElementById("registerForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        saveLogin(result);

    } catch (error) {
        alert(error.message);
    }
});

// Admin Login
document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        saveLogin(result);

    } catch (error) {
        alert(error.message);
    }
});
