package com.capstone.book.dto;

/**
 * Data Transfer Object for authentication requests.
 * Encapsulates the user credentials (email and password) required for login.
 */
public class AuthRequest {
    private String email;
    private String password;

    public AuthRequest() {
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}