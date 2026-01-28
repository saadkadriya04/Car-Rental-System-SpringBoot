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

    // --- 2. CAR FETCHING & FILTERING LOGIC ---
    const carGrid = document.getElementById("car-grid-container");
    const loadingMessage = document.getElementById("loading-message");
    const locationSelect = document.getElementById("locationSelect"); // Get the location dropdown

    // Function to fetch cars, optionally filtered by location
    async function fetchCars(location = "All") {
        // Reset UI state
        loadingMessage.style.display = 'block';
        loadingMessage.textContent = "Loading available cars...";
        carGrid.innerHTML = "";

        try {
            // Base URL with timestamp to prevent caching
            let url = '/api/cars/available?t=' + new Date().getTime();

            // If a specific location is selected (not "All"), append it to the URL
            if (location && location !== "All") {
                url += `&location=${encodeURIComponent(location)}`;
            }

            const response = await fetch(url);

            if (!response.ok) throw new Error(`Server Error: ${response.status}`);

            const cars = await response.json();
            console.log(`Fetched Cars for location '${location}':`, cars);

            loadingMessage.style.display = 'none';

            if (cars.length === 0) {
                const msg = location !== "All"
                    ? `No cars available in ${location} at this time.`
                    : "No cars are available at this time.";
                carGrid.innerHTML = `<p style="text-align:center; width:100%; font-size:1.2rem; color:#777;">${msg}</p>`;
                return;
            }

            // Render the cars
            cars.forEach(car => {
                const card = document.createElement('div');
                card.className = 'car-card';

                const imgUrl = car.imageUrl || 'https://placehold.co/400x300/e0e0e0/777?text=Car+Image';
                const carLoc = car.location || 'Main Office';

                card.innerHTML = `
                    <img src="${imgUrl}" alt="${car.brand} ${car.model}" style="width:100%; height:200px; object-fit:cover;" onerror="this.src='https://placehold.co/400x300/e0e0e0/777?text=Car+Image'">
                    <div class="car-info" style="padding:15px;">
                        <h3 style="margin:0 0 5px 0;">${car.brand} ${car.model}</h3>
                        <p style="color:#555; margin-bottom:5px;">₹${car.pricePerDay.toFixed(2)}/day • ${car.type}</p>
                        <p style="color:#4481eb; font-size:0.9rem; margin-bottom:15px;">
                            <i class="fas fa-map-marker-alt"></i> ${carLoc}
                        </p>
                        <a href="Reservation.html?id=${car.carId}" class="btn" style="display:block; text-align:center; background:#4481eb; color:white; padding:10px; text-decoration:none; border-radius:5px;">View Details</a>
                    </div>
                `;
                carGrid.appendChild(card);
            });

        } catch (error) {
            console.error("Error:", error);
            loadingMessage.textContent = "Error loading cars. Please refresh.";
            loadingMessage.style.color = "red";
            loadingMessage.style.display = 'block';
        }
    }

    // Initial Load (Fetch all cars)
    fetchCars();

    // Add Event Listener to Dropdown (only if it exists in HTML)
    if (locationSelect) {
        locationSelect.addEventListener("change", (e) => {
            const selectedLocation = e.target.value;
            fetchCars(selectedLocation);
        });
    }
});