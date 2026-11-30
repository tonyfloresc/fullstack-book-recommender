package com.capstone.book.exception;

/**
 * Custom exception class for library-related errors.
 * Used to handle specific business logic exceptions for Libraries across the application.
 */
public class LibraryException extends Exception {
    public LibraryException(String message) {
        super(message);
    }
}
