document.addEventListener("DOMContentLoaded", () => {

    // --- 1. LOGIN/LOGOUT LOGIC ---
    const authContainer = document.getElementById("auth-container");
    const userDataString = sessionStorage.getItem('loggedInUser');

    if (userDataString) {
        const user = JSON.parse(userDataString);
        authContainer.innerHTML = `
            <span id="welcome-user" style="font-weight:600; color:#333; margin-right:10px;">Welcome, ${user.name}!</span>
            <button class="btn-logout" id="logout-btn" style="background-color:#d9534f; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;">Logout</button>
        `;
        document.getElementById("logout-btn").addEventListener("click", () => {
            sessionStorage.removeItem('loggedInUser');
            alert("You have been logged out.");
            window.location.href = "/Index.html";
        });

        // Pre-fill form
        const nameInput = document.querySelector('input[placeholder="Your Name"]');
        const emailInput = document.querySelector('input[placeholder="Your Email"]');
        if(nameInput && !nameInput.value) nameInput.value = user.name;
        if(emailInput && !emailInput.value) emailInput.value = user.email;

    } else {
        authContainer.innerHTML = `
            <button class="btn-in" onclick="window.location.href='/Index.html'">Sign In</button>
            <button class="btn-up" onclick="window.location.href='/Index.html'">Sign Up</button>
        `;
    }

    // --- 2. CONTACT FORM SUBMISSION LOGIC ---
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const formData = {
                name: contactForm.querySelector('input[placeholder="Your Name"]').value,
                email: contactForm.querySelector('input[placeholder="Your Email"]').value,
                phone: contactForm.querySelector('input[placeholder="Phone Number"]').value,
                message: contactForm.querySelector('textarea').value
            };

            // Send to backend
            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
                .then(response => {
                    if (response.ok) {
                        alert("Thank you, " + formData.name + "! Your message has been sent.");
                        contactForm.reset();
                        // Re-fill if logged in
                        if (userDataString) {
                            const user = JSON.parse(userDataString);
                            const nameInput = document.querySelector('input[placeholder="Your Name"]');
                            const emailInput = document.querySelector('input[placeholder="Your Email"]');
                            if(nameInput) nameInput.value = user.name;
                            if(emailInput) emailInput.value = user.email;
                        }
                    } else {
                        alert("Failed to send message. Please try again.");
                    }
                })
                .catch(error => {
                    console.error("Error:", error);
                    alert("An error occurred.");
                });
        });
    }
});