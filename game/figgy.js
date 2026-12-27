/* Figgy: the phone in your pocket. Eleven layouts to pick from (SKINS), the little creature who lives in it (Pal),
   and Dust Off (Dust): tidy endless rooms, hire help, raise the creature. No game state in here: the caller
   hands in what to draw and owns the save. Works in Node too, for tools/figgy-test.js. */
(function(root){
const P=(d,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d.split('|').map(q=>`<path d="${q}"/>`).join('')}${x}</svg>`;
const IC={
 diner:P('M4 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z|M15 10h2.5a2.5 2.5 0 0 1 0 5H15|M8 3c-1 1.2 1 1.8 0 3|M12 3c-1 1.2 1 1.8 0 3'),
 flip:P('M3 11.5 12 4l9 7.5|M5.5 10v10h13V10|M10 20v-5.5h4V20|M16.5 7.5V4.5'),
 life:P('M12 20s-8-4.8-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.200 12 20 12 20z'),
 hustle:P('M7 4h10|M8 4v3c-2.500 1-4 3-4 6v4a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-4c0-3-1.500-5-4-6V4|M10.700 17v-6.500h4|M9 13.200h4.600|M9 15.100h3.200'),
 books:P('M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500z|M12 6.500v13'),
 rewards:P('M8 4h8v5a4 4 0 0 1-8 0z|M8 5.500H4.500c0 3 1.500 4.500 3.800 4.800|M16 5.500h3.500c0 3-1.500 4.500-3.800 4.800|M12 13v4|M8.500 20h7c0-2-1.500-3-3.500-3s-3.500 1-3.500 3z'),
 social:P('M3.500 19c0-3.300 2.300-5.500 5.500-5.500s5.500 2.200 5.500 5.500z|M16 13.700c2.700.2 4.500 2.200 4.500 5.300h-3','<circle cx="9" cy="8" r="3"/><path d="M15 5.300a2.800 2.800 0 0 1 0 5.400"/>'),
 shop:P('M4 8h16l-1.200 11a1.500 1.500 0 0 1-1.500 1.300H6.700A1.500 1.500 0 0 1 5.200 19z|M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500'),
 snaps:P('M4 8h3.500L9 5.500h6L16.500 8H20v11H4z','<circle cx="12" cy="13" r="3.200"/>'),
 notes:P('M9.500 17.500c0-2.500-3-3.500-3-7.500a5.500 5.500 0 0 1 11 0c0 4-3 5-3 7.500z|M10 20.500h4'),
 dust:P('M19.500 4.500 12 12|M13.500 13.500l-3-3c-3 .5-5.500 2.500-6.500 6.500l3.500 3.500c4-1 6-3.500 6-7z|M7 16.500l2 2|M18 14v3|M16.500 15.500h3'),
 settings:P('M4 7h9|M17 7h3|M4 17h3|M11 17h9','<circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')};
const APPS=[['diner','Restaurant','#e4572e'],['flip','Flip','#5a9a3c'],['life','Life','#d43d6b'],['hustle','Hustle','#c98a12'],['books','Books','#6b57c7'],['rewards','Rewards','#b8860b'],['social','Friends','#2b83c6'],['shop','Nile','#a8742a'],['snaps','Snaps','#c247a0'],['notes','Ideas','#8a7a1f'],['dust','Dust Off','#2f9384'],['settings','Settings','#5e6878']];

/* ---------- the creature, drawn on a 20 x 20 grid with its outline worked out for it ---------- */
const FORMS=[['egg','Unread','#f3e3c0','#e2b65c'],['bit','Bitsy','#9fd8a4','#ffd166'],
 ['paw','Scamp','#f2a35e','#fff0d0'],['gear','Tinker','#7fb4e0','#ffd166'],['star','Glimmer','#b79be8','#ffe27a'],
 ['paw2','Thunderpaws','#e2653a','#ffd166'],['gear2','Clockworm','#3f7fc0','#f2b84b'],['star2','Moonmoth','#7a5cc9','#ffe27a']];
const mix=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function sprite(f,o={}){const n=20,g=Array.from({length:n},()=>Array(n).fill('')),set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<n&&y<n)g[y][x]=c},both=(x,y,c)=>{set(x,y,c);set(19-x,y,c)},
 el=(cx,cy,rx,ry,c)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)set(x,y,c)};
 const F=FORMS[f]||FORMS[0],k=F[0],b=k.replace('2',''),big=k.endsWith('2');
 if(k==='egg'){el(9.5,11.500,5.600,6.800,'b');for(const[x,y]of[[6,9],[12,8],[9,12],[13,13],[6,14],[10,16]]){set(x,y,'a');set(x+1,y,'a')}el(7.500,8,1.300,1.800,'l')}
 else{const cy=k==='bit'?13:12,rx=k==='bit'?5.200:big?6.700:6,ry=k==='bit'?4.600:big?6.200:5.600;
  if(b==='paw'){for(let i=0;i<(big?5:4);i++)for(let j=0;j<=i;j++)both(4+(big?-1:0)+j*.8,cy-ry-1+i-(big?1:0)+0,'b');both(4,cy-ry+1,'a')}
  if(b==='star'){const w=big?[[1,8],[0,9],[1,9],[2,9],[0,10],[1,10],[2,10],[3,10],[1,11],[2,11],[3,11],[2,12],[1,13],[2,13],[1,14],[2,14]]:[[2,10],[1,11],[2,11],[3,11],[2,12],[3,12]];for(const[x,y]of w)both(x,y,'a')}
  el(9.500,cy,rx,ry,'b');el(9.500,cy+2.300,rx*.6,ry*.5,'l');el(9.500-rx*.45,cy-ry*.55,1.400,1,'l');
  both(6,cy+ry,'d');both(7,cy+ry,'d');if(big){both(5,cy+ry,'d')}
  if(k==='bit'){both(7,7,'a');both(8,8,'b');both(7,6,'a')}
  if(b==='gear'){for(let x=4;x<16;x++)set(x,cy-ry+1,'a');for(let x=5;x<15;x++)set(x,cy-ry,'a');for(let x=7;x<13;x++)set(x,cy-ry-1,'a');if(big){both(5,cy-ry-1,'a');both(9,cy-ry-2,'a');both(8,cy-ry-2,'a');both(2,cy,'a');both(2,cy+1,'a');both(1,cy,'a')}}
  if(b==='star'){both(7,cy-ry-1,'a');both(6,cy-ry-2,'a');if(big){both(5,cy-ry-3,'a');both(6,cy-ry-3,'a');set(9,cy-ry+1,'a');set(10,cy-ry+1,'a')}}
  if(b==='paw'&&big){for(const y of[0,2]){both(3,cy+y,'a');both(4,cy+y,'a')}set(9,cy-ry+1,'a');set(10,cy-ry+1,'a')}
  const ey=cy-1;if(o.shut){both(6,ey+1,'k');both(7,ey+1,'k')}else{for(const y of[-1,0,1]){both(6,ey+y,'k');both(7,ey+y,'k')}set(6,ey-1,'w');set(12,ey-1,'w')}
  both(5,ey+2,'p');both(4,ey+2,'p');set(9,ey+3,'k');set(10,ey+3,'k');both(8,ey+2,'k')}
 const q=g.map(r=>r.slice());for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>g[y+j]&&g[y+j][x+i]))q[y][x]='o';
 const C=o.lcd?{o:o.lcd,k:o.lcd,a:o.lcd+'99',b:o.lcd+'22',l:'',d:o.lcd+'99',p:o.lcd+'44',w:'#b9c98d'}:{o:mix(F[2],'#20122a',.72),k:'#20122a',a:F[3],b:F[2],l:mix(F[2],'#ffffff',.45),d:mix(F[2],'#20122a',.25),p:mix(F[2],'#ff5f7e',.55),w:'#ffffff'},D={};
 for(let y=0;y<n;y++)for(let x=0;x<n;){const c=q[y][x];let w=1;while(x+w<n&&q[y][x+w]===c)w++;if(c&&C[c])D[C[c]]=(D[C[c]]||'')+`M${x} ${y}h${w}v1h-${w}z`;x+=w}
 return`<svg class="fg-pal" viewBox="0 0 20 20" shape-rendering="crispEdges" role="img" aria-label="${F[1]}">${Object.entries(D).map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('')}</svg>`}

/* ---------- ten phones ---------- */
const rom=n=>['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n];
const B=(a,i,c,h,x='')=>`<button data-app="${a[0]}" data-i="${i}" class="${i===c.sel?'sel':''}" ${x}>${h}</button>`;
const SKINS=[
['swing','Swing','The screen flips up over real keys. Type on it.',(A,c)=>`<div class="sw-home" style="--c:${A[c.sel][2]};--t:${c.turn}"><div class="sw-st"><b>${c.time}</b><span>${c.cash}</span></div><div class="sw-ring">${A.map((a,i)=>`<button data-app="${a[0]}" data-i="${i}" class="${i===c.sel?'sel':''}" style="--i:${i};--k:${a[2]}" aria-label="${a[1]}">${IC[a[0]]}</button>`).join('')}</div><div class="sw-big" aria-live="polite"><i>${IC[A[c.sel][0]]}</i><h3>${A[c.sel][1]}</h3><span>${A[c.sel][3]}</span></div><div class="sw-q"></div></div>`],
['mint','Classic Mint','Your first Figgy: twelve apps and a little garden.',(A,c)=>`<div class="fg-hi"><b>${c.time}</b><span>${c.cash}</span></div><div class="fg-g">${A.map((a,i)=>B(a,i,c,`<i style="background:${a[2]}">${IC[a[0]]}</i><span>${a[1]}</span>`)).join('')}</div><div class="fg-sit">${sprite(c.form)}</div>`],
['page','Table of Contents','Every app is a chapter in a worn little book.',(A,c)=>`<header><small>The Book of</small><h3>${c.name}</h3><em>${c.time}</em></header><div class="fg-l">${A.map((a,i)=>B(a,i,c,`<span class="n">${rom(i)}</span><span class="t">${a[1]}</span><span class="d"></span><span class="s">${a[3]}</span>`)).join('')}</div>`],
['line','Last Stop','A subway line that only goes where you want.',(A,c)=>`<header><b>${c.time}</b><span>Next stop<strong>${A[c.sel][1]}</strong></span></header><div class="fg-l">${A.map((a,i)=>B(a,i,c,`<i></i><span class="t">${a[1]}</span><span class="s">${a[3]}</span>`)).join('')}</div>`],
['check','Order Up','A guest check, straight off the pad.',(A,c)=>`<div class="fg-paper"><header><b>Guest check</b><span>${c.time}</span><span>Server: ${c.name}</span></header><div class="fg-l">${A.map((a,i)=>B(a,i,c,`<span class="q">1</span><span class="t">${a[1]}</span><span class="s">${a[3]}</span>`)).join('')}</div><footer><span>Total</span><b>${c.cash}</b></footer></div>`],
['pal','Pocket Pal','Three buttons, one screen, and somebody living in it.',(A,c)=>`<div class="fg-lcd"><div class="r">${A.slice(0,6).map((a,i)=>B(a,i,c,IC[a[0]],`aria-label="${a[1]}"`)).join('')}</div><div class="p">${sprite(c.form,{lcd:'#1d2b1a',happy:1})}<b>${A[c.sel][1]}</b><span>${A[c.sel][3]||c.time}</span></div><div class="r">${A.slice(6).map((a,i)=>B(a,i+6,c,IC[a[0]],`aria-label="${a[1]}"`)).join('')}</div></div><div class="fg-abc"><button data-ph="prev" aria-label="Previous app"></button><button data-ph="go" aria-label="Open ${A[c.sel][1]}"></button><button data-ph="next" aria-label="Next app"></button></div>`],
['disc','Long Player','Your apps ride around the rim of a record.',(A,c)=>`<header><small>Side A · ${c.time}</small><h3>${A[c.sel][1]}</h3><span>${A[c.sel][3]}</span></header><div class="fg-disc" style="--r:${-c.turn*30}deg">${A.map((a,i)=>B(a,i,c,`<span>${IC[a[0]]}</span>`,`style="--a:${i*30}deg" aria-label="${a[1]}"`)).join('')}<button class="hub" data-ph="go" aria-label="Open ${A[c.sel][1]}">${IC[A[c.sel][0]]}</button></div><div class="fg-pn"><button data-ph="prev">Back</button><button data-ph="next">Next</button></div>`],
['clam','Clamshell','Flips open with a snap. Real keys.',(A,c)=>`<div class="up"><small>${c.time}</small><i style="color:${a5(A[c.sel][2])}">${IC[A[c.sel][0]]}</i><h3>${A[c.sel][1]}</h3><span>${A[c.sel][3]}</span></div><div class="hg"></div><div class="dn">${A.map((a,i)=>B(a,i,c,`${IC[a[0]]}<span>${a[1]}</span>`)).join('')}</div>`],
['shelf','Tidy Shelf','Twelve spines, three shelves, everything in its place.',(A,c)=>`<header>${c.time}<b>${c.cash}</b></header>${[0,4,8].map((s,r)=>`<div class="sh">${A.slice(s,s+4).map((a,i)=>B(a,s+i,c,`<span>${a[1]}</span>${IC[a[0]]}`,`style="--c:${a[2]};--h:${[92,82,97,86,84,97,88,94,95,85,91,80][s+i]}%"`)).join('')}${r===2?'':''}</div>`).join('')}<div class="fg-sit">${sprite(c.form)}</div>`],
['block','Big Blocks','Bold blocks that tell you what’s going on.',(A,c)=>`<div class="fg-b">${A.map((a,i)=>B(a,i,c,`${IC[a[0]]}<span>${a[1]}</span><b>${a[3]}</b>`,`style="--c:${a[2]}"`)).join('')}</div>`],
['quest','Main Quest','Pick your move like the boss is watching.',(A,c)=>`<header><span>Lv ${c.lv}</span><b>${c.name}</b><div class="xp"><i style="width:${c.xp}%"></i></div></header><div class="fg-l">${A.map((a,i)=>B(a,i,c,`${IC[a[0]]}<span class="t">${a[1]}</span><span class="s">${a[3]}</span>`,`style="--x:${[0,10,20,10][i%4]}px"`)).join('')}</div>`]];
function a5(c){return mix(c,'#ffffff',.55)}
const skin=k=>SKINS.find(s=>s[0]===k)||SKINS[1];

/* ---------- Dust Off ---------- */
const HELP=[['Sir Sweeps','a very serious broom',1,25],['Plume','a duster with opinions',11,420],['Gulp','eats socks by accident',130,9500],['Laundry Ghost','folds, haunts, folds',1900,2.6e5],['Grandma’s List','nobody argues with the list',32000,8e6]];
const ROOMS=['Reading nook','Tiny kitchen','Laundry corner','Back office','Attic','Sunroom','Band practice','Guest room'];
const N=10,BT=30,CAP=1200;
const Dust={HELP,ROOMS,N,BT,FORMS,
 fresh:()=>({r:1,hi:1,i:Array(N).fill(1),b:0,bt:0,co:0,tp:0,h:[0,0,0,0,0],st:0,sc:0,f:0,x:0,w:[0,0,0],seen:[0],day:'',n:0,t:0}),
 fix(d){const b=this.fresh();if(!d||typeof d!=='object'||Array.isArray(d))return b;const num=(v,a,lo=0,hi=1e300)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):a;const o={...b};for(const k of['co','sc','st','x','n','t'])o[k]=num(d[k],b[k]);o.r=Math.floor(num(d.r,1,1,CAP));o.hi=Math.max(o.r,Math.floor(num(d.hi,1,1,CAP)));o.tp=Math.floor(num(d.tp,0,0,5000));o.f=Math.floor(num(d.f,0,0,FORMS.length-1));o.h=b.h.map((_,i)=>Math.floor(num(d.h&&d.h[i],0,0,5000)));o.w=b.w.map((_,i)=>num(d.w&&d.w[i],0));o.i=b.i.map((_,i)=>num(d.i&&d.i[i],1,0,1));if(o.i.every(v=>!v))o.b=1;o.seen=[...new Set([0,...(Array.isArray(d.seen)?d.seen:[]).filter(v=>Number.isInteger(v)&&v>0&&v<FORMS.length)])];o.day=String(d.day||'').slice(0,20);return o},
 hp:r=>10*Math.pow(1.6,r-1),bhp(r){return this.hp(r)*7},
 mult:d=>(1+.1*d.st)*(1+.15*(d.seen.length-1)),
 tap(d){return(1+d.tp)*Math.pow(2,Math.floor(d.tp/20))*this.mult(d)*(FORMS[d.f][0].startsWith('paw')?1.25:1)},
 hd(d,i){return d.h[i]*HELP[i][2]*Math.pow(2,Math.floor(d.h[i]/20))*this.mult(d)*(FORMS[d.f][0].startsWith('gear')?1.25:1)},
 dps(d){return HELP.reduce((a,_,i)=>a+this.hd(d,i),0)},
 coin(d){return Math.ceil(this.hp(d.r)/14)*(FORMS[d.f][0].startsWith('star')?1.25:1)},
 cost(d,k){return k<0?Math.ceil(5*Math.pow(1.13,d.tp)):Math.ceil(HELP[k][3]*Math.pow(1.14,d.h[k]))},
 buy(d,k){const c=this.cost(d,k);if(d.co<c)return false;d.co-=c;if(k<0)d.tp++;else d.h[k]++;return true},
 /* how=0 a tap, 1 helpers, 2 a tap on a streak. Gives back what just happened */
 hit(d,j,dmg,how){if(d.b)return this._boss(d,dmg);if(!(d.i[j]>0))return null;d.i[j]=Math.max(0,d.i[j]-dmg/this.hp(d.r));if(d.i[j]>1e-9)return{t:'hit'};d.i[j]=0;const c=this.coin(d);d.co+=c;d.w[how]++;const g=this.grow(d);const last=d.i.every(v=>!v);if(last){d.b=1;d.bt=BT}return{t:'tidy',c,g,last}},
 _boss(d,dmg){d.b=Math.max(0,d.b-dmg/this.bhp(d.r));if(d.b>1e-9)return{t:'boss'};const c=this.coin(d)*6;d.co+=c;d.b=0;d.bt=0;d.i=Array(N).fill(1);d.r=Math.min(CAP,d.r+1);d.hi=Math.max(d.hi,d.r);d.n++;return{t:'room',c}},
 grow(d){d.x++;const f=FORMS[d.f][0];let to=-1;if(f==='egg'&&d.x>=6){to=1;d.w=[0,0,0]}else if(f==='bit'&&d.x>=70)to=2+d.w.indexOf(Math.max(...d.w));else if(d.f>=2&&d.f<=4&&d.x>=420)to=d.f+3;if(to<0)return null;d.f=to;const first=!d.seen.includes(to);if(first)d.seen.push(to);return{f:to,first}},
 /* time passing: helpers work on the first messy thing, and the big one runs off if it isn't done in time */
 tick(d,dt){const e=[],p=this.dps(d)*dt;if(d.b){d.bt-=dt;if(d.bt<=0){d.b=0;d.i=d.i.map((_,j)=>j<3?1:0);e.push({t:'fled'});return e}}if(p>0){const j=d.b?-1:d.i.findIndex(v=>v>0),r=this.hit(d,j,p,1);if(r)e.push({...r,j,h:1})}return e},
 away(d,sec){const s=Math.max(0,Math.min(8*3600,sec)),p=this.dps(d);if(!p||s<60)return 0;const c=Math.floor(p/this.hp(d.r)*this.coin(d)*s*.25);d.co+=c;return c},
 stars:d=>d.r<12?0:Math.floor(3*Math.pow(1.22,d.r-12)),
 spring(d){const s=this.stars(d);if(!s)return 0;d.st+=s;d.sc++;Object.assign(d,{r:1,i:Array(N).fill(1),b:0,bt:0,co:0,tp:0,h:[0,0,0,0,0],f:0,x:0,w:[0,0,0]});return s}};
const short=n=>{if(n<1000)return String(Math.floor(n));const u=['','K','M','B','T'],e=Math.floor(Math.log10(n)/3);if(e<u.length)return(n/Math.pow(1000,e)).toFixed(n/Math.pow(1000,e)<10?1:0)+u[e];const k=e-5;return(n/Math.pow(1000,e)).toFixed(1)+String.fromCharCode(97+Math.floor(k/26)%26,97+k%26)};

/* the room. Every thing has a messy spot on the floor and a home it flies back to */
const W3=[['#e9c9a0','#8d5a3b','#c4573a'],['#bcd8cf','#7a6a55','#e0a83e'],['#c9cfe6','#6d6f8c','#d06a7c'],['#dcd2b8','#59483a','#3f7f78'],['#cfae95','#5c4033','#7a5cc9'],['#f3dfa2','#a8713e','#4f9a5a'],['#b9a5c9','#4b3a56','#e2653a'],['#f0c4bd','#7d5147','#2b83c6']];
const bk=(c,w,h)=>`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="1.500" fill="${c}"/><path d="M${-w/2+2.500} ${-h/2+4}h${w-5}M${-w/2+2.500} ${h/2-5}h${w-5}" stroke="#fff8" stroke-width="1.500"/>`;
const TH=[[()=>bk('#b8433a',11,34),36,49,0],[()=>bk('#2f6f8f',10,30),48,51,0],[()=>bk('#d9a22f',12,36),60,48,0],[()=>bk('#5a8a4a',10,29),72,51.500,-9],
 [()=>'<path d="M-9-9h16v13a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill="#f7f1e6"/><path d="M7-5h3a3.500 3.500 0 0 1 0 8H7" fill="none" stroke="#f7f1e6" stroke-width="2.500"/><path d="M-9-3H7" stroke="#d0563f" stroke-width="2"/>',98,57,0],
 [()=>'<path d="M-8 2H8L6 14H-6z" fill="#c4663a"/><path d="M0 2C-2-8-12-8-13-14-4-15 0-9 0-4 1-13 7-17 13-16 12-8 4-6 1 2z" fill="#4c8a4a"/>',188,52,0],
 [()=>'<rect x="-17" y="-13" width="34" height="26" fill="#6b4630"/><rect x="-13" y="-9" width="26" height="18" fill="#a9d0dc"/><path d="M-13 9V3l8-6 7 6 5-3 6 5v4z" fill="#5a8a5a"/><circle cx="7" cy="-4" r="2.500" fill="#ffe08a"/>',146,38,0],
 [()=>'<path d="M-15-11Q0-15 15-11 18 0 15 11 0 15-15 11-18 0-15-11z" fill="#e8a13c"/><path d="M-10-7 10 7M10-7-10 7" stroke="#fff6" stroke-width="2"/>',182,122,-8],
 [()=>'<path d="M-6-12-16-5-12 2-8-1V13H8V-1L12 2 16-5 6-12Q0-7-6-12z" fill="#5b8fc4"/><path d="M-3 2H3M-3 6H3" stroke="#fff9" stroke-width="1.500"/>',37,150,14],
 [()=>'<path d="M-11-11H-2V2Q8 2 10 8 9 12 3 12H-11z" fill="#efe9dc"/><path d="M-11-7H-2M-11-3H-2" stroke="#d0563f" stroke-width="2.500"/>',51,153,-20]];
const seed=(r,i)=>{const x=Math.sin(r*127.100+i*311.700)*43758.500;return x-Math.floor(x)};
function spot(r,i){return[26+((i*7+Math.floor(seed(r,1)*10))%10)*21,174+((i*3+r)%4)*12,(seed(r,i+40)-.5)*150]}
function scene(d){const[w,f,a]=W3[(d.r-1)%W3.length],s='stroke="#2b1a14" stroke-width="2" stroke-linejoin="round"';
 return`<svg class="fd-room" viewBox="0 0 240 226" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="240" height="160" fill="${w}"/>${Array.from({length:8},(_,i)=>`<path d="M${i*32+8} 0v150" stroke="${mix(w,'#ffffff',.22)}" stroke-width="10"/>`).join('')}<rect y="150" width="240" height="76" fill="${f}"/>${[166,186,208].map(y=>`<path d="M0 ${y}h240" stroke="${mix(f,'#000000',.16)}" stroke-width="1.500"/>`).join('')}<path d="M0 150h240" stroke="${mix(w,'#ffffff',.5)}" stroke-width="7"/>
 <g><rect x="22" y="66" width="98" height="7" rx="2" fill="#7a4d30"/><path d="M34 73v9M108 73v9" stroke="#5a3620" stroke-width="4"/><rect x="168" y="66" width="42" height="7" rx="2" fill="#7a4d30"/></g>
 <ellipse cx="120" cy="196" rx="86" ry="19" fill="${a}" opacity=".85"/><ellipse cx="120" cy="196" rx="70" ry="14" fill="none" stroke="#fff6" stroke-width="2" stroke-dasharray="6 5"/>
 <path d="M136 164v-34q0-12 12-12h64q12 0 12 12v34z" fill="${mix(a,'#20122a',.3)}"/><rect x="130" y="138" width="100" height="24" rx="9" fill="${mix(a,'#20122a',.12)}"/><path d="M142 162v7M218 162v7" stroke="#3a241a" stroke-width="5" stroke-linecap="round"/>
 ${TH.map((t,i)=>{const m=spot(d.r,i),on=d.i[i]>0;return`<g class="fd-t${on?'':' ok'}" data-dj="${i}" style="transform:translate(${on?m[0]:t[1]}px,${on?m[1]:t[2]}px) rotate(${on?m[2]:t[3]}deg)"><circle r="21" fill="#0000"/><g ${''}>${t[0]()}</g></g>`}).join('')}
 <path d="M20 166h50l-5 30H25z" fill="#c99a5b"/><path d="M22 175h46M23 184h43M34 167l3 28M46 167v28M58 167l-3 28" stroke="#8f6432" stroke-width="2"/></svg>`}
const bunny=`<svg viewBox="0 0 120 110" aria-hidden="true"><g fill="#8d8793"><ellipse cx="42" cy="26" rx="11" ry="25" transform="rotate(-12 42 26)"/><ellipse cx="76" cy="26" rx="11" ry="25" transform="rotate(12 76 26)"/></g><g fill="#b9b2bd">${[[60,70,38],[30,74,18],[92,74,18],[42,48,18],[78,48,18],[40,94,14],[82,94,14],[60,42,16]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#cfc9d3"><circle cx="50" cy="58" r="16"/><circle cx="72" cy="56" r="14"/><circle cx="60" cy="76" r="18"/></g><path d="M38 24l3 18M80 24l-3 18" stroke="#e5a7b4" stroke-width="7" stroke-linecap="round"/><path d="M40 53l14 6M80 53l-14 6" stroke="#2b1a24" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="65" r="5.500" fill="#2b1a24"/><circle cx="72" cy="65" r="5.500" fill="#2b1a24"/><circle cx="50" cy="63" r="1.800" fill="#fff"/><circle cx="74" cy="63" r="1.800" fill="#fff"/><path d="M52 80q8-7 16 0" fill="none" stroke="#2b1a24" stroke-width="4" stroke-linecap="round"/><path d="M20 58l-9-4M100 58l9-4M22 96l-8 5M98 96l8 5" stroke="#8d8793" stroke-width="3" stroke-linecap="round"/></svg>`;
const Figgy={IC,APPS,SKINS,skin,sprite,FORMS,Dust,scene,spot,home:TH.map(t=>[t[1],t[2],t[3]]),bunny,short,mix};
if(typeof module!=='undefined'&&module.exports)module.exports=Figgy;root.Figgy=Figgy;
})(typeof window!=='undefined'?window:globalThis);
