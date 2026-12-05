const featuredGamesContainer = document.querySelector("#featured-games");

function createFeaturedCard(game) {
    const details = GameCatalog.getDetails(game);
    const card = document.createElement("article");
    card.className = "tarjeta";

    if (details.cover) {
        const cover = document.createElement("img");
        cover.src = details.cover;
        cover.alt = `Portada de ${game.titulo}`;
        cover.loading = "lazy";
        card.append(cover);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "featured-cover-placeholder";
        placeholder.textContent = game.titulo.charAt(0).toUpperCase();
        card.append(placeholder);
    }

    const title = document.createElement("h3");
    title.textContent = game.titulo;

    const description = document.createElement("p");
    description.textContent = details.description || "Descubre este juego en el catálogo.";

    const price = document.createElement("strong");
    price.textContent = `$${Number(game.precio_base).toFixed(2)} USD`;

    const link = document.createElement("a");
    link.href = GameCatalog.getDetailUrl(game);
    link.textContent = "Ver detalles";

    card.append(title, description, price, link);
    return card;
}

async function loadFeaturedGames() {
    try {
        const games = await GameCatalog.getFeaturedGames();
        if (games.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "featured-status";
            emptyMessage.textContent = "Todavía no hay juegos destacados.";
            featuredGamesContainer.replaceChildren(emptyMessage);
            return;
        }

        featuredGamesContainer.replaceChildren(...games.map(createFeaturedCard));
    } catch (error) {
        const errorMessage = document.createElement("p");
        errorMessage.className = "featured-status is-error";
        errorMessage.textContent = error.message;
        featuredGamesContainer.replaceChildren(errorMessage);
    }
}

loadFeaturedGames();
