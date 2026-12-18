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
