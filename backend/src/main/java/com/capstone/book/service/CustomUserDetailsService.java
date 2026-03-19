package com.capstone.book.service;

import com.capstone.book.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import com.capstone.book.model.User;
import lombok.extern.log4j.Log4j2;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Loads user-specific data for Spring Security authentication.
 * Fetches the user by email and maps roles to Spring Security authorities.
 */
@Service
@Log4j2
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository repository;

    public CustomUserDetailsService(UserRepository repository) {
        this.repository = repository;
    }

    /**
     * Loads a user by email and builds a Spring Security UserDetails instance.
     *
     * @param email user identifier (used as username)
     * @return UserDetails with credentials and authorities
     * @throws UsernameNotFoundException if the user does not exist
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        log.debug("Loading UserDetails for authentication: {}", email);

        // Fetch domain user or fail with UsernameNotFoundException
        User u = repository.findByEmail(email).orElseThrow(() -> {
            log.warn("Authentication failed, user not found: {}", email);
            return new UsernameNotFoundException("User not found");
        });

        // Split comma-separated roles, normalize with ROLE_ prefix, and map to authorities
        List<SimpleGrantedAuthority> authorities = Arrays.stream(u.getRoles().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r) // Ensure Spring's ROLE_ convention
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toList());

        // Build framework UserDetails with email as username, hashed password, and authorities
        return new org.springframework.security.core.userdetails.User(
                u.getEmail(),
                u.getPassword(),
                authorities
        );
    }
}