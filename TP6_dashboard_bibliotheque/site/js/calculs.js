// Chiffres dérivés, recalculés à chaque chargement à partir des tables :
// si books.csv change, tous les titres-phrases suivent sans retouche de code.
export function calculs(T) {
  const k = T.cles;
  const cu = T.categories_usage;
  const totLivres = d3.sum(cu, d => d.livres), totPrets = d3.sum(cu, d => d.prets);
  const moy = totPrets / totLivres; // prêts par livre de la bibliothèque (0,69) : un rapport, jamais une somme
  const parRot = [...cu].sort((a, b) => b.prets_par_livre - a.prets_par_livre);
  const premier = [...cu].sort((a, b) => b.prets - a.prets)[0];
  const mois = T.prets_mois;
  const complets = mois.filter(m => !m.mois_incomplet);
  const record = complets.reduce((a, b) => (b.prets > a.prets ? b : a));
  const creux = complets.reduce((a, b) => (b.prets < a.prets ? b : a));
  const durees = T.durees;
  const totDurees = d3.sum(durees, d => d.prets);
  let cum = 0, mediane = null;
  for (const d of durees) { cum += d.prets; if (mediane == null && cum >= totDurees / 2) mediane = d.jours; }
  const plus30 = d3.sum(durees.filter(d => d.jours > 30), d => d.prets) / totDurees;
  const jours = T.prets_jour;
  const sansPret = jours.filter(d => d.jour_sans_pret).length;
  return {
    k, cu, totLivres, totPrets, moy, parRot, premier, record, creux, mediane, plus30, totDurees,
    totCat: k.prets_total_categories, totMois: k.prets_total_mois, totJours: k.prets_total_jours,
    m24: k.prets_mois_2024, m25: k.prets_mois_2025, m26: k.prets_mois_2026,
    joursTotal: jours.length, sansPret,
    fiches: T.anomalies.length, exemplaires: T.catalogue.length,
  };
}
