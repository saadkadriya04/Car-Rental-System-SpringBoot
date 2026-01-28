// This code runs as soon as the admin page loads
document.addEventListener("DOMContentLoaded", () => {

    // --- 1. CRITICAL: Security Check ---
    const userDataString = sessionStorage.getItem('loggedInUser');
    let user = null;

    if (userDataString) {
        user = JSON.parse(userDataString);
    }

    // If user is NOT logged in, or if their role is NOT ADMIN, kick them out.
    if (!user || user.role !== "ADMIN") {
        alert("Access Denied. You must be an admin to view this page.");
        window.location.href = "/Index.html"; // Redirect to login page
        return; // Stop running the rest of the script
    }

    // --- 2. Get Element References ---
    const contentArea = document.getElementById("content-area");
    const contentTitle = document.getElementById("content-title");

    const navLinks = {
        cars: document.getElementById("nav-cars"),
        bookings: document.getElementById("nav-bookings"),
        users: document.getElementById("nav-users"),
        messages: document.getElementById("nav-messages"),
        logout: document.getElementById("nav-logout")
    };

    // Modal elements
    const modal = document.getElementById("addCarModal");
    const addCarBtn = document.getElementById("add-car-btn");
    const closeBtn = document.querySelector(".close-btn");
    const addCarForm = document.getElementById("add-car-form");


    // --- 3. Navigation Logic ---
    function setActiveLink(link) {
        // Remove 'active' from all links
        Object.values(navLinks).forEach(a => {
            if(a) a.classList.remove("active");
        });
        // Add 'active' to the clicked link
        if(link) link.classList.add("active");
    }

    // Check if elements exist before adding listeners
    if(navLinks.cars) navLinks.cars.addEventListener("click", (e) => {
        e.preventDefault();
        contentTitle.textContent = "Manage Cars";
        if(addCarBtn) addCarBtn.style.display = "block";
        setActiveLink(navLinks.cars);
        loadCars();
    });

    if(navLinks.bookings) navLinks.bookings.addEventListener("click", (e) => {
        e.preventDefault();
        contentTitle.textContent = "Monitor Bookings";
        if(addCarBtn) addCarBtn.style.display = "none";
        setActiveLink(navLinks.bookings);
        loadBookings();
    });

    if(navLinks.users) navLinks.users.addEventListener("click", (e) => {
        e.preventDefault();
        contentTitle.textContent = "Manage Users";
        if(addCarBtn) addCarBtn.style.display = "none";
        setActiveLink(navLinks.users);
        loadUsers();
    });

    if(navLinks.messages) navLinks.messages.addEventListener("click", (e) => {
        e.preventDefault();
        contentTitle.textContent = "User Messages";
        if(addCarBtn) addCarBtn.style.display = "none";
        setActiveLink(navLinks.messages);
        loadMessages();
    });

    if(navLinks.logout) navLinks.logout.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.removeItem('loggedInUser');
        alert("You have been logged out.");
        window.location.href = "/Index.html";
    });


    // --- 4. Page Load Functions (Fetch data from API) ---

    // Load Cars
    async function loadCars() {
        contentArea.innerHTML = "<p>Loading cars...</p>";
        try {
            const response = await fetch('/api/cars');
            const cars = await response.json();

            if (cars.length === 0) {
                contentArea.innerHTML = "<p>No cars found. Click 'Add New Car' to begin.</p>";
                return;
            }

            const table = createTable(['Car ID', 'Image', 'Brand', 'Model', 'Type', 'Price/Day', 'Qty', 'Location', 'Available', 'Actions']);

            cars.forEach(car => {
                const row = table.insertRow();
                const imgUrl = car.imageUrl || 'https://placehold.co/100x60?text=No+Image';

                // Availability Toggle Button Logic
                const availClass = car.available ? 'btn-success' : 'btn-secondary';
                const availText = car.available ? 'Yes' : 'No';
                const carLoc = car.location || 'Main Office';

                row.innerHTML = `
                    <td>${car.carId}</td>
                    <td><img src="${imgUrl}" alt="${car.brand}" style="width: 100px; height: auto; border-radius: 4px;"></td>
                    <td>${car.brand}</td>
                    <td>${car.model}</td>
                    <td>${car.type}</td>
                    <td>₹${car.pricePerDay.toFixed(2)}</td>
                    <td>${car.quantity}</td>
                    <td>${carLoc}</td>
                    <td>
                        <button class="btn ${availClass} btn-toggle-avail" data-id="${car.carId}" data-status="${car.available}">
                            ${availText}
                        </button>
                    </td>
                    <td>
                        <button class="btn btn-danger btn-delete" data-type="car" data-id="${car.carId}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
            });
            contentArea.innerHTML = "";
            contentArea.appendChild(table);

            attachDeleteListeners();
            attachAvailabilityListeners();

        } catch (error) {
            console.error("Error loading cars:", error);
            contentArea.innerHTML = "<p style='color: red;'>Error loading cars.</p>";
        }
    }

    // Load Bookings
    async function loadBookings() {
        contentArea.innerHTML = "<p>Loading bookings...</p>";
        try {
            const response = await fetch('/api/bookings');
            const bookings = await response.json();

            if (bookings.length === 0) {
                contentArea.innerHTML = "<p>No bookings found.</p>";
                return;
            }

            // --- UPDATED TABLE HEADERS ---
            const table = createTable(['Booking ID', 'User', 'Car', 'Dates', 'Locations', 'Total', 'Status', 'Actions']);

            bookings.forEach(booking => {
                const row = table.insertRow();
                const statusClass = `status-${(booking.paymentStatus || 'pending').toLowerCase()}`;

                // --- UPDATED ROW CONTENT ---
                row.innerHTML = `
                    <td>${booking.bookingId.substring(0,8)}...</td>
                    <td>${booking.user ? booking.user.name : 'N/A'}</td>
                    <td>${booking.car ? `${booking.car.brand} ${booking.car.model}` : 'N/A'}</td>
                    <td>
                        <small>From:</small> ${booking.pickupDate}<br>
                        <small>To:</small> ${booking.returnDate}
                    </td>
                    <td>
                        <small>Pick:</small> ${booking.pickupLocation || '-'}<br>
                        <small>Drop:</small> ${booking.returnLocation || '-'}
                    </td>
                    <td>₹${booking.totalAmount ? booking.totalAmount.toFixed(2) : 'N/A'}</td>
                    <td class="${statusClass}">${booking.paymentStatus || 'PENDING'}</td>
                    <td>
                        <button class="btn btn-danger btn-delete" data-type="booking" data-id="${booking.bookingId}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
            });
            contentArea.innerHTML = "";
            contentArea.appendChild(table);

            attachDeleteListeners();

        } catch (error) {
            console.error("Error loading bookings:", error);
            contentArea.innerHTML = "<p style='color: red;'>Error loading bookings.</p>";
        }
    }

    // Load Users
    async function loadUsers() {
        contentArea.innerHTML = "<p>Loading users...</p>";
        try {
            const response = await fetch('/api/users');

            if (!response.ok) {
                throw new Error(`Server returned ${response.status}: ${response.statusText}`);
            }

            let users = await response.json();

            // Filter out any user whose role is 'ADMIN'
            users = users.filter(u => u.role !== 'ADMIN');

            if (users.length === 0) {
                contentArea.innerHTML = "<p>No users found.</p>";
                return;
            }

            const table = createTable(['User ID', 'Name', 'Email', 'Role', 'Actions']);

            users.forEach(user => {
                const row = table.insertRow();
                row.innerHTML = `
                    <td>${user.userId}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>
                        <button class="btn btn-danger btn-delete" data-type="user" data-id="${user.userId}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
            });
            contentArea.innerHTML = "";
            contentArea.appendChild(table);

            attachDeleteListeners();

        } catch (error) {
            console.error("Error loading users:", error);
            contentArea.innerHTML = `<p style='color: red;'>Error loading users: ${error.message}</p>`;
        }
    }

    // Load Messages
    async function loadMessages() {
        contentArea.innerHTML = "<p>Loading messages...</p>";
        try {
            const response = await fetch('/api/contact');
            const messages = await response.json();

            if (messages.length === 0) {
                contentArea.innerHTML = "<p>No messages found.</p>";
                return;
            }

            const table = createTable(['Date', 'Name', 'Email', 'Phone', 'Message', 'Actions']);

            messages.forEach(msg => {
                const row = table.insertRow();
                const date = new Date(msg.submittedAt).toLocaleDateString() + ' ' + new Date(msg.submittedAt).toLocaleTimeString();

                row.innerHTML = `
                    <td>${date}</td>
                    <td>${msg.name}</td>
                    <td>${msg.email}</td>
                    <td>${msg.phone || '-'}</td>
                    <td>${msg.message}</td>
                    <td>
                        <button class="btn btn-danger btn-delete" data-type="message" data-id="${msg.id}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
            });
            contentArea.innerHTML = "";
            contentArea.appendChild(table);

            attachDeleteListeners();

        } catch (error) {
            console.error("Error loading messages:", error);
            contentArea.innerHTML = "<p style='color: red;'>Error loading messages.</p>";
        }
    }

    // Helper to create a table
    function createTable(headers) {
        const table = document.createElement('table');
        table.className = 'data-table';
        const thead = table.createTHead();
        const headerRow = thead.insertRow();
        headers.forEach(text => {
            const th = document.createElement('th');
            th.textContent = text;
            headerRow.appendChild(th);
        });
        table.createTBody();
        return table;
    }

    function attachDeleteListeners() {
        document.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", handleDeleteClick);
        });
    }

    // --- 5. Car Management Logic (Modal) ---

    if(addCarBtn) addCarBtn.addEventListener('click', () => {
        modal.classList.add('show');
    });

    if(closeBtn) closeBtn.addEventListener('click', () => {
        modal.classList.remove('show');
    });

    // Handle "Add New Car" form submission
    if(addCarForm) addCarForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        const carImageFile = document.getElementById('carImageFile').files[0];

        if (!carImageFile) {
            alert("Please select an image file.");
            return;
        }

        formData.append('file', carImageFile);
        formData.append('brand', document.getElementById('carBrand').value);
        formData.append('model', document.getElementById('carModel').value);
        formData.append('type', document.getElementById('carType').value);
        formData.append('pricePerDay', document.getElementById('carPrice').value);
        formData.append('quantity', document.getElementById('carQuantity').value);

        const locationInput = document.getElementById('carLocation');
        const locationValue = locationInput ? locationInput.value : "Main Office";
        formData.append('location', locationValue);

        try {
            const response = await fetch('/api/cars', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                alert("Car added successfully!");
                modal.classList.remove('show');
                addCarForm.reset();
                loadCars();
            } else {
                throw new Error(await response.text());
            }
        } catch (error) {
            console.error("Error adding car:", error);
            alert("Error adding car: " + error.message);
        }
    });

    // --- 6. Dynamic Delete Logic ---
    async function handleDeleteClick(e) {
        const btn = e.currentTarget;
        const type = btn.dataset.type;
        const id = btn.dataset.id;

        if (!confirm(`Are you sure you want to delete this ${type} (ID: ${id})?`)) {
            return;
        }

        let url = "";
        let reloadFunction = null;

        if (type === 'car') {
            url = `/api/cars/${id}`;
            reloadFunction = loadCars;
        } else if (type === 'booking') {
            url = `/api/bookings/${id}`;
            reloadFunction = loadBookings;
        } else if (type === 'user') {
            url = `/api/users/${id}`;
            reloadFunction = loadUsers;
        } else if (type === 'message') {
            url = `/api/contact/${id}`;
            reloadFunction = loadMessages;
        } else {
            return;
        }

        try {
            const response = await fetch(url, { method: 'DELETE' });
            if (response.ok) {
                alert(`${type} deleted successfully!`);
                reloadFunction();
            } else {
                throw new Error(await response.text());
            }
        } catch (error) {
            alert(`Error deleting ${type}: ${error.message}`);
        }
    }

    // --- 7. Logout ---
    if(navLinks.logout) navLinks.logout.addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem('loggedInUser');
        alert("You have been logged out.");
        window.location.href = "/Index.html";
    });

    // Function to attach listeners to availability buttons
    function attachAvailabilityListeners() {
        document.querySelectorAll(".btn-toggle-avail").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const carId = e.target.dataset.id;
                const currentStatus = e.target.dataset.status === 'true';
                const newStatus = !currentStatus;

                try {
                    const response = await fetch(`/api/cars/${carId}/availability?status=${newStatus}`, {
                        method: 'PUT'
                    });

                    if (response.ok) {
                        loadCars();
                    } else {
                        alert("Failed to update status.");
                    }
                } catch (error) {
                    console.error("Error updating status:", error);
                    alert("Error updating status.");
                }
            });
        });
    }

    // --- 8. Initial Page Load ---
    loadCars();
});