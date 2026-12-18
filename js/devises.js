// ===== Éléments de la page =====
const corpsTableau = document.querySelector("#corpsTableau");
const formDevise = document.querySelector("#formDevise");
const messageForm = document.querySelector("#messageForm");
const inputId = document.querySelector("#idModif");
const inputCode = document.querySelector("#code");
const inputNom = document.querySelector("#nom");
const inputTaux = document.querySelector("#taux");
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



let pageCourante = 1;

let idASupprimer = null; // l'id en attente de confirmation

function remplirFormulaire(devise) {
    inputCode.value = devise.code;
    inputNom.value = devise.nom;
    inputTaux.value = devise.taux;
    inputId.value = String(devise.id);
    btnForm.dataset.i18n = "btn_enregistrer";
    btnForm.textContent = t("btn_enregistrer");
    btnAnnuler.hidden = false;
    messageForm.textContent = "";
    messageTaux.hidden = true;
    formDevise.scrollIntoView({ behavior: "smooth" });
}

// ===== Démarrage =====
/** Fonction 1 — Initialise les données puis affiche la première liste des devises. */
async function demarrer() {
    await initialiserDonnees();
    afficherDevises();

    // Si l'adresse contient l'identifiant d'une devise à modifier
    const idAModifier = new URLSearchParams(window.location.search).get("modifier");
    if (idAModifier) {
        const devise = lire("devises").find((item) => item.id === Number(idAModifier));
        // Si une devise correspond à cet identifiant
        if (devise) remplirFormulaire(devise);
    }
}

const inputRecherche = document.querySelector("#recherche");
const filtreTaux = document.querySelector("#filtreTaux");
const filtreType = document.querySelector("#filtreType");

let colonneTri = "code"; // colonne actuellement triée
let sensTri = 1;         // 1 = ascendant, -1 = descendant

/** Fonction 2 — Recherche, filtre et trie les devises selon les contrôles de la page. */
function obtenirListe() {
    let liste = lire("devises");

    const texte = inputRecherche.value.toLowerCase();

    liste = liste.filter((devise) => {
        return devise.code.toLowerCase().includes(texte) ||
            devise.nom.toLowerCase().includes(texte);
    });

    const filtreTaux = document.querySelector("#filtreTaux");
    const filtreType = document.querySelector("#filtreType");

    //  A : filtre par taux
    // Si la condition suivante est vraie
    if (filtreTaux.value === "sup") {
        liste = liste.filter((devise) => devise.taux > 1);
    // Sinon : si la condition precedente est fausse
    // Si la condition du else-if suivante est vraie
    } else if (filtreTaux.value === "inf") {
        liste = liste.filter((devise) => devise.taux < 1);
    }

    //  B : filtre par type
    const principales = ["MAD", "EUR", "USD"];

    // Si la condition suivante est vraie
    if (filtreType.value === "principales") {
        liste = liste.filter((devise) => principales.includes(devise.code));
    // Sinon : si la condition precedente est fausse
    // Si la condition du else-if suivante est vraie
    } else if (filtreType.value === "autres") {
        liste = liste.filter((devise) => !principales.includes(devise.code));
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
/** Fonction 3 — Affiche la page courante des devises dans le tableau avec pagination. */
function afficherDevises() {
    const liste = obtenirListe();
    const parPage = Number(selectParPage.value);

    // Nombre de pages (au minimum 1)
    const nbPages = Math.max(1, Math.ceil(liste.length / parPage));

    // Si on est sur une page qui n'existe plus, on revient à la dernière
    if (pageCourante > nbPages) pageCourante = nbPages;

    // La tranche de la page courante
    const debut = (pageCourante - 1) * parPage;
    const devises = liste.slice(debut, debut + parPage);

    infoPage.textContent = `${t("page")} ${pageCourante} / ${nbPages}`;
    btnPrecedent.disabled = pageCourante === 1;
    btnSuivant.disabled = pageCourante === nbPages;

    // Affichage du tableau
    corpsTableau.innerHTML = "";

    devises.forEach((devise) => {
        const ligne = document.createElement("tr");
        ligne.innerHTML = `
            <td>${devise.code}</td>
            <td>${devise.nom}</td>
            <td>${devise.taux}</td>
            <td>
                <a class="btn-voir" href="devise-details.html?id=${devise.id}">${t("btn_voir")}</a>
                <button class="btn-modifier" data-id="${devise.id}">${t("btn_modifier")}</button>
                <button class="btn-supprimer" data-id="${devise.id}">${t("btn_supprimer")}</button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

document.addEventListener("langueChangee", afficherDevises);

// ===== Validation : renvoie un message d'erreur, ou "" si tout va bien =====
/** Fonction 4 — Vérifie le code, le nom et le taux positif du formulaire devise. */
function valider() {
    const code = inputCode.value.trim();
    const nom = inputNom.value.trim();
    const taux = Number(inputTaux.value);

    // Si la condition suivante est vraie
    if (code.length !== 3) return t("err_code_devise");
    // Si la condition suivante est vraie
    if (nom === "") return t("err_nom");
    // Si la condition suivante est vraie
    if (!Number.isFinite(taux) || taux <= 0) return t("err_taux");
    return "";
}

/** Fonction 5 — Remet le formulaire devise en mode ajout et efface ses messages. */
function reinitialiserFormulaire() {
    formDevise.reset();
    inputId.value = "";
    btnForm.dataset.i18n = "btn_ajouter";
    btnForm.textContent = t("btn_ajouter");
    btnAnnuler.hidden = true;
}

// ===== Validation en temps réel =====
[inputCode, inputNom, inputTaux].forEach((champ) => {
    champ.addEventListener("input", () => {
        messageTaux.hidden = true;
        messageForm.textContent = valider();
    });
});

// ===== Envoi du formulaire (ajout OU modification) =====
formDevise.addEventListener("submit", (e) => {
    e.preventDefault();

    const erreur = valider();
    // Si la condition suivante est vraie
    if (erreur !== "") {
        messageForm.textContent = erreur;
        return;
    }

    const donnees = {
        code: inputCode.value.trim().toUpperCase(),
        nom: inputNom.value.trim(),
        taux: Number(inputTaux.value),
    };

    // Si la condition suivante est vraie
    if (inputId.value === "") {
        ajouter("devises", donnees);
        afficherMessageTaux("msg_devise_ajoute", "succes");
    // Sinon : si la condition precedente est fausse
    } else {
        modifier("devises", Number(inputId.value), donnees);
        afficherMessageTaux("msg_devise_mis_a_jour", "succes");
    }

    messageForm.textContent = "";
    reinitialiserFormulaire();
    afficherDevises();
});

btnAnnuler.addEventListener("click", () => {
    reinitialiserFormulaire();
    messageForm.textContent = "";
    messageTaux.hidden = true;
});

// ===== Clics dans le tableau (délégation d'événements) =====
corpsTableau.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.id);

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-modifier")) {
        const devise = lire("devises").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!devise) return;
        remplirFormulaire(devise);
    }

    // Si la condition suivante est vraie
    if (e.target.classList.contains("btn-supprimer")) {
        const devise = lire("devises").find((item) => item.id === id);
        // Si la condition suivante est vraie
        if (!devise) return;

        idASupprimer = id;
        modalTexte.textContent = `${t("confirm_suppr")} ${devise.code} ?`;
        modal.hidden = false;
    }
});

// ===== Boutons de la modal =====
btnConfirmer.addEventListener("click", () => {
    // Si la condition suivante est vraie
    if (idASupprimer !== null) {
        supprimer("devises", idASupprimer);
    }
    modal.hidden = true;
    idASupprimer = null;
    afficherMessageTaux("msg_devise_supprime", "succes");
    afficherDevises();
});

btnNon.addEventListener("click", () => {
    modal.hidden = true;
});

// ===== Recherche en temps réel =====
inputRecherche.addEventListener("input", () => {
    pageCourante = 1;
    afficherDevises();
});

filtreTaux.addEventListener("change", () => {
    pageCourante = 1;
    afficherDevises();
});

filtreType.addEventListener("change", () => {
    pageCourante = 1;
    afficherDevises();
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

        afficherDevises();
    });
});

filtreTaux.addEventListener("change", afficherDevises);
filtreType.addEventListener("change", afficherDevises);

btnPrecedent.addEventListener("click", () => {
    pageCourante--;
    afficherDevises();
});

btnSuivant.addEventListener("click", () => {
    pageCourante++;
    afficherDevises();
});

selectParPage.addEventListener("change", () => {
    pageCourante = 1;
    afficherDevises();
});

const btnExport = document.querySelector("#btnExport");

/** Fonction 6 — Exporte la liste filtrée des devises dans un fichier CSV. */
function exporterCSV() {
    const liste = obtenirListe(); // toute la liste filtrée et triée, pas seulement la page affichée

    // L'en-tête du fichier
    const lignes = [`${t("col_code")},${t("col_nom")},${t("col_taux")}`];

    // TODO : une ligne par devise
    liste.forEach((d) => lignes.push(`${d.code},"${d.nom}",${d.taux}`));

    // On colle toutes les lignes avec un saut de ligne entre chacune
    const contenu = lignes.join("\n");

    // On crée le fichier en mémoire et on le télécharge
    const blob = new Blob(["\uFEFF" + contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "devises.csv";
    lien.click();

    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", exporterCSV);

const btnTaux = document.querySelector("#btnTaux");
const messageTaux = document.querySelector("#messageTaux");

/** Fonction 7 — Affiche un message localisé sur l'état de mise à jour des taux. */
function afficherMessageTaux(cle, etat) {
    messageTaux.dataset.i18n = cle;
    messageTaux.textContent = t(cle);
    messageTaux.classList.remove("chargement", "succes", "erreur");
    messageTaux.classList.add(etat);
    messageTaux.hidden = false;
}

document.addEventListener("langueChangee", () => {
    // Si la condition suivante est vraie
    if (!messageTaux.hidden && messageTaux.dataset.i18n) {
        messageTaux.textContent = t(messageTaux.dataset.i18n);
    }
});

/** Fonction 8 — Récupère les taux depuis l'API et met à jour les devises locales. */
async function actualiserTaux() {
    btnTaux.disabled = true;
    btnTaux.setAttribute("aria-busy", "true");
    afficherMessageTaux("maj_en_cours", "chargement");

    try {
        // 1. On demande les taux à l'API (1 MAD = combien de chaque devise)
        const reponse = await fetch("https://open.er-api.com/v6/latest/MAD");
        const data = await reponse.json();

        // Si la condition suivante est vraie
        if (data.result !== "success") throw new Error("Erreur API");

        // 2. Pour chaque devise de ta liste, on remplace le taux
        const devises = lire("devises").map((d) => {
            // Si la condition suivante est vraie
            if (data.rates[d.code]) {
                return { ...d, taux: data.rates[d.code] };
            }
            return d; // devise inconnue de l'API : on ne change rien
        });

        // 3. On sauvegarde et on réaffiche
        sauvegarder("devises", devises);
        afficherDevises();
        afficherMessageTaux("maj_ok", "succes");
    } catch (erreur) {
        console.error("Impossible d'actualiser les taux", erreur);
        afficherMessageTaux("maj_erreur", "erreur");
    } finally {
        btnTaux.disabled = false;
        btnTaux.removeAttribute("aria-busy");
    }
}

btnTaux.addEventListener("click", actualiserTaux);

demarrer();
