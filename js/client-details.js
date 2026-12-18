const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const client = lire("clients").find((item) => item.id === id);

// Si la condition suivante est vraie
if (!client) {
    window.location.href = "clients.html";
// Sinon : si la condition precedente est fausse
} else {
    /** Fonction 1 — Affiche les informations détaillées du client sélectionné. */
    function afficherClient() {
        document.querySelector("#detnom").textContent = client.nom;
        document.querySelector("#dettele").textContent = client.tele;
        document.querySelector("#detville").textContent = client.ville;
    }

    afficherClient();
    document.addEventListener("langueChangee", afficherClient);

    document.querySelector("#btnPdf").addEventListener("click", () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        pdf.setFontSize(18);
        pdf.text(t("titre_details_client"), 20, 20);
        pdf.setFontSize(12);
        pdf.text(`${t("champ_nom")} : ${client.nom}`, 20, 40);
        pdf.text(`${t("champ_tele")} : ${client.tele}`, 20, 50);
        pdf.text(`${t("champ_ville")} : ${client.ville}`, 20, 60);
        pdf.save(`client-${client.nom}.pdf`);
    });
}

const modal = document.querySelector("#modal");
const modalTexte = document.querySelector("#modalTexte");

// Modifier : on envoie l'id vers la liste, qui ouvrira le formulaire rempli
document.querySelector("#btnModifier").href = `clients.html?modifier=${id}`;

// Supprimer : on ouvre la fenêtre de confirmation
document.querySelector("#btnSupprimer").addEventListener("click", () => {
    modalTexte.textContent = `${t("confirm_suppr")} ${client.nom} ?`;
    modal.hidden = false;
});

document.querySelector("#btnConfirmer").addEventListener("click", () => {
    // TODO : supprimer puis retourner à la liste
    supprimer("clients", id);
    window.location.href = "clients.html?supprime=1";
});

document.querySelector("#btnNon").addEventListener("click", () => {
    modal.hidden = true;
});