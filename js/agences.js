// ===== Éléments de la page =====
const corpsTableau = document.querySelector("#corpsTableau");
const formagence = document.querySelector("#formagence");
const messageForm = document.querySelector("#messageForm");
const messageAgence = document.querySelector("#messageAgence");
const inputId = document.querySelector("#idModif");

const inputNom = document.querySelector("#nom");
const inputville = document.querySelector("#ville");
const inputstatut = document.querySelector("#statut");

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

const filtreVille = document.querySelector("#filtreVille");
const filtreStatut = document.querySelector("#filtreStatut");


let pageCourante = 1;

let idASupprimer = null; // l'id en attente de confirmation

function remplirFormulaire(agence) {
    inputNom.value = agence.nom;
    inputville.value = agence.ville;
    inputstatut.value = agence.statut;
    inputId.value = String(agence.id);
    btnForm.dataset.i18n = "btn_enregistrer";
    btnForm.textContent = t("btn_enregistrer");
    btnAnnuler.hidden = false;
    messageForm.textContent = "";
    messageAgence.hidden = true;
    formagence.scrollIntoView({ behavior: "smooth" });
}

/** Fonction 1 — Affiche une notification de succès liée à une opération sur les agences. */
function afficherNotificationAgence(cle) {
    messageAgence.dataset.i18n = cle;
    messageAgence.textContent = t(cle);
    messageAgence.classList.remove("chargement", "succes", "erreur");
    messageAgence.classList.add("succes");
    messageAgence.hidden = false;
}

// ===== Démarrage =====
/** Fonction 2 — Initialise les données puis affiche la première liste des agences. */
async function demarrer() {
    await initialiserDonnees();
    afficheragences();

    // Si l'adresse contient l'identifiant d'une agence à modifier
    const idAModifier = new URLSearchParams(window.location.search).get("modifier");
    if (idAModifier) {
        const agence = lire("agences").find((item) => item.id === Number(idAModifier));
        // Si une agence correspond à cet identifiant
        if (agence) remplirFormulaire(agence);
    }
}

const inputRecherche = document.querySelector("#recherche");

let colonneTri = "nom"; // colonne actuellement triée
let sensTri = 1;         // 1 = ascendant, -1 = descendant

/** Fonction 3 — Recherche, filtre et trie les agences selon les contrôles de la page. */
function obtenirListe() {
    let liste = lire("agences");

    const texte = inputRecherche.value.toLowerCase();

    liste = liste.filter((agence) => {
        return agence.nom.toLowerCase().includes(texte) ||
            agence.ville.toLowerCase().includes(texte);
    });

    // Si une ville précise est sélectionnée
    if (filtreVille.value !== "tous") {
        liste = liste.filter((agence) => agence.ville === filtreVille.value);
    }

    // Si un statut précis est sélectionné
    if (filtreStatut.value !== "tous") {
        liste = liste.filter((agence) => agence.statut === filtreStatut.value);
    }

    liste.sort((a, b) => {
        // Si l'élément actuel doit être placé avant l'élément suivant
        if (a[colonneTri] < b[colonneTri]) return -1 * sensTri;
        // Si l'élément actuel doit être placé après l'élément suivant
        if (a[colonneTri] > b[colonneTri]) return 1 * sensTri;
        return 0;
    });

    return liste;
}

// ===== Affichage =====
/** Fonction 4 — Affiche la page courante des agences dans le tableau avec pagination. */
function afficheragences() {
    const liste = obtenirListe();
    const parPage = Number(selectParPage.value);

    // Nombre de pages (au minimum 1)
    const nbPages = Math.max(1, Math.ceil(liste.length / parPage));

    // Si on est sur une page qui n'existe plus, on revient à la dernière
    // Si la page actuelle dépasse le nombre total de pages
    if (pageCourante > nbPages) pageCourante = nbPages;

    // La tranche de la page courante
    const debut = (pageCourante - 1) * parPage;
    const agences = liste.slice(debut, debut + parPage);

    infoPage.textContent = `${t("page")} ${pageCourante} / ${nbPages}`;
    btnPrecedent.disabled = pageCourante === 1;
    btnSuivant.disabled = pageCourante === nbPages;

    // Affichage du tableau
    corpsTableau.innerHTML = "";

    agences.forEach((agence) => {
        const ligne = document.createElement("tr");
        ligne.innerHTML = `
            <td>${agence.nom}</td>
            <td>${agence.ville}</td>
            <td>${t(agence.statut === "Ouverte" ? "statut_ouverte" : "statut_fermee")}</td>
            <td>
                <a class="btn-voir" href="agence-details.html?id=${agence.id}">${t("btn_voir")}</a>
                <button class="btn-modifier" data-id="${agence.id}">${t("btn_modifier")}</button>
                <button class="btn-supprimer" data-id="${agence.id}">${t("btn_supprimer")}</button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

document.addEventListener("langueChangee", afficheragences);

// ===== Validation : renvoie un message d'erreur, ou "" si tout va bien =====
/** Fonction 5 — Vérifie les champs obligatoires du formulaire d'agence. */
function valider() {
    const nom = inputNom.value.trim();
    const ville = inputville.value.trim();

    // Si le nom est vide
    if (nom === "") return t("err_nom");
    // Si la ville est vide
    if (ville === "") return t("err_ville");
    return "";
}

/** Fonction 6 — Remet le formulaire d'agence en mode ajout et efface ses messages. */
function reinitialiserFormulaire() {
    formagence.reset();
    inputId.value = "";
    btnForm.dataset.i18n = "btn_ajouter";
    btnForm.textContent = t("btn_ajouter");
    btnAnnuler.hidden = true;
}

// ===== Validation en temps réel =====
[inputNom, inputville, inputstatut].forEach((champ) => {
    champ.addEventListener("input", () => {
        messageAgence.hidden = true;
        messageForm.textContent = valider();
    });
});

// ===== Envoi du formulaire (ajout OU modification) =====
formagence.addEventListener("submit", (e) => {
    e.preventDefault();

    const erreur = valider();
    // Si la validation trouve une erreur
    if (erreur !== "") {
        messageAgence.hidden = true;
        messageForm.textContent = erreur;
        return;
    }

    const donnees = {
        nom: inputNom.value.trim(),
        ville: inputville.value.trim(),
        statut: inputstatut.value.trim(),
    };

    // Si aucun identifiant n'est enregistré : il s'agit d'un ajout
    if (inputId.value === "") {
        ajouter("agences", donnees);
        afficherNotificationAgence("msg_agence_ajoute");
    // Sinon : si la condition precedente est fausse
    } else {
        // Sinon : il s'agit d'une modification
        modifier("agences", Number(inputId.value), donnees);
        afficherNotificationAgence("msg_agence_mise_a_jour");
    }

    messageForm.textContent = "";
    reinitialiserFormulaire();
    afficheragences();
});

btnAnnuler.addEventListener("click", () => {
    reinitialiserFormulaire();
    messageForm.textContent = "";
    messageAgence.hidden = true;
});

// ===== Clics dans le tableau (délégation d'événements) =====
corpsTableau.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.id);

    // Si le bouton Modifier a été cliqué
    if (e.target.classList.contains("btn-modifier")) {
        const agence = lire("agences").find((item) => item.id === id);
        // Si aucune agence ne correspond à cet identifiant
        if (!agence) return;
        remplirFormulaire(agence);
    }

    // Si le bouton Supprimer a été cliqué
    if (e.target.classList.contains("btn-supprimer")) {
        const agence = lire("agences").find((item) => item.id === id);
        // Si aucune agence ne correspond à cet identifiant
        if (!agence) return;

        idASupprimer = id;
        modalTexte.textContent = `${t("confirm_suppr")} ${agence.nom} ?`;
        modal.hidden = false;
    }
});

// ===== Boutons de la modal =====
btnConfirmer.addEventListener("click", () => {
    // Si une agence est en attente de suppression
    if (idASupprimer !== null) {
        supprimer("agences", idASupprimer);
    }
    modal.hidden = true;
    idASupprimer = null;
    afficherNotificationAgence("msg_agence_supprime");
    afficheragences();
});

btnNon.addEventListener("click", () => {
    modal.hidden = true;
});

// ===== Recherche en temps réel =====
inputRecherche.addEventListener("input", () => {
    pageCourante = 1;
    afficheragences();
});

filtreVille.addEventListener("change", () => {
    pageCourante = 1;
    afficheragences();
});

filtreStatut.addEventListener("change", () => {
    pageCourante = 1;
    afficheragences();
});

// ===== Tri au clic sur les en-têtes =====
document.querySelectorAll("th[data-colonne]").forEach((th) => {
    th.addEventListener("click", () => {
        // TODO 3 : changer la colonne ou inverser le sens
        // Si la colonne cliquée est déjà utilisée pour le tri
        if (th.dataset.colonne === colonneTri) {
            sensTri = -sensTri;
        // Sinon : si la condition precedente est fausse
        } else {
            // Sinon : on sélectionne une nouvelle colonne pour le tri
            colonneTri = th.dataset.colonne;
            sensTri = 1;
        }

        afficheragences();
    });
});


btnPrecedent.addEventListener("click", () => {
    pageCourante--;
    afficheragences();
});

btnSuivant.addEventListener("click", () => {
    pageCourante++;
    afficheragences();
});

selectParPage.addEventListener("change", () => {
    pageCourante = 1;
    afficheragences();
});

const btnExport = document.querySelector("#btnExport");

/** Fonction 7 — Exporte la liste filtrée des agences dans un fichier CSV. */
function exporterCSV() {
    const liste = obtenirListe(); // toute la liste filtrée et triée, pas seulement la page affichée

    // L'en-tête du fichier
    const lignes = [`${t("col_nom")},${t("col_ville")},${t("col_statut")}`];

    // TODO : une ligne par agence
    liste.forEach((d) => lignes.push(`${d.nom},"${d.ville}",${d.statut}`));

    // On colle toutes les lignes avec un saut de ligne entre chacune
    const contenu = lignes.join("\n");

    // On crée le fichier en mémoire et on le télécharge
    const blob = new Blob(["\uFEFF" + contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "agences.csv";
    lien.click();

    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", exporterCSV);



demarrer();
