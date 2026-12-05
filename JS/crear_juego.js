const statusMessage = document.querySelector("#form-status");
const coverInput = document.querySelector("#cover-file");
const coverPreview = document.querySelector("#cover-preview");
const coverPlaceholder = document.querySelector(".cover-placeholder");
const gameForm = document.querySelector("#game-form");
const maxFileSize = 10 * 1024 * 1024;
let coverUrl = "";

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.hidden = !message;
    statusMessage.classList.toggle("is-error", isError);
}

function getFileError(file) {
    if (!file.type.startsWith("image/")) {
        return "Selecciona un archivo de imagen.";
    }

    if (file.size > maxFileSize) {
        return "La portada debe pesar menos de 10 MB.";
    }

    return "";
}

function getImageData(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const image = new Image();
            image.onload = () => {
                const scale = Math.min(1, 900 / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.8));
            };
            image.onerror = () => reject(new Error("No se pudo procesar la portada."));
            image.src = reader.result;
        };
        reader.onerror = () => reject(new Error("No se pudo leer la portada."));
        reader.readAsDataURL(file);
    });
}

gameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!gameForm.reportValidity()) return;

    const submitButton = document.querySelector(".publish-button");
    submitButton.disabled = true;
    showStatus("");

    try {
        const title = gameForm.querySelector('[name="title"]').value.trim();
        const coverFile = coverInput.files[0];
        const cover = coverFile ? await getImageData(coverFile) : "";

        const response = await fetch(gameForm.action, {
            method: "POST",
            body: new FormData(gameForm),
        });
        const result = await response.text();

        if (!response.ok || !result.includes("Juego guardado correctamente.")) {
            throw new Error(result.replace(/<[^>]*>/g, " ").trim() || "No se pudo guardar el juego.");
        }

        let detailsSaved = true;
        try {
            window.GameCatalog.saveDetails(title, {
                description: gameForm.querySelector('[name="description"]').value.trim(),
                category: gameForm.querySelector('[name="category"]').value.trim(),
                requirements: gameForm.querySelector('[name="requirements"]').value.trim(),
                cover,
                featured: gameForm.querySelector('[name="featured"]').checked,
            });
        } catch {
            detailsSaved = false;
        }

        await Swal.fire({
            icon: detailsSaved ? "success" : "warning",
            title: detailsSaved ? "Juego guardado correctamente" : "Juego guardado, pero faltan detalles",
            text: detailsSaved ? "" : "El juego aparece en el catálogo, pero no se pudieron guardar sus requisitos o portada en este navegador.",
            timer: detailsSaved ? 1500 : undefined,
            showConfirmButton: !detailsSaved,
        });
        window.location.href = "catalogo.html";
    } catch (error) {
        showStatus(error.message, true);
        await Swal.fire({
            icon: "error",
            title: "No se pudo guardar el juego",
            text: error.message,
        });
        submitButton.disabled = false;
    }
});

coverInput.addEventListener("change", () => {
    const [file] = coverInput.files;
    if (!file) return;

    const error = getFileError(file);
    if (error) {
        coverInput.value = "";
        showStatus(error, true);
        return;
    }

    if (coverUrl) URL.revokeObjectURL(coverUrl);
    coverUrl = URL.createObjectURL(file);
    coverPreview.src = coverUrl;
    coverPreview.hidden = false;
    coverPlaceholder.querySelector("strong").textContent = "Cambiar portada";
    showStatus("");
});
