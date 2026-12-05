const gameTitle = document.querySelector("#game-title");
const gameCover = document.querySelector("#game-cover");
const gameCoverPlaceholder = document.querySelector("#game-cover-placeholder");
const gameCategory = document.querySelector("#game-category");
const gameDescription = document.querySelector("#game-description");
const gameRequirements = document.querySelector("#game-requirements");
const buyGameLink = document.querySelector("#buy-game-link");
const searchParams = new URLSearchParams(window.location.search);
const gameId = searchParams.get("id");
const gameName = searchParams.get("title");

async function loadGameDetails() {
    try {
        const games = await GameCatalog.getGames();
        const game = gameId
            ? games.find((item) => String(item.id_videojuego) === gameId)
            : games.find((item) => GameCatalog.normalizeTitle(item.titulo) === GameCatalog.normalizeTitle(gameName || ""));

        if (!game) {
            gameTitle.textContent = "No se encontró el juego";
            return;
        }

        const details = GameCatalog.getDetails(game);
        buyGameLink.href = `escoger_metodo.html?id=${encodeURIComponent(game.id_videojuego)}`;
        gameTitle.textContent = game.titulo;
        document.title = game.titulo;

        if (details.category) {
            gameCategory.textContent = details.category;
        } else {
            gameCategory.hidden = true;
        }

        gameDescription.textContent = details.description || "No hay una descripción disponible para este juego.";
        gameRequirements.textContent = details.requirements || "No se registraron requisitos para este juego.";

        if (details.cover) {
            gameCover.src = details.cover;
            gameCover.alt = `Portada de ${game.titulo}`;
            gameCover.hidden = false;
            gameCoverPlaceholder.hidden = true;
        } else {
            gameCoverPlaceholder.textContent = game.titulo;
            gameCoverPlaceholder.hidden = false;
            gameCover.hidden = true;
        }
    } catch (error) {
        gameTitle.textContent = "No se pudo cargar el juego";
        gameDescription.textContent = error.message;
    }
}

loadGameDetails();
