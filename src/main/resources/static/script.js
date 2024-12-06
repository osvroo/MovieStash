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



//-------------------------------------------------------------------------------
//Hinzufügen des Filmes



$('.search-btn').on('click', function () {
    // Hole den ausgewählten Film aus der Eingabe
    const selectedMovieTitle = $('.search-input').val();
    const selectedMovie = $('.search-input').data('movie'); // Daten aus dem Such-Click-Handler

    if (!selectedMovie) {
        alert('Bitte einen Film aus der Suche auswählen.');
        return;
    }

    const watchlistId = 1; // Beispiel: feste ID für die Watchlist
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
        success: function () {
            // Rufe die gesamte Watchlist erneut ab und rendere sie
            fetchWatchlists();
        },
        error: function (error) {
            console.error('Fehler beim Hinzufügen des Films:', error);
            alert('Fehler beim Hinzufügen des Films.');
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
            console.error('Fehler beim Abrufen der Watchlists:', err);
            $('.list-list').html('<div class="error">Fehler beim Laden der Watchlists.</div>');
        }
    });
}









function renderWatchlists(watchlists) {
    $('.list-list').empty(); // Clear the container first

    if (watchlists && watchlists.length > 0) {
        watchlists.forEach(watchlist => {
            let entriesHTML = '';

            // Check if the watchlist has entries (movies)
            if (watchlist.entries && watchlist.entries.length > 0) {
                watchlist.entries.forEach(entry => {
                    entriesHTML += `
                        <div class="film-card">
                            <div class="film-image">
                                <img src="${entry.image || 'images/sample-movie2.jpg'}" alt="Film Cover">
                            </div>
                            <div class="film-details">
                                <h2 class="film-title">${entry.title}</h2>
                                <p class="film-release">Release-Datum: ${entry.releaseDate || 'Kein Datum'}</p>
                                <div class="film-rating">
                                    <p>Rating:</p>
                                    <div class="stars">
                                        <button class="star" data-value="1">&#9734;</button>
                                        <button class="star" data-value="2">&#9734;</button>
                                        <button class="star" data-value="3">&#9734;</button>
                                        <button class="star" data-value="4">&#9734;</button>
                                        <button class="star" data-value="5">&#9734;</button>
                                    </div>
                                </div>
                            </div>
                            <div class="film-actions">
                                <button class="action-btn" title="Entfernen" data-id="${entry.id}">
                                    <img src="images/close.png" alt="Entfernen" class="action-icon">
                                </button>
                            </div>
                        </div>`;
                });
            } else {
                entriesHTML = '<div class="info">Keine Filme in dieser Liste.</div>';
            }

            // Create HTML for the watchlist
            const watchlistHTML = `
                <div class="film-list">
                    <div class="list-header">
                        <h2 class="list-title">${watchlist.name}</h2>
                    </div>
                    ${entriesHTML}
                </div>`;

            // Append the watchlist HTML to the container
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