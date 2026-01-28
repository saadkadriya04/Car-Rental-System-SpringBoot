// Select the buttons and the main container
const sign_in_btn = document.querySelector("#sign-in-btn");
const sign_up_btn = document.querySelector("#sign-up-btn");
const container = document.querySelector(".container");

// Animation logic for switching panels
sign_up_btn.addEventListener("click", () => {
    container.classList.add("sign-up-mode");
});

sign_in_btn.addEventListener("click", () => {
    container.classList.remove("sign-up-mode");
});


// =======================
//       SIGN IN
// =======================
const signInForm = document.querySelector(".sign-in-form");

signInForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // --- THIS IS THE FIX ---
    // Removed the "role" variable. You only need username and password to log in.
    const username = signInForm.querySelector("input[placeholder='Username']").value;
    const password = signInForm.querySelector("input[placeholder='Password']").value;

    console.log("Signing in with:", { username, password });

    fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // --- THIS IS THE FIX ---
        // Send only username and password, just as your LoginRequest.java DTO expects.
        body: JSON.stringify({ username, password })
    })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            console.log("Login Success:", data);

            // Save user data
            sessionStorage.setItem('loggedInUser', JSON.stringify(data));

            alert("Login Successful! Welcome, " + data.name);

            // Role-based redirect
            if (data.role && data.role.toUpperCase() === "ADMIN") {
                window.location.href = "/admin.html";
            } else {
                window.location.href = "/dashboard.html";
            }
        })
        .catch(error => {
            console.error('Login Error:', error);
            alert("Login failed: " + error.message);
        });
});


// =======================
//       SIGN UP
// =======================
const signUpForm = document.querySelector(".sign-up-form");

signUpForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // This is all correct and finds the <select> by its name
    const role = signUpForm.querySelector("select[name='role']").value;
    const username = signUpForm.querySelector("input[placeholder='Username']").value;
    const email = signUpForm.querySelector("input[placeholder='Email']").value;
    const password = signUpForm.querySelector("input[placeholder='Password']").value;

    console.log("Signing up with:", { username, email, password, role });

    fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
    })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            console.log("Sign Up Success:", data);
            alert("Sign up successful! Please sign in.");

            // Move to login screen
            container.classList.remove("sign-up-mode");
        })
        .catch(error => {
            console.error('Sign Up Error:', error);
            alert("Sign up failed: " + error.message);
        });
});