package com.ivanfranchin.bitcoinapi.security.repository;

import com.ivanfranchin.bitcoinapi.security.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User,Long> {
  Optional<User> findByEmail(String email);
  boolean existsByEmail(String email);
  Optional<User> findByUsername(String username);
  List<User> findTop10ByEmailContainingIgnoreCase(String q);
}