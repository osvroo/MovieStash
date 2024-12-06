package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import com.moviestash.moviestash2.persistence.WatchlistEntry;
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

}

