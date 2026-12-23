// Google Apps Script. Runs in the company's Gmail account and emails each website order to it.
// If the customer left an email address, it also sends them a short confirmation.
// Deployed as a web app: execute as "Me", access "Anyone". Its address goes into Supabase Vault as order_email_url, never into this repository.
const TO = 'beton.mukhrani@gmail.com';

function doPost(e) {
  const o = JSON.parse(e.postData.contents);
  if (!Number.isInteger(o.id) || !o.name || !(o.phone || o.email) || !Array.isArray(o.items) || !o.items.length) return reply('ignored');
  const line = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, 300);
  const safe = t => line(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const gel = n => Number(n).toLocaleString('en-US') + ' ₾';
  const digits = line(o.phone).replace(/\D/g, ''), full = digits.length === 9 ? '995' + digits : digits;
  const email = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(o.email || '') && o.email.length <= 120 ? o.email : '';
  const source = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', google: 'Google', whatsapp: 'WhatsApp', direct: 'პირდაპირ' }[o.source] || 'სხვა';
  const facts = [['სახელი', line(o.name)], ['ტელეფონი', line(o.phone) || '-'], ['ელფოსტა', email || '-'], ['ადგილი', line(o.place) || '-'], ['მიტანა', o.delivery ? 'სჭირდება' : 'არ სჭირდება', !!o.delivery], ['მონტაჟი', o.install ? 'სჭირდება' : 'არ სჭირდება', !!o.install], ['კომენტარი', line(o.note) || '-'], ['საიდან მოვიდა', source + (o.campaign ? ', ' + line(o.campaign) : '')]];
  const items = o.items.slice(0, 40).map(x => [line(x.name) + ', ' + line(x.size), Number(x.qty) + ' ცალი', gel(x.price * x.qty)]);
  const td = 'style="padding:8px 12px 8px 0;border-bottom:1px solid #d5d3cb;vertical-align:top"';
  const html = '<div style="font:16px/1.5 Arial,sans-serif;color:#1f1f1f;max-width:600px"><h2 style="margin:0 0 12px">ახალი შეკვეთა №' + o.id + '</h2>' +
    '<table style="border-collapse:collapse;width:100%">' + facts.map(f => '<tr><td ' + td + '><b>' + f[0] + '</b></td><td ' + td + '>' + (f.length > 2 ? '<b style="color:' + (f[2] ? '#176B33' : '#B3261E') + '">' + f[1] + '</b>' : safe(f[1])) + '</td></tr>').join('') + '</table>' +
    '<h3 style="margin:24px 0 4px">ნაკეთობები</h3><table style="border-collapse:collapse;width:100%">' + items.map(i => '<tr>' + i.map(c => '<td ' + td + '>' + safe(c) + '</td>').join('') + '</tr>').join('') + '</table>' +
    '<p style="font-size:20px"><b>ჯამი: ' + gel(o.total) + '</b></p><p>' + (full ? '<a href="tel:+' + full + '">დარეკვა</a> &nbsp; <a href="https://wa.me/' + full + '">WhatsApp</a> &nbsp; ' : '') + (email ? '<a href="mailto:' + safe(email) + '">ელფოსტით პასუხი</a> &nbsp; ' : '') + '<a href="https://betonmukhrani.com/admin.html">ადმინ პანელი</a></p></div>';
  const text = 'ახალი შეკვეთა №' + o.id + '\n\n' + facts.map(f => f[0] + ': ' + f[1]).join('\n') + '\n\n' + items.map(i => i.join(' | ')).join('\n') + '\n\nჯამი: ' + gel(o.total);
  const mail = { to: TO, subject: 'შეკვეთა №' + o.id + ': ' + line(o.name).slice(0, 60) + ', ' + gel(o.total), body: text, htmlBody: html, name: 'BE-TON საიტი' };
  if (email) mail.replyTo = email;
  MailApp.sendEmail(mail);
  // Nothing the visitor typed goes into this letter, so the form can't be used to send someone else's text.
  // Google allows about 100 letters a day: the last 30 are kept for the orders themselves.
  if (email && MailApp.getRemainingDailyQuota() > 30) try {
    const want = [o.delivery && 'მიტანა', o.install && 'მონტაჟი'].filter(Boolean).join(', ');
    const p = t => '<p style="margin:0 0 14px">' + t + '</p>';
    MailApp.sendEmail({ to: email, replyTo: TO, name: 'BE-TON', subject: 'BE-TON: თქვენი შეტყობინება მივიღეთ',
      body: 'გამარჯობა!\n\nთქვენი შეტყობინება მივიღეთ. მალე დაგიკავშირდებით.\n\n' + items.map(i => i.join(' | ')).join('\n') + '\n\nჯამი: ' + gel(o.total) + (want ? '\nასევე გჭირდებათ: ' + want + ' (ღირებულება ცალკე ითვლება)' : '') + '\n\nკითხვისთვის უპასუხეთ ამ წერილს ან დაგვირეკეთ: +995 511 53 55 33\nhttps://betonmukhrani.com\n\nWe received your message and will contact you soon.\n\nთუ ეს შეტყობინება თქვენ არ გამოგიგზავნიათ, წერილი უგულებელყავით.',
      htmlBody: '<div style="font:16px/1.5 Arial,sans-serif;color:#1f1f1f;max-width:600px"><h2 style="margin:0 0 12px">თქვენი შეტყობინება მივიღეთ</h2>' + p('გამარჯობა! მალე დაგიკავშირდებით.') +
        '<table style="border-collapse:collapse;width:100%">' + items.map(i => '<tr>' + i.map((c, n) => '<td ' + td + '>' + (n === 1 ? '<b>' + safe(c) + '</b>' : safe(c)) + '</td>').join('') + '</tr>').join('') + '</table>' +
        '<p style="font-size:20px;margin:14px 0"><b>ჯამი: ' + gel(o.total) + '</b></p>' + (want ? p('ასევე გჭირდებათ: <b>' + want + '</b> (ღირებულება ცალკე ითვლება)') : '') +
        p('კითხვისთვის უპასუხეთ ამ წერილს ან დაგვირეკეთ: <a href="tel:+995511535533">+995 511 53 55 33</a><br><a href="https://betonmukhrani.com">betonmukhrani.com</a>') + p('We received your message and will contact you soon.') +
        '<p style="font-size:14px;color:#66645d">თუ ეს შეტყობინება თქვენ არ გამოგიგზავნიათ, წერილი უგულებელყავით.</p></div>' });
  } catch (x) { console.error('confirmation: ' + x.message); }
  return reply('sent');
}

function reply(t) { return ContentService.createTextOutput(t); }
