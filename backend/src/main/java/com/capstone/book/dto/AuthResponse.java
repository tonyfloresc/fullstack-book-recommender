package com.capstone.book.dto;

public class AuthResponse {
    private String token;
    private String roles;

    public AuthResponse() {
    }

    public String getRoles() {
        return roles;
    }

    public void setRoles(String roles) {
        this.roles = roles;
    }

    public AuthResponse(String token) {
        this.token = token;
    }

    public AuthResponse(String token, String roles) {
        this.token = token;
        this.roles = roles;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
