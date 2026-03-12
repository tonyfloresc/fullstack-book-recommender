package com.capstone.book.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.capstone.book.model.Library;
import com.capstone.book.service.LibraryService;

import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("api/libraries")
public class LibraryController {
    
    @Autowired
    LibraryService libService;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addLibrary(@RequestBody Library library){
                System.out.println(library.getName());

        return ResponseEntity.status(201).body(libService.createLibrary(library));
    }

    @GetMapping
    public ResponseEntity<?> getAllLibraries(){
        return ResponseEntity.status(201).body(libService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable("id") Long id){
        return ResponseEntity.status(201).body(libService.getById(id));
    }

    @PutMapping("/{id}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> editLibrary(
        @RequestBody Library library,
        @PathVariable("id") Long id){
            return ResponseEntity.status(201).body(libService.editLibrary(id, library));
        }
    
    @DeleteMapping("/{id}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteLibrary(@PathVariable("id") Long id){
        return ResponseEntity.status(201).body(libService.deleteLibrary(id));
    }

    @PostMapping("/{libId}/{bookId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addBookToLibrary(
        @PathVariable("libId") Long libId,
        @PathVariable("bookId") Integer bookId){

        return ResponseEntity.status(201).body(libService.addBookToLibrary(libId, bookId));
    }

    @DeleteMapping("/{libId}/{bookId}")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteBookFromLibrary(
        @PathVariable("libId") Long libId,
        @PathVariable("bookId") Integer bookId){
        
        return ResponseEntity.status(201).body(libService.removeBookFromLibrary(libId, bookId));
    }


}
