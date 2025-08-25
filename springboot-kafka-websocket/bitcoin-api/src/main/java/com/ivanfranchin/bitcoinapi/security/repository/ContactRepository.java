package com.ivanfranchin.bitcoinapi.security.repository;

import com.ivanfranchin.bitcoinapi.security.entity.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long> {
  List<Contact> findByOwnerEmailOrderByCreatedAtDesc(String ownerEmail);
  Optional<Contact> findByOwnerEmailAndTargetEmail(String ownerEmail, String targetEmail);
}