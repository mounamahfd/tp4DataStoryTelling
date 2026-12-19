// Composant parent : il tient TOUT l'état (page, famille, categorie, langue, saisie, survol).
// Les vues lisent cet état et appellent changer() ; elles ne se parlent jamais entre elles.
// Un clic sur une catégorie, dans n'importe quelle vue, la sélectionne donc partout.
import { html, FournisseurInfo, C } from "./composants.js";
import { chargerDonnees } from "./donnees.js";
import { dateLongue } from "./format.js";
import { AUTEURS } from "./config.js";
import PageSynthese from "./pages/synthese.js";
import PageFonds from "./pages/fonds.js";
import PageUsage from "./pages/usage.js";
import PageTemps from "./pages/temps.js";
import PageRayons from "./pages/rayons.js";
import PageCatalogue from "./pages/catalogue.js";
import PageQualite from "./pages/qualite.js";

const { useState, useEffect, useCallback } = React;

export const PAGES = [
  ["synthese", "الملخص", PageSynthese],
  ["fonds", "الرصيد", PageFonds],
  ["usage", "الاستخدام", PageUsage],
  ["temps", "الإعارات عبر الزمن", PageTemps],
  ["rayons", "الرفوف", PageRayons],
  ["catalogue", "الفهرس", PageCatalogue],
  ["qualite", "الجودة", PageQualite],
];
const pageDuLien = () => { const p = location.hash.replace(/^#\/?/, "").split("?")[0]; return PAGES.some(x => x[0] === p) ? p : "synthese"; };

const ETAT_INITIAL = { page: pageDuLien(), famille: null, categorie: null, langue: null, saisie: "", saisieAuteur: "", survol: null };

function App() {
  const [T, setT] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [etat, setEtat] = useState(ETAT_INITIAL);
  const changer = useCallback(m => setEtat(e => ({ ...e, ...m })), []);

  useEffect(() => { chargerDonnees().then(setT).catch(e => setErreur(e.message)); }, []);
  useEffect(() => {
    const f = () => changer({ page: pageDuLien() });
    window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (location.hash.replace(/^#\/?/, "") !== etat.page) history.replaceState(null, "", "#" + etat.page);
    const p = PAGES.find(x => x[0] === etat.page);
    document.title = `${p[1]} · لوحة متابعة مكتبة اقرأ معي`;
    // sur téléphone, le menu défile : on garde la page active visible
    const a = document.querySelector(".menu a.actif");
    if (a) a.scrollIntoView({ inline: "center", block: "nearest" });
  }, [etat.page]);
  useEffect(() => { if (T) document.body.dataset.pret = "oui"; }, [T]);

  const aller = page => { changer({ page, survol: null }); window.scrollTo(0, 0); };
  const Page = PAGES.find(p => p[0] === etat.page)[2];
  const nomCat = etat.categorie;

  return html`<${FournisseurInfo}>
    <header class="entete">
      <div class="entete-barre">
        <a class="logo" href="#synthese" onClick=${e => { e.preventDefault(); aller("synthese"); }} aria-label="اقرأ معي : الملخص">
          <img src="assets/logo.png" alt="شعار مكتبة اقرأ معي" width="100" height="40" /></a>
        <span class="nom-tableau">لوحة متابعة المكتبة</span>
      </div>
      <nav class="menu" aria-label="صفحات لوحة المتابعة">
        ${PAGES.map(([k, nom], i) => html`<a key=${k} href=${"#" + k} class=${etat.page === k ? "actif" : ""} aria-current=${etat.page === k ? "page" : null}
          onClick=${e => { e.preventDefault(); aller(k); }}><span class="num">${i + 1}</span>${nom}</a>`)}
      </nav>
    </header>
    ${(etat.categorie || etat.famille || etat.langue) && html`<div class="filtres-actifs" role="status">
      <span>التصفية الحالية، في كل الصفحات:</span>
      ${etat.famille && html`<button class="pastille active" onClick=${() => changer({ famille: null })}>العائلة: ${etat.famille} ×</button>`}
      ${nomCat && html`<button class="pastille active" onClick=${() => changer({ categorie: null })}>القسم: ${nomCat} ×</button>`}
      ${etat.langue && html`<button class="pastille active" onClick=${() => changer({ langue: null })}>اللغة: ${etat.langue} ×</button>`}
      <button class="lien" onClick=${() => changer({ famille: null, categorie: null, langue: null })}>إلغاء الكل</button>
    </div>`}
    <main id="contenu">
      ${erreur && html`<div class="erreur" role="alert"><b>تعذر تحميل البيانات.</b> ${erreur}<br/>
        افتحوا اللوحة عبر خادم (GitHub Pages، أو <code>python -m http.server</code>)، وتأكدوا من وجود ملفات <code>data/</code>.</div>`}
      ${!T && !erreur && html`<p class="chargement">جار تحميل البيانات…</p>`}
      ${T && html`<${Page} T=${T} etat=${etat} changer=${changer} aller=${aller} />`}
    </main>
    <footer class="pied">
      ${T && html`<p>المصدر: مكتبة اقرأ معي، نواكشوط · تاريخ البيانات: ${dateLongue(String(T.cles.date_donnees))} · الترخيص: CC BY 4.0
        · إعداد: ${AUTEURS}</p>`}
      <p class="petit">Tableau de bord de la bibliothèque Iqraa Ma3i · données CC BY 4.0 · <a href="tests.html">tests</a></p>
    </footer>
  <//>`;
}

ReactDOM.createRoot(document.getElementById("racine")).render(html`<${App} />`);
