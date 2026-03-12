package com.capstone.book.service;


import com.capstone.book.dto.RegisterRequest;
import com.capstone.book.model.User;
import com.capstone.book.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(RegisterRequest request) {
        String r = (request.getRoles() == null || request.getRoles().isBlank()) ? "USER" : request.getRoles();
        User u = new User(request.getName(),request.getLastName(),request.getEmail(), passwordEncoder.encode(request.getPassword()), r);
        return repository.save(u);
    }

    public User findByEmail(String email){
        return repository.findByEmail(email).get();
    }

    public boolean existsByEmail(String username) {
        return repository.existsByEmail(username);
    }

    public List<User> findAll() {
        return repository.findAll();
    }
}
