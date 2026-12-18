const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const transaction = lire("transactions").find((item) => item.id === id);

// Si la condition suivante est vraie
if (!transaction) {
    window.location.href = "transactions.html";
// Sinon : si la condition precedente est fausse
} else {
    /** Fonction 1 — Affiche les informations détaillées de la transaction sélectionnée. */
    function afficherTransaction() {
        document.querySelector("#detClient").textContent = transaction.client;
        document.querySelector("#detConversion").textContent = `${transaction.source} ${t("vers")} ${transaction.cible}`;
        document.querySelector("#detMontant").textContent = `${transaction.montant} ${transaction.source}`;
        document.querySelector("#detResultat").textContent = `${transaction.resultat} ${transaction.cible}`;
        document.querySelector("#detDate").textContent = transaction.date;
    }

    afficherTransaction();
    document.addEventListener("langueChangee", afficherTransaction);

    document.querySelector("#btnModifier").href = `transactions.html?modifier=${id}`;

    document.querySelector("#btnPdf").addEventListener("click", () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        pdf.setFontSize(18);
        pdf.text(t("titre_details_transaction"), 20, 20);

        pdf.setFontSize(12);
        pdf.text(`${t("champ_client")} : ${transaction.client}`, 20, 40);
        pdf.text(`${t("champ_conversion")} : ${transaction.source} ${t("vers")} ${transaction.cible}`, 20, 50);
        pdf.text(`${t("champ_montant")} : ${transaction.montant} ${transaction.source}`, 20, 60);
        pdf.text(`${t("col_resultat")} : ${transaction.resultat} ${transaction.cible}`, 20, 70);
        pdf.text(`${t("champ_date")} : ${transaction.date}`, 20, 80);

        pdf.save(`transaction-${transaction.id}.pdf`);
    });

    const modal = document.querySelector("#modal");
    const modalTexte = document.querySelector("#modalTexte");

    document.querySelector("#btnSupprimer").addEventListener("click", () => {
        modalTexte.textContent = `${t("confirm_suppr")} ${transaction.client} ?`;
        modal.hidden = false;
    });

    document.querySelector("#btnConfirmer").addEventListener("click", () => {
        supprimer("transactions", id);
        window.location.href = "transactions.html?supprime=1";
    });

    document.querySelector("#btnNon").addEventListener("click", () => {
        modal.hidden = true;
    });
}
