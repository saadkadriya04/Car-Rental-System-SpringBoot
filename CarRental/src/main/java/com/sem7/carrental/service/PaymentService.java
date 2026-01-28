package com.sem7.carrental.service;

import com.stripe.Stripe; // Example using Stripe
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class PaymentService {

    @Value("${stripe.secret.key}") // Inject secret key from properties
    private String secretKey;

    @PostConstruct // Initialize Stripe API key after the bean is created
    public void init() {
        Stripe.apiKey = secretKey;
    }

    // Example method to create a payment intent (Stripe specific)
    public PaymentIntent createPaymentIntent(double amount, String currency) throws Exception {
        // Amount needs to be in the smallest currency unit (e.g., cents for USD, paise for INR)
        long amountInCents = Math.round(amount * 100);

        PaymentIntentCreateParams params =
                PaymentIntentCreateParams.builder()
                        .setAmount(amountInCents)
                        .setCurrency(currency.toLowerCase()) // e.g., "usd", "inr"
                        // Add payment method types allowed by Stripe
                        .addPaymentMethodType("card")
                        .build();

        return PaymentIntent.create(params);
    }

    // You might add methods here to handle payment confirmations, refunds, etc.
}