package com.sem7.carrental.Controller;

import com.sem7.carrental.dto.LoginRequest;
import com.sem7.carrental.dto.SignUpRequest;
import com.sem7.carrental.model.User;
import com.sem7.carrental.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth") // Base URL for all auth endpoints
public class AuthController {

    @Autowired
    private AuthService authService;

    /**
     * This endpoint handles the Sign Up form submission.
     * It listens for POST requests to /api/auth/register.
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody SignUpRequest signUpRequest) {
        try {
            User registeredUser = authService.registerUser(signUpRequest);
            return ResponseEntity.ok(registeredUser);
        } catch (RuntimeException e) {
            // Return a 400 Bad Request if the username is taken
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * This endpoint handles the Sign In form submission.
     * It listens for POST requests to /api/auth/login.
     */
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            User user = authService.loginUser(loginRequest);
            // On success, return the User object
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            // On failure, return a 401 Unauthorized status
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }
}