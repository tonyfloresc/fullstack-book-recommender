package com.capstone.book.dto;

/**
 * Data Transfer Object for authentication responses.
 * Contains the JWT token returned after a successful login or registration.
 */
public class AuthResponse {
    private String token;

    public AuthResponse() {
    }



    public AuthResponse(String token) {
        this.token = token;
    }


    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
