const $ = (id) => document.getElementById(id);
const clean = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
let st;

function cell(tr, text, cls) { const td = tr.insertCell(); td.textContent = text; if (cls) td.className = cls; return td; }
function btn(td, label, cls, fn) { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; td.appendChild(b); }

async function save(patch) { await chrome.storage.local.set(patch); st = await getState(); chrome.runtime.sendMessage('refresh').catch(() => {}); }

async function render() {
  st = await getState();
  let px = {};
  try { px = await getPrices([...st.watch, ...st.alerts.map((a) => a.sym)]); $('err').textContent = ''; }
  catch (e) { $('err').textContent = 'Price source unavailable, retrying in a minute.'; }
  const w = $('watch'); w.innerHTML = '';
  for (const s of st.watch) {
    const tr = w.insertRow();
    btn(tr.insertCell(), s === st.badge ? '★' : '☆', 'x', () => save({ badge: s }).then(render));
    cell(tr, s, s === st.badge ? 'badge' : '');
    cell(tr, px[s] ? '$' + fmt(px[s]) : '—', 'p');
    btn(tr.insertCell(), '×', 'x', () => save({ watch: st.watch.filter((x) => x !== s) }).then(render));
  }
  const a = $('alerts'); a.innerHTML = '';
  if (!st.alerts.length) cell(a.insertRow(), 'No alerts yet.', 'small');
  st.alerts.forEach((al, i) => {
    const tr = a.insertRow();
    cell(tr, `${al.sym} ${al.op === '>' ? 'above' : 'below'} $${fmt(al.price)}`);
    cell(tr, px[al.sym] ? 'now $' + fmt(px[al.sym]) : '', 'p small');
    btn(tr.insertCell(), '×', 'x', () => save({ alerts: st.alerts.filter((_, j) => j !== i) }).then(render));
  });
}

$('addBtn').onclick = async () => {
  const s = clean($('addSym').value);
  if (!s || st.watch.includes(s)) return;
  const px = await getPrices([s]).catch(() => ({}));
  if (!px[s]) { $('err').textContent = `Unknown coin ${s} (needs a USDT pair on Binance or OKX).`; return; }
  $('addSym').value = '';
  await save({ watch: [...st.watch, s].slice(0, 30) }); render();
};
$('aBtn').onclick = async () => {
  const s = clean($('aSym').value), p = parseFloat($('aPrice').value);
  if (!s || !(p > 0)) { $('err').textContent = 'Enter a coin and a price.'; return; }
  const px = await getPrices([s]).catch(() => ({}));
  if (!px[s]) { $('err').textContent = `Unknown coin ${s}.`; return; }
  $('aPrice').value = '';
  await save({ alerts: [...st.alerts, { sym: s, op: $('aOp').value, price: p }].slice(0, 50) }); render();
};
$('addSym').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('addBtn').click(); });
$('aPrice').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('aBtn').click(); });
render();
