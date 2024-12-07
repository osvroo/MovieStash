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


@Service
public class Business {

    private final WatchlistRepository watchlistRepository;
    private final WatchlistEntryRepository watchlistEntryRepository;

    // Konstruktor-Injektion
    public Business(WatchlistRepository watchlistRepository, WatchlistEntryRepository watchlistEntryRepository) {
        this.watchlistRepository = watchlistRepository;
        this.watchlistEntryRepository = watchlistEntryRepository;
    }
    // Geschäftsmethode: Alle Watchlists abrufen
    public List<Watchlist> getAllWatchlists() {
        return watchlistRepository.findAll();
    }

    // Geschäftsmethode: Neue Watchlist erstellen
    public Watchlist createWatchlist(String name) {
        Watchlist watchlist = new Watchlist();
        watchlist.setName(name);
        return watchlistRepository.save(watchlist);
    }

    public void deleteWatchlist(int id) {
        watchlistRepository.deleteById(id);
    }


    // Eintrag in die Watchlist hinzufügen
    public WatchlistEntry addEntryToWatchlist(int watchlistId, WatchlistEntry entry) {
        System.out.println("Watchlist ID: " + watchlistId);
        System.out.println("Entry: " + entry.getTitle());

        Watchlist watchlist = watchlistRepository.findById(watchlistId)
                .orElseThrow(() -> new IllegalArgumentException("Watchlist nicht gefunden!"));

        entry.setWatchlist(watchlist);
        entry.setAddedAt(LocalDateTime.now());

        // Release Date über den Setter setzen (optional mit Validierung)
        if (entry.getReleaseDate() == null) {
            entry.setReleaseDate("1900-01-01"); // Beispielformat, ggf. dynamisch anpassen
        }

        return watchlistEntryRepository.save(entry);
    }


    public void deleteWatchlistEntryById(int id) {
        if (watchlistEntryRepository.existsById(id)) {
            watchlistEntryRepository.deleteById(id);
        } else {
            throw new IllegalArgumentException("Eintrag mit ID " + id + " nicht gefunden.");
        }
    }

    public void updateWatchlistEntryRating(int entryId, int newRating) {
        WatchlistEntry entry = watchlistEntryRepository.findById(entryId)
                .orElseThrow(() -> new IllegalArgumentException("Eintrag nicht gefunden!"));

        if (newRating < 1 || newRating > 5) {
            throw new IllegalArgumentException("Bewertung muss zwischen 1 und 5 liegen!");
        }

        entry.setRating(newRating); // Bewertung aktualisieren
        watchlistEntryRepository.save(entry); // Änderungen speichern
    }

    //API Verbindung zu der Film Datenbank
    private static final String API_BASE_URL = "https://api.themoviedb.org/3/search/movie";
    private static final String API_KEY = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0MmM1YWFjZTI1MGZhNjRlYTk5ZjMzNDQxMTVjMGQ0OCIsIm5iZiI6MTczMjI2NzY2NS42MTAxNTk5LCJzdWIiOiI2NzQwNGRiMzRiMTViOGFlMzFhZmVmMzIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.r6bw51tLYIHkg9WRsPep-pBFlLw_HPjBVJoQwgPQbfY";

    public List<Map<String, Object>> searchMovies(String query) {
        List<Map<String, Object>> results = new ArrayList<>();
        try {
            String urlString = API_BASE_URL + "?query=" + query + "&include_adult=false&language=en-US&page=1";
            URL url = new URL(urlString);

            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setRequestProperty("Authorization", API_KEY);
            connection.setRequestProperty("Accept", "application/json");


            BufferedReader in = new BufferedReader(new InputStreamReader(connection.getInputStream()));
            StringBuilder response = new StringBuilder();
            String inputLine;

            while ((inputLine = in.readLine()) != null) {
                response.append(inputLine);
            }
            in.close();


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