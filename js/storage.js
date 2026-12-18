/** Fonction 1 — Lit une liste localStorage par clé; retourne un tableau vide si elle n'existe pas. */
const lire = (cle) => JSON.parse(localStorage.getItem(cle)) || [];

/** Fonction 2 — Convertit une liste en JSON et la sauvegarde dans localStorage. */
const sauvegarder = (cle, liste) => {
    localStorage.setItem(cle, JSON.stringify(liste));
};

/** Fonction 3 — Charge les données initiales depuis data/data.json au premier lancement. */
async function initialiserDonnees() {
    try {
        const reponse = await fetch("data/data.json");
        const data = await reponse.json();

        // Pour chaque liste du JSON (devises, clients...), on la charge si elle n'existe pas encore
        for (const cle in data) {
            // Si la condition suivante est vraie
            if (!localStorage.getItem(cle)) {
                sauvegarder(cle, data[cle]);
            }
        }
    } catch (erreur) {
        console.error("Impossible de charger data.json", erreur);
    }
}

/** Fonction 4 — Ajoute un élément à une liste et lui attribue un nouvel identifiant unique. */
function ajouter(cle, element) {
    const liste = lire(cle);
    element.id = liste.length ? Math.max(...liste.map((x) => x.id)) + 1 : 1;
    liste.push(element);
    sauvegarder(cle, liste);
}
/** Fonction 5 — Recherche un élément par identifiant et remplace ses données existantes. */
function modifier(cle, id, nouvellesDonnees) {
    const liste = lire(cle).map((x) => (x.id === id ? { ...x, ...nouvellesDonnees } : x));
    sauvegarder(cle, liste);
}
/** Fonction 6 — Supprime d'une liste tous les éléments correspondant à un identifiant. */
function supprimer(cle, id) {
    const liste = lire(cle).filter((x) => x.id !== id);
    sauvegarder(cle, liste);
}

async function reinitialiserDonnees() {
    const listes = ["devises", "clients", "agences", "employes", "transactions"];

    // TODO : supprimer chaque liste du localStorage
    listes.forEach((cle) => localStorage.removeItem(cle));

    // On recharge data.json (initialiserDonnees remplit les clés qui n'existent plus)
    await initialiserDonnees();
}
