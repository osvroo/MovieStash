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
//Suchfunktion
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
        $.ajax({
            url: '/movies/search',
            method: 'GET',
            data: { query: query },
            success: function (movies) {
                displayResults(movies);
            },
            error: function (err) {
                console.error('Fehler beim Abrufen der Filme:', err);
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







$('.search-btn').on('click', function () {
    // Hole den ausgewählten Film aus der Eingabe
    const selectedMovieTitle = $('.search-input').val();
    const selectedMovie = $('.search-input').data('movie'); // Daten aus dem Such-Click-Handler

    if (!selectedMovie) {
        alert('Bitte einen Film aus der Suche auswählen.');
        return;
    }

    // Erstelle das Objekt für den neuen Watchlist-Eintrag
    const watchlistId = 1; // Hier ist die Watchlist-ID festgelegt
    const newEntry = {
        title: selectedMovie.title,
        releaseDate: selectedMovie.release_date || null,
        rating: 5
    };

    // Sende die Daten ans Backend
    $.ajax({
        url: `/api/watchlist-entries?watchlistId=${watchlistId}`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(newEntry),
        success: function (response) {
            alert('Film erfolgreich zur Watchlist hinzugefügt!');
            updateWatchlistUI(response); // UI aktualisieren
        },
        error: function (error) {
            console.error('Fehler beim Hinzufügen des Films:', error);
            alert('Fehler beim Hinzufügen des Films.');
        }
    });
    function updateWatchlistUI(entry) {
        const filmHTML = `
        <div class="film-card">
            <div class="film-details">
                <h2 class="film-title">${entry.title}</h2>
                <p class="film-release">Release-Datum: ${entry.releaseDate || 'Kein Datum'}</p>
                <div class="film-rating">
                    <p>Rating: ${entry.rating}</p>
                </div>
            </div>
        </div>
    `;

        $('.list-list').append(filmHTML); // Füge den neuen Film zur UI hinzu
    }
});































function fetchWatchlists() {
    $.ajax({
        url: '/api/watchlists', // Endpoint zum Abrufen der Watchlists
        method: 'GET',
        success: function (watchlists) {
            renderWatchlists(watchlists);
        },
        error: function (err) {
            console.error('Fehler beim Abrufen der Watchlists:', err);
            $('.list-list').html('<div class="error">Fehler beim Laden der Watchlists.</div>');
        }
    });
}

function renderWatchlists(watchlists) {
    // Container für die Listen leeren
    $('.list-list').empty();

    if (watchlists && watchlists.length > 0) {
        // Jede Watchlist rendern
        watchlists.forEach(watchlist => {
            let entriesHTML = '';

            // Einträge der Watchlist prüfen und rendern
            if (watchlist.entries && watchlist.entries.length > 0) {
                watchlist.entries.forEach(entry => {
                    entriesHTML += `
                        
                    `;
                });
            }

            // HTML für die gesamte Watchlist erstellen
            const watchlistHTML = `
                <div class="film-list">
                    <div class="list-header">
                        <h2 class="list-title">${watchlist.name}</h2>
                    </div>
                    ${entriesHTML}
                </div>
            `;

            // Watchlist-HTML in den Container einfügen
            $('.list-list').append(watchlistHTML);
        });
    } else {
        $('.list-list').html('<div class="info">Keine Watchlists gefunden.</div>');
    }
}
$(document).ready(function () {
    // Watchlists beim Laden der Seite abrufen und rendern
    fetchWatchlists();
});