// Page 6 · الفهرس · Le catalogue : où est ce livre ? (la page des bénévoles, sur téléphone)
// Recherche tolérante : sans hamza, sans voyelles, ى/ي et ة/ه confondus ; ou par la cote.
import { html, Carte, couleurFamille } from "../composants.js";
import { ent, nb } from "../format.js";
import { normaliser } from "../normaliser.js";

const { useMemo, useState, useEffect } = React;
const PAR_PAGE = 50;
const estCote = q => /^\d+(\.\d*)?$/.test(q.trim());

export function rechercher(cat, { saisie = "", saisieAuteur = "", famille, categorie, langue }) {
  const q = saisie.trim();
  let r = cat;
  if (famille) r = r.filter(d => d.famille_ar === famille);
  if (categorie) r = r.filter(d => d.categorie_ar === categorie);
  if (langue) r = r.filter(d => d.langue_ar === langue);
  if (q) {
    if (estCote(q)) {
      const exact = r.filter(d => d.book_id === q || d.id_unique === q);
      r = exact.length ? exact : r.filter(d => d.book_id.startsWith(q));
    } else {
      const mots = normaliser(q).split(" ").filter(Boolean);
      r = r.filter(d => mots.every(m => d.recherche.includes(m)));
    }
  }
  const qa = normaliser(saisieAuteur).split(" ").filter(Boolean);
  if (qa.length) r = r.filter(d => qa.every(m => d._auteur.includes(m)));
  return r;
}

export default function PageCatalogue({ T, etat, changer }) {
  const cat = useMemo(() => T.catalogue.map(d => (d._auteur = normaliser(d.author + " " + d.auteur_reference), d)), [T]);
  const [titre, setTitre] = useState(etat.saisie);
  const [auteur, setAuteur] = useState(etat.saisieAuteur);
  const [n, setN] = useState(PAR_PAGE);
  // recherche « en direct » pendant la frappe (le bouton بحث fait la même chose, comme sur le site)
  useEffect(() => { const t = setTimeout(() => changer({ saisie: titre, saisieAuteur: auteur }), 180); return () => clearTimeout(t); }, [titre, auteur]);
  useEffect(() => setN(PAR_PAGE), [etat.saisie, etat.saisieAuteur, etat.categorie, etat.famille, etat.langue]);
  const res = useMemo(() => rechercher(cat, etat), [cat, etat.saisie, etat.saisieAuteur, etat.famille, etat.categorie, etat.langue]);
  const familles = d3.groups(T.categories_usage, d => d.famille_ar).map(([f, v]) => [f, v.map(d => d.categorie_ar).sort((a, b) => a.localeCompare(b, "ar"))]);
  const langues = T.langues.map(l => l.langue_ar);
  const nbTitres = new Set(res.map(d => d.titre_oeuvre + "|" + d.volume)).size;
  const actif = etat.saisie || etat.saisieAuteur || etat.categorie || etat.famille || etat.langue;
  const soumettre = e => { e.preventDefault(); changer({ saisie: titre, saisieAuteur: auteur }); };
  const vider = () => { setTitre(""); setAuteur(""); changer({ saisie: "", saisieAuteur: "", categorie: null, famille: null, langue: null }); };

  return html`<div class="page">
    <div class="tete-page">
      <h1>الفهرس: ابحثوا عن كتاب بعنوانه أو مؤلفه أو رقم تصنيفه</h1>
      <p class="sous-page">اكتبوا بدون همزة ولا تشكيل: «اجاثا كريستى» تجد «أجاثا كريستي». رقم التصنيف (مثلا 810.12) يجد الكتاب مباشرة.</p>
    </div>
    <${Carte} classe="recherche">
      <form class="formulaire" onSubmit=${soumettre} role="search">
        <label>العنوان أو رقم التصنيف<input type="search" value=${titre} onInput=${e => setTitre(e.target.value)} placeholder="مثلا: الايام، أو 810.12" autocomplete="off" /></label>
        <label>المؤلف<input type="search" value=${auteur} onInput=${e => setAuteur(e.target.value)} placeholder="مثلا: طه حسين" autocomplete="off" /></label>
        <label>القسم<select value=${etat.categorie || ""} onChange=${e => changer({ categorie: e.target.value || null })}>
          <option value="">كل الأقسام</option>
          ${familles.map(([f, cs]) => html`<optgroup key=${f} label=${f}>${cs.map(c => html`<option key=${c} value=${c}>${c}</option>`)}</optgroup>`)}
        </select></label>
        <label>العائلة<select value=${etat.famille || ""} onChange=${e => changer({ famille: e.target.value || null })}>
          <option value="">كل العائلات</option>${familles.map(([f]) => html`<option key=${f} value=${f}>${f}</option>`)}
        </select></label>
        <label>اللغة<select value=${etat.langue || ""} onChange=${e => changer({ langue: e.target.value || null })}>
          <option value="">كل اللغات</option>${langues.map(l => html`<option key=${l} value=${l}>${l}</option>`)}
        </select></label>
        <div class="boutons"><button type="submit" class="bouton">بحث</button>
          ${actif && html`<button type="button" class="bouton secondaire" onClick=${vider}>مسح</button>`}</div>
      </form>
    <//>
    <${Carte}>
      <p class="compte-resultats" role="status" aria-live="polite">
        ${actif ? html`<b>${nb(res.length, "نسخ", "نسخة")}</b> (${nb(nbTitres, "عناوين", "عنوانا")})` : html`كل الفهرس: <b>${ent(res.length)}</b> نسخة`}
        ${res.length === 0 && html` · لا نتيجة. جربوا كلمة واحدة من العنوان، أو اسم المؤلف فقط.`}</p>
      ${res.length > 0 && html`<table class="tableau resultats">
        <thead><tr><th>رقم التصنيف</th><th>العنوان</th><th>المؤلف</th><th>القسم</th><th>نسخ العنوان</th></tr></thead>
        <tbody>${res.slice(0, n).map(d => html`<tr key=${d.id_unique}>
          <td data-l="رقم التصنيف" class="cote" dir="ltr">${d.book_id}</td>
          <td data-l="العنوان"><b>${d.title || "—"}</b>${d.a_verifier ? html` <span class="badge-alerte" title=${d.motif_ar}>تحتاج مراجعة</span>` : ""}</td>
          <td data-l="المؤلف">${d.auteur_reference || "—"}</td>
          <td data-l="القسم"><span class="puce" style=${{ background: couleurFamille(d.famille_ar) }}></span>${d.categorie_ar}</td>
          <td data-l="نسخ العنوان" class="num">${ent(d.exemplaires_du_titre)}</td>
        </tr>`)}</tbody>
      </table>`}
      ${res.length > n && html`<button class="bouton secondaire plus" onClick=${() => setN(n + PAR_PAGE * 2)}>عرض المزيد (${ent(res.length - n)} متبقية)</button>`}
    <//>
  </div>`;
}
