package com.capstone.book.repository;

import com.capstone.book.model.Book;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Integer> {
    boolean existsByTitleIgnoreCase(String title);
    List<Book> findAllByOrderByAddedDateDesc();
}