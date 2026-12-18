const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const agence = lire("agences").find((item) => item.id === id);

// Si la condition suivante est vraie
if (!agence) {
    window.location.href = "agences.html";
// Sinon : si la condition precedente est fausse
} else {
    /** Fonction 1 — Affiche les informations détaillées de l'agence sélectionnée. */
    function afficherAgence() {
        document.querySelector("#detnom").textContent = agence.nom;
        document.querySelector("#detville").textContent = agence.ville;
        document.querySelector("#detstatut").textContent = t(
            agence.statut === "Ouverte" ? "statut_ouverte" : "statut_fermee"
        );
    }

    afficherAgence();
    document.addEventListener("langueChangee", afficherAgence);

    document.querySelector("#btnModifier").href = `agences.html?modifier=${id}`;

    document.querySelector("#btnPdf").addEventListener("click", () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        pdf.setFontSize(18);
        pdf.text(t("titre_details_agence"), 20, 20);
        pdf.setFontSize(12);
        pdf.text(`${t("champ_nom")} : ${agence.nom}`, 20, 40);
        pdf.text(`${t("champ_ville")} : ${agence.ville}`, 20, 50);
        pdf.text(`${t("champ_statut")} : ${t(agence.statut === "Ouverte" ? "statut_ouverte" : "statut_fermee")}`, 20, 60);
        pdf.save(`agence-${agence.nom}.pdf`);
    });

    const modal = document.querySelector("#modal");
    const modalTexte = document.querySelector("#modalTexte");

    document.querySelector("#btnSupprimer").addEventListener("click", () => {
        modalTexte.textContent = `${t("confirm_suppr")} ${agence.nom} ?`;
        modal.hidden = false;
    });

    document.querySelector("#btnConfirmer").addEventListener("click", () => {
        supprimer("agences", id);
        window.location.href = "agences.html?supprime=1";
    });

    document.querySelector("#btnNon").addEventListener("click", () => {
        modal.hidden = true;
    });
}
