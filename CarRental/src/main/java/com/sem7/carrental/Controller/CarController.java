package com.sem7.carrental.Controller;

import com.sem7.carrental.model.Car;
import com.sem7.carrental.service.CarService;
import com.sem7.carrental.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/cars") // Base URL for all car endpoints
public class CarController {

    @Autowired
    private CarService carService;

    @Autowired
    private FileStorageService fileStorageService;

    /**
     * GET /api/cars
     * Gets all cars. Used by the Admin Dashboard.
     */
    @GetMapping
    public List<Car> getAllCars() {
        return carService.getAllCars();
    }

    /**
     * GET /api/cars/available
     * Gets only the available cars.
     * NOW ACCEPTS OPTIONAL LOCATION PARAMETER
     */
    @GetMapping("/available")
    public List<Car> getAvailableCars(@RequestParam(required = false) String location) {
        return carService.getAvailableCars(location);
    }

    /**
     * GET /api/cars/{id}
     * Gets a single car by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Car> getCarById(@PathVariable String id) {
        Car car = carService.getCarById(id);
        if (car != null) {
            return ResponseEntity.ok(car);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * POST /api/cars
     * Creates a new car with an Image and Quantity.
     * NOW ACCEPTS LOCATION PARAMETER
     * This matches the FormData sent by admin.js
     */
    @PostMapping
    public ResponseEntity<Car> createCar(
            @RequestParam("file") MultipartFile file,
            @RequestParam("brand") String brand,
            @RequestParam("model") String model,
            @RequestParam("type") String type,
            @RequestParam("pricePerDay") double pricePerDay,
            @RequestParam("quantity") int quantity,
            @RequestParam("location") String location // <-- NEW PARAMETER
    ) {
        try {
            // 1. Save the image file and get its path
            String imageUrl = fileStorageService.save(file);

            // 2. Create a new Car object
            Car newCar = new Car();
            newCar.setBrand(brand);
            newCar.setModel(model);
            newCar.setType(type);
            newCar.setPricePerDay(pricePerDay);
            newCar.setQuantity(quantity);
            newCar.setLocation(location); // Set location
            newCar.setImageUrl(imageUrl);

            // Logic: If quantity > 0, it is available.
            newCar.setAvailable(quantity > 0);

            // 3. Save the Car object to the database
            Car savedCar = carService.saveCar(newCar);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedCar);

        } catch (Exception e) {
            e.printStackTrace(); // This will print the exact error to your IntelliJ console
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * PUT /api/cars/{id}/availability
     * Updates the availability status of a car.
     */
    @PutMapping("/{id}/availability")
    public ResponseEntity<Void> updateAvailability(@PathVariable String id, @RequestParam boolean status) {
        try {
            carService.updateAvailability(id, status);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * DELETE /api/cars/{id}
     * Deletes a car. Used by the Admin Dashboard.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable String id) {
        try {
            carService.deleteCar(id);
            return ResponseEntity.noContent().build(); // 204 No Content
        } catch (Exception e) {
            return ResponseEntity.notFound().build(); // 404 Not Found
        }
    }
}