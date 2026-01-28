package com.sem7.carrental.dto;

// This class maps to the JSON body from the sign-up form
public class SignUpRequest {
    private String username;
    private String email;
    private String password;

    // --- THIS IS THE FIX ---
    private String role;
    // --- END OF FIX ---

    // Getters and Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    // --- GETTER AND SETTER FOR ROLE ---
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    // --- END OF FIX ---
}