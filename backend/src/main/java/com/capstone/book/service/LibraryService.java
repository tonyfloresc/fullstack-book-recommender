package com.capstone.book.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.capstone.book.model.Library;
import com.capstone.book.repository.LibraryRepository;

@Service
public class LibraryService {

    @Autowired
    private LibraryRepository libraryRepo;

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
}
