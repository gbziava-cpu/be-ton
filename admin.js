// BE-TON admin: orders, visitors and website settings, stored in Supabase. Database rules decide who may see or change them.
const $ = i => document.getElementById(i), els = [...document.querySelectorAll('[data-en]')];
els.forEach(e => e.dataset.ka = e.textContent);
let L = 0, cfg = null, dirty = false, tab = 'orders', orders = [], visits = [], filter = 'all', S = null;
const T = (a, b) => L ? b : a, say = t => $('msg').textContent = t;
const gel = n => (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ₾';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== '')); return e; };
const SRC = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', google: 'Google', whatsapp: 'WhatsApp', direct: ['პირდაპირ', 'Direct'], other: ['სხვა', 'Other'] };
const srcName = k => Array.isArray(SRC[k]) ? SRC[k][L] : SRC[k] || k;
const ST = { new: ['ახალი', 'New'], called: ['დავურეკეთ', 'Called'], done: ['დასრულებული', 'Done'], cancelled: ['გაუქმებული', 'Cancelled'] };

// ---- sign-in by email link
const KEY = 'beton-admin';
const store = s => { S = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {} };
const pack = j => ({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 });
let renewing = null;
const token = async () => {
  if (S.exp - Date.now() < 60000) {
    renewing ||= DB.call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: S.refresh } }).then(j => store(pack(j))).finally(() => renewing = null);
    await renewing;
  }
  return S.access;
};
const db = async (path, o = {}) => DB.call('/rest/v1/' + path, { ...o, token: await token() });
const why = e => e.status === 400 || e.status === 401 ? T('სესია დასრულდა. შედით თავიდან.', 'Your session ended. Sign in again.') : e.status === 403 ? T('ამ ელფოსტას უფლება არ აქვს.', 'This email has no permission.') : T('კავშირი ვერ მოხერხდა. სცადეთ თავიდან.', 'Could not connect. Try again.');

$('login').onsubmit = async e => {
  e.preventDefault(); $('go').disabled = true; $('err').textContent = '';
  try {
    await DB.call('/auth/v1/otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { method: 'POST', body: { email: $('mail').value.trim().toLowerCase(), create_user: true } });
    $('err').textContent = T('ბმული გაგზავნილია. გახსენით ელფოსტა ამავე ბრაუზერში და დააჭირეთ ბმულს. შეამოწმეთ სპამიც.', 'The link is sent. Open your email in this same browser and press the link. Check spam too.');
  } catch (x) {
    $('err').textContent = x.status === 429 ? T('ძალიან ბევრი ცდაა. სცადეთ ერთ საათში.', 'Too many tries. Try again in an hour.') : x.status === 422 || x.status === 403 || x.status === 400 ? T('ამ ელფოსტით შესვლა შეუძლებელია.', 'This email cannot sign in.') : why(x);
    $('go').disabled = false;
  }
};

// ---- orders
// Chrome has no Georgian month, country or language names, so they are written here
const MON = 'იან თებ მარ აპრ მაი ივნ ივლ აგვ სექ ოქტ ნოე დეკ'.split(' '), TZ = 'Asia/Tbilisi';
const dm = d => { const [m, n] = new Date(d).toLocaleDateString('en-US', { timeZone: TZ, month: 'numeric', day: 'numeric' }).split('/'); return n + ' ' + (L ? new Date(d).toLocaleDateString('en-GB', { timeZone: TZ, month: 'short' }) : MON[m - 1]); };
const when = d => dm(d) + ', ' + new Date(d).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const drawOrders = () => {
  $('fs').replaceChildren(...[['all', T('ყველა', 'All')], ...Object.entries(ST).map(([k, v]) => [k, v[L]])].map(([v, t]) => el('option', { value: v, textContent: t + ' (' + (v === 'all' ? orders : orders.filter(o => o.status === v)).length + ')', selected: v === filter })));
  const list = orders.filter(o => filter === 'all' || o.status === filter);
  $('ol').replaceChildren(...(list.length ? list.map(card) : [el('p', { textContent: T('შეკვეთები ჯერ არ არის.', 'No orders yet.') })]));
};
const card = o => {
  const d = o.phone.replace(/\D/g, ''), wa = d.length === 9 ? '995' + d : d;
  const sel = el('select', { onchange: async () => { const v = sel.value; try { await db('orders?id=eq.' + o.id, { method: 'PATCH', body: { status: v } }); o.status = v; } catch (x) { alertLine(why(x)); } drawOrders(); } }, ...Object.entries(ST).map(([k, v]) => el('option', { value: k, textContent: v[L], selected: k === o.status })));
  sel.setAttribute('aria-label', T('სტატუსი', 'Status'));
  const del = el('button', { type: 'button', className: 'd', textContent: T('წაშლა', 'Delete'), onclick: async () => { if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = T('ნამდვილად წავშალოთ?', 'Really delete?'); return; } try { await db('orders?id=eq.' + o.id, { method: 'DELETE' }); orders = orders.filter(x => x !== o); } catch (x) { alertLine(why(x)); } drawOrders(); } });
  return el('div', { className: 'or ' + o.status },
    el('div', { className: 't' }, el('b', { textContent: '№' + o.id + ' ' + o.name }), el('span', { textContent: when(o.created_at) }), el('span', { className: 'm', textContent: gel(o.total) })),
    el('p', { textContent: [o.phone, o.email, o.place, o.delivery && T('მიტანა', 'Delivery'), o.install && T('მონტაჟი', 'Installation')].filter(Boolean).join(' · ') }),
    el('p', { textContent: T('წყარო: ', 'Source: ') + srcName(o.source) + (o.campaign ? ' · ' + o.campaign : '') }),
    el('ul', {}, ...o.items.map(i => el('li', {}, el('span', { textContent: i.name + ', ' + i.size + ' × ' + i.qty }), el('span', { textContent: gel(i.price * i.qty) })))),
    o.note && el('p', { textContent: o.note }),
    el('div', { className: 'a' }, sel, d && el('a', { href: 'tel:' + (o.phone.startsWith('+') ? '' : '+') + wa, textContent: T('დარეკვა', 'Call') }), d && el('a', { href: 'https://wa.me/' + wa, target: '_blank', rel: 'noopener noreferrer', textContent: 'WhatsApp' }), o.email && el('a', { href: 'mailto:' + o.email, textContent: T('ელფოსტა', 'Email') }), del));
};
const alertLine = t => { $('ol').prepend(el('p', { textContent: t, id: 'err' })); };

// ---- visitors
const PAGES = { '/': ['მთავარი', 'Home'], '/betonis-ghobe/': ['ბეტონის ღობე', 'Fence'], '/saniaghvre-arkhi/': ['სანიაღვრე არხი', 'Drainage'], '/tsokolis-bloki/': ['ცოკოლის ბლოკი', 'Plinth block'], '/privacy/': ['კონფიდენციალურობა', 'Privacy'] };
const DID = { cart: ['ნაკეთობა აირჩია', 'Chose a product'], order: ['შეკვეთა გამოგზავნა', 'Sent an order'], whatsapp: ['WhatsApp', 'WhatsApp'], call: ['დარეკვა', 'Call'], map: ['რუკა', 'Map'], email: ['ელფოსტა', 'Email'], social: ['სოციალური ქსელი', 'Social media'], copy: ['შეტყობინების კოპირება', 'Copied the message'] };
const DEV = { phone: ['ტელეფონი', 'Phone'], tablet: ['პლანშეტი', 'Tablet'], computer: ['კომპიუტერი', 'Computer'], other: ['სხვა', 'Other'] };
const APP = { ios: 'iOS', android: 'Android', windows: 'Windows', mac: 'Mac', linux: 'Linux', chrome: 'Chrome', safari: 'Safari', firefox: 'Firefox', edge: 'Edge', samsung: 'Samsung', opera: 'Opera', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', other: ['სხვა', 'Other'] };
const nm = (m, k) => Array.isArray(m[k]) ? m[k][L] : m[k] || k;
const KA = { region: { GE: 'საქართველო', TR: 'თურქეთი', AM: 'სომხეთი', AZ: 'აზერბაიჯანი', RU: 'რუსეთი', UA: 'უკრაინა', US: 'აშშ', DE: 'გერმანია', FR: 'საფრანგეთი', IT: 'იტალია', ES: 'ესპანეთი', GR: 'საბერძნეთი', PL: 'პოლონეთი', GB: 'დიდი ბრიტანეთი', IL: 'ისრაელი', NL: 'ნიდერლანდები', IE: 'ირლანდია', CH: 'შვეიცარია', AT: 'ავსტრია', BE: 'ბელგია', CZ: 'ჩეხეთი', SE: 'შვედეთი', PT: 'პორტუგალია', KZ: 'ყაზახეთი', BY: 'ბელარუსი', IR: 'ირანი', AE: 'არაბთა გაერთიანებული საამიროები', CN: 'ჩინეთი', IN: 'ინდოეთი', CA: 'კანადა', CY: 'კვიპროსი', LT: 'ლიტვა', LV: 'ლატვია', EE: 'ესტონეთი', FI: 'ფინეთი', NO: 'ნორვეგია', DK: 'დანია', SG: 'სინგაპური', BG: 'ბულგარეთი', RO: 'რუმინეთი' }, language: { ka: 'ქართული', en: 'ინგლისური', ru: 'რუსული', tr: 'თურქული', de: 'გერმანული', fr: 'ფრანგული', it: 'იტალიური', es: 'ესპანური', uk: 'უკრაინული', hy: 'სომხური', az: 'აზერბაიჯანული', el: 'ბერძნული', pl: 'პოლონური', he: 'ებრაული', ar: 'არაბული' } };
const intl = (type, k) => { if (!k) return T('უცნობია', 'Unknown'); if (!L && KA[type][k]) return KA[type][k]; try { return new Intl.DisplayNames(['en'], { type }).of(k); } catch { return k; } };
const land = k => intl('region', k), lang = k => intl('language', k);
const dur = s => s >= 60 ? Math.floor(s / 60) + T(' წთ ', ' min ') + s % 60 + T(' წმ', ' s') : s + T(' წმ', ' s');
const agent = a => [/iPhone|iPad/.test(a) ? 'iOS' : /Android/.test(a) ? 'Android' : /Windows/.test(a) ? 'Windows' : /Mac OS/.test(a) ? 'Mac' : /Linux/.test(a) ? 'Linux' : '', /Edg/.test(a) ? 'Edge' : /Firefox|FxiOS/.test(a) ? 'Firefox' : /Chrome|CriOS/.test(a) ? 'Chrome' : /Safari/.test(a) ? 'Safari' : ''].filter(Boolean).join(', ') || T('უცნობი მოწყობილობა', 'Unknown device');
let stats = null, shown = 8;
const none = () => el('p', { textContent: T('ჯერ მონაცემები არ არის.', 'No data yet.') });
const bars = rows => { const max = Math.max(1, ...rows.map(r => r[1])); return rows.length ? rows.map(([a, w, t]) => { const i = el('i'); i.style.width = Math.max(1, w / max * 100) + '%'; return el('div', { className: 'bar' }, el('span', { textContent: a }), el('div', {}, i), el('span', { textContent: t })); }) : [none()]; };
// columns: [label, number]. The number shows above the chart for the column under the pointer or in focus
const columns = (box, rows, ends) => {
  const max = Math.max(1, ...rows.map(r => r[1])), top = rows.reduce((a, r) => r[1] > a[1] ? r : a, rows[0]), tip = el('span', { className: 'tip' }), row = el('div');
  const put = r => { tip.textContent = r[0] + ': ' + r[1]; const k = (rows.indexOf(r) + .5) / rows.length; tip.style.left = k * 100 + '%'; tip.style.transform = 'translateX(' + -k * 100 + '%)'; };
  rows.forEach(r => { const i = el('i'); i.style.height = r[1] ? Math.max(2, r[1] / max * 100) + '%' : '0'; const b = el('b', { tabIndex: 0, onpointerenter: () => put(r), onfocus: () => put(r) }, i); b.setAttribute('role', 'img'); b.setAttribute('aria-label', r[0] + ': ' + r[1]); row.append(b); });
  row.onpointerleave = () => put(top); put(top);
  box.replaceChildren(el('div', { className: 'col' }, tip, row, el('small', {}, ...ends.map(x => el('span', { textContent: x })))));
};
const drawStats = () => {
  const n = +$('days').value, iso = d => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }), from = iso(Date.now() - (n - 1) * 864e5), v = visits.filter(x => x.day >= from), o = orders.filter(x => iso(x.created_at) >= from && x.status !== 'cancelled');
  const sum = a => a.reduce((t, x) => t + x, 0), tv = sum(v.map(x => x.n)), money = sum(o.map(x => +x.total)), q = stats || { by: {}, recent: [], logins: [] };
  [...$('days').options].forEach(x => x.textContent = x.value === '1' ? T('დღეს', 'Today') : x.value + ' ' + T('დღე', 'days'));
  $('kp').replaceChildren(...[[tv, T('ვიზიტი', 'Visits')], [q.now ?? '–', T('ახლა საიტზეა', 'On the site now')], [q.secs ? dur(+q.secs) : '–', T('საშუალო დრო საიტზე', 'Average time on the site')], [o.length, T('შეკვეთა', 'Orders')], [tv ? (o.length / tv * 100).toFixed(1) + '%' : '–', T('ვიზიტი → შეკვეთა', 'Visits that ordered')], [gel(money), T('შეკვეთების ჯამი', 'Value of orders')]].map(([b, t]) => el('div', {}, el('b', { textContent: b }), el('span', { textContent: t }))));
  const short = d => dm(d + 'T08:00:00Z');
  $('bd').parentNode.hidden = n === 1; $('dt').textContent = T('ვიზიტები დღეების მიხედვით', 'Visits by day');
  const days = [...Array(n)].map((_, i) => iso(Date.now() - (n - 1 - i) * 864e5));
  columns($('bd'), days.map(d => [short(d), sum(v.filter(x => x.day === d).map(x => x.n))]), [short(days[0]), short(days[n - 1])]);
  const hr = Object.fromEntries(q.by.hour || []), two = h => String(h).padStart(2, '0') + ':00';
  if (q.by.hour) columns($('bh'), [...Array(24)].map((_, h) => [two(h) + '–' + two((h + 1) % 24), hr[h] || 0]), ['00:00', '06:00', '12:00', '18:00', '24:00']); else $('bh').replaceChildren(none());
  const bs = Object.keys(SRC).map(k => [k, sum(v.filter(x => x.source === k).map(x => x.n)), o.filter(x => x.source === k)]).filter(x => x[1] || x[2].length).sort((a, b) => b[1] - a[1]);
  $('bs').replaceChildren(...bars(bs.map(([k, c, r]) => [srcName(k), c, c + ' / ' + r.length + ' / ' + gel(sum(r.map(x => +x.total)))])));
  for (const [k, f] of [['country', land], ['device', x => nm(DEV, x)], ['browser', x => nm(APP, x)], ['lang', lang], ['page', x => nm(PAGES, x)], ['did', x => nm(DID, x)], ['campaign', x => x]]) $('b_' + k).replaceChildren(...bars((q.by[k] || []).slice(0, 8).map(([x, c]) => [f(x), c, String(c)])));
  $('cw').hidden = !q.by.campaign;
  $('rv').replaceChildren(...(q.recent.length ? q.recent.slice(0, shown).map(x => el('div', { className: 'v' },
    el('b', { className: 't', textContent: when(x.at) }), el('b', { textContent: srcName(x.source) + (x.campaign ? ' · ' + x.campaign : '') }), el('span', { className: 'r', textContent: x.secs ? dur(x.secs) : '' }),
    el('span', { className: 'w', textContent: [land(x.country), nm(DEV, x.device), [nm(APP, x.os), nm(APP, x.browser)].join(', ')].join(' · ') }),
    el('span', { className: 'w', textContent: x.pages.map(p => nm(PAGES, p)).join(' → ') }),
    x.did.length ? el('span', { className: 'w ' + (x.did.includes('order') ? 'ok' : ''), textContent: x.did.map(d => nm(DID, d)).join(', ') }) : '')) : [none()]));
  $('more').hidden = q.recent.length <= shown;
  $('lg').replaceChildren(...(q.logins.length ? q.logins.map(x => el('div', { className: 'v' },
    el('b', { className: 't', textContent: when(x.at) }), el('b', { textContent: x.email }), el('span', { className: x.admin ? x.open ? 'ok' : '' : 'bad', textContent: !x.admin ? T('უფლება არ აქვს', 'No permission') : x.open ? T('შესულია', 'Signed in') : T('გასულია', 'Signed out') }),
    el('span', { className: 'w', textContent: agent(x.agent) + (x.ip ? ' · IP ' + x.ip : '') + ' · ' + T('ბოლოს: ', 'Last active: ') + when(x.last) }))) : [none()]));
  const m = {}; o.forEach(x => { const k = x.place || T('არ მიუთითა', 'Not given'); m[k] = (m[k] || 0) + 1; });
  const bt = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 15); $('bt').replaceChildren(...bars(bt.map(([k, c]) => [k, c, String(c)])));
  const base = location.origin + location.pathname.replace(/admin\.html$/, '');
  $('lk').replaceChildren(...['facebook', 'instagram', 'tiktok', 'google'].map(k => { const u = base + '?utm_source=' + k, b = el('button', { type: 'button', className: 'x', textContent: T('კოპირება', 'Copy'), onclick: () => navigator.clipboard.writeText(u).then(() => b.textContent = '✓', () => {}) }); b.style.cssText = 'padding:0 14px;font-size:15px'; return el('div', { className: 'lk' }, el('span', { textContent: SRC[k] }), el('code', { textContent: u }), b); }));
};

// ---- settings
const FIELDS = ['phone', 'whatsapp', 'address', 'addressEn', 'hours', 'map', 'email', 'facebook', 'instagram', 'tiktok', 'pixel'];
const touch = () => { dirty = true; $('save').disabled = false; say(T('შეუნახავი ცვლილებებია', 'You have unsaved changes')); };
const field = (value, label, type, set, cls) => {
  const i = el('input', { value: value ?? '', placeholder: label, className: cls || '' }); i.setAttribute('aria-label', label);
  if (type === 'price') { i.type = 'number'; i.min = 1; i.step = 'any'; i.required = true; }
  i.oninput = () => { set(type === 'price' ? +i.value : i.value.trim()); touch(); };
  return i;
};
const drawSettings = () => {
  $('rows').replaceChildren(...cfg.products.map(p => { const n = p[T('ka', 'en')]; return el('div', { className: 'row' }, el('strong', { textContent: n }), field(p.size, n + ': ' + T('ზომა', 'size'), '', v => p.size = v), field(p.price, n + ': ' + T('ფასი', 'price'), 'price', v => p.price = v)); }));
  $('extra').replaceChildren(...cfg.extra.map((x, k) => {
    const ka = field(x.ka, T('სახელი ქართულად', 'Name in Georgian'), '', v => x.ka = v, 'w'); ka.required = true;
    const b = el('button', { type: 'button', className: 'x', textContent: '×', onclick: () => { cfg.extra.splice(k, 1); drawSettings(); touch(); } }); b.setAttribute('aria-label', T('წაშლა', 'Remove'));
    return el('div', { className: 'row ex' }, ka, field(x.en, T('სახელი ინგლისურად', 'Name in English'), '', v => x.en = v, 'w'), field(x.size, T('ზომა', 'Size'), '', v => x.size = v), field(x.price || '', T('ფასი', 'Price'), 'price', v => x.price = v), b);
  }));
};
FIELDS.forEach(k => $(k).oninput = () => { cfg[k] = $(k).value.trim(); touch(); });
const check = () => {
  for (const k of ['phone', 'whatsapp']) { const d = (cfg[k] || '').replace(/\D/g, ''); if (cfg[k] && (d.length < 11 || d.length > 15)) return [$(k), T('ნომერი ჩაწერეთ ქვეყნის კოდით, მაგალითად +995…', 'Write the number with its country code, for example +995…')]; }
  if (cfg.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(cfg.email)) return [$('email'), T('შეამოწმეთ ელფოსტა.', 'Check the email address.')];
  for (const k of ['facebook', 'instagram', 'tiktok']) if (cfg[k] && !new RegExp('^https://([a-z]+\\.)?' + k + '\\.com/.+', 'i').test(cfg[k])) return [$(k), T('ჩასვით სრული ბმული: https://www.', 'Paste the full link: https://www.') + k + '.com/…'];
  if (cfg.map && !/^https:\/\/([a-z.]+\.)?(google\.com|goo\.gl)\/.+/i.test(cfg.map)) return [$('map'), T('ჩასვით Google Maps-ის ბმული.', 'Paste a Google Maps link.')];
  if (cfg.pixel && !/^\d{5,20}$/.test(cfg.pixel)) return [$('pixel'), T('Pixel ID მხოლოდ ციფრებისგან შედგება.', 'The Pixel ID contains digits only.')];
  const bad = [...document.querySelectorAll('#rows input,#extra input')].find(i => !i.checkValidity());
  if (bad) return [bad, T('შეავსეთ სახელი და სწორი ფასი.', 'Fill in the name and a valid price.')];
};
$('save').onclick = async () => {
  const c = check(); if (c) { say(c[1]); c[0].focus(); return; }
  $('save').disabled = true; say(T('ინახება…', 'Saving…'));
  try {
    const r = await db('settings?id=eq.1', { method: 'PATCH', body: { data: cfg, updated_at: new Date().toISOString() }, prefer: 'return=representation' });
    if (!r?.length) throw Object.assign(new Error(), { status: 403 });
    dirty = false; say(T('შენახულია. საიტი განახლდა.', 'Saved. The website is updated.'));
  } catch (x) { $('save').disabled = false; say(why(x)); }
};
$('add').onclick = () => { cfg.extra.push({ ka: '', en: '', size: '', price: 0 }); drawSettings(); touch(); $('extra').lastChild.firstChild.focus(); };

// ---- page
const go = t => { tab = t; ['orders', 'stats', 'app'].forEach(k => $(k).hidden = k !== t); $('foot').hidden = t !== 'app'; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); };
$('tabs').onclick = e => e.target.dataset.t && go(e.target.dataset.t);
$('fs').onchange = () => { filter = $('fs').value; drawOrders(); };
const loadStats = async () => { const n = +$('days').value, r = await db('rpc/admin_stats', { method: 'POST', body: { d: n } }); if (n === +$('days').value) { stats = r; drawStats(); } $('serr').textContent = ''; };
const statsFail = x => { $('serr').textContent = why(x); };
$('days').onchange = () => { shown = 8; loadStats().catch(statsFail); };
$('re2').onclick = () => load().then(loadStats).catch(statsFail);
$('more').onclick = () => { shown += 25; drawStats(); };
const load = async () => { [orders, visits] = await Promise.all([db('orders?select=*&order=created_at.desc&limit=1000'), db('visits?select=*&order=day.desc&limit=1000')]); drawOrders(); drawStats(); };
$('re').onclick = () => load().catch(x => alertLine(why(x)));
setInterval(() => { if (S && cfg && !document.hidden && tab === 'orders' && !$('ol').contains(document.activeElement)) load().catch(() => {}); if (S && cfg && !document.hidden && tab === 'stats') load().then(loadStats).catch(() => {}); }, 60000);
$('out').onclick = () => { if (dirty && !$('out').dataset.sure) { $('out').dataset.sure = 1; go('app'); say(T('ცვლილებები არ შენახულა. გასასვლელად დააჭირეთ კიდევ ერთხელ.', 'Changes are not saved. Press again to sign out.')); return; } dirty = false; const t = S?.access; store(null); (t ? DB.call('/auth/v1/logout', { method: 'POST', token: t }) : Promise.resolve()).catch(() => {}).finally(() => location.reload()); };
$('lang').onclick = () => { L = 1 - L; document.documentElement.lang = T('ka', 'en'); els.forEach(e => e.textContent = e.dataset[T('ka', 'en')]); $('lang').textContent = T('EN', 'ქარ'); if (cfg) { drawSettings(); drawOrders(); drawStats(); } };
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
(async () => {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('access_token')) store(pack({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: h.get('expires_in') }));
  else try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (h.get('error_description')) $('err').textContent = T('ბმული ძველია ან უკვე გამოყენებულია. მოითხოვეთ ახალი.', 'The link is old or already used. Ask for a new one.');
  if (!S?.refresh) return;
  $('login').hidden = true;
  try {
    const r = await db('settings?id=eq.1&select=data'); cfg = r[0].data; cfg.extra ||= [];
    FIELDS.forEach(k => { if (k === 'hours') cfg.hours ??= 'ყოველდღე, 8:00–18:30'; $(k).value = cfg[k] || ''; }); drawSettings(); await load(); loadStats().catch(statsFail);
    $('tabs').hidden = $('out').hidden = false; go('orders');
  } catch (x) { if (x.status === 400 || x.status === 401) store(null); $('login').hidden = false; $('err').textContent = why(x); }
})();
