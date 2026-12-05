(() => {
    const storageKey = "nexusGameDetails";

    function normalizeTitle(title) {
        return title
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function readDetails() {
        const savedDetails = localStorage.getItem(storageKey);
        return savedDetails ? JSON.parse(savedDetails) : {};
    }

    async function getGames() {
        const response = await fetch("../php/opciones_reserva.php", {
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            throw new Error(`No se pudieron cargar los juegos (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data.games)) {
            throw new Error("La respuesta del catálogo no tiene el formato esperado.");
        }

        return data.games;
    }

    function getDetails(game) {
        return readDetails()[normalizeTitle(game.titulo)] || {};
    }

    async function getFeaturedGames() {
        const games = await getGames();
        return games.filter((game) => getDetails(game).featured);
    }

    function saveDetails(title, details) {
        const savedDetails = readDetails();
        savedDetails[normalizeTitle(title)] = details;
        localStorage.setItem(storageKey, JSON.stringify(savedDetails));
    }

    function getDetailUrl(game) {
        return `descripcion.html?id=${encodeURIComponent(game.id_videojuego)}`;
    }

    window.GameCatalog = {
        getGames,
        getFeaturedGames,
        getDetails,
        saveDetails,
        getDetailUrl,
        normalizeTitle,
    };
})();
