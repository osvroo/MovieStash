package com.moviestash.moviestash2.service;
import com.moviestash.moviestash2.business.Business;
import com.moviestash.moviestash2.persistence.Watchlist;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

//Klasse zum erstellen von Watchlists


@RestController
@RequestMapping("/api/watchlists")
public class WatchlistService {

    private final Business business;

    // Konstruktor-Injektion
    @Autowired
    public WatchlistService(Business business) {
        this.business = business;
    }

    // REST-Endpoint: Alle Watchlists abrufen
    @GetMapping
    public List<Watchlist> getAllWatchlists() {
        return business.getAllWatchlists();
    }

    // REST-Endpoint: Neue Watchlist erstellen
    @PostMapping
    public Watchlist createWatchlist(@RequestParam String name) {
        return business.createWatchlist(name);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWatchlist(@PathVariable int id) {
        business.deleteWatchlist(id);
        return ResponseEntity.noContent().build();
    }

}
