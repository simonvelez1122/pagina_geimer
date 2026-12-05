const statusMessage = document.querySelector("#page-status");
const storesTableBody = document.querySelector("#stores-table-body");
const storeCount = document.querySelector("#store-count");
const createStoreForm = document.querySelector("#create-store-form");
const apiUrl = "../php/tiendas.php";
let isAdmin = false;

function showStatus(message, isError = false) {
    if (!statusMessage) return;

    statusMessage.textContent = message;
    statusMessage.hidden = !message;
    statusMessage.classList.toggle("is-error", isError);
}

function addStoreRow(store) {
    const row = document.createElement("tr");
    [
        store.id_tienda,
        store.nombre,
        store.direccion,
        store.ciudad,
        store.datos_contacto || "—"
    ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
    });

    const actions = document.createElement("td");
    if (isAdmin) {
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.type = "button";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => deleteStore(store, deleteButton));
        actions.append(deleteButton);
    }
    row.append(actions);
    storesTableBody.append(row);
}

async function loadStores() {
    try {
        const [response, sessionResponse] = await Promise.all([
            fetch(apiUrl, { headers: { Accept: "application/json" } }),
            fetch("../php/sesion.php", { credentials: "same-origin" }),
        ]);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "No se pudo cargar el inventario de tiendas.");
        }
        if (!sessionResponse.ok) {
            throw new Error("No se pudo comprobar la sesión.");
        }
        const session = await sessionResponse.json();
        isAdmin = session.loggedIn && session.user.admin;

        storesTableBody.replaceChildren();
        if (data.stores.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.className = "table-placeholder";
            cell.colSpan = 6;
            cell.textContent = "Todavía no hay tiendas registradas.";
            row.append(cell);
            storesTableBody.append(row);
        } else {
            data.stores.forEach(addStoreRow);
        }

        const total = data.stores.length;
        storeCount.textContent = `${total} ${total === 1 ? "tienda" : "tiendas"}`;

        const params = new URLSearchParams(window.location.search);
        if (params.get("creada") === "1") {
            showStatus("La tienda se creó correctamente.");
            window.history.replaceState({}, "", window.location.pathname);
        }
    } catch (error) {
        storesTableBody.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.className = "table-placeholder";
        cell.colSpan = 6;
        cell.textContent = error.message;
        row.append(cell);
        storesTableBody.append(row);
        storeCount.textContent = "No disponible";
    }
}

async function deleteStore(store, button) {
    const confirmation = await Swal.fire({
        title: "¿Deseas eliminar esta tienda?",
        text: `"${store.nombre}" dejará de estar disponible para las reservas.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#a83246",
        cancelButtonColor: "#8338ec",
        buttonsStyling: true,
        background: "#111827",
        color: "#f4f7ff",
        focusCancel: true,
    });

    if (!confirmation.isConfirmed) {
        return;
    }

    button.disabled = true;
    const formData = new FormData();
    formData.append("action", "delete");
    formData.append("id_tienda", store.id_tienda);

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            credentials: "same-origin",
            body: formData,
        });
        const responseText = await response.text();
        let result;
        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("El servidor devolvió una respuesta no válida al eliminar la tienda.");
        }
        if (!response.ok || !result.success) {
            throw new Error(result.message || "No se pudo eliminar la tienda.");
        }
        await Swal.fire({
            icon: "success",
            title: "Tienda eliminada",
            text: `"${store.nombre}" se eliminó correctamente.`,
            confirmButtonText: "Aceptar",
            confirmButtonColor: "#8338ec",
            background: "#111827",
            color: "#f4f7ff",
        });
        await loadStores();
    } catch (error) {
        button.disabled = false;
        await Swal.fire({
            icon: "error",
            title: "No se pudo eliminar la tienda",
            text: error.message,
            confirmButtonText: "Entendido",
            confirmButtonColor: "#8338ec",
            background: "#111827",
            color: "#f4f7ff",
        });
    }
}

if (storesTableBody && storeCount) {
    loadStores();
}

if (createStoreForm) {
    createStoreForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        showStatus("");

        const submitButton = createStoreForm.querySelector("#submit-store");
        const formData = new FormData(createStoreForm);
        submitButton.disabled = true;
        submitButton.textContent = "Guardando...";

        try {
            const response = await fetch(apiUrl, {
                method: "POST",
                body: formData
            });
            const message = (await response.text()).trim();
            if (!response.ok) {
                throw new Error(message || "No se pudo guardar la tienda.");
            }
            if (message !== "Tienda guardada correctamente.") {
                throw new Error(message || "No se pudo guardar la tienda.");
            }
            await Swal.fire({
                icon: "success",
                title: "Tienda guardada correctamente",
                timer: 1500,
                showConfirmButton: false,
            });
            window.location.href = "inventario_tiendas.html";
        } catch (error) {
            showStatus(error.message, true);
            submitButton.disabled = false;
            submitButton.textContent = "Guardar tienda";
        }
    });
}