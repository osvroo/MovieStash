package com.moviestash.moviestash2.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

// Repository-Interface für die Entität "Watchlist"
public interface WatchlistRepository extends JpaRepository<Watchlist, Integer> {
}
