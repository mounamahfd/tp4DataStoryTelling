// Page 4 · الإعارات عبر الزمن : la fréquentation monte-t-elle, quand prête-t-on, combien de temps ?
// Le temps va de droite à gauche (sens de lecture arabe) : le mois le plus ancien à droite.
import { html, Carte, C, SEQ, useLargeur, useInfo } from "../composants.js";
import { ent, dec1, dec2, pct, moisLong, dateLongue, MOIS_AR, nb } from "../format.js";
import { calculs } from "../calculs.js";

// --------------------------------------------------------- série mensuelle + moyenne sur 3 mois
function SerieMensuelle({ mois, record, creux }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 800, H = 280, m = { h: 34, b: 34, d: 40, g: 8 };
  const x = d3.scaleBand().domain(mois.map(d => d.mois)).range([L - m.d, m.g]).padding(0.18);
  const y = d3.scaleLinear().domain([0, d3.max(mois, d => d.prets) * 1.12]).nice().range([H - m.b, m.h]);
  const cx = d => x(d.mois) + x.bandwidth() / 2;
  const moy = mois.filter(d => d.moyenne_3_mois != null && !d.mois_incomplet);
  const inc = mois.find(d => d.mois_incomplet);
  const ann = (d, texte, dy) => html`<g class="annotation">
    <line x1=${cx(d)} x2=${cx(d)} y1=${y(d.prets) - 3} y2=${y(d.prets) + dy + 4} stroke=${C.texte} />
    <text x=${cx(d)} y=${y(d.prets) + dy} text-anchor="middle" class="annot">${texte}</text></g>`;
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} direction="rtl" role="img" aria-label="الإعارات الشهرية">
    ${y.ticks(4).map(t => html`<g key=${t}><line x1=${m.g} x2=${L - m.d} y1=${y(t)} y2=${y(t)} stroke=${C.grille} />
      <text x=${L - m.d + 6} y=${y(t)} dy="0.35em" class="petit doux" text-anchor="start" direction="ltr">${ent(t)}</text></g>`)}
    ${mois.map(d => html`<rect key=${d.mois} x=${x(d.mois)} y=${y(d.prets)} width=${x.bandwidth()} height=${y(0) - y(d.prets)}
      fill=${d.mois_incomplet ? C.alerte : C.clair}
      onMouseMove=${e => info.montrer(e, html`<b>${moisLong(d.mois)}</b><br/>${ent(d.prets)} إعارة<br/>متوسط 3 أشهر: ${dec1(d.moyenne_3_mois)}${d.mois_incomplet ? html`<br/><b>شهر غير مكتمل</b>` : ""}`)}
      onMouseLeave=${info.cacher} />`)}
    <path d=${d3.line().x(cx).y(d => y(d.moyenne_3_mois))(moy)} fill="none" stroke=${C.petrole} stroke-width="2.5" />
    ${(() => { const d = moy[Math.floor(moy.length * 0.45)]; return html`<text x=${cx(d)} y=${y(d.moyenne_3_mois) - 12} class="annot petrole" text-anchor="middle" style=${{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 3 }}>متوسط 3 أشهر</text>`; })()}
    ${ann(record, `الذروة: ${ent(record.prets)} (${moisLong(record.mois)})`, -12)}
    ${ann(creux, `أدنى شهر: ${ent(creux.prets)} (${moisLong(creux.mois)})`, -(y(creux.prets) - y(d3.max(mois, d => d.prets)) * 0 - m.h - 40))}
    ${inc && html`<text x=${cx(inc)} y=${y(inc.prets) - 8} class="annot alerte" text-anchor="end">غير مكتمل</text>`}
    ${mois.filter(d => d.mois_num === 1 || d === mois[0]).map(d => html`<text key=${d.mois} x=${x(d.mois) + x.bandwidth()} y=${H - m.b + 16} class="petit" text-anchor="start">${d.mois.slice(0, 4)}</text>`)}
    ${mois.map(d => html`<text key=${"m" + d.mois} x=${cx(d)} y=${H - m.b + 30} class="tres-petit doux" text-anchor="middle">${L > 640 ? d.mois_ar.slice(0, 3) : ""}</text>`)}
  </svg>`}</div>`;
}

// --------------------------------------------------------- une ligne par année
function LignesAnnees({ mois }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 600, H = 250, m = { h: 18, b: 28, d: 36, g: 52 };
  const annees = [...new Set(mois.map(d => d.annee))];
  const x = d3.scalePoint().domain(d3.range(1, 13)).range([L - m.d, m.g]);
  const y = d3.scaleLinear().domain([0, d3.max(mois, d => d.prets) * 1.08]).nice().range([H - m.b, m.h]);
  const derniere = annees[annees.length - 1];
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} direction="rtl" role="img">
    ${y.ticks(4).map(t => html`<g key=${t}><line x1=${m.g} x2=${L - m.d} y1=${y(t)} y2=${y(t)} stroke=${C.grille} />
      <text x=${L - m.d + 6} y=${y(t)} dy="0.35em" class="petit doux" text-anchor="start">${ent(t)}</text></g>`)}
    ${d3.range(1, 13).map(i => html`<text key=${i} x=${x(i)} y=${H - 8} class="tres-petit doux" text-anchor="middle">${L > 520 ? MOIS_AR[i - 1] : i}</text>`)}
    ${annees.map(a => {
      const v = mois.filter(d => d.annee === a);
      const comp = v.filter(d => !d.mois_incomplet), inc = v.find(d => d.mois_incomplet);
      const coul = a === derniere ? C.petrole : a === annees[0] ? "#9fb3c0" : C.clair;
      const fin = comp[comp.length - 1];
      return html`<g key=${a}>
        <path d=${d3.line().x(d => x(d.mois_num)).y(d => y(d.prets))(comp)} fill="none" stroke=${coul} stroke-width=${a === derniere ? 3 : 2.2} />
        ${inc && html`<line x1=${x(fin.mois_num)} y1=${y(fin.prets)} x2=${x(inc.mois_num)} y2=${y(inc.prets)} stroke=${C.alerte} stroke-width="2" stroke-dasharray="3 3" />`}
        ${inc && html`<circle cx=${x(inc.mois_num)} cy=${y(inc.prets)} r="3.5" fill=${C.alerte} />`}
        ${v.map(d => html`<circle key=${d.mois} cx=${x(d.mois_num)} cy=${y(d.prets)} r="7" fill="transparent"
          onMouseMove=${e => info.montrer(e, html`<b>${moisLong(d.mois)}</b><br/>${ent(d.prets)} إعارة${d.mois_incomplet ? " (غير مكتمل)" : ""}`)} onMouseLeave=${info.cacher} />`)}
        <text x=${x((inc || fin).mois_num) - 8} y=${y((inc || fin).prets)} dy="0.35em" class=${"annot" + (a === derniere ? " petrole" : "")} text-anchor="start">${a}</text>
      </g>`;
    })}
  </svg>`}</div>`;
}

// --------------------------------------------------------- calendrier
function Calendrier({ jours }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const ORDRE = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const max = d3.max(jours, d => d.prets);
  const coul = d3.scaleQuantize().domain([1, max]).range(SEQ.slice(1));
  const annees = [...new Set(jours.map(d => d.annee))];
  const cell = Math.max(8, Math.min(14, Math.floor(((l || 800) - 70) / 54)));
  const W = 70 + 54 * cell, Hy = 8 * cell + 22;
  // semaine commençant le samedi (comme le rythme de la semaine) : colonne = n° de semaine dans l'année
  const col = d => {
    const dt = new Date(d.date + "T00:00:00Z"), debut = new Date(Date.UTC(d.annee, 0, 1));
    const decal = (debut.getUTCDay() + 1) % 7; // samedi = 0
    return Math.floor(((dt - debut) / 864e5 + decal) / 7);
  };
  const ligne = d => (new Date(d.date + "T00:00:00Z").getUTCDay() + 1) % 7;
  return html`<div ref=${ref} class="graphe defile">${l > 0 && html`
    <svg width=${W} height=${annees.length * Hy + 30} direction="rtl" role="img" aria-label="تقويم الإعارات اليومية">
      ${annees.map((a, k) => html`<g key=${a} transform=${`translate(0,${k * Hy})`}>
        <text x=${W - 2} y=${12} class="annot" text-anchor="start">${a}</text>
        ${ORDRE.map((j, i) => (i % 2 === 0) && html`<text key=${j} x=${W - 2} y=${18 + i * cell + cell / 2} dy="0.35em" class="tres-petit doux" text-anchor="start">${j}</text>`)}
        ${jours.filter(d => d.annee === a).map(d => {
          const xx = W - 64 - (col(d) + 1) * cell, yy = 18 + ligne(d) * cell;
          return html`<rect key=${d.date} x=${xx} y=${yy} width=${cell - 1.5} height=${cell - 1.5} rx="1.5"
            fill=${d.prets === 0 ? "#fff" : coul(d.prets)} stroke=${d.prets === 0 ? "#c3ccd6" : "none"} stroke-width="0.8"
            onMouseMove=${e => info.montrer(e, html`<b>${d.jour_ar} ${dateLongue(d.date)}</b><br/>${d.prets === 0 ? "لا إعارة" : `${ent(d.prets)} إعارة`}`)} onMouseLeave=${info.cacher} />`;
        })}
        ${d3.range(12).map(mo => { const d0 = { date: `${a}-${String(mo + 1).padStart(2, "0")}-01`, annee: a };
          return html`<text key=${mo} x=${W - 64 - col(d0) * cell} y=${18 + 7 * cell + 11} class="tres-petit doux" text-anchor="start">${MOIS_AR[mo]}</text>`; })}
      </g>`)}
      <g transform=${`translate(${W - 64},${annees.length * Hy + 8})`}>
        <rect x="-12" y="0" width="11" height="11" fill="#fff" stroke="#c3ccd6" /><text x="-16" y="9" class="tres-petit" text-anchor="start">لا إعارة</text>
        ${SEQ.slice(1).map((c_, i) => html`<rect key=${i} x=${-90 - i * 13} y="0" width="11" height="11" fill=${c_} />`)}
        <text x=${-90 - 4 * 13 - 4} y="9" class="tres-petit" text-anchor="start">← أكثر (حتى ${ent(max)} في اليوم)</text>
      </g>
    </svg>`}</div>`;
}

// --------------------------------------------------------- barres verticales de droite à gauche (jours, durées)
function BarresV({ donnees, H = 220, accent, motif, fmt = ent, etiquette, annotations = [], lignes = [], axeY = true }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 600, m = { h: 26, b: 34, d: axeY ? 34 : 6, g: 6 };
  const x = d3.scaleBand().domain(donnees.map(d => d.cle)).range([L - m.d, m.g]).padding(donnees.length > 30 ? 0.12 : 0.25);
  const y = d3.scaleLinear().domain([0, d3.max(donnees, d => d.valeur) * 1.15]).nice().range([H - m.b, m.h]);
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} direction="rtl" role="img">
    <defs><pattern id="hachures" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
      <rect width="5" height="5" fill=${C.petrole} /><line x1="0" y1="0" x2="0" y2="5" stroke="#fff" stroke-width="2" /></pattern></defs>
    ${axeY && y.ticks(4).map(t => html`<g key=${t}><line x1=${m.g} x2=${L - m.d} y1=${y(t)} y2=${y(t)} stroke=${C.grille} />
      <text x=${L - m.d + 5} y=${y(t)} dy="0.35em" class="petit doux" text-anchor="start">${fmt(t)}</text></g>`)}
    ${donnees.map(d => html`<g key=${d.cle}>
      <rect x=${x(d.cle)} y=${y(d.valeur)} width=${x.bandwidth()} height=${y(0) - y(d.valeur)}
        fill=${motif && motif(d) ? "url(#hachures)" : accent && accent(d) ? C.petrole : C.clair}
        onMouseMove=${e => info.montrer(e, d.info)} onMouseLeave=${info.cacher} />
      ${etiquette && etiquette(d) && html`<text x=${x(d.cle) + x.bandwidth() / 2} y=${y(d.valeur) - 5} text-anchor="middle" class="petit">${fmt(d.valeur)}</text>`}
      ${d.libelleAxe != null && html`<text x=${x(d.cle) + x.bandwidth() / 2} y=${H - m.b + 15} text-anchor="middle" class="petit doux">${d.libelleAxe}</text>`}
    </g>`)}
    ${lignes.map(li => html`<g key=${li.cle}><line x1=${x(li.cle) + x.bandwidth() / 2} x2=${x(li.cle) + x.bandwidth() / 2} y1=${m.h - 6} y2=${H - m.b} stroke=${C.texte} stroke-dasharray="4 3" />
      <text x=${x(li.cle) + x.bandwidth() / 2 - 4} y=${m.h - 10} class="annot" text-anchor="end">${li.texte}</text></g>`)}
    ${annotations.map(a => { const d = donnees.find(z => z.cle === a.cle); return d && html`<text key=${a.cle} x=${x(d.cle) + x.bandwidth() / 2} y=${y(d.valeur) - 6} text-anchor="middle" class="annot">${a.texte}</text>`; })}
  </svg>`}</div>`;
}

export default function PageTemps({ T }) {
  const c = calculs(T);
  const mois = T.prets_mois;
  const date = dateLongue(String(c.k.date_donnees));
  const hausse = c.m26 >= c.m25;
  // le mois le plus faible de chaque année (mois complets)
  const annees = [...new Set(mois.map(d => d.annee))];
  const bas3 = annees.map(a => mois.filter(d => d.annee === a && !d.mois_incomplet).sort((p, q) => p.prets - q.prets).slice(0, 3).map(d => d.mois_num));
  const commun = d3.range(1, 13).filter(i => bas3.every(b => b.includes(i)));
  const sem = [...T.prets_jour_semaine].sort((a, b) => a.ordre - b.ordre);
  const jmax = sem.reduce((a, b) => (b.moyenne_par_jour_avec_pret > a.moyenne_par_jour_avec_pret ? b : a));
  const jmin = sem.reduce((a, b) => (b.moyenne_par_jour_avec_pret < a.moyenne_par_jour_avec_pret ? b : a));
  const jsans = sem.map(d => ({ ...d, part: 1 - d.jours_avec_pret / d.jours })).sort((a, b) => b.part - a.part)[0];
  const dmax = d3.max(T.durees, d => d.jours);
  const pic = [...T.durees].filter(d => d.jours < dmax).sort((a, b) => b.prets - a.prets).slice(0, 2).map(d => d.jours).sort((a, b) => a - b);
  const plus91 = T.durees.find(d => d.jours === dmax);
  const part15 = d3.sum(T.durees.filter(d => d.jours <= 14), d => d.prets) / c.totDurees;

  return html`<div class="page">
    <div class="tete-page">
      <h1>${hausse ? "بعد تراجع في 2025، الإعارات ترتفع من جديد في 2026" : "الإعارات تتراجع في 2026"}: ${dec1(c.m26)} إعارة في الشهر مقابل ${dec1(c.m25)}</h1>
      <p class="sous-page">هل يرتفع الإقبال؟ متى نُعير؟ وكم يبقى الكتاب خارج المكتبة؟ من يناير 2024 إلى ${date}. الزمن يسير من اليمين إلى اليسار.</p>
    </div>
    <${Carte} titre=${`متوسط ${dec1(c.m24)} إعارة شهريا في 2024، ثم ${dec1(c.m25)} في 2025، ثم ${dec1(c.m26)} في 2026`}
      sous="عدد الإعارات في كل شهر (أعمدة)، ومتوسطها على 3 أشهر (خط). الشهر الأخير بالأحمر لأنه غير مكتمل: لا يدل على انخفاض."
      note=${`2026 محسوبة حتى ${date} (${dec1(9 + 17 / 31)} شهرا). أكتوبر 2026 لم ينته بعد: عدد إعاراته (${ent(mois[mois.length - 1].prets)}) ليس «انهيارا».`}>
      <${SerieMensuelle} mois=${mois} record=${c.record} creux=${c.creux} />
    <//>
    <div class="grille-2">
      <${Carte} titre=${commun.length ? `${commun.map(i => MOIS_AR[i - 1]).join(" و")} من أضعف ثلاثة أشهر في كل سنة` : "لا يتكرر نفس الشهر الضعيف كل سنة"}
        sous="خط لكل سنة، الأشهر من يناير (يمينا) إلى ديسمبر. سنة 2026 بالأزرق الداكن، وأكتوبر 2026 (غير مكتمل) بالأحمر.">
        <${LignesAnnees} mois=${mois} />
      <//>
      <${Carte} titre=${`${jmax.jour_ar} أنشط يوم: ${dec2(jmax.moyenne_par_jour_avec_pret)} إعارة في المتوسط، و${jmin.jour_ar} أهدأ يوم (${dec2(jmin.moyenne_par_jour_avec_pret)})`}
        sous="متوسط الإعارات في الأيام التي سُجلت فيها إعارة واحدة على الأقل، من السبت (يمينا) إلى الجمعة."
        note=${`${jsans.jour_ar === jmax.jour_ar ? "لكن " + jsans.jour_ar + " هو أيضا" : jsans.jour_ar + " هو"} اليوم الذي يكثر فيه غياب الإعارات: ${pct(jsans.part, 0)} من أيام ${jsans.jour_ar} بلا أي إعارة؛ ربما تُغلق المكتبة أحيانا في هذا اليوم، والبيانات لا تذكر أيام الفتح.`}>
        <${BarresV} H=${220} fmt=${dec2} axeY=${false} etiquette=${() => true} accent=${d => d.cle === jmax.jour_ar}
          donnees=${sem.map(d => ({ cle: d.jour_ar, valeur: d.moyenne_par_jour_avec_pret, libelleAxe: d.jour_ar,
            info: html`<b>${d.jour_ar}</b><br/>${dec2(d.moyenne_par_jour_avec_pret)} إعارة في المتوسط<br/>${ent(d.prets)} إعارة في ${ent(d.jours_avec_pret)} يوما بإعارة (من ${ent(d.jours)})` }))} />
      <//>
    </div>
    <${Carte} titre=${`يوم من كل ${Math.round(c.joursTotal / c.sansPret)} أيام تقريبا بلا أي إعارة (${ent(c.sansPret)} يوما من ${ent(c.joursTotal)})`}
      sous="كل مربع يوم، وكل عمود أسبوع (من السبت إلى الجمعة). كلما كان اللون أغمق كانت الإعارات أكثر. المربعات البيضاء: أيام بلا إعارة."
      note="لا نعرف أيام إغلاق المكتبة (العطل، الأعياد): اليوم الأبيض قد يكون يوم إغلاق.">
      <${Calendrier} jours=${T.prets_jour} />
    <//>
    <${Carte} titre=${`نصف الإعارات تعود في ${c.mediane} يوما أو أقل، لكن ${pct(c.plus30, 0)} منها تتجاوز 30 يوما`}
      sous=${`عدد الإعارات حسب مدتها بالأيام (0 يمينا). القمتان عند ${pic.join(" و")} يوما: مدة الإعارة المعتادة أسبوع أو أسبوعان. الأعمدة الداكنة: أكثر من 30 يوما.`}
      note=${`العمود المخطط يجمع كل الإعارات التي دامت ${dmax} يوما أو أكثر (${ent(plus91.prets)} إعارة). ${pct(part15, 0)} من الإعارات تعود في أسبوعين أو أقل. المدة معروفة لـ${ent(c.totDurees)} إعارة فقط من ${ent(c.totMois)}: البقية بلا تاريخ إرجاع.`}>
      <${BarresV} H=${250} fmt=${ent} accent=${d => d.jours > 30} motif=${d => d.jours === dmax}
        lignes=${[{ cle: c.mediane, texte: `الوسيط: ${c.mediane} يوما` }]}
        annotations=${pic.map(p => ({ cle: p, texte: `${p} يوما` })).concat([{ cle: dmax, texte: `${dmax}+` }])}
        donnees=${T.durees.map(d => ({ cle: d.jours, jours: d.jours, valeur: d.prets, libelleAxe: d.jours % 7 === 0 || d.jours === dmax ? (d.jours === dmax ? `${dmax}+` : d.jours) : null,
          info: html`<b>${d.jours === dmax ? `${dmax} يوما أو أكثر` : `${d.jours} يوما`}</b><br/>${ent(d.prets)} إعارة` }))} />
    <//>
  </div>`;
}
