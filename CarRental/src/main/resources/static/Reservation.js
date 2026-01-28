document.addEventListener("DOMContentLoaded", async () => {

    // --- 1. LOGIN CHECK ---
    const authContainer = document.getElementById("auth-container");
    const userDataString = sessionStorage.getItem('loggedInUser');
    let user = null;

    if (authContainer) {
        if (userDataString) {
            user = JSON.parse(userDataString);
            authContainer.innerHTML = `
                <span id="welcome-user" style="font-weight:600; color:#333; margin-right:10px;">Welcome, ${user.name}!</span>
                <button class="btn-logout" id="logout-btn" style="background-color:#d9534f; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;">Logout</button>
            `;

            const logoutBtn = document.getElementById("logout-btn");
            if (logoutBtn) {
                logoutBtn.addEventListener("click", () => {
                    sessionStorage.removeItem('loggedInUser');
                    alert("You have been logged out.");
                    window.location.href = "/Index.html";
                });
            }
        } else {
            authContainer.innerHTML = `
                <button class="btn-in" onclick="window.location.href='/Index.html'">Sign In</button>
                <button class="btn-up" onclick="window.location.href='/Index.html'">Sign Up</button>
            `;
        }
    }

    // --- 2. GET CAR ID FROM URL ---
    const urlParams = new URLSearchParams(window.location.search);
    const carId = urlParams.get('id');

    if (!carId) {
        alert("No car selected. Redirecting to Pricing page.");
        window.location.href = "Pricing.html";
        return;
    }

    // --- 3. FETCH CAR DETAILS ---
    try {
        // Fetch car details from backend
        const response = await fetch(`/api/cars/${carId}`);
        if (!response.ok) throw new Error("Car not found");

        const car = await response.json();

        // Populate Page
        const carNameEl = document.getElementById("carName");
        const carPriceEl = document.getElementById("carPrice");
        const carTypeEl = document.getElementById("carType");
        const carImageEl = document.getElementById("carImage");

        // Location Elements
        const carLocationDisplay = document.getElementById("carLocationDisplay");
        const pickupLocationInput = document.getElementById("pickupLocation");
        const returnLocationSelect = document.getElementById("returnLocation");

        if(carNameEl) carNameEl.textContent = `${car.brand} ${car.model}`;
        if(carPriceEl) carPriceEl.textContent = car.pricePerDay.toFixed(2);
        if(carTypeEl) carTypeEl.textContent = car.type;

        if(carImageEl) {
            carImageEl.src = car.imageUrl || "https://placehold.co/600x400?text=No+Image";
        }

        // --- LOCATION LOGIC ---
        const carLocation = car.location || "Main Office";

        if(carLocationDisplay) carLocationDisplay.textContent = carLocation;
        if(pickupLocationInput) pickupLocationInput.value = carLocation;

        if(returnLocationSelect) {
            returnLocationSelect.value = carLocation;
            if(!returnLocationSelect.value) {
                returnLocationSelect.selectedIndex = 0;
            }
        }

        // Set default dates
        const today = new Date().toISOString().split('T')[0];
        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);
        const tomorrow = tomorrowDate.toISOString().split('T')[0];

        const pickupInput = document.getElementById("pickupDate");
        const returnInput = document.getElementById("returnDate");

        if(pickupInput) {
            pickupInput.value = today;
            pickupInput.min = today;
        }
        if(returnInput) {
            returnInput.value = tomorrow;
            returnInput.min = tomorrow;
        }


        // --- 4. HANDLE BOOKING ---
        const reserveBtn = document.getElementById("reserveBtn");

        if (reserveBtn) {
            reserveBtn.addEventListener("click", async () => {
                if (!user) {
                    alert("Please login to book a car.");
                    window.location.href = "/Index.html";
                    return;
                }

                const pickupDate = document.getElementById("pickupDate").value;
                const returnDate = document.getElementById("returnDate").value;
                const returnLocation = document.getElementById("returnLocation").value;

                if (!pickupDate || !returnDate) {
                    alert("Please select valid dates.");
                    return;
                }

                if (!returnLocation) {
                    alert("Please select a return location.");
                    return;
                }

                const bookingData = {
                    userId: user.userId,
                    carId: car.carId,
                    pickupLocation: carLocation,
                    returnLocation: returnLocation,
                    pickupDate: pickupDate,
                    returnDate: returnDate
                };

                try {
                    const bookingRes = await fetch('/api/bookings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(bookingData)
                    });

                    if (bookingRes.ok) {
                        const booking = await bookingRes.json();
                        // --- REDIRECT TO PAYMENT PAGE ---
                        window.location.href = `payment.html?bookingId=${booking.bookingId}`;
                    } else {
                        const err = await bookingRes.json();
                        const msg = (err && err.message) ? err.message : "Unknown error";
                        alert("Booking Failed: " + msg);
                    }
                } catch (error) {
                    console.error("Booking Error:", error);
                    alert("An error occurred. Please try again.");
                }
            });
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Could not load car details.");
    }
});