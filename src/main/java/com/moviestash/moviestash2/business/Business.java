package com.moviestash.moviestash2.business;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.moviestash.moviestash2.persistence.WatchlistEntry;
import com.moviestash.moviestash2.persistence.WatchlistEntryRepository;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.moviestash.moviestash2.persistence.Watchlist;
import com.moviestash.moviestash2.persistence.WatchlistRepository;

/**
 * Service Layer, der die Geschäftslogik der Anwendung implementiert
 * Diese Klasse verbindet die Repositories mit der API-Logik
 */

@Service
public class Business {

    private final WatchlistRepository watchlistRepository;
    private final WatchlistEntryRepository watchlistEntryRepository;

    // Konstruktor-Injection für die benötigten Repositories
    public Business(WatchlistRepository watchlistRepository, WatchlistEntryRepository watchlistEntryRepository) {
        this.watchlistRepository = watchlistRepository;
        this.watchlistEntryRepository = watchlistEntryRepository;
    }

    // --- Watchlist-Methoden ---

    // Gibt alle Watchlists zurück
    public List<Watchlist> getAllWatchlists() {
        return watchlistRepository.findAll();
    }

    // Erstellt neue Watchlist mit angegebenem Namen
    public Watchlist createWatchlist(String name) {
        Watchlist watchlist = new Watchlist();
        watchlist.setName(name);
        return watchlistRepository.save(watchlist);
    }

    // Löscht Watchlist basierend auf ID
    public void deleteWatchlist(int id) {
        watchlistRepository.deleteById(id);
    }


    // --- WatchlistEntry-Methoden ---

    // Fügt neuen Eintrag zur Watchlist hinzu
    public WatchlistEntry addEntryToWatchlist(int watchlistId, WatchlistEntry entry) {
        System.out.println("Watchlist ID: " + watchlistId);
        System.out.println("Entry: " + entry.getTitle());

        Watchlist watchlist = watchlistRepository.findById(watchlistId)
                .orElseThrow(() -> new IllegalArgumentException("Watchlist nicht gefunden."));

        entry.setWatchlist(watchlist);
        entry.setAddedAt(LocalDateTime.now());

        if (entry.getReleaseDate() == null) {
            entry.setReleaseDate("1900-01-01");
        }

        return watchlistEntryRepository.save(entry);
    }

    // Löscht WatchlistEntry basierend auf ID
    public void deleteWatchlistEntryById(int id) {
        if (watchlistEntryRepository.existsById(id)) {
            watchlistEntryRepository.deleteById(id);
        } else {
            throw new IllegalArgumentException("Eintrag mit ID " + id + " nicht gefunden.");
        }
    }

    // Aktualisiert Bewertung eines WatchlistEntries
    public void updateWatchlistEntryRating(int entryId, int newRating) {
        WatchlistEntry entry = watchlistEntryRepository.findById(entryId)
                .orElseThrow(() -> new IllegalArgumentException("Eintrag nicht gefunden."));

        if (newRating < 1 || newRating > 5) {
            throw new IllegalArgumentException("Bewertung muss zwischen 1 und 5 liegen.");
        }

        entry.setRating(newRating);
        watchlistEntryRepository.save(entry);
    }

    // --- Externe API-Calls ---
    private static final String API_BASE_URL = "https://api.themoviedb.org/3/search/movie";
    private static final String API_KEY = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0MmM1YWFjZTI1MGZhNjRlYTk5ZjMzNDQxMTVjMGQ0OCIsIm5iZiI6MTczMjI2NzY2NS42MTAxNTk5LCJzdWIiOiI2NzQwNGRiMzRiMTViOGFlMzFhZmVmMzIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.r6bw51tLYIHkg9WRsPep-pBFlLw_HPjBVJoQwgPQbfY";

    // Sucht Filme über externe API basierend auf Suchanfrage
    public List<Map<String, Object>> searchMovies(String query) {
        List<Map<String, Object>> results = new ArrayList<>();
        try {
            String urlString = API_BASE_URL + "?query=" + query + "&include_adult=false&language=en-US&page=1";
            URL url = new URL(urlString);

            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setRequestProperty("Authorization", API_KEY);
            connection.setRequestProperty("Accept", "application/json");

            // Liest API-Antwort
            BufferedReader in = new BufferedReader(new InputStreamReader(connection.getInputStream()));
            StringBuilder response = new StringBuilder();
            String inputLine;

            while ((inputLine = in.readLine()) != null) {
                response.append(inputLine);
            }
            in.close();


            // Parst JSON-Antwort
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode rootNode = objectMapper.readTree(response.toString());
            JsonNode moviesArray = rootNode.path("results");

            for (JsonNode movieNode : moviesArray) {
                Map<String, Object> movieData = new HashMap<>();
                movieData.put("id", movieNode.path("id").asInt());
                movieData.put("title", movieNode.path("title").asText());
                String releaseDate = movieNode.path("release_date").asText(null);
                movieData.put("release_date", releaseDate);
                results.add(movieData);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
        return results;
    }
}