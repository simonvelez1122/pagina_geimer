function ValidarInformacion() {
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    if (!email || !password) {
        Swal.fire({
            position: "center",
            icon: "error",
            title: "Campos Incompletos",
            showConfirmButton: false,
            timer: 1400,
            width: 320,
            customClass: {
                popup: 'swal-small'
            }
        });
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Swal.fire({
            position: "center",
            title: "Correo electrónico no válido",
            icon: "error",
            showConfirmButton: false,
            timer: 1400,
            width: 320,
            customClass: {
                popup: 'swal-small'
            }
        });
        return false;
    }

    if (password.length < 6) {
        Swal.fire({
            position: "center",
            title: "La contraseña debe tener mínimo 6 caracteres",
            icon: "error",
            showConfirmButton: false,
            timer: 1400,
            width: 320,
            customClass: {
                popup: 'swal-small'
            }
        });
        return false;
    }

    return true;
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!ValidarInformacion()) return;

        const submitButton = loginForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        try {
            const response = await fetch(loginForm.action, {
                method: "POST",
                body: new FormData(loginForm),
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "No se pudo iniciar sesión.");
            }

            await Swal.fire({
                position: "center",
                icon: "success",
                title: result.message,
                showConfirmButton: false,
                timer: 1400,
                width: 320,
                customClass: {
                    popup: 'swal-small'
                }
            });
            window.location.href = result.redirect;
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
