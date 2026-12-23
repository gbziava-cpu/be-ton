// Cookies button, settings window and consent banner, used on every page.
// The Meta Pixel ID comes from admin.html. The pixel loads only when an ID is set and the visitor has said yes.
(() => {
  const en = () => document.documentElement.lang === 'en', T = (a, b) => en() ? b : a, K = 'beton-cookies';
  const get = () => { try { return localStorage.getItem(K); } catch { return null; } };
  let pixel = '', loaded = false;
  const load = () => {
    if (loaded || !pixel) return; loaded = true;
    const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); };
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
    fbq('init', pixel); fbq('track', 'PageView');
  };
  const wipe = () => ['_fbp', '_fbc'].forEach(n => ['', location.hostname, '.' + location.hostname].forEach(d => document.cookie = n + '=;max-age=0;path=/' + (d ? ';domain=' + d : '')));
  const css = document.createElement('style');
  css.textContent = `#ckb{position:fixed;z-index:5;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));width:46px;height:46px;border:1px solid #d5d3cb;border-radius:50%;background:#F6F5F0;color:#1F1F1F;display:grid;place-items:center;cursor:pointer;padding:0;transition:opacity .2s,visibility .2s}#ckb.off{opacity:0;visibility:hidden}body:has(#bar:not([hidden]):not(.away)) #ckb{bottom:96px}
#ckd{width:min(560px,calc(100vw - 32px));max-height:calc(100dvh - 48px);overflow:auto;border:0;border-radius:12px;background:#F6F5F0;color:#1F1F1F;padding:clamp(20px,4vw,34px)}#ckd::backdrop{background:rgba(0,0,0,.55)}#ckd h2{font-size:clamp(23px,4vw,30px);margin:0}#ckd h3{font-size:18px;margin:20px 0 0;display:flex;justify-content:space-between;gap:12px}#ckd h3 em{font-style:normal;font-weight:500;color:#5b5a55}#ckd p{margin:6px 0 0;color:#5b5a55;font-size:16px}#ckd a{color:inherit}
.ckr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:22px}.ckr button{min-height:48px;border:0;border-radius:8px;background:#1F1F1F;color:#F6F5F0;font:600 16px/1.2 inherit;font-family:inherit;padding:0 10px;cursor:pointer}
#ckn{position:fixed;z-index:7;left:16px;right:16px;bottom:max(14px,env(safe-area-inset-bottom));max-width:620px;margin:auto;background:#F6F5F0;color:#1F1F1F;border-radius:12px;padding:20px 22px;box-shadow:0 8px 30px rgba(0,0,0,.35)}#ckn p{margin:0}#ckn .ckr{margin-top:14px}#ckn[hidden]{display:none}`;
  document.head.append(css);
  const btn = document.createElement('button'); btn.id = 'ckb'; btn.type = 'button';
  btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9 4 4 0 0 0 4.5 4.5A4 4 0 0 0 21 12Z"/><path d="M8.5 9h.01M8 14.5h.01M13 12.5h.01M14 17h.01" stroke-width="2.6"/></svg>';
  const dlg = document.createElement('dialog'), ban = document.createElement('div'); dlg.id = 'ckd'; ban.id = 'ckn'; ban.hidden = true; ban.setAttribute('role', 'region');
  document.body.append(btn, ban, dlg);
  const two = () => `<div class="ckr"><button type="button" data-ck="no">${T('უარი', 'Refuse')}</button><button type="button" data-ck="yes">${T('თანხმობა', 'Allow')}</button></div>`;
  const draw = () => {
    const c = get();
    btn.setAttribute('aria-label', T('ქუქიების პარამეტრები', 'Cookie settings')); btn.title = T('ქუქიები', 'Cookies'); ban.setAttribute('aria-label', T('ქუქიები', 'Cookies'));
    dlg.setAttribute('aria-label', T('ქუქიების პარამეტრები', 'Cookie settings'));
    dlg.innerHTML = `<h2>${T('ქუქიების პარამეტრები', 'Cookie settings')}</h2>
<h3>${T('აუცილებელი', 'Necessary')} <em>${T('ყოველთვის', 'Always on')}</em></h3><p>${T('საიტი საკუთარ ქუქიებს არ იყენებს. თქვენს ბრაუზერში ინახება მხოლოდ ეს არჩევანი და ვიზიტის წყარო.', 'The site sets no cookies of its own. Your browser only stores this choice and where your visit came from.')}</p>
<h3>${T('რეკლამა (Meta Pixel)', 'Advertising (Meta Pixel)')} <em>${c === 'yes' ? T('ნებადართულია', 'Allowed') : c === 'no' ? T('უარყოფილია', 'Refused') : T('არ აგირჩევიათ', 'Not chosen')}</em></h3><p>${T('ზომავს, როგორ მუშაობს ჩვენი რეკლამა Facebook-სა და Instagram-ზე. იყენებს ქუქიებს და Meta-ს უგზავნის მონაცემებს თქვენი ვიზიტის შესახებ. თანხმობამდე გამორთულია.', 'Measures how our Facebook and Instagram ads work. It uses cookies and sends Meta data about your visit. It stays off until you agree.')}${pixel ? '' : ' ' + T('ამჟამად საიტი მას არ იყენებს.', 'The site does not use it at the moment.')}</p>
${two()}<p style="margin-top:16px"><a href="/privacy/">${T('კონფიდენციალურობის პოლიტიკა', 'Privacy policy')}</a></p>`;
    ban.innerHTML = `<p>${T('შეგვიძლია გამოვიყენოთ Meta-ს ქუქიები რეკლამის გასაზომად?', 'May we use Meta cookies to measure our ads?')} <a href="/privacy/" style="color:inherit">${T('დაწვრილებით', 'Details')}</a></p>${two()}`;
  };
  draw(); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const open = () => { draw(); dlg.showModal(); };
  document.addEventListener('click', e => {
    if (e.target.closest('#ckb,.ckopen')) return open();
    if (e.target === dlg) return dlg.close();
    const b = e.target.closest('[data-ck]'); if (!b) return;
    const v = b.dataset.ck, had = loaded; try { localStorage.setItem(K, v); } catch {}
    ban.hidden = true; if (dlg.open) dlg.close();
    if (v === 'yes') load(); else { wipe(); if (had) location.reload(); }
  });
  // keep the button off the opening picture of the home page
  // and, on narrow screens, out of the way of the text while scrolling down
  const hero = document.querySelector('.hero'); let last = scrollY, down = false;
  const place = () => { if (Math.abs(scrollY - last) > 6) { down = scrollY > last; last = scrollY; } btn.classList.toggle('off', !!hero && scrollY < innerHeight * .8 || innerWidth < 1100 && down); };
  place(); addEventListener('scroll', place, { passive: true });
  window.CFG?.then(c => { pixel = /^\d{5,20}$/.test(c?.pixel || '') ? c.pixel : ''; ban.hidden = !pixel || !!get(); if (get() === 'yes') load(); });
})();
