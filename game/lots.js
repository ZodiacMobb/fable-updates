/* LotPlan: the rules for a home built from nothing on an empty lot. No page and no 3D in here.
   A lot is one grid of squares. Whatever a closed loop of walls holds is indoors; the rest is your yard.
   Edges are named as in web/home3d.js (v3,1 / h2,4). wl[edge]: 1 wall, 2 doorway, 3 low wall, 4 glass wall, 6 window, 7 tall window, 8 fence, 9 hedge, 10 gate */
(function(root){'use strict';
const SOLID={1:1,2:1,4:1,6:1,7:1},PRICE={1:1,2:1.6,3:.5,4:1.7,6:1.5,7:1.8,8:.3,9:.35,10:.5};
const LOTS=[['Cozy lot',14,12,.3],['Family lot',18,14,.5],['Estate lot',22,17,.8]];
const edge=(k)=>{const[i,j]=k.slice(1).split(',').map(Number);return{v:k[0]==='v',i,j}};
/* 1 for every square that is indoors. The outdoors flows in from beyond the lot's edge, through anything that isn't a wall */
function inside(w,d,wl){const o=new Uint8Array(w*d).fill(1),todo=[],cut=k=>SOLID[wl[k]],go=(i,j,k)=>{if(i<0||j<0||i>=w||j>=d||!o[j*w+i]||cut(k))return;o[j*w+i]=0;todo.push([i,j])};
 for(let i=0;i<w;i++){go(i,0,'h'+i+',0');go(i,d-1,'h'+i+','+d)}for(let j=0;j<d;j++){go(0,j,'v0,'+j);go(w-1,j,'v'+w+','+j)}
 while(todo.length){const[i,j]=todo.pop();go(i-1,j,'v'+i+','+j);go(i+1,j,'v'+(i+1)+','+j);go(i,j-1,'h'+i+','+j);go(i,j+1,'h'+i+','+(j+1))}return o}
/* the two squares an edge stands between: [before, after] */
const cells=k=>{const e=edge(k);return e.v?[[e.i-1,e.j],[e.i,e.j]]:[[e.i,e.j-1],[e.i,e.j]]};
const has=(F,w,d,i,j)=>i>=0&&j>=0&&i<w&&j<d&&!!F[j*w+i];
/* walls with the outdoors on exactly one side */
function outer(w,d,wl,F){F=F||inside(w,d,wl);const o={};for(const k in wl)if(SOLID[wl[k]]){const[a,b]=cells(k),p=has(F,w,d,...a),q=has(F,w,d,...b);if(p!==q)o[k]=q?1:0}return o}
/* a new storey starts as the outline of the one below: same walls and windows, no doors to fall out of */
function above(w,d,wl){const o=outer(w,d,wl),r={};for(const k in o)r[k]=wl[k]===7||wl[k]===2?6:wl[k];return r}
/* what the building is worth, in units: walls by kind, floors and roof by the square */
function units(w,d,floors){let u=0;floors.forEach((wl,n)=>{for(const k in wl)u+=PRICE[wl[k]]||0;const F=inside(w,d,wl);let c=0;for(const q of F)c+=q;u+=c*(n?1.5:1.2);const up=floors[n+1]&&inside(w,d,floors[n+1]);for(let q=0;q<F.length;q++)if(F[q]&&!(up&&up[q]))u+=.8});return+u.toFixed(2)}
/* how far a point is from the outside, measured square-wise: exactly the height of a hipped roof over any squared-off shape.
   F: the roofed squares, B: squares that count as wall behind the roof (a taller part of the house). Negative past the eaves */
function hip(w,d,F,B){const N=(i,j)=>has(F,w,d,i,j)||B&&has(B,w,d,i,j),memo=new Map();return(x,z)=>{const key=x*1000+z;if(memo.has(key))return memo.get(key);let a=99,b=99;for(let j=-1;j<=d;j++)for(let i=-1;i<=w;i++){const D=Math.max(Math.max(i-x,x-i-1,0),Math.max(j-z,z-j-1,0));if(N(i,j)){if(D<b)b=D}else if(D<a)a=D}
  const o=Math.min(x,z,w-x,d-z);if(o+1<a)a=Math.max(a>90?o+1:Math.min(a,o+1),0);const r=b>0?-b:a;memo.set(key,r);return r}}
/* a pitched roof: the biggest rectangles that cover the shape, each with a ridge along its long side. Where two cross, they meet in a valley */
function gables(w,d,F){const left=Uint8Array.from(F),out=[];for(let g=0;g<40;g++){let best=null,bs=0;for(let j=0;j<d;j++)for(let i=0;i<w;i++){if(!F[j*w+i])continue;let mw=w;for(let q=j;q<d&&F[q*w+i];q++){let n=0;while(i+n<w&&n<mw&&F[q*w+i+n])n++;mw=n;let c=0;for(let y=j;y<=q;y++)for(let x=i;x<i+mw;x++)c+=left[y*w+x];if(!c)continue;const s=c*100+mw*(q-j+1);if(s>bs){bs=s;best=[i,j,i+mw,q+1]}}}
  if(!best)break;out.push(best);for(let y=best[1];y<best[3];y++)for(let x=best[0];x<best[2];x++)left[y*w+x]=0}return out}
/* ready-made rooms. Sizes in squares, door and windows as edges, furniture from the middle of the room: [kind,x,z,turn] */
const ROOMS=[
 {k:'empty',n:'Empty room',w:4,d:4,e:{'h1,4':2,'h2,0':6},f:[]},
 {k:'living',n:'Living room',w:5,d:5,e:{'h2,5':2,'h1,0':6,'h3,0':6,'v5,2':7},f:[['sofa',0,-1.9,0],['rug',0,-.3,0],['coffee',0,-.5,0],['tv',-1.3,2.1,2],['lamp',-1.9,-2,0],['plant',2,-2,0]]},
 {k:'kitchen',n:'Kitchen',w:5,d:4,e:{'h2,4':2,'h1,0':6,'v5,2':6},f:[['fridge',-1.9,-1.5,0],['stove',-.95,-1.5,0],['counter',.15,-1.5,0],['sink',1.45,-1.5,0],['dining',-1.3,.65,0]]},
 {k:'bedroom',n:'Bedroom',w:4,d:4,e:{'h3,4':2,'h1,0':6,'v0,1':6},f:[['bed',-.4,-.75,0],['dresser',-1.2,1.55,2],['lamp',1.6,-1.6,0]]},
 {k:'bath',n:'Bathroom',w:3,d:3,e:{'h1,3':2,'h1,0':6},f:[['bath',-.35,-.95,0],['toilet',1.1,-.95,0],['vanity',-.95,1.1,2]]},
 {k:'study',n:'Study',w:3,d:4,e:{'h2,4':2,'h1,0':7},f:[['desk',0,-1.5,0],['shelf',-.8,1.7,2],['plant',1.1,-1.6,0]]},
 {k:'game',n:'Game room',w:5,d:5,e:{'h2,5':2,'v0,1':6,'v5,3':6},f:[['pool',.4,.2,0],['arcade',-1.9,-1.9,0],['arcade',-.9,-1.9,0],['bean',-1.8,1.5,1],['player',1.8,-2.1,0]]}];
/* the room as edges, turned r quarter turns. {w,d,e,f} */
function room(R,r){let{w,d}=R,e={},f=R.f.map(q=>q.slice());for(let i=0;i<w;i++){e['h'+i+',0']=1;e['h'+i+','+d]=1}for(let j=0;j<d;j++){e['v0,'+j]=1;e['v'+w+','+j]=1}Object.assign(e,R.e);
 for(let n=0;n<((r%4)+4)%4;n++){/* a quarter turn: x' = z, z' = w - x */const o={};for(const k in e){const q=edge(k);o[q.v?'h'+q.j+','+(w-q.i):'v'+q.j+','+(w-q.i-1)]=e[k]}e=o;f=f.map(([k,x,z,t])=>[k,z,-x,(t+1)%4]);[w,d]=[d,w]}return{w,d,e,f}}
/* how a home built on a lot stands on the street. Everyone's front door there is in the same spot, so the house is slid until its own
   front door meets it, and drawn a little narrower when it would not fit between the neighbors.
   {s: scale, x: where the door is along the front, line: which row of edges it is in, col: rectangles in street units, L, R} or null */
function street(w,d,fl,room=8.2,deep=13){const F=inside(w,d,fl[0]||{});if(!F.some(v=>v))return null;let i0=w,i1=0,j0=d,j1=0;for(const wl of fl){const G=inside(w,d,wl);for(let j=0;j<d;j++)for(let i=0;i<w;i++)if(G[j*w+i]){i0=Math.min(i0,i);i1=Math.max(i1,i+1);j0=Math.min(j0,j);j1=Math.max(j1,j+1)}}
 let best=null;for(let l=1;l<=d;l++)for(let a=0;a<w;a++){const on=i=>has(F,w,d,i,l-1)&&!has(F,w,d,i,l);if(!on(a)||on(a-1))continue;let b=a;while(on(b))b++;
  for(let x=a+.5;x<b;x+=.5){const s=Math.min(1,room/Math.max(x-i0,i1-x),deep/Math.max(1,l-j0));if(s<.42||x-a<.95/s||b-x<.95/s||(j1-l)*s>2.4)continue;let own=null,od=1.3;/* a door in a corner has no room for the porch: the porch goes beside it and that door is the one it stands for */for(let i=a;i<b;i++)if(fl[0]['h'+i+','+l]===2&&Math.abs(i+.5-x)<od){od=Math.abs(i+.5-x);own='h'+i+','+l}let clear=1;for(let j=l;j<d;j++)for(let i=Math.floor(x-2.1/s);i<x+2.1/s;i++)if(has(F,w,d,i,j))clear=0;if(!clear)continue;
   const v=Math.min(s,.8)*4+(own?1-od*.3:0)-(j1-l)*s*.15-Math.abs(x-(i0+i1)/2)*.01;if(!best||v>best.v)best={v,s,x,line:l,a,b,own}}}
 if(!best)return null;const{s,x,line}=best,X=i=>(i-x)*s,Z=j=>(j-line)*s;return{s,x,line,own:best.own,a:best.a,b:best.b,L:X(i0),R:X(i1),front:Z(j1),back:Z(j0),F,col:gables(w,d,F).map(([a,b,c,e])=>[X(a),Z(b),X(c),Z(e)])}}
const api={street,SOLID,LOTS,ROOMS,PRICE,edge,inside,cells,has,outer,above,units,hip,gables,room};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.LotPlan=api})(typeof window!=='undefined'?window:globalThis);
