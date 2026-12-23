/* where the visitor came from: ad link, app or site. Counted once per visit, without cookies */
window.SRC=(()=>{const q=new URLSearchParams(location.search),k=['facebook','instagram','tiktok','google','whatsapp'],u=navigator.userAgent;let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch{}
const hit=t=>k.find(x=>t.toLowerCase().includes(x))||(/^(fb|l\.fb|lm\.)/i.test(t)?'facebook':/^ig$/i.test(t)?'instagram':'');
let s={source:hit(q.get('utm_source')||'')||(q.get('utm_source')?'other':'')||(/Instagram/.test(u)?'instagram':/FBAN|FBAV/.test(u)?'facebook':/TikTok|musical_ly/i.test(u)?'tiktok':'')||(q.has('ttclid')?'tiktok':q.has('gclid')?'google':q.has('fbclid')?'facebook':'')||(ref&&ref!=location.hostname?hit(ref)||'other':'direct'),campaign:(q.get('utm_campaign')||'').slice(0,60)};
let seen=null;try{seen=JSON.parse(sessionStorage.getItem('beton-src'))}catch{}if(seen?.source)return seen;
try{sessionStorage.setItem('beton-src',JSON.stringify(s))}catch{}if(window.DB)DB.call('/rest/v1/rpc/log_visit',{method:'POST',body:{src:s.source}}).catch(()=>{});return s})();
