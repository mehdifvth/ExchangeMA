const filtrePeriode = document.querySelector("#filtrePeriode");
const filtreDevise = document.querySelector("#filtreDevise");
const JOURS = { jour: 0, semaine: 7, mois: 30, annee: 365 };
const graphiques = {};

/** Fonction 1 — Crée ou remplace un graphique Chart.js dans un élément donné. */
function dessiner(id, config) {
    // Si la condition suivante est vraie
    if (graphiques[id]) graphiques[id].destroy();
    graphiques[id] = new Chart(document.querySelector("#" + id), config);
}

/** Fonction 2 — Retourne les transactions filtrées selon la période et la devise sélectionnées. */
function obtenirTransactions() {
    let liste = lire("transactions");

    // Si la condition suivante est vraie
    if (filtrePeriode.value !== "tous") {
        const limite = new Date();
        limite.setDate(limite.getDate() - JOURS[filtrePeriode.value]);
        const dateLimite = limite.toLocaleDateString("fr-CA");
        liste = liste.filter((transaction) => transaction.date >= dateLimite);
    }

    // Si la condition suivante est vraie
    if (filtreDevise.value !== "tous") {
        liste = liste.filter((transaction) => transaction.source === filtreDevise.value);
    }

    return liste;
}

/** Fonction 3 — Compte les occurrences d'une propriété et sépare les étiquettes des valeurs. */
function compter(liste, champ) {
    const comptes = liste.reduce((resultat, element) => {
        const valeur = element[champ];
        resultat[valeur] = (resultat[valeur] || 0) + 1;
        return resultat;
    }, {});

    return {
        labels: Object.keys(comptes),
        valeurs: Object.values(comptes)
    };
}

/** Fonction 4 — Calcule le volume total des transactions converti dans une devise de référence. */
function calculerVolume(transactions) {
    const devises = lire("devises");

    return transactions.reduce((somme, transaction) => {
        const devise = devises.find((item) => item.code === transaction.source);
        return devise ? somme + transaction.montant / devise.taux : somme;
    }, 0);
}

/** Fonction 5 — Met à jour les indicateurs clés et tous les graphiques du tableau de bord. */
function afficherDashboard() {
    const transactions = obtenirTransactions();

    document.querySelector("#kpiDevises").textContent = lire("devises").length;
    document.querySelector("#kpiClients").textContent = lire("clients").length;
    document.querySelector("#kpiAgences").textContent = lire("agences").length;
    document.querySelector("#kpiEmployes").textContent = lire("employes").length;
    document.querySelector("#kpiTransactions").textContent = transactions.length;
    document.querySelector("#kpiVolume").textContent = calculerVolume(transactions).toFixed(2);

    const donneesPie = compter(transactions, "source");
    dessiner("graphPie", {
        type: "pie",
        data: {
            labels: donneesPie.labels,
            datasets: [{ data: donneesPie.valeurs }]
        }
    });

    const donneesDonut = compter(lire("agences"), "statut");
    dessiner("graphDonut", {
        type: "doughnut",
        data: {
            labels: donneesDonut.labels.map((statut) => {
                // Si la condition suivante est vraie
                if (statut === "Ouverte") return t("statut_ouverte");
                // Si la condition suivante est vraie
                if (statut === "Fermée") return t("statut_fermee");
                return statut;
            }),
            datasets: [{ data: donneesDonut.valeurs }]
        }
    });

    const donneesBar = compter(lire("employes"), "agence");
    dessiner("graphBar", {
        type: "bar",
        data: {
            labels: donneesBar.labels,
            datasets: [{ label: t("graph_nb_employes"), data: donneesBar.valeurs }]
        }
    });

    const donneesLine = compter(transactions, "date");
    const datesTriees = [...donneesLine.labels].sort();
    const valeursTriees = datesTriees.map((date) => {
        const position = donneesLine.labels.indexOf(date);
        return donneesLine.valeurs[position];
    });
    dessiner("graphLine", {
        type: "line",
        data: {
            labels: datesTriees,
            datasets: [{ label: t("graph_transactions_label"), data: valeursTriees }]
        }
    });

    const points = transactions.map((transaction) => ({
        x: transaction.montant,
        y: transaction.resultat
    }));
    dessiner("graphScatter", {
        type: "scatter",
        data: {
            datasets: [{ label: t("graph_montant_resultat_label"), data: points }]
        }
    });
}

/** Fonction 6 — Initialise les données, puis affiche le tableau de bord une première fois. */
async function chargerDashboard() {
    await initialiserDonnees();
    afficherDashboard();
}

document.querySelector("#btnReset").addEventListener("click", async () => {
    // On demande confirmation, puisque l'action efface les données
    if (!confirm(t("confirm_reset"))) return;

    await reinitialiserDonnees();
    afficherDashboard();
});

filtrePeriode.addEventListener("change", afficherDashboard);
filtreDevise.addEventListener("change", afficherDashboard);
document.addEventListener("langueChangee", afficherDashboard);

chargerDashboard();
