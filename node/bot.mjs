// Ferra Steady Forex: survival long/flat, flat at split. Node 22+, stdlib only.
// Env: CT_API_KEY (secure storage only), RACE_COMMIT8, optional FLATTEN=1.
const SYMBOLS = ['EUR-USD.KRAKEN', 'GBP-USD.KRAKEN', 'AUD-USD.KRAKEN', 'USD-CAD.KRAKEN'];
const apiKey = process.env.CT_API_KEY;
const commit8 = process.env.RACE_COMMIT8;
if (!apiKey || !/^[0-9a-f]{8}$/i.test(commit8 ?? '')) throw new Error('CT_API_KEY and RACE_COMMIT8 required');
let seq = Number(process.env.RACE_SEQ_START ?? 0);
async function api(path, init = {}) {
  const res = await fetch(`https://api.predicted.gg${path}`, {
    ...init, signal: AbortSignal.timeout(30000),
    headers: { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status} ${path}: ${body.slice(0, 300)}`);
  return JSON.parse(body);
}
async function closes(sym) {
  const pair = sym.split('.')[0].replace('-', '');
  const res = await fetch(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=15`);
  const doc = await res.json();
  const rows = Object.values(doc.result ?? {})[0] ?? [];
  return rows.slice(-13, -1).map((r) => Number(r[4]));
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const [account, posList] = await Promise.all([api('/v1/account'), api('/v1/positions')]);
const equity = Number(account.equity);
const positions = new Map((posList.items ?? []).map((p) => [p.symbol, p]));
for (const sym of SYMBOLS) {
  const c = await closes(sym);
  const price = c.at(-1);
  const diff = c.length >= 12 ? (mean(c.slice(-4)) - mean(c.slice(-12))) / mean(c.slice(-12)) : 0;
  const signal = process.env.FLATTEN === '1' ? 0 : (diff > 0.0003 ? 1 : 0);
  const pos = positions.get(sym);
  const qty = Number(pos?.qty ?? 0);
  const unit = sym.split('-')[1].startsWith('USD') ? price : 1;
  const delta = (signal > 0 ? equity * 0.04 : 0) - qty * unit;
  if (Math.abs(delta) < equity * 0.01) continue;
  seq += 1;
  const order = delta > 0
    ? { symbol: sym, asset_class: 'fx', side: 'buy', type: 'market', notional: delta.toFixed(2), time_in_force: 'gtc', client_order_id: `mf1.${commit8}.${seq}` }
    : { symbol: sym, asset_class: 'fx', side: 'sell', type: 'market', qty: String(signal === 0 ? pos.qty : Math.min(qty, Math.abs(delta) / unit).toFixed(2)), time_in_force: 'gtc', client_order_id: `mf1.${commit8}.${seq}` };
  const accepted = await api('/v1/orders', { method: 'POST', body: JSON.stringify(order) });
  console.log(sym, order.side, order.client_order_id, accepted.order?.status);
}
