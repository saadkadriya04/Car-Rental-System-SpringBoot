package com.sem7.carrental.Repository;

import com.sem7.carrental.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {

    /**
     * Finds a user by their name (which we are using as the username).
     * Spring Data JPA automatically creates this query for us.
     */
    Optional<User> findByName(String name);

    /**
     * Finds a user by their email address.
     * Spring Data JPA will automatically create this query.
     */
    Optional<User> findByEmail(String email);
}