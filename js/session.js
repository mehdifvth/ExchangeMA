const session = JSON.parse(localStorage.getItem("session"));

if (!session) {
    window.location.href = "index.html";
} else {
    document.querySelector("#nomUtilisateur").textContent = session.nom;
}

document.querySelector("#btnDeconnexion").addEventListener("click", () => {
    localStorage.removeItem("session");
    window.location.href = "index.html";
});
const btnMenu = document.querySelector("#btnMenu");
const sidebar = document.querySelector(".sidebar");

btnMenu.addEventListener("click", () => {
    sidebar.classList.toggle("ouvert");
}); 

const btnTheme = document.querySelector("#btnTheme");

// Au chargement : on applique le thème sauvegardé
if (localStorage.getItem("theme") === "sombre") {
    document.body.classList.add("sombre");
}

btnTheme.addEventListener("click", () => {
    // TODO 1 : basculer le thème
    document.body.classList.toggle("sombre");

    // TODO 2 : sauvegarder le choix
    if (document.body.classList.contains("sombre")) {
        localStorage.setItem("theme", "sombre");
    } else {
        localStorage.setItem("theme", "clair");
    }
});