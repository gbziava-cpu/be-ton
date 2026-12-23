// Contact details on every page. They come from the admin panel; what is written in the page is used if the database cannot be reached.
window.CFG?.then(c => {
  const all = k => document.querySelectorAll(`[data-c="${k}"]`), en = document.documentElement.lang === 'en';
  const put = (k, text, href) => all(k).forEach(e => { e.hidden = !text; if (text) { if (href) e.href = href; if (!e.dataset.keep) e.textContent = text; } });
  const digits = t => String(t || '').replace(/\D/g, ''), nice = d => '+' + d.replace(/^(995)(\d{3})(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5');
  const web = (u, host) => { try { const x = new URL(u); return x.protocol === 'https:' && (x.hostname === host || x.hostname.endsWith('.' + host)) ? x.href : ''; } catch { return ''; } };
  if ('phone' in c && c.phone !== undefined) put('phone', digits(c.phone) && nice(digits(c.phone)), 'tel:+' + digits(c.phone));
  if (c.whatsapp !== undefined) put('whatsapp', digits(c.whatsapp) && 'WhatsApp', 'https://wa.me/' + digits(c.whatsapp));
  if (c.email !== undefined) put('email', /^[^\s@<>"]+@[^\s@<>"]+$/.test(c.email) ? c.email : '', 'mailto:' + c.email);
  if (c.address) all('address').forEach(e => { e.dataset.ka = c.address; e.dataset.en = c.addressEn || c.address; e.textContent = en ? e.dataset.en : e.dataset.ka; });
  if (c.hours !== undefined) all('hours').forEach(e => { e.dataset.ka = c.hours; e.dataset.en = c.hours.replace('ყოველდღე', 'Every day'); e.textContent = en ? e.dataset.en : e.dataset.ka; e.parentElement.hidden = !c.hours; });
  if (c.map !== undefined) { const u = web(c.map, 'google.com') || web(c.map, 'goo.gl'); put('map', u && 'map', u); }
  for (const k of ['facebook', 'instagram', 'tiktok']) if (c[k] !== undefined) { const u = web(c[k], k + '.com'); put(k, u && k, u); }
});
