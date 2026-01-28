package com.sem7.carrental.service;

import com.sem7.carrental.dto.BookingRequestDTO;
import com.sem7.carrental.model.Booking;
import com.sem7.carrental.model.Car;
import com.sem7.carrental.model.User;
import com.sem7.carrental.Repository.BookingRepository;
import com.sem7.carrental.Repository.CarRepository;
import com.sem7.carrental.Repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarRepository carRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(String bookingId) {
        return bookingRepository.findById(bookingId).orElse(null);
    }

    public List<Booking> getBookingsByUser(String userId) {
        return bookingRepository.findByUserUserId(userId);
    }

    @Transactional
    public Booking createBookingFromDTO(BookingRequestDTO bookingDTO) {
        // 1. Validate Dates
        if (bookingDTO.getReturnDate().isBefore(bookingDTO.getPickupDate())) {
            throw new IllegalStateException("Return date must be after pickup date.");
        }

        // 2. Fetch User & Car
        User user = userRepository.findById(bookingDTO.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        Car car = carRepository.findById(bookingDTO.getCarId())
                .orElseThrow(() -> new EntityNotFoundException("Car not found"));

        // 3. Check Availability
        if (car.getQuantity() <= 0) {
            throw new IllegalStateException("Car is out of stock.");
        }
        if (!car.isAvailable()) {
            throw new IllegalStateException("Car is not available.");
        }

        // 4. Create Booking
        Booking newBooking = new Booking();
        newBooking.setUser(user);
        newBooking.setCar(car);
        newBooking.setPickupLocation(bookingDTO.getPickupLocation());
        newBooking.setReturnLocation(bookingDTO.getReturnLocation());
        newBooking.setPickupDate(bookingDTO.getPickupDate());
        newBooking.setReturnDate(bookingDTO.getReturnDate());

        // 5. Calculate Price
        long days = ChronoUnit.DAYS.between(bookingDTO.getPickupDate(), bookingDTO.getReturnDate());
        if (days == 0) days = 1;

        double totalAmount = days * car.getPricePerDay();
        newBooking.setTotalAmount(totalAmount);
        newBooking.setPaymentStatus("PENDING");

        // 6. Update Quantity
        int newQuantity = car.getQuantity() - 1;
        car.setQuantity(newQuantity);

        if (newQuantity == 0) {
            car.setAvailable(false);
        }
        carRepository.save(car);

        return bookingRepository.save(newBooking);
    }

    @Transactional
    public void deleteBooking(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new EntityNotFoundException("Booking not found"));

        Car car = booking.getCar();
        if (car != null) {
            car.setQuantity(car.getQuantity() + 1);
            car.setAvailable(true);
            carRepository.save(car);
        }

        bookingRepository.delete(booking);
    }
}