package com.moviestash.moviestash2.persistence;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

// Entität, die einen Eintrag in einer Watchlist repräsentiert
@Entity // Markiert diese Klasse als JPA-Entität
public class WatchlistEntry {
    @Id // Markiert das Attribut als Primary Key
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Automatische Generierung der ID durch Datenbank
    private int entryId;

    @ManyToOne
    @JoinColumn(name = "watchlist_id", nullable = false) // Foreign Key auf die Table "Watchlist"
    @JsonIgnore // Verhindert, dass die Watchlist in JSON-Antworten ausgegeben wird → Vermeidung von rekursiven Datenstrukturen
    private Watchlist watchlist;

    @Column(nullable = false) // Titel
    private String title;

    @Column(name = "release_date", nullable = true) // Erscheinungsdatum
    private LocalDate releaseDate;

    @Column(nullable = false) // Bewertung des Eintrags
    private float rating;

    @Column(name = "added_at", nullable = false) // Zeitstempel, wann der Eintrag zur Watchlist hinzugefügt wurde
    private LocalDateTime addedAt;

    // Setzt das Erscheinungsdatum
    public void setReleaseDate(String releaseDate) {
        if (releaseDate != null && !releaseDate.isEmpty() && !releaseDate.equals("null")) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            this.releaseDate = LocalDate.parse(releaseDate, formatter);
        } else {
            this.releaseDate = LocalDate.of(1900, 1, 1); // Wenn das Datum leer oder ungültig ist, wird ein Standardwert verwendet
        }
    }

    // Getter und Setter
    public int getEntryId() {
        return entryId;
    }

    public void setEntryId(int entryId) {
        this.entryId = entryId;
    }

    public Watchlist getWatchlist() {
        return watchlist;
    }

    public void setWatchlist(Watchlist watchlist) {
        this.watchlist = watchlist;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public float getRating() {
        return rating;
    }

    public void setRating(float rating) {
        this.rating = rating;
    }

    public LocalDateTime getAddedAt() {
        return addedAt;
    }

    public void setAddedAt(LocalDateTime addedAt) {
        this.addedAt = addedAt;
    }
}