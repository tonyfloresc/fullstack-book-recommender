package com.capstone.book.repository;

import com.capstone.book.model.Book;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Repository for Book entity with search and ranking helpers.
 */
public interface BookRepository extends JpaRepository<Book, Integer> {

    /**
     * Full-text-like search across multiple fields.
     * Note: This is a simple LIKE-based search and may not scale well on large datasets.
     * Consider full-text indexes or a search engine (e.g., Elasticsearch) if needed.
     */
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

    /**
     * Checks if a book exists by title, ignoring case.
     */
    boolean existsByTitleIgnoreCase(String title);

    /**
     * Returns all books ordered by newest first (based on addedDate).
     */
    List<Book> findAllByOrderByAddedDateDesc();

    /**
     * Returns the top 15 most liked books.
     * NOTE: JPQL does not support 'LIMIT' in a portable way.
     * This query may require a native query or Pageable in some JPA providers.
     */
    @Query("SELECT b FROM Book b WHERE size(b.likes) > 0 ORDER BY size(b.likes) DESC LIMIT 15")
    List<Book> findTop15MostLikedBooks();

    /**
     * Returns the 15 most recently added books.
     * NOTE: Consider using Pageable (PageRequest.of(0, 15)) instead of 'LIMIT' in JPQL.
     */
    @Query("SELECT b FROM Book b ORDER BY b.addedDate DESC LIMIT 15")
    List<Book> findTop15RecentBooks();

    /**
     * Returns all books liked by a given user, newest first.
     */
    @Query("""
                SELECT b
                FROM Book b
                JOIN b.likes u
                WHERE u.id = :userId
                ORDER BY b.addedDate DESC
            """)
    List<Book> findAllLikedBooksByUserId(@Param("userId") Long userId);

}