package com.capstone.book.controller;


import com.capstone.book.model.Library;
import com.capstone.book.service.LibraryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.capstone.book.exception.LibraryException;
import com.capstone.book.exception.BookException;
import jakarta.validation.Valid;
import lombok.extern.log4j.Log4j2;

@RestController
@RequestMapping("api/libraries")
@Log4j2
public class LibraryController {
    
    @Autowired
    LibraryService libService;

    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> addLibrary(@Valid @RequestBody Library library){
        log.info("Received request to add a new library");
        return ResponseEntity.status(201).body(libService.createLibrary(library));
    }

    @GetMapping
    public ResponseEntity<?> getAllLibraries(){
        log.info("Fetching all libraries");
        return ResponseEntity.status(201).body(libService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable("id") Long id) throws LibraryException {
        log.info("Fetching library with id: {}", id);
        return ResponseEntity.status(201).body(libService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> editLibrary(
        @Valid @RequestBody Library library,
        @PathVariable("id") Long id) throws LibraryException {
            log.info("Received request to edit library with id: {}", id);
            return ResponseEntity.status(201).body(libService.editLibrary(id, library));
        }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteLibrary(@PathVariable("id") Long id) throws LibraryException {
        log.info("Received request to delete library with id: {}", id);
        return ResponseEntity.status(201).body(libService.deleteLibrary(id));
    }

    @PostMapping("/{libId}/{bookId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> addBookToLibrary(
        @PathVariable("libId") Long libId,
        @PathVariable("bookId") Integer bookId) throws LibraryException, BookException {
        log.info("Received request to add book {} to library {}", bookId, libId);
        return ResponseEntity.status(201).body(libService.addBookToLibrary(libId, bookId));
    }

    @DeleteMapping("/{libId}/{bookId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteBookFromLibrary(
        @PathVariable("libId") Long libId,
        @PathVariable("bookId") Integer bookId) throws LibraryException, BookException {
        log.info("Received request to remove book {} from library {}", bookId, libId);
        return ResponseEntity.status(201).body(libService.removeBookFromLibrary(libId, bookId));
    }


}
