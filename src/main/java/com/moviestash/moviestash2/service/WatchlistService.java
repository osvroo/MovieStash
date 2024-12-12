package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import com.moviestash.moviestash2.persistence.Watchlist;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// REST-API für das Verwalten von Watchlists
@RestController
@RequestMapping("/api/watchlists")
public class WatchlistService {

    private final Business business;

    // Konstruktor zur Initialisierung der Business-Schicht
    @Autowired
    public WatchlistService(Business business) {
        this.business = business;
    }

    // Endpoint zum Abrufen aller Watchlists
    @GetMapping
    public List<Watchlist> getAllWatchlists() {
        return business.getAllWatchlists(); // Holt alle Watchlists aus der Business-Schicht
    }

    // Endpoint zum Erstellen einer neuen Watchlist
    @PostMapping
    public Watchlist createWatchlist(@RequestParam String name) {
        return business.createWatchlist(name);
    }

    // Endpoint zum Löschen einer Watchlist basierend auf ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWatchlist(@PathVariable int id) {
        business.deleteWatchlist(id); // Löscht Watchlist basierend auf ID
        return ResponseEntity.noContent().build(); // Gibt HTTP 204 zurück, wenn erfolgreich
    }

}
