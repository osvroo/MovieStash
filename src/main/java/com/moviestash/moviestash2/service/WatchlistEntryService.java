package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import com.moviestash.moviestash2.persistence.WatchlistEntry;
import com.moviestash.moviestash2.persistence.WatchlistEntryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/watchlist-entries")
public class WatchlistEntryService {

    private final Business business;

    @Autowired
    public WatchlistEntryService(Business business) {
        this.business = business;

    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> addEntryToWatchlist(
            @RequestParam int watchlistId,
            @RequestBody WatchlistEntry entry) {
        WatchlistEntry createdEntry = business.addEntryToWatchlist(watchlistId, entry);

        Map<String, Object> response = new HashMap<>();
        response.put("entryId", createdEntry.getEntryId());
        response.put("title", createdEntry.getTitle());
        response.put("releaseDate", createdEntry.getReleaseDate());
        response.put("rating", createdEntry.getRating());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWatchlistEntry(@PathVariable int id) {
        try {
            business.deleteWatchlistEntryById(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/rating")
    public ResponseEntity<Void> updateRating(@PathVariable int id, @RequestBody Map<String, Integer> request) {
        int newRating = request.get("rating");
        System.out.println("Empfangene ID: " + id);
        System.out.println("Neue Bewertung: " + newRating);
        business.updateWatchlistEntryRating(id, newRating);
        return ResponseEntity.ok().build();
    }
}