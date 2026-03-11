package com.capstone.book.controller;

import com.capstone.book.exception.BookException;
import com.capstone.book.model.Book;
import com.capstone.book.service.BookService;

import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    // Create book (expects JSON with Base64 image)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> addBook(@RequestBody Book book) throws BookException {
        //validateAndNormalizeCover(book);
        return ResponseEntity.status(201).body(service.addBook(book));
    }

    // Read all books
    @GetMapping
    public ResponseEntity<List<Book>> getAllBooks() {
        return ResponseEntity.ok(service.getAllBooks());
    }

    // Read book by id
    @GetMapping("/{bookId}")
    public ResponseEntity<?> getBookById(@PathVariable Integer bookId) throws BookException {
        return ResponseEntity.ok(service.getBookById(bookId));
    }

    // Update book (expects JSON with Base64 image)
    @PutMapping(value = "/{bookId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> updateBook(@PathVariable Integer bookId, @RequestBody Book book) throws BookException {
        //validateAndNormalizeCover(book);
        return ResponseEntity.status(201).body(service.updateBook(bookId, book));
    }

    // Delete book
    @DeleteMapping("/{bookId}")
    public ResponseEntity<?> deleteBook(@PathVariable Integer bookId) throws BookException {
        service.deleteBook(bookId);
        return ResponseEntity.ok("Book deleted successfully");
    }

    @GetMapping("/newest")
    public ResponseEntity<?> newestBooks(){
        return ResponseEntity.ok(service.getMostRecent());
    }

    
    @GetMapping("/page")
        public ResponseEntity<Page<Book>> getBooksPaged(
                @RequestParam(defaultValue = "0") int page,
                @RequestParam(defaultValue = "10") int size
        ) {
            Page<Book> result = service.getBooksPagedRecentFirst(page, size);
            return ResponseEntity.ok(result);
        }


    // ----------------- Minimal helpers -----------------

    // Ensures coverImage is present, allowed (.jpg/.jpeg/.png), and valid Base64; also normalizes it.
    private static void validateAndNormalizeCover(Book book) throws BookException {
        String raw = book.getCoverImage();
        if (!StringUtils.hasText(raw)) {
            throw new BookException("Cover image is required");
        }

        // Detect MIME using data URL when available; otherwise guess by Base64 signature.
        String mime = detectMime(raw);
        if (!isAllowedImageMime(mime)) {
            throw new BookException("Only JPG/JPEG/PNG images are allowed");
        }

        // Keep only the Base64 payload (remove "data:image/...;base64," if present) and validate.
        String payload = stripDataPrefix(raw.trim());
        ensureValidBase64(payload);

        // Store normalized payload
        book.setCoverImage(payload);
    }

    // Remove "data:image/...;base64," if present; otherwise return as-is.
    private static String stripDataPrefix(String value) {
        int comma = (value != null) ? value.indexOf(',') : -1;
        return (value != null && value.startsWith("data:") && comma > 0) ? value.substring(comma + 1) : value;
    }

    // Check Base64 can be decoded.
    private static void ensureValidBase64(String payload) throws BookException {
        try {
            Base64.getDecoder().decode(payload);
        } catch (IllegalArgumentException ex) {
            throw new BookException("Invalid image data");
        }
    }

    // Prefer MIME from data URL; otherwise a tiny heuristic for PNG/JPEG.
    private static String detectMime(String raw) {
        if (raw != null && raw.startsWith("data:")) {
            int semi = raw.indexOf(';');
            if (semi > 5) return raw.substring(5, semi).toLowerCase(Locale.ROOT); // e.g., image/png
        }
        String s = stripDataPrefix(raw);
        if (s != null) {
            s = s.trim();
            if (s.startsWith("iVBORw0")) return "image/png";  // PNG
            if (s.startsWith("/9j/"))     return "image/jpeg"; // JPEG
        }
        return "image/*";
    }

    // Allow only jpg/jpeg/png.
    private static boolean isAllowedImageMime(String mime) {
        if (!StringUtils.hasText(mime)) return false;
        String m = mime.toLowerCase(Locale.ROOT);
        return m.equals("image/jpeg") || m.equals("image/jpg") || m.equals("image/png");
    }

    
}
