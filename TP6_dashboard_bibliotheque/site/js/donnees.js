// Chargement des 17 tables produites par prep.py (copiées dans site/data/).
// Piège de la cote : on ne laisse JAMAIS le navigateur deviner les types.
// « 840.10 » lu comme un nombre deviendrait 840.1, la cote d'un autre livre.
// Tout est lu en texte ; seules les colonnes listées ci-dessous sont converties en nombres.
const NOMBRES = {
  chiffres_cles: [],
  categories_usage: ["livres", "prets", "prets_2024", "prets_2025", "prets_2026", "titres", "auteurs", "a_verifier", "part_arabe",
    "prets_par_livre", "part_fonds", "part_prets", "ecart_points", "prets_mois_2024", "prets_mois_2025", "prets_mois_2026", "pct_a_verifier"],
  familles: ["livres", "prets", "part_fonds", "part_prets", "prets_par_livre"],
  langues: ["livres", "part"],
  auteurs_top: ["exemplaires", "titres"],
  prets_mois: ["prets", "annee", "mois_num", "moyenne_3_mois"],
  prets_jour: ["prets", "annee"],
  prets_jour_semaine: ["prets", "jours", "jours_avec_pret", "moyenne_par_jour_avec_pret", "ordre"],
  durees: ["jours", "prets"],
  durees_tranches: ["prets", "part"],
  exemplaires: ["exemplaires"],
  exemplaires_distribution: ["titres"],
  series: ["nb_presents", "dernier", "nb_manquants"],
  catalogue: ["exemplaires_du_titre"],
  anomalies: [],
  anomalies_par_categorie: null, // toutes les colonnes sauf categorie_ar
  journal_nettoyage: [],
};
const BOOLEENS = ["mois_incomplet", "jour_sans_pret", "complete", "a_verifier"];

function convertir(table, ligne) {
  const nums = NOMBRES[table];
  for (const k of Object.keys(ligne)) {
    const v = ligne[k];
    if (BOOLEENS.includes(k) && table !== "categories_usage") ligne[k] = v === "True" || v === "true";
    else if (nums === null ? k !== "categorie_ar" : nums.includes(k)) ligne[k] = v === "" ? null : +v;
  }
  return ligne;
}

export async function chargerDonnees(dossier = "data/") {
  const noms = Object.keys(NOMBRES);
  const tables = await Promise.all(noms.map(n =>
    d3.csv(`${dossier}${n}.csv?v=${Date.now()}`, l => convertir(n, l)).catch(e => { throw new Error(`${n}.csv : ${e.message}`); })));
  const T = Object.fromEntries(noms.map((n, i) => [n, tables[i]]));
  // chiffres clés : un dictionnaire indicateur -> valeur (nombre si possible)
  T.cles = Object.fromEntries(T.chiffres_cles.map(d => [d.indicateur, isNaN(+d.valeur) ? d.valeur : +d.valeur]));
  T.libelles = Object.fromEntries(T.chiffres_cles.map(d => [d.indicateur, d.libelle_ar]));
  return T;
}
