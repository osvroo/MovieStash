// --- Generelle Optimierungen der Tooltips ---

$(document).ready(function () {
    $('body').on('mouseenter', '.action-btn, .add-btn, .delete-list-btn, .search-btn', function (event) {

        const title = $(this).attr('title');
        $(this).data('tooltip', title).removeAttr('title');


        const tooltip = $(`<div class="tooltip">${title}</div>`);
        $('body').append(tooltip);


        tooltip.css({
            top: event.pageY + 10 + 'px',
            left: event.pageX + 10 + 'px',
        }).fadeIn(200);
    });

    $('body').on('mouseleave', '.action-btn, .add-btn, .delete-list-btn, .search-btn', function () {
        $('.tooltip').remove();
        const title = $(this).data('tooltip');
        $(this).attr('title', title);
    });

    $('body').on('mousemove', '.action-btn, .add-btn, .delete-list-btn, .search-btn', function (event) {
        $('.tooltip').css({
            top: event.pageY + 10 + 'px',
            left: event.pageX + 10 + 'px',
        });
    });
});


// --- Suchfunktion der Filme über externe API ---

$(document).ready(function () {
    // Event-Listener für "input"-Ereignis auf Suchfeld
    $('.search-input').on('input', function () {
        const query = $(this).val().trim();

        // Prüft, ob Eingabe länger als 2 Zeichen ist
        if (query.length > 2) {
            fetchMovies(query); // Startet Suche, wenn Eingabe genügend lang ist
        } else {
            $('.results').empty(); // Löscht Ergebnisse, wenn Eingabe zu kurz ist
        }
    });

    // Ruft Filme von Server-API ab, basierend auf eingegebener Suchanfrage
    function fetchMovies(query) {
        const encodedQuery = encodeURIComponent(query); // Kodiert Anfrage für URL
        $.ajax({
            url: '/movies/search', // API-Endpoint für Filmsuche
            method: 'GET',
            data: { query: encodedQuery }, // Übergibt Suchanfrage als Query-Parameter
            success: function (movies) {

                displayResults(movies);
            },
            error: function (err) {

                $('.results').empty();
                $('.results').append('<div class="result-item">Fehler beim Abrufen der Filme</div>');
            }
        });

    }

    // --- Darstellung und Verarbeitung von Suchergebnissen ---

    function displayResults(movies) {
        $('.results').empty(); // Löscht vorherige Suchergebnisse, um neue anzuzeigen

        // Prüft, ob Filme vorhanden sind und Liste nicht leer ist
        if (movies && movies.length > 0) {
            // Iteriert über Liste der Filme und erstellt für jeden Film ein HTML-Element
            movies.forEach(movie => {
                const releaseDate = movie.release_date ? movie.release_date : null;

                // Erstellt das HTML für jeden Film
                const resultHTML = `
                <div class="result-item" 
                     data-id="${movie.id}" 
                     data-title="${movie.title}" 
                     data-release="${releaseDate}">
                    ${movie.title} 
                </div>`;
                $('.results').append(resultHTML); // Fügt das HTML für aktuellen Film in den Ergebnis-Container ein


            });
        } else {
            $('.results').append('<div class="result-item">Keine Filme gefunden</div>');
        }


        // Event-Handler für die Auswahl eines Films
        $('.result-item').on('click', function () {
            // Erstellt Objekt mit Daten des ausgewählten Films
            const selectedMovie = {
                id: $(this).data('id'),
                title: $(this).data('title'),
                release_date: $(this).data('release')
            };

            // Aktualisiert Eingabefeld mit Titel des ausgewählten Films
            $('.search-input').val(selectedMovie.title);
            // Speichert Filmdaten im Eingabefeld
            $('.search-input').data('movie', selectedMovie);
            // Löscht Suchergebnisse
            $('.results').empty();
        });
    }
});

// --- Hinzufügen des Films zur Watchlist mit Dialogauswahl ---

$('.search-btn').on('click', function () {
    // Holt Daten des ausgewählten Films aus Eingabefeld
    const selectedMovie = $('.search-input').data('movie');

    if (!selectedMovie) {
        alert('Bitte einen Film aus der Suche auswählen.');
        return;
    }

    $('.dialog-overlay').remove();

    // AJAX-Anfrage: Abrufen der verfügbaren Watchlists
    $.ajax({
        url: '/api/watchlists', // API-Endpoint für Watchlists
        method: 'GET',
        success: function (watchlists) {
            // Generiert dynamisches HTML für verfügbare Watchlists
            let dynamicListsHTML = '';

            watchlists.forEach(watchlist => {
                // Erstellt Radio-Button-Option für jede Watchlist
                dynamicListsHTML += `
                    <div>
                        <label>
                            <input type="radio" name="watchlist" value="${watchlist.watchlistId}" class="list-radio">
                            ${watchlist.name}
                        </label>
                    </div>
                `;
            });

            // HTML für den Dialog mit der Watchlist-Auswahl
            const dialogHTML = `
                <div class="dialog-overlay">
                    <div class="dialog">
                        <h2>Film hinzufügen</h2>
                        <div class="dialog-content">
                            ${dynamicListsHTML}
                        </div>
                        <div class="dialog-actions">
                            <button id="dialog-confirm">Bestätigen</button>
                            <button id="dialog-cancel">Abbrechen</button>
                        </div>
                    </div>
                </div>
            `;

            // Fügt Dialog zur Seite hinzu und blendet ihn ein
            $('body').append(dialogHTML);
            $('.dialog-overlay').fadeIn(400);

            $('#dialog-cancel').click(function () {
                $('.dialog-overlay').fadeOut(400, function () {
                    $(this).remove();
                });
            });

            // Event-Handler für den Bestätigen-Button
            $('#dialog-confirm').click(function () {
                // Holt ID der ausgewählten Watchlist
                const selectedWatchlistId = $('input[name="watchlist"]:checked').val();

                if (!selectedWatchlistId) {
                    alert('Bitte eine Watchlist auswählen!');
                    return;
                }

                // Erstellen eines neuen Eintrags mit Film-Daten
                const newEntry = {
                    title: selectedMovie.title,
                    releaseDate: selectedMovie.release_date || null,
                    rating: null

                };

                // AJAX-Anfrage: Hinzufügen des Films zur ausgewählten Watchlist
                $.ajax({
                    url: `/api/watchlist-entries?watchlistId=${selectedWatchlistId}`,
                    method: 'POST',
                    contentType: 'application/json', // Datentyp der Anfrage
                    data: JSON.stringify(newEntry),
                    success: function (response) {
                        fetchWatchlists(); // Aktualisiert Watchlists nach erfolgreichem Hinzufügen
                    },
                    error: function (error) {
                        alert('Fehler beim Hinzufügen des Films.');
                    }
                });

                // Schliesst Dialog nach erfolgreicher Aktion
                $('.dialog-overlay').fadeOut(400, function () {
                    $(this).remove();
                });

                $('.search-input').val('');
            });
        },
        error: function (err) {
            alert('Fehler beim Abrufen der Watchlists.');
        }
    });
});

// --- Laden und Anzeigen von Watchlists / Filmen ---

// Funktion zum Abrufen aller Watchlists vom Server
function fetchWatchlists() {
    $.ajax({
        url: '/api/watchlists', // API-Endpoint für Watchlists
        method: 'GET',
        success: function (watchlists) {
            renderWatchlists(watchlists); // Übergibt erhaltene Watchlists an Render-Function

        },
        error: function (err) {
            $('.list-list').html('<div class="error">Fehler beim Laden der Watchlists.</div>');
        }
    });
}

// Funktion zum Rendern der Watchlists auf der Seite
function renderWatchlists(watchlists) {
    $('.list-list').empty();

    // Überprüft, ob Watchlists vorhanden sind
    if (watchlists && watchlists.length > 0) {
        watchlists.forEach(watchlist => {
            let entriesHTML = '';

            // Überprüft, ob Einträge in Watchlist vorhanden sind
            if (watchlist.entries && watchlist.entries.length > 0) {
                watchlist.entries.forEach(entry => {
                    const filledStars = entry.rating || 0; // Bewertungssterne, Default = 0
                    const totalStars = 5; // Gesamtanzahl Sterne

                    // Generiert HTML-Darstellung der Sterne
                    let starsHTML = '';
                    for (let i = 1; i <= totalStars; i++) {
                        if (i <= filledStars) {
                            starsHTML += `<button class="star filled" data-value="${i}">&#9733;</button>`; // Gefüllter Stern
                        } else {
                            starsHTML += `<button class="star" data-value="${i}">&#9734;</button>`; // Leerer Stern
                        }
                    }

                    // Generiert HTML-Darstellung eines Films
                    entriesHTML += `
                        <div class="film-card">
                            <div class="film-image">
                                <img src="${entry.image || 'images/sample-movie2.jpg'}" alt="Film Cover">
                            </div>
                            <div class="film-details">
                                <h2 class="film-title">${entry.title}</h2>
                                <p class="film-release">Erscheinungsdatum: ${entry.releaseDate || 'Kein Datum'}</p>
                                <div class="film-rating">
                                    <p>Bewertung:</p>
                                    <div class="stars">${starsHTML}</div>
                                </div>
                            </div>
                            <div class="film-actions">
                                <button class="action-btn" title="Entfernen" data-id="${entry.entryId}">
                                    <img src="images/close.png" alt="Entfernen" class="action-icon">
                                </button>
                            </div>
                        </div>`;
                });
            } else {
                entriesHTML = '<div class="info">Keine Filme in dieser Liste.</div>';
            }

            // Generiert die HTML-Darstellung der Watchlist
            const watchlistHTML = `
                <div class="film-list">
                    <div class="list-header">
                        <h2 class="list-title">${watchlist.name}</h2>
                    </div>
                    ${entriesHTML}
                </div>`;

            // Fügt Watchlist zum Container hinzu
            $('.list-list').append(watchlistHTML);
        });
    } else {
        $('.list-list').html('<div class="info">Keine Watchlists gefunden.</div>');
    }
}

// Funktion, die beim Laden der Seite aufgerufen wird
$(document).ready(function () {
    fetchWatchlists(); // Ladet Watchlists beim Start der Applikation
});

// --- Löschen eines Filmeintrags aus Watchlist ---

// Event-Handler für Klick auf Löschen-Button (action-btn)
$(document).on('click', '.action-btn', function () {
    const entryId = $(this).data('id'); // Holt ID des zu löschenden Films

    // Fehlermeldung, wenn keine gültige ID vorhanden ist
    if (!entryId) {
        alert('Fehler: Keine gültige ID gefunden.');
        return;
    }

    // // AJAX-Anfrage: Löschen des Filmeintrages
    $.ajax({
        url: `/api/watchlist-entries/${entryId}`, // / API-Endpoint für das Löschen des Eintrags
        method: 'DELETE',
        success: function () {
            fetchWatchlists(); // Aktualisiert Watchlists nach erfolgreichem Löschen
        },
        error: function (error) {
        }
    });
});

// --- Bewertung eines Filmes durch Sterneauswahl ---

// Event-Handler für Klick auf einen Bewertungsstern
$(document).on('click', '.star', function () {
    const rating = $(this).data('value'); // Hole die Bewertung aus dem Button
    const entryId = $(this).closest('.film-card').find('.action-btn').data('id'); // Hole die ID des Films

    // Fehlermeldung, wenn keine gültige ID gefunden wurde
    if (!entryId) {
        alert('Fehler: Keine gültige Film-ID gefunden.');
        return;
    }

    // AJAX-Anfrage: Aktualisierung der Bewertung
    $.ajax({
        url: `/api/watchlist-entries/${entryId}/rating`, // API-Endpoint für Aktualisierung der Bewertung
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify({ rating: rating }), // Sende die neue Bewertung
        success: function () {
            fetchWatchlists(); // // Aktualisiert Watchlist-Darstellung nach erfolgreichem Update
        },
        error: function (error) {
            alert('Fehler beim Aktualisieren der Bewertung.');
        }
    });
});