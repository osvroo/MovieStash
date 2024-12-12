package com.moviestash.moviestash2.service;

import com.moviestash.moviestash2.business.Business;
import com.moviestash.moviestash2.persistence.WatchlistEntry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;


// REST-API für das Verwalten von Einträgen in der Watchlist
@RestController
@RequestMapping("/api/watchlist-entries")
public class WatchlistEntryService {

    private final Business business;

    // Konstruktor zur Initialisierung der Business-Logik
    @Autowired
    public WatchlistEntryService(Business business) {
        this.business = business;

    }

    // Endpoint zum Hinzufügen eines neuen Eintrags zu einer Watchlist
    @PostMapping
    public ResponseEntity<Map<String, Object>> addEntryToWatchlist(
            @RequestParam int watchlistId,
            @RequestBody WatchlistEntry entry) {
        WatchlistEntry createdEntry = business.addEntryToWatchlist(watchlistId, entry);

        // Erstellt Antwort mit den Details des Eintrags
        Map<String, Object> response = new HashMap<>();
        response.put("entryId", createdEntry.getEntryId());
        response.put("title", createdEntry.getTitle());
        response.put("releaseDate", createdEntry.getReleaseDate());
        response.put("rating", createdEntry.getRating());

        return ResponseEntity.ok(response); // Gibt HTTP 200 zurück, wenn erfolgreich
    }

    // Endpoint zum Löschen eines Eintrags aus der Watchlist
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWatchlistEntry(@PathVariable int id) {
        try {
            business.deleteWatchlistEntryById(id); // Löscht Eintrag basierend auf ID
            return ResponseEntity.noContent().build(); // Gibt HTTP 204 zurück, wenn erfolgreich
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build(); // Gibt HTTP 404 zurück, wenn Eintrag nicht vorhanden
        }
    }

    // Endpoint zum Aktualisieren der Bewertung eines Watchlist-Eintrags
    @PutMapping("/{id}/rating")
    public ResponseEntity<Void> updateRating(@PathVariable int id, @RequestBody Map<String, Integer> request) {
        int newRating = request.get("rating"); // Extrahiert die neue Bewertung
        business.updateWatchlistEntryRating(id, newRating); // Aktualisiert die Bewertung
        return ResponseEntity.ok().build(); // Gibt HTTP 200 zurück, wenn erfolgreich
    }
}