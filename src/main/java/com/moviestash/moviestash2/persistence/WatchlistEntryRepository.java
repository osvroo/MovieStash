package com.moviestash.moviestash2.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

// Repository-Interface für die Entität "WatchlistEntry"
public interface WatchlistEntryRepository extends JpaRepository<WatchlistEntry, Integer> {
}

/**
 * Erweitert JpaRepository und stellt CRUD-Operationen sowie zusätzliche JPA-Funktionalitäten bereit
 * Implementierung erfolgt automatisch durch Spring Data JPA
 * JpaRepository stellt Methoden wie save(), findById(), findAll(), deleteById() und viele andere bereit
 * Keine zusätzlichen Methoden erforderlich, ausser spezifische Abfragen (falls benötigt)
 */

