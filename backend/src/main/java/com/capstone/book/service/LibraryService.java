package com.capstone.book.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.capstone.book.model.Book;
import com.capstone.book.model.Library;
import com.capstone.book.repository.BookRepository;
import com.capstone.book.repository.LibraryRepository;

import com.capstone.book.exception.LibraryException;
import com.capstone.book.exception.BookException;

import jakarta.transaction.Transactional;
import lombok.extern.log4j.Log4j2;


/**
 * Service layer responsible for handling Library-related business logic.
 * This class manages CRUD operations for libraries and their relationships
 * with Book entities.
 */
@Service
@Log4j2
public class LibraryService {

    
    // Repository used to perform persistence operations for Library entities
    @Autowired
    private LibraryRepository libraryRepo;

    
    // Repository used to access Book entities for relationship management
    @Autowired
    private BookRepository bookRepo;

    
    /**
     * Creates and persists a new Library entity.
     *
     * @param library Library object to be saved
     * @return Persisted Library entity
     */
    public Library createLibrary(Library library){
        log.info("Creating new library: {}", library.getName());
        return libraryRepo.save(library);
    }

    
    /**
     * Retrieves all libraries from the database.
     *
     * @return List of Library entities
     */
    public List<Library> getAll(){
        return libraryRepo.findAll();
    }

    
    /**
     * Retrieves a Library entity by its identifier.
     *
     * @param id Library ID
     * @return Library entity if found
     * @throws RuntimeException if library does not exist
     */
    public Library getById(Long id) throws LibraryException {
        log.debug("Retrieving library by ID: {}", id);
        return libraryRepo.findById(id).orElseThrow(() -> {
            log.error("Library not found with ID: {}", id);
            return new LibraryException("Library not found: " + id);
        });
    }

    
    /**
     * Updates an existing library with new data.
     * Only basic fields (name and address) are updated.
     *
     * @param id Library ID
     * @param library Updated library data
     * @return Updated Library entity
     */
    public Library editLibrary(Long id, Library library) throws LibraryException {
        log.info("Updating library with ID: {}", id);
        Library uploadLibrary = libraryRepo.findById(id).orElseThrow(() -> {
            log.warn("Attempted to update non-existent library with ID: {}", id);
            return new LibraryException("Library not found: " + id);
        });
        
        uploadLibrary.setName(library.getName());
        uploadLibrary.setAddress(library.getAddress());

        return libraryRepo.save(uploadLibrary);
    }

    
    /**
     * Deletes a library by its identifier.
     *
     * @param id Library ID
     * @return true if deletion is successful, false otherwise
     */
    public Boolean deleteLibrary(Long id) throws LibraryException {
        log.info("Deleting library with ID: {}", id);
        if (id != null) {
            libraryRepo.deleteById(id);
            return true;
        }
        return false;
    }

    
    // ===================== Relationship Management =====================
    // Handles many-to-many associations between Library and Book entities

    /**
     * Associates an existing Book with an existing Library.
     * This operation uses the owning side of the relationship (Book)
     * to persist the many-to-many association.
     *
     * @param libraryId Library identifier
     * @param bookId Book identifier
     * @return Library entity after association
     */
    @Transactional
    public Library addBookToLibrary(Long libraryId, Integer bookId) throws LibraryException, BookException {
    log.info("Associating book ID {} with library ID {}", bookId, libraryId);
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> {
            log.warn("Library not found: {}", libraryId);
            return new LibraryException("Library not found: " + libraryId);
        });

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> {
            log.warn("Book not found: {}", bookId);
            return new BookException("Book not found: " + bookId);
        });

    // Synchronizes both sides of the relationship (Book ↔ Library)
    book.addLibrary(lib);

    // Save the owning side (Book) to update the connection table
    bookRepo.save(book);

    return lib;
    }

    
    /**
     * Removes the association between a Book and a Library.
     * The operation is idempotent: it does nothing if the relationship does not exist.
     *
     * @param libraryId Library identifier
     * @param bookId Book identifier
     * @return Library entity after disassociation
     */

    @Transactional
    public Library removeBookFromLibrary(Long libraryId, Integer bookId) throws LibraryException, BookException {
    log.info("Removing book ID {} from library ID {}", bookId, libraryId);
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> {
            log.warn("Library not found: {}", libraryId);
            return new LibraryException("Library not found: " + libraryId);
        });

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> {
            log.warn("Book not found: {}", bookId);
            return new BookException("Book not found: " + bookId);
        });

    // Idempotent: if it's not there, it doesn't fail
    if (book.getLibraries().contains(lib)) {
        book.removeLibrary(lib);
        bookRepo.save(book); // own side
    }

    return lib;
    }
}
