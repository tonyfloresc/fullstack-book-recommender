package com.capstone.book.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.capstone.book.model.Library;

public interface LibraryRepository extends JpaRepository<Library, Long> {
    
}
