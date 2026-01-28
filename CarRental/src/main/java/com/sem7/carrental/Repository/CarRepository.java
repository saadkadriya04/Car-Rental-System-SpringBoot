package com.sem7.carrental.Repository;

import com.sem7.carrental.model.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CarRepository extends JpaRepository<Car, String> {

    /**
     * Finds all cars by their availability status.
     * This matches the 'private boolean available' field in your Car.java
     */
    List<Car> findByAvailable(boolean available);
    List<Car> findByAvailableAndLocation(boolean available, String location);

}