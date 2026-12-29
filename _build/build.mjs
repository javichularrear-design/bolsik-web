// Genera la web estática de bolsik.com en web/site/.
// Los textos legales salen de la app (movil/src/lib/legal.ts), así la web y la app dicen lo mismo.
// Uso: node web/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadData, numeric } from './data.mjs';
import { makeStudyPages, slugOf } from './estudios.mjs';

const here = dirname(fileURLToPath(import.meta.url));
// WEB_OUT: carpeta de salida (en el repositorio de la web, la raíz). Sin ella, web/site.
const out = process.env.WEB_OUT ? join(process.cwd(), process.env.WEB_OUT) : join(here, 'site');
const cfg = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'));

// --- Textos legales y cálculos de la app (en el repositorio de la web van copiados junto a este archivo) ---
const appFile = (f) => (existsSync(join(here, f)) ? join(here, f) : join(here, '../movil/src/lib', f));
const src = readFileSync(appFile('legal.ts'), 'utf8');
const A = await import(pathToFileURL(appFile('analysis.ts')).href);
const start = src.indexOf('= {', src.indexOf('export const LEGAL')) + 2;
const end = src.lastIndexOf('}');
const LEGAL = JSON.parse(src.slice(start, end + 1));
const fill = (s) => (cfg.titular ? s.replaceAll('[Tu nombre y apellidos]', cfg.titular) : s);
if (!cfg.titular) console.warn('Aviso: falta "titular" en web/config.json; se queda el hueco [Tu nombre y apellidos].');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MAIL = 'contacto@bolsik.com';
// Enlaces en el texto: emails y webs conocidas
const linkify = (s) =>
  esc(s)
    .replace(/contacto@bolsik\.com/g, `<a href="mailto:${MAIL}">${MAIL}</a>`)
    .replace(/\b(aepd\.es|cnmv\.es)\b/g, '<a href="https://www.$1" rel="noopener">$1</a>');

const PAGES = [
  { slug: 'privacidad', key: 'privacy' },
  { slug: 'terminos', key: 'terms' },
  { slug: 'aviso-legal', key: 'aviso' },
  { slug: 'no-asesoramiento', key: 'advice' },
  { slug: 'quien-opina', key: 'opinions' },
];

// Contador de visitas sin cookies: apunta la página, el dominio de origen, la campaña (utm_source)
// y si es móvil (o tablet; el iPad se presenta como Mac) u ordenador. No guarda IP ni nada que identifique a nadie. Ignora robots y pruebas.
const CONTADOR = `(function(){try{
if(navigator.webdriver||/bot|crawl|spider|preview|headless/i.test(navigator.userAgent)||location.hostname!=='bolsik.com'&&location.hostname!=='www.bolsik.com')return;
var r='';try{var h=new URL(document.referrer).hostname;if(h&&!/(^|\\.)bolsik\\.com$/.test(h))r=h.replace(/^www\\./,'')}catch(e){}
var q=new URLSearchParams(location.search);
fetch('https://uhfhruroyhkybggrvugr.supabase.co/rest/v1/rpc/log_visit',{method:'POST',keepalive:true,
headers:{'apikey':'sb_publishable_qAX6cucKQhbqpK1qUNykzQ_wTUX7-nF','Content-Type':'application/json'},
body:JSON.stringify({p_path:location.pathname,p_ref:r||null,p_src:q.get('utm_source'),p_device:(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)))?'movil':'ordenador'})}).catch(function(){});
}catch(e){}})();`;

const LOGO = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5B9BFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20v-5M11 20V9M16 20V4"/></svg>`;

function layout({ title, description, path, body }) {
  const full = title ? `${title} · Bolsik` : 'Bolsik · Las empresas de bolsa, explicadas en sencillo';
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="https://bolsik.com${path}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://bolsik.com${path}">
<meta property="og:image" content="https://bolsik.com/icon-256.png">
<meta property="og:locale" content="es_ES">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bolsik">
<meta name="twitter:card" content="summary">
<meta name="application-name" content="Bolsik">
<meta name="apple-mobile-web-app-title" content="Bolsik">${path === '/' ? `
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://bolsik.com/#web', url: 'https://bolsik.com/', name: 'Bolsik', alternateName: 'Bolsik: bolsa en sencillo', inLanguage: 'es', description, publisher: { '@id': 'https://bolsik.com/#org' } },
    { '@type': 'Organization', '@id': 'https://bolsik.com/#org', name: 'Bolsik', url: 'https://bolsik.com/', logo: 'https://bolsik.com/icon-256.png', email: 'contacto@bolsik.com', sameAs: ['https://www.instagram.com/bolsikapp/'] },
  ],
})}</script>` : ''}
<meta name="theme-color" content="#0B0E13">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="/">${LOGO}<span>Bolsik</span></a>
  <nav><a href="/empresas/">Empresas</a><a href="/resultados/">Resultados</a><a href="/vichus/">Vichus Inc.</a></nav>
</div></header>
${body}
<footer class="foot"><div class="wrap">
  <div class="foot-links">
    <a href="/privacidad/">Privacidad</a><a href="/terminos/">Términos</a><a href="/aviso-legal/">Aviso legal</a><a href="/no-asesoramiento/">No asesoramiento</a><a href="/quien-opina/">Quién opina</a><a href="/contacto/">Contacto</a>
  </div>
  <p>Bolsik informa; no da consejos de inversión. Invertir conlleva riesgo de perder dinero.</p>
  <p>© ${new Date().getFullYear()} Bolsik. Sin anuncios y sin cookies de seguimiento.</p>
</div></footer>
<script>${CONTADOR}</script>
</body>
</html>
`;
}

// --- Datos de empresas y estudios ---
const raw = await loadData();
const data = {
  companies: raw.companies,
  annual: numeric(raw.annual, ['ticker', 'period_end', 'filed']),
  filings: numeric(raw.filings, ['ticker', 'accn', 'form', 'filed', 'period_end', 'period_kind', 'fiscal_period']),
  analyses: numeric(raw.analyses, ['id', 'ticker', 'kind', 'title', 'body', 'verdict', 'market_view', 'horizon', 'closed_at', 'close_note', 'published_at', 'companies', 'has_position']),
  scores: raw.scores ?? [],
  ratioScores: numeric(raw.ratioScores ?? [], ['ticker', 'key']),
  ratioDefs: raw.ratioDefs ?? [],
  alerts: raw.alerts ?? [],
};
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const studies = makeStudyPages({ data, A, layout, esc, today });
const short = (n) => n.replace(/\s*\(.*\)$/, '').replace(/,?\s+(Inc\.|Corporation|Company|plc)$/i, '').replace(/\s+\(The\)$/, '');
const homeStudies = `<section class="studies"><div class="wrap">
  <h2>Estudios de empresas</h2>
  <p class="lead2">Las 500 empresas del S&amp;P 500 con sus cuentas oficiales, explicadas en sencillo: qué ganan, cuánto deben, sus dividendos y su nota frente a las de su sector.</p>
  ${studies.upcoming.length ? `<h3>Próximos resultados</h3><div class="cos">${studies.upcoming.map((c) => `<a class="co" href="/empresas/${slugOf(c.ticker)}/"><b>${esc(short(c.name))}</b><span>${esc(studies.whenText(c.next_results_est) ?? '')}</span></a>`).join('')}</div>` : ''}
  <h3>Destacadas</h3>
  <div class="cos">${studies.featured.map((c) => `<a class="co" href="/empresas/${slugOf(c.ticker)}/"><b>${esc(short(c.name))}</b><span>${esc(c.ticker)}</span></a>`).join('')}</div>
  <p><a class="more" href="/empresas/">Ver las 500 empresas ›</a> · <a class="more" href="/resultados/">Calendario de resultados ›</a> · <a class="more" href="/vichus/">Vichus Inc. ›</a></p>
</div></section>`;

// --- Portada ---
// La tarjeta del móvil es una nota real del día (nada de ejemplos inventados).
const heroPick = ['KO', 'AAPL', 'MSFT', 'COST'].map((t) => (data.scores ?? []).find((x) => x.ticker === t && x.score != null && x.salud != null)).find(Boolean);
const heroCo = heroPick && (data.companies ?? []).find((c) => c.ticker === heroPick.ticker);
const lampCls = (v) => (v == null ? 'off' : v >= 60 ? 'good' : v >= 40 ? 'mid' : 'bad');
const heroCard = heroPick && heroCo ? `<div class="phone" aria-label="Ejemplo real: la nota de ${esc(short(heroCo.name))}">
    <div class="screen">
      <p class="ph-title">${esc(short(heroCo.name))} <small>${esc(heroPick.ticker)}</small></p>
      <div class="ph-score"><b class="${lampCls(heroPick.score)}">${heroPick.score}</b><span>${esc(heroPick.label)}<br><small>de 100, frente a ${heroPick.peer_n} empresas de su sector</small></span></div>
      <ul class="ph-pillars">${A.PILLARS.map((p) => `<li><i class="${lampCls(heroPick[p.key])}"></i><b>${esc(p.name)}</b><span>${esc(p.question)}</span></li>`).join('')}</ul>
      <p class="ph-foot">Cuentas oficiales (SEC)${heroPick.as_of ? ` hasta el ${esc(heroPick.as_of.split('-').reverse().join('/'))}` : ''}. Mide cómo está la empresa, no si su acción está cara.</p>
      <a class="ph-link" href="/empresas/${slugOf(heroPick.ticker)}/">Ver su estudio ›</a>
    </div>
  </div>` : '';

const home = layout({
  title: '',
  path: '/',
  description: 'Las 500 empresas del S&P 500 con sus cuentas oficiales y una nota de 0 a 100 explicada en sencillo, sus resultados y el calendario. Gratis y sin anuncios.',
  body: `<main>
<section class="hero"><div class="wrap hero-in">
  <div class="hero-text">
    <p class="kicker">Gratis · En español · Sin anuncios</p>
    <h1>Mira cómo está una empresa por dentro antes de comprarla.</h1>
    <p class="lead">Las 500 mayores empresas de EE. UU., con sus cuentas oficiales y una nota de 0 a 100 explicada en sencillo. También sus resultados, cuándo los presentan y las noticias de bolsa y bonos. Gratis y sin anuncios.</p>
    <div class="cta">
      <a class="ghost" href="mailto:${MAIL}?subject=Quiero%20probar%20Bolsik">Avísame cuando salga</a>
      <span class="badge">Pronto en iPhone</span>
    </div>
  </div>
${heroCard}
</div></section>

${homeStudies}

<section id="que-es" class="features"><div class="wrap">
  <h2>Hecha para quien empieza</h2>
  <div class="grid">
    <div class="feat"><h3>Resúmenes de verdad</h3><p>Cada noticia en unas cinco líneas, con las cifras clave y por qué importa. Si diez medios cuentan lo mismo, lo ves una sola vez.</p></div>
    <div class="feat"><h3>Mis acciones</h3><p>Elige las empresas que te interesan y ten sus noticias juntas, también las pequeñas que no salen en portada. Apunta tu cartera si quieres.</p></div>
    <div class="feat"><h3>Bonos y Letras</h3><p>Tipos de las Letras del Tesoro, del bono español, el alemán o el de EE. UU., con una calculadora para saber cuánto te darían.</p></div>
    <div class="feat"><h3>Estudios de empresas</h3><p>Las 500 del S&amp;P 500 con sus cuentas oficiales: qué ganan, cuánto deben, sus dividendos, cuándo presentan resultados y qué reglas de los grandes inversores cumplen.</p></div>
  </div>
</div></section>

<section class="honest"><div class="wrap honest-in">
  <h2>Información y opinión, no consejos a medida</h2>
  <p>Bolsik te cuenta qué pasa en los mercados. Los resúmenes los escribe una IA a partir de noticias públicas y siempre enlazan a la fuente original. Las opiniones sobre empresas las firma su autor, con fecha y hora, y son las mismas para todo el mundo: no conocen tu situación. <a href="/no-asesoramiento/">Aviso de no asesoramiento</a> · <a href="/quien-opina/">Quién opina y cómo</a>.</p>
</div></section>
</main>`,
});

// --- Páginas legales ---
function legalPage({ slug, key }) {
  const d = LEGAL[key];
  const sections = d.sections
    .map((s) => `<h2>${esc(s.h)}</h2>\n${fill(s.p).split('\n').map((l) => `<p>${linkify(l)}</p>`).join('\n')}`)
    .join('\n');
  return layout({
    title: d.title,
    path: `/${slug}/`,
    description: d.intro,
    body: `<main class="wrap doc"><h1>${esc(d.title)}</h1><p class="updated">${esc(d.updated)}</p><p class="intro">${linkify(fill(d.intro))}</p>\n${sections}</main>`,
  });
}

const contact = layout({
  title: 'Contacto',
  path: '/contacto/',
  description: 'Escríbenos para cualquier duda, error en una noticia o tema de privacidad.',
  body: `<main class="wrap doc"><h1>Contacto</h1>
<p class="intro">Para cualquier duda, una noticia con un error, una fuente que falta o un tema de privacidad, escríbenos:</p>
<p class="mail"><a href="mailto:${MAIL}">${MAIL}</a></p>
<p>Respondemos lo antes posible y, en temas de privacidad, siempre en menos de un mes.</p>
<p>Si un medio quiere que dejemos de enlazar o resumir sus noticias, también nos lo puede pedir aquí y lo haremos enseguida.</p></main>`,
});

const notFound = layout({
  title: 'Página no encontrada',
  path: '/404.html',
  description: 'Esta página no existe.',
  body: `<main class="wrap doc"><h1>Esta página no existe</h1><p class="intro">Puede que el enlace esté mal escrito. <a href="/">Vuelve a la portada</a>.</p></main>`,
});

// --- Escribir ---
if (!process.env.WEB_OUT && existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
const write = (p, s) => {
  mkdirSync(dirname(join(out, p)), { recursive: true });
  writeFileSync(join(out, p), s);
};
write('index.html', home);
for (const p of PAGES) write(`${p.slug}/index.html`, legalPage(p));
write('contacto/index.html', contact);
for (const p of studies.pages) write(`${p.path.slice(1)}index.html`, p.html);
write('404.html', notFound);
write('CNAME', 'bolsik.com\n');
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: https://bolsik.com/sitemap.xml\n');
const urls = ['/', ...studies.pages.map((p) => p.path), ...PAGES.map((p) => `/${p.slug}/`), '/contacto/'];
// lastmod = día de la generación: las páginas cambian con los datos de cada día y así
// los buscadores saben que deben volver a leerlas.
const hoy = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>https://bolsik.com${u}</loc><lastmod>${hoy}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// Clave de IndexNow (Bing, Yandex y otros): es pública por diseño; prueba que la web es nuestra.
write('55f092da130cc6945974e08a82c581c5.txt', '55f092da130cc6945974e08a82c581c5\n');
for (const f of ['styles.css', 'favicon.png', 'favicon.ico', 'icon-192.png', 'apple-touch-icon.png', 'icon-256.png', 'fonts']) cpSync(join(here, f), join(out, f), { recursive: true, force: true });
console.log('Web generada en', out);
