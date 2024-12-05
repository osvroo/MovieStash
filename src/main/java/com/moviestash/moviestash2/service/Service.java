package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class Service {

    @Autowired
    private Business business;

    @GetMapping("/movies/search")
    public List<Map<String, Object>> searchMovies(@RequestParam String query) {
        return business.searchMovies(query);
    }
}



