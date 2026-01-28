document.addEventListener("DOMContentLoaded", async () => {

    // 1. Get Booking ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookingId = urlParams.get('bookingId');

    if (!bookingId) {
        alert("Invalid Booking ID.");
        window.location.href = "/dashboard.html";
        return;
    }

    const payButton = document.getElementById("pay-button");
    const messageDiv = document.getElementById("payment-message");

    // 2. Fetch Booking Details (to display summary)
    try {
        const response = await fetch(`/api/bookings/${bookingId}`);
        if (!response.ok) throw new Error("Could not fetch booking details.");

        const booking = await response.json();

        // Display details
        document.getElementById("carName").textContent = `${booking.car.brand} ${booking.car.model}`;
        document.getElementById("totalAmount").textContent = booking.totalAmount.toFixed(2);
        document.getElementById("bookingId").textContent = booking.bookingId;
        document.getElementById("pickupDate").textContent = booking.pickupDate;
        document.getElementById("returnDate").textContent = booking.returnDate;

        // If already paid, disable button
        if (booking.paymentStatus === "PAID") {
            payButton.disabled = true;
            payButton.textContent = "Paid";
            messageDiv.textContent = "This booking is already paid.";
            messageDiv.className = "success";
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Error loading booking details.");
    }


    // 3. Handle Payment Click
    payButton.addEventListener("click", async () => {
        payButton.disabled = true;
        payButton.textContent = "Processing...";

        try {
            // --- Step A: Create Order on Backend ---
            const orderResponse = await fetch('/api/payment/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId: bookingId })
            });

            if (!orderResponse.ok) throw new Error("Failed to initiate payment.");

            const orderData = await orderResponse.json();
            // Expected orderData: { orderId: "order_xxx", amount: 1500, key: "rzp_test_..." }

            // --- Step B: Open Razorpay Options ---
            const options = {
                "key": "rzp_test_YOUR_KEY_ID", // Replace with your actual Key ID or get from backend
                "amount": orderData.amount * 100, // Amount in paise
                "currency": "INR",
                "name": "Car Rental Service",
                "description": "Booking Payment",
                "order_id": orderData.orderId,
                "handler": async function (response) {
                    // --- Step C: Verify Payment on Backend ---
                    await verifyPayment(response, bookingId);
                },
                "prefill": {
                    "name": "User Name", // You can get this from sessionStorage
                    "email": "user@example.com",
                    "contact": "9999999999"
                },
                "theme": {
                    "color": "#4481eb"
                }
            };

            const rzp1 = new Razorpay(options);
            rzp1.on('payment.failed', function (response){
                alert("Payment Failed: " + response.error.description);
                payButton.disabled = false;
                payButton.textContent = "Pay Now";
            });
            rzp1.open();

        } catch (error) {
            console.error("Payment Error:", error);
            alert("Payment initialization failed. Please try again.");
            payButton.disabled = false;
            payButton.textContent = "Pay Now";
        }
    });


    // Helper: Verify Payment
    async function verifyPayment(paymentResponse, bookingId) {
        try {
            const verifyRes = await fetch('/api/payment/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    razorpay_order_id: paymentResponse.razorpay_order_id,
                    razorpay_payment_id: paymentResponse.razorpay_payment_id,
                    razorpay_signature: paymentResponse.razorpay_signature,
                    bookingId: bookingId
                })
            });

            const verifyData = await verifyRes.json();

            if (verifyData.status === "success") {
                messageDiv.textContent = "Payment Successful! Redirecting...";
                messageDiv.className = "success";
                setTimeout(() => {
                    window.location.href = "/dashboard.html";
                }, 2000);
            } else {
                messageDiv.textContent = "Payment Verification Failed.";
                messageDiv.className = "error";
                payButton.disabled = false;
                payButton.textContent = "Pay Now";
            }

        } catch (error) {
            console.error("Verification Error:", error);
            alert("Error verifying payment.");
        }
    }

});