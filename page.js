// Product pages: settings from the admin panel keep the prices, totals and Google data up to date.
window.DB = typeof DB === 'undefined' ? null : DB;
window.CFG = (window.DB ? DB.call('/rest/v1/settings?id=eq.1&select=data', { ms: 3500 }) : Promise.reject()).then(r => r[0].data).catch(() => fetch('/settings.json').then(r => r.json())).catch(() => ({}));
CFG.then(c => {
  const P = c.products, gel = n => (Math.round(n * 100) / 100).toLocaleString('en-US') + ' ₾';
  if (!Array.isArray(P) || P.length < 6 || !P.slice(0, 6).every(x => +x.price > 0)) return;
  const p = i => +P[i].price, all = s => document.querySelectorAll(s);
  all('[data-p]').forEach(e => e.textContent = gel(p(+e.dataset.p)));
  all('[data-z]').forEach(e => { if (P[+e.dataset.z].size) e.textContent = P[+e.dataset.z].size; });
  // fence: one panel and one base block per 6 m, one more post than sections. channel: 2 m pieces with covers. blocks: price each
  const sum = { fence: n => n * (p(0) + p(2)) + (n + 1) * p(1), channel: n => n * p(4), covered: n => n * (p(4) + p(5)), block: n => n * p(3) };
  all('[data-sum]').forEach(e => { const [k, n] = e.dataset.sum.split(':'); e.textContent = gel(sum[k](+n)); });
  const l = document.getElementById('ld'); if (!l) return; const j = JSON.parse(l.textContent);
  j['@graph'].forEach(x => { if (x['@type'] === 'Product') x.offers.price = p(+x.sku); }); l.textContent = JSON.stringify(j);
});
