const formLogin = document.querySelector("#formLogin");
const inputEmail = document.querySelector("#email");
const inputPassword = document.querySelector("#password");
const erreur = document.querySelector("#erreur");

/** Fonction 1 — Affiche une erreur localisée à partir d'une clé de traduction. */
function afficherErreur(cle) {
    erreur.dataset.i18n = cle;
    erreur.textContent = t(cle);
}

document.addEventListener("langueChangee", () => {
    // Si la condition suivante est vraie
    if (erreur.dataset.i18n) {
        erreur.textContent = t(erreur.dataset.i18n);
    }
});

const utilisateurs = [
    { nom: "Admin", email: "admin@app.com", password: "admin123", role: "admin" },
    { nom: "User", email: "user@app.com", password: "user123", role: "user" }
];

formLogin.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = inputEmail.value.trim();
    const password = inputPassword.value.trim();

    // Si la condition suivante est vraie
    if (email === "" || password === "") {
        afficherErreur("err_champs_obligatoires");
        return;
    }

    // Si la condition suivante est vraie
    if (!email.includes("@")) {
        afficherErreur("err_email_invalide");
        return;
    }

    const user = utilisateurs.find((u) => u.email === email && u.password === password);

    // Si la condition suivante est vraie
    if (user) {
        erreur.textContent = "";
        delete erreur.dataset.i18n;
        const session = { nom: user.nom, email: user.email, role: user.role };
        localStorage.setItem("session", JSON.stringify(session));
        window.location.href = "dashboard.html";
    // Sinon : si la condition precedente est fausse
    } else {
        afficherErreur("err_identifiants_invalides");
    }
});
