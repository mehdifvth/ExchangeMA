// Lire une liste (ex : "devises"), ou un tableau vide si elle n'existe pas
const lire = (cle) => JSON.parse(localStorage.getItem(cle)) || [];

// Sauvegarder une liste
const sauvegarder = (cle, liste) => {
    localStorage.setItem(cle, JSON.stringify(liste));
};

// Au premier lancement : charger data.json dans le localStorage
async function initialiserDonnees() {
    try {
        const reponse = await fetch("data/data.json");
        const data = await reponse.json();

        // Pour chaque liste du JSON (devises, clients...), on la charge si elle n'existe pas encore
        for (const cle in data) {
            if (!localStorage.getItem(cle)) {
                sauvegarder(cle, data[cle]);
            }
        }
    } catch (erreur) {
        console.error("Impossible de charger data.json", erreur);
    }
}

// Ajouter un élément avec un nouvel id
function ajouter(cle, element) {
    const liste = lire(cle);
    element.id = liste.length ? Math.max(...liste.map((x) => x.id)) + 1 : 1;
    liste.push(element);
    sauvegarder(cle, liste);
}
function modifier(cle, id, nouvellesDonnees) {
    const liste = lire(cle).map((x) => (x.id === id ? { ...x, ...nouvellesDonnees } : x));
    sauvegarder(cle, liste);
}
function supprimer(cle, id) {
    const liste = lire(cle).filter((x) => x.id !== id);
    sauvegarder(cle, liste);
}
