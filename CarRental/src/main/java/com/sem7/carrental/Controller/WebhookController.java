package com.sem7.carrental.Controller; // Or your main package

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/webhooks") // Base path for all webhooks
public class WebhookController {

    private static final Logger logger = LoggerFactory.getLogger(WebhookController.class);

    // Example endpoint for Stripe webhooks
    @PostMapping("/stripe")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload, // Receive the raw payload as a String
            @RequestHeader("Stripe-Signature") String sigHeader // Get Stripe's signature header
    ) {
        logger.info("Received Stripe Webhook!");
        logger.debug("Payload: {}", payload); // Log payload only if needed (sensitive data!)
        logger.debug("Signature: {}", sigHeader);

        // --- IMPORTANT: Verify the webhook signature ---
        // This step is CRUCIAL for security to ensure the request actually came from Stripe.
        // You'll need your Stripe webhook signing secret (whsec_...) from your dashboard.
        // Stripe's Java library provides utilities for this verification.
        // Example (conceptual - refer to Stripe docs for exact implementation):
        /*
        String endpointSecret = "whsec_YOUR_SIGNING_SECRET"; // Get from config/environment
        try {
            Event event = Webhook.constructEvent(payload, sigHeader, endpointSecret);

            // Handle the event based on its type (event.getType())
            switch (event.getType()) {
                case "payment_intent.succeeded":
                    PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElse(null);
                    logger.info("PaymentIntent succeeded: {}", paymentIntent.getId());
                    // TODO: Update your booking status to PAID using paymentIntent.getId() or metadata
                    break;
                case "payment_intent.payment_failed":
                    PaymentIntent failedPaymentIntent = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElse(null);
                    logger.warn("PaymentIntent failed: {}", failedPaymentIntent.getId());
                    // TODO: Update your booking status to FAILED or notify user
                    break;
                // ... handle other event types
                default:
                    logger.warn("Unhandled event type: {}", event.getType());
            }

        } catch (SignatureVerificationException e) {
            // Invalid signature
            logger.error("Webhook signature verification failed.", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        } catch (Exception e) {
            logger.error("Error processing webhook", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error processing webhook");
        }
        */

        // --- Acknowledge Receipt ---
        // Return a 200 OK status quickly to tell the sender you received it.
        // Processing should ideally happen asynchronously if it takes time.
        logger.info("Webhook received successfully.");
        return ResponseEntity.ok("Received");
    }

    // You can add more @PostMapping endpoints for other services (e.g., /webhooks/github)
}