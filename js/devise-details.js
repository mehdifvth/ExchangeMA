const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const devise = lire("devises").find((item) => item.id === id);

// Si la condition suivante est vraie
if (!devise) {
    window.location.href = "devises.html";
// Sinon : si la condition precedente est fausse
} else {
    /** Fonction 1 — Affiche les informations détaillées de la devise sélectionnée. */
    function afficherDevise() {
        document.querySelector("#detCode").textContent = devise.code;
        document.querySelector("#detNom").textContent = devise.nom;
        document.querySelector("#detTaux").textContent = devise.taux;
    }

    afficherDevise();
    document.addEventListener("langueChangee", afficherDevise);

    document.querySelector("#btnModifier").href = `devises.html?modifier=${id}`;

    document.querySelector("#btnPdf").addEventListener("click", () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        pdf.setFontSize(18);
        pdf.text(t("titre_details_devise"), 20, 20);
        pdf.setFontSize(12);
        pdf.text(`${t("champ_code")} : ${devise.code}`, 20, 40);
        pdf.text(`${t("champ_nom")} : ${devise.nom}`, 20, 50);
        pdf.text(`${t("champ_taux_mad")} : ${devise.taux}`, 20, 60);
        pdf.save(`devise-${devise.code}.pdf`);
    });

    const modal = document.querySelector("#modal");
    const modalTexte = document.querySelector("#modalTexte");

    document.querySelector("#btnSupprimer").addEventListener("click", () => {
        modalTexte.textContent = `${t("confirm_suppr")} ${devise.code} ?`;
        modal.hidden = false;
    });

    document.querySelector("#btnConfirmer").addEventListener("click", () => {
        supprimer("devises", id);
        window.location.href = "devises.html?supprime=1";
    });

    document.querySelector("#btnNon").addEventListener("click", () => {
        modal.hidden = true;
    });
}
