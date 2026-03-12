package com.capstone.book.service;


import com.capstone.book.exception.BookException;
import com.capstone.book.model.Book;
import com.capstone.book.model.Library;
import com.capstone.book.repository.BookRepository;
import com.capstone.book.repository.LibraryRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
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
import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@Transactional
public class BookService {
    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private LibraryRepository libraryRepo;

    @Value("${app.upload-dir}")
    private String uploadDir;



    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Book getBookById(Integer id) throws BookException {
        return bookRepository.findById(id)
                .orElseThrow(() -> new BookException("Book not found with ID: " + id));
    }



    // CREATE
    public Book addBook(Book book, MultipartFile image, Collection<Long> libraryIds) throws BookException {
        if (image == null || image.isEmpty()) {
            throw new BookException("Image is required");
        }

        // Set server time
        LocalDateTime now = LocalDateTime.now();
        String dateString = now.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        book.setAddedDate(dateString);

        // Save file
        String webPath = saveImage(image); // "/uploads/random.jpg"
        book.setCoverImage(webPath);

        book = bookRepository.save(book);

        if (libraryIds != null) {
            addLibrariesToBook(book.getBookId(), libraryIds);
        }


        return bookRepository.save(book);
    }

    // UPDATE
    public Book updateBook(Integer id, Book updated, MultipartFile newImage) throws BookException {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new BookException("Book not found"));

        existing.setTitle(updated.getTitle());
        existing.setAuthor(updated.getAuthor());
        existing.setGenre(updated.getGenre());
        existing.setDescription(updated.getDescription());
        existing.setPublishedDate(updated.getPublishedDate());

        if (newImage != null && !newImage.isEmpty()) {
            deleteStoredImage(existing.getCoverImage());
            String webPath = saveImage(newImage);
            existing.setCoverImage(webPath);
        }

        return bookRepository.save(existing);
    }

    // DELETE
    public void deleteBook(Integer id) throws BookException {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new BookException("Book not found"));

        deleteStoredImage(book.getCoverImage());
        bookRepository.deleteById(id);
    }

    public List<Book> getMostRecent(){
        return bookRepository.findAllByOrderByAddedDateDesc();
    }


    public Page<Book> getBooksPagedRecentFirst(int page, int size) {
        if (size <= 0) size = 5; // default: 10
        if (page < 0) page = 0;   // avoid negatives

        Pageable pageable = PageRequest.of(
                page,
                size
        );

        return bookRepository.findAll(pageable);
    }

    //=====================Relationship functionalities=======================
    @Transactional
    public Book addLibraryToBook(Integer bookId, Long libraryId){
        Book book = bookRepository.findById(bookId)
            .orElseThrow(() -> new RuntimeException("Book not found " + bookId));

        Library lib = libraryRepo.findById(libraryId)
            .orElseThrow(() -> new RuntimeException("Library not found: " + libraryId));

        //Use the helper from book
        book.addLibrary(lib);

        return bookRepository.save(book);//Owning side
    }

    @Transactional
    public Book removeLibraryFromBook(Integer bookId, Long libraryId){
        Book book = bookRepository.findById(bookId)
            .orElseThrow(() -> new RuntimeException("Book not found " + bookId));

        Library lib = libraryRepo.findById(libraryId)
            .orElseThrow(() -> new RuntimeException("Library not found: " + libraryId));

        if (book.getLibraries().contains(lib)) {
            book.removeLibrary(lib);
            return bookRepository.save(book);
        }

        return book;
    }

    //Add some librearies to book

    @Transactional
    public Book addLibrariesToBook(Integer bookId, Collection<Long> libraryIds){
        
    Book book = bookRepository.findById(bookId)
        .orElseThrow(() -> new RuntimeException("Book not found: " + bookId));

    for (Long libId : libraryIds) {
        Library lib = libraryRepo.findById(libId)
            .orElseThrow(() -> new RuntimeException("Library not found: " + libId));
        book.addLibrary(lib);
    }

    return bookRepository.save(book);

    }

    // Helper — Save file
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

    // Helper — Delete file
    private void deleteStoredImage(String webPath) {
        if (webPath == null || webPath.isEmpty()) return;

        String filename = Paths.get(webPath).getFileName().toString();
        Path path = Paths.get(uploadDir).resolve(filename);

        try {
            Files.deleteIfExists(path);
        } catch (IOException ignored) {}
    }



}
