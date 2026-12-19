// Page 1 · الملخص · Synthèse : ce que contient la bibliothèque et comment elle est utilisée.
import { html, Carte, Tuile, C, useLargeur, useInfo } from "../composants.js";
import { ent, dec1, dec2, pct, nb, moisLong, dateLongue, pctEcart, prose } from "../format.js";
import { calculs } from "../calculs.js";

function Sparkline({ mois }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 600, H = 70, m = 6;
  // de droite à gauche : le premier mois à droite, le plus récent à gauche
  const x = d3.scaleLinear().domain([0, mois.length - 1]).range([L - m, m]);
  const y = d3.scaleLinear().domain([0, d3.max(mois, d => d.prets)]).range([H - 6, 8]);
  const complets = mois.filter(d => !d.mois_incomplet);
  const ligne = d3.line().x((d, i) => x(i)).y(d => y(d.prets));
  const iInc = mois.findIndex(d => d.mois_incomplet);
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} role="img" aria-label="الإعارات الشهرية">
    <path d=${ligne(complets)} fill="none" stroke=${C.petrole} stroke-width="2" />
    ${iInc >= 0 && html`<g>
      <line x1=${x(iInc - 1)} y1=${y(mois[iInc - 1].prets)} x2=${x(iInc)} y2=${y(mois[iInc].prets)} stroke=${C.alerte} stroke-width="2" stroke-dasharray="3 3" />
      <circle cx=${x(iInc)} cy=${y(mois[iInc].prets)} r="3.5" fill=${C.alerte} />
    </g>`}
    ${mois.map((d, i) => html`<rect key=${d.mois} x=${x(i) - (L / mois.length) / 2} y="0" width=${L / mois.length} height=${H} fill="transparent"
      onMouseMove=${e => info.montrer(e, html`<b>${moisLong(d.mois)}</b><br/>${ent(d.prets)} إعارة${d.mois_incomplet ? " (شهر غير مكتمل)" : ""}`)}
      onMouseLeave=${info.cacher} />`)}
  </svg>`}
  <div class="axe-texte"><span>${moisLong(mois[0].mois)}</span><span>${moisLong(mois[mois.length - 1].mois)} <span class="alerte">(غير مكتمل)</span></span></div>
  </div>`;
}

export default function PageSynthese({ T, aller }) {
  const c = calculs(T);
  const { k } = c;
  const hausse = c.m26 >= c.m25;
  const date = dateLongue(String(k.date_donnees));
  const faibles = c.cu.filter(d => d.prets_par_livre < 0.1);
  const zero = c.cu.filter(d => d.prets === 0);
  const p = c.premier;
  const titres3 = k.titres_3_exemplaires_plus;

  const conclusions = [
    html`<b>${prose(p.categorie_ar)}</b>: ${pct(p.part_fonds)} من الرصيد، لكنها ${pct(p.part_prets)} من الإعارات: القراء يطلبونها أكثر بكثير من مكانها في الرفوف.`,
    html`الإعارات ${hausse ? "ترتفع من جديد" : "تتراجع"} في 2026: <b>${dec1(c.m26)}</b> إعارة في الشهر مقابل ${dec1(c.m25)} في 2025${c.m24 > c.m26 ? html`، دون أن تعود بعد إلى مستوى 2024 (${dec1(c.m24)})` : ""}.`,
    html`<b>${nb(faibles.length, "أقسام", "قسما")}</b> تكاد لا تُعار (أقل من 0,1 إعارة لكل كتاب)${zero.length ? html`، منها ${zero.map(z => z.categorie_ar).join(" و")} (${ent(zero[0].livres)} كتابا) دون أي إعارة منذ يناير 2024` : ""}: رصيد يستحق المراجعة قبل أي شراء جديد.`,
  ];

  return html`<div class="page">
    <div class="tete-page">
      <h1>المكتبة في لمحة: ${hausse ? "الإعارات ترتفع من جديد في 2026" : "الإعارات تتراجع في 2026"}، و${prose(p.categorie_ar)} تقود الطلب</h1>
      <p class="sous-page">ماذا تضم مكتبة اقرأ معي، وكيف تُستخدم؟ البيانات حتى ${date}.</p>
    </div>

    <div class="tuiles">
      <${Tuile} grande ton="reponse" fleche=${hausse ? "↑" : "↓"} valeur=${dec1(c.m26)} libelle="إعارة في الشهر سنة 2026"
        contexte=${html`${pctEcart(c.m26, c.m25)} مقابل ${dec1(c.m25)} في 2025 · 2026 محسوبة حتى ${date}`} />
      <${Tuile} valeur=${ent(k.exemplaires)} libelle=${k && T.libelles.exemplaires} contexte=${`في ${nb(k.categories, "أقسام", "قسما")}، ${pct(k.part_arabe, 0)} منها بالعربية`} />
      <${Tuile} valeur=${ent(k.titres)} libelle="عنوانا مختلفا" contexte=${`منها ${ent(titres3)} عنوانا بثلاث نسخ أو أكثر`} />
      <${Tuile} valeur=${ent(c.totMois)} libelle="إعارة منذ يناير 2024" contexte=${`أي ${dec2(c.moy)} إعارة لكل كتاب في المتوسط`} />
      <${Tuile} valeur=${ent(k.auteurs)} libelle=${T.libelles.auteurs === "مؤلف" ? "مؤلفا" : T.libelles.auteurs} contexte="بعد توحيد طرق كتابة اسم المؤلف نفسه" />
      <${Tuile} ton="alerte" valeur=${ent(c.fiches)} libelle=${T.libelles.fiches_a_verifier} contexte=${html`أي ${pct(c.fiches / c.exemplaires)} من الفهرس · <a href="#qualite" onClick=${e => { e.preventDefault(); aller("qualite"); }}>القائمة</a>`} />
    </div>

    <div class="grille-2">
      <${Carte} titre="ثلاث خلاصات" classe="conclusions">
        <ol class="liste-conclusions">${conclusions.map((t, i) => html`<li key=${i}>${t}</li>`)}</ol>
      <//>
      <${Carte} titre=${`الإعارات الشهرية: ذروة في ${moisLong(c.record.mois)} (${ent(c.record.prets)})، ثم انتعاش في 2026`}
        sous=${`عدد الإعارات في كل شهر، من ${moisLong(T.prets_mois[0].mois)}. الشهر الأخير غير مكتمل (حتى ${date}).`}>
        <${Sparkline} mois=${T.prets_mois} />
        <p class="lien-page"><a href="#temps" onClick=${e => { e.preventDefault(); aller("temps"); }}>التفاصيل في صفحة «الإعارات عبر الزمن» ←</a></p>
      <//>
    </div>

    <${Carte} titre="عن هذه البيانات: المصدر وحدود القراءة" classe="encadre-limites">
      <ul class="limites">
        <li><b>المصدر:</b> مكتبة اقرأ معي الجمعوية، نواكشوط (الفهرس وسجل الإعارات). <b>تاريخ البيانات:</b> ${date}. <b>الترخيص:</b> CC BY 4.0.</li>
        <li><b>لا شيء عن المستعيرين:</b> لا نعرف من يستعير، ولا عمره، ولا عدد القراء المختلفين.</li>
        <li><b>الإعارات معروفة حسب القسم، لا حسب العنوان:</b> لا يمكن معرفة أكثر الكتب إعارة.</li>
        <li><b>سنة 2026 غير مكتملة</b> (حتى ${date}): نقارن السنوات بالمتوسط الشهري، لا بالمجموع.</li>
        <li><b>ثلاثة مجاميع للإعارات لا تتطابق:</b> ${ent(c.totMois)} حسب الأشهر والأيام، و${ent(c.totCat)} حسب الأقسام،
          و${ent(c.totDurees)} حسب مدة الإعارة. على الأرجح: ${ent(c.totMois - c.totCat)} إعارة لم يُعرف قسمها (كتاب حُذف من الفهرس أو رقم تصنيف لم يُقرأ)،
          و${ent(c.totMois - c.totDurees)} إعارة بلا تاريخ إرجاع (كتب لم تُرجع بعد، أو لم يُسجل إرجاعها). لذلك لا نجمع هذه الأرقام معا.</li>
      </ul>
    <//>
  </div>`;
}
