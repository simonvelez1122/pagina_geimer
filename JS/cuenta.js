const accountButton = document.querySelector(".account");
const loginButtons = document.querySelectorAll(".btn-login, .btn-register");
const adminOptions = document.querySelectorAll(".admin-option");
const accountPanel = document.createElement("div");
let accountUser = null;

accountPanel.className = "account-panel";
accountPanel.id = "account-panel";
accountPanel.hidden = true;
accountPanel.setAttribute("role", "dialog");
accountPanel.setAttribute("aria-label", "Datos de mi cuenta");

const accountTitle = document.createElement("strong");
const accountName = document.createElement("p");
const accountEmail = document.createElement("p");
const logoutButton = document.createElement("button");
const accountMessage = document.createElement("p");

accountTitle.textContent = "Mi cuenta";
logoutButton.type = "button";
logoutButton.textContent = "Cerrar sesión";
logoutButton.className = "account-logout";
accountMessage.className = "account-message";
accountPanel.append(accountTitle, accountName, accountEmail, logoutButton, accountMessage);
document.body.append(accountPanel);

if (accountButton) {
    accountButton.setAttribute("aria-controls", accountPanel.id);
    accountButton.setAttribute("aria-expanded", "false");

    fetch("../php/sesion.php", { credentials: "same-origin" })
        .then((response) => {
            if (!response.ok) {
                throw new Error("No se pudo consultar la sesión.");
            }
            return response.json();
        })
        .then((result) => {
            if (result.loggedIn) {
                accountUser = result.user;
                loginButtons.forEach((button) => {
                    button.hidden = true;
                });
                accountButton.hidden = false;
                accountButton.textContent = "Mi Cuenta";

                if (accountUser.admin) {
                    adminOptions.forEach((option) => {
                        option.hidden = false;
                    });
                }
            }
        })
        .catch((error) => {
            console.error(error);
        });

    accountButton.addEventListener("click", (event) => {
        if (!accountUser) {
            return;
        }

        event.preventDefault();
        accountName.textContent = "Nombre: " + accountUser.nombre;
        accountEmail.textContent = "Correo: " + accountUser.correo;
        accountPanel.hidden = !accountPanel.hidden;
        accountButton.setAttribute("aria-expanded", String(!accountPanel.hidden));
    });
}

logoutButton.addEventListener("click", () => {
    fetch("../php/sesion.php", {
        method: "POST",
        credentials: "same-origin"
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error("No se pudo cerrar la sesión.");
            }
            return response.json();
        })
        .then((result) => {
            if (!result.success) {
                throw new Error(result.message || "No se pudo cerrar la sesión.");
            }
            window.location.reload();
        })
        .catch((error) => {
            accountMessage.textContent = error.message;
            console.error(error);
        });
});
