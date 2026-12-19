// Page 2 · الرصيد · Le fonds : de quoi est fait le fonds ?
// Comptes faits sur le catalogue (catalogue.csv) : ils suivent books.csv à chaque mise à jour.
import { html, Carte, BarresH, LegendeFamilles, couleurFamille, C } from "../composants.js";
import { ent, pct, nb, prose } from "../format.js";

export default function PageFonds({ T, etat, changer }) {
  const cat = T.catalogue;
  const total = cat.length;
  const parCat = d3.rollups(cat, v => ({ n: v.length, famille: v[0].famille_ar }), d => d.categorie_ar)
    .map(([c, v]) => ({ cat: c, ...v })).sort((a, b) => b.n - a.n);
  const parFam = d3.rollups(cat, v => v.length, d => d.famille_ar).map(([f, n]) => ({ f, n })).sort((a, b) => b.n - a.n);
  const familles = parFam.map(d => d.f);
  const premier = parCat[0], f1 = parFam[0], f2 = parFam[1];
  const langues = T.langues;
  const auteurs = [...T.auteurs_top].sort((a, b) => b.titres - a.titres || b.exemplaires - a.exemplaires).slice(0, 15);
  const varies = auteurs.filter(a => a.ecritures.split(" | ").length > 1);

  return html`<div class="page">
    <div class="tete-page">
      <h1>الرصيد: ${ent(total)} نسخة، ${pct(f1.n / total, 0)} منها في عائلة «${f1.f}»</h1>
      <p class="sous-page">من أي كتب يتكون رصيد المكتبة؟ اضغطوا على قسم أو عائلة لتصفية كل الصفحات.</p>
    </div>
    <${LegendeFamilles} familles=${familles} etat=${etat} changer=${changer} />
    <div class="grille-2 large-droite">
      <${Carte} titre=${`${prose(premier.cat)} أكبر قسم بفارق كبير: ${ent(premier.n)} نسخة، أي ${pct(premier.n / total, 0)} من الرصيد`}
        sous=${`عدد النسخ في كل قسم من الأقسام الـ${parCat.length}، مرتبة تنازليا. اللون والاسم بعد الرقم يدلان على العائلة.`}>
        <${BarresH} etat=${etat} changer=${changer} fmt=${ent} hauteur=${21}
          donnees=${parCat.map(d => ({ cle: d.cat, cat: d.cat, famille: d.famille, libelle: d.cat, valeur: d.n, couleur: couleurFamille(d.famille), suffixe: d.famille,
            info: html`<b>${d.cat}</b><br/>${ent(d.n)} نسخة (${pct(d.n / total)} من الرصيد)<br/>العائلة: ${d.famille}` }))} />
      <//>
      <div class="pile">
        <${Carte} titre=${`${f1.f} و${f2.f}: أكثر من نصف الرصيد (${pct((f1.n + f2.n) / total, 0)})`}
          sous="عدد النسخ في كل عائلة من العائلات الست.">
          <${BarresH} fmt=${ent} hauteur=${26}
            donnees=${parFam.map(d => ({ cle: d.f, libelle: d.f, valeur: d.n, couleur: couleurFamille(d.f), texteValeur: `${ent(d.n)} (${pct(d.n / total, 0)})`,
              famille: d.f }))}
            etat=${{ ...etat, categorie: null }} changer=${() => {}} />
          <p class="petit">اضغطوا على اسم العائلة في الأعلى لتصفية الصفحات.</p>
        <//>
        <${Carte} titre=${`${pct(langues[0].part, 0)} من الكتب ${langues[0].langue_ar === "العربية" ? "بالعربية" : langues[0].langue_ar}، والفرنسية ثانية بفارق بعيد (${pct((langues.find(l => l.langue === "fr") || { part: 0 }).part, 0)})`}
          sous="عدد النسخ حسب لغة العنوان.">
          <${BarresH} fmt=${ent} hauteur=${26}
            accent=${d => d.cle === langues[0].langue}
            donnees=${langues.map(l => ({ cle: l.langue, libelle: l.langue_ar, valeur: l.livres, texteValeur: `${ent(l.livres)} (${pct(l.part)})` }))} />
          <p class="note">اللغة مستنتجة من حروف العنوان، ومن رقم التصنيف للكتب الفرنسية (410) والإنجليزية (420).</p>
        <//>
      </div>
    </div>
    <${Carte} titre=${`${auteurs[0].auteur_reference} أكثر المؤلفين حضورا: ${nb(auteurs[0].titres, "عناوين", "عنوانا")} في ${nb(auteurs[0].exemplaires, "نسخ", "نسخة")}`}
      sous="المؤلفون الخمسة عشر الأكثر حضورا، بعدد العناوين المختلفة (والنسخ في التلميح)."
      note=${html`جُمعت طرق الكتابة المختلفة لاسم المؤلف نفسه (${varies.length} من المؤلفين الخمسة عشر)، مثلا:
        ${varies.slice(0, 2).map(a => html`<span key=${a.auteur_reference}><b>${a.auteur_reference}</b> = ${a.ecritures.split(" | ").filter(e => e !== a.auteur_reference).slice(0, 4).join("، ")}. </span>`)}
        البطاقات التي تحتاج مراجعة لا تُحسب هنا.`}>
      <${BarresH} fmt=${ent} hauteur=${22} accent=${(d) => d.cle === auteurs[0].auteur_reference}
        donnees=${auteurs.map(a => ({ cle: a.auteur_reference, libelle: a.auteur_reference, valeur: a.titres,
          texteValeur: nb(a.titres, "عناوين", "عنوانا"), suffixe: a.categorie_principale,
          info: html`<b>${a.auteur_reference}</b><br/>${nb(a.titres, "عناوين", "عنوانا")}، ${nb(a.exemplaires, "نسخ", "نسخة")}<br/>القسم الرئيسي: ${a.categorie_principale}<br/>طرق الكتابة: ${a.ecritures}` }))} />
    <//>
  </div>`;
}
