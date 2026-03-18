package com.capstone.book.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.capstone.book.model.Book;
import com.capstone.book.model.Library;
import com.capstone.book.repository.BookRepository;
import com.capstone.book.repository.LibraryRepository;

import jakarta.transaction.Transactional;
import lombok.extern.log4j.Log4j2;

@Service
@Log4j2
public class LibraryService {

    @Autowired
    private LibraryRepository libraryRepo;

    @Autowired
    private BookRepository bookRepo;

    public Library createLibrary(Library library){
        log.info("Creating new library: {}", library.getName());
        return libraryRepo.save(library);
    }

    public List<Library> getAll(){
        return libraryRepo.findAll();
    }

    public Library getById(Long id){
        log.debug("Retrieving library by ID: {}", id);
        return libraryRepo.findById(id).orElseThrow(() -> {
            log.error("Library not found with ID: {}", id);
            return new RuntimeException("Library not found: " + id);
        });
    }

    public Library editLibrary(Long id, Library library){
        log.info("Updating library with ID: {}", id);
        Library uploadLibrary = libraryRepo.findById(id).orElseThrow(() -> {
            log.warn("Attempted to update non-existent library with ID: {}", id);
            return new RuntimeException("Library not found: " + id);
        });
        
        uploadLibrary.setName(library.getName());
        uploadLibrary.setAddress(library.getAddress());

        return libraryRepo.save(uploadLibrary);
    }

    public Boolean deleteLibrary(Long id){
        log.info("Deleting library with ID: {}", id);
        if (id != null) {
            libraryRepo.deleteById(id);
            return true;
        }
        return false;
    }

    // --- Relationship functionalities ---
    @Transactional
    public Library addBookToLibrary(Long libraryId, Integer bookId) {
    log.info("Associating book ID {} with library ID {}", bookId, libraryId);
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> {
            log.warn("Library not found: {}", libraryId);
            return new RuntimeException("Library not found: " + libraryId);
        });

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> {
            log.warn("Book not found: {}", bookId);
            return new RuntimeException("Book not found: " + bookId);
        });

    // Use the helper from Book (owning side) or from Library; both sync.
    book.addLibrary(lib);

    // Save the owning side (Book) to update the connection table
    bookRepo.save(book);

    return lib;
    }

    @Transactional
    public Library removeBookFromLibrary(Long libraryId, Integer bookId) {
    log.info("Removing book ID {} from library ID {}", bookId, libraryId);
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> {
            log.warn("Library not found: {}", libraryId);
            return new RuntimeException("Library not found: " + libraryId);
        });

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> {
            log.warn("Book not found: {}", bookId);
            return new RuntimeException("Book not found: " + bookId);
        });

    // Idempotent: if it's not there, it doesn't fail
    if (book.getLibraries().contains(lib)) {
        book.removeLibrary(lib);
        bookRepo.save(book); // own side
    }

    return lib;
    }
}
