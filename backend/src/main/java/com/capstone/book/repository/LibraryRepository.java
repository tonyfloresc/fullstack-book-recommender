package com.capstone.book.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.capstone.book.model.Library;

/**
 * Repository for Library entity.
 * Provides basic CRUD operations via JpaRepository.
 */
public interface LibraryRepository extends JpaRepository<Library, Long> {

}
