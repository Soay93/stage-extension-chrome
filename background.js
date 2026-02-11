importScripts("xlsx.full.min.js");

const CHEMIN_XLS = "data/SASIC.xls";

let tableauPrix = null;          // équivalent de priceMap
let promesseChargement = null;   // équivalent de loadingPromise

function extraireReference(texte) {
  const s = String(texte || "").replace(/\u00A0/g, " ").toUpperCase();
  const morceaux = s.match(/[0-9][0-9A-Z]*/g);
  if (!morceaux) return "";
  morceaux.sort((a, b) => b.length - a.length);
  return morceaux[0];
}

function chiffresSeulement(texte) {
  return String(texte || "").replace(/[^0-9]/g, "");
}

async function chargerXlsDansTableau() {
  if (tableauPrix) return tableauPrix;
  if (promesseChargement) return promesseChargement;

  promesseChargement = (async () => {
    const url = chrome.runtime.getURL(CHEMIN_XLS);
    const reponse = await fetch(url);

    if (!reponse.ok) {
      console.error("Erreur chargement XLS");
      tableauPrix = {};
      return tableauPrix;
    }

    const buffer = await reponse.arrayBuffer();
    const classeur = XLSX.read(buffer, { type: "array" });

    const nomFeuille = classeur.SheetNames[0];
    const feuille = classeur.Sheets[nomFeuille];

    const lignes = XLSX.utils.sheet_to_json(feuille, { defval: "" });

    const dico = {};
    for (const ligne of lignes) {
      const ref =
        extraireReference(ligne["Ref"]) ||
        String(ligne["Ref"] || "").replace(/\u00A0/g, " ").trim().toUpperCase();

      const prix = ligne["Tarif net ht"];
      if (ref) dico[ref] = prix;
    }

    tableauPrix = dico;
    console.log("XLS chargé | refs =", Object.keys(tableauPrix).length);
    return tableauPrix;
  })();

  return promesseChargement;
}

chrome.runtime.onMessage.addListener((message, expediteur, repondre) => {
  if (message?.type !== "GET_PRICE") return;

  (async () => {
    const dico = await chargerXlsDansTableau();

    const brut = String(message.ref || "");
    const essais = [
      extraireReference(brut),
      brut.replace(/\u00A0/g, " ").trim().toUpperCase(),
      chiffresSeulement(brut),
    ].filter((x, i, arr) => x && arr.indexOf(x) === i);

    let prixTrouve = null;
    for (const ref of essais) {
      if (Object.prototype.hasOwnProperty.call(dico, ref)) {
        prixTrouve = dico[ref];
        break;
      }
    }

    repondre({ ok: true, price: prixTrouve ?? null });
  })();

  return true; // réponse async
});