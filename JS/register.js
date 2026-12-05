function ValidarRegistro() {
    let nombre = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirm-password").value;

    const showError = (title) => {
        Swal.fire({
            position: "center",
            icon: "error",
            title,
            showConfirmButton: false,
            timer: 1400,
            width: 320,
            customClass: {
                popup: 'swal-small'
            }
        });
    };

    if (!nombre || !email || !password || !confirmPassword) {
        showError("Campos Incompletos");
        return false;
    }

    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(nombre)) {
        showError("El nombre solo debe contener letras");
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError("Correo electrónico no válido");
        return false;
    }

    if (password.length < 6) {
        showError("La contraseña debe tener mínimo 6 caracteres");
        return false;
    }

    if (password !== confirmPassword) {
        showError("Las contraseñas no coinciden");
        return false;
    }

    return true;
}

const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!ValidarRegistro()) return;

        const submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        try {
            const response = await fetch(registerForm.action, {
                method: "POST",
                body: new FormData(registerForm),
            });
            const message = (await response.text()).trim();

            if (!response.ok || message !== "Registro guardado correctamente.") {
                throw new Error(message || "No se pudo guardar el registro.");
            }

            await Swal.fire({
                position: "center",
                icon: "success",
                title: "Registro exitoso",
                showConfirmButton: false,
                timer: 1400,
                width: 320,
                customClass: {
                    popup: 'swal-small'
                }
            });
            registerForm.reset();
        } catch (error) {
            Swal.fire({
                position: "center",
                icon: "error",
                title: error.message,
                showConfirmButton: true,
                width: 320,
                customClass: {
                    popup: 'swal-small'
                }
            });
        } finally {
            submitButton.disabled = false;
        }
    });
}
