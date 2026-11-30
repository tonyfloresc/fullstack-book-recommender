package com.capstone.book.service;

import com.capstone.book.exception.BookException;
import com.capstone.book.exception.LibraryException;
import com.capstone.book.model.Book;
import com.capstone.book.model.Library;
import com.capstone.book.model.User;
import com.capstone.book.repository.BookRepository;
import com.capstone.book.repository.LibraryRepository;
import com.capstone.book.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

import lombok.extern.log4j.Log4j2;


/**
 * Service layer responsible for handling Book-related business logic.
 * Manages CRUD operations, file storage, pagination, search functionality,
 * likes system, and many-to-many relationships with Library and User entities.
 */
@Service
@Transactional
@Log4j2
public class BookService {
    
    // Repository for Book persistence and querying
    @Autowired
    private BookRepository bookRepository;
    
    // Repository used to manage Book-Library relationships
    @Autowired
    private LibraryRepository libraryRepo;

    // Repository used for Book-User (likes) relationships
    @Autowired
    private UserRepository userRepo;

    // Directory where book cover images are stored
    @Value("${app.upload-dir}")
    private String uploadDir;

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    
    
    /**
     * Retrieves a book by its identifier.
     *
     * @throws BookException if the book does not exist
     */
    public Book getBookById(Integer id) throws BookException {
        log.debug("Retrieving book by ID: {}", id);
        return bookRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Book not found with ID: {}", id);
                    return new BookException("Book not found with ID: " + id);
                });
    }

    
    
    // ===================== CREATE =====================

    /**
     * Creates a new book with an associated cover image and optional libraries.
     * Saves the image to disk and persists the book entity.
     */

    public Book addBook(Book book, MultipartFile image, List<Long> libraryIds) throws BookException, LibraryException {
        log.info("Adding new book with title: {}", book.getTitle());

        if (image == null || image.isEmpty()) {
            log.error("Failed to add book: Image is missing");
            throw new BookException("Image is required");
        }

        // set server date
        String now = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        book.setAddedDate(now);

        // save image
        String webPath = saveImage(image);
        book.setCoverImage(webPath);

        // save book first
        book = bookRepository.save(book);

        // link libraries if provided
        if (libraryIds != null) {
            for (Long libId : libraryIds) {
                Library lib = libraryRepo.findById(libId)
                        .orElseThrow(() -> new LibraryException("Library not found: " + libId));
                book.addLibrary(lib);
            }
        }

        return bookRepository.save(book);
    }

    
    // ===================== UPDATE =====================

    /**
     * Updates an existing book, including metadata, image replacement,
     * and library associations.
     */
    public Book updateBook(Integer id, Book updated, MultipartFile newImage, List<Long> libraryIds)
            throws BookException, LibraryException {
        log.info("Updating book with ID: {}", id);

        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Cannot update. Book not found with ID: {}", id);
                    return new BookException("Book not found");
                });

        // basic fields
        existing.setTitle(updated.getTitle());
        existing.setAuthor(updated.getAuthor());
        existing.setGenre(updated.getGenre());
        existing.setDescription(updated.getDescription());
        existing.setPublishedDate(updated.getPublishedDate());

        // image replace
        if (newImage != null && !newImage.isEmpty()) {
            deleteStoredImage(existing.getCoverImage());
            existing.setCoverImage(saveImage(newImage));
        }

        Set<Library> current = new HashSet<>(existing.getLibraries());
        Set<Long> newIds = libraryIds == null ? Set.of() : new HashSet<>(libraryIds);

        // remove libraries no longer included
        for (Library lib : current) {
            if (!newIds.contains(lib.getId())) {
                existing.removeLibrary(lib);
            }
        }

        // add new libraries
        for (Long idLib : newIds) {
            if (current.stream().noneMatch(l -> l.getId().equals(idLib))) {
                Library lib = libraryRepo.findById(idLib)
                        .orElseThrow(() -> new LibraryException("Library not found: " + idLib));
                existing.addLibrary(lib);
            }
        }

        return bookRepository.save(existing);
    }

    // --- DELETE ---
    
    /**
     * Deletes a book and its associated stored image.
     */
    public void deleteBook(Integer id) throws BookException {
        log.info("Deleting book with ID: {}", id);
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Cannot delete. Book not found with ID: {}", id);
                    return new BookException("Book not found");
                });

        deleteStoredImage(book.getCoverImage());
        bookRepository.deleteById(id);
    }

    
    // ===================== QUERYING =====================

    /**
     * Retrieves books ordered by most recent creation date.
     */
    public List<Book> getMostRecent() {
        return bookRepository.findAllByOrderByAddedDateDesc();
    }

    
    /**
     * Retrieves the top 15 most liked books.
     */
    public List<Book> getTop15MostLiked() {
        return bookRepository.findTop15MostLikedBooks();
    }

    
    /**
     * Retrieves the 15 most recently added books.
     */
    public List<Book> getTop15Recent() {
        return bookRepository.findTop15RecentBooks();
    }


    // ===================== RELATIONSHIP MANAGEMENT =====================

    /**
     * Associates a Book with a Library using the owning side.
     */
    @Transactional
    public Book addLibraryToBook(Integer bookId, Long libraryId) throws BookException, LibraryException {
        log.info("Associating book ID {} with library ID {}", bookId, libraryId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> {
                    log.warn("Book not found: {}", bookId);
                    return new BookException("Book not found " + bookId);
                });

        Library lib = libraryRepo.findById(libraryId)
                .orElseThrow(() -> {
                    log.warn("Library not found: {}", libraryId);
                    return new LibraryException("Library not found: " + libraryId);
                });

        // Use the helper from book
        book.addLibrary(lib);

        return bookRepository.save(book);// Owning side
    }

    
    /**
     * Removes the association between a Book and a Library.
     */
    @Transactional
    public Book removeLibraryFromBook(Integer bookId, Long libraryId) throws BookException, LibraryException {
        log.info("Removing book ID {} from library ID {}", bookId, libraryId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> {
                    log.warn("Book not found: {}", bookId);
                    return new BookException("Book not found " + bookId);
                });

        Library lib = libraryRepo.findById(libraryId)
                .orElseThrow(() -> {
                    log.warn("Library not found: {}", libraryId);
                    return new LibraryException("Library not found: " + libraryId);
                });

        if (book.getLibraries().contains(lib)) {
            book.removeLibrary(lib);
            return bookRepository.save(book);
        }

        return book;
    }

    
    /**
     * Adds multiple libraries to a book.
     */
    @Transactional
    public Book addLibrariesToBook(Integer bookId, Collection<Long> libraryIds) throws BookException, LibraryException {

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new BookException("Book not found: " + bookId));

        for (Long libId : libraryIds) {
            Library lib = libraryRepo.findById(libId)
                    .orElseThrow(() -> new LibraryException("Library not found: " + libId));
            book.addLibrary(lib);
        }

        return bookRepository.save(book);

    }

    @Transactional
    public Book addLikes(Integer bookId, Long userId) throws BookException {
        log.info("User {} adding a like to Book {}", userId, bookId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> {
                    log.warn("Book not found: {}", bookId);
                    return new BookException("Book not found " + bookId);
                });

        User user = userRepo.findById(userId)
                .orElseThrow(() -> {
                    log.warn("User not found: {}", userId);
                    return new RuntimeException("Library not found: " + userId);
                });

        book.addLikes(user);

        return bookRepository.save(book);
    }

    @Transactional
    public Book removeLikes(Integer bookId, Long userId) throws BookException {
        log.info("User {} removing a like from Book {}", userId, bookId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> {
                    log.warn("Book not found: {}", bookId);
                    return new BookException("Book not found " + bookId);
                });

        User user = userRepo.findById(userId)
                .orElseThrow(() -> {
                    log.warn("User not found: {}", userId);
                    return new RuntimeException("Library not found: " + userId);
                });

        if (book.getLikes().contains(user)) {
            book.removeLikes(user);
            return bookRepository.save(book);
        }

        return book;
    }

    
    // ===================== USER CONTEXT =====================

    /**
     * Retrieves all books liked by the currently authenticated user.
     */

    public List<Book> getCurrentUserLikedBooksAll() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("User is not authenticated");
        }
        String email = auth.getName();

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        return bookRepository.findAllLikedBooksByUserId(user.getId());
    }

    // --- Helper: Save file ---
    private String saveImage(MultipartFile file) throws BookException {
        try {
            // Create directory if needed
            Path uploadPath = Paths.get(uploadDir);
            Files.createDirectories(uploadPath);

            // Extension
            String original = file.getOriginalFilename();
            String ext = original.substring(original.lastIndexOf('.'));
            String filename = UUID.randomUUID() + ext;

            Path target = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/" + filename;

        } catch (IOException e) {
            throw new BookException("Error saving image: " + e.getMessage());
        }
    }

    

    // --- Helper: Delete file ---
    private void deleteStoredImage(String webPath) {
        if (webPath == null || webPath.isEmpty())
            return;

        String filename = Paths.get(webPath).getFileName().toString();
        Path path = Paths.get(uploadDir).resolve(filename);

        try {
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
        }
    }

}
