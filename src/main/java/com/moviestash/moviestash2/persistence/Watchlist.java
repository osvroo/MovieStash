package com.moviestash.moviestash2.persistence;

import jakarta.persistence.*;
import java.util.List;

// Entität, die eine Watchlist repräsentiert

@Entity // Markiert diese Klasse als JPA-Entität
public class Watchlist {

    @Id // Markiert das Attribut als Primary Key
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Automatische Generierung der ID durch Datenbank
    private int watchlistId;

    @Column(nullable = false) // Column darf nicht NULL sein
    private String name;

    @OneToMany(mappedBy = "watchlist", cascade = CascadeType.ALL, orphanRemoval = true)
    // Beziehung zu den Einträgen der Watchlist:
    // -> mappedBy: Gibt an, dass diese Seite die nicht besitzende Seite der Beziehung ist
    // -> cascade: Änderungen an Watchlist wirken sich auf Einträge aus
    // -> orphanRemoval: Einträge werden gelöscht, wenn sie nicht mehr mit Watchlist verknüpft sind

    private List<WatchlistEntry> entries;

    // Getter und Setter
    public int getWatchlistId() {
        return watchlistId;
    }

    public void setWatchlistId(int watchlistId) {
        this.watchlistId = watchlistId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<WatchlistEntry> getEntries() {
        return entries;
    }

    public void setEntries(List<WatchlistEntry> entries) {
        this.entries = entries;
    }
}
