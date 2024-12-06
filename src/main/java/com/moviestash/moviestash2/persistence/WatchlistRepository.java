package com.moviestash.moviestash2.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

// Repository für die Watchlist-Tabelle
public interface WatchlistRepository extends JpaRepository<Watchlist, Integer> {
}
