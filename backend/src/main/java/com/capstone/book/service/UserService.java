package com.capstone.book.service;


import com.capstone.book.dto.RegisterRequest;
import com.capstone.book.model.User;
import com.capstone.book.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import lombok.extern.log4j.Log4j2;

import java.util.List;

/**
 * Service responsible for handling User-related business logic.
 * This class manages user registration, retrieval, and validation.
 */

@Service
@Log4j2
public class UserService {

    // Repository layer for accessing User persistence
    private final UserRepository repository;
    
    // Encoder used to securely hash user passwords
    private final PasswordEncoder passwordEncoder;
    
    /**
     * Constructor-based dependency injection.
     *
     * @param repository UserRepository for database access
     * @param passwordEncoder Password encoder for secure password storage
     */

    public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }
    
    
    /**
     * Registers a new user in the system.
     * - Encodes the password before saving
     * - Assigns a default role if none is provided
     *
     * @param request RegisterRequest containing user input data
     * @return Persisted User entity
     */
    public User register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        
        // Assign default role if no role is specified
        String r = (request.getRoles() == null || request.getRoles().isBlank()) ? "USER" : request.getRoles();
        
        // Create user entity with encoded password
        User u = new User(request.getName(),request.getLastName(),request.getEmail(), passwordEncoder.encode(request.getPassword()), r);
        
        // Persist user in the database
        return repository.save(u);
    }

    
    /**
     * Retrieves a user by email.
     *
     * @param email User email used as unique identifier
     * @return User entity if found
     * @throws RuntimeException if user does not exist
     */
    public User findByEmail(String email){
        log.debug("Looking up user by email: {}", email);
        return repository.findByEmail(email).orElseThrow(() -> {
            log.warn("User not found by email: {}", email);
            return new RuntimeException("User not found");
        });
    }
    
    /**
     * Checks whether a user exists by email.
     *
     * @param username Email to check
     * @return true if user exists, false otherwise
     */
    public boolean existsByEmail(String username) {
        return repository.existsByEmail(username);
    }
    
/**
     * Retrieves all users from the database.
     *
     * @return List of all User entities
     */

    public List<User> findAll() {
        return repository.findAll();
    }
}
