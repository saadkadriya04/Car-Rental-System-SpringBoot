package com.sem7.carrental.service;

import com.sem7.carrental.model.User;
import com.sem7.carrental.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional; // Import Optional

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Retrieves all users from the database.
     * @return a list of all User objects.
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Finds a single user by their unique ID.
     * .orElse(null) is used to "unwrap" the Optional<User>
     * and return null if the user is not found.
     *
     * @param userId The ID of the user to find.
     * @return The User object, or null if not found.
     */
    public User getUserById(String userId) {
        return userRepository.findById(userId).orElse(null);
    }

    /**
     * Saves or updates a user in the database.
     *
     * WARNING: This method saves the user as-is.
     * If you save a new user with this, their password will be plain text,
     * and they will NOT be able to log in using the AuthService.
     *
     * Only use the AuthService.registerUser() method to create new users.
     *
     * @param user The User object to save.
     * @return The saved User object.
     */
    public User saveUser(User user) {
        return userRepository.save(user);
    }

    /**
     * Deletes a user from the database by their ID.
     * @param userId The ID of the user to delete.
     */
    public void deleteUser(String userId) {
        userRepository.deleteById(userId);
    }

    /**
     * Finds a user by their email address.
     * This relies on the findByEmail() method being added
     * to your UserRepository interface.
     *
     * @param email The email address to search for.
     * @return The User object, or null if not found.
     */
    public User findByEmail(String email) {
        // This line is corrected to call the right method
        // and properly handle the Optional<User> return type.
        return userRepository.findByEmail(email).orElse(null);
    }
}