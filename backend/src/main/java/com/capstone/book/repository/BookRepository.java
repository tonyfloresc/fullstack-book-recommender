package com.capstone.book.repository;

import com.capstone.book.model.Book;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Integer> {

    @Query("""
                SELECT b FROM Book b
                WHERE
                    LOWER(b.title) LIKE LOWER(CONCAT('%', :q, '%')) OR
                    LOWER(b.author) LIKE LOWER(CONCAT('%', :q, '%')) OR
                    LOWER(b.genre) LIKE LOWER(CONCAT('%', :q, '%')) OR
                    LOWER(b.description) LIKE LOWER(CONCAT('%', :q, '%')) OR
                    LOWER(b.publishedDate) LIKE LOWER(CONCAT('%', :q, '%')) OR
                    LOWER(b.addedDate) LIKE LOWER(CONCAT('%', :q, '%'))
            """)
    Page<Book> search(@Param("q") String q, Pageable pageable);

    boolean existsByTitleIgnoreCase(String title);

    List<Book> findAllByOrderByAddedDateDesc();

    @Query("SELECT b FROM Book b WHERE size(b.likes) > 0 ORDER BY size(b.likes) DESC LIMIT 15")
    List<Book> findTop15MostLikedBooks();

    @Query("SELECT b FROM Book b ORDER BY b.addedDate DESC LIMIT 15")
    List<Book> findTop15RecentBooks();

    @Query("""
                SELECT b
                FROM Book b
                JOIN b.likes u
                WHERE u.id = :userId
                ORDER BY b.addedDate DESC
            """)
    List<Book> findAllLikedBooksByUserId(@Param("userId") Long userId);

}