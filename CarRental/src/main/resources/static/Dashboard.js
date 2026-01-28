// This code runs as soon as the dashboard page loads
document.addEventListener("DOMContentLoaded", () => {

    // 1. Find the elements we need to update
    const usernameSpan = document.getElementById("username");
    const reservationListDiv = document.getElementById("reservationList");
    const logoutBtn = document.getElementById("logoutBtn");

    // 2. Get the logged-in user's data from session storage
    const userDataString = sessionStorage.getItem('loggedInUser');

    // 3. Check if user is logged in
    if (!userDataString) {
        // If no user data is found, redirect back to the login page
        alert("You are not logged in. Redirecting to login page.");
        window.location.href = "/"; // Redirect to the root (which loads the login page)
        return; // Stop the rest of the script from running
    }

    // 4. Parse the user data (it's stored as a JSON string)
    const user = JSON.parse(userDataString);

    // 5. Set the welcome message
    usernameSpan.textContent = user.name; // 'name' comes from the User object

    // 6. Fetch this user's reservations from the backend
    fetch(`/api/bookings/user/${user.userId}`) // Use the user's ID
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not fetch reservations.");
            }
            return response.json();
        })
        .then(bookings => {
            // 7. Display the reservations
            displayReservations(bookings);
        })
        .catch(error => {
            console.error("Error fetching reservations:", error);
            reservationListDiv.innerHTML = "<p class='no-reservations'>Could not load reservations.</p>";
        });

    // 8. Add click listener for the logout button
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault(); // Stop the link from navigating immediately

        // Clear the user's data from session
        sessionStorage.removeItem('loggedInUser');

        alert("You have been logged out.");
        window.location.href = "/"; // Redirect to the root login page
    });


    /**
     * This function takes a list of booking objects and renders them to the page.
     */
    function displayReservations(bookings) {
        if (!bookings || bookings.length === 0) {
            reservationListDiv.innerHTML = "<p class='no-reservations'>You have no reservations.</p>";
            return;
        }

        // Loop over each booking and create an HTML card for it
        bookings.forEach(booking => {
            const bookingCard = document.createElement('div');
            bookingCard.className = 'reservation-card';

            // Use the paymentStatus to set a CSS class (e.g., "pending", "paid")
            const statusClass = booking.paymentStatus ? booking.paymentStatus.toLowerCase() : 'pending';

            bookingCard.innerHTML = `
                <div class="details">
                    <h3>${booking.car.brand} ${booking.car.model}</h3>
                    <p><strong>From:</strong> ${booking.pickupDate} <strong>To:</strong> ${booking.returnDate}</p>
                    <p><strong>Location:</strong> ${booking.pickupLocation} - ${booking.returnLocation}</p>
                    <p><strong>Total: ₹</strong> ${booking.totalAmount}</p>
                </div>
                <div class="status ${statusClass}">
                    ${booking.paymentStatus || 'PENDING'}
                </div>
            `;
            reservationListDiv.appendChild(bookingCard);
        });
    }

});