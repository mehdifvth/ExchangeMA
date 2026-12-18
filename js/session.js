const session = JSON.parse(localStorage.getItem("session"));

if (!session) {
    window.location.href = "index.html";
} else {
    document.querySelector("#nomUtilisateur").textContent = session.nom;
}

/** Supprime la session courante puis redirige l'utilisateur vers la connexion. */
function deconnecter() {
    localStorage.removeItem("session");
    window.location.href = "index.html";
}

document.querySelector("#btnDeconnexion").addEventListener("click", deconnecter);

const btnMenu = document.querySelector("#btnMenu");
const sidebar = document.querySelector(".sidebar");

/** Ouvre ou ferme le menu lateral sur les petits écrans. */
function basculerMenu() {
    sidebar.classList.toggle("ouvert");
}

btnMenu.addEventListener("click", basculerMenu);

const btnTheme = document.querySelector("#btnTheme");

/** Applique au chargement le thème enregistré dans localStorage. */
function appliquerThemeEnregistre() {
    if (localStorage.getItem("theme") === "sombre") {
        document.body.classList.add("sombre");
    }
}

appliquerThemeEnregistre();

/** Bascule entre les thèmes clair et sombre, puis mémorise le choix. */
function basculerTheme() {
    document.body.classList.toggle("sombre");

    if (document.body.classList.contains("sombre")) {
        localStorage.setItem("theme", "sombre");
    } else {
        localStorage.setItem("theme", "clair");
    }
}

btnTheme.addEventListener("click", basculerTheme);