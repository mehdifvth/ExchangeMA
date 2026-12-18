// ===== Éléments de la page =====
const corpsTableau = document.querySelector("#corpsTableau");
const formemploye = document.querySelector("#formagence");
const messageForm = document.querySelector("#messageForm");
const messageEmploye = document.querySelector("#messageEmploye");
const inputId = document.querySelector("#idModif");

const inputNom = document.querySelector("#nom");
const inputposte = document.querySelector("#poste");
const inputagence = document.querySelector("#agence");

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

const filtreposte = document.querySelector("#filtreposte");
const filtreAgence = document.querySelector("#filtreAgence");


let pageCourante = 1;

let idASupprimer = null; // l'id en attente de confirmation

function remplirFormulaire(employe) {
    inputNom.value = employe.nom;
    inputposte.value = employe.poste;
    inputagence.value = employe.agence;
    inputId.value = String(employe.id);
    btnForm.dataset.i18n = "btn_enregistrer";
    btnForm.textContent = t("btn_enregistrer");
    btnAnnuler.hidden = false;
    messageForm.textContent = "";
    messageEmploye.hidden = true;
    formemploye.scrollIntoView({ behavior: "smooth" });
}

/** Fonction 1 — Affiche une notification de succès liée à une opération sur les employés. */
function afficherNotificationEmploye(cle) {
    messageEmploye.dataset.i18n = cle;
    messageEmploye.textContent = t(cle);
    messageEmploye.classList.remove("chargement", "succes", "erreur");
    messageEmploye.classList.add("succes");
    messageEmploye.hidden = false;
}

// ===== Démarrage =====
/** Fonction 2 — Initialise les données, remplit les agences puis affiche les employés. */
async function demarrer() {
    await initialiserDonnees();
    remplirAgences();
    afficheremployes();

    // Si l'adresse contient l'identifiant d'un employé à modifier
    const idAModifier = new URLSearchParams(window.location.search).get("modifier");
    if (idAModifier) {
        const employe = lire("employes").find((item) => item.id === Number(idAModifier));
        // Si un employé correspond à cet identifiant
        if (employe) remplirFormulaire(employe);
    }
}

const inputRecherche = document.querySelector("#recherche");

let colonneTri = "nom"; // colonne actuellement triée
let sensTri = 1;         // 1 = ascendant, -1 = descendant

/** Fonction 3 — Recherche, filtre et trie les employés selon les contrôles de la page. */
function obtenirListe() {
    let liste = lire("employes");

    const texte = inputRecherche.value.toLowerCase();

    liste = liste.filter((employe) => {
        return employe.nom.toLowerCase().includes(texte) ||
            employe.poste.toLowerCase().includes(texte);
    });

    // Si la condition suivante est vraie
    if (filtreposte.value !== "tous") {
        liste = liste.filter((employe) => employe.poste === filtreposte.value);
    }

    // Si la condition suivante est vraie
    if (filtreAgence.value !== "tous") {
        liste = liste.filter((employe) => employe.agence === filtreAgence.value);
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
/** Fonction 4 — Affiche la page courante des employés dans le tableau avec pagination. */
function afficheremployes() {
    const liste = obtenirListe();
    const parPage = Number(selectParPage.value);

    // Nombre de pages (au minimum 1)
    const nbPages = Math.max(1, Math.ceil(liste.length / parPage));

    // Si on est sur une page qui n'existe plus, on revient à la dernière
    if (pageCourante > nbPages) pageCourante = nbPages;

    // La tranche de la page courante
    const debut = (pageCourante - 1) * parPage;
    const employes = liste.slice(debut, debut + parPage);

    infoPage.textContent = `${t("page")} ${pageCourante} / ${nbPages}`;
    btnPrecedent.disabled = pageCourante === 1;
    btnSuivant.disabled = pageCourante === nbPages;

    // Affichage du tableau
    corpsTableau.innerHTML = "";

    employes.forEach((employe) => {
        const ligne = document.createElement("tr");
        const posteTraduit = {
            Caissier: t("poste_caissier"),
            Conseiller: t("poste_conseiller"),
            Responsable: t("poste_responsable"),
        }[employe.poste] || employe.poste;
        ligne.innerHTML = `
            <td>${employe.nom}</td>
            <td>${posteTraduit}</td>
            <td>${employe.agence}</td>
            <td>
                <a class="btn-voir" href="employe-details.html?id=${employe.id}">${t("btn_voir")}</a>
                <button class="btn-modifier" data-id="${employe.id}">${t("btn_modifier")}</button>
                <button class="btn-supprimer" data-id="${employe.id}">${t("btn_supprimer")}</button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

document.addEventListener("langueChangee", afficheremployes);

// ===== Validation : renvoie un message d'erreur, ou "" si tout va bien =====
/** Fonction 5 — Vérifie que le nom de l'employé est renseigné. */
function valider() {
    const nom = inputNom.value.trim();

    // Si la condition suivante est vraie
    if (nom === "") return t("err_nom");
    return "";
}

/** Fonction 6 — Remet le formulaire employé en mode ajout et efface ses messages. */
function reinitialiserFormulaire() {
    formemploye.reset();
    inputId.value = "";
    btnForm.dataset.i18n = "btn_ajouter";
    btnForm.textContent = t("btn_ajouter");
    btnAnnuler.hidden = true;
}

// ===== Validation en temps réel =====
[inputNom, inputposte, inputagence].forEach((champ) => {
    champ.addEventListener("input", () => {
        messageEmploye.hidden = true;
        messageForm.textContent = valider();
    });
});

/** Fonction 7 — Remplit les listes d'agences du formulaire et du filtre employé. */
function remplirAgences() {
    const agences = lire("agences");

    agences.forEach((a) => {
        // TODO 1 : option pour le formulaire
        const optionForm = document.createElement("option");
        optionForm.value = a.nom;
        optionForm.textContent = a.nom;
        inputagence.appendChild(optionForm);

        // TODO 2 : une deuxième option pour le filtre
        const optionFiltre = document.createElement("option");
        optionFiltre.value = a.nom;
        optionFiltre.textContent = a.nom;
        filtreAgence.appendChild(optionFiltre);
    });
}

// ===== Envoi du formulaire (ajout OU modification) =====
formemploye.addEventListener("submit", (e) => {
    e.preventDefault();

    const erreur = valider();
    // Si la condition suivante est vraie
    if (erreur !== "") {
        messageEmploye.hidden = true;
        messageForm.textContent = erreur;
        return;
    }

    const donnees = {
        nom: inputNom.value.trim(),
        poste: inputposte.value.trim(),
        agence: inputagence.value.trim(),
    };

    // Si la condition suivante est vraie
    if (inputId.value === "") {
        ajouter("employes", donnees);
        afficherNotificationEmploye("msg_employe_ajoute");
    // Sinon : si la condition precedente est fausse
    } else {
        modifier("employes", Number(inputId.value), donnees);
        afficherNotificationEmploye("msg_employe_mis_a_jour");
    }

    messageForm.textContent = "";
    reinitialiserFormulaire();
    afficheremployes();
});

btnAnnuler.addEventListener("click", () => {
    reinitialiserFormulaire();
    messageForm.textContent = "";
    messageEmploye.hidden = true;
});

// ===== Clics dans le tableau (délégation d'événements) =====
corpsTableau.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.id);

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-modifier")) {
        const employe = lire("employes").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!employe) return;
        remplirFormulaire(employe);
    }

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-supprimer")) {
        const employe = lire("employes").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!employe) return;

        idASupprimer = id;
        modalTexte.textContent = `${t("confirm_suppr")} ${employe.nom} ?`;
        modal.hidden = false;
    }
});

// ===== Boutons de la modal =====
btnConfirmer.addEventListener("click", () => {
    // Si la condition suivante est vraie
    if (idASupprimer !== null) {
        supprimer("employes", idASupprimer);
    }
    modal.hidden = true;
    idASupprimer = null;
    afficherNotificationEmploye("msg_employe_supprime");
    afficheremployes();
});

btnNon.addEventListener("click", () => {
    modal.hidden = true;
});

// ===== Recherche en temps réel =====
inputRecherche.addEventListener("input", () => {
    pageCourante = 1;
    afficheremployes();
});

filtreposte.addEventListener("change", () => {
    pageCourante = 1;
    afficheremployes();
});

filtreAgence.addEventListener("change", () => {
    pageCourante = 1;
    afficheremployes();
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

        afficheremployes();
    });
});


btnPrecedent.addEventListener("click", () => {
    pageCourante--;
    afficheremployes();
});

btnSuivant.addEventListener("click", () => {
    pageCourante++;
    afficheremployes();
});

selectParPage.addEventListener("change", () => {
    pageCourante = 1;
    afficheremployes();
});

const btnExport = document.querySelector("#btnExport");

/** Fonction 8 — Exporte la liste filtrée des employés dans un fichier CSV. */
function exporterCSV() {
    const liste = obtenirListe(); // toute la liste filtrée et triée, pas seulement la page affichée

    // L'en-tête du fichier
    const lignes = [`${t("col_nom")},${t("col_poste")},${t("col_agence")}`];

    // TODO : une ligne par employe
    liste.forEach((d) => lignes.push(`${d.nom},"${d.poste}",${d.agence}`));

    // On colle toutes les lignes avec un saut de ligne entre chacune
    const contenu = lignes.join("\n");

    // On crée le fichier en mémoire et on le télécharge
    const blob = new Blob(["\uFEFF" + contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "employes.csv";
    lien.click();

    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", exporterCSV);



demarrer();
