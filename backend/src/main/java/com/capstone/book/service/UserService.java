package com.capstone.book.service;


import com.capstone.book.dto.RegisterRequest;
import com.capstone.book.model.User;
import com.capstone.book.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import lombok.extern.log4j.Log4j2;

import java.util.List;

@Service
@Log4j2
public class UserService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        String r = (request.getRoles() == null || request.getRoles().isBlank()) ? "USER" : request.getRoles();
        User u = new User(request.getName(),request.getLastName(),request.getEmail(), passwordEncoder.encode(request.getPassword()), r);
        return repository.save(u);
    }

    public User findByEmail(String email){
        log.debug("Looking up user by email: {}", email);
        return repository.findByEmail(email).orElseThrow(() -> {
            log.warn("User not found by email: {}", email);
            return new RuntimeException("User not found");
        });
    }

    public boolean existsByEmail(String username) {
        return repository.existsByEmail(username);
    }

    public List<User> findAll() {
        return repository.findAll();
    }
}
