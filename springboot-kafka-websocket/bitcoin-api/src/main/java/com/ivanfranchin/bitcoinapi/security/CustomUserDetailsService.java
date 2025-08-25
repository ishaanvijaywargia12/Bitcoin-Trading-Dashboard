package com.ivanfranchin.bitcoinapi.security;

import com.ivanfranchin.bitcoinapi.security.entity.User;
import com.ivanfranchin.bitcoinapi.security.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepo;

    @Autowired
    public CustomUserDetailsService(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepo.findByUsername(username)
                    .orElseThrow(() ->
                        new UsernameNotFoundException("User not found: " + username)
                    );
        return org.springframework.security.core.userdetails.User
                   .withUsername(user.getUsername())
                   .password(user.getPassword())      // hashed
                   .authorities("ROLE_USER")         // adjust as needed
                   .build();
    }
}