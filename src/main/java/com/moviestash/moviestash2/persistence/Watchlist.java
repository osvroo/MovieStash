package com.moviestash.moviestash2.persistence;
import jakarta.persistence.*;
import java.util.List;

//Klasse für Watchlist Einträge


@Entity
public class Watchlist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int watchlistId;

    @Column(nullable = false)
    private String name;

    @OneToMany(mappedBy = "watchlist", cascade = CascadeType.ALL, orphanRemoval = true)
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
