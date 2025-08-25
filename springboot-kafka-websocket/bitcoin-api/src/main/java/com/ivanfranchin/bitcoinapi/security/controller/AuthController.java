package com.ivanfranchin.bitcoinapi.security.controller;

import com.ivanfranchin.bitcoinapi.security.entity.User;
import com.ivanfranchin.bitcoinapi.security.repository.UserRepository;
import com.ivanfranchin.bitcoinapi.security.jwt.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authManager;
  private final JwtUtil jwtUtil;

  @PostMapping("/signup")
  public ResponseEntity<?> signup(@RequestBody SignupRequest req) {
    if (userRepository.existsByEmail(req.getEmail())) {
      return ResponseEntity.badRequest().body("Email already in use");
    }
    var user = new com.ivanfranchin.bitcoinapi.security.entity.User();
    user.setEmail(req.getEmail());
    user.setUsername(req.getEmail());
    user.setPassword(passwordEncoder.encode(req.getPassword()));
    userRepository.save(user);
    return ResponseEntity.ok("User registered");
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginRequest req) {
    Authentication auth = authManager.authenticate(
      new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
    UserDetails ud = (UserDetails) auth.getPrincipal();
    String token = jwtUtil.generateToken(ud.getUsername());
    return ResponseEntity.ok(new JwtResponse(token));
  }
}