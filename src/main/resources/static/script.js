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
                $('.results').append(`<div class="result-item" data-id="${movie.id}">${movie.title}</div>`);
            });
        } else {
            $('.results').append('<div class="result-item">Keine Filme gefunden</div>');
        }

        // Event-Handler für die Auswahl eines Films
        $('.result-item').on('click', function () {
            const selectedMovie = $(this).text();
            $('.search-input').val(selectedMovie);
            $('.results').empty();
        });
    }
});







