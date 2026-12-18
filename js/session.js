const session = JSON.parse(localStorage.getItem("session"));

// Si la condition suivante est vraie
if (!session) {
    window.location.href = "index.html";
// Sinon : si la condition precedente est fausse
} else {
    document.querySelector("#nomUtilisateur").textContent = session.nom;
}

/** Fonction 1 — Supprime la session courante puis redirige l'utilisateur vers la connexion. */
function deconnecter() {
    localStorage.removeItem("session");
    window.location.href = "index.html";
}

document.querySelector("#btnDeconnexion").addEventListener("click", deconnecter);

const btnMenu = document.querySelector("#btnMenu");
const sidebar = document.querySelector(".sidebar");

/** Fonction 2 — Ouvre ou ferme le menu lateral sur les petits écrans. */
function basculerMenu() {
    sidebar.classList.toggle("ouvert");
}

btnMenu.addEventListener("click", basculerMenu);

const btnTheme = document.querySelector("#btnTheme");

/** Fonction 3 — Applique au chargement le thème enregistré dans localStorage. */
function appliquerThemeEnregistre() {
    // Si la condition suivante est vraie
    if (localStorage.getItem("theme") === "sombre") {
        document.body.classList.add("sombre");
    }
}

appliquerThemeEnregistre();

/** Fonction 4 — Bascule entre les thèmes clair et sombre, puis mémorise le choix. */
function basculerTheme() {
    document.body.classList.toggle("sombre");

    // Si la condition suivante est vraie
    if (document.body.classList.contains("sombre")) {
        localStorage.setItem("theme", "sombre");
    // Sinon : si la condition precedente est fausse
    } else {
        localStorage.setItem("theme", "clair");
    }
}

btnTheme.addEventListener("click", basculerTheme);
