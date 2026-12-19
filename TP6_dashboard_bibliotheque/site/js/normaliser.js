// Même normalisation que normaliser() dans prep.py, réécrite en JavaScript.
// La colonne « recherche » du catalogue est déjà normalisée par prep.py ;
// on applique ici les mêmes règles à ce que tape le bénévole, puis on compare.
const TASHKIL = /[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g; // voyelles brèves, shadda, sukun, tatwil

export function normaliser(texte) {
  let s = String(texte ?? "").normalize("NFKC");
  s = s.replace(TASHKIL, "");
  s = s.replace(/[أإآٱ]/g, "ا");
  s = s.replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  s = s.replace(/[^\p{L}\p{N}_\s]/gu, " "); // équivalent de [^\w\s] en Python (Unicode)
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

// Les cas de test : les mêmes que ceux que l'on peut vérifier avec prep.py.
export const CAS_DE_TEST = [
  ["أجاثا كريستى", "اجاثا كريستي"],
  ["اجاثا كريستى", "اجاثا كريستي"],
  ["أجاثا كريستي", "اجاثا كريستي"],
  ["الأيام", "الايام"],
  ["الْأَيَّام", "الايام"],
  ["إبراهيم الفقي", "ابراهيم الفقي"],
  ["مكتبة", "مكتبه"],
  ["مسؤولية", "مسووليه"],
  ["رِؤية تاريخية", "رويه تاريخيه"],
  ["الـــرواية", "الروايه"],
  ["  Le   Petit-Prince ", "le petit prince"],
  ["ابن تيمية", "ابن تيميه"],
];
