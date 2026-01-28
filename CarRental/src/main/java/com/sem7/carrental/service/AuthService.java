package com.sem7.carrental.service;

// --- ADD ALL THESE IMPORTS ---
import com.sem7.carrental.Repository.UserRepository;
import com.sem7.carrental.dto.LoginRequest;
import com.sem7.carrental.dto.SignUpRequest;
import com.sem7.carrental.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.UUID;
// --- END OF IMPORTS ---

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Registers a new user.
     */
    public User registerUser(SignUpRequest signUpRequest) {
        // 1. Check if username (name) already exists
        if (userRepository.findByName(signUpRequest.getUsername()).isPresent()) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        // 2. Create new user's account
        User user = new User();

        // 3. Manually generate a unique String ID for the user
        user.setUserId(UUID.randomUUID().toString());

        user.setName(signUpRequest.getUsername()); // We map 'username' from the form to the 'name' field
        user.setEmail(signUpRequest.getEmail());

        // 4. HASH the password before saving
        user.setPassword(passwordEncoder.encode(signUpRequest.getPassword()));

        // 5. Get the role from the request
        String role = signUpRequest.getRole();
        if (role == null || !(role.equalsIgnoreCase("ADMIN") || role.equalsIgnoreCase("USER"))) {
            role = "USER"; // Default to USER if invalid
        }
        user.setRole(role.toUpperCase()); // Set the role from the request

        // 6. Save the new user to the database
        return userRepository.save(user);
    }

    /**
     * Authenticates a user's login attempt.
     */
    public User loginUser(LoginRequest loginRequest) {
        // 1. Find the user by their username
        User user = userRepository.findByName(loginRequest.getUsername())
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        // 2. Check if the submitted password matches the hashed password in the database
        if (passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            // 3. Passwords match, return the user object
            return user;
        } else {
            // 4. Passwords don't match
            throw new RuntimeException("Error: Invalid credentials.");
        }
    }
}