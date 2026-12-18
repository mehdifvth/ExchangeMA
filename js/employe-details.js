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

    document.querySelector("#btnModifier").href = `employes.html?modifier=${id}`;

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

    const modal = document.querySelector("#modal");
    const modalTexte = document.querySelector("#modalTexte");

    document.querySelector("#btnSupprimer").addEventListener("click", () => {
        modalTexte.textContent = `${t("confirm_suppr")} ${employe.nom} ?`;
        modal.hidden = false;
    });

    document.querySelector("#btnConfirmer").addEventListener("click", () => {
        supprimer("employes", id);
        window.location.href = "employes.html?supprime=1";
    });

    document.querySelector("#btnNon").addEventListener("click", () => {
        modal.hidden = true;
    });
}
