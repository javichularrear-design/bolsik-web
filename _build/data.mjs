// Datos de la web: los mismos que usa la app, leídos de Supabase con la clave pública (solo lectura,
// protegida por las reglas de la base de datos). Para probar sin red: WEB_DATA_DIR=/carpeta con JSON.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const URL = 'https://uhfhruroyhkybggrvugr.supabase.co/rest/v1';
const KEY = 'sb_publishable_qAX6cucKQhbqpK1qUNykzQ_wTUX7-nF';

async function all(table, select, order, filter = '') {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await fetch(`${URL}/${table}?select=${select}&order=${order}${filter}&limit=1000&offset=${offset}`, {
      headers: { apikey: KEY, authorization: `Bearer ${KEY}` },
    });
    if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

const ANNUAL =
  'ticker,fiscal_year,period_end,revenue,gross_profit,operating_income,net_income,eps_diluted,shares_diluted,total_assets,total_liabilities,equity,cash,long_term_debt,operating_cash_flow,capex,dividends_paid,current_assets,current_liabilities,d_and_a,dividends_per_share,filed';
const FILINGS = 'ticker,accn,form,filed,period_end,period_kind,fiscal_year,fiscal_period,revenue,revenue_prev,net_income,net_income_prev,eps,eps_prev';
const ANALYSES =
  'id,ticker,kind,title,body,verdict,market_view,has_position,entry_price,target_price,stop_price,horizon,closed_at,exit_price,close_note,published_at,companies(name)';

export async function loadData() {
  const dir = process.env.WEB_DATA_DIR;
  if (dir) {
    const r = (f) => JSON.parse(readFileSync(join(dir, `${f}.json`), 'utf8'));
    const opt = (f) => { try { return r(f); } catch { return []; } };
    return { companies: r('companies'), annual: r('annual'), filings: r('filings'), analyses: r('analyses'), scores: opt('scores'), ratioScores: opt('ratio_scores'), ratioDefs: opt('ratio_defs'), alerts: opt('alerts') };
  }
  const [companies, annual, filings, analyses, scores, ratioScores, ratioDefs, alerts] = await Promise.all([
    all('companies', 'ticker,name,sector,featured,next_results_est,last_results_at,category,peer_group', 'ticker'),
    all('fundamentals_annual', ANNUAL, 'ticker,fiscal_year.desc'),
    all('fundamentals_filings', FILINGS, 'ticker,filed.desc'),
    all('analyses', ANALYSES, 'published_at.desc', '&status=eq.publicado'),
    all('company_scores', 'ticker,score,label,peer_group,peer_n,as_of,salud,rentabilidad,crecimiento,calidad,alerts', 'ticker'),
    all('company_ratio_scores', 'ticker,key,value,peer_median,peer_n,points', 'ticker,key'),
    all('ratio_defs', 'key,category,ord,pillar,label,help,better,unit', 'category,ord'),
    all('company_alerts', 'ticker,kind,filed', 'ticker,filed.desc'),
  ]);
  return { companies, annual, filings, analyses, scores, ratioScores, ratioDefs, alerts };
}

/** Los «numeric» llegan como texto: a número. */
export function numeric(rows, keep) {
  return rows.map((r) => {
    const o = { ...r };
    for (const k of Object.keys(o)) if (!keep.includes(k) && o[k] != null && typeof o[k] === 'string') o[k] = Number(o[k]);
    return o;
  });
}
