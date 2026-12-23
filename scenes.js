// The 3D scenes: BE-TON logo turning into the products, and the truck in the opening. Loaded by index.html after the page is ready.
{
const LETTERS=["M339.59 657V555H389.43Q408.66 555 418.35 562.29Q428.04 569.57 428.04 581.52Q428.04 589.53 424.11 595.44Q420.17 601.34 413.32 604.54Q406.48 607.75 397.59 607.75L400.36 601.77Q409.97 601.77 417.4 604.91Q424.84 608.04 428.99 614.16Q433.14 620.28 433.14 629.17Q433.14 642.28 422.8 649.64Q412.45 657 392.34 657ZM363.05 639.22H390.59Q399.77 639.22 404.51 636.24Q409.24 633.25 409.24 626.69Q409.24 620.28 404.51 617.15Q399.77 614.01 390.59 614.01H361.3V596.82H386.51Q395.11 596.82 399.7 593.83Q404.29 590.85 404.29 584.73Q404.29 578.75 399.7 575.76Q395.11 572.78 386.51 572.78H363.05Z", "M448.14 657V555H525.22V573.94H471.6V638.06H527.12V657ZM469.85 614.45V596.09H518.96V614.45Z", "M540.12 625.09V606.87H581.36V625.09Z", "M627 657V574.23H594.36V555H683.24V574.23H650.6V657Z", "M744.2 658.75Q732.1 658.75 721.83 654.81Q711.56 650.88 704.05 643.74Q696.55 636.6 692.39 626.98Q688.24 617.37 688.24 606Q688.24 594.63 692.39 585.02Q696.55 575.4 704.12 568.26Q711.7 561.12 721.9 557.19Q732.1 553.25 744.05 553.25Q756.14 553.25 766.27 557.19Q776.4 561.12 783.9 568.26Q791.41 575.4 795.63 584.94Q799.86 594.49 799.86 606Q799.86 617.37 795.63 627.06Q791.41 636.75 783.9 643.81Q776.4 650.88 766.27 654.81Q756.14 658.75 744.2 658.75ZM744.05 638.64Q750.9 638.64 756.65 636.31Q762.41 633.98 766.78 629.61Q771.15 625.23 773.56 619.26Q775.96 613.29 775.96 606Q775.96 598.71 773.56 592.74Q771.15 586.77 766.85 582.39Q762.56 578.02 756.73 575.69Q750.9 573.36 744.05 573.36Q737.2 573.36 731.45 575.69Q725.69 578.02 721.32 582.39Q716.95 586.77 714.54 592.74Q712.14 598.71 712.14 606Q712.14 613.14 714.54 619.19Q716.95 625.23 721.25 629.61Q725.54 633.98 731.37 636.31Q737.2 638.64 744.05 638.64Z", "M814.86 657V555H834.38L894.56 628.44H885.09V555H908.41V657H889.03L828.7 583.56H838.17V657Z"]; // logo outlines, in the logo's own 1248 x 832 space
const cv=document.getElementById('stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
if(!R)document.getElementById('reel').classList.remove('on','wait');
if(R){
const T=THREE,scene=new T.Scene(),world=new T.Group(),cam=new T.PerspectiveCamera(26,1,.5,120);scene.add(world);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
scene.add(new T.HemisphereLight('#ffffff','#b9b6ac',1.9));
const sun=new T.DirectionalLight('#fff',3.1);sun.position.set(-7,13,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.04;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:40});scene.add(sun);
// cast-concrete surface: fine grain and a few air holes
const n=document.createElement('canvas');n.width=n.height=256;{const c=n.getContext('2d'),d=c.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=232+Math.random()*23;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}c.putImageData(d,0,0);c.fillStyle='rgba(90,88,80,.4)';for(let i=0;i<38;i++){c.beginPath();c.arc(Math.random()*256,Math.random()*256,.5+Math.random()*1.3,0,7);c.fill()}}
const grain=new T.CanvasTexture(n);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.5,.5);grain.colorSpace=T.SRGBColorSpace;
const black=new T.MeshStandardMaterial({color:'#2a2a2a',roughness:.62,map:grain}),grey=new T.MeshStandardMaterial({color:'#c9c7bf',roughness:.95,map:grain}),wet=new T.MeshStandardMaterial({color:'#7d9fb0',roughness:.15});
const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.2}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const ext=(sh,d,b,seg=3)=>{const g=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:seg,curveSegments:8});g.translate(0,0,b-d/2);return g};
const box=(w,h,d,r=.04)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return ext(s,d,Math.min(.04,r))};
const letter=d=>{const p=new T.ShapePath(),t=d.match(/[A-Z]|-?[\d.]+/g);let i=0,c,x=0,y=0;const N=()=>+t[i++],X=()=>(N()-624)/100,Y=()=>(657-N())/100;
while(i<t.length){if(/[A-Z]/.test(t[i]))c=t[i++];if(c=='M'){x=X();y=Y();p.moveTo(x,y);c='L'}else if(c=='L'){x=X();y=Y();p.lineTo(x,y)}else if(c=='H'){x=X();p.lineTo(x,y)}else if(c=='V'){y=Y();p.lineTo(x,y)}else if(c=='Q'){const a=X(),b=Y();x=X();y=Y();p.quadraticCurveTo(a,b,x,y)}else if(c=='C'){const a=X(),b=Y(),e=X(),f=Y();x=X();y=Y();p.bezierCurveTo(a,b,e,f,x,y)}}
return p.toShapes()};
// every part has one pose per scene: 0 logo, 1 fence, 2 drainage, 3 slabs. null = away
const parts=[],add=(g,m,k,o=0,intro)=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;world.add(e);const at=k.find(Boolean);parts.push({e,o,intro,k:k.map(q=>q?{p:q[0],s:q[1]||[1,1,1]}:{p:[at[0][0],at[0][1]+7,at[0][2]],s:[.001,.001,.001]})})};
const B=box(2.84,.93,.9,.13);
const skin=black.clone(),K0=skin.color.clone(),K1=new T.Color('#b3b1a9');[4.375,3.195,2.015].forEach((y,i)=>add(B,skin,[[[0,y,0]],[[(i-1)*4,.87,0],[1.33,1.43,.13]],[[(i-1)*.97,1.29,0],[.33,.16,1.75]],[[(i-1)*2.38,1.5,0],[.82,.63,.5]]],.12*(2-i),.18*(2-i)));
LETTERS.forEach((d,i)=>add(ext(letter(d),.5,.03,2),black,[[[0,0,0]],null,null,null],.05*i,.5+.06*i));
const post=(()=>{const s=new T.Shape();[[-.24,-.24],[.24,-.24],[.24,-.11],[.13,-.11],[.13,.11],[.24,.11],[.24,.24],[-.24,.24],[-.24,.11],[-.13,.11],[-.13,-.11],[-.24,-.11]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const g=ext(s,1.65,.015,1);g.rotateX(-Math.PI/2);return g})(),C=box(3.6,.2,.22);
[-6,-2,2,6].forEach((x,i)=>{add(post,grey,[null,[[x,.83,0]],null,null],.08+.05*i)});
[-4,0,4].forEach((x,i)=>add(C,grey,[null,[[x,.1,0]],null,null],.1+.05*i));
const U=(()=>{const s=new T.Shape();[[-.85,0],[.85,0],[.85,1.2],[.62,1.2],[.55,.25],[-.55,.25],[-.62,1.2],[-.85,1.2]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const g=ext(s,2.9,.025,2);g.rotateY(Math.PI/2);return g})(),V=box(.94,.15,1.58),W=new T.BoxGeometry(8.7,.02,1.12);
[-2.93,0,2.93].forEach((x,i)=>add(U,grey,[null,null,[[x,0,0]],null],.07*i));[-3.9,-2.93,-1.96].forEach((x,i)=>add(V,grey,[null,null,[[x,1.29,0]],null],.1+.05*i));add(W,wet,[null,null,[[0,.42,0]],null],.2);
const S=box(2.33,.586,.45);for(let y=0;y<2;y++)for(let x=0;x<5-y;x++)add(S,grey,[null,null,null,[[(x-2+y/2)*2.38,.3+y*.6,0]]],.05*x+.12*y);
// per scene: size to fit, height to look at, turn, camera lift
const V0=[[6.6,5.6,2.45,-.5,.12],[12.4,3.9,.95,-.6,.26],[9,4.4,.6,-.62,.5],[11.6,3.8,.9,-.6,.3]];
let w,h,phone,cur=0,tgt=0,px=0,py=0,mx=0,my=0,t0=0,intro=still?9:-1,raf=0,first=true;
const E=x=>x<0?0:x>1?1:x*x*x*(x*(x*6-15)+10),mix=(a,b,t)=>a+(b-a)*t,drop=x=>{if(x<=0)return 0;if(x>=1)return 1;const a=x<.62?(x/.62)**2:1-.09*Math.sin((x-.62)/.38*Math.PI);return a};
const reel=document.getElementById('reel'),txt=[...reel.querySelectorAll('.scene>div>div')];reel.classList.add('on');reel.classList.remove('wait');
const show=()=>txt.forEach((e,i)=>{const d=cur-i,o=Math.max(0,Math.min(1,1.15-Math.abs(d)*2.7));e.style.opacity=o;e.style.visibility=o?'visible':'hidden';e.style.transform=o==1?'none':`translateY(${-d*70}px)`});
const goal=()=>{const y=Math.max(0,Math.min(3,(scrollY-reel.offsetTop)/((reel.offsetHeight-innerHeight)/3))),k=Math.min(2,Math.floor(y)),p=k+Math.max(0,Math.min(1,(y-k-.18)/.64));tgt=still?Math.round(p):p};
const pose=()=>{const i=Math.min(2,Math.floor(cur)),f=cur-i;skin.color.lerpColors(K0,K1,E(cur*1.4-.2));
for(const q of parts){const t=E((f-q.o)/.6),a=q.k[i],b=q.k[i+1];let dy=0;if(q.intro!=null&&i==0)dy=(1-drop((intro-q.intro)/.75))*8*(1-t);
const arc=Math.sin(t*Math.PI)*.5;q.e.position.set(mix(a.p[0],b.p[0],t),mix(a.p[1],b.p[1],t)+dy+arc,mix(a.p[2],b.p[2],t));q.e.scale.set(mix(a.s[0],b.s[0],t),mix(a.s[1],b.s[1],t),mix(a.s[2],b.s[2],t));q.e.visible=q.e.scale.x>.01}
const t=E(f),m=V0[i].map((v,j)=>mix(v,V0[i+1][j],t)),k=2*Math.tan(cam.fov*Math.PI/360),rw=phone?.94:.56,rh=phone?.47:.84,d=Math.max(m[0]/(k*cam.aspect*rw),m[1]/(k*rh));
world.rotation.y=m[3]+px*.12;const l=m[4]+py*.05;cam.position.set(0,m[2]+Math.sin(l)*d,Math.cos(l)*d);cam.lookAt(0,m[2],0);R.render(scene,cam)};
const wake=()=>{if(!raf){t0=0;raf=requestAnimationFrame(tick)}};
const tick=t=>{raf=0;const dt=Math.min(.05,t0?(t-t0)/1000:.016);t0=t;if(scrollY>reel.offsetTop+reel.offsetHeight&&!first)return;if(scrollY<innerHeight*.02&&!first&&cur==0)return;first=false;
if(intro<0&&scrollY>innerHeight*.35)intro=0;if(intro>=0&&intro<3)intro+=dt;const e=still?1:1-Math.exp(-dt*9);cur+=(tgt-cur)*e;px+=(mx-px)*e*.6;py+=(my-py)*e*.6;if(Math.abs(tgt-cur)<.0004)cur=tgt;show();pose();
if((intro>=0&&intro<3)||cur!=tgt||Math.abs(mx-px)+Math.abs(my-py)>.002)raf=requestAnimationFrame(tick)};
const size=()=>{const W2=cv.clientWidth,H2=cv.clientHeight;if(W2==w&&H2==h)return;w=W2;h=H2;phone=matchMedia('(max-width:1100px) and (max-aspect-ratio:1/1)').matches;R.setPixelRatio(Math.min(devicePixelRatio,phone?1.75:2,Math.sqrt(6e6/(w*h))));R.setSize(w,h,false);cam.aspect=w/h;const ox=phone?0:-w*.2,oy=phone?h*.2:0;cam.setViewOffset(w,h,ox,oy,w,h);goal();wake()};
new ResizeObserver(size).observe(cv);addEventListener('scroll',()=>{goal();wake()},{passive:true});
if(!still&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/w*2-1;my=e.clientY/h*2-1;wake()},{passive:true});
size();cur=tgt;show();window.__b={parts,R};
}}
{
// opening scene: a truck with BE-TON products seen from above, driving down a road of concrete slabs
const cv=document.getElementById('road'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){}
if(!R)document.getElementById('reel').classList.remove('on','wait');
if(R){
const T=THREE,S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,1,200),L=36;S.background=new T.Color('#141516');
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
S.add(new T.HemisphereLight('#dfe6ee','#2a2826',.75));const sun=new T.DirectionalLight('#ffffff',2.9);sun.position.set(-13,17,-7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,far:60});sun.shadow.normalBias=.05;S.add(sun);
const tex=(base,vary,dots,rep)=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);for(let i=0;i<dots;i++){const v=rnd();x.fillStyle=v>.5?`rgba(255,255,255,${vary*rnd()})`:`rgba(0,0,0,${vary*2.4*rnd()})`;const px=rnd()*512,py=rnd()*512,r=.6+rnd()*rnd()*4.5;for(const ox of[0,512,-512])for(const oy of[0,512,-512]){if(px+ox<-6||px+ox>518||py+oy<-6||py+oy>518)continue;x.beginPath();x.ellipse(px+ox,py+oy,r,r*(.6+rnd()*.4),rnd()*3,0,7);x.fill()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const M=(c,r=.9,map)=>new T.MeshStandardMaterial({color:c,roughness:r,map}),con=tex('#e4e4e1',.12,2600,[.5,.5]),lite=M('#cfcfcb',.95,con),mid=M('#9b9b98',.95,con),blk=M('#2b2b2b',.6),cab=M('#e9e7df',.45),glass=M('#0c0e10',.12),steel=M('#3a3b3c',.6);
const world=new T.Group(),truck=new T.Group();S.add(world,truck);
const put=(p,m,w,h,d,x,y,z)=>{const e=new T.Mesh(new T.BoxGeometry(w,h,d),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;p.add(e);return e};
const gt=tex('#3b3b3c',.13,9000,[10,L/6*2]),gr=new T.Mesh(new T.PlaneGeometry(60,L*2),M('#8b8c90',1,gt));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;world.add(gr);
const vt=tex('#77767a',.2,7000,[1,L/3]),vg=new T.Mesh(new T.PlaneGeometry(6.4,L*2),M('#9a9a9c',1,vt));vg.rotation.x=-Math.PI/2;vg.position.y=.01;vg.receiveShadow=true;world.add(vg);
// everything on the ground repeats every L units, so the loop has no seam
const inst=(g,m,a)=>{const e=new T.InstancedMesh(g,m,a.length*2),o=new T.Object3D(),c=new T.Color();a.forEach((q,i)=>[0,1].forEach(k=>{o.position.set(q.x,q.y,q.z+(k?L:0)-L);o.rotation.set(q.a||0,q.b||0,q.c||0);o.scale.set(...q.s);o.updateMatrix();e.setMatrixAt(i*2+k,o.matrix);e.setColorAt(i*2+k,c.setScalar(q.t||1))}));e.receiveShadow=true;world.add(e);return e};
const slabs=[];for(let i=0;i<12;i++)for(const x of[-1.12,1.12])slabs.push({x,y:.06,z:i*3+1.5,s:[2.16,.12,2.92],t:.5+rnd()*.13});inst(new T.BoxGeometry(1,1,1),lite,slabs);
const rk=[];for(let i=0;i<520;i++){const f=rnd(),x=(3.6+f*f*14)*(rnd()>.5?1:-1),r=.05+Math.pow(rnd(),5)*.6*Math.min(1,(Math.abs(x)-3)/3);const z=rnd()*L;if((x<-4.8&&x>-8.2&&z>4.5&&z<13)||(x>5.2&&x<10.2&&z>5.5&&z<28)||(x<-6.8&&x>-12.6&&z>23.6&&z<28))continue;rk.push({x,y:r*.25,z,a:rnd()*6,b:rnd()*6,c:rnd()*6,s:[r,r*.7,r*(.7+rnd()*.5)],t:.5+rnd()*.6})}
inst(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#56565a',roughness:1,flatShading:true}),rk).castShadow=true;
// products laid out beside the road: channels with covers, lego blocks
const side=[];for(let i=0;i<6;i++){side.push({x:-6.6,y:.3,z:6+i*1.1,s:[1,.6,1.02],t:.62},{x:8.4,y:.4,z:22+(i%3)*1.75,s:[1.6,.8,.8],t:.58});if(i<4)side.push({x:6.5,y:.35,z:8+i*2.1,s:[.5,.7,2],t:.6},{x:-9.6,y:.2,z:25+i*.55,s:[4,.4,.4],t:.6})}inst(new T.BoxGeometry(1,1,1),lite,side).castShadow=true;
// truck, nose toward the bottom of the screen
const wheels=(z,w=1.22)=>[-w,w].forEach(x=>put(truck,blk,.3,.7,.95,x,.42,z));
const bed=(a,b)=>{put(truck,steel,2.42,.2,b-a,0,.95,(a+b)/2);[a+1,a+2.1,b-1].forEach(z=>wheels(z))};
bed(-3.05,2.55);[-2.35,-1.15,.05,1.25].forEach((z,i)=>{put(truck,i%2?mid:lite,2.16,.62,1.06,0,1.38,z+.35)});
bed(-10.2,-3.55);[-4.75,-6.85,-8.95].forEach(z=>put(truck,blk,2.2,1.1,1.86,0,1.6,z));bed(-18,-10.7);[-12,-14.4,-16.8].forEach(z=>put(truck,lite,2.1,.7,2.1,0,1.4,z));
put(truck,steel,.9,.3,1.4,0,.8,2.9);wheels(3.35);wheels(5);
const rb=(w,d,r)=>{const s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const part=(w,d,h,r,m,y,z)=>{const g=new T.ExtrudeGeometry(rb(w,d,r),{depth:h,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.rotateX(-Math.PI/2);const e=new T.Mesh(g,m);e.position.set(0,y,z);e.castShadow=e.receiveShadow=true;truck.add(e)};
part(2.2,2.5,1.5,.28,cab,.6,4.4);part(1.9,.75,.4,.2,glass,1.72,5.25);part(1.95,1.5,.5,.2,cab,2,4.05);
[-.36,0,.36].forEach(z=>put(truck,blk,.98,.05,.27,0,2.6,4.02+z)); // the logo on the roof
[-1.32,1.32].forEach(x=>put(truck,blk,.32,.3,.16,x,1.7,5.2));
const lamp=new T.MeshBasicMaterial({color:'#fff6df'});[-.78,.78].forEach(x=>put(truck,lamp,.36,.14,.1,x,1,5.72));
{const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(64,0,4,64,0,250);g.addColorStop(0,'rgba(255,244,214,.75)');g.addColorStop(1,'rgba(255,244,214,0)');x.fillStyle=g;x.beginPath();x.moveTo(50,0);x.lineTo(78,0);x.lineTo(128,256);x.lineTo(0,256);x.fill();const t=new T.CanvasTexture(c);[-.78,.78].forEach(q=>{const e=new T.Mesh(new T.PlaneGeometry(2.4,4.6),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));e.rotation.x=-Math.PI/2;e.position.set(q,.15,8.05);truck.add(e)})}
let w,h,on=true,raf=0,last=0,z=0,t=0,q=1,slow=0,seen=0,stop=false;
const ratio=()=>{const ph=matchMedia('(max-width:760px) and (max-aspect-ratio:1/1)').matches;R.setPixelRatio(q*Math.min(devicePixelRatio,ph?1.6:1.75,Math.sqrt(4.5e6/(w*h))))};
// 24 frames at a time: if most are slower than about 28 per second, lower the resolution; if that is not enough, keep the last picture
const pace=ms=>{if(ms>400)ms=400;seen++;if(ms>36)slow++;if(ms>250)slow+=7;if(seen<24&&slow<24)return;if(slow>14){if(q>.5){q=q>.75?.7:.45;ratio();R.setSize(w,h,false)}else stop=true}seen=slow=0};
const draw=()=>{world.position.z=L/2-z%L;truck.position.x=Math.sin(t*.7)*.05;truck.position.y=Math.sin(t*9)*.008;R.render(S,cam)};
const tick=n=>{raf=0;if(last)pace(n-last);const d=Math.min(.05,last?(n-last)/1000:.016);last=n;t+=d;z+=d*4.6;draw();if(on&&!stop)raf=requestAnimationFrame(tick)};
const go=()=>{if(on&&!raf&&!still&&!stop){last=0;raf=requestAnimationFrame(tick)}};
new ResizeObserver(()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;const cover=Math.max(h/800,Math.min(w/1280,h/620)),ph=matchMedia('(max-width:760px) and (max-aspect-ratio:1/1)').matches;ratio();R.setSize(w,h,false);cam.aspect=w/h;const H=h/cover*.02;cam.position.set(0,H/2/Math.tan(12*Math.PI/180)+1,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateProjectionMatrix();truck.position.z=ph?-1.9:0;draw();cv.classList.add('run');go()}).observe(cv);
new IntersectionObserver(e=>{on=e[0].isIntersecting;go()}).observe(cv);window.__h={R};
}}
