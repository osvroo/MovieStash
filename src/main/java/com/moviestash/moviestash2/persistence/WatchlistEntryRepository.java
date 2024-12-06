package com.moviestash.moviestash2.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

// Repository für die WatchlistEntry-Tabelle
public interface WatchlistEntryRepository extends JpaRepository<WatchlistEntry, Integer> {
}
