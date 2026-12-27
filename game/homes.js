/* HomePlan: a whole home as a small, shareable plan (rules only, no page and no 3D).
   Plans come from other people, so clean() rebuilds every value from scratch and drops what it doesn't know.
   plan = {v:1, n:name, by:maker, t:tier, ex:times extended, h:{paint,roof,door,base,chim}, rf:{k,w,c},
           L:[floor, ...] (1 to 3), y:yard or null}
   floor = {f:[[kind,x,z,turn,u,color,line], ...], w:{edge:1-5}, fc:{'i,j':n}, wc:{'edge|side':n}, a:wall, b:floor} */
(function(root){'use strict';
const HEX=/^#[0-9a-f]{6}$/i,EDGE=/^[vh]\d{1,2},\d{1,2}$/,CELL=/^\d{1,2},\d{1,2}$/,FACE=/^[vh]\d{1,2},\d{1,2}\|[01]$/;
const YARD=[11,9],EXMAX=5,FMAX=140,CODE='FABLE-HOME',MAXCODE=60000,MAXTEXT=160000;
const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,int=(v,a,b)=>Math.round(num(v,a,b,a));
const text=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f<>"`\u2028-\u202e]/g,' ').trim().slice(0,n):'';
const size=p=>p.lot?p.lot.slice():[Math.min(11,6+p.t*.5)+p.ex,Math.min(9,5+p.t*.5)+p.ex];
const map=(o,rx,max)=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of Object.keys(o).slice(0,700))if(rx.test(k)&&Number.isInteger(o[k])&&o[k]>=0&&o[k]<=max)r[k]=o[k];return r};
/* ok(kind) says whether a kind of furniture exists in this game */
function level(l,ok,own,lot){const LM=lot?12:9;if(!l||typeof l!=='object')l={};const f=[];for(const q of Array.isArray(l.f)?l.f.slice(0,FMAX):[]){if(!Array.isArray(q)||typeof q[0]!=='string'||q[0].length>40)continue;
  if(!own&&/^[mh]\./.test(q[0]))continue;if(q[0]==='stairwell'||!ok(q[0]))continue;
  f.push([q[0],q[1]==null?null:num(q[1],-LM,LM,0),q[2]==null?null:num(q[2],-LM,LM,0),int(q[3],0,3),q[4]==null?null:num(q[4],-LM,LM,0),typeof q[5]==='string'&&(HEX.test(q[5])||/^s\d{1,2}$/.test(q[5]))?q[5]:null,q[6]==null?null:num(q[6],-LM,LM,0)])}
 return{f,w:map(l.w,EDGE,lot?10:5),fc:map(l.fc,CELL,30),wc:map(l.wc,FACE,30),a:int(l.a,0,30),b:int(l.b,0,30)}}
function clean(d,ok,own){if(!d||typeof d!=='object'||d.v!==1&&d.v!==2||!Array.isArray(d.L)||!d.L.length)return null;const lot=d.v===2&&Array.isArray(d.lot)?[int(d.lot[0],8,22),int(d.lot[1],8,17)]:null;if(d.v===2&&!lot)return null;const h=d.h&&typeof d.h==='object'?d.h:{},r=d.rf&&typeof d.rf==='object'?d.rf:{};
 const p={v:lot?2:1,...(lot?{lot}:{}),n:text(d.n,24)||'A lovely home',by:text(d.by,18),t:int(d.t,0,12),ex:int(d.ex,0,EXMAX),h:{paint:int(h.paint,-1,30),roof:int(h.roof,0,4),door:int(h.door,0,3),base:int(h.base,0,2),chim:h.chim?1:0},rf:{},L:d.L.slice(0,3).map(l=>level(l,ok,own,lot)),y:d.y&&!lot?level(d.y,ok,own):null};
 if(Number.isInteger(r.k)&&r.k>=0&&r.k<3)p.rf.k=r.k;if(Number.isInteger(r.m)&&r.m>0&&r.m<4)p.rf.m=r.m;for(const k of['w','c'])if(HEX.test(r[k]))p.rf[k]=r[k];
 /* one staircase per floor, and none at the top. A floor nobody can reach is left out */
 for(let i=0;i<p.L.length;i++){let s=0;p.L[i].f=p.L[i].f.filter(q=>q[0]!=='stairs'||i<p.L.length-1&&q[1]!=null&&!s++);if(!s&&i<p.L.length-1){p.L.length=i+1;break}}
 if(p.y)p.y.f=p.y.f.filter(q=>q[0]!=='stairs');return p}
/* from a home in the save. own: keep handmade pieces and .package furniture too, for the player's own copies */
const lev=(l,skip)=>({f:(l.furn||[]).filter(i=>skip||!/^[mh]\./.test(i.k)).map(i=>[i.k,i.x??null,i.z??null,(i.r|0)%4,i.u??null,i.c||null,i.l??null]),w:{...l.wl},fc:{...l.fc},wc:{...l.wc},a:l.wall|0,b:l.floor|0});
function pack(p,by,own){const h=p.house||{},s=h.style||{};return{v:p.lot?2:1,...(p.lot?{lot:[p.lot.w,p.lot.d]}:{}),n:p.name||p.addr||'',by:by||'',t:p.tier|0,ex:p.ex|0,h:{paint:h.paint??-1,roof:s.roof|0,door:s.door|0,base:s.base|0,chim:s.chim?1:0},rf:{...p.rf},L:[lev(p,own),...(Array.isArray(p.up)?p.up:[]).map(u=>lev(u,own))],y:!p.lot&&p.yard&&Array.isArray(p.yard.furn)?lev(p.yard,own):null}}
/* back to the shape the game keeps. to: size of the home it goes in; the plan keeps its near corner, and what stood on the far walls stays on them */
function unpack(l,from,to,id){const n=v=>Math.floor(v+.01),dx=(from[0]-to[0])/2,dz=(from[1]-to[1])/2,r3=v=>+v.toFixed(3);
 const E=k=>{const[i,j]=k.slice(1).split(',').map(Number);return k[0]==='v'?'v'+(i>=n(from[0])?n(to[0]):i)+','+j:'h'+i+','+(j>=n(from[1])?n(to[1]):j)};
 const re=(o,f)=>{const q={};for(const k in o)q[f(k)]=o[k];return q};let c=0;
 return{furn:l.f.map(([k,x,z,r,u,col,ln])=>{const o={id:id+(c++).toString(36),k,r};if(col)o.c=col;if(u!=null)o.u=r3(u+(r%2?dz:dx));if(ln!=null)o.l=r3(ln+(r%2?dx:dz));if(x!=null){o.x=r3(x+dx);o.z=r3((z||0)+dz)}return o}),
  wl:re(l.w,E),fc:{...l.fc},wc:re(l.wc,f=>{const[k,q]=f.split('|');return E(k)+'|'+q}),wall:l.a,floor:l.b}}
const all=p=>[...p.L,...(p.y?[p.y]:[])].flatMap(l=>l.f).filter(q=>q[0]!=='stairs');
const count=p=>{const n={};for(const q of all(p))n[q[0]]=(n[q[0]]||0)+1;return n};
/* how often a home of tier t, extended ex times, must grow to hold the plan. -1: it never can */
function grow(p,t,ex){if(p.lot)return-1;const a=size(p);for(let e=ex;e<=EXMAX;e++){const b=size({t,ex:e});if(b[0]>=a[0]&&b[1]>=a[1])return e-ex}return-1}
/* --- codes: FABLE-HOME2.<squeezed>, or FABLE-HOME1.<plain> where squeezing isn't available --- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function encode(p){const u=new TextEncoder().encode(JSON.stringify(p));if(typeof CompressionStream==='function')try{const s=new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'));return CODE+'2.'+b64(new Uint8Array(await new Response(s).arrayBuffer()))}catch(e){}return CODE+'1.'+b64(u)}
async function decode(s){const m=String(s||'').slice(0,MAXCODE+2000).replace(/\s+/g,'').match(/FABLE-HOME([12])\.([\w-]+)/);if(!m||m[2].length>MAXCODE)return null;try{let u=un64(m[2]);
  if(m[1]==='2'){const rd=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),A=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>MAXTEXT){rd.cancel().catch(()=>{});return null}A.push(value)}u=new Uint8Array(n);let o=0;for(const a of A){u.set(a,o);o+=a.length}}
  return JSON.parse(new TextDecoder().decode(u))}catch(e){return null}}
const api={YARD,size,clean,pack,unpack,all,count,grow,encode,decode,text};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.HomePlan=api})(typeof window!=='undefined'?window:globalThis);
