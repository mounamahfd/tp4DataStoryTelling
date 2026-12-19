// Page 7 · الجودة · La qualité du catalogue : que doivent corriger les bénévoles ?
import { html, Carte, BarresH, Tuile, C, SEQ, useLargeur, useInfo, garde, exporterCSV, tronquer } from "../composants.js";
import { ent, pct, nb } from "../format.js";

const { useState } = React;

const REGLES_AR = {
  "R1 artefact ضمان مال": "حذف كلمة «ضمان» الدخيلة (خطأ نسخ متكرر)",
  "R2 espaces": "حذف المسافات الزائدة",
  "R3 auteur fictif vidé": "حذف مؤلف وهمي (نقاط أو شرطات فقط)",
};
const CHAMP_AR = { title: "العنوان", author: "المؤلف" };

function Chaleur({ lignes, motifs, etat, changer }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L0 = l || 700, lib = Math.min(170, L0 * 0.34), h = 24, haut = 70;
  const cw = Math.max(40, Math.min(96, (L0 - lib - 8) / motifs.length));
  const L = Math.max(L0, lib + 8 + cw * motifs.length);
  const max = d3.max(lignes, r => d3.max(motifs, m => r[m[0]])) || 1;
  const coul = d3.scaleQuantize().domain([1, max]).range(SEQ.slice(1));
  return html`<div ref=${ref} class="graphe defile">${l > 0 && html`<svg width=${L} height=${haut + lignes.length * h + 4} direction="rtl" role="img" aria-label="البطاقات حسب القسم والسبب">
    ${motifs.map((m, j) => html`<text key=${m[0]} x=${L - lib - 8 - j * cw - cw / 2} y=${haut - 8} class="tres-petit" text-anchor="middle">
      ${m[1].split(" ").reduce((acc, w) => { const last = acc[acc.length - 1]; if (last && (last + " " + w).length <= 11) acc[acc.length - 1] = last + " " + w; else acc.push(w); return acc; }, [])
        .map((t, k, arr) => html`<tspan key=${k} x=${L - lib - 8 - j * cw - cw / 2} dy=${k === 0 ? -(arr.length - 1) * 11 : 11}>${t}</tspan>`)}</text>`)}
    ${lignes.map((r, i) => {
      const y = haut + i * h, g_ = garde(etat, r.categorie_ar, r.famille);
      return html`<g key=${r.categorie_ar} class=${g_ ? "" : "estompe"} style=${{ cursor: "pointer" }} onClick=${() => changer({ categorie: etat.categorie === r.categorie_ar ? null : r.categorie_ar })}>
        <text x=${L - 2} y=${y + h / 2} dy="0.35em" class="lib-barre" text-anchor="start">${tronquer(r.categorie_ar, lib)}</text>
        ${motifs.map((m, j) => { const v = r[m[0]]; return html`<g key=${m[0]}
          onMouseMove=${e => info.montrer(e, html`<b>${r.categorie_ar}</b><br/>${m[1]}: ${ent(v)}`)} onMouseLeave=${info.cacher}>
          <rect x=${L - lib - 8 - (j + 1) * cw + 1} y=${y + 1} width=${cw - 2} height=${h - 2} rx="2" fill=${v ? coul(v) : "#fff"} stroke=${v ? "none" : C.bord} />
          ${v > 0 && html`<text x=${L - lib - 8 - j * cw - cw / 2} y=${y + h / 2} dy="0.35em" text-anchor="middle" class="petit" style=${{ fill: v > max / 2 ? "#fff" : C.texte }}>${v}</text>`}
        </g>`; })}
      </g>`;
    })}
  </svg>`}</div>`;
}

export default function PageQualite({ T, etat, changer }) {
  const [motif, setMotif] = useState(null);
  const an = T.anomalies;
  const tot = T.catalogue.length;
  const famDe = Object.fromEntries(T.categories_usage.map(d => [d.categorie_ar, d.famille_ar]));
  const parMotif = d3.rollups(an, v => v.length, d => d.motif_ar).map(([m, n]) => ({ m, n })).sort((a, b) => b.n - a.n);
  const motifsFr = T.anomalies_par_categorie.columns.filter(c => c !== "categorie_ar" && c !== "aucune");
  const nomAr = Object.fromEntries(an.map(d => [d.motif_verification, d.motif_ar]));
  const motifs = motifsFr.map(m => [m, nomAr[m] || m]).sort((a, b) => d3.sum(T.anomalies_par_categorie, r => r[b[0]]) - d3.sum(T.anomalies_par_categorie, r => r[a[0]]));
  const lignes = T.anomalies_par_categorie.map(r => ({ ...r, famille: famDe[r.categorie_ar], total: d3.sum(motifsFr, m => r[m]) }))
    .filter(r => r.total > 0).sort((a, b) => b.total - a.total);
  const liste = an.filter(d => garde(etat, d.categorie_ar, famDe[d.categorie_ar]) && (!motif || d.motif_ar === motif));
  const p1 = parMotif[0];
  const c1 = lignes[0];
  const exporter = () => exporterCSV(`بطاقات_للمراجعة_${new Date().toISOString().slice(0, 10)}.csv`, liste,
    [["id_unique", "رقم التصنيف"], ["categorie_ar", "القسم"], ["motif_ar", "السبب"], ["title", "العنوان"], ["author", "المؤلف"]]);

  return html`<div class="page">
    <div class="tete-page">
      <h1>${nb(an.length, "بطاقات", "بطاقة")} تحتاج مراجعة${p1 ? `، ${pct(p1.n / an.length, 0)} منها لأن «${p1.m}»` : ""}</h1>
      <p class="sous-page">ما الذي يجب على المتطوعين تصحيحه في الفهرس؟ هذه البطاقات لم تُصحَّح آليا لأن الصواب لا يمكن التحقق منه دون الرجوع إلى الكتاب.</p>
    </div>
    <div class="grille-3">
      <${Tuile} ton="alerte" valeur=${ent(an.length)} libelle="بطاقة تحتاج مراجعة" contexte=${`أي ${pct(an.length / tot)} من ${ent(tot)} نسخة في الفهرس`} />
      <${Carte} titre=${p1 ? `«${p1.m}» أول سبب: ${nb(p1.n, "بطاقات", "بطاقة")} من ${ent(an.length)}` : "لا بطاقة للمراجعة"} sous="عدد البطاقات حسب سبب المراجعة. اضغطوا على سبب لتصفية القائمة أدناه." classe="etendu">
        <div class="pastilles">${parMotif.map(d => html`<button key=${d.m} class=${"pastille" + (motif === d.m ? " active" : "")} aria-pressed=${motif === d.m} onClick=${() => setMotif(motif === d.m ? null : d.m)}>${d.m} · ${ent(d.n)}</button>`)}</div>
        <${BarresH} fmt=${ent} hauteur=${26} alerte donnees=${parMotif.map(d => ({ cle: d.m, libelle: d.m, valeur: d.n, texteValeur: `${ent(d.n)} (${pct(d.n / an.length, 0)})` }))} />
      <//>
    </div>
    <${Carte} titre=${c1 ? `${c1.categorie_ar} تضم أكبر عدد من البطاقات للمراجعة: ${ent(c1.total)}` : "البطاقات حسب القسم"}
      sous="عدد البطاقات حسب القسم (صفوف) وسبب المراجعة (أعمدة). الأقسام التي ليس فيها أي بطاقة لا تظهر. اضغطوا على قسم لتصفية القائمة.">
      <${Chaleur} lignes=${lignes} motifs=${motifs} etat=${etat} changer=${changer} />
    <//>
    <${Carte} titre="قائمة البطاقات التي تحتاج مراجعة" sous="القائمة تتبع السبب والقسم المختارين. يمكن تنزيلها لملء التصحيحات في جدول.">
      <div class="barre-outils">
        <span class="compte">${nb(liste.length, "بطاقات", "بطاقة")}${motif ? ` · السبب: ${motif}` : ""}${etat.categorie ? ` · القسم: ${etat.categorie}` : ""}</span>
        <button class="bouton" onClick=${exporter}>تنزيل القائمة (CSV)</button>
      </div>
      <div class="tableau-defile haut"><table class="tableau resultats">
        <thead><tr><th>رقم التصنيف</th><th>القسم</th><th>السبب</th><th>العنوان</th><th>المؤلف</th></tr></thead>
        <tbody>${liste.map(d => html`<tr key=${d.id_unique}>
          <td data-l="رقم التصنيف" class="cote" dir="ltr">${d.id_unique}</td><td data-l="القسم">${d.categorie_ar}</td>
          <td data-l="السبب" class="alerte">${d.motif_ar}</td><td data-l="العنوان">${d.title || "—"}</td><td data-l="المؤلف">${d.author || "—"}</td></tr>`)}</tbody>
      </table></div>
    <//>
    <${Carte} titre=${`${nb(T.journal_nettoyage.length, "تصحيحات", "تصحيحا")} آليا فقط، لأنها آمنة`}
      sous="ما صححه برنامج التحضير (prep.py) تلقائيا: الخطأ الأصلي، والقيمة بعد التصحيح، والقاعدة."
      note="أما الأخطاء التي تحتاج حكما بشريا (مؤلف لا يطابق العنوان، رقم تصنيف مكرر…) فلم تُصحح: هي القائمة أعلاه.">
      <div class="tableau-defile"><table class="tableau resultats">
        <thead><tr><th>رقم التصنيف</th><th>الخانة</th><th>قبل</th><th>بعد</th><th>القاعدة</th></tr></thead>
        <tbody>${T.journal_nettoyage.map((d, i) => html`<tr key=${i}>
          <td data-l="رقم التصنيف" class="cote" dir="ltr">${d.book_id}</td><td data-l="الخانة">${CHAMP_AR[d.champ] || d.champ}</td>
          <td data-l="قبل"><del>${d.avant || "(فارغ)"}</del></td><td data-l="بعد">${d.apres || "(فارغ)"}</td><td data-l="القاعدة">${REGLES_AR[d.regle] || d.regle}</td></tr>`)}</tbody>
      </table></div>
    <//>
  </div>`;
}
