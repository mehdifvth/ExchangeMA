// ===== Éléments de la page =====
const corpsTableau = document.querySelector("#corpsTableau");
const formtransaction = document.querySelector("#formtransaction");
const messageForm = document.querySelector("#messageForm");
const messageTransaction = document.querySelector("#messageTransaction");
const inputId = document.querySelector("#idModif");

const inputClient = document.querySelector("#client");
const selectSource = document.querySelector("#source");
const selectCible = document.querySelector("#cible");
const inputMontant = document.querySelector("#montant");
const inputDate = document.querySelector("#date");

const btnForm = document.querySelector("#btnForm");
const btnAnnuler = document.querySelector("#btnAnnuler");
const modal = document.querySelector("#modal");
const modalTexte = document.querySelector("#modalTexte");
const btnConfirmer = document.querySelector("#btnConfirmer");
const btnNon = document.querySelector("#btnNon");

const selectParPage = document.querySelector("#parPage");
const btnPrecedent = document.querySelector("#btnPrecedent");
const btnSuivant = document.querySelector("#btnSuivant");
const infoPage = document.querySelector("#infoPage");

const filtreSource = document.querySelector("#filtreSource");
const filtreCible = document.querySelector("#filtreCible");


let pageCourante = 1;

let idASupprimer = null; // l'id en attente de confirmation

function remplirFormulaire(transaction) {
    inputClient.value = transaction.client;
    selectSource.value = transaction.source;
    selectCible.value = transaction.cible;
    inputMontant.value = String(transaction.montant);
    inputDate.value = transaction.date;
    inputId.value = String(transaction.id);
    btnForm.dataset.i18n = "btn_enregistrer";
    btnForm.textContent = t("btn_enregistrer");
    btnAnnuler.hidden = false;
    messageForm.textContent = "";
    messageTransaction.hidden = true;
    formtransaction.scrollIntoView({ behavior: "smooth" });
}

/** Fonction 1 — Affiche une notification localisée après une opération sur une transaction. */
function afficherNotificationTransaction(cle, etat) {
    messageTransaction.dataset.i18n = cle;
    messageTransaction.textContent = t(cle);
    messageTransaction.classList.remove("chargement", "succes", "erreur");
    messageTransaction.classList.add(etat);
    messageTransaction.hidden = false;
}

/** Fonction 2 — Remplit la liste des clients disponibles dans le formulaire. */
function remplirClients() {
    const clients = lire("clients");

    clients.forEach((c) => {
        const option = document.createElement("option");
        option.value = c.nom;
        option.textContent = c.nom;
        inputClient.appendChild(option);
    });
}

/** Fonction 3 — Remplit les sélecteurs de devises source, cible et filtre. */
function remplirDevises() {
    const devises = lire("devises");
    const selecteursDevise = [selectSource, selectCible, filtreSource, filtreCible];

    selecteursDevise.forEach((selecteur) => {
        const premiereOption = selecteur.options[0];
        const valeurSelectionnee = selecteur.value;
        selecteur.replaceChildren(premiereOption);

        devises.forEach((devise) => {
            const option = document.createElement("option");
            option.value = devise.code;
            option.textContent = `${devise.code} - ${devise.nom}`;
            selecteur.appendChild(option);
        });

        // Si la condition suivante est vraie
        if (devises.some((devise) => devise.code === valeurSelectionnee)) {
            selecteur.value = valeurSelectionnee;
        }
    });
}

// ===== Démarrage =====
/** Fonction 4 — Initialise les données, remplit les sélecteurs puis affiche les transactions. */
async function demarrer() {
    await initialiserDonnees();
    remplirClients();
    remplirDevises();
    affichertransactions();

    // Si l'adresse contient l'identifiant d'une transaction à modifier
    const idAModifier = new URLSearchParams(window.location.search).get("modifier");
    if (idAModifier) {
        const transaction = lire("transactions").find((item) => item.id === Number(idAModifier));
        // Si une transaction correspond à cet identifiant
        if (transaction) remplirFormulaire(transaction);
    }
}

const inputRecherche = document.querySelector("#recherche");

let colonneTri = "client"; // colonne actuellement triée
let sensTri = 1;         // 1 = ascendant, -1 = descendant

/** Fonction 5 — Recherche, filtre et trie les transactions selon les contrôles de la page. */
function obtenirListe() {
    let liste = lire("transactions");

    const texte = inputRecherche.value.toLowerCase();

    liste = liste.filter((transaction) => {
        return transaction.client.toLowerCase().includes(texte) ||
            transaction.source.toLowerCase().includes(texte);
    });

    // Si la condition suivante est vraie
    if (filtreSource.value !== "tous") {
        liste = liste.filter((transaction) => transaction.source === filtreSource.value);
    }

    // Si la condition suivante est vraie
    if (filtreCible.value !== "tous") {
        liste = liste.filter((transaction) => transaction.cible === filtreCible.value);
    }

    liste.sort((a, b) => {
        // Si la condition suivante est vraie
        if (a[colonneTri] < b[colonneTri]) return -1 * sensTri;
        // Si la condition suivante est vraie
        if (a[colonneTri] > b[colonneTri]) return 1 * sensTri;
        return 0;
    });

    return liste;
}

// ===== Affichage =====
/** Fonction 6 — Affiche la page courante des transactions dans le tableau avec pagination. */
function affichertransactions() {
    const liste = obtenirListe();
    const parPage = Number(selectParPage.value);

   // Nombre de pages (au minimum 1)
    const nbPages = Math.max(1, Math.ceil(liste.length / parPage));

    // Si on est sur une page qui n'existe plus, on revient à la dernière
    if (pageCourante > nbPages) pageCourante = nbPages;

    // La tranche de la page courante
    const debut = (pageCourante - 1) * parPage;
    const transactions = liste.slice(debut, debut + parPage);

    infoPage.textContent = `${t("page")} ${pageCourante} / ${nbPages}`;
    btnPrecedent.disabled = pageCourante === 1;
    btnSuivant.disabled = pageCourante === nbPages;

    // Affichage du tableau
    corpsTableau.innerHTML = "";

    transactions.forEach((transaction) => {
        const ligne = document.createElement("tr");
        ligne.innerHTML = `
            <td>${transaction.client}</td>
            <td>${transaction.source}</td>
            <td>${transaction.cible}</td>
            <td>${transaction.montant}</td>
            <td>${transaction.resultat}</td>
            <td>${transaction.date}</td>
            <td>
                <a class="btn-voir" href="transaction-details.html?id=${transaction.id}">${t("btn_voir")}</a>
                <button class="btn-modifier" data-id="${transaction.id}">${t("btn_modifier")}</button>
                <button class="btn-supprimer" data-id="${transaction.id}">${t("btn_supprimer")}</button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

document.addEventListener("langueChangee", affichertransactions);

// ===== Validation : renvoie un message d'erreur, ou "" si tout va bien =====
/** Fonction 7 — Vérifie les données obligatoires du formulaire de transaction. */
function valider() {
    const client = inputClient.value.trim();
    const date = inputDate.value.trim();
    const montant = inputMontant.value.trim();
    const source = selectSource.value.trim();
    const cible = selectCible.value.trim();

    // Si la condition suivante est vraie
    if (client === "") return t("err_client");
    // Si la condition suivante est vraie
    if (date === "") return t("err_date");
    // Si la condition suivante est vraie
    if (!(Number(montant) > 0)) return t("err_montant");
    // Si la condition suivante est vraie
    if (source === "" || cible === "") return t("err_devises_requises");
    // Si la condition suivante est vraie
    if (source === cible) return t("err_devises_identiques");
    return "";
}

/** Fonction 8 — Remet le formulaire transaction en mode ajout et efface ses messages. */
function reinitialiserFormulaire() {
    formtransaction.reset();
    inputId.value = "";
    btnForm.dataset.i18n = "btn_ajouter";
    btnForm.textContent = t("btn_ajouter");
    btnAnnuler.hidden = true;
}

// ===== Validation en temps réel =====
[inputClient, selectSource, selectCible, inputMontant, inputDate].forEach((champ) => {
    champ.addEventListener("input", () => {
        messageTransaction.hidden = true;
        messageForm.textContent = valider();
    });
});
/** Fonction 9 — Calcule le montant converti à partir des taux des devises source et cible. */
function calculerResultat(montant, source, cible) {
    const devises = lire("devises");

    // On cherche la devise qui a ce code
    const dSource = devises.find((d) => d.code === source);
    const dCible = devises.find((d) => d.code === cible);

    // Si une devise n'existe pas dans la liste, on ne peut pas calculer
    if (!dSource || !dCible) return 0;

    // Tous les taux sont par rapport au MAD : on repasse par le MAD
    return (montant / dSource.taux) * dCible.taux;
}

// ===== Envoi du formulaire (ajout OU modification) =====
formtransaction.addEventListener("submit", (e) => {
    e.preventDefault();

    const erreur = valider();
    // Si la condition suivante est vraie
    if (erreur !== "") {
        messageTransaction.hidden = true;
        messageForm.textContent = erreur;
        return;
    }

    const montant = Number(inputMontant.value);
    const donnees = {
    client: inputClient.value.trim(),
    source: selectSource.value,
    cible: selectCible.value,
    montant: Number(inputMontant.value),
    resultat: Number(calculerResultat(montant, selectSource.value, selectCible.value).toFixed(2)),
    date: inputDate.value,
};

    // Si la condition suivante est vraie
    if (inputId.value === "") {
        ajouter("transactions", donnees);
        afficherNotificationTransaction("msg_transaction_ajoute", "succes");
    // Sinon : si la condition precedente est fausse
    } else {
        modifier("transactions", Number(inputId.value), donnees);
        afficherNotificationTransaction("msg_transaction_mise_a_jour", "succes");
    }

    messageForm.textContent = "";
    reinitialiserFormulaire();
    affichertransactions();
});

btnAnnuler.addEventListener("click", () => {
    reinitialiserFormulaire();
    messageForm.textContent = "";
    messageTransaction.hidden = true;
});

// ===== Clics dans le tableau (délégation d'événements) =====
corpsTableau.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.id);

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-modifier")) {
        const transaction = lire("transactions").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!transaction) return;
        remplirFormulaire(transaction);
    }

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-supprimer")) {
        const transaction = lire("transactions").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!transaction) return;

        idASupprimer = id;
        modalTexte.textContent = `${t("confirm_suppr")} ${transaction.client} ?`;
        modal.hidden = false;
    }
});

// ===== Boutons de la modal =====
btnConfirmer.addEventListener("click", () => {
    // Si la condition suivante est vraie
    if (idASupprimer !== null) {
        supprimer("transactions", idASupprimer);
    }
    modal.hidden = true;
    idASupprimer = null;
    afficherNotificationTransaction("msg_transaction_supprime", "succes");
    affichertransactions();
});

btnNon.addEventListener("click", () => {
    modal.hidden = true;
});

// ===== Recherche en temps réel =====
inputRecherche.addEventListener("input", () => {
    pageCourante = 1;
    affichertransactions();
});

filtreSource.addEventListener("change", () => {
    pageCourante = 1;
    affichertransactions();
});

filtreCible.addEventListener("change", () => {
    pageCourante = 1;
    affichertransactions();
});

// ===== Tri au clic sur les en-têtes =====
document.querySelectorAll("th[data-colonne]").forEach((th) => {
    th.addEventListener("click", () => {
        // TODO 3 : changer la colonne ou inverser le sens
        // Si la condition suivante est vraie
        if (th.dataset.colonne === colonneTri) {
            sensTri = -sensTri;
        // Sinon : si la condition precedente est fausse
        } else {
            colonneTri = th.dataset.colonne;
            sensTri = 1;
        }

        affichertransactions();
    });
});


btnPrecedent.addEventListener("click", () => {
    pageCourante--;
    affichertransactions();
});

btnSuivant.addEventListener("click", () => {
    pageCourante++;
    affichertransactions();
});

selectParPage.addEventListener("change", () => {
    pageCourante = 1;
    affichertransactions();
});

const btnExport = document.querySelector("#btnExport");

/** Fonction 10 — Exporte la liste filtrée des transactions dans un fichier CSV. */
function exporterCSV() {
    const liste = obtenirListe(); // toute la liste filtrée et triée, pas seulement la page affichée

    // L'en-tête du fichier
    const lignes = [
        [
            t("col_client"),
            t("col_source"),
            t("col_cible"),
            t("col_montant"),
            t("col_resultat"),
            t("col_date"),
        ].join(","),
    ];

    // TODO : une ligne par transaction
    liste.forEach((t) =>
    lignes.push(`"${t.client}",${t.source},${t.cible},${t.montant},${t.resultat},${t.date}`)
);

    // On colle toutes les lignes avec un saut de ligne entre chacune
    const contenu = lignes.join("\n");

    // On crée le fichier en mémoire et on le télécharge
    const blob = new Blob(["\uFEFF" + contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "transactions.csv";
    lien.click();

    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", exporterCSV);



demarrer();
