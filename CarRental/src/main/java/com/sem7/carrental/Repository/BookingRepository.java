package com.sem7.carrental.Repository;

import com.sem7.carrental.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, String> {

    /**
     * Finds all Bookings where the 'user' object's 'userId' field matches.
     * Used by the User Dashboard.
     */
    List<Booking> findByUserUserId(String userId);

}