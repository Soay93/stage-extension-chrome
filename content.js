async function chargerFichierXLS() {
  const url = chrome.runtime.getURL("data/SASIC.xls");
  console.log("URL du fichier :", url);

 
  const reponse = await fetch(url);

  if (!reponse.ok) {
    console.error("Erreur lors du chargement du fichier");
    return;
  }


  const buffer = await reponse.arrayBuffer();

  const lire_excel = XLSX.read(buffer, {type: "array"});
  console.log("Feuilles trouvées :", lire_excel.SheetNames);

  const sheetName = lire_excel.SheetNames[0];
  const sheet = lire_excel.Sheets[sheetName];

  const rows = XLSX.utils.sheet_to_json(sheet, {defval: ""});

  console.log("Nbr lignes :", rows.length)


//etape2
  const prix = {};

  for (const row of rows) {
    const ref = String(row["Ref"] || "").trim();
    const price = row["Tarif net ht"];

    if (ref) {
      prix[ref] = price;
    }
  }
    
  console.log("Exemple prix 2656151 =", prix["2656151"]);
  console.log("Nombre de refs dans la map =", Object.keys(prix).length);
}

chargerFichierXLS();

//etape3

function ajouterColonnePrix(prix){
  const entete = document.querySelector("td.entete_tab_recherche");
  if (!entete){
    return false;
  };

}
