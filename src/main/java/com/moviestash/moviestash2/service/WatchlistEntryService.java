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
    private final WatchlistEntryRepository repository;

    @Autowired
    public WatchlistEntryService(Business business, WatchlistEntryRepository repository) {
        this.business = business;
        this.repository = repository;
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
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.noContent().build(); // 204 No Content
        } else {
            return ResponseEntity.notFound().build(); // 404 Not Found
        }
    }

}

