const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const employe = lire("employes").find((item) => item.id === id);

// Si la condition suivante est vraie
if (!employe) {
    window.location.href = "employes.html";
// Sinon : si la condition precedente est fausse
} else {
    const postes = {
        Caissier: "poste_caissier",
        Conseiller: "poste_conseiller",
        Responsable: "poste_responsable"
    };

    /** Fonction 1 — Affiche les informations détaillées de l'employé sélectionné. */
    function afficherEmploye() {
        document.querySelector("#detnom").textContent = employe.nom;
        document.querySelector("#detposte").textContent = t(postes[employe.poste] || employe.poste);
        document.querySelector("#detagence").textContent = employe.agence;
    }

    afficherEmploye();
    document.addEventListener("langueChangee", afficherEmploye);

    document.querySelector("#btnPdf").addEventListener("click", () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        pdf.setFontSize(18);
        pdf.text(t("titre_details_employe"), 20, 20);
        pdf.setFontSize(12);
        pdf.text(`${t("champ_nom")} : ${employe.nom}`, 20, 40);
        pdf.text(`${t("champ_poste")} : ${t(postes[employe.poste] || employe.poste)}`, 20, 50);
        pdf.text(`${t("champ_agence")} : ${employe.agence}`, 20, 60);
        pdf.save(`employe-${employe.nom}.pdf`);
    });
}
