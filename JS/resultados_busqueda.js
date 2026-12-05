const searchResults = document.querySelector("#search-results");
const searchInput = document.querySelector('.search-box input[name="q"]');
const resultsTitle = document.querySelector("#results-title");
const searchQuery = new URLSearchParams(window.location.search).get("q")?.trim() || "";

function createSearchResult(game) {
    const details = GameCatalog.getDetails(game);
    const result = document.createElement("article");
    result.className = "result-card";

    if (details.cover) {
        const cover = document.createElement("img");
        cover.className = "game-cover";
        cover.src = details.cover;
        cover.alt = `Portada de ${game.titulo}`;
        cover.loading = "lazy";
        result.append(cover);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "game-cover game-cover-placeholder";
        placeholder.textContent = game.titulo.charAt(0).toUpperCase();
        result.append(placeholder);
    }

    const info = document.createElement("div");
    info.className = "game-details";

    const title = document.createElement("h2");
    title.textContent = game.titulo;

    const link = document.createElement("a");
    link.href = GameCatalog.getDetailUrl(game);
    link.className = "detail-link";
    link.textContent = "Ver detalles";

    info.append(title, link);
    result.append(info);
    return result;
}

async function loadSearchResults() {
    resultsTitle.textContent = searchQuery
        ? `Resultados para "${searchQuery}"`
        : "Todos los juegos";
    searchInput.value = searchQuery;

    try {
        const games = await GameCatalog.getGames();
        const normalizedQuery = GameCatalog.normalizeTitle(searchQuery);
        const matchingGames = normalizedQuery
            ? games.filter((game) => GameCatalog.normalizeTitle(game.titulo).includes(normalizedQuery))
            : games;

        if (matchingGames.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "search-status";
            emptyMessage.textContent = searchQuery
                ? "No se encontraron juegos con ese nombre."
                : "Todavía no hay juegos en el catálogo.";
            searchResults.replaceChildren(emptyMessage);
            return;
        }

        searchResults.replaceChildren(...matchingGames.map(createSearchResult));
    } catch (error) {
        const errorMessage = document.createElement("p");
        errorMessage.className = "search-status is-error";
        errorMessage.textContent = error.message;
        searchResults.replaceChildren(errorMessage);
    }
}

loadSearchResults();
