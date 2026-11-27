// Shared price fetching (used by bg.js and popup.js). Public market data, USDT pairs.
const DEFAULTS = { watch: ['BTC', 'ETH', 'SOL', 'TON'], badge: 'BTC', alerts: [] };

function usdtMap(rows, sym, px, sep) {
  const m = {};
  for (const r of rows) {
    const s = sym(r);
    if (s && s.endsWith(sep + 'USDT') && +px(r) > 0) m[s.slice(0, -(4 + sep.length))] = +px(r);
  }
  return m;
}

async function fetchJSON(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}

// Returns {SYM: priceUSD} for requested symbols (missing symbols are absent).
async function getPrices(symbols) {
  const want = [...new Set(symbols.map((s) => s.toUpperCase()))];
  if (!want.length) return {};
  try {
    const q = encodeURIComponent(JSON.stringify(want.map((s) => s + 'USDT')));
    const j = await fetchJSON('https://data-api.binance.vision/api/v3/ticker/price?symbols=' + q);
    const m = usdtMap(j, (r) => r.symbol, (r) => r.price, '');
    if (want.every((s) => s in m)) return m;
    throw new Error('missing symbols');
  } catch (e) {
    // Binance rejects the whole request if one symbol is unknown, so fall back to all OKX tickers.
    const j = await fetchJSON('https://www.okx.com/api/v5/market/tickers?instType=SPOT');
    const all = usdtMap(j.data || [], (r) => r.instId, (r) => r.last, '-');
    const m = {};
    for (const s of want) if (s in all) m[s] = all[s];
    return m;
  }
}

function fmt(p) {
  if (p >= 1000) return p.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (p >= 1) return p.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return p.toPrecision(4);
}

// Badge has room for ~4 characters.
function badgeText(p) {
  if (p >= 100000) return Math.round(p / 1000) + 'k';
  if (p >= 10000) return (p / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (p >= 1000) return (p / 1000).toFixed(1) + 'k';
  if (p >= 100) return String(Math.round(p));
  if (p >= 1) return p.toFixed(2).slice(0, 4);
  if (p >= 0.01) return p.toFixed(2).slice(1);
  return p.toExponential(0);
}

async function getState() {
  const s = await chrome.storage.local.get(DEFAULTS);
  return { watch: s.watch, badge: s.badge, alerts: s.alerts };
}
