// ===== Éléments de la page =====
const corpsTableau = document.querySelector("#corpsTableau");
const formclient = document.querySelector("#formclient");
const messageForm = document.querySelector("#messageForm");
const messageClient = document.querySelector("#messageClient");
const inputId = document.querySelector("#idModif");

const inputNom = document.querySelector("#nom");
const inputTele = document.querySelector("#tele");
const inputVille = document.querySelector("#ville");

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

const filtreOperateur = document.querySelector("#filtreOperateur");


let pageCourante = 1;

let idASupprimer = null; // l'id en attente de confirmation

function remplirFormulaire(client) {
    inputNom.value = client.nom;
    inputTele.value = client.tele;
    inputVille.value = client.ville;
    inputId.value = String(client.id);
    btnForm.dataset.i18n = "btn_enregistrer";
    btnForm.textContent = t("btn_enregistrer");
    btnAnnuler.hidden = false;
    messageForm.textContent = "";
    messageClient.hidden = true;
    formclient.scrollIntoView({ behavior: "smooth" });
}

/** Fonction 1 — Affiche une notification de succès liée à une opération sur les clients. */
function afficherNotificationClient(cle) {
    messageClient.dataset.i18n = cle;
    messageClient.textContent = t(cle);
    messageClient.classList.remove("chargement", "succes", "erreur");
    messageClient.classList.add("succes");
    messageClient.hidden = false;
}

// ===== Démarrage =====
/** Fonction 2 — Initialise les données puis affiche la première liste des clients. */
async function demarrer() {
    await initialiserDonnees();
    afficherclients();

    // Si l'adresse contient l'identifiant d'un client à modifier
    const idAModifier = new URLSearchParams(window.location.search).get("modifier");
    if (idAModifier) {
        const client = lire("clients").find((item) => item.id === Number(idAModifier));
        // Si un client correspond à cet identifiant
        if (client) remplirFormulaire(client);
    }
}

const inputRecherche = document.querySelector("#recherche");
const filtreVille = document.querySelector("#filtreVille");

let colonneTri = "nom"; // colonne actuellement triée
let sensTri = 1;         // 1 = ascendant, -1 = descendant

/** Fonction 3 — Recherche, filtre et trie les clients selon les contrôles de la page. */
function obtenirListe() {
    let liste = lire("clients");

    const texte = inputRecherche.value.toLowerCase();

    liste = liste.filter((client) => {
        return client.nom.toLowerCase().includes(texte) ||
            client.ville.toLowerCase().includes(texte);
    });


    const principales = ["CASABLANCA", "RABAT", "MARRAKECH"];

    // Si la condition suivante est vraie
    if (filtreVille.value === "principales") {
        liste = liste.filter((client) => principales.includes(client.ville.toUpperCase()));
    // Sinon : si la condition precedente est fausse
    // Si la condition du else-if suivante est vraie
    } else if (filtreVille.value === "autres") {
        liste = liste.filter((client) => !principales.includes(client.ville.toUpperCase()));
    }

    // TODO : filtre par opérateur (début du numéro)
    // Si la condition suivante est vraie
    if (filtreOperateur.value !== "tous") {
        liste = liste.filter((client) => client.tele.startsWith(filtreOperateur.value));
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
/** Fonction 4 — Affiche la page courante des clients dans le tableau avec pagination. */
function afficherclients() {
    const liste = obtenirListe();
    const parPage = Number(selectParPage.value);

    // Nombre de pages (au minimum 1)
    const nbPages = Math.max(1, Math.ceil(liste.length / parPage));

    // Si on est sur une page qui n'existe plus, on revient à la dernière
    if (pageCourante > nbPages) pageCourante = nbPages;

    // La tranche de la page courante
    const debut = (pageCourante - 1) * parPage;
    const clients = liste.slice(debut, debut + parPage);

    infoPage.textContent = `${t("page")} ${pageCourante} / ${nbPages}`;
    btnPrecedent.disabled = pageCourante === 1;
    btnSuivant.disabled = pageCourante === nbPages;

    // Affichage du tableau
    corpsTableau.innerHTML = "";

    clients.forEach((client) => {
        const ligne = document.createElement("tr");
        ligne.innerHTML = `
            <td>${client.nom}</td>
            <td>${client.tele}</td>
            <td>${client.ville}</td>
            <td>
                <a class="btn-voir" href="client-details.html?id=${client.id}">${t("btn_voir")}</a>
                <button class="btn-modifier" data-id="${client.id}">${t("btn_modifier")}</button>
                <button class="btn-supprimer" data-id="${client.id}">${t("btn_supprimer")}</button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

document.addEventListener("langueChangee", afficherclients);

// ===== Validation : renvoie un message d'erreur, ou "" si tout va bien =====
/** Fonction 5 — Vérifie le téléphone, le nom et la ville du formulaire client. */
function valider() {
    const nom = inputNom.value.trim();
    const tele = inputTele.value.trim();
    const ville = inputVille.value.trim();

    // Si la condition suivante est vraie
    if (!/^\d{10}$/.test(tele)) return t("err_telephone");
    // Si la condition suivante est vraie
    if (nom === "") return t("err_nom");
    // Si la condition suivante est vraie
    if (ville === "") return t("err_ville");
    return "";
}

/** Fonction 6 — Remet le formulaire client en mode ajout et efface ses messages. */
function reinitialiserFormulaire() {
    formclient.reset();
    inputId.value = "";
    btnForm.dataset.i18n = "btn_ajouter";
    btnForm.textContent = t("btn_ajouter");
    btnAnnuler.hidden = true;
}

// ===== Validation en temps réel =====
[inputNom, inputTele, inputVille].forEach((champ) => {
    champ.addEventListener("input", () => {
        messageClient.hidden = true;
        messageForm.textContent = valider();
    });
});

// ===== Envoi du formulaire (ajout OU modification) =====
formclient.addEventListener("submit", (e) => {
    e.preventDefault();

    const erreur = valider();
    // Si la condition suivante est vraie
    if (erreur !== "") {
        messageClient.hidden = true;
        messageForm.textContent = erreur;
        return;
    }

    const donnees = {
        nom: inputNom.value.trim(),
        tele: inputTele.value.trim(),
        ville: inputVille.value.trim(),
    };

    // Si la condition suivante est vraie
    if (inputId.value === "") {
        ajouter("clients", donnees);
        afficherNotificationClient("msg_client_ajoute");
    // Sinon : si la condition precedente est fausse
    } else {
        modifier("clients", Number(inputId.value), donnees);
        afficherNotificationClient("msg_client_mis_a_jour");
    }

    messageForm.textContent = "";
    reinitialiserFormulaire();
    afficherclients();
});

btnAnnuler.addEventListener("click", () => {
    reinitialiserFormulaire();
    messageForm.textContent = "";
    messageClient.hidden = true;
});

// ===== Clics dans le tableau (délégation d'événements) =====
corpsTableau.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.id);

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-modifier")) {
        const client = lire("clients").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!client) return;
        remplirFormulaire(client);
    }

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-supprimer")) {
        const client = lire("clients").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!client) return;

        idASupprimer = id;
        modalTexte.textContent = `${t("confirm_suppr")} ${client.nom} ?`;
        modal.hidden = false;
    }
});

// ===== Boutons de la modal =====
btnConfirmer.addEventListener("click", () => {
    // Si la condition suivante est vraie
    if (idASupprimer !== null) {
        supprimer("clients", idASupprimer);
    }
    modal.hidden = true;
    idASupprimer = null;
    afficherNotificationClient("msg_client_supprime");
    afficherclients();
});

btnNon.addEventListener("click", () => {
    modal.hidden = true;
});

// ===== Recherche en temps réel =====
inputRecherche.addEventListener("input", () => {
    pageCourante = 1;
    afficherclients();
});

filtreVille.addEventListener("change", () => {
    pageCourante = 1;
    afficherclients();
});
filtreOperateur.addEventListener("change", () => {
    pageCourante = 1;
    afficherclients();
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

        afficherclients();
    });
});


btnPrecedent.addEventListener("click", () => {
    pageCourante--;
    afficherclients();
});

btnSuivant.addEventListener("click", () => {
    pageCourante++;
    afficherclients();
});

selectParPage.addEventListener("change", () => {
    pageCourante = 1;
    afficherclients();
});

const btnExport = document.querySelector("#btnExport");

/** Fonction 7 — Exporte la liste filtrée des clients dans un fichier CSV. */
function exporterCSV() {
    const liste = obtenirListe(); // toute la liste filtrée et triée, pas seulement la page affichée

    // L'en-tête du fichier
    const lignes = [`${t("col_nom")},${t("col_tele")},${t("col_ville")}`];

    // TODO : une ligne par client
    liste.forEach((d) => lignes.push(`${d.nom},"${d.tele}",${d.ville}`));

    // On colle toutes les lignes avec un saut de ligne entre chacune
    const contenu = lignes.join("\n");

    // On crée le fichier en mémoire et on le télécharge
    const blob = new Blob(["\uFEFF" + contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "clients.csv";
    lien.click();

    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", exporterCSV);



demarrer();
