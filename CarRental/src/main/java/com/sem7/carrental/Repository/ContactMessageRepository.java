package com.sem7.carrental.Repository;

import com.sem7.carrental.model.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    // Find all messages, ordered by submission date (newest first)
    List<ContactMessage> findAllByOrderBySubmittedAtDesc();
}