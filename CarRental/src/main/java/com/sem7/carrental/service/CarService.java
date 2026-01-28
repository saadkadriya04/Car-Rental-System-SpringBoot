package com.sem7.carrental.service;

import com.sem7.carrental.Repository.CarRepository;
import com.sem7.carrental.model.Car;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CarService {

    @Autowired
    private CarRepository carRepository;

    /**
     * Get all cars (both available and unavailable).
     */
    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    /**
     * Get a specific car by ID.
     */
    public Car getCarById(String carId) {
        return carRepository.findById(carId).orElse(null);
    }

    /**
     * Get only cars that are marked as available.
     */
    public List<Car> getAvailableCars() {
        // This requires the findByAvailable method in CarRepository
        return carRepository.findByAvailable(true);
    }

    /**
     * Save a new car or update an existing one.
     */
    public Car saveCar(Car car) {
        // If it's a new car (no ID), generate a unique ID
        if (car.getCarId() == null || car.getCarId().isEmpty()) {
            car.setCarId(UUID.randomUUID().toString());
        }
        return carRepository.save(car);
    }

    /**
     * Delete a car by ID.
     */
    public void deleteCar(String carId) {
        if (!carRepository.existsById(carId)) {
            throw new EntityNotFoundException("Car not found with ID: " + carId);
        }
        carRepository.deleteById(carId);
    }

    /**
     * Update the availability status of a car.
     */
    public void updateAvailability(String carId, boolean status) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new EntityNotFoundException("Car not found with ID: " + carId));

        car.setAvailable(status);
        carRepository.save(car);
    }
    public List<Car> getAvailableCars(String location) {
        if (location != null && !location.isEmpty() && !location.equals("All")) {
            return carRepository.findByAvailableAndLocation(true, location);
        } else {
            return carRepository.findByAvailable(true);
        }
    }

}