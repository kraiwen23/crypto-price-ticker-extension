// Background: refresh badge every minute and fire price alerts.
if (typeof importScripts === 'function' && typeof getPrices === 'undefined') importScripts('prices.js');

async function tick() {
  const st = await getState();
  const syms = [st.badge, ...st.alerts.map((a) => a.sym)];
  let px;
  try { px = await getPrices(syms); } catch (e) { chrome.action.setBadgeText({ text: '…' }); return; }
  const p = px[st.badge];
  chrome.action.setBadgeBackgroundColor({ color: '#1f6feb' });
  chrome.action.setBadgeText({ text: p ? badgeText(p) : '' });
  chrome.action.setTitle({ title: p ? `${st.badge} $${fmt(p)}` : 'Crypto Price Ticker' });
  const left = [];
  for (const a of st.alerts) {
    const v = px[a.sym];
    const hit = v && (a.op === '>' ? v >= a.price : v <= a.price);
    if (!hit) { left.push(a); continue; }
    chrome.notifications.create('a' + Date.now() + a.sym, {
      type: 'basic', iconUrl: 'icons/128.png',
      title: `${a.sym} is ${a.op === '>' ? 'above' : 'below'} $${fmt(a.price)}`,
      message: `Current price: $${fmt(v)}`,
    });
  }
  if (left.length !== st.alerts.length) await chrome.storage.local.set({ alerts: left });
}

chrome.runtime.onInstalled.addListener(() => { chrome.alarms.create('tick', { periodInMinutes: 1 }); tick(); });
chrome.runtime.onStartup.addListener(() => { chrome.alarms.create('tick', { periodInMinutes: 1 }); tick(); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === 'tick') tick(); });
chrome.runtime.onMessage.addListener((m) => { if (m === 'refresh') tick(); });
