document.addEventListener("DOMContentLoaded", async () => {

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
    } else {
        authContainer.innerHTML = `
            <button class="btn-in" onclick="window.location.href='/Index.html'">Sign In</button>
            <button class="btn-up" onclick="window.location.href='/Index.html'">Sign Up</button>
        `;
    }

    // --- 2. FETCH ALL CARS ---
    const carGrid = document.getElementById("featured-car-grid");
    const loadingMessage = document.getElementById("loading-message");

    try {
        // Fetch ALL cars, not just available ones
        const response = await fetch('/api/cars?t=' + new Date().getTime());

        if (!response.ok) throw new Error(`Server Error: ${response.status}`);

        const cars = await response.json();

        if (cars.length === 0) {
            loadingMessage.textContent = "No cars found.";
            return;
        }

        loadingMessage.style.display = 'none';
        carGrid.innerHTML = "";

        // Limit to first 3-6 cars for the home page if you want
        // cars = cars.slice(0, 6);

        cars.forEach(car => {
            const card = document.createElement('div');
            card.className = 'car-card';

            const imgUrl = car.imageUrl || 'https://placehold.co/400x300/e0e0e0/777?text=Car+Image';

            // Determine button state based on availability
            let buttonHtml;
            if (car.available && car.quantity > 0) {
                buttonHtml = `<a href="Reservation.html?id=${car.carId}" class="btn" style="display:block; text-align:center; background:#4481eb; color:white; padding:10px; text-decoration:none; border-radius:5px;">Book Now</a>`;
            } else {
                buttonHtml = `<button disabled style="display:block; width:100%; text-align:center; background:#ccc; color:#666; padding:10px; border:none; border-radius:5px; cursor:not-allowed;">Out of Stock</button>`;
            }

            card.innerHTML = `
                <img src="${imgUrl}" alt="${car.brand}" style="width:100%; height:200px; object-fit:cover;" onerror="this.src='https://placehold.co/400x300/e0e0e0/777?text=Car+Image'">
                <div class="car-info" style="padding:15px;">
                    <h3 style="margin:0 0 10px 0;">${car.brand} ${car.model}</h3>
                    <p style="color:#555; margin-bottom:15px;">₹${car.pricePerDay.toFixed(2)}/day • ${car.type}</p>
                    ${buttonHtml}
                </div>
            `;
            carGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Error:", error);
        loadingMessage.textContent = "Error loading cars. Please refresh.";
        loadingMessage.style.color = "red";
    }
});