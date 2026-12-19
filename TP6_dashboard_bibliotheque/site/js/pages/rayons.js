// Page 5 · الرفوف · Les rayons : que retirer, que compléter ?
import { html, Carte, BarresH, C, garde, useInfo } from "../composants.js";
import { ent, pct, nb } from "../format.js";
import { normaliser } from "../normaliser.js";

const { useState } = React;

const plageCotes = s => { const c = s.split(" "); return c.length > 2 ? `${c[0]} … ${c[c.length - 1]}` : c.join(" ، "); };

export default function PageRayons({ T, etat, changer }) {
  const [toutes, setToutes] = useState(false);
  const info = useInfo();
  // regroupement par titre NORMALISÉ (comme la recherche) : « البؤساء » et « البوساء » sont le même titre
  const ex = d3.rollups(T.exemplaires, v => ({ ...v.sort((a, b) => b.exemplaires - a.exemplaires)[0], exemplaires: d3.sum(v, d => d.exemplaires),
      cotes: v.map(d => d.cotes).join(" "), ecritures: [...new Set(v.map(d => d.titre_oeuvre))] }),
    d => normaliser(d.titre_oeuvre) + "|" + d.volume + "|" + d.categorie_ar)
    .map(([, d]) => d).filter(d => d.exemplaires >= 3).sort((a, b) => b.exemplaires - a.exemplaires);
  const exF = ex.filter(d => garde(etat, d.categorie_ar, (T.categories_usage.find(c => c.categorie_ar === d.categorie_ar) || {}).famille_ar));
  const dist = T.exemplaires_distribution;
  const totTitres = d3.sum(dist, d => d.titres);
  const un = dist.find(d => d.exemplaires === "1") || { titres: 0 };
  const trois = d3.sum(dist.filter(d => !["1", "2"].includes(d.exemplaires)), d => d.titres);
  const famDe = c => (T.categories_usage.find(x => x.categorie_ar === c) || {}).famille_ar;
  const series = T.series.filter(s => garde(etat, s.categorie_ar, famDe(s.categorie_ar)));
  const incompletes = T.series.filter(s => !s.complete);
  const aff = (toutes ? series : series.filter(s => !s.complete)).sort((a, b) => b.nb_manquants - a.nb_manquants || a.titre_oeuvre.localeCompare(b.titre_oeuvre, "ar"));
  const top = ex[0];

  return html`<div class="page">
    <div class="tete-page">
      <h1>الرفوف: ${nb(ex.length, "عناوين", "عنوانا")} بثلاث نسخ أو أكثر، و${nb(incompletes.length, "سلاسل ناقصة", "سلسلة ناقصة")}</h1>
      <p class="sous-page">ما الذي يمكن تخفيفه من الرفوف، وما الذي يجب إكماله؟ القوائم تتبع تصفية القسم والعائلة.</p>
    </div>
    <div class="grille-2 large-droite">
      <${Carte} titre=${top ? `«${top.titre_oeuvre}» في ${nb(top.exemplaires, "نسخ", "نسخة")}: أكثر عنوان مكرر في الرفوف` : "لا عنوان بثلاث نسخ أو أكثر"}
        sous=${`العناوين التي لها 3 نسخ أو أكثر (${ent(exF.length)} عنوانا${exF.length !== ex.length ? " بعد التصفية" : ""}). أرقام التصنيف بعد الرقم.`}
        note="عدد كبير من النسخ لا يعني فائضا بالضرورة: الإعارات غير معروفة حسب العنوان. يُنصح بمقارنته مع الطلب الفعلي في المكتبة قبل إخراج أي نسخة.">
        <div class="defile-v">
          <${BarresH} etat=${etat} changer=${changer} fmt=${ent} hauteur=${22} accent=${d => d.cle === (top && top.titre_oeuvre + top.volume + top.categorie_ar)}
            donnees=${exF.map(d => ({ cle: d.titre_oeuvre + d.volume + d.categorie_ar, cat: d.categorie_ar, famille: famDe(d.categorie_ar),
              libelle: d.titre_oeuvre + (d.volume ? ` (ج ${d.volume})` : ""), valeur: d.exemplaires, suffixe: plageCotes(d.cotes),
              info: html`<b>${d.titre_oeuvre}${d.volume ? ` (ج ${d.volume})` : ""}</b>${d.ecritures.length > 1 ? html`<br/>كُتب أيضا: ${d.ecritures.join("، ")}` : ""}<br/>${d.auteur || ""}<br/>${d.categorie_ar} · ${ent(d.exemplaires)} نسخ<br/>أرقام التصنيف: ${d.cotes}` }))} />
        </div>
      <//>
      <${Carte} titre=${`${pct(un.titres / totTitres, 0)} من العناوين بنسخة واحدة؛ ${nb(trois, "عناوين", "عنوانا")} فقط بثلاث نسخ أو أكثر`}
        sous="عدد العناوين حسب عدد نسخها في المكتبة.">
        <${BarresH} fmt=${ent} hauteur=${30} accent=${d => !["1", "2"].includes(d.cle)}
          donnees=${dist.map(d => ({ cle: d.exemplaires, libelle: d.exemplaires === "1" ? "نسخة واحدة" : d.exemplaires === "2" ? "نسختان" : d.exemplaires === "5 et plus" ? "5 نسخ أو أكثر" : `${d.exemplaires} نسخ`,
            valeur: d.titres, texteValeur: `${ent(d.titres)} (${pct(d.titres / totTitres)})` }))} />
      <//>
    </div>
    <${Carte} titre=${`${nb(incompletes.length, "سلاسل", "سلسلة")} من ${nb(T.series.length, "سلاسل", "سلسلة")} ينقصها جزء أو أكثر؛ «${incompletes[0] ? incompletes[0].titre_oeuvre : ""}» ينقصها ${incompletes[0] ? nb(incompletes[0].nb_manquants, "أجزاء", "جزءا") : ""}`}
      sous="لكل عمل في عدة أجزاء: مربع لكل جزء، من الجزء 1 (يمينا) إلى آخر جزء موجود. المربع الممتلئ = موجود، المربع الأحمر الفارغ = ناقص."
      note="الأجزاء الناقصة محسوبة حتى آخر جزء موجود في المكتبة: إذا كانت السلسلة أطول، فقد تنقصها أجزاء أخرى. هذه القائمة تصلح لطلب الهبات.">
      <div class="barre-outils">
        <label><input type="checkbox" checked=${toutes} onChange=${e => setToutes(e.target.checked)} /> عرض السلاسل المكتملة أيضا</label>
        <span class="compte">${ent(aff.length)} سلسلة معروضة</span>
      </div>
      <div class="tableau-defile"><table class="tableau series">
        <thead><tr><th>العمل</th><th>القسم</th><th>الأجزاء (1 ← آخر جزء)</th><th>الناقصة</th></tr></thead>
        <tbody>${aff.map(s => {
          const pres = new Set(s.volumes_presents.split(" ").map(Number));
          return html`<tr key=${s.titre_oeuvre + s.categorie_ar}>
            <td><b>${s.titre_oeuvre}</b><div class="doux petit">${s.auteur || ""}</div></td>
            <td><button class="pastille" onClick=${() => changer({ categorie: etat.categorie === s.categorie_ar ? null : s.categorie_ar })}>${s.categorie_ar}</button></td>
            <td><div class="cases" aria-label=${`الموجود: ${s.volumes_presents}؛ الناقص: ${s.volumes_manquants || "لا شيء"}`}>
              ${d3.range(1, s.dernier + 1).map(i => html`<span key=${i} class=${"case " + (pres.has(i) ? "pleine" : "vide")} title=${`الجزء ${i}: ${pres.has(i) ? "موجود" : "ناقص"}`}>${i}</span>`)}
            </div></td>
            <td class=${s.volumes_manquants ? "alerte" : ""}>${s.volumes_manquants ? s.volumes_manquants.split(" ").join("، ") : "مكتملة"}</td>
          </tr>`;
        })}</tbody>
      </table></div>
    <//>
  </div>`;
}
