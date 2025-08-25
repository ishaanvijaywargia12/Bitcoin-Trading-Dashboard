package com.ivanfranchin.bitcoinapi.security.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id @GeneratedValue
    private Long id;

    public Long getId() {
        return id;
    }

    @Column(unique = true, nullable = false)
    private String username;

    public void setUsername(String username) {
        this.username = username;
    }

    @Column(nullable = false)
    private String password;

    @Column(unique = true, nullable = false)
    private String email;

    public void setPassword(String password) {
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    // ← Add these getters (or use Lombok @Getter)
    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }

    // no-arg constructor, setters, equals/hashCode, etc.
}