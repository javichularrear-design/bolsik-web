// Páginas de estudios de empresas, calendario de resultados y Vichus Inc. para bolsik.com.
// Usan los mismos cálculos que la app (movil/src/lib/analysis.ts), así web y app dicen lo mismo.

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const slugOf = (ticker) => ticker.toLowerCase().replace('.', '-');
const dateEs = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return `${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
};
const dateShort = (iso) => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}.`;
};
const stampEs = (iso) =>
  new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
const shortName = (n) => n.replace(/\s*\(.*\)$/, '').replace(/,?\s+(Inc\.|Corporation|Company|plc)$/i, '').replace(/\s+\(The\)$/, '');

const VERDICT = { favorable: 'Favorable', neutral: 'Neutral', desfavorable: 'Desfavorable' };
const MARKET = { castigo_exagerado: 'Castigo exagerado', reaccion_logica: 'Reacción lógica', premio_exagerado: 'Subida exagerada' };
const ICON = { pass: ['✓', 'ok', 'Cumple'], fail: ['✕', 'ko', 'No cumple'], partial: ['≈', 'mid', 'Faltan años de datos'], na: ['–', 'na', 'No se puede medir'], price: ['…', 'na', 'Necesita el precio'] };

export function makeStudyPages({ data, A, layout, esc, today }) {
  const { companies, annual, filings, analyses } = data;
  const byTicker = (rows) => {
    const m = new Map();
    for (const r of rows) (m.get(r.ticker) ?? m.set(r.ticker, []).get(r.ticker)).push(r);
    return m;
  };
  const annualBy = byTicker(annual);
  const filingsBy = byTicker(filings);
  const analysesBy = byTicker(analyses);
  const scoreBy = new Map((data.scores ?? []).map((x) => [x.ticker, x]));
  const ratioBy = byTicker(data.ratioScores ?? []);
  const defs = data.ratioDefs ?? [];
  const ratioText = (key, unit, v) => {
    if (v == null) return '—';
    v = Number(v);
    if (key === 'fcf_deuda' && v >= 500) return 'Sin deuda';
    if (unit === 'anos') return `${Math.round(v)} de 10`;
    const n = v.toLocaleString('es-ES', { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 });
    return unit === 'pct' ? `${n} %` : `${n} veces`;
  };
  const alertsBy = byTicker(data.alerts ?? []);
  const toneCls = (score) => (score == null ? '' : score >= 60 ? 'up' : score >= 40 ? 'when' : 'down');
  const healthHtml = (c) => {
    const sc = scoreBy.get(c.ticker);
    const rs = ratioBy.get(c.ticker) ?? [];
    if (!sc || !rs.length) return '';
    const al = alertsBy.get(c.ticker) ?? [];
    const myDefs = defs.filter((d) => d.category === c.category);
    const ratios = myDefs.map((d) => [d, rs.find((x) => x.key === d.key)]).filter(([, x]) => x);
    const summary = A.scoreSummary({
      score: sc.score, label: sc.label, peer_group: sc.peer_group,
      pillars: { salud: sc.salud, rentabilidad: sc.rentabilidad, crecimiento: sc.crecimiento, calidad: sc.calidad },
      ratios: ratios.map(([d, x]) => ({ key: d.key, pillar: d.pillar, value: Number(x.value), points: x.points })),
      alerts: al.map((a) => a.kind),
    });
    const col = (p) => (p >= 7 ? 'up' : p >= 4 ? 'when' : 'down');
    const pillars = A.PILLARS.map((p) => {
      const score = sc[p.key];
      const rows = ratios.filter(([d]) => d.pillar === p.key);
      if (score == null && !rows.length) return '';
      const items = rows
        .map(([d, x]) => `<li><b>${esc(A.ratioPhrase(d.key, Number(x.value)))}</b><br><span class="${col(x.points)}">${'●'.repeat(x.points)}<span class="off">${'●'.repeat(10 - x.points)}</span> ${esc(A.comparePhrase(x.points))}</span><br><span class="small">${esc(d.label)}: ${ratioText(d.key, d.unit, x.value)} · su grupo: ${ratioText(d.key, d.unit, x.peer_median)} · ${x.points}/10. ${esc(d.help)}</span></li>`)
        .join('');
      const alerts = p.key === 'calidad' && al.length ? `<p class="alert">${al.map((a) => `⚠️ ${esc(A.ALERT_TEXT[a.kind])} (${dateEs(a.filed)})`).join('<br>')}</p>` : '';
      return `<details class="pillar"><summary><span class="lamp ${toneCls(score)}"></span><span class="pname"><b>${p.name}</b><br><span class="small">${p.question}</span></span><span class="pscore ${toneCls(score)}">${score ?? '—'}</span></summary><ul class="ratios2">${items}</ul>${alerts}</details>`;
    }).join('');
    return `<section class="box"><h2>La nota de ${esc(c.name)}</h2><p class="health"><span class="big ${toneCls(sc.score)}">${sc.score}</span> <b class="${toneCls(sc.score)}">${esc(sc.label)}</b><br><span class="small">De 0 a 100, comparada con ${sc.peer_n} empresas de «${esc(sc.peer_group ?? '')}».</span></p><div class="summary">${summary.slice(1).map((l) => `<p>${esc(l)}</p>`).join('')}</div>${pillars}<p class="small">Toca cada parte para ver de dónde sale. Cada dato da de 1 a 10 puntos según dónde queda la empresa entre las de su grupo; la nota es la media de las cuatro partes. Mide cómo está la empresa, no si su acción está cara o barata. Datos oficiales de la SEC${sc.as_of ? `, hasta el ${dateEs(sc.as_of)}` : ''}.</p></section>`;
  };
  const daysUntil = (iso) => (iso ? Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000) : null);
  const whenText = (iso) => {
    const n = daysUntil(iso);
    if (n == null || n < 0) return null;
    if (n === 0) return 'hoy';
    if (n === 1) return 'mañana';
    if (n <= 10) return `en ${n} días`;
    return `el ${dateEs(iso).replace(/ de \d{4}$/, '')}`;
  };
  const pages = [];
  const cta = `<div class="cta-box"><p><b>Bolsik</b> te avisa cuando tus empresas presentan resultados y te lo explica en sencillo.</p><a class="ghost" href="mailto:contacto@bolsik.com?subject=Quiero%20probar%20Bolsik">Avísame cuando salga la app</a></div>`;
  const disclaimer = `<p class="small">Datos de las cuentas que cada empresa presenta a la SEC (el regulador de la bolsa de EE. UU.), en millones de dólares. Los criterios de los grandes inversores son sus reglas publicadas aplicadas a estos números, no su opinión. Nada de esto es una recomendación adaptada a ti: <a href="/no-asesoramiento/">aviso de no asesoramiento</a> · <a href="/quien-opina/">cómo se hacen los análisis</a>.</p>`;

  const opinionsHtml = (items) =>
    items
      .map((a) => {
        const levels =
          a.kind === 'operacion'
            ? `<p class="levels">Entrada <b>${A.fmtNum(a.entry_price)} $</b> · Objetivo <b class="up">${A.fmtNum(a.target_price)} $</b> · Stop <b class="down">${A.fmtNum(a.stop_price)} $</b>${
                a.closed_at ? ` · Cerrada el ${dateEs(a.closed_at)} a ${A.fmtNum(a.exit_price)} $` : ' · Abierta'
              }</p>`
            : '';
        const badges = [a.verdict ? `<span class="tag">Negocio: ${VERDICT[a.verdict].toLowerCase()}</span>` : '', a.market_view ? `<span class="tag">${MARKET[a.market_view]}</span>` : ''].join('');
        return `<article class="opinion"><p class="kicker2">${a.kind === 'operacion' ? 'Operación' : 'Resultados'} ${badges}</p><h3>${esc(a.title)}</h3><p class="small">Javier Larrea · ${stampEs(
          a.published_at,
        )} · ${a.has_position ? 'Tiene acciones de esta empresa' : 'No tiene acciones de esta empresa'}${A.horizonText(a.horizon) ? ` · ${esc(A.horizonText(a.horizon))}` : ''}</p>${levels}${a.body
          .split(/\n\s*\n/)
          .map((p) => `<p>${esc(p.trim())}</p>`)
          .join('')}<p class="small">⚠️ ${esc(A.RISK_NOTE)}</p></article>`;
      })
      .join('');

  // ── Una página por empresa ──
  for (const c of companies) {
    const years = annualBy.get(c.ticker) ?? [];
    const fl = (filingsBy.get(c.ticker) ?? []).slice(0, 10);
    const ops = analysesBy.get(c.ticker) ?? [];
    const s = A.buildStudy(years, null);
    const last = s.last;
    const name = c.name.replace(/\s+\(The\)$/, '');
    const path = `/empresas/${slugOf(c.ticker)}/`;
    const when = whenText(c.next_results_est);
    const critList = (items) => `<ul class="crit">${items
      .map((x) => {
        const [ic, cls, lab] = ICON[x.status];
        return `<li><span class="ic ${cls}" title="${lab}">${ic}</span><div><b>${esc(x.name)}</b> <span class="val">${esc(x.value)}</span><p class="small">${esc(x.rule)} ${esc(x.why)}</p></div></li>`;
      })
      .join('')}</ul>`;
    // Los grandes inversores: plegado; cada uno con sus reglas publicadas aplicadas a la empresa.
    const investorsHtml = (inv, nm) =>
      `<section class="box"><details class="investors"><summary><h2>Los grandes inversores</h2><span class="small">¿Qué reglas de Graham, Buffett, Lynch y otros cumple ${esc(nm)}? Toca para verlo.</span></summary>${inv
        .map((i) => {
          const sc = A.investorScore(i.criteria);
          return `<details class="investor"><summary><b>${esc(i.name)}</b> <span class="val">${sc.total ? `${sc.pass} de ${sc.total} reglas` : '—'}</span></summary><p>${esc(i.who)}</p><p class="small">${esc(i.idea)}</p>${critList(i.criteria)}</details>`;
        })
        .join('')}<p class="small">Son las reglas que cada inversor explicó en sus libros, cartas o estudios, aplicadas a los números de la empresa. No sabemos qué opinaría cada uno de ella.</p></details></section>`;
    const bars = (rows, cls) => {
      const max = Math.max(1, ...rows.map((r) => Math.abs(r.v ?? 0)));
      return `<div class="bars">${rows
        .map((r) => `<div class="bar-row"><span>${r.l}</span><i><b class="${(r.v ?? 0) < 0 ? 'neg' : cls}" style="width:${((Math.abs(r.v ?? 0) / max) * 100).toFixed(1)}%"></b></i><em>${r.t}</em></div>`)
        .join('')}</div>`;
    };
    const metric = (label, value) => `<div class="metric"><span>${label}</span><b>${value}</b></div>`;
    const body = last
      ? `
<p class="crumbs"><a href="/empresas/">Empresas</a> › ${esc(c.sector)}</p>
<h1>${esc(name)} <span class="tk">${esc(c.ticker)}</span></h1>
<p class="intro">${esc(c.sector)} · S&amp;P 500${when ? ` · <b class="when">Presenta resultados ${when}</b> (fecha aproximada)` : ''}</p>
<section class="box"><h2>En pocas palabras</h2><ul class="bullets">${s.summary.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
${healthHtml(c)}
${ops.length ? `<section class="box"><h2>Vichus Inc. · la opinión de Javier</h2>${opinionsHtml(ops)}<p class="small"><a href="/vichus/">Ver todo Vichus Inc.</a> · <a href="/quien-opina/">Quién opina y cómo</a></p></section>` : ''}
<section class="box"><h2>Datos clave · ejercicio ${last.fiscal_year}</h2><div class="metrics">
${metric('Ventas', A.fmtMoney(last.revenue))}${metric('Beneficio', A.fmtMoney(last.net_income))}${metric('EBITDA', A.fmtMoney(s.ebitda))}${metric('Beneficio por acción', last.eps_diluted == null ? '—' : `${A.fmtNum(last.eps_diluted)} $`)}
${metric('ROE medio (10 años)', A.fmtPct(s.roe10, 0))}${metric('Margen neto medio', A.fmtPct(s.netMargin10, 0))}${metric('Deuda a largo plazo', A.fmtMoney(last.long_term_debt))}${metric('Caja', A.fmtMoney(last.cash))}
</div><p class="small">EBITDA: lo que gana el negocio antes de intereses, impuestos y amortizaciones. ROE: lo que gana al año por cada 100 $ de sus accionistas.</p></section>
<section class="box"><h2>Dividendos</h2>${
          s.dividend.paidStreak
            ? `<p>Ha pagado dividendo los ${s.dividend.paidStreak} años de los que tenemos datos${s.dividend.raisedStreak >= 2 ? ` y lo ha subido ${s.dividend.raisedStreak} años seguidos` : ''}.</p>${bars(
                s.dividend.series.slice(-10).map((d) => ({ l: d.year, v: d.dps, t: `${A.fmtNum(d.dps)} $` })),
                'gold',
              )}<p class="small">Dividendo por acción de cada año.</p>`
            : '<p>No reparte dividendo: usa lo que gana para crecer o para recomprar sus propias acciones.</p>'
        }</section>
${
  fl.length
    ? `<section class="box"><h2>Sus resultados, en orden</h2><p class="small">Cada trimestre la empresa cuenta cómo le ha ido. El % compara con el mismo periodo del año anterior.</p>${A.groupFilings(fl)
        .map(
          (g) => `<h3 class="fy">Año fiscal ${g.fiscalYear ?? ''}</h3>${g.items
            .map(
              (f) => `<div class="filing"><p><b${f.period_kind === 'FY' ? ' class="when"' : ''}>${esc(A.periodLabel(f))}</b> <span class="small">· presentados el ${dateEs(f.filed)}</span></p><p>${esc(A.filingSummary(f))}</p><p class="small">${A.filingLines(f, last.shares_diluted)
                .map((l) => `${l.label}: ${l.value}${l.change == null ? '' : ` (<span class="${l.change >= 0 ? 'up' : 'down'}">${A.fmtSignedPct(l.change)}</span>)`}`)
                .join(' · ')}</p></div>`,
            )
            .join('')}`,
        )
        .join('')}<p class="small">El año fiscal es el que usa la empresa: no siempre coincide con el año natural.</p></section>`
    : ''
}
<section class="box"><h2>Ventas y beneficio, año a año</h2>
${bars([...s.years].reverse().map((y) => ({ l: y.fiscal_year, v: y.revenue, t: A.fmtMoney(y.revenue) })), 'blue')}
<p class="small">Beneficio (en rojo, los años con pérdidas):</p>
${bars([...s.years].reverse().map((y) => ({ l: y.fiscal_year, v: y.net_income, t: A.fmtMoney(y.net_income) })), 'green')}</section>
${investorsHtml(A.buildInvestors(years, null), shortName(name))}
${disclaimer}${cta}`
      : `<p class="crumbs"><a href="/empresas/">Empresas</a></p><h1>${esc(name)} <span class="tk">${esc(c.ticker)}</span></h1><p class="intro">Todavía no tenemos sus cuentas (puede que sea nueva en bolsa). Vuelve en unos días.</p>${cta}`;
    const desc = last
      ? `${shortName(name)} (${c.ticker}) explicada en sencillo: ${s.summary.slice(0, 2).join(' ')}`.slice(0, 300)
      : `Estudio de ${name} (${c.ticker}) en Bolsik.`;
    pages.push({
      path,
      html: layout({ title: `${shortName(name)} (${c.ticker}): resultados, dividendos y análisis`, description: desc, path, body: `<main class="wrap doc study">${body}</main>` }),
    });
  }

  // ── Índice de empresas ──
  const featured = companies.filter((c) => c.featured != null).sort((a, b) => a.featured - b.featured);
  const sectors = [...new Set(companies.map((c) => c.sector))].sort((a, b) => a.localeCompare(b, 'es'));
  const link = (c) => `<a class="co" href="/empresas/${slugOf(c.ticker)}/" data-q="${esc(`${c.name} ${c.ticker}`.toLowerCase())}"><b>${esc(shortName(c.name))}</b><span>${esc(c.ticker)}</span></a>`;
  pages.push({
    path: '/empresas/',
    html: layout({
      title: 'Estudios de las empresas del S&P 500',
      description: 'Las 500 empresas del S&P 500 explicadas en sencillo: cuentas oficiales, dividendos, últimos resultados y los criterios de Graham y Buffett.',
      path: '/empresas/',
      body: `<main class="wrap doc"><h1>Estudios de empresas</h1>
<p class="intro">Las 500 empresas del S&amp;P 500 con sus cuentas oficiales: qué ganan, cuánto deben, sus dividendos, sus últimos resultados y si cumplen los criterios de Graham y Buffett. Explicado para quien empieza.</p>
<input id="q" class="search" type="search" placeholder="Busca: Apple, NVDA, Coca-Cola…" autocomplete="off">
<section id="dest"><h2>Destacadas</h2><div class="cos">${featured.map(link).join('')}</div></section>
${sectors.map((sec) => `<section class="sec"><h2>${esc(sec)}</h2><div class="cos">${companies.filter((c) => c.sector === sec).sort((a, b) => a.name.localeCompare(b.name, 'es')).map(link).join('')}</div></section>`).join('')}
<script>
const q=document.getElementById('q');q.addEventListener('input',()=>{const t=q.value.trim().toLowerCase();document.getElementById('dest').style.display=t?'none':'';
document.querySelectorAll('.sec').forEach(s=>{let n=0;s.querySelectorAll('.co').forEach(a=>{const ok=!t||a.dataset.q.includes(t);a.style.display=ok?'':'none';if(ok)n++});s.style.display=n?'':'none'})});
</script></main>`,
    }),
  });

  // ── Calendario de resultados ──
  const upcoming = companies
    .filter((c) => (daysUntil(c.next_results_est) ?? -1) >= 0 && daysUntil(c.next_results_est) <= 45)
    .sort((a, b) => (a.next_results_est < b.next_results_est ? -1 : a.next_results_est > b.next_results_est ? 1 : (a.featured ?? 999) - (b.featured ?? 999)));
  const byDay = new Map();
  for (const c of upcoming) (byDay.get(c.next_results_est) ?? byDay.set(c.next_results_est, []).get(c.next_results_est)).push(c);
  const recent = filings
    .filter((f) => daysUntil(f.filed) != null && daysUntil(f.filed) >= -14)
    .sort((a, b) => (a.filed < b.filed ? 1 : -1))
    .slice(0, 30);
  const nameOf = new Map(companies.map((c) => [c.ticker, c.name]));
  pages.push({
    path: '/resultados/',
    html: layout({
      title: 'Calendario de resultados del S&P 500',
      description: 'Cuándo presentan resultados Apple, Nvidia, Microsoft y el resto del S&P 500, y cómo les fue en sus últimos resultados, explicado en sencillo.',
      path: '/resultados/',
      body: `<main class="wrap doc"><h1>Calendario de resultados</h1>
<p class="intro">Cuándo presentan resultados las empresas del S&amp;P 500 en las próximas semanas. Las fechas son aproximadas: las calculamos con lo que hizo cada empresa los años anteriores.</p>
${byDay.size ? [...byDay].map(([day, cs]) => `<section class="day"><h2>${dateEs(day)}</h2><div class="cos">${cs.map(link).join('')}</div></section>`).join('') : '<p>No hay fechas en las próximas semanas.</p>'}
${recent.length ? `<h2>Acaban de presentar</h2>${recent.map((f) => `<div class="filing"><p><a href="/empresas/${slugOf(f.ticker)}/"><b>${esc(shortName(nameOf.get(f.ticker) ?? f.ticker))}</b></a> · ${esc(A.filingTitle(f))} <span class="small">· ${dateShort(f.filed)}</span></p><p>${esc(A.filingSummary(f))}</p></div>`).join('')}` : ''}
${cta}</main>`,
    }),
  });

  // ── Vichus Inc. ──
  const ops = analyses.filter((a) => a.kind === 'operacion');
  const closed = ops.filter((a) => a.closed_at && a.entry_price && a.exit_price);
  const res = closed.map((a) => (a.exit_price / a.entry_price - 1) * 100);
  pages.push({
    path: '/vichus/',
    html: layout({
      title: 'Vichus Inc.: la opinión de Javier',
      description: 'Veredictos de resultados, operaciones y carteras de bonos de Javier Larrea, firmados, con fecha y hora y con su historial a la vista.',
      path: '/vichus/',
      body: `<main class="wrap doc"><h1>Vichus Inc.</h1>
<p class="intro">Lo que opina Javier: qué tal le han ido los resultados a cada empresa y si la bolsa ha exagerado al premiarla o castigarla, y pronto sus carteras de bonos. Todo firmado, con fecha y hora, y con su historial a la vista: también lo que sale mal.</p>
${closed.length ? `<section class="box"><h2>Historial de operaciones</h2><p>${closed.length} cerradas: ${res.filter((r) => r > 0).length} con ganancia y ${res.filter((r) => r <= 0).length} con pérdida. Resultado medio ${A.fmtSignedPct(res.reduce((x, y) => x + y, 0) / res.length)}.</p><p class="small">De la entrada a la salida, sin comisiones, impuestos ni tipo de cambio. Lo pasado no garantiza lo futuro.</p></section>` : ''}
${analyses.length ? analyses.map((a) => `<section class="box"><p class="small"><a href="/empresas/${slugOf(a.ticker)}/">${esc(a.companies?.name ?? a.ticker)}</a></p>${opinionsHtml([a])}</section>`).join('') : '<section class="box"><p>Aún no hay nada publicado. Muy pronto, los primeros veredictos.</p></section>'}
<p class="small">Opiniones generales, iguales para todo el mundo: no conocen tu situación y no son asesoramiento. Pueden fallar. <a href="/quien-opina/">Quién opina y cómo</a>.</p>
${cta}</main>`,
    }),
  });

  return { pages, featured, upcoming: upcoming.filter((c) => c.featured != null).slice(0, 6), whenText };
}
