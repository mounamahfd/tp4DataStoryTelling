// Composants communs : charte, cartes, infobulle, barres horizontales de droite à gauche.
export const html = htm.bind(React.createElement);
const { useState, useEffect, useRef, createContext, useContext } = React;

// ---------------------------------------------------------------- charte d'Iqraa Ma3i
export const C = {
  petrole: "#284a5d", sarcelle: "#084858", clair: "#bfd7e3", fond: "#f8fafc", carte: "#ffffff", bord: "#e2e8f0",
  texte: "#020817", doux: "#64748b", alerte: "#b91c1c", grille: "#e2e8f0",
};
export const SEQ = ["#eef4f7", "#bfd7e3", "#6f9bb3", "#284a5d", "#0f2a38"];
export const FAMILLES = {
  "أدب": "#285e8c", "علوم شرعية": "#3a9a7e", "علوم إنسانية واجتماعية": "#c27c2c",
  "تنمية بشرية": "#a63d50", "كتب بلغات أجنبية": "#8e78bf", "مراجع ومتنوعات": "#8a96a3",
};
export const couleurFamille = f => FAMILLES[f] || C.doux;

// ---------------------------------------------------------------- largeur disponible (graphiques adaptatifs)
export function useLargeur(min = 280) {
  const ref = useRef(null);
  const [l, setL] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setL(Math.max(min, Math.floor(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, l];
}

// ---------------------------------------------------------------- infobulle partagée
const CtxInfo = createContext({ montrer() {}, cacher() {} });
export const useInfo = () => useContext(CtxInfo);
export function FournisseurInfo({ children }) {
  const [info, setInfo] = useState(null);
  const api = useRef({
    montrer: (e, contenu) => setInfo({ x: e.clientX, y: e.clientY, contenu }),
    cacher: () => setInfo(null),
  }).current;
  let style = null;
  if (info) {
    const w = 280, droite = info.x + 14 + w > window.innerWidth;
    style = { top: info.y + 14 + window.scrollY, left: Math.max(4, droite ? info.x - w - 10 : info.x + 14) };
  }
  return html`<${CtxInfo.Provider} value=${api}>${children}
    ${info && html`<div class="infobulle" role="tooltip" style=${style}>${info.contenu}</div>`}<//>`;
}

// ---------------------------------------------------------------- carte (bloc d'une vue)
// titre = la phrase-réponse ; sous = de quoi il s'agit (unité, période) ; note = précaution de lecture
export function Carte({ titre, sous, note, children, classe = "", id }) {
  return html`<section class=${"carte " + classe} id=${id} aria-label=${titre}>
    ${titre && html`<h2 class="titre-vue">${titre}</h2>`}
    ${sous && html`<p class="sous-vue">${sous}</p>`}
    ${children}
    ${note && html`<p class="note">${note}</p>`}
  </section>`;
}

// Élément d'une vue qui sélectionne une catégorie : clic, Entrée, et survol partagé
export function interactions(d, cat, etat, changer, info, contenu) {
  if (!cat) return {};
  return {
    role: "button", tabIndex: 0, "aria-pressed": etat.categorie === cat,
    style: { cursor: "pointer" },
    onClick: () => changer({ categorie: etat.categorie === cat ? null : cat }),
    onKeyDown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); changer({ categorie: etat.categorie === cat ? null : cat }); } },
    onMouseMove: e => { info.montrer(e, contenu); if (etat.survol !== cat) changer({ survol: cat }); },
    onMouseLeave: () => { info.cacher(); changer({ survol: null }); },
    onFocus: e => { const r = e.target.getBoundingClientRect(); info.montrer({ clientX: r.left, clientY: r.top }, contenu); },
    onBlur: () => info.cacher(),
  };
}

// une catégorie est-elle « gardée » par les filtres en cours ?
export const garde = (etat, cat, famille) =>
  (!etat.categorie || etat.categorie === cat) && (!etat.famille || etat.famille === famille);

// ---------------------------------------------------------------- barres horizontales, de droite à gauche
// donnees : [{cle, libelle, valeur, couleur?, texteValeur?, suffixe?, cat?, famille?, info?}]
// accent(d) : l'élément qui porte le message (bleu pétrole) ; le reste en bleu clair.
export function BarresH({ donnees, accent = () => false, max, hauteur = 22, libelleL, reference, etat, changer, fmt = String, alerte }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 600;
  const lib = libelleL ?? Math.min(210, Math.round(L * 0.38));
  const valW = 74;
  const x = d3.scaleLinear().domain([0, max ?? d3.max(donnees, d => d.valeur) ?? 1]).range([0, Math.max(40, L - lib - valW - 6)]);
  const H = donnees.length * hauteur + (reference ? 22 : 4);
  const haut = reference ? 20 : 2;
  const selection = etat && (etat.categorie || etat.famille);
  const xb = L - lib - 8; // le zéro des barres : les barres poussent vers la gauche
  // dans le SVG, direction rtl : text-anchor="start" aligne le BORD DROIT du texte sur x
  return html`<div ref=${ref} class="graphe">
    ${l > 0 && html`<svg width=${L} height=${H} role="img" direction="rtl">
      ${donnees.map((d, i) => {
        const y = haut + i * hauteur, w = x(d.valeur ?? 0);
        const garde_ = !etat || garde(etat, d.cat, d.famille);
        const surv = etat && d.cat && etat.survol === d.cat;
        const coul = d.couleur ?? (alerte ? C.alerte : (selection ? (d.cat && etat.categorie === d.cat ? C.petrole : C.clair) : (accent(d) ? C.petrole : C.clair)));
        return html`<g key=${d.cle} class=${garde_ ? "" : "estompe"} ...${interactions(d, d.cat, etat || {}, changer, info, d.info ?? html`<b>${d.libelle}</b><br/>${d.texteValeur ?? fmt(d.valeur)}`)}>
          <rect x="0" y=${y} width=${L} height=${hauteur} fill=${surv ? "#eef4f7" : "transparent"} />
          <text x=${L - 2} y=${y + hauteur / 2} dy="0.35em" class="lib-barre" text-anchor="start">${tronquer(d.libelle, lib)}</text>
          <rect x=${xb - w} y=${y + 3} width=${Math.max(0, w)} height=${hauteur - 6} rx="2" fill=${coul}
            stroke=${surv ? C.texte : "none"} stroke-width="1.5" />
          <text x=${xb - w - 4} y=${y + hauteur / 2} dy="0.35em" class="val-barre" text-anchor="start">${d.texteValeur ?? fmt(d.valeur)}${d.suffixe ? html`<tspan class="suffixe"> · ${d.suffixe}</tspan>` : null}</text>
        </g>`;
      })}
      ${reference && html`<g class="reference">
        <line x1=${xb - x(reference.valeur)} x2=${xb - x(reference.valeur)} y1=${14} y2=${H} stroke=${C.texte} stroke-dasharray="4 3" />
        <text x=${xb - x(reference.valeur)} y=${11} text-anchor="middle" class="petit">${reference.libelle}</text>
      </g>`}
    </svg>`}
  </div>`;
}

// tronque un libellé trop long pour sa colonne (environ 7 px par caractère à 13 px)
export function tronquer(t, largeur, px = 6.6) {
  t = String(t ?? "");
  const n = Math.floor(largeur / px);
  return t.length > n ? t.slice(0, Math.max(3, n - 1)) + "…" : t;
}

// petite légende textuelle des familles (étiquettes directes : jamais la couleur seule)
export function LegendeFamilles({ familles, etat, changer }) {
  return html`<div class="legende-familles" role="group" aria-label="العائلات">
    ${familles.map(f => html`<button key=${f} class=${"pastille" + (etat.famille === f ? " active" : "")}
      aria-pressed=${etat.famille === f} onClick=${() => changer({ famille: etat.famille === f ? null : f })}>
      <span class="puce" style=${{ background: couleurFamille(f) }}></span>${f}</button>`)}
  </div>`;
}

// tuile de chiffre clé
export function Tuile({ valeur, libelle, contexte, ton = "", grande = false, fleche }) {
  return html`<div class=${"tuile " + ton + (grande ? " grande" : "")}>
    <div class="tuile-valeur">${fleche && html`<span class="fleche" aria-hidden="true">${fleche}</span>`}${valeur}</div>
    <div class="tuile-libelle">${libelle}</div>
    ${contexte && html`<div class="tuile-contexte">${contexte}</div>`}
  </div>`;
}

// téléchargement d'un tableau en CSV (UTF-8 avec BOM pour qu'Excel lise l'arabe)
export function exporterCSV(nom, lignes, colonnes) {
  const esc = v => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const txt = [colonnes.map(c => esc(c[1])).join(","), ...lignes.map(l => colonnes.map(c => esc(l[c[0]])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + txt], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
