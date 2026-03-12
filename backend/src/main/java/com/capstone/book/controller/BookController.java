package com.capstone.book.controller;

import com.capstone.book.exception.BookException;
import com.capstone.book.model.Book;
import com.capstone.book.service.BookService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/books")
public class BookController {
    @Autowired
    BookService service;



    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addBook(
            @RequestParam("coverImage") MultipartFile image,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("publishedDate") String publishedDate,
            @RequestParam("genre") String genre,
            @RequestParam(name = "libraryIds", required = false) List<Long> libraryId
    ) throws BookException {

        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setPublishedDate(publishedDate);
        book.setGenre(genre);

        return ResponseEntity.status(201).body(service.addBook(book, image, libraryId));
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


    @PutMapping(value = "/{bookId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateBook(
            @PathVariable Integer bookId,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("publishedDate") String publishedDate,
            @RequestParam("genre") String genre,
            @RequestParam(value = "coverImage", required = false) MultipartFile image // puede venir null
    ) throws BookException {

        Book updated = new Book();
        updated.setTitle(title);
        updated.setAuthor(author);
        updated.setPublishedDate(publishedDate);
        updated.setGenre(genre);

        return ResponseEntity.status(200).body(service.updateBook(bookId, updated, image));
    }


    // Delete book
    @DeleteMapping("/{bookId}")
    //@PreAuthorize("hasRole('ADMIN')")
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

    @PostMapping("/{bookId}/{libId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLibraryToBook(
        @PathVariable("bookId") Integer bookId,
        @PathVariable("libId") Long libraryId
    ){
        return ResponseEntity.status(201).body(service.addLibraryToBook(bookId, libraryId));
    }
    //@PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{bookId}/{libId}")
    public ResponseEntity<?> deleteLibraryToBook(
        @PathVariable("bookId") Integer bookId,
        @PathVariable("libraryId") Long libraryId
    ){
        return ResponseEntity.status(201).body(service.removeLibraryFromBook(bookId, libraryId));
    }

    @PostMapping("/collection/{bookId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLibrariesToBook(
        @PathVariable("bookId") Integer bookId,
        @RequestParam("libraryIds") List<Long> libraryId
    ){
        return ResponseEntity.status(201).body(service.addLibrariesToBook(bookId, libraryId));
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
