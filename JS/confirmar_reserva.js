const reservationForm = document.querySelector("#reservation-form");
const gameSelect = document.querySelector("#id-videojuego");
const storeSelect = document.querySelector("#id-tienda");
const userInput = document.querySelector("#id-usuario");
const confirmButton = document.querySelector("#confirm-reservation");
const statusMessage = document.querySelector("#reservation-status");
const gameName = document.querySelector("#selected-game-name");
const storeAddress = document.querySelector("#store-address");
const requestDate = document.querySelector("#request-date");
const reservationPrice = document.querySelector("#reservation-price");
const selectedGameCover = document.querySelector("#selected-game-cover");
const requestedGameId = new URLSearchParams(window.location.search).get("id");
const returnUrl = requestedGameId
    ? `escoger_metodo.html?id=${encodeURIComponent(requestedGameId)}`
    : "escoger_metodo.html";
const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "USD",
});

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.hidden = !message;
    statusMessage.classList.toggle("is-error", isError);
}

function addOptions(select, items, getValue, getLabel, emptyMessage) {
    select.replaceChildren();

    if (items.length === 0) {
        select.add(new Option(emptyMessage, ""));
        select.disabled = true;
        return;
    }

    select.add(new Option("Selecciona una opción", ""));
    items.forEach((item) => {
        select.add(new Option(getLabel(item), getValue(item)));
    });
    select.disabled = false;
}

function updateReservationSummary() {
    const game = gameSelect.selectedOptions[0];
    const store = storeSelect.selectedOptions[0];

    if (game && game.value) {
        gameName.textContent = game.dataset.title;
        reservationPrice.textContent = currencyFormatter.format(Number(game.dataset.price));
        document.querySelector("#monto-total").value = game.dataset.price;
        const gameDetails = GameCatalog.getDetails({ titulo: game.dataset.title });
        if (gameDetails.cover) {
            selectedGameCover.src = gameDetails.cover;
            selectedGameCover.alt = `Portada de ${game.dataset.title}`;
            selectedGameCover.hidden = false;
        } else {
            selectedGameCover.hidden = true;
        }
    } else {
        gameName.textContent = "Selecciona un juego";
        reservationPrice.textContent = "Selecciona un juego";
        document.querySelector("#monto-total").value = "";
        selectedGameCover.hidden = true;
    }

    storeAddress.textContent = store && store.value
        ? store.dataset.address || "Dirección no registrada"
        : "Selecciona una tienda";

    confirmButton.disabled = !gameSelect.value || !storeSelect.value;
}

document.querySelectorAll('a[href="escoger_metodo.html"]').forEach((link) => {
    link.href = returnUrl;
});

function formatLocalDate(date) {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

async function loadReservationOptions() {
    try {
        const response = await fetch("../php/opciones_reserva.php", {
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            throw new Error(`Error HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.games) || !Array.isArray(data.stores)) {
            throw new Error("La respuesta del catálogo no tiene el formato esperado.");
        }

        addOptions(
            gameSelect,
            data.games,
            (game) => game.id_videojuego,
            (game) => `${game.titulo} — ${currencyFormatter.format(Number(game.precio_base))}`,
            "No hay juegos disponibles",
        );
        [...gameSelect.options].forEach((option, index) => {
            if (index > 0) {
                const game = data.games[index - 1];
                option.dataset.title = game.titulo;
                option.dataset.price = game.precio_base;
            }
        });
        if (requestedGameId) {
            gameSelect.value = requestedGameId;
            if (!gameSelect.value) {
                showStatus("No se encontró el juego seleccionado.", true);
            }
        }

        addOptions(
            storeSelect,
            data.stores,
            (store) => store.id_tienda,
            (store) => store.nombre,
            "No hay tiendas disponibles",
        );
        [...storeSelect.options].forEach((option, index) => {
            if (index > 0) {
                const store = data.stores[index - 1];
                option.dataset.address = [store.direccion, store.ciudad].filter(Boolean).join(", ");
            }
        });

        updateReservationSummary();
        if (data.games.length === 0 || data.stores.length === 0) {
            showStatus("Se necesita al menos un juego y una tienda para crear una reserva.", true);
        }
    } catch (error) {
        gameSelect.disabled = true;
        storeSelect.disabled = true;
        confirmButton.disabled = true;
        showStatus(`No se pudieron cargar los datos de reserva. ${error.message}`, true);
    }
}

gameSelect.addEventListener("change", updateReservationSummary);
storeSelect.addEventListener("change", updateReservationSummary);

reservationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!userInput.value || Number(userInput.value) < 1 || !gameSelect.value || !storeSelect.value) {
        showStatus("Ingresa un ID de usuario válido y selecciona el juego y la tienda.", true);
        return;
    }

    const now = new Date();
    const expiration = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    document.querySelector("#fecha-solicitud").value = formatLocalDate(now);
    document.querySelector("#fecha-vencimiento").value = formatLocalDate(expiration);
    document.querySelector("#codigo-apartado").value =
        `RES-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    requestDate.textContent = now.toLocaleString("es-CO");

    confirmButton.disabled = true;
    confirmButton.textContent = "Guardando reserva...";
    showStatus("");

    try {
        const response = await fetch(reservationForm.action, {
            method: "POST",
            body: new FormData(reservationForm),
        });
        const result = (await response.text()).trim();

        if (!response.ok || result !== "Reserva guardada correctamente.") {
            throw new Error(result || `Error HTTP ${response.status}`);
        }

        confirmButton.textContent = "Reserva confirmada";
        showStatus("¡Reserva guardada correctamente! Tienes 48 horas para recoger el juego.");
        await Swal.fire({
            icon: "success",
            title: "Reserva guardada correctamente",
            timer: 1500,
            showConfirmButton: false,
        });
    } catch (error) {
        confirmButton.disabled = false;
        confirmButton.textContent = "Confirmar reserva";
        showStatus(`No se pudo guardar la reserva. ${error.message}`, true);
    }
});

loadReservationOptions();
