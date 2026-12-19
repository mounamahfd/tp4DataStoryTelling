// Formats de nombres de la charte : chiffres 0-9, milliers séparés par une espace,
// virgule décimale partout, % avec une décimale au plus.
// L'espace des milliers est une espace insécable (U+00A0) : dans un texte arabe (de droite
// à gauche), une espace ordinaire couperait « 4 047 » en deux nombres affichés à l'envers.
const loc = d3.formatLocale({ decimal: ",", thousands: "\u00a0", grouping: [3], currency: ["", ""] });

// Chaque nombre est « isolé » (LRI ... PDI, caractères invisibles) : sinon, collé à une lettre arabe
// (« و2 796 »), l'algorithme bidirectionnel l'affiche à l'envers (« 796 2 »).
const iso = t => "\u2066" + t + "\u2069";
export const ent = n => (n == null || isNaN(n) ? "—" : iso(loc.format(",d")(Math.round(n))));
export const dec1 = n => (n == null || isNaN(n) ? "—" : iso(loc.format(",.1f")(n)));
export const dec2 = n => (n == null || isNaN(n) ? "—" : iso(loc.format(",.2f")(n)));
// part entre 0 et 1 -> « 25,4% » (une décimale au plus, sans zéro inutile)
export const pct = (p, d = 1) => (p == null || isNaN(p) ? "—" : iso(loc.format(`,.${d}~f`)(p * 100) + "%"));
export const signe = n => (n > 0 ? "+" : n < 0 ? "−" : "") ;
export const pctEcart = (a, b) => iso(signe(a - b) + loc.format(",.0f")(Math.abs((a / b - 1) * 100)) + "%");

// accord du nom après un nombre : 3 à 10 -> pluriel ; sinon singulier (tamyiz) : « 5 أقسام » / « 28 قسما »
// 1 et 2 : formes « واحد » et duel, sans chiffre (« عنوانان », pas « 2 عنوانا »)
const UN_DEUX = {
  "نسخة": ["نسخة واحدة", "نسختان"], "عنوانا": ["عنوان واحد", "عنوانان"], "قسما": ["قسم واحد", "قسمان"],
  "بطاقة": ["بطاقة واحدة", "بطاقتان"], "سلسلة": ["سلسلة واحدة", "سلسلتان"], "سلسلة ناقصة": ["سلسلة ناقصة واحدة", "سلسلتان ناقصتان"],
  "إعارة": ["إعارة واحدة", "إعارتان"], "جزءا": ["جزء واحد", "جزءان"], "تصحيحا": ["تصحيح واحد", "تصحيحان"],
  "قسما صغيرا مطلوبا": ["قسم صغير مطلوب", "قسمان صغيران مطلوبان"],
};
export const nb = (n, pluriel, singulier) =>
  (n === 1 || n === 2) && UN_DEUX[singulier] ? UN_DEUX[singulier][n - 1] : `${ent(n)} ${n >= 3 && n <= 10 ? pluriel : singulier}`;

// Nom de catégorie dans une phrase : un nom d'un seul mot sans article prend l'article (روايات -> الروايات).
export const prose = n => (n && !n.includes(" ") && !n.startsWith("ال") ? "ال" + n : n);
export const MOIS_AR =["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
export const moisLong = m => `${MOIS_AR[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`; // "2024-02" -> "فبراير 2024"
export const dateLongue = d => `${+d.slice(8, 10)} ${MOIS_AR[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`; // "2026-10-17"
