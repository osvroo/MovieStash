package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

// REST-Service, um Filme basierend auf einer Suchanfrage zu durchsuchen
@RestController // REST-Controller, um HTTP-Anfragen zu verarbeiten
public class MovieSearchService {

    @Autowired
    private Business business;

    @GetMapping("/movies/search") // Mapped HTTP GET-Anfragen an die URL /movies/search auf diese Methode
    public List<Map<String, Object>> searchMovies(@RequestParam String query) {

        // Delegiert Suche an Business-Layer
        return business.searchMovies(query);
    }
}