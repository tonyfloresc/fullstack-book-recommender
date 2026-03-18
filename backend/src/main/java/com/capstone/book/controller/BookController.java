package com.capstone.book.controller;

import com.capstone.book.exception.BookException;
import com.capstone.book.model.Book;
import com.capstone.book.service.BookService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import lombok.extern.log4j.Log4j2;
import java.util.List;

@RestController
@RequestMapping("/api/books")
@Log4j2
public class BookController {
    @Autowired
    BookService service;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addBook(
            @RequestParam("coverImage") MultipartFile image,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("description") String description,
            @RequestParam("publishedDate") String publishedDate,
            @RequestParam("genre") String genre,
            @RequestParam(name = "libraryIds", required = false) List<Long> libraryId) throws BookException {
        log.info("Received request to add book with title: {}", title);

        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setDescription(description);
        book.setPublishedDate(publishedDate);
        book.setGenre(genre);

        return ResponseEntity.status(201).body(service.addBook(book, image, libraryId));
    }

    // Read all books
    @GetMapping
    public ResponseEntity<List<Book>> getAllBooks() {
        log.info("Fetching all books");
        return ResponseEntity.ok(service.getAllBooks());
    }

    // Read book by id
    @GetMapping("/{bookId}")
    public ResponseEntity<?> getBookById(@PathVariable Integer bookId) throws BookException {
        log.info("Fetching book with ID: {}", bookId);
        return ResponseEntity.ok(service.getBookById(bookId));
    }

    @PutMapping(value = "/{bookId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateBook(
            @PathVariable Integer bookId,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("publishedDate") String publishedDate,
            @RequestParam("genre") String genre,
            @RequestParam("description") String description,
            @RequestParam(value = "coverImage", required = false) MultipartFile image,
            @RequestParam(value = "libraryIds", required = false) List<Long> libraryIds) throws BookException {
        log.info("Received request to update book ID: {}", bookId);

        Book updated = new Book();
        updated.setTitle(title);
        updated.setAuthor(author);
        updated.setPublishedDate(publishedDate);
        updated.setGenre(genre);
        updated.setDescription(description);

        return ResponseEntity.ok(service.updateBook(bookId, updated, image, libraryIds));
    }

    // Delete book
    @DeleteMapping("/{bookId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteBook(@PathVariable Integer bookId) throws BookException {
        log.info("Received request to delete book ID: {}", bookId);
        service.deleteBook(bookId);
        return ResponseEntity.ok("Book deleted successfully");
    }

    @GetMapping("/newest")
    public ResponseEntity<?> newestBooks() {
        return ResponseEntity.ok(service.getMostRecent());
    }

    @GetMapping("/most-liked")
    public ResponseEntity<?> topMostLikedBooks() {
        return ResponseEntity.ok(service.getTop15MostLiked());
    }

    @GetMapping("/recent-limited")
    public ResponseEntity<?> topRecentBooks() {
        return ResponseEntity.ok(service.getTop15Recent());
    }

    @GetMapping("/page")
    public ResponseEntity<Page<Book>> getBooksPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Book> result = service.getBooksPagedRecentFirst(page, size);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{bookId}/{libId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLibraryToBook(
            @PathVariable("bookId") Integer bookId,
            @PathVariable("libId") Long libraryId) {
        log.info("Adding library {} to book {}", libraryId, bookId);
        return ResponseEntity.status(201).body(service.addLibraryToBook(bookId, libraryId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{bookId}/{libId}")
    public ResponseEntity<?> deleteLibraryToBook(
            @PathVariable("bookId") Integer bookId,
            @PathVariable("libraryId") Long libraryId) {
        log.info("Removing library {} from book {}", libraryId, bookId);
        return ResponseEntity.status(201).body(service.removeLibraryFromBook(bookId, libraryId));
    }

    @PostMapping("/collection/{bookId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLibrariesToBook(
            @PathVariable("bookId") Integer bookId,
            @RequestParam("libraryIds") List<Long> libraryId) {
        return ResponseEntity.status(201).body(service.addLibrariesToBook(bookId, libraryId));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchBooks(
            @RequestParam("q") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.search(q, page, size));
    }

    @PostMapping("/likes/{bookId}/{userId}")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLike(
            @PathVariable("bookId") Integer bookId,
            @PathVariable("userId") Long userId) {
        return ResponseEntity.status(200).body(service.addLikes(bookId, userId));
    }

    @DeleteMapping("/likes/{bookId}/{userId}")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> removeLike(
            @PathVariable("bookId") Integer bookId,
            @PathVariable("userId") Long userId) {
        return ResponseEntity.status(200).body(service.removeLikes(bookId, userId));
    }

    @GetMapping("/me/likes")
    public List<Book> getMyLikedBooks() {
        return service.getCurrentUserLikedBooksAll();
    }

}
