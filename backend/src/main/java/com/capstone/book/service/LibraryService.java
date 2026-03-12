package com.capstone.book.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.capstone.book.model.Book;
import com.capstone.book.model.Library;
import com.capstone.book.repository.BookRepository;
import com.capstone.book.repository.LibraryRepository;

import jakarta.transaction.Transactional;

@Service
public class LibraryService {

    @Autowired
    private LibraryRepository libraryRepo;

    @Autowired
    private BookRepository bookRepo;

    public Library createLibrary(Library library){
        System.out.println(library.getName());
        return libraryRepo.save(library);
    }

    public List<Library> getAll(){
        return libraryRepo.findAll();
    }

    public Library getById(Long id){
        return libraryRepo.findById(id).get();
    }

    public Library editLibrary(Long id, Library library){
        Library uploadLibrary = libraryRepo.findById(id).get();
        
        uploadLibrary.setName(library.getName());
        uploadLibrary.setAddress(library.getAddress());

        return libraryRepo.save(uploadLibrary);
    }

    public Boolean deleteLibrary(Long id){
        if (id != null) {
            libraryRepo.deleteById(id);
            return true;
        }
        return false;
    }

    //=======================Relationship functionalities=================================

    @Transactional
    public Library addBookToLibrary(Long libraryId, Integer bookId) {
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> new RuntimeException("Library not found: " + libraryId));

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> new RuntimeException("Book not found: " + bookId));

    // Use the helper from Book (owning side) or from Library; both sync.
    book.addLibrary(lib);

    // Save the owning side (Book) to update the connection table
    bookRepo.save(book);

    return lib;
    }

    @Transactional
    public Library removeBookFromLibrary(Long libraryId, Integer bookId) {
    Library lib = libraryRepo.findById(libraryId)
        .orElseThrow(() -> new RuntimeException("Library not found: " + libraryId));

    Book book = bookRepo.findById(bookId)
        .orElseThrow(() -> new RuntimeException("Book not found: " + bookId));

    // Idempotent: if it's not there, it doesn't fail
    if (book.getLibraries().contains(lib)) {
        book.removeLibrary(lib);
        bookRepo.save(book); // own side
    }

    return lib;
    }
}
