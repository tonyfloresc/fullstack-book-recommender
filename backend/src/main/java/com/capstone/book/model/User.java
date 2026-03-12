package com.capstone.book.model;

import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String lastName;
    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 255)
    private String roles;

    @JsonBackReference("book-likes")
    @ManyToMany(mappedBy = "likes")
    private Set<Book> likeds = new HashSet<>();

    public User() {
    }

    public User(String name, String lastName, String email, String password, String roles) {
        this.name = name;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.roles = roles;
    }

    public User(Long id, String name, String lastName, String email, String password, String roles) {
        this.id = id;
        this.name = name;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.roles = roles;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public String getPassword() {
        return password;
    }

    public String getRoles() {
        return roles;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setRoles(String roles) {
        this.roles = roles;
    }

    public Set<Book> getLikeds() {
        return likeds;
    }

    public void setLikeds(Set<Book> likes) {
        this.likeds = likes;
    }

//----------------Helper functions-------------

    public void addLikeds(Book book){
        this.likeds.add(book);
        book.getLikes().add(this);
    }

    public void removeLikeds(Book book){
        this.likeds.remove(book);
        book.getLikes().remove(this);
    }
    
}