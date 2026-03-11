package com.capstone.book.service;


import com.capstone.book.exception.BookException;
import com.capstone.book.model.Book;
import com.capstone.book.repository.BookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookService {
    @Autowired
    BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Book getBookById(Integer id) throws BookException {
        return bookRepository.findById(id)
                .orElseThrow(() -> new BookException("Book not found with ID: " + id));
    }

    public Book addBook(Book book) throws BookException {
        if (bookRepository.existsByTitleIgnoreCase(book.getTitle())) {
            throw new BookException("Book with title '" + book.getTitle() + "' already exists");
        }
        return bookRepository.save(book);
    }

    public Book updateBook(Integer id, Book updated) throws BookException {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new BookException("Cannot update. Book not found with ID: " + id));

        existing.setTitle(updated.getTitle());
        existing.setAuthor(updated.getAuthor());
        existing.setGenre(updated.getGenre());
        existing.setPublishedDate(updated.getPublishedDate());
        if (updated.getCoverImage() != null && !updated.getCoverImage().isBlank()) {
            existing.setCoverImage(updated.getCoverImage());
        }

        return bookRepository.save(existing);
    }

    public void deleteBook(Integer id) throws BookException {
        if (!bookRepository.existsById(id)) {
            throw new BookException("Cannot delete. Book not found with ID: " + id);
        }
        bookRepository.deleteById(id);
    }
}
