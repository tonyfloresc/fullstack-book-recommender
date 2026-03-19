package com.capstone.book.exception;

/**
 * Custom exception class for book-related errors.
 * Used to handle specific business logic exceptions across the application.
 */
public class BookException extends Exception {
    public BookException(String message) {
        super(message);
    }
}
