// BE-TON admin: edits settings.json in the GitHub repository. The access key stays in memory only.
const API = 'https://api.github.com/repos/gbziava-cpu/be-ton/contents/settings.json';
const NAMES = [['ღობის ფილა', 'Fence panel'], ['გვერდის ბოძი', 'Side post'], ['ფილის საძირე ბლოკი', 'Panel base block'], ['ცოკოლის ბლოკი', 'Plinth block'], ['სანიაღვრე არხი', 'Drainage channel'], ['სანიაღვრეს სახურავი', 'Channel cover']];
const $ = i => document.getElementById(i), els = [...document.querySelectorAll('[data-en]')];
els.forEach(e => e.dataset.ka = e.textContent);
let L = 0, key = '', sha = '', cfg = null, dirty = false;
const T = (a, b) => L ? b : a;
const say = t => $('msg').textContent = t;

const call = async (method, body) => {
  const r = await fetch(API + (method === 'GET' ? '?ref=main&t=' + Date.now() : ''), { method, cache: 'no-store', headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || r.status), { status: r.status });
  return j;
};
const decode = b => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0))));
const encode = o => { let s = ''; new TextEncoder().encode(JSON.stringify(o, null, 2) + '\n').forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const why = e => e.status === 401 ? T('გასაღები არასწორია ან ვადა გაუვიდა.', 'The key is wrong or has expired.')
  : e.status === 403 || e.status === 404 ? T('ამ გასაღებს be-ton-ის შეცვლის უფლება არ აქვს. შეამოწმეთ Contents: Read and write.', 'This key cannot change be-ton. Check Contents: Read and write.')
  : e.status === 409 || e.status === 422 ? T('პარამეტრები სხვა ადგილიდან შეიცვალა. გადატვირთეთ გვერდი და სცადეთ თავიდან.', 'The settings were changed elsewhere. Reload the page and try again.')
  : T('ვერ დავუკავშირდით GitHub-ს. სცადეთ თავიდან.', 'Could not reach GitHub. Try again.');

const field = (value, label, type, set, cls) => {
  const i = document.createElement('input');
  i.value = value ?? ''; i.setAttribute('aria-label', label); i.placeholder = label; if (cls) i.className = cls;
  if (type === 'price') { i.type = 'number'; i.min = 1; i.step = 'any'; i.required = true; }
  i.oninput = () => { set(type === 'price' ? +i.value : i.value.trim()); touch(); };
  return i;
};
const touch = () => { dirty = true; $('save').disabled = false; say(T('შეუნახავი ცვლილებებია', 'You have unsaved changes')); };
const draw = () => {
  $('rows').replaceChildren(...NAMES.map((n, k) => {
    const d = document.createElement('div'), b = document.createElement('strong'), p = cfg.products[k];
    d.className = 'row'; b.textContent = n[L];
    d.append(b, field(p.size, n[L] + ': ' + T('ზომა', 'size'), '', v => p.size = v), field(p.price, n[L] + ': ' + T('ფასი', 'price'), 'price', v => p.price = v));
    return d;
  }));
  $('extra').replaceChildren(...cfg.extra.map((x, k) => {
    const d = document.createElement('div'), b = document.createElement('button');
    d.className = 'row ex'; b.className = 'x'; b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', T('წაშლა', 'Remove'));
    b.onclick = () => { cfg.extra.splice(k, 1); draw(); touch(); };
    const ka = field(x.ka, T('სახელი ქართულად', 'Name in Georgian'), '', v => x.ka = v, 'w'); ka.required = true;
    d.append(ka, field(x.en, T('სახელი ინგლისურად', 'Name in English'), '', v => x.en = v, 'w'), field(x.size, T('ზომა', 'Size'), '', v => x.size = v), field(x.price || '', T('ფასი', 'Price'), 'price', v => x.price = v), b);
    return d;
  }));
};
const show = () => { ['phone', 'whatsapp', 'pixel'].forEach(k => $(k).value = cfg[k] || ''); draw(); };
['phone', 'whatsapp', 'pixel'].forEach(k => $(k).oninput = () => { cfg[k] = $(k).value.trim(); touch(); });

$('login').onsubmit = async e => {
  e.preventDefault(); $('err').textContent = ''; $('go').disabled = true; key = $('key').value.trim();
  try {
    const j = await call('GET'); sha = j.sha; cfg = decode(j.content);
    cfg.products = NAMES.map((n, k) => cfg.products?.[k] || { size: '', price: 0 }); cfg.extra ||= [];
    show(); $('key').value = ''; $('login').hidden = true; $('app').hidden = $('foot').hidden = $('out').hidden = false; dirty = false; say('');
  } catch (x) { key = ''; $('err').textContent = why(x); }
  $('go').disabled = false;
};
const check = () => {
  for (const k of ['phone', 'whatsapp']) { const d = (cfg[k] || '').replace(/\D/g, ''); if (cfg[k] && (d.length < 11 || d.length > 15)) return [k, T('ნომერი ჩაწერეთ ქვეყნის კოდით, მაგალითად +995…', 'Write the number with its country code, for example +995…')]; }
  if (cfg.pixel && !/^\d{5,20}$/.test(cfg.pixel)) return ['pixel', T('Pixel ID მხოლოდ ციფრებისგან შედგება.', 'The Pixel ID contains digits only.')];
  const bad = [...document.querySelectorAll('#rows input,#extra input')].find(i => !i.checkValidity());
  if (bad) return [bad, T('შეავსეთ სახელი და სწორი ფასი.', 'Fill in the name and a valid price.')];
};
$('save').onclick = async () => {
  const c = check(); if (c) { say(c[1]); (c[0].focus ? c[0] : $(c[0])).focus(); return; }
  $('save').disabled = true; say(T('ინახება…', 'Saving…'));
  try {
    const j = await call('PUT', { message: 'Update website settings from admin', content: encode(cfg), sha, branch: 'main' });
    sha = j.content.sha; dirty = false; say(T('შენახულია. საიტი ერთ-ორ წუთში განახლდება.', 'Saved. The website updates in a minute or two.'));
  } catch (x) { $('save').disabled = false; say(why(x)); }
};
$('add').onclick = () => { cfg.extra.push({ ka: '', en: '', size: '', price: 0 }); draw(); touch(); $('extra').lastChild.firstChild.focus(); };
$('out').onclick = () => { if (dirty && $('out').dataset.sure !== '1') { $('out').dataset.sure = '1'; say(T('ცვლილებები არ შენახულა. გასასვლელად დააჭირეთ კიდევ ერთხელ.', 'Changes are not saved. Press again to sign out.')); return; } dirty = false; key = ''; location.reload(); };
$('lang').onclick = () => { L = 1 - L; document.documentElement.lang = T('ka', 'en'); els.forEach(e => e.textContent = e.dataset[T('ka', 'en')]); $('lang').textContent = T('EN', 'ქარ'); if (cfg) draw(); };
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
