// Page 3 · الاستخدام · Fonds et usage : où acheter, quoi solliciter en don ?
// Source : categories_usage (livres en rayon et prêts par catégorie). Les rapports ne se somment jamais.
import { html, Carte, BarresH, C, couleurFamille, useLargeur, useInfo, interactions, garde, LegendeFamilles, tronquer } from "../composants.js";
import { ent, dec1, dec2, pct, nb, dateLongue, prose } from "../format.js";
import { calculs } from "../calculs.js";

const { useMemo } = React;

// --------------------------------------------------------- part du fonds contre part des prêts (haltères)
function Halteres({ lignes, etat, changer }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 600, h = 21, haut = 30, lib = Math.min(190, Math.round(L * 0.34));
  const xb = L - lib - 8;
  const x = d3.scaleLinear().domain([0, d3.max(lignes, d => Math.max(d.part_fonds, d.part_prets))]).nice().range([0, xb - 44]);
  const H = haut + lignes.length * h + 6;
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} direction="rtl" role="img">
    <g class="legende-svg">
      <circle cx=${xb - 6} cy="10" r="5" fill="#fff" stroke=${C.petrole} stroke-width="1.6" /><text x=${xb - 16} y="10" dy="0.35em" text-anchor="start">الحصة من الرصيد</text>
      <circle cx=${xb - 140} cy="10" r="5" fill=${C.petrole} /><text x=${xb - 150} y="10" dy="0.35em" text-anchor="start">الحصة من الإعارات</text>
    </g>
    ${x.ticks(5).map(t => html`<g key=${t}><line x1=${xb - x(t)} x2=${xb - x(t)} y1=${haut - 6} y2=${H} stroke=${C.grille} />
      <text x=${xb - x(t)} y=${H - 0} class="petit" text-anchor="middle" dy="-0.1em" style=${{ display: "none" }}>${pct(t, 0)}</text></g>`)}
    ${lignes.map((d, i) => {
      const y = haut + i * h + h / 2, xf = xb - x(d.part_fonds), xp = xb - x(d.part_prets);
      const cont = html`<b>${d.categorie_ar}</b><br/>الرصيد: ${pct(d.part_fonds)} (${ent(d.livres)} كتابا)<br/>الإعارات: ${pct(d.part_prets)} (${ent(d.prets)} إعارة)<br/>الفارق: ${d.ecart_points > 0 ? "+" : ""}${dec1(d.ecart_points)} نقطة`;
      return html`<g key=${d.categorie_ar} class=${garde(etat, d.categorie_ar, d.famille_ar) ? "" : "estompe"} ...${interactions(d, d.categorie_ar, etat, changer, info, cont)}>
        <rect x="0" y=${y - h / 2} width=${L} height=${h} fill=${etat.survol === d.categorie_ar ? "#eef4f7" : "transparent"} />
        <text x=${L - 2} y=${y} dy="0.35em" class="lib-barre" text-anchor="start">${tronquer(d.categorie_ar, lib)}</text>
        <line x1=${xf} x2=${xp} y1=${y} y2=${y} stroke="#9fb3c0" stroke-width="2" />
        <circle cx=${xf} cy=${y} r="5" fill="#fff" stroke=${C.petrole} stroke-width="1.6" />
        <circle cx=${xp} cy=${y} r="5" fill=${C.petrole} />
        <text x=${Math.min(xf, xp) - 9} y=${y} dy="0.35em" class="val-barre" text-anchor="start">${d.ecart_points > 0 ? "+" : d.ecart_points < 0 ? "−" : ""}${dec1(Math.abs(d.ecart_points))} نقطة</text>
      </g>`;
    })}
  </svg>`}</div>`;
}

// --------------------------------------------------------- la matrice de décision
function Matrice({ cu, moy, etat, changer }) {
  const [ref, l] = useLargeur();
  const info = useInfo();
  const L = l || 700, H = Math.max(360, Math.min(520, L * 0.7)), m = { h: 26, b: 40, d: 54, g: 14 };
  // de droite à gauche : les petits rayons à droite, les grands à gauche (sens de lecture arabe)
  const x = d3.scaleLog().domain([15, 1500]).range([L - m.d, m.g]);
  const yMax = Math.max(1.6, d3.max(cu, d => d.prets_par_livre) * 1.08);
  const y = d3.scaleLinear().domain([0, yMax]).range([H - m.b, m.h]);
  // placement des étiquettes sans chevauchement (essais : gauche, droite, dessus, dessous)
  const etiquettes = useMemo(() => {
    const boites = [], res = {};
    const pts = [...cu].sort((a, b) => b.prets - a.prets);
    for (const d of pts) {
      const px = x(Math.max(15, d.livres)), py = y(d.prets_par_livre), w = d.categorie_ar.length * 6.3 + 4, hh = 13;
      const essais = [
        { ax: px - 7, ay: py, b: [px - 7 - w, py - 7, px - 7, py + 6], anc: "start" },
        { ax: px + 7, ay: py, b: [px + 7, py - 7, px + 7 + w, py + 6], anc: "end" },
        { ax: px + w / 2, ay: py - 11, b: [px - w / 2, py - 18, px + w / 2, py - 5], anc: "start" },
        { ax: px + w / 2, ay: py + 13, b: [px - w / 2, py + 6, px + w / 2, py + 19], anc: "start" },
      ];
      const libre = e => e.b[0] >= 0 && e.b[2] <= L && e.b[1] >= 0 && e.b[3] <= H &&
        !boites.some(b => !(e.b[2] < b[0] || e.b[0] > b[2] || e.b[3] < b[1] || e.b[1] > b[3]));
      const choix = essais.find(libre) || essais[0];
      boites.push(choix.b, [px - 5, py - 5, px + 5, py + 5]);
      res[d.categorie_ar] = choix;
    }
    return res;
  }, [cu, L, H]);
  const x100 = x(100), y0 = y(moy);
  const quad = (q) => (cu.find(d => d.quadrant === q) || {}).quadrant_ar || q;
  return html`<div ref=${ref} class="graphe">${l > 0 && html`<svg width=${L} height=${H} direction="rtl" role="img" aria-label="مصفوفة القرار">
    <rect x=${x100} y=${m.h} width=${L - m.d - x100} height=${y0 - m.h} fill="#f3f7f9" />
    <rect x=${m.g} y=${y0} width=${x100 - m.g} height=${H - m.b - y0} fill="#f3f7f9" />
    <text x=${L - m.d - 4} y=${m.h + 14} class="quadrant" text-anchor="start">${quad("à renforcer")} ↑</text>
    <text x=${m.g + 4} y=${m.h + 14} class="quadrant" text-anchor="end">${quad("pilier")}</text>
    <text x=${m.g + 4} y=${H - m.b - 8} class="quadrant" text-anchor="end">${quad("à réévaluer")}</text>
    <text x=${L - m.d - 4} y=${H - m.b - 8} class="quadrant" text-anchor="start">${quad("niche")}</text>
    <line x1=${x100} x2=${x100} y1=${m.h} y2=${H - m.b} stroke=${C.texte} stroke-dasharray="4 3" />
    <text x=${x100} y=${m.h - 8} class="petit" text-anchor="middle">100 كتاب</text>
    <line x1=${m.g} x2=${L - m.d} y1=${y0} y2=${y0} stroke=${C.texte} stroke-dasharray="4 3" />
    <text x=${L - m.d + 4} y=${y0} dy="0.35em" class="petit" text-anchor="end">${dec2(moy)}</text>
    ${[20, 50, 100, 200, 500, 1000].map(t => html`<g key=${t}><line x1=${x(t)} x2=${x(t)} y1=${H - m.b} y2=${H - m.b + 4} stroke=${C.doux} />
      <text x=${x(t)} y=${H - m.b + 16} class="petit" text-anchor="middle">${ent(t)}</text></g>`)}
    <text x=${(L - m.d + m.g) / 2} y=${H - 6} class="petit" text-anchor="middle">← عدد الكتب في الرف (مقياس لوغاريتمي)</text>
    ${y.ticks(4).map(t => html`<text key=${t} x=${L - m.d + 4} y=${y(t)} dy="0.35em" class="petit" text-anchor="end" opacity=${Math.abs(t - moy) < 0.12 ? 0 : 1}>${dec1(t)}</text>`)}
    <text x=${L - 2} y=${m.h - 10} class="petit" text-anchor="start">إعارة لكل كتاب ↑</text>
    ${cu.map(d => {
      const px = x(Math.max(15, d.livres)), py = y(d.prets_par_livre), e = etiquettes[d.categorie_ar];
      const g_ = garde(etat, d.categorie_ar, d.famille_ar), sel = etat.categorie === d.categorie_ar, sv = etat.survol === d.categorie_ar;
      const cont = html`<b>${d.categorie_ar}</b> (${d.famille_ar})<br/>${ent(d.livres)} كتابا، ${ent(d.prets)} إعارة<br/>${dec2(d.prets_par_livre)} إعارة لكل كتاب<br/>${d.quadrant_ar}`;
      return html`<g key=${d.categorie_ar} class=${g_ ? "" : "estompe"} ...${interactions(d, d.categorie_ar, etat, changer, info, cont)}>
        <circle cx=${px} cy=${py} r=${sel || sv ? 7 : 5.5} fill=${couleurFamille(d.famille_ar)} stroke=${sel || sv ? C.texte : "#fff"} stroke-width="1.5" />
        <text x=${e.ax} y=${e.ay} dy="0.35em" class="etiquette-point" text-anchor=${e.anc}>${d.categorie_ar}</text>
      </g>`;
    })}
  </svg>`}</div>`;
}

// --------------------------------------------------------- évolution 2024-2026 : petits multiples
function PetitsMultiples({ cats, etat, changer }) {
  const info = useInfo();
  const ans = [["2024", "prets_mois_2024"], ["2025", "prets_mois_2025"], ["2026", "prets_mois_2026"]];
  const W = 170, H = 96, m = { h: 18, b: 18, d: 22, g: 22 };
  const x = d3.scalePoint().domain(ans.map(a => a[0])).range([W - m.d, m.g]); // 2024 à droite
  return html`<div class="multiples">${cats.map(d => {
    const vals = ans.map(a => d[a[1]]);
    const y = d3.scaleLinear().domain([0, d3.max(vals) * 1.15 || 1]).range([H - m.b, m.h]);
    const monte = vals[2] >= vals[1];
    const cont = html`<b>${d.categorie_ar}</b><br/>${ans.map((a, i) => html`<span key=${a[0]}>${a[0]}: ${dec1(vals[i])} إعارة في الشهر<br/></span>`)}`;
    return html`<div key=${d.categorie_ar} class=${"multiple " + (garde(etat, d.categorie_ar, d.famille_ar) ? "" : "estompe") + (etat.categorie === d.categorie_ar ? " choisi" : "")}
      ...${interactions(d, d.categorie_ar, etat, changer, info, cont)}>
      <div class="multiple-titre">${d.categorie_ar}</div>
      <svg width=${W} height=${H} direction="rtl" role="img">
        <line x1=${m.g} x2=${W - m.d} y1=${H - m.b} y2=${H - m.b} stroke=${C.grille} />
        <path d=${d3.line().x((v, i) => x(ans[i][0])).y(v => y(v))(vals)} fill="none" stroke=${C.clair} stroke-width="2.5" />
        <line x1=${x("2025")} y1=${y(vals[1])} x2=${x("2026")} y2=${y(vals[2])} stroke=${C.petrole} stroke-width="2.5" />
        ${vals.map((v, i) => html`<g key=${i}>
          <circle cx=${x(ans[i][0])} cy=${y(v)} r="3.5" fill=${i === 2 ? C.petrole : C.clair} />
          <text x=${x(ans[i][0])} y=${y(v) - 7} class="petit" text-anchor="middle">${dec1(v)}</text>
          <text x=${x(ans[i][0])} y=${H - 4} class="petit doux" text-anchor="middle">${ans[i][0]}${i === 2 ? "*" : ""}</text></g>`)}
      </svg>
      <div class=${"multiple-bilan " + (monte ? "" : "baisse")}>${monte ? "↑" : "↓"} ${vals[1] ? `${vals[2] >= vals[1] ? "+" : "−"}${Math.round(Math.abs(vals[2] / vals[1] - 1) * 100)}% بين 2025 و2026` : "—"}</div>
    </div>`;
  })}</div>`;
}

export default function PageUsage({ T, etat, changer }) {
  const c = calculs(T);
  const cu = c.cu;
  const parEcart = [...cu].sort((a, b) => b.ecart_points - a.ecart_points);
  const haut = parEcart[0], bas = parEcart[parEcart.length - 1];
  const parRot = c.parRot;
  const renforcer = cu.filter(d => d.quadrant === "à renforcer").sort((a, b) => b.prets_par_livre - a.prets_par_livre);
  const top8 = [...cu].sort((a, b) => b.prets - a.prets).slice(0, 8);
  const evol = top8.map(d => ({ d, r: d.prets_mois_2026 / d.prets_mois_2025 })).filter(e => isFinite(e.r)).sort((a, b) => b.r - a.r)[0];
  const date = dateLongue(String(c.k.date_donnees));
  // recommandations : 3 catégories les plus demandées par livre, 3 grandes catégories qui dorment
  const aRenforcer = parRot.slice(0, 3);
  const aReevaluer = cu.filter(d => d.livres >= 100).sort((a, b) => a.prets_par_livre - b.prets_par_livre).slice(0, 3);
  const familles = [...new Set(cu.map(d => d.famille_ar))];

  return html`<div class="page">
    <div class="tete-page">
      <h1>الطلب لا يتبع حجم الرفوف: ${prose(haut.categorie_ar)} تحصل على ${pct(haut.part_prets, 0)} من الإعارات مع ${pct(haut.part_fonds, 0)} من الرصيد</h1>
      <p class="sous-page">أين نشتري، وما الكتب التي نطلبها هبة؟ الإعارات من يناير 2024 إلى ${date}، حسب القسم.</p>
    </div>
    <${LegendeFamilles} familles=${familles} etat=${etat} changer=${changer} />

    <${Carte} classe="recommandations" titre="توصيات للشراء وطلب الهبات"
      sous="مبنية على عدد الإعارات لكل كتاب في الرف، من يناير 2024.">
      <div class="grille-2">
        <div><h3 class="reco-titre">ثلاثة أقسام تستحق التعزيز</h3><ol>
          ${aRenforcer.map(d => html`<li key=${d.categorie_ar}><b>${d.categorie_ar}</b>: ${dec2(d.prets_par_livre)} إعارة لكل كتاب، أي ${dec1(d.prets_par_livre / c.moy)} ضعف متوسط المكتبة${d.livres < 100 ? html`، مع ${ent(d.livres)} كتابا فقط في الرف` : html`، رغم ${ent(d.livres)} كتابا في الرف`}.</li>`)}
        </ol></div>
        <div><h3 class="reco-titre">ثلاثة أقسام تحتاج مراجعة قبل أي شراء</h3><ol>
          ${aReevaluer.map(d => html`<li key=${d.categorie_ar}><b>${d.categorie_ar}</b>: ${ent(d.livres)} كتابا و${nb(d.prets, "إعارات", "إعارة")} فقط منذ يناير 2024 (${dec2(d.prets_par_livre)} لكل كتاب). التعريف بها، أو تقليل الشراء، أو نقل الفائض.</li>`)}
        </ol></div>
      </div>
      <p class="note">الإعارات معروفة حسب القسم فقط: لا نعرف أي عنوان داخل القسم هو المطلوب. الأقسام الصغيرة (أقل من 100 كتاب) تتغير نسبتها بسرعة مع بضع إعارات.</p>
    <//>

    <div class="grille-2">
      <${Carte} titre=${`${prose(haut.categorie_ar)} الأكثر طلبا نسبة إلى مكانها (+${dec1(haut.ecart_points)} نقطة)، و${bas.categorie_ar} الأقل (${dec1(bas.ecart_points)} نقطة)`}
        sous="لكل قسم: حصته من الرصيد وحصته من الإعارات. الرقم = الفارق بالنقاط. مرتبة حسب الفارق.">
        <${Halteres} lignes=${parEcart} etat=${etat} changer=${changer} />
      <//>
      <${Carte} titre=${`${parRot[0].categorie_ar} الأكثر إعارة نسبة إلى حجمها: ${dec2(parRot[0].prets_par_livre)} إعارة لكل كتاب، ${dec1(parRot[0].prets_par_livre / c.moy)} ضعف متوسط المكتبة`}
        sous=${`عدد الإعارات لكل كتاب في الرف، منذ يناير 2024. الخط المتقطع = متوسط المكتبة (${dec2(c.moy)}).`}
        note="نسبة لا تُجمع: متوسط المكتبة = مجموع الإعارات ÷ مجموع الكتب، وليس متوسط النسب.">
        <${BarresH} etat=${etat} changer=${changer} fmt=${dec2} hauteur=${21} accent=${d => d.cle === parRot[0].categorie_ar}
          reference=${{ valeur: c.moy, libelle: `المتوسط ${dec2(c.moy)}` }}
          donnees=${parRot.map(d => ({ cle: d.categorie_ar, cat: d.categorie_ar, famille: d.famille_ar, libelle: d.categorie_ar, valeur: d.prets_par_livre,
            info: html`<b>${d.categorie_ar}</b><br/>${ent(d.prets)} إعارة ÷ ${ent(d.livres)} كتابا = ${dec2(d.prets_par_livre)}` }))} />
      <//>
    </div>

    <${Carte} titre=${`مصفوفة القرار: ${renforcer.length === 0 ? "لا قسم صغير فوق المتوسط" : renforcer.length === 1 ? "قسم صغير واحد مطلوب يستحق التعزيز" : renforcer.length === 2 ? "قسمان صغيران مطلوبان يستحقان التعزيز" : `${nb(renforcer.length, "أقسام صغيرة مطلوبة", "قسما صغيرا مطلوبا")} تستحق التعزيز`}: ${renforcer.map(d => `«${d.categorie_ar}»`).join(" و")}`}
      sous=${`كل نقطة قسم (لونها لون العائلة). أفقيا: عدد الكتب في الرف (مقياس لوغاريتمي، الأصغر يمينا). عموديا: إعارة لكل كتاب. الخطان: 100 كتاب، ومتوسط المكتبة ${dec2(c.moy)}.`}>
      <${Matrice} cu=${cu} moy=${c.moy} etat=${etat} changer=${changer} />
    <//>

    <${Carte} titre=${evol ? `بين 2025 و2026، ${evol.d.categorie_ar} تسجل أكبر ارتفاع بين الأقسام الثمانية الأكثر إعارة: من ${dec1(evol.d.prets_mois_2025)} إلى ${dec1(evol.d.prets_mois_2026)} إعارة في الشهر` : "تطور الإعارات"}
      sous="متوسط الإعارات الشهري في كل سنة، للأقسام الثمانية الأكثر إعارة. لكل لوحة مقياسها الخاص: قارنوا الاتجاه، لا الارتفاع."
      note=${`* سنة 2026 غير مكتملة (حتى ${date}): نقارن المتوسط الشهري، لا مجموع السنة.`}>
      <${PetitsMultiples} cats=${top8} etat=${etat} changer=${changer} />
    <//>
  </div>`;
}
