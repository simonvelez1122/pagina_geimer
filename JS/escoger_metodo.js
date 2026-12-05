const selectedGameTitle = document.querySelector("#selected-game-title");
const selectedGameCover = document.querySelector("#selected-game-cover");
const selectedGamePrice = document.querySelector("#selected-game-price");
const reservationLinks = document.querySelectorAll(".reservation-link");
const selectedGameId = new URLSearchParams(window.location.search).get("id");
const checkoutCurrency = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "USD",
});

async function loadSelectedGame() {
    if (!selectedGameId) {
        selectedGameTitle.textContent = "Selecciona un juego desde el catálogo";
        selectedGameCover.hidden = true;
        selectedGamePrice.textContent = "";
        reservationLinks.forEach((link) => {
            link.removeAttribute("href");
            link.setAttribute("aria-disabled", "true");
        });
        return;
    }

    try {
        const games = await GameCatalog.getGames();
        const game = games.find((item) => String(item.id_videojuego) === selectedGameId);

        if (!game) {
            throw new Error("No se encontró el juego seleccionado.");
        }

        const details = GameCatalog.getDetails(game);
        selectedGameTitle.textContent = game.titulo;
        selectedGamePrice.textContent = checkoutCurrency.format(Number(game.precio_base));
        if (details.cover) {
            selectedGameCover.src = details.cover;
            selectedGameCover.alt = `Portada de ${game.titulo}`;
            selectedGameCover.hidden = false;
        } else {
            selectedGameCover.hidden = true;
        }

        reservationLinks.forEach((link) => {
            link.href = `confirmar_reserva.html?id=${encodeURIComponent(game.id_videojuego)}`;
            link.removeAttribute("aria-disabled");
        });
    } catch (error) {
        selectedGameTitle.textContent = error.message;
        selectedGameCover.hidden = true;
        selectedGamePrice.textContent = "";
    }
}

loadSelectedGame();
