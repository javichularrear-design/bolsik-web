// Bolsik · Estudio de una empresa a partir de sus cuentas oficiales.
// Todo son cálculos sobre datos públicos. Los criterios están inspirados en lo que Benjamin Graham
// («El inversor inteligente») y Warren Buffett (cartas a los accionistas) explican; no son una
// recomendación de compra o venta.

export type Annual = {
  fiscal_year: number;
  period_end: string;
  revenue: number | null;
  gross_profit: number | null;
  operating_income: number | null;
  net_income: number | null;
  eps_diluted: number | null;
  shares_diluted: number | null;
  total_assets: number | null;
  total_liabilities: number | null;
  equity: number | null;
  cash: number | null;
  long_term_debt: number | null;
  operating_cash_flow: number | null;
  capex: number | null;
  dividends_paid: number | null;
  current_assets: number | null;
  current_liabilities: number | null;
  d_and_a: number | null;
  dividends_per_share: number | null;
  filed: string | null;
};

export type Filing = {
  accn: string;
  form: string;
  filed: string;
  period_end: string;
  period_kind: 'Q' | 'FY';
  fiscal_year: number | null;
  fiscal_period: string | null;
  revenue: number | null;
  revenue_prev: number | null;
  net_income: number | null;
  net_income_prev: number | null;
  eps: number | null;
  eps_prev: number | null;
};

export type Status = 'pass' | 'fail' | 'partial' | 'na' | 'price';

export type Criterion = {
  name: string;
  rule: string; // la regla, en una frase
  value: string; // lo que tiene esta empresa
  status: Status;
  why: string; // por qué importa, para quien empieza
};

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export const fmtPct = (v: number | null, digits = 1) =>
  v == null ? '—' : `${v.toLocaleString('es-ES', { maximumFractionDigits: digits })} %`;
export const fmtSignedPct = (v: number | null) =>
  v == null ? '—' : Math.abs(v) < 0.05 ? '0 %' : `${v > 0 ? '+' : ''}${fmtPct(v, Math.abs(v) < 10 ? 1 : 0)}`;
export const fmtNum = (v: number | null, digits = 2) =>
  v == null ? '—' : v.toLocaleString('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export function fmtMoney(v: number | null): string {
  if (v == null) return '—';
  const m = v / 1e6;
  const txt = Math.abs(m) >= 1000 ? Math.round(m).toLocaleString('es-ES') : m.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  return `${txt} M$`;
}
const change = (cur: number | null, prev: number | null) =>
  isNum(cur) && isNum(prev) && prev > 0 ? (cur / prev - 1) * 100 : null;

/** Crecimiento medio anual entre el primer y el último valor positivo. */
function cagr(first: number | null, last: number | null, years: number): number | null {
  if (!isNum(first) || !isNum(last) || first <= 0 || last <= 0 || years <= 0) return null;
  return (Math.pow(last / first, 1 / years) - 1) * 100;
}

export type Study = {
  years: Annual[]; // los 10 últimos, del más reciente al más antiguo
  last: Annual | null;
  ebitda: number | null;
  currentRatio: number | null;
  roe10: number | null;
  netMargin10: number | null;
  revenueCagr: number | null;
  revenueCagrYears: number;
  profitableYears: number;
  dividend: { paidStreak: number; raisedStreak: number; dataYears: number; series: { year: number; dps: number }[] };
  graham: Criterion[];
  buffett: Criterion[];
  summary: string[];
};

export function buildStudy(all: Annual[], price: number | null = null): Study {
  const sorted = [...all].sort((a, b) => b.fiscal_year - a.fiscal_year);
  const years = sorted.slice(0, 10);
  const last = years[0] ?? null;

  const ebitda = last && isNum(last.operating_income) ? last.operating_income + (last.d_and_a ?? 0) : null;
  const currentRatio =
    last && isNum(last.current_assets) && isNum(last.current_liabilities) && last.current_liabilities > 0
      ? last.current_assets / last.current_liabilities
      : null;

  const roes = years.filter((y) => isNum(y.net_income) && isNum(y.equity) && y.equity > 0).map((y) => (100 * y.net_income!) / y.equity!);
  const roe10 = avg(roes);
  const margins = years.filter((y) => isNum(y.net_income) && isNum(y.revenue) && y.revenue > 0).map((y) => (100 * y.net_income!) / y.revenue!);
  const netMargin10 = avg(margins);

  const withRev = years.filter((y) => isNum(y.revenue) && y.revenue! > 0);
  const revenueCagrYears = withRev.length > 1 ? withRev[0].fiscal_year - withRev[withRev.length - 1].fiscal_year : 0;
  const revenueCagr = withRev.length > 1 ? cagr(withRev[withRev.length - 1].revenue, withRev[0].revenue, revenueCagrYears) : null;

  const withNi = years.filter((y) => isNum(y.net_income));
  const profitableYears = withNi.filter((y) => y.net_income! > 0).length;

  // Dividendos: con todos los años que tengamos (hasta 16).
  const divSeries = sorted
    .filter((y) => isNum(y.dividends_per_share) || isNum(y.dividends_paid))
    .map((y) => ({ year: y.fiscal_year, dps: y.dividends_per_share ?? 0, paid: (y.dividends_per_share ?? 0) > 0 || (y.dividends_paid ?? 0) > 0 }));
  let paidStreak = 0;
  for (const d of divSeries) {
    if (d.paid) paidStreak++;
    else break;
  }
  let raisedStreak = 0;
  for (let i = 0; i < divSeries.length - 1; i++) {
    if (divSeries[i].dps > 0 && divSeries[i].dps > divSeries[i + 1].dps) raisedStreak++;
    else break;
  }
  const dividend = {
    paidStreak,
    raisedStreak,
    dataYears: sorted.length,
    series: divSeries.filter((d) => d.dps > 0).map(({ year, dps }) => ({ year, dps })).reverse(),
  };

  // ── Graham: el «inversor defensivo» de «El inversor inteligente» (cap. 14) ──
  const graham: Criterion[] = [];
  graham.push({
    name: 'Tamaño suficiente',
    rule: 'Ventas de más de 1.000 M$ al año. Graham pedía 100 M$ en 1973; con la inflación de entonces a hoy serían unos 800 M$.',
    value: last ? fmtMoney(last.revenue) : '—',
    status: last && isNum(last.revenue) ? (last.revenue >= 1e9 ? 'pass' : 'fail') : 'na',
    why: 'Las empresas grandes suelen aguantar mejor las crisis que las pequeñas.',
  });
  graham.push({
    name: 'Solvencia a corto plazo',
    rule: 'Lo que tiene a corto plazo (activo corriente) es al menos el doble de lo que debe a corto plazo.',
    value: currentRatio == null ? 'No aplica a esta empresa' : `${fmtNum(currentRatio)} veces`,
    status: currentRatio == null ? 'na' : currentRatio >= 2 ? 'pass' : 'fail',
    why: 'Indica si puede pagar sus facturas del próximo año sin apuros. En bancos y aseguradoras no se mide así.',
  });
  const workingCapital = last && isNum(last.current_assets) && isNum(last.current_liabilities) ? last.current_assets - last.current_liabilities : null;
  graham.push({
    name: 'Deuda bajo control',
    rule: 'La deuda a largo plazo no supera el capital circulante (activo corriente − pasivo corriente).',
    value:
      workingCapital == null || !last || !isNum(last.long_term_debt)
        ? 'Sin datos suficientes'
        : `Deuda ${fmtMoney(last.long_term_debt)} · circulante ${fmtMoney(workingCapital)}`,
    status: workingCapital == null || !last || !isNum(last.long_term_debt) ? 'na' : last.long_term_debt <= workingCapital ? 'pass' : 'fail',
    why: 'Una empresa con poca deuda no depende de los bancos para sobrevivir a un mal año.',
  });
  graham.push({
    name: 'Beneficios estables',
    rule: 'Ha ganado dinero todos los años de los últimos 10.',
    value: withNi.length ? `${profitableYears} de ${withNi.length} años con beneficios` : '—',
    status: withNi.length < 10 ? (profitableYears === withNi.length && withNi.length ? 'partial' : withNi.length ? 'fail' : 'na') : profitableYears === 10 ? 'pass' : 'fail',
    why: 'Si una empresa gana dinero año tras año, incluso en crisis, su negocio es más fiable.',
  });
  graham.push({
    name: 'Dividendo ininterrumpido',
    rule: 'Ha pagado dividendo sin saltarse ningún año durante al menos 20 años.',
    value: paidStreak ? `${paidStreak} años seguidos en nuestros datos (tenemos ${sorted.length})` : 'No paga dividendo',
    status: paidStreak === 0 ? 'fail' : paidStreak >= 20 ? 'pass' : paidStreak === sorted.length ? 'partial' : 'fail',
    why: 'Pagar siempre dividendo exige ganar dinero de verdad y una dirección prudente.',
  });
  const eps = years.filter((y) => isNum(y.eps_diluted)).map((y) => y.eps_diluted!);
  const epsStart = eps.length >= 10 ? avg(eps.slice(-3)) : null;
  const epsEnd = eps.length >= 10 ? avg(eps.slice(0, 3)) : null;
  const epsGrowth = epsStart && epsEnd && epsStart > 0 ? (epsEnd / epsStart - 1) * 100 : null;
  graham.push({
    name: 'Crecimiento del beneficio',
    rule: 'El beneficio por acción ha crecido al menos un 33 % en 10 años (media de 3 años al principio y al final).',
    value: epsGrowth == null ? 'Hacen falta 10 años de datos' : fmtSignedPct(epsGrowth),
    status: epsGrowth == null ? 'na' : epsGrowth >= 33 ? 'pass' : 'fail',
    why: 'Una empresa que no crece acaba perdiendo terreno frente a la inflación y a sus rivales.',
  });
  const eps3 = eps.length >= 3 ? avg(eps.slice(0, 3)) : null;
  const per3 = price != null && eps3 && eps3 > 0 ? price / eps3 : null;
  graham.push({
    name: 'Precio moderado (PER)',
    rule: 'El precio no supera 15 veces el beneficio por acción medio de los últimos 3 años.',
    value: price == null ? 'Necesita el precio de la acción' : per3 == null ? 'Sin beneficios: no se puede calcular' : `PER ${fmtNum(per3, 1)}`,
    status: price == null ? 'price' : per3 == null ? 'fail' : per3 <= 15 ? 'pass' : 'fail',
    why: 'Pagar poco por cada euro de beneficio deja margen de seguridad si las cosas van peor de lo esperado.',
  });
  const bvps = last && isNum(last.equity) && isNum(last.shares_diluted) && last.shares_diluted > 0 ? last.equity / last.shares_diluted : null;
  const pb = price != null && bvps && bvps > 0 ? price / bvps : null;
  graham.push({
    name: 'Precio frente a lo que tiene (P/VC)',
    rule: 'El precio no supera 1,5 veces el valor contable por acción (o PER × P/VC no pasa de 22,5).',
    value: price == null ? 'Necesita el precio de la acción' : pb == null ? 'Patrimonio negativo: no se puede calcular' : `P/VC ${fmtNum(pb, 1)}`,
    status: price == null ? 'price' : pb == null ? 'fail' : pb <= 1.5 || (per3 != null && per3 * pb <= 22.5) ? 'pass' : 'fail',
    why: 'Compara lo que pagas con lo que la empresa tiene en su balance.',
  });

  // ── Ideas que Buffett repite en sus cartas: buen negocio, duradero, poca deuda, buen precio ──
  const buffett: Criterion[] = [];
  buffett.push({
    name: 'Rentabilidad alta (ROE)',
    rule: 'Gana al menos un 15 % al año sobre el dinero de sus accionistas, de media en 10 años.',
    value: roe10 == null ? 'Sin datos (patrimonio negativo o insuficiente)' : `${fmtPct(roe10, 0)} de media`,
    status: roe10 == null ? 'na' : roe10 >= 15 ? 'pass' : 'fail',
    why: 'Un ROE alto y constante suele indicar una ventaja que la competencia no puede copiar fácilmente.',
  });
  buffett.push({
    name: 'Márgenes amplios',
    rule: 'De cada 100 $ que vende, le quedan al menos 10 de beneficio (media de 10 años).',
    value: netMargin10 == null ? '—' : `${fmtPct(netMargin10, 0)} de media`,
    status: netMargin10 == null ? 'na' : netMargin10 >= 10 ? 'pass' : 'fail',
    why: 'Los márgenes altos indican que puede poner sus precios sin perder clientes.',
  });
  const debtYears = last && isNum(last.long_term_debt) && isNum(last.net_income) && last.net_income > 0 ? last.long_term_debt / last.net_income : null;
  buffett.push({
    name: 'Poca deuda',
    rule: 'Podría devolver toda su deuda a largo plazo con 4 años de beneficios o menos.',
    value: debtYears == null ? (last && last.long_term_debt === 0 ? 'Sin deuda a largo plazo' : 'Sin datos suficientes') : `${fmtNum(debtYears, 1)} años de beneficio`,
    status: debtYears == null ? (last && last.long_term_debt === 0 ? 'pass' : 'na') : debtYears <= 4 ? 'pass' : 'fail',
    why: 'Buffett prefiere negocios que no necesitan endeudarse para ir bien.',
  });
  let ups = 0, steps = 0;
  for (let i = 0; i < eps.length - 1; i++) {
    steps++;
    if (eps[i] > eps[i + 1]) ups++;
  }
  buffett.push({
    name: 'Beneficio que crece con constancia',
    rule: 'El beneficio por acción sube en al menos 7 de cada 9 años.',
    value: steps ? `Subió en ${ups} de ${steps} años` : '—',
    status: steps < 9 ? (steps ? 'partial' : 'na') : ups >= 7 ? 'pass' : 'fail',
    why: 'Un beneficio que crece de forma regular es más fácil de prever que uno que va a saltos.',
  });
  const capexRatio = avg(
    years.filter((y) => isNum(y.capex) && isNum(y.net_income) && y.net_income! > 0).map((y) => (100 * y.capex!) / y.net_income!),
  );
  buffett.push({
    name: 'Necesita poca inversión',
    rule: 'Lo que gasta en fábricas y equipos es menos de la mitad de lo que gana (media de 10 años).',
    value: capexRatio == null ? '—' : `${fmtPct(capexRatio, 0)} del beneficio`,
    status: capexRatio == null ? 'na' : capexRatio <= 50 ? 'pass' : 'fail',
    why: 'Si necesita reinvertir casi todo lo que gana, queda poco para los accionistas.',
  });
  const shares = years.filter((y) => isNum(y.shares_diluted));
  const sharesChange = shares.length >= 6 ? (shares[0].shares_diluted! / shares[5].shares_diluted! - 1) * 100 : null;
  buffett.push({
    name: 'Recompra acciones',
    rule: 'Hoy hay menos acciones que hace 5 años (cada acción es dueña de un trozo mayor).',
    value: sharesChange == null ? '—' : `${fmtSignedPct(sharesChange)} acciones en 5 años`,
    status: sharesChange == null ? 'na' : sharesChange < 0 ? 'pass' : 'fail',
    why: 'Recomprar acciones a buen precio reparte el negocio entre menos dueños.',
  });
  buffett.push({
    name: 'Precio razonable',
    rule: 'Buffett busca empresas maravillosas a precio razonable, no empresas normales a precio maravilloso.',
    value: price == null ? 'Necesita el precio de la acción' : per3 == null ? '—' : `PER ${fmtNum(per3, 1)}`,
    status: 'price',
    why: 'Hasta el mejor negocio puede ser mala inversión si se paga demasiado por él.',
  });

  // ── En pocas palabras ──
  const summary: string[] = [];
  if (last && isNum(last.revenue)) {
    summary.push(
      revenueCagr != null && revenueCagrYears >= 3
        ? `Vende ${fmtMoney(last.revenue)} al año. En los últimos ${revenueCagrYears} años sus ventas han ${revenueCagr >= 0 ? 'crecido' : 'caído'} un ${fmtPct(Math.abs(revenueCagr), 0)} de media cada año.`
        : `Vende ${fmtMoney(last.revenue)} al año.`,
    );
  }
  if (withNi.length >= 3) {
    summary.push(
      profitableYears === withNi.length
        ? `Ha ganado dinero en todos los últimos ${withNi.length} años.`
        : `Ha ganado dinero en ${profitableYears} de los últimos ${withNi.length} años.`,
    );
  }
  if (last && isNum(last.net_income) && isNum(last.revenue) && last.revenue > 0 && last.net_income > 0) {
    summary.push(`De cada 100 $ que vende, le quedan ${Math.round((100 * last.net_income) / last.revenue)} de beneficio.`);
  }
  if (paidStreak > 0) {
    summary.push(
      raisedStreak >= 2
        ? `Paga dividendo todos los años de nuestros datos (${paidStreak}) y lo ha subido ${raisedStreak} años seguidos.`
        : `Paga dividendo desde hace al menos ${paidStreak} años.`,
    );
  } else if (sorted.length >= 3) {
    summary.push('No reparte dividendo: reinvierte o recompra acciones con lo que gana.');
  }
  const count = (cs: Criterion[]) => {
    const evaluable = cs.filter((c) => c.status === 'pass' || c.status === 'fail');
    return { pass: evaluable.filter((c) => c.status === 'pass').length, total: evaluable.length };
  };
  void count;

  return { years, last, ebitda, currentRatio, roe10, netMargin10, revenueCagr, revenueCagrYears, profitableYears, dividend, graham, buffett, summary };
}

// ── Resultados de cada presentación ──

const PERIOD: Record<string, string> = { Q1: '1.er trimestre', Q2: '2.º trimestre', Q3: '3.er trimestre', Q4: '4.º trimestre', FY: 'año completo' };

const MONTHS = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];

/** «Resultados del 3.er trimestre 2027 (hasta oct. 2026)»: el año es el que usa la empresa, que a veces no coincide con el natural. */
export function filingTitle(f: Filing): string {
  const p = f.period_kind === 'FY' ? 'Resultados anuales' : `Resultados del ${PERIOD[f.fiscal_period ?? ''] ?? 'trimestre'}`;
  const end = new Date(`${f.period_end}T12:00:00Z`);
  const until = `hasta ${MONTHS[end.getUTCMonth()]} ${end.getUTCFullYear()}`;
  return f.fiscal_year ? `${p} ${f.fiscal_year} (${until})` : `${p} (${until})`;
}

/** «1.er trimestre (ago.-oct. 2026)» o «Año completo (nov. 2025-oct. 2026)». */
export function periodLabel(f: Filing): string {
  const end = new Date(`${f.period_end}T12:00:00Z`);
  const months = f.period_kind === 'FY' ? 12 : 3;
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - months + 1, 1));
  const range =
    start.getUTCFullYear() === end.getUTCFullYear()
      ? `${MONTHS[start.getUTCMonth()]}-${MONTHS[end.getUTCMonth()]} ${end.getUTCFullYear()}`
      : `${MONTHS[start.getUTCMonth()]} ${start.getUTCFullYear()}-${MONTHS[end.getUTCMonth()]} ${end.getUTCFullYear()}`;
  const name = f.period_kind === 'FY' ? 'Año completo' : PERIOD[f.fiscal_period ?? ''] ?? 'Trimestre';
  return `${name[0].toUpperCase()}${name.slice(1)} (${range})`;
}

/**
 * Resultados ordenados para seguirlos fácil: por año fiscal (el más reciente primero) y, dentro de
 * cada año, 1.er, 2.º y 3.er trimestre y el año completo, en ese orden.
 */
export function groupFilings(filings: Filing[], years = 2): { fiscalYear: number | null; items: Filing[] }[] {
  const byYear = new Map<number | null, Filing[]>();
  for (const f of filings) {
    const k = f.fiscal_year;
    if (!byYear.has(k)) byYear.set(k, []);
    const list = byYear.get(k)!;
    if (!list.some((x) => x.period_end === f.period_end && x.period_kind === f.period_kind)) list.push(f);
  }
  return [...byYear.entries()]
    .sort((a, b) => (b[0] ?? 0) - (a[0] ?? 0))
    .slice(0, years)
    .map(([fiscalYear, items]) => ({
      fiscalYear,
      items: items.sort((a, b) => (a.period_kind === b.period_kind ? (a.period_end < b.period_end ? -1 : 1) : a.period_kind === 'FY' ? 1 : -1)),
    }));
}

export type FilingLine = { label: string; value: string; change: number | null };

/** ¿El BPA cuadra con el beneficio y el número de acciones? Algunas empresas lo publican con errores de escala. */
export function epsLooksRight(f: Filing, shares: number | null): boolean {
  if (!isNum(f.eps) || !isNum(f.net_income) || !isNum(shares) || shares <= 0 || f.eps === 0) return isNum(f.eps);
  const implied = f.net_income / f.eps;
  const ratio = implied / shares;
  return ratio > 0.3 && ratio < 3;
}

export function filingLines(f: Filing, shares: number | null = null): FilingLine[] {
  const lines: FilingLine[] = [];
  if (f.revenue != null) lines.push({ label: 'Ventas', value: fmtMoney(f.revenue), change: change(f.revenue, f.revenue_prev) });
  if (f.net_income != null) lines.push({ label: 'Beneficio', value: fmtMoney(f.net_income), change: change(f.net_income, f.net_income_prev) });
  if (f.eps != null && epsLooksRight(f, shares)) lines.push({ label: 'BPA', value: `${fmtNum(f.eps)} $`, change: change(f.eps, f.eps_prev) });
  return lines;
}

/** Resumen en una frase, escrito a partir de los números (sin IA). */
export function filingSummary(f: Filing): string {
  const r = change(f.revenue, f.revenue_prev);
  const n = change(f.net_income, f.net_income_prev);
  const vs = f.period_kind === 'FY' ? 'el año anterior' : 'el mismo trimestre del año pasado';
  if (isNum(f.net_income) && f.net_income < 0) {
    return isNum(f.net_income_prev) && f.net_income_prev < 0
      ? `Sigue en pérdidas, como en ${vs}.`
      : `Ha tenido pérdidas, cuando en ${vs} ganaba dinero.`;
  }
  if (isNum(f.net_income) && isNum(f.net_income_prev) && f.net_income_prev < 0) return `Vuelve a ganar dinero: en ${vs} tuvo pérdidas.`;
  if (r == null && n == null) return 'Sin datos del año anterior para comparar.';
  const word = (v: number) => (v >= 15 ? 'mucho más' : v >= 3 ? 'más' : v > -3 ? 'casi lo mismo' : v > -15 ? 'menos' : 'mucho menos');
  if (r != null && n != null) {
    if (r >= 3 && n >= 3) return `Vende ${word(r)} y gana ${word(n)} que en ${vs}.`;
    if (r >= 3 && n < -3) return `Vende más que en ${vs}, pero gana ${word(n)}.`;
    if (r < -3 && n >= 3) return `Vende menos que en ${vs}, pero gana ${word(n)}.`;
    return `Vende ${word(r)} y gana ${word(n)} que en ${vs}.`;
  }
  return n != null ? `Gana ${word(n)} que en ${vs}.` : `Vende ${word(r!)} que en ${vs}.`;
}

// ─── Nota de la empresa en cuatro partes, explicada en sencillo ───
// La usan la app y la web. Los números salen de la base de datos (refresh_scores);
// aquí solo se traducen a frases que se entienden sin saber de finanzas.

export type PillarKey = 'salud' | 'rentabilidad' | 'crecimiento' | 'calidad';
export const PILLARS: { key: PillarKey; name: string; question: string }[] = [
  { key: 'salud', name: 'Salud', question: '¿Puede con sus deudas?' },
  { key: 'rentabilidad', name: 'Rentabilidad', question: '¿Gana mucho con lo que invierte?' },
  { key: 'crecimiento', name: 'Crecimiento', question: '¿Está creciendo?' },
  { key: 'calidad', name: 'Calidad', question: '¿Son fiables sus números?' },
];

export type Light = 'verde' | 'amarillo' | 'rojo';
export const light = (score: number | null): Light | null => (score == null ? null : score >= 60 ? 'verde' : score >= 40 ? 'amarillo' : 'rojo');
export const LIGHT_EMOJI: Record<Light, string> = { verde: '🟢', amarillo: '🟡', rojo: '🔴' };

export const ALERT_TEXT: Record<string, string> = {
  cuentas_rehechas: 'Ha tenido que rehacer cuentas que ya había publicado (dijo que no eran fiables).',
  cuentas_tarde: 'Avisó de que no iba a presentar sus cuentas a tiempo.',
  cambio_auditor: 'Ha cambiado de auditor (la empresa que revisa sus cuentas).',
};

const n1 = (v: number, max = 1) => v.toLocaleString('es-ES', { maximumFractionDigits: Math.abs(v) < 10 ? max : 0 });

/** El dato de un ratio, dicho como en la vida real. */
export function ratioPhrase(key: string, v: number): string {
  const pctA = (x: number) => `${n1(Math.abs(x))} %`;
  switch (key) {
    case 'deuda_neta_ebitda':
      return v <= 0 ? 'Tiene más dinero en caja que deudas.' : `Tardaría unos ${n1(v)} años en pagar toda su deuda con lo que gana el negocio.`;
    case 'cobertura_intereses':
      return v >= 100 ? 'Lo que paga de intereses es casi nada comparado con lo que gana.' : `Lo que gana cubre ${n1(v)} veces lo que paga de intereses.`;
    case 'fcf_deuda':
      return v >= 500 ? 'No tiene deuda.' : v <= 0 ? 'Ahora mismo no le sobra dinero para ir devolviendo su deuda.' : `Con el dinero que le sobra en un año podría devolver el ${pctA(Math.min(v, 100))} de su deuda.`;
    case 'liquidez':
      return `Por cada 1 $ que tiene que pagar este año, tiene ${n1(v, 2)} $ a mano.`;
    case 'apalancamiento':
      return `De todo lo que tiene, el ${n1(100 / v, 0)} % es dinero de sus accionistas y el resto, prestado.`;
    case 'roic':
      return `Por cada 100 $ metidos en el negocio, gana ${n1(v)} $ al año.`;
    case 'roic_5a':
      return `De media en los últimos 5 años, ha ganado ${n1(v)} $ al año por cada 100 $ metidos en el negocio.`;
    case 'roe':
      return `Por cada 100 $ de sus accionistas, gana ${n1(v)} $ al año.`;
    case 'roe_5a':
      return `De media en los últimos 5 años, ha ganado ${n1(v)} $ al año por cada 100 $ de sus accionistas.`;
    case 'roa':
      return `Por cada 100 $ que tiene en activos, gana ${n1(v, 2)} $ al año.`;
    case 'margen_operativo':
      return `De cada 100 $ que vende, le quedan ${n1(v)} $ después de pagar los costes del negocio.`;
    case 'margen_neto':
      return v < 0 ? `Pierde ${n1(-v)} $ por cada 100 $ que ingresa.` : `De cada 100 $ que ingresa, ${n1(v)} $ son beneficio.`;
    case 'cagr_ventas_5a':
      return v >= 0 ? `Sus ventas crecen un ${pctA(v)} al año (últimos 5 años).` : `Sus ventas bajan un ${pctA(v)} al año (últimos 5 años).`;
    case 'cagr_ventas_10a':
      return v >= 0 ? `En 10 años, sus ventas han crecido un ${pctA(v)} al año.` : `En 10 años, sus ventas han bajado un ${pctA(v)} al año.`;
    case 'cagr_bpa_5a':
      return v >= 0 ? `Lo que gana por cada acción crece un ${pctA(v)} al año.` : `Lo que gana por cada acción baja un ${pctA(v)} al año.`;
    case 'cagr_caja_5a':
      return v >= 0 ? `El dinero que le entra por el negocio crece un ${pctA(v)} al año.` : `El dinero que le entra por el negocio baja un ${pctA(v)} al año.`;
    case 'conversion_caja_3a':
      return v <= 0
        ? 'Su beneficio de los últimos 3 años no se ha convertido en dinero en caja.'
        : v >= 100
          ? 'Todo su beneficio llega de verdad a la caja (o incluso más).'
          : `De cada 100 $ de beneficio, ${n1(v, 0)} $ llegan de verdad a la caja.`;
    case 'cambio_acciones_5a':
      return v <= -0.5
        ? `Cada año tiene un ${pctA(v)} menos de acciones: las recompra, y la parte de cada accionista crece.`
        : v >= 0.5
          ? `Cada año emite un ${pctA(v)} más de acciones: la parte de cada accionista se diluye.`
          : 'Su número de acciones apenas cambia.';
    case 'anos_beneficio_10a':
      return v >= 10 ? 'Ha ganado dinero todos los años de la última década.' : `Ha ganado dinero ${n1(v, 0)} de los últimos 10 años.`;
    case 'eficiencia':
      return `Le cuesta ${n1(v, 0)} $ funcionar por cada 100 $ que ingresa.`;
    case 'coste_riesgo':
      return `Aparta ${n1(v, 2)} $ para posibles impagos por cada 100 $ que presta.`;
    case 'morosidad':
      return `${n1(v, 2)} de cada 100 $ que ha prestado no se están devolviendo.`;
    case 'solvencia_tier1':
      return `Su colchón de capital de máxima calidad es del ${n1(v)} % de sus riesgos.`;
    case 'siniestralidad':
      return `Paga ${n1(v, 0)} $ en siniestros por cada 100 $ de primas que cobra.`;
    case 'deuda_patrimonio':
      return `Debe ${n1(v, 2)} $ por cada 1 $ de sus accionistas.`;
    default:
      return '';
  }
}

/** Cómo queda frente a su grupo, según los puntos (1-10). */
export const comparePhrase = (points: number) =>
  points >= 8 ? 'Mejor que casi todas las de su grupo' : points >= 6 ? 'Mejor que la mayoría de su grupo' : points >= 4 ? 'En la media de su grupo' : points >= 2 ? 'Peor que la mayoría de su grupo' : 'De las peores de su grupo';

export type ScoreInput = {
  score: number;
  label: string;
  peer_group: string | null;
  pillars: Partial<Record<PillarKey, number | null>>;
  ratios: { key: string; pillar: PillarKey; value: number; points: number }[];
  alerts: string[];
};

const listEs = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);

/** Resumen de 2-4 frases para leer en 10 segundos. */
export function scoreSummary(s: ScoreInput): string[] {
  const out: string[] = [];
  const grupo = s.peer_group ? ` frente a otras empresas de «${s.peer_group}»` : ' frente a su sector';
  out.push(`Nota ${s.score} de 100: ${s.label.toLowerCase()}${grupo}.`);
  const got = PILLARS.filter((p) => s.pillars[p.key] != null);
  const strong = got.filter((p) => (s.pillars[p.key] as number) >= 60);
  const weak = got.filter((p) => (s.pillars[p.key] as number) < 40).sort((a, b) => (s.pillars[a.key] as number) - (s.pillars[b.key] as number));
  const best = [...s.ratios].sort((a, b) => b.points - a.points)[0];
  if (strong.length && best && best.points >= 7) {
    out.push(`Destaca en ${listEs(strong.map((p) => p.name.toLowerCase()))}. ${ratioPhrase(best.key, best.value)}`);
  } else if (strong.length) {
    out.push(`Destaca en ${listEs(strong.map((p) => p.name.toLowerCase()))}.`);
  }
  if (weak.length) {
    const w = weak[0];
    const worst = s.ratios.filter((r) => r.pillar === w.key).sort((a, b) => a.points - b.points)[0];
    out.push(`Su punto flojo es ${w.key === 'crecimiento' ? 'el' : 'la'} ${w.name.toLowerCase()}.${worst ? ` ${ratioPhrase(worst.key, worst.value)}` : ''}`);
  } else if (got.length) {
    out.push('No tiene ningún punto claramente flojo frente a su grupo.');
  }
  if (s.alerts.length) out.push(`Ojo: ${ALERT_TEXT[s.alerts[0]] ?? 'tiene alguna alerta en sus avisos oficiales.'}`);
  return out;
}

// ─── Los grandes inversores: sus criterios publicados, aplicados a la empresa ───
// No es lo que cada uno opinaría (eso no lo sabemos): es comprobar, con las cuentas oficiales,
// si la empresa cumple las reglas que ellos mismos explicaron en sus libros, cartas o estudios.

export type Investor = { key: string; name: string; who: string; idea: string; criteria: Criterion[] };

const pct = (a: number | null | undefined, b: number | null | undefined) => (isNum(a) && isNum(b) && b !== 0 ? (100 * a) / b : null);

export function buildInvestors(all: Annual[], price: number | null = null): Investor[] {
  const study = buildStudy(all, price);
  const years = study.years; // del más reciente al más antiguo
  const y0 = years[0], y1 = years[1];
  const eps = years.filter((y) => isNum(y.eps_diluted)).map((y) => y.eps_diluted!);
  const epsCagr5 = eps.length >= 6 && eps[0] > 0 && eps[5] > 0 ? cagr(eps[5], eps[0], 5) : null;
  const de = y0 && isNum(y0.long_term_debt) && isNum(y0.equity) && y0.equity > 0 ? y0.long_term_debt / y0.equity : null;
  const shares = years.filter((y) => isNum(y.shares_diluted));
  const sharesChange5 = shares.length >= 6 ? (shares[0].shares_diluted! / shares[5].shares_diluted! - 1) * 100 : null;

  // ── Peter Lynch ──
  const lynch: Criterion[] = [
    {
      name: 'Crece a buen ritmo, sin pasarse',
      rule: 'El beneficio por acción crece entre un 10 % y un 25 % al año (últimos 5 años). Lynch desconfiaba de crecimientos mucho más altos porque rara vez duran.',
      value: epsCagr5 == null ? 'Sin datos de 5 años con beneficios' : `${fmtSignedPct(epsCagr5)} al año`,
      status: epsCagr5 == null ? 'na' : epsCagr5 >= 10 && epsCagr5 <= 25 ? 'pass' : 'fail',
      why: 'Una empresa que crece de forma sostenida hace subir su beneficio, y con el tiempo, su valor.',
    },
    {
      name: 'Balance fuerte',
      rule: 'La deuda a largo plazo es menos de la mitad del dinero de los accionistas.',
      value: de == null ? 'Sin datos (o patrimonio negativo)' : `Deuda = ${fmtPct(100 * de, 0)} del patrimonio`,
      status: de == null ? 'na' : de < 0.5 ? 'pass' : 'fail',
      why: 'Una empresa con poca deuda no puede quebrar por culpa de los bancos en un mal año.',
    },
    {
      name: 'Más caja que deuda',
      rule: 'Tiene más dinero en caja que deuda a largo plazo.',
      value: y0 && isNum(y0.cash) ? `Caja ${fmtMoney(y0.cash)} · deuda ${fmtMoney(y0.long_term_debt ?? 0)}` : '—',
      status: y0 && isNum(y0.cash) ? (y0.cash >= (y0.long_term_debt ?? 0) ? 'pass' : 'fail') : 'na',
      why: 'La caja da margen para aguantar crisis, comprar rivales o recomprar acciones.',
    },
    {
      name: 'Recompra sus acciones',
      rule: 'Hoy hay menos acciones que hace 5 años.',
      value: sharesChange5 == null ? '—' : `${fmtSignedPct(sharesChange5)} acciones en 5 años`,
      status: sharesChange5 == null ? 'na' : sharesChange5 < 0 ? 'pass' : 'fail',
      why: 'Si la propia empresa compra sus acciones, cree que valen la pena, y cada accionista tiene un trozo mayor.',
    },
    {
      name: 'Precio según su crecimiento (PEG)',
      rule: 'El PER dividido entre el crecimiento del beneficio no pasa de 1.',
      value: 'Necesita el precio de la acción',
      status: 'price',
      why: 'Pagar 20 veces el beneficio puede ser barato si crece un 25 % al año, y caro si crece un 5 %.',
    },
  ];

  // ── Terry Smith ──
  const roics = years.slice(0, 5).map((y) => {
    const inv = isNum(y.equity) ? y.equity + (y.long_term_debt ?? 0) - (y.cash ?? 0) : null;
    return isNum(y.operating_income) && inv && inv > 0 ? (100 * y.operating_income * 0.79) / inv : null;
  }).filter(isNum);
  const roic5 = roics.length >= 3 ? avg(roics) : null;
  const gm = y0 ? pct(y0.gross_profit, y0.revenue) : null;
  const fcf3 = years.slice(0, 3).filter((y) => isNum(y.operating_cash_flow) && isNum(y.net_income));
  const conv = fcf3.length === 3 ? pct(fcf3.reduce((a, y) => a + y.operating_cash_flow! - (y.capex ?? 0), 0), fcf3.reduce((a, y) => a + y.net_income!, 0)) : null;
  const revs = years.filter((y) => isNum(y.revenue) && y.revenue! > 0);
  const revCagr5 = revs.length >= 6 ? cagr(revs[5].revenue, revs[0].revenue, 5) : null;
  const smith: Criterion[] = [
    {
      name: 'Gana mucho con lo que invierte',
      rule: 'Lo que gana el negocio (después de impuestos) es más del 20 % de lo invertido en él, de media en 5 años.',
      value: roic5 == null ? 'Sin datos suficientes' : `${fmtPct(roic5, 0)} de media`,
      status: roic5 == null ? 'na' : roic5 >= 20 ? 'pass' : 'fail',
      why: 'Si cada euro que mete en el negocio le rinde mucho, puede crecer sin pedir dinero prestado.',
    },
    {
      name: 'Margen bruto alto',
      rule: 'De cada 100 $ que vende, le quedan al menos 50 $ tras pagar lo que cuesta fabricarlo o comprarlo.',
      value: gm == null ? 'No lo publica' : `${fmtPct(gm, 0)}`,
      status: gm == null ? 'na' : gm >= 50 ? 'pass' : 'fail',
      why: 'Un margen bruto alto suele indicar una marca o un producto que los clientes no cambian por precio.',
    },
    {
      name: 'El beneficio se convierte en dinero',
      rule: 'Al menos 90 de cada 100 $ de beneficio llegan a la caja, tras invertir en el negocio (últimos 3 años).',
      value: conv == null ? '—' : `${fmtNum(Math.min(conv, 999), 0)} de cada 100 $`,
      status: conv == null ? 'na' : conv >= 90 ? 'pass' : 'fail',
      why: 'El beneficio de las cuentas puede maquillarse; el dinero que entra en la caja, mucho menos.',
    },
    {
      name: 'Poca deuda',
      rule: 'La deuda a largo plazo es menor que el dinero de los accionistas.',
      value: de == null ? 'Sin datos (o patrimonio negativo)' : `Deuda = ${fmtPct(100 * de, 0)} del patrimonio`,
      status: de == null ? 'na' : de < 1 ? 'pass' : 'fail',
      why: 'Una buena empresa no necesita endeudarse mucho para ir bien.',
    },
    {
      name: 'Sigue creciendo',
      rule: 'Sus ventas crecen más de un 5 % al año (últimos 5 años).',
      value: revCagr5 == null ? '—' : `${fmtSignedPct(revCagr5)} al año`,
      status: revCagr5 == null ? 'na' : revCagr5 >= 5 ? 'pass' : 'fail',
      why: 'Una empresa de calidad tiene que poder reinvertir y seguir creciendo.',
    },
    {
      name: 'No pagar de más',
      rule: 'El dinero libre que genera al año, frente a lo que cuesta la empresa en bolsa, es razonable.',
      value: 'Necesita el precio de la acción',
      status: 'price',
      why: 'Incluso la mejor empresa es mala compra si se paga demasiado por ella.',
    },
  ];

  // ── Piotroski (F-Score): 9 pruebas de si la empresa está mejorando ──
  const piotroski: Criterion[] = [];
  if (y0 && y1) {
    const roa = (y: Annual) => pct(y.net_income, y.total_assets);
    const lev = (y: Annual) => pct(y.long_term_debt ?? 0, y.total_assets);
    const cr = (y: Annual) => (isNum(y.current_assets) && isNum(y.current_liabilities) && y.current_liabilities > 0 ? y.current_assets / y.current_liabilities : null);
    const gmY = (y: Annual) => pct(y.gross_profit, y.revenue);
    const turn = (y: Annual) => (isNum(y.revenue) && isNum(y.total_assets) && y.total_assets > 0 ? y.revenue / y.total_assets : null);
    const test = (name: string, rule: string, a: number | null, b: number | null, ok: (a: number, b: number) => boolean, fmt: (a: number, b: number) => string, why: string): Criterion => ({
      name, rule, why,
      value: a == null || b == null ? 'Sin datos' : fmt(a, b),
      status: a == null || b == null ? 'na' : ok(a, b) ? 'pass' : 'fail',
    });
    const ry = `${y0.fiscal_year} frente a ${y1.fiscal_year}`;
    piotroski.push(
      test('Gana dinero', 'El beneficio del último año es positivo.', y0.net_income ?? null, 0, (a) => a > 0, (a) => fmtMoney(a), 'Lo primero: que el negocio dé beneficios.'),
      test('Le entra dinero por el negocio', 'El flujo de caja de las operaciones es positivo.', y0.operating_cash_flow ?? null, 0, (a) => a > 0, (a) => fmtMoney(a), 'Que la caja confirme lo que dicen las cuentas.'),
      test('Más rentable que el año anterior', `Su beneficio sobre activos sube (${ry}).`, roa(y0), roa(y1), (a, b) => a > b, (a, b) => `${fmtPct(a)} frente a ${fmtPct(b)}`, 'Una empresa que mejora suele seguir mejorando.'),
      test('El dinero supera al beneficio', 'Le entra más dinero por el negocio que lo que dice su beneficio.', y0.operating_cash_flow ?? null, y0.net_income ?? null, (a, b) => a > b, (a, b) => `${fmtMoney(a)} frente a ${fmtMoney(b)}`, 'Si el beneficio es mayor que el dinero que entra, puede estar «inflado».'),
      test('Menos deuda', `Su deuda a largo plazo pesa menos sobre sus activos (${ry}).`, lev(y0), lev(y1), (a, b) => a <= b, (a, b) => `${fmtPct(a)} frente a ${fmtPct(b)}`, 'Bajar deuda reduce el riesgo.'),
      test('Más desahogo a corto plazo', `Tiene más activos corrientes por cada dólar que debe a corto plazo (${ry}).`, cr(y0), cr(y1), (a, b) => a > b, (a, b) => `${fmtNum(a)} frente a ${fmtNum(b)}`, 'Más margen para pagar las facturas del año.'),
      test('No emite acciones nuevas', `El número de acciones no sube (${ry}).`, y0.shares_diluted ?? null, y1.shares_diluted ?? null, (a, b) => a <= b * 1.005, (a, b) => fmtSignedPct((a / b - 1) * 100), 'Emitir acciones puede ser señal de que le falta dinero.'),
      test('Mejor margen bruto', `Le queda más de cada venta tras pagar lo que cuesta el producto (${ry}).`, gmY(y0), gmY(y1), (a, b) => a > b, (a, b) => `${fmtPct(a)} frente a ${fmtPct(b)}`, 'Mejores márgenes suelen indicar más poder frente a clientes y proveedores.'),
      test('Saca más partido a lo que tiene', `Vende más por cada dólar de activos (${ry}).`, turn(y0), turn(y1), (a, b) => a > b, (a, b) => `${fmtNum(a)} frente a ${fmtNum(b)}`, 'Usar mejor sus fábricas, tiendas o máquinas es eficiencia.'),
    );
  }

  return [
    {
      key: 'graham', name: 'Benjamin Graham',
      who: 'Benjamin Graham (1894-1976), profesor de Warren Buffett y padre de la inversión en valor.',
      idea: 'En «El inversor inteligente» dio una lista de requisitos para el inversor prudente: empresas grandes, solventes, con beneficios estables y a buen precio.',
      criteria: study.graham,
    },
    {
      key: 'buffett', name: 'Warren Buffett',
      who: 'Warren Buffett (1930), presidente de Berkshire Hathaway durante casi 60 años.',
      idea: 'En sus cartas anuales a los accionistas repite qué busca: negocios buenos y duraderos, con poca deuda, a un precio razonable.',
      criteria: study.buffett,
    },
    {
      key: 'lynch', name: 'Peter Lynch',
      who: 'Peter Lynch (1944) gestionó el fondo Magellan de Fidelity de 1977 a 1990.',
      idea: 'En «Un paso por delante de Wall Street» explica que buscaba empresas que crecen a buen ritmo, con poca deuda y a un precio acorde con su crecimiento.',
      criteria: lynch,
    },
    {
      key: 'smith', name: 'Terry Smith',
      who: 'Terry Smith (1953) fundó en 2010 la gestora británica Fundsmith.',
      idea: 'Resume su método en tres ideas: comprar buenas empresas, no pagar de más por ellas y no hacer nada (aguantarlas muchos años).',
      criteria: smith,
    },
    {
      key: 'piotroski', name: 'Joseph Piotroski',
      who: 'Joseph Piotroski es profesor de contabilidad. En el año 2000 publicó un estudio con una puntuación de 9 pruebas (el «F-Score»).',
      idea: 'Cada prueba mira si la empresa ha mejorado respecto al año anterior: beneficio, caja, deuda, márgenes y eficiencia. 8 o 9 aprobadas es muy buena señal; 0 a 2, mala.',
      criteria: piotroski,
    },
  ];
}

/** «4 de 5»: criterios cumplidos de los que se pueden medir. */
export function investorScore(cs: Criterion[]): { pass: number; total: number } {
  const m = cs.filter((c) => c.status === 'pass' || c.status === 'fail');
  return { pass: m.filter((c) => c.status === 'pass').length, total: m.length };
}

// ─── Opiniones firmadas: plazo y aviso de riesgos (normas de recomendaciones de inversión) ───
export const HORIZON: Record<string, string> = { corto: 'menos de 1 año', medio: 'de 1 a 3 años', largo: '3 años o más' };
/** «a 3 años o más»; para operaciones antiguas con texto libre, ese texto. */
export const horizonText = (h: string | null | undefined) => (!h ? null : HORIZON[h] ? `Plazo: ${HORIZON[h]}` : `Plazo: ${h}`);
export const RISK_NOTE =
  'Es una opinión general publicada para todos, no una recomendación adaptada a ti. Invertir en bolsa conlleva el riesgo de perder parte o todo el dinero, y lo que pasó antes no garantiza lo que pasará.';
