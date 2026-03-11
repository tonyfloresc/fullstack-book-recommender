package com.capstone.book.repository;

import com.capstone.book.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Integer> {
    boolean existsByTitleIgnoreCase(String title);
}