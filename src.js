/* where the visitor came from, and simple visit statistics. No cookies: a random id lives only until the browser tab is closed */
window.SRC=(()=>{const q=new URLSearchParams(location.search),k=['facebook','instagram','tiktok','google','whatsapp'],u=navigator.userAgent;let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch{}
const hit=t=>k.find(x=>t.toLowerCase().includes(x))||(/^(fb|l\.fb|lm\.)/i.test(t)?'facebook':/^ig$/i.test(t)?'instagram':'');
let s={source:hit(q.get('utm_source')||'')||(q.get('utm_source')?'other':'')||(/Instagram/.test(u)?'instagram':/FBAN|FBAV/.test(u)?'facebook':/TikTok|musical_ly/i.test(u)?'tiktok':'')||(q.has('ttclid')?'tiktok':q.has('gclid')?'google':q.has('fbclid')?'facebook':'')||(ref&&ref!=location.hostname?hit(ref)||'other':'direct'),campaign:(q.get('utm_campaign')||'').slice(0,60)};
const get=n=>{try{return sessionStorage.getItem(n)}catch{}},put=(n,v)=>{try{sessionStorage.setItem(n,v)}catch{}};
let seen=null;try{seen=JSON.parse(get('beton-src'))}catch{}if(seen?.source)s=seen;else put('beton-src',JSON.stringify(s));
// not counted: search robots, and the owner's own browser once signed in to the admin panel
let own=false;try{own=!!localStorage.getItem('beton-admin')}catch{}
if(!window.DB||own||navigator.webdriver||/bot|crawl|spider|lighthouse|headless|preview|facebookexternalhit/i.test(u)||!window.crypto?.randomUUID){window.HIT=()=>{};return s}
let sid=get('beton-visit');if(!sid)put('beton-visit',sid=crypto.randomUUID());
const pad=/iPad|Tablet|PlayBook/i.test(u)||/Android/.test(u)&&!/Mobile/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1,
device=pad?'tablet':/Mobi|iPhone|Android/i.test(u)?'phone':'computer',os=/iPhone|iPad|iPod/.test(u)||pad&&/Macintosh/.test(u)?'ios':/Android/.test(u)?'android':/Windows/.test(u)?'windows':/Mac OS/.test(u)?'mac':/Linux|CrOS/.test(u)?'linux':'other',
browser=/Instagram/.test(u)?'instagram':/FBAN|FBAV/.test(u)?'facebook':/TikTok|musical_ly/i.test(u)?'tiktok':/Edg/.test(u)?'edge':/OPR|Opera/.test(u)?'opera':/SamsungBrowser/.test(u)?'samsung':/Firefox|FxiOS/.test(u)?'firefox':/Chrome|CriOS/.test(u)?'chrome':/Safari/.test(u)?'safari':'other';
const send=(x,last)=>DB.call('/rest/v1/rpc/track',{method:'POST',body:{p:{sid,...x}},keep:last}).catch(()=>{});
// seconds with the page in view, over the whole visit
let sum=+get('beton-secs')||0,from=document.hidden?0:Date.now();const secs=()=>Math.round(sum+(from?(Date.now()-from)/1000:0));
const stop=()=>{if(from){sum+=(Date.now()-from)/1000;from=0;put('beton-secs',Math.round(sum));send({secs:secs()},true)}};
send({page:location.pathname.replace(/index\.html$/,''),...s,lang:(navigator.language||'').slice(0,2).toLowerCase(),device,os,browser});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else from=Date.now()});addEventListener('pagehide',stop);
let beats=0;const beat=setInterval(()=>{if(++beats>40)return clearInterval(beat);if(from)send({secs:secs()})},45000);
const done=new Set;window.HIT=did=>{if(!done.has(did)){done.add(did);send({did,secs:secs()})}};
addEventListener('click',e=>{const t=e.target.closest?.('a,button');if(!t)return;const h=t.getAttribute('href')||'';
const d=/^tel:/.test(h)?'call':/^mailto:/.test(h)?'email':/wa\.me|whatsapp\.com/.test(h)?'whatsapp':/google\.[a-z.]+\/maps|goo\.gl/.test(h)?'map':/facebook\.com|instagram\.com|tiktok\.com/.test(h)?'social':t.id=='fadd'||t.dataset.d=='1'?'cart':t.id=='copy'?'copy':'';if(d)HIT(d)},true);
return s})();
