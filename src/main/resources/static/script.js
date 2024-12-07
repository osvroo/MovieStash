
//-------------------------------------------------------------------------------
//Funktion für bessere Tooltips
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


//-------------------------------------------------------------------------------
//Suchfunktion der Filme über externe API


$(document).ready(function () {
    $('.search-input').on('input', function () {
        const query = $(this).val().trim();

        if (query.length > 2) {
            fetchMovies(query);
        } else {
            $('.results').empty();
        }
    });

    function fetchMovies(query) {
        const encodedQuery = encodeURIComponent(query);
        $.ajax({
            url: '/movies/search',
            method: 'GET',
            data: { query: encodedQuery },
            success: function (movies) {

                displayResults(movies);
            },
            error: function (err) {

                $('.results').empty();
                $('.results').append('<div class="result-item">Fehler beim Abrufen der Filme</div>');
            }
        });

    }


    function displayResults(movies) {
        $('.results').empty();

        if (movies && movies.length > 0) {
            movies.forEach(movie => {
                const releaseDate = movie.release_date ? movie.release_date : null;

                const resultHTML = `
                <div class="result-item" 
                     data-id="${movie.id}" 
                     data-title="${movie.title}" 
                     data-release="${releaseDate}">
                    ${movie.title} 
                </div>`;
                $('.results').append(resultHTML);


            });
        } else {
            $('.results').append('<div class="result-item">Keine Filme gefunden</div>');
        }


        // Event-Handler für die Auswahl eines Films
        $('.result-item').on('click', function () {
            const selectedMovie = {
                id: $(this).data('id'),
                title: $(this).data('title'),
                release_date: $(this).data('release')
            };


            $('.search-input').val(selectedMovie.title);
            $('.search-input').data('movie', selectedMovie);
            $('.results').empty();
        });
    }
});

//-------------------------------------------------------------------------------
//Hinzufügen des Filmes zur DB


$('.search-btn').on('click', function () {
    // Hole den ausgewählten Film aus der Eingabe
    const selectedMovie = $('.search-input').data('movie'); // Daten aus dem Such-Click-Handler

    if (!selectedMovie) {
        alert('Bitte einen Film aus der Suche auswählen.');
        return;
    }

    // Bestehenden Dialog entfernen, falls vorhanden
    $('.dialog-overlay').remove();

    // Abrufen der Watchlists und Erstellen des Dialogs
    $.ajax({
        url: '/api/watchlists',
        method: 'GET',
        success: function (watchlists) {
            let dynamicListsHTML = '';

            // Dynamische Checkbox-Liste erstellen
            watchlists.forEach(watchlist => {
                dynamicListsHTML += `
                    <div>
                        <label>
                            <input type="radio" name="watchlist" value="${watchlist.watchlistId}" class="list-radio">
                            ${watchlist.name}
                        </label>
                    </div>
                `;
            });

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

            // Dialog zum Body hinzufügen
            $('body').append(dialogHTML);
            $('.dialog-overlay').fadeIn(400);

            // Abbrechen-Button
            $('#dialog-cancel').click(function () {
                $('.dialog-overlay').fadeOut(400, function () {
                    $(this).remove();
                });
            });

            // Bestätigen-Button
            $('#dialog-confirm').click(function () {
                const selectedWatchlistId = $('input[name="watchlist"]:checked').val();

                if (!selectedWatchlistId) {
                    alert('Bitte eine Watchlist auswählen!');
                    return;
                }

                const newEntry = {
                    title: selectedMovie.title,
                    releaseDate: selectedMovie.release_date || null,
                    rating: null

                };


                // Sende die Daten ans Backend
                $.ajax({
                    url: `/api/watchlist-entries?watchlistId=${selectedWatchlistId}`,
                    method: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(newEntry),
                    success: function (response) {
                        fetchWatchlists();
                    },
                    error: function (error) {
                        alert('Fehler beim Hinzufügen des Films.');
                    }
                });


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




//-------------------------------------------------------------------------------
//Darstellen der Watchlist und Filme


function fetchWatchlists() {
    $.ajax({
        url: '/api/watchlists', // Abruf der gesamten Watchlists
        method: 'GET',
        success: function (watchlists) {
            renderWatchlists(watchlists); // Render alle Watchlists mit der neuen Funktion

        },
        error: function (err) {
            $('.list-list').html('<div class="error">Fehler beim Laden der Watchlists.</div>');
        }
    });
}

function renderWatchlists(watchlists) {
    $('.list-list').empty();

    if (watchlists && watchlists.length > 0) {
        watchlists.forEach(watchlist => {
            let entriesHTML = '';

            if (watchlist.entries && watchlist.entries.length > 0) {
                watchlist.entries.forEach(entry => {
                    const filledStars = entry.rating || 0; // Anzahl ausgefüllter Sterne
                    const totalStars = 5; // Gesamtanzahl Sterne

                    let starsHTML = '';
                    for (let i = 1; i <= totalStars; i++) {
                        if (i <= filledStars) {
                            starsHTML += `<button class="star filled" data-value="${i}">&#9733;</button>`; // Gefüllter Stern
                        } else {
                            starsHTML += `<button class="star" data-value="${i}">&#9734;</button>`; // Leerer Stern
                        }
                    }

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

            const watchlistHTML = `
                <div class="film-list">
                    <div class="list-header">
                        <h2 class="list-title">${watchlist.name}</h2>
                    </div>
                    ${entriesHTML}
                </div>`;

            $('.list-list').append(watchlistHTML);
        });
    } else {
        $('.list-list').html('<div class="info">Keine Watchlists gefunden.</div>');
    }
}

$(document).ready(function () {
    fetchWatchlists();
});


//-------------------------------------------------------------------------------
//Löschen des Filmes

$(document).on('click', '.action-btn', function () {
    const entryId = $(this).data('id'); // Hole die ID des zu löschenden Films

    if (!entryId) {
        alert('Fehler: Keine gültige ID gefunden.');
        return;
    }

    // AJAX DELETE-Anfrage
    $.ajax({
        url: `/api/watchlist-entries/${entryId}`, // Endpunkt für das Löschen
        method: 'DELETE',
        success: function () {
            fetchWatchlists(); // Aktualisiere die Liste nach dem Löschen
        },
        error: function (error) {
        }
    });
});

//-------------------------------------------------------------------------------
//Bewerten des Filmes
$(document).on('click', '.star', function () {
    const rating = $(this).data('value'); // Hole die Bewertung aus dem Button
    const entryId = $(this).closest('.film-card').find('.action-btn').data('id'); // Hole die ID des Films

    if (!entryId) {
        alert('Fehler: Keine gültige Film-ID gefunden.');
        return;
    }

    // AJAX-Anfrage zum Aktualisieren der Bewertung
    $.ajax({
        url: `/api/watchlist-entries/${entryId}/rating`, // API-Endpunkt für die Bewertung
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify({ rating: rating }), // Sende die neue Bewertung
        success: function () {
            fetchWatchlists(); // Aktualisiere die Watchlist-Darstellung
        },
        error: function (error) {
            alert('Fehler beim Aktualisieren der Bewertung.');
        }
    });
});