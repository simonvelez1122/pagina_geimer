const gamesList = document.querySelector("#games-list");

function createGameCard(game, isAdmin) {
    const details = GameCatalog.getDetails(game);
    const card = document.createElement("article");
    card.className = "game-card";

    if (details.cover) {
        const cover = document.createElement("img");
        cover.src = details.cover;
        cover.alt = `Portada de ${game.titulo}`;
        cover.loading = "lazy";
        card.append(cover);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "game-cover-placeholder";
        placeholder.textContent = game.titulo.charAt(0).toUpperCase();
        card.append(placeholder);
    }

    const info = document.createElement("div");
    info.className = "game-info";

    const category = document.createElement("small");
    category.textContent = details.category || "Videojuego";

    const title = document.createElement("h2");
    title.textContent = game.titulo;

    const price = document.createElement("strong");
    price.textContent = `$${Number(game.precio_base).toFixed(2)} USD`;

    const link = document.createElement("a");
    link.className = "detail-link";
    link.href = GameCatalog.getDetailUrl(game);
    link.textContent = "Ver detalles";

    info.append(category, title, price, link);

    if (isAdmin) {
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.type = "button";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => deleteGame(game, deleteButton));
        info.append(deleteButton);
    }

    card.append(info);
    return card;
}

async function deleteGame(game, button) {
    const confirmation = await Swal.fire({
        title: "¿Deseas eliminar este juego?",
        text: `"${game.titulo}" dejará de aparecer en el catálogo.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#a83246",
        cancelButtonColor: "#8338ec",
        background: "#111827",
        color: "#f4f7ff",
        focusCancel: true,
    });

    if (!confirmation.isConfirmed) {
        return;
    }

    button.disabled = true;
    try {
        const formData = new FormData();
        formData.append("id_videojuego", game.id_videojuego);
        const response = await fetch("../php/eliminar_juego.php", {
            method: "POST",
            credentials: "same-origin",
            body: formData,
        });
        const responseText = await response.text();
        let result;
        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("El servidor devolvió una respuesta no válida al eliminar el juego.");
        }
        if (!response.ok || !result.success) {
            throw new Error(result.message || "No se pudo eliminar el juego.");
        }
        await loadCatalog();
    } catch (error) {
        button.disabled = false;
        const errorMessage = document.createElement("p");
        errorMessage.className = "catalog-status is-error";
        errorMessage.textContent = error.message;
        gamesList.prepend(errorMessage);
    }
}

async function loadCatalog() {
    try {
        const [games, sessionResponse] = await Promise.all([
            GameCatalog.getGames(),
            fetch("../php/sesion.php", { credentials: "same-origin" }),
        ]);
        if (!sessionResponse.ok) {
            throw new Error("No se pudo comprobar la sesión.");
        }
        const session = await sessionResponse.json();
        const isAdmin = session.loggedIn && session.user.admin;
        gamesList.replaceChildren();

        if (games.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "catalog-status";
            emptyMessage.textContent = "Todavía no hay juegos en el catálogo.";
            gamesList.append(emptyMessage);
            return;
        }

        games.forEach((game) => gamesList.append(createGameCard(game, isAdmin)));
    } catch (error) {
        const errorMessage = document.createElement("p");
        errorMessage.className = "catalog-status is-error";
        errorMessage.textContent = error.message;
        gamesList.replaceChildren(errorMessage);
    }
}

loadCatalog();
