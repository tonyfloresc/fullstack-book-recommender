package com.capstone.book.model;

import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer bookId;

    @NotBlank
    private String title;

    @NotBlank
    private String author;

    @NotBlank
    private String genre;

    @NotBlank
    private String description;

    @NotBlank
    private String publishedDate;

    @NotBlank
    private String addedDate;

    @Column(name = "image", nullable = false)
    private String coverImage;


    //------owner side-------
    @JsonManagedReference
    @ManyToMany
    @JoinTable(
        name = "library_book",
        joinColumns = @JoinColumn(name = "book_id"), //PK from book
        inverseJoinColumns = @JoinColumn(name = "library_id"), //PK from library
        uniqueConstraints = @UniqueConstraint(columnNames = {"book_id", "library_id"})
    )
    private Set<Library> libraries = new HashSet<>();

    //--------owner side again to likes---------
    @JsonManagedReference("book-likes")
    @ManyToMany
    @JoinTable(
        name = "user_book",
        joinColumns = @JoinColumn(name = "book_id"), //PK from book
        inverseJoinColumns = @JoinColumn(name = "user_id"), //Pk from user
        uniqueConstraints = @UniqueConstraint(columnNames = {"book_id", "user_id"})
    )
    private Set<User> likes = new HashSet<>();

    public Book() {
    }

    public Book(Integer bookId, String title, String author, String genre, String description, String publishedDate, String addedDate, String coverImage, Set<Library> libraries) {
        this.bookId = bookId;
        this.title = title;
        this.author = author;
        this.genre = genre;
        this.description = description;
        this.publishedDate = publishedDate;
        this.addedDate = addedDate;
        this.coverImage = coverImage;
        this.libraries = libraries;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getBookId() {
        return bookId;
    }

    public void setBookId(Integer bookId) {
        this.bookId = bookId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public String getGenre() {
        return genre;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public String getPublishedDate() {
        return publishedDate;
    }

    public void setPublishedDate(String publishedDate) {
        this.publishedDate = publishedDate;
    }

    public String getCoverImage() {
        return coverImage;
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }

    public String getAddedDate() {
        return addedDate;
    }

    public void setAddedDate(String addedDate) {
        this.addedDate = addedDate;
    }

    public Set<Library> getLibraries() {
        return libraries;
    }

    public void setLibraries(Set<Library> libraries) {
        this.libraries = libraries;
    }

    public Set<User> getLikes() {
        return likes;
    }

    public void setLikes(Set<User> likes) {
        this.likes = likes;
    }

    //Functionalities, sync both sides

    
    public void addLibrary(Library library) {
        this.libraries.add(library);
        library.getBooks().add(this);
    }

    public void removeLibrary(Library library) {
        this.libraries.remove(library);
        library.getBooks().remove(this);
    }

    //Functionalities Likes

    public void addLikes(User user){
        this.likes.add(user);
        user.getLikeds().add(this);
    }

    public void removeLikes(User user){
        this.likes.remove(user);
        user.getLikeds().remove(this);
    }
}

    
