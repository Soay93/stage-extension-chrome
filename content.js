function extraireReference(texte) {
  const s = String(texte || "").replace(/\u00A0/g, " ").toUpperCase();
  const morceaux = s.match(/[0-9][0-9A-Z]*/g);
  if (!morceaux) return "";
  morceaux.sort((a, b) => b.length - a.length);
  return morceaux[0];
}

function demanderPrixAvecEssais(reference, cellulePrix, essais = 10) {
  chrome.runtime.sendMessage({ type: "GET_PRICE", ref: reference }, (reponse) => {
    if (!reponse || !reponse.ok) {
      if (essais > 0) {
        cellulePrix.textContent = "...";
        setTimeout(() => demanderPrixAvecEssais(reference, cellulePrix, essais - 1), 1000);
      } else {
        cellulePrix.textContent = "--";
      }
      return;
    }

    if (reponse.price == null) {
      cellulePrix.textContent = "--";
      return;
    }

    const nombre = Number(reponse.price);
    cellulePrix.textContent = Number.isFinite(nombre)
      ? `${nombre.toFixed(2)} €`
      : `${reponse.price} €`;
  });
}

function ajouterColonnePrix() {
  const celluleEntete = document.querySelector("td.entete_tab_recherche");
  if (!celluleEntete) return false;

  const ligneEntete = celluleEntete.parentElement;
  const tableau = ligneEntete.closest("table");
  if (!tableau) return false;

  // éviter doublon
  if (ligneEntete.querySelector(".col-prix")) return true;

  // entête "Prix"
  const entetePrix = document.createElement("td");
  entetePrix.className = "entete_tab_recherche col-prix";
  entetePrix.textContent = "Prix";
  entetePrix.style.textAlign = "left";
  ligneEntete.appendChild(entetePrix);

  // lignes du tableau
  const lignes = tableau.querySelectorAll("tr");

  for (const ligne of lignes) {
    const celluleCode = ligne.querySelector('td.contenu_tab_recherche[title="Code BG"]');
    if (!celluleCode) continue;

    const texteCode = celluleCode.textContent.trim();
    const reference = extraireReference(texteCode);

    const cellulePrix = document.createElement("td");
    cellulePrix.className = "contenu_tab_recherche col-prix";
    cellulePrix.style.textAlign = "left";
    cellulePrix.textContent = "...";
    ligne.appendChild(cellulePrix);

    demanderPrixAvecEssais(reference, cellulePrix);
  }

  return true;
}

setTimeout(() => {
  ajouterColonnePrix();
}, 100);