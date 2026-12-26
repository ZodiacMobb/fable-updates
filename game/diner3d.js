/* Diner3D: the 2.5D restaurant scene for Fable Project.
   Draws venues, people and food with three.js (r128, global THREE) under a fixed elevated camera.
   It owns no game rules: game.js tells it who arrives, who leaves and who serves which table,
   and it reads the seat states every frame to pose seated customers.
   Placeholder models are built from simple shapes here. Any of them can be swapped for a GLB
   file listed in assets/models.js (see assets/README.md). */
(function(root){
'use strict';
let T;const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const angLerp=(a,b,t)=>{let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t};
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296}

/* ---------- shared geometry and materials (cached so many people stay cheap) ---------- */
const GC={};let MC={};const MC0=MC;
function geo(k,f){return GC[k]||(GC[k]=f())}
function mat(c,o={}){const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.72,metalness:0,envMapIntensity:.35},o)))}
function mesh(g,m,shadow){const x=new T.Mesh(g,m);if(shadow){x.castShadow=true;x.receiveShadow=true}return x}
function rbox(w,h,d,r){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);return geo(`rb${w},${h},${d},${r}`,()=>{const s=new T.Shape(),x=-w/2+r,y=-h/2+r,W=w-2*r,H=h-2*r;
 s.moveTo(x,y-r);s.lineTo(x+W,y-r);s.quadraticCurveTo(x+W+r,y-r,x+W+r,y);s.lineTo(x+W+r,y+H);s.quadraticCurveTo(x+W+r,y+H+r,x+W,y+H+r);s.lineTo(x,y+H+r);s.quadraticCurveTo(x-r,y+H+r,x-r,y+H);s.lineTo(x-r,y);s.quadraticCurveTo(x-r,y-r,x,y-r);
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.98,bevelSegments:3,curveSegments:5});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();return g})}
const sph=(r,ws=18,hs=14)=>geo(`s${r},${ws},${hs}`,()=>new T.SphereGeometry(r,ws,hs));
const cyl=(a,b,h,n=16)=>geo(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n));
const box=(w,h,d)=>geo(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d));
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
let BLOB;function blobTex(){return BLOB||(BLOB=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(30,15,35,.55)');r.addColorStop(.6,'rgba(30,15,35,.22)');r.addColorStop(1,'rgba(30,15,35,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}))}
function blob(rx,rz){const m=new T.Mesh(geo('blob',()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(rx*2,rz*2,1);m.position.y=.012;m.renderOrder=1;return m}

/* ---------- people ---------- */
/* look uses the same fields as the 2D game: skin, hair, hs (style), shirt, ss (outfit), acc, g, bt, fh, ey.
   pal gives the colour tables from game.js so both views match. */
const HAIRFAM={0:'short',9:'short',15:'slick',1:'long',11:'long',2:'bun',14:'bun',3:'curly',4:'afro',5:'pig',6:'mohawk',7:'bob',8:'buzz',10:'buzz',12:'braids',13:'braids'};
function shade(hex,k){const c=new T.Color(hex);const h={};c.getHSL(h);c.setHSL(h.h,h.s,clamp(h.l+k,0,1));return'#'+c.getHexString()}
function stripeTex(col){return MC['st'+col]||(MC['st'+col]=canvasTex(32,32,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.75)';for(let y=0;y<h;y+=8)g.fillRect(0,y,w,3)},[1,3]))}
function floralTex(col){return MC['fl'+col]||(MC['fl'+col]=canvasTex(64,64,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);for(const[x,y]of[[10,12],[40,8],[26,30],[54,36],[12,50],[40,56]]){g.fillStyle='#fff';for(let a=0;a<5;a++){g.beginPath();g.arc(x+Math.cos(a*1.26)*3.2,y+Math.sin(a*1.26)*3.2,2.4,0,TAU);g.fill()}g.fillStyle='#ffd34a';g.beginPath();g.arc(x,y,1.8,0,TAU);g.fill()}},[2,2]))}

/* the same hair in 3D. Strands are real tubes with plaits or coils pressed into them, joined into one mesh per hairstyle */
const HX3=['#ffc53d','#fffaf0','#e23d4b','#ff7ab8','#8a5ad8','#3d9bff','#2f9e95','#f08a3c','#c98a4a','#2b2b38'];
function joinGeo(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const p=new Float32Array(n*3),q=new Float32Array(n*3),ix=new Uint32Array(m);let a=0,b=0;for(const g of L){p.set(g.attributes.position.array,a*3);q.set(g.attributes.normal.array,a*3);const I=g.index.array;for(let i=0;i<I.length;i++)ix[b+i]=I[i]+a;a+=g.attributes.position.count;b+=I.length}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setIndex(new T.BufferAttribute(ix,1));return g}
function strandGeo(P,r,k,sd=0){const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),len=c.getLength(),N=Math.min(64,Math.max(8,Math.round(len/(r*(k==='s'?1.6:.62))))),R=7,g=new T.TubeGeometry(c,N,r,R,false),a=g.attributes.position,o=c.getSpacedPoints(N);
 for(let i=0;i<=N;i++){const t=i/N,ph=len*t/(r*2.5)*6.283;for(let j=0;j<=R;j++){const q=i*(R+1)+j,an=j/R*6.283;let s=t>.94?1-(t-.94)*9:1;if(k==='b')s*=.86+.24*Math.abs(Math.sin(ph/2+(an<3.14?0:1.57)));else if(k==='t')s*=.88+.22*Math.sin(ph*.7+an*2);else if(k==='l')s*=.95+.1*Math.sin(ph*.9+sd*3)+.05*Math.sin(an*3+i);else if(k==='c')s*=.8+.34*Math.sin(ph*.45+an);a.setXYZ(q,o[i].x+(a.getX(q)-o[i].x)*s,o[i].y+(a.getY(q)-o[i].y)*s,o[i].z+(a.getZ(q)-o[i].z)*s)}}g.computeVertexNormals();return g}
function puffGeo(){return geo('puffy',()=>{/* hundreds of little coils: each point is pushed out by the nearest one */const g=new T.SphereGeometry(1,84,60),a=g.attributes.position,C=[],n=230;for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),f=q=>{const v=Math.sin(i*q)*43758.5;return v-Math.floor(v)-.5},t=i*2.39996+f(12.9)*.35/Math.max(.2,r);let c=[Math.cos(t)*r+f(7.3)*.1,y+f(3.7)*.1,Math.sin(t)*r+f(5.1)*.1];const l=Math.hypot(...c);C.push(c.map(v=>v/l))}for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);let m=-1;for(const c of C){const d=c[0]*x+c[1]*y+c[2]*z;if(d>m)m=d}const e=Math.acos(Math.min(1,m)),s=1.02+.085*Math.sqrt(Math.max(0,1-(e/.15)**2))-.03*(e>.15?1:0);a.setXYZ(i,x*s,y*s,z*s)}g.computeVertexNormals();return g})}
function hair3kit(H,hw,hl,hc,sk,L){const hx=HX3[L.hx|0]||(typeof L.hx==='string'?L.hx:HX3[0]),hd=L.hd|0,hm=mat(hc,{roughness:.82}),fm=mat(hc,{roughness:1}),xm=mat(hx,{roughness:hd===1?.28:.5,metalness:hd===1?.7:0}),A=.115*hw,B=.115*hl,C=.118,add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);H.add(m);return m};
 const on=(x,a,o=1.03)=>{const f=Math.sqrt(Math.max(.02,1-(x/A)**2));return[x*o,Math.cos(a)*B*f*o,Math.sin(a)*C*f*o]};
 const K={hw,hl,hx,hc,fm,L,A,B,C,add,on,
  cap(th=.5,sc=1.05,rx=-.3,m=hm,sy=1){const c=mesh(geo('hcap'+th,()=>new T.SphereGeometry(.118,28,16,0,TAU,0,Math.PI*th)),m);c.scale.set(hw*sc,hl*sc*sy,1.05*sc);c.rotation.x=rx;H.add(c);return c},
  low(o=.7){return K.cap(.47,1.018,-.33,mat(hc,{roughness:1,transparent:true,opacity:o}))},
  puff(x,y,z,a,b=a,c=a){const m=mesh(puffGeo(),fm);m.scale.set(a,b,c);return add(m,x,y,z)},
  strands(P,r,k,o={}){if(!P.length)return;add(mesh(joinGeo(P.map((p,i)=>strandGeo(p,r,k,i))),o.m||hm));if(hd&&!o.plain){const G=[],end=[];P.forEach((p,i)=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));const put=(t,gg)=>{const v=c.getPointAt(t),d=c.getTangentAt(t),g=gg.clone();g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d)));g.translate(v.x,v.y,v.z);G.push(g)};if(hd===1&&i%2===0)for(const t of[.5,.78])put(t,new T.CylinderGeometry(r*1.28,r*1.28,.012,10));if(hd===2)for(const t of[.9,.95,1])put(t,new T.SphereGeometry(r*1.25,8,6));if(hd===3&&i%2===0){const g=new T.SphereGeometry(r*1.3,8,6);g.scale(.8,1.3,.8);put(.7,g)}if(hd===4){const n=[];for(let q=0;q<5;q++){const v=c.getPointAt(.6+q*.1);n.push([v.x,v.y,v.z])}end.push(strandGeo(n,r*1.1,k,i))}});if(end.length)add(mesh(joinGeo(end),mat(hx,{roughness:.8})));if(G.length)add(mesh(joinGeo(G),hd===3?mat('#fff4dc',{roughness:.4}):xm))}},
  /* cornrows: raised plaits running from the hairline to the nape, with real scalp between them */
  rows(n=7,r=.0125,zig=0,o={}){const P=[];for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*A*.88,p=[];for(let j=0;j<=9;j++){const a=1.02-Math.abs(x/A)*.28-j/9*(o.to||3);const q=on(x*(1-(o.pin||0)*j/9)+(zig?Math.sin(j*2.2)*.006:0),a,1.04);p.push(q)}P.push(p)}K.strands(P,r,'b',{plain:1})},
  /* hair hanging all the way round. The front ones fall over the chest, the rest down the back */
  hang(n,len,r,k,o={}){const P=[],sp=o.spread||1.98;for(let i=0;i<n;i++){const a=(i/(n-1)*2-1)*sp,s=Math.sin(a),c=-Math.cos(a),f=c>.12,l=len*(1-(i%2)*.06),z=f?.105:-.118,w=o.w||1;const p=[[s*A*.62,B*.8,c*C*.6],[s*A*1.12,.03,c*C*1.1],[s*A*1.26*w,-.08,c*C*1.1+(f?.02:-.01)]];if(l>.16){const wx=Math.sign(s||1)*Math.max(f?.085:0,Math.abs(s)*.135*w);p.push([wx,-.19,z+(f?.045:-.055)]);p.push([wx*1.02,-l,z+(f?.05:-.05)])}else p.push([s*A*1.3*w,-l,c*C*1.12]);P.push(p)}K.strands(P,r,k,o)},
  mop(n,len,r,k,o={}){const P=[];for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.4)/n),s=Math.sin(a)*q,c=Math.cos(a)*q;if(c>.55&&!o.fr)continue;P.push([[s*A*.3,B*1.04,c*C*.3-.01],[s*A*.9,B*(1.05-q*.4)+.015,c*C*.85-.01],[s*A*1.22,B*(.75-q*.9),c*C*1.14],[s*A*1.25,B*.5-len*q-.01,c*C*1.12]])}K.strands(P,r,k,o)},
  up(n,h,r,k){const P=[];for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.4)/n)*.8,s=Math.sin(a)*q,c=Math.cos(a)*q;const b=on(s*A,c*1.1,.98);P.push([b,[b[0]*1.25,b[1]+h*.55,b[2]*1.2],[b[0]*1.6,b[1]+h,b[2]*1.5]])}K.strands(P,r,k,{plain:hd===2})},
  tie(x,y,z,r){const t=mesh(geo('hx-tie',()=>new T.TorusGeometry(1,.28,8,20)),mat(hx));t.scale.setScalar(r);t.rotation.x=Math.PI/2;add(t,x,y,z)}};return K}
const HAIR3={
 4:k=>{k.cap();k.puff(0,.145,-.05,.075,.066)},16:k=>{const m=k.puff(0,.036,-.034,.127*k.hw,.112,.118);m.rotation.x=-.18;k.cap(.46,1.06,-.25)},17:k=>{k.puff(0,.062,-.082,.2,.182,.16);k.cap(.48,1.06,-.22)},18:k=>{k.puff(.03,.062,-.075,.178,.158,.15);k.puff(-.125,.0,-.06,.07,.09,.08);k.cap(.48,1.05,-.22)},
 19:k=>{k.cap();for(const s of[-1,1])k.puff(s*.1,.125,-.03,.066)},20:k=>{k.cap();k.puff(0,.18,-.055,.115,.095,.105);k.tie(0,.112,-.045,.042)},21:k=>{k.cap();k.puff(0,.155,-.01,.09,.07,.085);k.puff(-.05,.115,.06,.045);k.puff(.05,.115,.06,.045);k.puff(0,.11,.075,.045)},
 46:k=>{k.cap(.5,1.1);k.puff(0,-.045,-.075,.165,.15,.1);for(const s of[-1,1]){k.puff(s*.12,-.03,.0,.055,.11,.065);k.puff(s*.07,.09,.03,.06,.05,.07)}k.puff(0,.1,-.02,.09,.05,.09)},47:k=>{k.cap(.5,1.1);k.puff(0,-.03,-.07,.17,.16,.1);for(const s of[-1,1]){k.puff(s*.125,-.02,.0,.058,.115,.07);k.puff(s*.045,.078,.088,.036,.03,.03)}k.puff(0,.082,.096,.034,.028,.028);k.puff(0,.1,0,.12,.055,.1)},
 31:k=>{k.low();for(const[y,z,r]of[[.1,.075,.042],[.135,.03,.056],[.13,-.035,.06],[.09,-.095,.05],[.02,-.125,.042]])k.puff(0,y,z,r*.85,r,r)},
 22:k=>{k.low(.35);k.rows(8);k.hang(7,.2,.012,'b',{spread:.9,w:.6})},23:k=>{k.low(.35);k.rows(5,.021);k.hang(8,.36,.021,'b',{spread:1.9})},24:k=>{k.low(.35);k.rows(6,.017,1);k.hang(9,.3,.016,'b',{spread:1.9})},
 25:k=>{k.low(.35);k.rows(7,.0115);k.hang(15,.4,.0125,'b',{spread:2.1});k.strands([[[-.06,.09,.09],[-.1,.03,.09],[-.104,-.06,.085],[-.1,-.14,.09]],[[.06,.09,.09],[.1,.03,.09],[.104,-.06,.085],[.1,-.14,.09]]],.011,'b')},
 12:k=>{k.cap(.5,1.05,-.25);k.hang(19,.42,.0165,'b')},26:k=>{k.cap(.5,1.05,-.25);k.hang(22,.64,.0145,'b')},27:k=>{k.cap(.5,1.06,-.25);k.hang(21,.13,.0165,'b')},28:k=>{k.cap(.5,1.05,-.25);k.hang(18,.42,.015,'b');k.hang(9,.46,.02,'c',{plain:1})},
 29:k=>{k.cap(.5,1.05,-.25);k.hang(16,.4,.0155,'b');k.puff(0,.15,-.03,.05,.044);k.strands([0,1,2].map(j=>[...Array(9)].map((_,i)=>[Math.cos(i/8*6.4)*(.055-j*.009),.12+j*.026,-.03+Math.sin(i/8*6.4)*(.055-j*.009)])),.016,'b',{plain:1})},
 30:k=>{k.low(.4);k.rows(7,.0125,0,{to:1.5,pin:.6});k.tie(0,.12,-.075,.034);const P=[];for(let i=0;i<9;i++){const x=(i-4)*.012;P.push([[x*.5,.12,-.07],[x,.175,-.12],[x*1.6,.08,-.2],[x*2,-.12,-.19],[x*2.1,-.36+(i%2)*.03,-.17]])}k.strands(P,.0145,'b')},
 32:k=>{k.low(.4);k.strands([-1,1].map(s=>[[s*.03,.09,.092],[s*.055,.115,.02],[s*.07,.06,-.09],[s*.085,-.06,-.12],[s*.11,-.18,-.13],[s*.115,-.38,-.14]]),.03,'b')},
 33:k=>{k.cap(.48,1.04);k.strands([[...Array(17)].map((_,i)=>{const a=i/16*6.283;return[Math.sin(a)*k.A*1.03,.062+Math.cos(a)*.022,Math.cos(a)*k.C*.98]})],.026,'b')},
 34:k=>{k.low();for(const[x,a]of[[-.075,.5],[-.027,.75],[.027,.75],[.075,.5],[-.055,-.15],[0,.05],[.055,-.15],[-.075,-.9],[0,-.75],[.075,-.9]]){const p=k.on(x,a,1.1),P=[];for(let i=0;i<=14;i++){const r=.022*(1-i/17),t=i*1.15;P.push([p[0]+Math.cos(t)*r,p[1]-.006+i*.0021,p[2]+Math.sin(t)*r])}k.strands([P],.0095,'s',{plain:1})}},
 35:k=>{k.cap(.5,1.05,-.25);k.hang(17,.4,.018,'t')},36:k=>{k.cap(.5,1.05,-.25);k.hang(16,.46,.02,'c')},37:k=>{k.cap(.5,1.07,-.2);k.mop(34,.13,.017,'t')},
 38:k=>{k.cap(.5,1.05,-.2);k.mop(34,.1,.0155,'l')},13:k=>{k.cap(.5,1.05,-.25);k.hang(16,.38,.0195,'l')},39:k=>{k.cap(.5,1.05,-.25);k.hang(17,.66,.019,'l')},40:k=>{k.low(.5);k.rows(7,.015,0,{to:1.7,pin:.5});k.strands([0,1,2,3].map(j=>[...Array(10)].map((_,i)=>[Math.cos(i/9*6.8+j)*(.066-j*.011),.115+j*.025,-.035+Math.sin(i/9*6.8+j)*(.066-j*.011)])),.021,'l',{plain:1});k.hang(6,.2,.017,'l',{spread:.8,w:.6})},
 41:k=>{k.low(.9);const G=[.03,.05,.069,.085].map((r,i)=>{const g=new T.TorusGeometry(r,.0024,5,34);g.rotateX(Math.PI/2-.3);g.translate(0,[.112,.103,.088,.068][i],[-.03,-.028,-.024,-.018][i]);return g});k.add(mesh(joinGeo(G),mat(shade(k.L.hair==null?'#1a1a1a':'#1a1a1a',.1),{roughness:.6})))},
 42:k=>{k.low(.75);const g=geo('flat',()=>{const g=new T.CylinderGeometry(.112,.098,.13,28,6);const a=g.attributes.position;for(let i=0;i<a.count;i++){const s=1+.025*Math.sin(a.getX(i)*90)*Math.sin(a.getY(i)*80+a.getZ(i)*90);a.setXYZ(i,a.getX(i)*s,a.getY(i),a.getZ(i)*s)}g.computeVertexNormals();return g});const m=mesh(g,k.fm);m.scale.x=k.hw;k.add(m,0,.115,-.012)},
 43:k=>{k.low(.75);for(let i=0;i<16;i++){const a=i*2.4,q=Math.sqrt((i+.4)/16)*.8;const p=k.on(Math.sin(a)*q*k.A,Math.cos(a)*q*1.05,1.06);k.puff(p[0],p[1]+.006,p[2],.03)}},44:k=>{k.low(.75);k.up(26,.055,.0135,'t')},45:k=>{k.low(.75);k.mop(24,.03,.0165,'l',{fr:1})},
 48:k=>{k.low(.9);k.strands([-1,1].flatMap(s=>[0,1].map(j=>[k.on(s*.099,.75-j*.3,1.03),k.on(s*.106,.3-j*.3,1.03),k.on(s*.106,-.2-j*.3,1.03)])),.0026,'s',{plain:1})},
 49:k=>{k.cap(.5,1.05,-.25);k.strands([...Array(7)].map((_,i)=>[...Array(12)].map((_,j)=>k.on((j/11*2-1)*k.A*.86,1.0-i*.33+Math.sin(j*1.5)*.09,1.06))),.0085,'s',{plain:1})},
 50:k=>{const m=mat(k.hx,{roughness:.85});k.cap(.52,1.16,-.32,m,1.12);k.add(mesh(joinGeo([0,1,2,3].map(i=>strandGeo([...Array(11)].map((_,j)=>k.on((j/10*2-1)*k.A*.95,.95-i*.36+(j/10-.5)*(i%2?.4:-.4),1.2)),.0085,'s'))),m));for(const s of[-1,1]){const b=mesh(sph(.036,14,10),m);b.scale.set(.75,1.15,.6);b.rotation.z=-s*.5;k.add(b,s*.026,.165,.055)}k.add(mesh(sph(.024,12,10),m),0,.135,.075)},
 51:k=>{const m=mat(k.hx,{roughness:.32});const b=mesh(geo('bonnet',()=>{const g=new T.SphereGeometry(1,48,24,0,TAU,0,Math.PI*.62),a=g.attributes.position;for(let i=0;i<a.count;i++){const t=Math.atan2(a.getZ(i),a.getX(i)),d=1+.03*Math.sin(t*16)*(1-Math.max(0,a.getY(i)));a.setXYZ(i,a.getX(i)*d,a.getY(i),a.getZ(i)*d)}g.computeVertexNormals();return g}),m);b.scale.set(.165,.155,.165);b.rotation.x=-.42;k.add(b,0,.045,-.045);const t=mesh(geo('bband',()=>new T.TorusGeometry(.121,.012,8,32)),m);t.rotation.x=Math.PI/2-.52;t.scale.set(k.hw,1.06,1);k.add(t,0,.028,-.004)},
 53:k=>{const m=mat(k.hx,{roughness:.35});k.cap(.52,1.045,-.32,m);k.add(mesh(joinGeo([strandGeo([...Array(11)].map((_,j)=>k.on(0,1.02-j*.27,1.05)),.004,'s'),strandGeo([...Array(13)].map((_,j)=>k.on((j/12*2-1)*k.A*.97,.98-Math.abs(j/12*2-1)*.35,1.05)),.007,'s'),strandGeo([[-.012,.0,-.125],[-.03,-.09,-.15],[-.045,-.25,-.15]],.012,'s'),strandGeo([[.012,.0,-.125],[.03,-.09,-.15],[.04,-.22,-.15]],.012,'s')]),m))},
 52:()=>{},
 54:k=>{k.cap(.52,1.06,-.2,mat(k.hc,{roughness:.34,envMapIntensity:.6}));k.hang(34,.42,.0185,'s',{plain:1,spread:2.02,m:mat(k.hc,{roughness:.34,envMapIntensity:.6})})}};
function makePerson(look,pal,o={}){if(look&&(look.hs>54||look.fh>5))look={...look,hs:{55:0,56:15,57:9,58:43,59:22,60:24,61:43,62:9,63:1,64:8,65:6,66:13,67:43,68:14}[look.hs]??look.hs,fh:{6:4,7:3,8:2}[look.fh]??look.fh};
 const L=look||{},H=new T.Group();const cl=(a,v,d)=>typeof v==='string'&&v[0]==='#'?v:a[v|0]||d,sk=cl(pal.skin,L.skin,'#e8b48a'),hc=cl(pal.hair,L.hair,'#3a2418'),sc=cl(pal.shirt,L.shirt,'#3d7bd9'),ss=L.ss|0,bt=L.bt==null?1:L.bt|0;
 const h1=hashStr(JSON.stringify(L)+(o.seed||''));
 const W=[.9,1,1.15,1.04][bt]||1,HIP=[.92,1,1.1,1.16][bt]||1;
 const pants=ss===2?'#3f63b8':ss===4||ss===7?'#2b2b38':ss===9?'#3a3a4a':['#45507a','#5b4a3a','#2f3b52','#6a5f55','#384a3c'][Math.floor(h1*5)];
 const shoeC=['#3a2430','#e05a8a','#f4f4f4','#3d9bff','#2b2b38','#8a5a34'][Math.floor(h1*6*7)%6];
 const shirtM=ss===1?new T.MeshStandardMaterial({map:stripeTex(sc),roughness:.75}):ss===10?new T.MeshStandardMaterial({map:floralTex(sc),roughness:.75}):mat(sc);
 const skinM=mat(sk,{roughness:.6}),hairM=mat(hc,{roughness:.55}),pantM=mat(pants),shoeM=mat(shoeC,{roughness:.5});
 const body=new T.Group();H.add(body);
 // torso
 const torsoG=geo('torso',()=>{const p=[[.001,0],[.15,.0],[.158,.08],[.145,.16],[.152,.27],[.17,.38],[.165,.46],[.12,.52],[.06,.545],[.001,.55]].map(([r,y])=>new T.Vector2(r,y));const g=new T.LatheGeometry(p,24);return g});
 const torso=mesh(torsoG,shirtM);torso.scale.set(W,1,W*.72);torso.position.y=.88;body.add(torso);
 const hipM=mesh(sph(.16,18,10),pantM);hipM.scale.set(HIP,.55,HIP*.75);hipM.position.y=.9;body.add(hipM);
 if(ss===2){const bib=mesh(rbox(.2,.2,.04,.015),mat('#3f63b8'));bib.position.set(0,1.1,.11*W);body.add(bib)}
 if(ss===4||ss===7||ss===9){const jc=ss===7?shade(sc,-.25):ss===9?sc:'#2b2b38';for(const s of[-1,1]){const p=mesh(rbox(.13,.46,.05,.02),mat(jc));p.position.set(s*.085*W,1.13,.105*W);p.rotation.y=-s*.25;body.add(p)}if(ss===7){const tie=mesh(rbox(.035,.2,.02,.008),mat('#e23d4b'));tie.position.set(0,1.22,.125*W);body.add(tie)}}
 if(ss===5||o.apron){const ap=mesh(rbox(.26,.42,.02,.01),mat(o.apron||'#ffffff'));ap.position.set(0,.98,.13*W);body.add(ap)}
 if(ss===8){const v=mesh(rbox(.28,.3,.03,.02),mat(shade(sc,-.2)));v.position.set(0,1.18,.11*W);body.add(v)}
 if(ss===6){const hood=mesh(geo('hood',()=>new T.TorusGeometry(.085,.035,8,16)),shirtM);hood.position.set(0,1.42,-.06);hood.rotation.x=Math.PI/2.4;body.add(hood)}
 if(o.badge){const b=mesh(geo('star',()=>{const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.012:.03,a=i/10*TAU-Math.PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false})}),mat('#ffc53d',{metalness:.5,roughness:.3}));b.position.set(.07*W,1.27,.135*W);body.add(b)}
 if(o.scarf){const sc2=mesh(geo('scarf',()=>new T.TorusGeometry(.07,.028,8,18)),mat(o.scarf));sc2.rotation.x=Math.PI/2;sc2.position.y=1.43;body.add(sc2)}
 // skirt for dresses
 const dress=ss===3||ss===10;
 if(dress){const sk2=mesh(geo('skirt',()=>new T.CylinderGeometry(.15,.27,.42,22,1,true)),shirtM);sk2.material.side=T.DoubleSide;sk2.position.y=.72;sk2.scale.z=.85;body.add(sk2)}
 // neck + head
 const neck=mesh(cyl(.045,.05,.1,12),skinM);neck.position.y=1.45;body.add(neck);
 const head=new T.Group();head.position.y=1.56;body.add(head);
 const hw=.96+h1*.1,hl=1.04+((h1*13)%1)*.1;const skull=mesh(sph(.115,24,18),skinM);skull.scale.set(hw,hl,1.02);head.add(skull);
 const jaw=mesh(sph(.1,18,12),skinM);jaw.scale.set(hw*.92,.7,.95);jaw.position.set(0,-.05,.012);head.add(jaw);
 for(const s of[-1,1]){const ear=mesh(sph(.028,10,8),skinM);ear.scale.set(.6,1,.8);ear.position.set(s*.112*hw,-.005,0);head.add(ear)}
 const nose=mesh(sph(.02,10,8),mat(shade(sk,-.04),{roughness:.6}));nose.scale.set([1,1.25,1.6,.9][L.ns|0]||1,1,[1.2,1.2,1.1,1.45][L.ns|0]||1.2);nose.position.set(0,-.02,.115);head.add(nose);
 const eyes=new T.Group();head.add(eyes);const eyeC=cl(pal.eyes,L.ey==null?((L.skin|0)+(L.hair|0))%pal.eyes.length:typeof L.ey==='string'?L.ey:L.ey%pal.eyes.length,'#4a2e1a');
 for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.042,.012,.1);const w=mesh(sph(.021,12,10),mat('#ffffff',{roughness:.3}));w.scale.set(1,1.1,.55);e.add(w);const pu=mesh(sph(.0135,10,8),mat(eyeC,{roughness:.25}));pu.position.z=.009;pu.scale.z=.5;e.add(pu);const gl=mesh(sph(.0045,6,6),mat('#ffffff',{emissive:'#ffffff'}));gl.position.set(.005,.006,.016);e.add(gl);eyes.add(e)}
 const browM=mat(shade(hc,-.1));const brows=[-1,1].map(s=>{const b=mesh(rbox(.038,.009,.01,.004),browM);b.position.set(s*.044,.045,.106);b.rotation.z=-s*.08;head.add(b);return b});
 const mouth=new T.Group();mouth.position.set(0,-.052,.104);head.add(mouth);if(L.lp|0){const lm=mat(shade(sk,-.05),{roughness:.45});for(const[y,h]of[[.004,.006],[-.026,.009]]){const q=mesh(sph(.021,12,8),lm);q.scale.set(1.15,h/.021,.42);q.position.set(0,y,0);mouth.add(q)}}
 const smile=mesh(geo('smile',()=>new T.TorusGeometry(.022,.0055,6,14,Math.PI)),mat('#8a2a3a'));smile.rotation.z=Math.PI;mouth.add(smile);
 const flat=mesh(rbox(.03,.007,.006,.003),mat('#8a2a3a'));flat.visible=false;mouth.add(flat);
 const frown=mesh(geo('smile',()=>new T.TorusGeometry(.022,.0055,6,14,Math.PI)),mat('#8a2a3a'));frown.position.y=-.018;frown.visible=false;mouth.add(frown);
 const open=mesh(sph(.016,10,8),mat('#5a1a2a'));open.scale.set(1,.8,.4);open.visible=false;mouth.add(open);
 for(const s of[-1,1]){const ck=mesh(sph(.02,8,6),mat('#ff8a9a',{transparent:true,opacity:.35}));ck.scale.set(1,.6,.3);ck.position.set(s*.07,-.03,.09);head.add(ck)}
 // hair
 const fam=HAIRFAM[L.hs|0]||'short';const hair=new T.Group();head.add(hair);
 const cap=(th,sc=1.08,rx=-.15)=>{const c=mesh(geo('cap'+th,()=>new T.SphereGeometry(.118,24,14,0,TAU,0,Math.PI*th)),hairM);c.scale.set(hw*sc,hl*sc,1.06*sc);c.rotation.x=rx;hair.add(c);return c};
 if(HAIR3[L.hs|0])HAIR3[L.hs|0](hair3kit(hair,hw,hl,hc,sk,L));
 else if(fam==='buzz'){cap(.42,1.02,-.25)}
 else if(fam==='mohawk'){const m=mesh(rbox(.035,.09,.22,.015),hairM);m.position.set(0,.12,-.01);hair.add(m);cap(.3,1.01,-.3)}
 else if(fam==='afro'){const a=mesh(sph(.17,18,14),hairM);a.position.set(0,.06,-.02);a.scale.set(hw,1,1);hair.add(a)}
 else if(fam==='curly'){cap(.5,1.1);for(let i=0;i<9;i++){const a=i/9*TAU;const c=mesh(sph(.05,10,8),hairM);c.position.set(Math.cos(a)*.1*hw,.06+Math.sin(i*2.1)*.02,Math.sin(a)*.08-.02);hair.add(c)}}
 else{cap(fam==='slick'?.45:.52,1.08,fam==='slick'?-.35:-.15);
  if(fam==='long'||fam==='bob'||fam==='braids'||fam==='pig'){const len=fam==='long'?.3:fam==='bob'?.14:.06;if(len>.1){const b=mesh(rbox(.24*hw,len,.08,.035),hairM);b.position.set(0,-.02-len/2+.06,-.07);hair.add(b);for(const s of[-1,1]){const sd=mesh(rbox(.05,len*.8,.08,.02),hairM);sd.position.set(s*.105*hw,-.01-len*.4+.05,-.01);hair.add(sd)}}}
  if(fam==='bun'){const b=mesh(sph(.06,12,10),hairM);b.position.set(0,.1,-.09);hair.add(b)}
  if(fam==='pig'){for(const s of[-1,1]){const p=mesh(sph(.045,10,8),hairM);p.scale.set(.8,1.5,.8);p.position.set(s*.14,-.04,-.03);hair.add(p)}}
  if(fam==='braids'){for(let i=0;i<7;i++){const a=(i/6-.5)*2.4;const b=mesh(cyl(.016,.014,.26,6),hairM);b.position.set(Math.sin(a)*.11*hw,-.1,-Math.cos(a)*.07-.02);hair.add(b)}}
  if(fam==='short'){const f=mesh(rbox(.16,.035,.05,.015),hairM);f.position.set(.02,.085,.085);f.rotation.z=.15;hair.add(f)}}
 // facial hair
 const fh=L.fh|0;if(fh){const fm=fh===1?mat(hc,{transparent:true,opacity:.35}):hairM;if(fh===2||fh===5){const m=mesh(rbox(.06,.013,.02,.006),hairM);m.position.set(0,-.038,.108);head.add(m)}if(fh===1||fh===3||fh===4){const b=mesh(sph(.104,16,10,),fm);b.scale.set(hw*.95,fh===4?.85:.62,1);b.position.set(0,-.06,.012);head.add(b)}if(fh===5){const g=mesh(sph(.03,8,6),hairM);g.position.set(0,-.1,.09);head.add(g)}}
 // accessories
 const acc=L.acc|0,add=(m,x,y,z)=>{m.position.set(x,y,z);head.add(m);return m};
 if(acc===1||acc===2||acc===15){const fc=acc===2?'#1b1b22':acc===15?'#c9a14a':'#2b1630';for(const s of[-1,1]){const r=mesh(geo('glass',()=>new T.TorusGeometry(.024,.004,6,16)),mat(fc,{metalness:acc===15?.6:0}));add(r,s*.044,.012,.118);if(acc===2){const l=mesh(geo('lens',()=>new T.CircleGeometry(.023,16)),mat('#1b1b22',{roughness:.2}));add(l,s*.044,.012,.119)}}}
 if(acc===4||acc===9||acc===19){const c=acc===9?'#ffc53d':acc===19?'#e8d39a':shade(sc,-.15);const d=mesh(geo('capdome',()=>new T.SphereGeometry(.125,20,10,0,TAU,0,Math.PI/2)),mat(c));d.scale.set(hw,.8,1.05);add(d,0,.04,0);const br=mesh(acc===19?cyl(.17,.17,.012,20):rbox(.13,.012,.1,.005),mat(c));add(br,0,.045,acc===19?0:.1)}
 if(acc===11){const d=mesh(geo('capdome2',()=>new T.SphereGeometry(.125,20,10,0,TAU,0,Math.PI/2)),mat('#3d9bff'));d.scale.set(hw,1.05,1.05);add(d,0,.03,0);add(mesh(sph(.03,8,6),mat('#ffffff')),0,.17,0)}
 if(acc===5){const b=mesh(cyl(.13,.13,.035,20),mat('#c0392b'));b.rotation.z=.2;add(b,.02,.1,0)}
 if(acc===7){add(mesh(cyl(.1,.09,.14,18),mat('#ffffff')),0,.15,0);add(mesh(sph(.11,14,10),mat('#ffffff')),0,.24,0)}
 if(acc===8){const c=mesh(cyl(.085,.08,.06,8,1),mat('#ffc53d',{metalness:.6,roughness:.3}));add(c,0,.14,0)}
 if(acc===12){add(mesh(cyl(.075,.09,.09,16),mat('#b0743a')),0,.14,0);add(mesh(cyl(.2,.2,.012,24),mat('#c8894a')),0,.1,0)}
 if(acc===6){const band=mesh(geo('hp',()=>new T.TorusGeometry(.125,.01,6,20,Math.PI)),mat('#2b2b38'));add(band,0,.0,0);for(const s of[-1,1])add(mesh(cyl(.035,.035,.025,12),mat('#ff4d63')),s*.125,0,0).rotation.z=Math.PI/2}
 if(acc===3){add(mesh(sph(.035,8,6),mat('#ff4d63')),.07,.11,-.02).scale.set(1.4,.8,.6)}
 if(acc===13){for(const s of[-1,1])add(mesh(geo('hoop',()=>new T.TorusGeometry(.02,.003,6,12)),mat('#ffc53d',{metalness:.6})),s*.115,-.04,0)}
 if(acc===14){const b=mesh(geo('hband',()=>new T.TorusGeometry(.12,.008,6,20,Math.PI)),mat('#ff4d63'));b.rotation.y=Math.PI/2;add(b,0,.03,0)}
 if(acc===18){const h=mesh(geo('halo',()=>new T.TorusGeometry(.08,.007,6,20)),mat('#ffd34a',{emissive:'#ffb000',emissiveIntensity:.6}));h.rotation.x=Math.PI/2;add(h,0,.22,0)}
 if(acc===17){for(const s of[-1,1]){const e=mesh(geo('ear',()=>new T.ConeGeometry(.035,.07,4)),hairM);e.rotation.z=-s*.3;add(e,s*.07,.13,0)}}
 if(acc===10){for(let i=0;i<7;i++){const a=i/7*Math.PI-Math.PI;add(mesh(sph(.018,6,6),mat(['#ff8fb0','#ffffff','#b77cff'][i%3])),Math.cos(a)*.1,.09,Math.sin(a)*.06+.0)}}
 if(acc===16){const b=mesh(geo('band2',()=>new T.ConeGeometry(.09,.1,4)),mat('#e23d4b'));b.rotation.x=Math.PI;b.position.set(0,1.38,.06);body.add(b)}
 // arms and legs: pivot groups so the animator can bend them
 const sleeve=ss===11?skinM:shirtM,fore=ss===4||ss===7||ss===6||ss===9?shirtM:skinM;
 function arm(s){const sh=new T.Group();sh.position.set(s*.2*W,1.37,0);body.add(sh);const ua=mesh(cyl(.048,.042,.28,12),sleeve);ua.position.y=-.14;sh.add(ua);const sj=mesh(sph(.05,12,8),sleeve);sh.add(sj);
  const el=new T.Group();el.position.y=-.28;sh.add(el);const fa=mesh(cyl(.04,.034,.25,12),fore);fa.position.y=-.125;el.add(fa);el.add(mesh(sph(.041,10,8),fore));
  const hand=new T.Group();hand.position.y=-.27;el.add(hand);const pm=mesh(sph(.042,12,10),skinM);pm.scale.set(.85,1.15,.6);hand.add(pm);const th=mesh(sph(.017,8,6),skinM);th.position.set(-s*.03,.015,.018);hand.add(th);return{sh,el,hand}}
 function leg(s){const hp=new T.Group();hp.position.set(s*.09*HIP,.9,0);body.add(hp);const legM=dress?skinM:pantM;const th=mesh(cyl(.068,.055,.42,12),legM);th.position.y=-.21;hp.add(th);
  const kn=new T.Group();kn.position.y=-.42;hp.add(kn);kn.add(mesh(sph(.056,10,8),legM));const sh2=mesh(cyl(.054,.044,.38,12),dress?skinM:pantM);sh2.position.y=-.19;kn.add(sh2);
  const ft=new T.Group();ft.position.y=-.39;kn.add(ft);const shoe=mesh(rbox(.1,.075,.21,.035),shoeM);shoe.position.set(0,-.035,.045);ft.add(shoe);return{hp,kn,ft}}
 const A={L:arm(-1),R:arm(1)},G={L:leg(-1),R:leg(1)};
 const scale=o.kid?.74:o.scale||1;H.scale.setScalar(scale);
 H.add(blob(.32/scale*scale,.26));
 return{root:H,body,torso,head,eyes,brows,mouth:{smile,flat,frown,open},A,G,blinkT:2+h1*3,phase:h1*6,lookT:0,lookY:0,mood:'h',scale}}

/* the opening's hand-keyed acting for drawn people: same numbers as the skeletons (their L arm is at -x, so it is the right one) */
function builtMod(p,m){const d=m.d||{},b=p.body,w=m.w??1,L=(o,k,v)=>{o[k]=lerp(o[k],v,w)};for(const[s,n,g]of [['R','Left',1],['L','Right',-1]]){const a=d[n+'Arm'],f=d[n+'ForeArm'];if(a){L(p.A[s].sh.rotation,'x',a[0]);L(p.A[s].sh.rotation,'z',a[2]+g*.55)}if(f)L(p.A[s].el.rotation,'x',f[0])}
 const s1=d.Spine01||m.add&&m.add.Spine01;if(s1){L(b.rotation,'x',s1[0]*1.4);L(b.rotation,'y',s1[1]);L(b.rotation,'z',s1[2]*1.4)}const h=d.Head||m.add&&m.add.Head;if(h){L(p.head.rotation,'x',h[0]);L(p.head.rotation,'y',h[1])}
 if(m.pv){/* bend from the hips, not from the ankles */const h=new T.Vector3(0,.9,0).applyEuler(b.rotation);b.position.set(-h.x,m.hipY-h.y,-h.z)}else if(m.legs){const h=new T.Vector3(0,.9,0).applyEuler(b.rotation);b.position.set(-h.x,.9-h.y,-h.z);for(const[s,n]of[['R','Left'],['L','Right']]){const G=p.G[s];G.hp.rotation.set(d[n+'UpLeg'][0],0,0);G.kn.rotation.set(d[n+'Leg'][0],0,0);G.ft.rotation.set(0,0,0)}return}
 if(m.hw)b.position.y=lerp(b.position.y,m.hipY-.9,m.hw);if(!(m.ik&&m.iw>0))return;p.root.updateMatrixWorld(true);
 for(const[s,q]of[['R',m.ik.L],['L',m.ik.R]]){const G=p.G[s],a=G.hp.getWorldPosition(new T.Vector3()),l1=.42*p.scale,l2=.39*p.scale,rq=p.root.getWorldQuaternion(new T.Quaternion()),v=new T.Vector3(...q).sub(a),len=clamp(v.length(),.12,(l1+l2)*.992),n=v.normalize(),f=q.p?q.p.clone():new T.Vector3(0,0,1).applyQuaternion(rq),pole=f.sub(n.clone().multiplyScalar(f.dot(n))).normalize(),x=(l1*l1-l2*l2+len*len)/(2*len),kp=n.clone().multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-x*x))),sh=n.clone().multiplyScalar(len).sub(kp),dn=new T.Vector3(0,-1,0),set=(o,dir)=>{const pi=o.parent.getWorldQuaternion(new T.Quaternion()).invert(),t=new T.Quaternion().setFromUnitVectors(dn,dir.clone().normalize().applyQuaternion(pi));o.quaternion.slerp(t,m.iw);o.updateMatrixWorld(true)};set(G.hp,kp);set(G.kn,sh);const pi=G.kn.getWorldQuaternion(new T.Quaternion()).invert();G.ft.quaternion.slerp(pi.multiply(q.q||rq),m.iw)}}
/* procedural animation: called every frame with a pose name */
function animate(p,pose,dt,t,speed){UXL.twos(p,dt,d=>animate0(p,pose,d,t,speed))}
function animate0(p,pose,dt,t,speed){p.rk=pose==='run'?Math.min(1,(p.rk||0)+dt/.25):0;const k=Math.max(1-Math.pow(.0005,dt),p.rk*.9),A=p.A,G=p.G;const set=(o,ax,v)=>{o.rotation[ax]=lerp(o.rotation[ax],v,k)};
 let bodyY=0,lean=0,tw=0,headX=0;
 const r={L:{s:0,sz:.06,e:-.12},R:{s:0,sz:-.06,e:-.12}},l={L:{h:0,k:.04,f:0},R:{h:0,k:.04,f:0}};
 if(pose==='walk'||pose==='carry'||pose==='walkmenu'){p.phase+=dt*speed*5.6;const ph=p.phase,sL=Math.sin(ph),sR=-sL;
  l.L.h=-.42*sL;l.R.h=-.42*sR;l.L.k=.08+.75*Math.max(0,Math.cos(ph));l.R.k=.08+.75*Math.max(0,-Math.cos(ph));l.L.f=-.2*Math.max(0,Math.cos(ph));l.R.f=-.2*Math.max(0,-Math.cos(ph));
  r.L.s=.38*sL;r.R.s=.38*sR;r.L.e=-.3;r.R.e=-.3;bodyY=-.012+.018*Math.abs(Math.cos(ph));tw=.07*sL;lean=.05;
  if(pose==='carry'){r.R.s=-1.05;r.R.e=-.55;r.R.sz=-.15;r.L.s=-.7;r.L.e=-1.2;r.L.sz=.25}}
 else if(pose==='run'){p.phase+=dt*speed*1.65;const ph=p.phase,q=Math.sin(ph),c=Math.cos(ph);l.L.h=-.82*q-.12;l.R.h=.82*q-.12;l.L.k=.25+1.35*Math.max(0,c);l.R.k=.25+1.35*Math.max(0,-c);l.L.f=-.25*Math.max(0,c);l.R.f=-.25*Math.max(0,-c);r.L.s=.85*q;r.R.s=-.85*q;r.L.e=r.R.e=-1.45;r.L.sz=.16;r.R.sz=-.16;bodyY=.05*Math.abs(c);tw=.12*q;lean=.2}
 else if(pose.startsWith('sit')){l.L.h=l.R.h=-1.5;l.L.k=l.R.k=1.45;l.L.f=l.R.f=0;bodyY=-.43;lean=.08;
  if(pose==='sit_menu'){r.L.s=r.R.s=-.9;r.L.e=r.R.e=-1.1;r.L.sz=.35;r.R.sz=-.35;headX=.25}
  else if(pose==='sit_eat'){const c=(t*.45+p.phase)%1,up=c<.35?Math.sin(c/.35*Math.PI):0;r.R.s=-.7-up*.6;r.R.e=-1.1-up*.9;r.R.sz=-.25;r.L.s=-.55;r.L.e=-.9;r.L.sz=.2;headX=.18-up*.12;lean=.16}
  else if(pose==='sit_wave'){r.R.s=-.25;r.R.sz=2.45+.2*Math.sin(t*9);r.R.e=-.35;r.L.s=-.4;r.L.e=-.8;r.L.sz=.25}
  else if(pose==='sit_pay'){r.R.s=-1.3;r.R.e=-.25;r.R.sz=-.1;r.L.s=-.45;r.L.e=-.9;r.L.sz=.2}
  else if(pose==='sit_chat'){r.L.s=-.45;r.L.e=-1.05;r.L.sz=.22;r.R.s=-.5-.15*Math.sin(t*2.3+p.phase);r.R.e=-.9;r.R.sz=-.22;tw=.08*Math.sin(t*.7+p.phase)}
  else if(pose==='sit_cheer'){const c=.14*Math.sin(t*7+p.phase);r.L.sz=-2.5-c;r.R.sz=2.5+c;r.L.s=r.R.s=-.15;r.L.e=r.R.e=-.25;headX=-.08}
  else if(pose==='sit_drive'){r.L.s=r.R.s=-1.15;r.L.e=r.R.e=-.35;r.L.sz=.12+.03*Math.sin(t*2);r.R.sz=-.12+.03*Math.sin(t*2)}
  else{r.L.s=r.R.s=-.45;r.L.e=r.R.e=-.95;r.L.sz=.22;r.R.sz=-.22}}
 else if(pose==='arms_crossed'){r.L.s=r.R.s=-.55;r.L.e=r.R.e=-1.9;r.L.sz=.5;r.R.sz=-.5;headX=-.05}
 else if(pose==='write'){r.L.s=-.75;r.L.e=-1.2;r.L.sz=.35;r.R.s=-.85;r.R.e=-1.25+.12*Math.sin(t*14);r.R.sz=-.35;headX=.25}
 else if(pose==='place'){r.R.s=-1.1;r.R.e=-.35;r.L.s=-.9;r.L.e=-.5;lean=.18}
 else if(pose==='wipe'){r.R.s=-.8;r.R.e=-.5;r.R.sz=-.25+.25*Math.sin(t*4);lean=.12;headX=.2}
 else if(pose==='cheer'){const c=.1*Math.sin(t*8);r.L.sz=-2.55-c;r.R.sz=2.55+c;r.L.s=r.R.s=-.15;r.L.e=r.R.e=-.25}
 else if(pose==='texting'){r.L.s=r.R.s=-.75;r.L.e=r.R.e=-1.45;r.L.sz=.32;r.R.sz=-.32;headX=.35}
 else{const b=Math.sin(t*1.7+p.phase);r.L.s=.03*b;r.R.s=-.03*b;tw=.03*Math.sin(t*.4+p.phase)}
 for(const s of['L','R']){set(A[s].sh,'x',r[s].s);set(A[s].sh,'z',r[s].sz);set(A[s].el,'x',r[s].e);set(G[s].hp,'x',l[s].h);set(G[s].kn,'x',l[s].k);set(G[s].ft,'x',l[s].f)}
 p.body.position.y=lerp(p.body.position.y,bodyY,pose.startsWith('sit')?k:1);set(p.body,'x',lean);set(p.body,'y',tw);
 if(p.mod)builtMod(p,p.mod);
 p.torso.scale.y=1+.012*Math.sin(t*1.8+p.phase);
 // look around now and then; blink
 p.lookT-=dt;if(p.lookT<=0){p.lookT=2+Math.random()*4;p.lookY=pose==='walk'||pose==='carry'?0:(Math.random()-.5)*.9}
 set(p.head,'y',p.lookY*(pose==='sit_eat'?.3:1));set(p.head,'x',headX);
 p.blinkT-=dt;const bl=p.blinkT<.12;if(p.blinkT<0)p.blinkT=2.5+Math.random()*3.5;p.eyes.scale.y=bl?.12:1;
 const m=p.mouth,md=pose==='sit_eat'?'eat':p.mood;m.smile.visible=md==='h';m.flat.visible=md==='o';m.frown.visible=md==='s';m.open.visible=md==='eat'&&Math.sin(t*6)>0;if(md==='eat'&&!m.open.visible)m.flat.visible=true;
 p.brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*(md==='s'?-.35:.08)})}

/* ---------- food on plates ---------- */
const FOODC={coffee:['cup','#6b3e1f'],tea:['cup','#c9a77a'],pancakes:['stack','#e5a457'],burger:['burger','#e09a40'],pie:['slice','#f2c27a'],shake:['glass','#f7a6c0'],steak:['blob','#8c3d22'],lobster:['blob','#e0402e'],
 lemonade:['glass','#fff59a'],taco:['slice','#f2c25a'],icecream:['cone','#f7a6c0'],salad:['bowl','#6cc04a'],dumpling:['bowl','#f3e6cc'],noodles:['bowl','#e8c46a'],sushi:['stack','#ffffff'],donut:['ring','#e88aa8'],
 cupcake:['cone','#ff9fc0'],cake:['slice','#ffe0ea'],pizza:['disc','#e8a64a']};
function foodMesh(k){const g=new T.Group();const [kind,c]=FOODC[k]||['blob','#d8a060'];const plate=mesh(cyl(.13,.1,.02,20),mat('#ffffff',{roughness:.35}));g.add(plate);let f;
 if(kind==='cup'){f=mesh(cyl(.045,.035,.07,14),mat('#ffffff'));f.position.y=.045;const top=mesh(cyl(.04,.04,.005,14),mat(c));top.position.y=.08;g.add(top)}
 else if(kind==='glass'){f=mesh(cyl(.045,.035,.14,14),mat(c,{roughness:.3,transparent:true,opacity:.9}));f.position.y=.08;const st=mesh(cyl(.006,.006,.12,6),mat('#2fa89c'));st.position.set(.02,.16,0);st.rotation.z=.3;g.add(st)}
 else if(kind==='stack'){for(let i=0;i<3;i++){const p=mesh(cyl(.08,.08,.022,16),mat(shade(c,-.05*i)));p.position.y=.02+i*.024;g.add(p)}}
 else if(kind==='burger'){const b1=mesh(cyl(.07,.07,.03,16),mat('#e8a045'));b1.position.y=.03;const pt=mesh(cyl(.072,.072,.025,16),mat('#6b3a22'));pt.position.y=.058;const lt=mesh(cyl(.078,.078,.008,16),mat('#6cc04a'));lt.position.y=.074;f=mesh(geo('bun',()=>new T.SphereGeometry(.07,16,8,0,TAU,0,Math.PI/2)),mat('#e8a045'));f.position.y=.078;g.add(b1,pt,lt)}
 else if(kind==='slice'){f=mesh(geo('slice',()=>new T.CylinderGeometry(.1,.1,.05,3,1,false,0,1.1)),mat(c));f.position.y=.04}
 else if(kind==='bowl'){f=mesh(geo('bowl',()=>new T.SphereGeometry(.09,18,8,0,TAU,Math.PI/2,Math.PI/2)),mat('#ffffff'));f.position.y=.1;const s=mesh(cyl(.085,.085,.01,18),mat(c));s.position.y=.095;g.add(s)}
 else if(kind==='ring'){f=mesh(geo('donut',()=>new T.TorusGeometry(.055,.028,10,18)),mat(c));f.rotation.x=Math.PI/2;f.position.y=.04}
 else if(kind==='cone'){f=mesh(sph(.055,12,10),mat(c));f.position.y=.06}
 else if(kind==='disc'){f=mesh(cyl(.12,.12,.02,20),mat(c));f.position.y=.025;for(let i=0;i<5;i++){const pp=mesh(cyl(.016,.016,.008,10),mat('#c8202e'));pp.position.set(Math.cos(i*1.3)*.06,.038,Math.sin(i*1.3)*.06);g.add(pp)}}
 else{f=mesh(sph(.07,14,10),mat(c));f.scale.set(1.2,.5,1);f.position.y=.04}
 if(f)g.add(f);g.traverse(m=>{if(m.isMesh)m.castShadow=true});
 if(!/glass|cone/.test(kind)){const st=new T.Group();st.position.y=.1;for(let i=0;i<3;i++){const pf=new T.Mesh(sph(.035,8,6),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));pf.userData.o=i/3;st.add(pf)}g.add(st);g.userData.steam=st}
 return g}
function steamTick(g,t,big){const st=g.userData.steam;if(!st)return;st.children.forEach((pf,i)=>{const c=(t*.45+pf.userData.o)%1;pf.position.set(Math.sin(c*6+i*2)*.025,c*.38*(big?1.5:1),Math.cos(c*5+i)*.02);pf.scale.setScalar((.6+c*1.4)*(big?1.4:1));pf.material.opacity=Math.sin(c*Math.PI)*.45})}

/* ---------- furniture and props (placeholders, each replaceable by a GLB) ---------- */
function P_table(o){const g=new T.Group(),top=o.round?mesh(cyl(.48,.48,.05,28),mat(o.top),1):mesh(rbox(.95,.05,.8,.02),mat(o.top),1);top.position.y=.74;g.add(top);
 const leg=mesh(cyl(.04,.05,.7,10),mat(o.leg||'#8a8f99',{metalness:.4,roughness:.4}),1);leg.position.y=.36;g.add(leg);const foot=mesh(cyl(.22,.24,.03,18),mat(o.leg||'#8a8f99',{metalness:.4,roughness:.4}),1);foot.position.y=.015;g.add(foot);
 if(o.cloth){const c=mesh(o.round?cyl(.5,.52,.02,28):rbox(.98,.02,.84,.01),mat(o.cloth),1);c.position.y=.775;g.add(c)}
 if(o.umbrella){const pole=mesh(cyl(.02,.02,1.7,8),mat('#f4f0e6'),1);pole.position.y=1.5;g.add(pole);const u=mesh(geo('umb',()=>new T.ConeGeometry(1.05,.38,10,1,true)),new T.MeshStandardMaterial({color:o.umbrella,side:T.DoubleSide,transparent:true,opacity:.42,depthWrite:false,roughness:.8}));u.castShadow=true;u.position.y=2.25;g.add(u)}
 return g}
function P_chair(o){const g=new T.Group(),c=mat(o.color),s=mesh(rbox(.42,.06,.42,.03),c,1);s.position.y=.46;g.add(s);const b=mesh(rbox(.42,.45,.05,.03),c,1);b.position.set(0,.72,-.19);g.add(b);
 for(const[x,z]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]]){const l=mesh(cyl(.02,.02,.44,6),mat(o.leg||'#6b4a32'),1);l.position.set(x,.22,z);g.add(l)}return g}
function P_stool(o){const g=new T.Group();const s=mesh(cyl(.2,.2,.08,20),mat(o.color),1);s.position.y=.68;g.add(s);const p=mesh(cyl(.035,.035,.64,8),mat('#c9d3da',{metalness:.6,roughness:.3}),1);p.position.y=.33;g.add(p);const f=mesh(cyl(.18,.2,.03,16),mat('#c9d3da',{metalness:.6,roughness:.3}),1);f.position.y=.015;g.add(f);return g}
function P_booth(o){const g=new T.Group(),c=mat(o.color,{roughness:.5});const seat=mesh(rbox(1.3,.2,.5,.08),c,1);seat.position.set(0,.4,0);g.add(seat);const back=mesh(rbox(1.3,.7,.2,.08),c,1);back.position.set(0,.85,-.2);g.add(back);
 const base=mesh(rbox(1.3,.3,.48,.04),mat(shade(o.color,-.2)),1);base.position.set(0,.15,0);g.add(base);for(let i=-1;i<=1;i++){const bt=mesh(sph(.025,6,6),mat(shade(o.color,-.25)));bt.position.set(i*.38,.92,-.09);g.add(bt)}return g}
function P_counter(o){const g=new T.Group(),w=o.w||3,body=mesh(rbox(w,.95,.6,.04),mat(o.color),1);body.position.y=.475;g.add(body);const top=mesh(rbox(w+.1,.06,.7,.025),mat(o.top||'#f4f4f4',{roughness:.3}),1);top.position.y=.98;g.add(top);
 if(o.trim){const t=mesh(rbox(w+.02,.06,.62,.02),mat(o.trim,{metalness:.6,roughness:.25}));t.position.y=.2;g.add(t)}return g}
function P_pass(o){const g=new T.Group();const wall=mesh(rbox(o.w||2.4,2.4,.18,.03),mat(o.color),1);wall.position.y=1.2;g.add(wall);const hole=mesh(rbox((o.w||2.4)*.7,.7,.2,.02),mat('#2b2030'));hole.position.y=1.45;g.add(hole);
 const sh=mesh(rbox((o.w||2.4)*.75,.05,.4,.02),mat('#c9d3da',{metalness:.5,roughness:.3}),1);sh.position.set(0,1.1,.12);g.add(sh);const lamp=mesh(cyl(.25,.1,.12,16,1),mat('#ffd34a',{emissive:'#ffb347',emissiveIntensity:.5}));lamp.position.set(0,1.95,.15);g.add(lamp);
 const bell=mesh(geo('bell',()=>new T.SphereGeometry(.06,12,8,0,TAU,0,Math.PI/2)),mat('#ffd34a',{metalness:.6,roughness:.3}));bell.position.set(.5,1.13,.22);g.add(bell);return g}
function P_plant(o){const g=new T.Group();const pot=mesh(cyl(.18,.14,.32,14),mat(o.pot||'#d27a36'),1);pot.position.y=.16;g.add(pot);const lm=mat(o.leaf||'#3f9a48',{roughness:.8});const leaves=new T.Group();leaves.position.y=.32;g.add(leaves);
 for(let i=0;i<7;i++){const l=mesh(sph(.16,10,8),lm,1);const a=i/7*TAU;l.scale.set(.5,1.3,.25);l.position.set(Math.cos(a)*.1,.22+(i%2)*.1,Math.sin(a)*.1);l.rotation.set(Math.sin(a)*.6,a,Math.cos(a)*.6);leaves.add(l)}g.userData.sway=leaves;return g}
function P_palm(){const g=new T.Group();const tr=mat('#a8774a');for(let i=0;i<7;i++){const s=mesh(cyl(.09-i*.006,.1-i*.006,.42,8),tr,1);s.position.set(i*.04,.21+i*.4,0);s.rotation.z=-.06*i;g.add(s)}const top=new T.Group();top.position.set(.3,2.9,0);g.add(top);
 for(let i=0;i<7;i++){const f=mesh(geo('frond',()=>{const g2=new T.SphereGeometry(.5,10,6);g2.scale(1,.08,.22);g2.translate(.45,0,0);return g2}),mat('#3f9a48',{side:T.DoubleSide}),1);f.rotation.set(0,i/7*TAU,-.35);top.add(f)}g.userData.sway=top;return g}
function P_shelf(o){const g=new T.Group();const fr=mat(o.color||'#a8774a');const b=mesh(rbox(1.4,2,.35,.02),fr,1);b.position.y=1;g.add(b);for(let i=0;i<3;i++){const sh=mesh(rbox(1.3,.04,.32,.01),mat(shade(o.color||'#a8774a',.08)));sh.position.set(0,.5+i*.55,.03);g.add(sh);
  for(let k=0;k<5;k++){const it=o.bread?mesh(sph(.1,10,8),mat(['#d9984a','#e8b060','#c97a3a'][k%3])):mesh(cyl(.05,.05,.18,10),mat(['#e23d4b','#ffd34a','#3d9bff','#6cc04a','#ffffff'][(k+i)%5]));if(o.bread)it.scale.set(1.5,.7,1);it.position.set(-.5+k*.25,.6+i*.55,.05);g.add(it)}}return g}
function P_oven(){const g=new T.Group();const d=mesh(geo('oven',()=>new T.SphereGeometry(1,20,12,0,TAU,0,Math.PI/2)),mat('#b5523b',{roughness:.9}),1);d.scale.set(1,.9,.8);g.add(d);const base=mesh(rbox(2.1,.6,1.7,.05),mat('#9a8a7a'),1);base.position.y=-.3;g.add(base);
 const mouth=mesh(geo('ovm',()=>new T.CircleGeometry(.38,20,0,Math.PI)),mat('#ff8a3a',{emissive:'#ff6a1a',emissiveIntensity:1.2}));mouth.position.set(0,.02,.78);g.add(mouth);g.userData.glow=mouth;g.position.y=.6;const w=new T.Group();w.add(g);return w}
function P_display(o){const g=new T.Group();const b=mesh(rbox(2.2,.9,.7,.04),mat(o.color),1);b.position.y=.45;g.add(b);const gl=mesh(rbox(2.1,.45,.6,.02),mat('#dff3ff',{transparent:true,opacity:.35,roughness:.05}));gl.position.y=1.12;g.add(gl);
 for(let i=0;i<7;i++){const c=mesh(sph(.08,10,8),mat(['#ff9fc0','#e8b060','#fff3c4','#c97a3a','#b5e6c8'][i%5]));c.scale.set(1,.7,1);c.position.set(-.85+i*.28,.98,(i%2)*.15-.07);g.add(c)}return g}
function P_lantern(o){const g=new T.Group();const c=mesh(sph(.22,14,10),mat(o.color||'#ff5a4a',{emissive:o.color||'#ff5a4a',emissiveIntensity:.55,roughness:.6}));c.scale.y=1.25;g.add(c);const cap=mesh(cyl(.09,.09,.05,10),mat('#2b2030'));cap.position.y=.28;g.add(cap);const str=mesh(cyl(.006,.006,.6,4),mat('#2b2030'));str.position.y=.6;g.add(str);g.userData.swing=g;return g}
function P_fan(){const g=new T.Group();const rod=mesh(cyl(.02,.02,.5,6),mat('#8a8f99'));rod.position.y=.25;g.add(rod);const hub=mesh(cyl(.1,.1,.08,12),mat('#c9d3da',{metalness:.5}));g.add(hub);const bl=new T.Group();g.add(bl);for(let i=0;i<4;i++){const b=mesh(rbox(.7,.015,.14,.006),mat('#a8774a'));b.position.x=.4;const piv=new T.Group();piv.rotation.y=i*Math.PI/2;piv.add(b);bl.add(piv)}g.userData.spin=bl;return g}
function P_umbrellaStand(o){return P_table(Object.assign({round:true,umbrella:o.u},o))}
function P_register(){const g=new T.Group();const b=mesh(rbox(.36,.18,.3,.03),mat('#3a3a4a'),1);b.position.y=.09;g.add(b);const s=mesh(rbox(.28,.16,.03,.01),mat('#1bb5a5',{emissive:'#1bb5a5',emissiveIntensity:.4}));s.position.set(0,.26,-.05);s.rotation.x=-.4;g.add(s);return g}
function P_coffee(){const g=new T.Group();const b=mesh(rbox(.32,.42,.3,.04),mat('#c9d3da',{metalness:.5,roughness:.3}),1);b.position.y=.21;g.add(b);const p=mesh(cyl(.05,.05,.08,10),mat('#2b2030'));p.position.set(0,.18,.16);g.add(p);g.userData.steam=new T.Vector3(0,.5,.1);return g}
function P_neon(o){const g=new T.Group();const t=canvasTex(512,128,(c,w,h)=>{c.clearRect(0,0,w,h);const tx=o.text||'Open';let fs=74;const ff=()=>c.font=`bold ${fs}px "Lilita One","Pacifico",cursive`;ff();while(c.measureText(tx).width>w-50&&fs>28){fs-=4;ff()}c.textAlign='center';c.textBaseline='middle';c.shadowColor=o.glow||'#ff5a8a';c.shadowBlur=24;c.fillStyle='#fff';c.fillText(o.text||'Open',w/2,h/2+4);c.fillText(o.text||'Open',w/2,h/2+4)});
 const m=mesh(geo('neonp',()=>new T.PlaneGeometry(2.4,.6)),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));g.add(m);return g}
function P_lights(o){const g=new T.Group();const pts=o.pts;const bulbs=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];for(let k=0;k<6;k++){const t=k/6;const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),y=o.y-Math.sin(t*Math.PI)*.35;const bl=mesh(sph(.045,8,6),new T.MeshStandardMaterial({color:'#fff2b0',emissive:'#ffd36b',emissiveIntensity:1}));bl.position.set(x,y,z);g.add(bl);bulbs.push(bl)}}g.userData.bulbs=bulbs;return g}
function P_railing(o){const g=new T.Group();const m=mat(o.color||'#f4f0e6');const top=mesh(rbox(o.w,.06,.06,.02),m,1);top.position.y=.9;g.add(top);for(let x=-o.w/2;x<=o.w/2+.01;x+=.5){const p=mesh(cyl(.025,.025,.9,6),m,1);p.position.set(x,.45,0);g.add(p)}return g}
function P_menuBoard(o){const g=new T.Group();const t=canvasTex(256,192,(c,w,h)=>{c.fillStyle=o.bg||'#2b3a30';c.fillRect(0,0,w,h);c.strokeStyle='#a8774a';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff6d8';c.font='bold 30px "Lilita One",sans-serif';c.textAlign='center';c.fillText(o.title||'Menu',w/2,48);c.font='20px Nunito,sans-serif';(o.items||[]).slice(0,4).forEach((s,i)=>c.fillText(s,w/2,86+i*28))});
 const m=mesh(geo('mb',()=>new T.PlaneGeometry(1.2,.9)),new T.MeshStandardMaterial({map:t,roughness:.9}));g.add(m);return g}
function P_crate(o){const g=new T.Group();const b=mesh(rbox(.5,.4,.4,.03),mat(o.color||'#a8774a'),1);b.position.y=.2;g.add(b);return g}
function P_surf(o){const g=new T.Group();const b=mesh(geo('surf',()=>{const g2=new T.SphereGeometry(1,16,10);g2.scale(.22,1,.05);return g2}),mat(o.color||'#ff8a5a'),1);b.position.y=1;g.add(b);const s=mesh(rbox(.04,1.4,.02,.01),mat('#ffffff'));s.position.set(0,1,.05);g.add(s);return g}
function P_sea(){const g=new T.Group();const t=canvasTex(128,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5fd0e0');gr.addColorStop(1,'#2fa6c8');c.fillStyle=gr;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;for(let i=0;i<9;i++){c.beginPath();const y=i*15+6,x=(i*37)%w;c.moveTo(x,y);c.quadraticCurveTo(x+10,y-5,x+20,y);c.stroke()}},[6,3]);
 const m=mesh(geo('sea',()=>new T.PlaneGeometry(40,16)),new T.MeshStandardMaterial({map:t,roughness:.3}));m.rotation.x=-Math.PI/2;g.add(m);g.userData.scroll=t;const sand=mesh(geo('sand',()=>new T.PlaneGeometry(40,3)),mat('#f2dcae'));sand.rotation.x=-Math.PI/2;sand.position.set(0,.005,6.5);g.add(sand);return g}
function P_skyline(o){const g=new T.Group();const t=canvasTex(1024,256,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,o.top||'#2a2550');gr.addColorStop(1,o.bot||'#ff9a76');c.fillStyle=gr;c.fillRect(0,0,w,h);let x=0,i=0;while(x<w){const bw=40+hashStr('b'+i)*70,bh=60+hashStr('h'+i)*150;c.fillStyle=i%2?'#2a2048':'#352a5a';c.fillRect(x,h-bh,bw,bh);c.fillStyle='#ffe08a';for(let k=0;k<8;k++)if(hashStr(i+'w'+k)>.55)c.fillRect(x+6+(k%3)*12,h-bh+10+Math.floor(k/3)*18,6,8);x+=bw+6;i++}});
 const m=mesh(geo('sky',()=>new T.PlaneGeometry(30,7.5)),new T.MeshBasicMaterial({map:t}));m.position.y=3.2;g.add(m);return g}
function P_wallArt(o){const g=new T.Group();const f=mesh(rbox(.8,.6,.04,.01),mat(o.frame||'#ffffff'));g.add(f);const p=mesh(geo('art',()=>new T.PlaneGeometry(.66,.46)),mat(o.color||'#6cc4f0'));p.position.z=.025;g.add(p);return g}
function P_pans(){const g=new T.Group();const r=mesh(cyl(.02,.02,1.6,6),mat('#8a8f99'));r.rotation.z=Math.PI/2;g.add(r);for(let i=0;i<4;i++){const p=mesh(cyl(.14,.12,.04,14),mat('#c9d3da',{metalness:.6,roughness:.3}));p.rotation.x=Math.PI/2;p.position.set(-.6+i*.4,-.22,0);g.add(p)}return g}

function P_hedge(o){const g=new T.Group();const m=mat(o.color||'#4f9a52',{roughness:.95});const h=mesh(rbox(o.w||2,.7,.45,.18),m,1);h.position.y=.35;g.add(h);for(let i=0;i<Math.round((o.w||2)*3);i++){const f=mesh(sph(.045,6,5),mat(['#ff8fb0','#ffffff','#ffd34a','#c6b2f2'][i%4]));f.position.set(-(o.w||2)/2+.15+i*.33,.55+((i*7)%3)*.08,.2);g.add(f)}return g}
function P_flowers(o){const g=new T.Group();const bed=mesh(rbox(o.w||1.2,.18,.5,.06),mat('#8a5a3a'),1);bed.position.y=.09;g.add(bed);for(let i=0;i<9;i++){const st=mesh(cyl(.01,.01,.22,4),mat('#3f9a48'));const x=-(o.w||1.2)/2+.12+i*((o.w||1.2)-.24)/8;st.position.set(x,.29,((i*5)%3-1)*.1);g.add(st);const f=mesh(sph(.06,8,6),mat(['#ff6b8a','#ffd34a','#ffffff','#b77cff','#ff9a5a'][i%5]));f.position.set(x,.42,((i*5)%3-1)*.1);g.add(f)}g.userData.sway=g.children[1]?null:null;return g}
function P_arch(o){const g=new T.Group();const m=mat('#ffffff');for(const s of[-1,1]){const p=mesh(rbox(.1,2.1,.1,.02),m,1);p.position.set(s*.75,1.05,0);g.add(p)}const top=mesh(geo('archT',()=>new T.TorusGeometry(.75,.05,8,20,Math.PI)),m,1);top.position.y=2.1;g.add(top);
 for(let i=0;i<14;i++){const a=i/13*Math.PI;const l=mesh(sph(.09,8,6),mat(i%3?'#5aa85e':'#ff8fb0'));l.position.set(Math.cos(a)*.75,2.1+Math.sin(a)*.75,(i%2-.5)*.08);g.add(l)}return g}
function P_freezer(o){const g=new T.Group();const b=mesh(rbox(o.w||2.4,.9,.75,.05),mat(o.color||'#ffffff'),1);b.position.y=.45;g.add(b);const gl=mesh(rbox((o.w||2.4)-.1,.2,.65,.03),mat('#dff6ff',{transparent:true,opacity:.45,roughness:.05}));gl.position.y=1;g.add(gl);
 for(let i=0;i<8;i++){const c=mesh(sph(.1,10,8),mat(['#ffb6cf','#fff3c4','#9a5a3a','#b5f0d8','#c6b2f2','#ffd36b','#ff7a7a','#ffffff'][i]));c.scale.y=.75;c.position.set(-(o.w||2.4)/2+.25+i*((o.w||2.4)-.5)/7,.93,(i%2)*.16-.08);g.add(c)}return g}
function P_cone(o){const g=new T.Group();const c=mesh(geo('bigcone',()=>new T.ConeGeometry(.35,1.1,14)),mat('#e0a45a'),1);c.rotation.x=Math.PI;c.position.y=.75;g.add(c);const s1=mesh(sph(.38,14,10),mat('#ffb6cf'),1);s1.position.y=1.4;g.add(s1);const s2=mesh(sph(.3,14,10),mat('#b5f0d8'),1);s2.position.y=1.85;g.add(s2);const ch=mesh(sph(.08,8,6),mat('#e23d4b'));ch.position.y=2.18;g.add(ch);return g}
function P_post(o){const g=new T.Group();const p=mesh(cyl(.12,.14,o.h||1.4,10),mat('#8a6a4a',{roughness:.95}),1);p.position.y=(o.h||1.4)/2-.3;g.add(p);const r=mesh(geo('rope',()=>new T.TorusGeometry(.14,.03,6,14)),mat('#e8d8a8'));r.rotation.x=Math.PI/2;r.position.y=(o.h||1.4)-.55;g.add(r);return g}
function P_buoy(o){const g=new T.Group();const b=mesh(geo('buoy',()=>new T.TorusGeometry(.28,.1,10,20)),mat('#ffffff'),1);g.add(b);for(let i=0;i<4;i++){const s=mesh(geo('buoyS',()=>new T.TorusGeometry(.28,.105,10,4,Math.PI/4)),mat('#e85d4a'));s.rotation.z=i*Math.PI/2;g.add(s)}return g}
function P_net(o){const g=new T.Group();const t=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#d8c49a';c.lineWidth=3;for(let i=-w;i<w*2;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.stroke();c.beginPath();c.moveTo(i,h);c.lineTo(i+h,0);c.stroke()}});
 const m=mesh(geo('netp',()=>new T.PlaneGeometry(1.8,1.1)),new T.MeshStandardMaterial({map:t,transparent:true,side:T.DoubleSide,roughness:.9}));g.add(m);return g}
function P_lighthouse(){const g=new T.Group();for(let i=0;i<5;i++){const s=mesh(cyl(.42-i*.05,.47-i*.05,.7,16),mat(i%2?'#e85d4a':'#ffffff'),1);s.position.y=.35+i*.7;g.add(s)}const top=mesh(cyl(.3,.3,.4,12),mat('#fff2b0',{emissive:'#ffd36b',emissiveIntensity:.8}));top.position.y=3.75;g.add(top);const cap=mesh(geo('lhc',()=>new T.ConeGeometry(.38,.4,12)),mat('#2b2030'));cap.position.y=4.15;g.add(cap);g.userData.glow=top;return g}
function P_truck(o){const g=new T.Group();const c=o.color||'#ffb02e';const body=mesh(rbox(3,1.9,1.6,.15),mat(c),1);body.position.y=1.35;g.add(body);const cab=mesh(rbox(1.1,1.3,1.5,.15),mat(shade(c,-.08)),1);cab.position.set(2,1.05,0);g.add(cab);
 const ws=mesh(rbox(.05,.55,1.2,.03),mat('#bfe6f7',{roughness:.1}));ws.position.set(2.56,1.35,0);g.add(ws);const win=mesh(rbox(2.1,.8,.06,.03),mat('#2b2030'));win.position.set(-.1,1.55,.8);g.add(win);
 const aw=mesh(rbox(2.3,.06,.7,.02),new T.MeshStandardMaterial({map:canvasTex(64,16,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#e23d4b';x.fillRect(i*8,0,8,h)}})}),1);aw.position.set(-.1,2.08,1.1);aw.rotation.x=.25;g.add(aw);
 const shelf=mesh(rbox(2.1,.06,.35,.02),mat('#c9d3da',{metalness:.5,roughness:.3}),1);shelf.position.set(-.1,1.15,.95);g.add(shelf);
 for(const[x,z]of[[-1,.7],[1.1,.7],[-1,-.7],[1.1,-.7],[2,.7],[2,-.7]]){const w=mesh(cyl(.32,.32,.2,16),mat('#2b2b38'),1);w.rotation.x=Math.PI/2;w.position.set(x,.32,z);g.add(w)}
 const sign=P_neon({text:o.text||'Tacos',glow:'#ffb02e'});sign.position.set(-.1,2.5,.81);sign.scale.setScalar(.7);g.add(sign);return g}
function P_lamp(o){const g=new T.Group();const p=mesh(cyl(.04,.05,2.6,8),mat('#2b2b38'),1);p.position.y=1.3;g.add(p);const l=mesh(sph(.16,12,10),mat('#fff2b0',{emissive:'#ffd36b',emissiveIntensity:1}));l.position.y=2.65;g.add(l);return g}

const PROPS={hedge:P_hedge,flowers:P_flowers,arch:P_arch,freezer:P_freezer,cone:P_cone,post:P_post,buoy:P_buoy,net:P_net,lighthouse:P_lighthouse,truck:P_truck,lamp:P_lamp,table:P_table,chair:P_chair,stool:P_stool,booth:P_booth,counter:P_counter,pass:P_pass,plant:P_plant,palm:P_palm,shelf:P_shelf,oven:P_oven,display:P_display,lantern:P_lantern,fan:P_fan,register:P_register,coffee:P_coffee,neon:P_neon,lights:P_lights,railing:P_railing,menuboard:P_menuBoard,crate:P_crate,surf:P_surf,sea:P_sea,skyline:P_skyline,art:P_wallArt,pans:P_pans,umbrella:P_umbrellaStand};

/* ---------- venues ---------- */
/* A venue = palette + floor + walls + props + 8 seat slots + door, kitchen pass, staff spots.
   Seat slot: kind (booth|table|stool|round), x,z of the table, side the guest sits on (rot = guest facing). */
function checker(a,b,n){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.fillRect(0,0,w/2,h/2);c.fillRect(w/2,h/2,w/2,h/2)},[n,n])}
function planks(a,b,n){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(0,i*16,w,15);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,i*16+15,w,1);c.fillRect(((i*53)%w),i*16,1,15)}},[n,n])}
function tiles(a,b,n){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle=b;c.lineWidth=3;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.stroke();c.beginPath();c.moveTo(0,i*32);c.lineTo(w,i*32);c.stroke()}},[n,n])}
function bricks(a,b){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);c.fillStyle=a;for(let y=0;y<8;y++)for(let x=-1;x<4;x++)c.fillRect(x*36+(y%2?18:0)+2,y*16+2,32,12)},[4,2])}
function grass(a,b){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<500;i++){c.fillStyle=i%3?b:shade(a,.06);c.fillRect((i*37)%w,(i*91)%h,2,5)}},[5,4])}
function pavers(a,b){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=-1;x<5;x++){c.fillStyle=(x+y)%3?a:shade(a,-.05);c.fillRect(x*32+(y%2?16:0)+2,y*32+2,28,28)}},[6,5])}
function stripes(a,b,n){return canvasTex(64,64,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;for(let x=0;x<w;x+=16)c.fillRect(x,0,8,h)},[n,1])}
const VENUES={
 diner:{size:[10,8],floor:th=>checker(th.a,th.b,10),wall:th=>stripes(th.w,shade(th.w,.08),10),wallH:2.8,
  light:{hemi:['#fff6ee','#8a6a7a',.8],sun:['#fff2dc',1.1,[4,9,6]],amb:'#ffd9a8'},door:[-5,2.6],pass:[3.3,-3.9],
  seats:[{k:'booth',x:-3.3,z:-3.25},{k:'booth',x:-.8,z:-3.25},{k:'table',x:-3.1,z:-.4},{k:'table',x:-.2,z:-.3},{k:'stool',x:2.3,z:-1.15},{k:'stool',x:3.4,z:-1.15},{k:'table',x:-2.3,z:2.4},{k:'table',x:2.6,z:1.9}],
  props:th=>[['counter',{x:2.8,z:-1.85,w:2.6,color:th.bo,top:'#f4f4f4',trim:'#c9d3da'}],['pass',{x:3.3,z:-3.95,w:2.6,color:shade(th.w,-.1)}],['register',{x:1.8,z:-1.9,y:1.01}],['coffee',{x:3.8,z:-1.95,y:1.01}],
   ['plant',{x:-4.4,z:-3.4}],['plant',{x:4.5,z:3.4}],['neon',{x:-1.6,z:-3.97,y:2.1,text:th.sign,glow:'#ff5a8a'}],['art',{x:-4.95,z:-.6,y:1.7,ry:Math.PI/2,color:'#6cc4f0'}]]},
 beach:{size:[10,8],floor:th=>planks(th.b,shade(th.b,-.06),3),wall:null,open:1,
  light:{hemi:['#fffbe6','#8ad0d8',.95],sun:['#fff4d6',1.25,[6,10,4]],amb:'#ffe8b0'},door:[-5,2.6],pass:[3.4,-3.9],
  seats:[{k:'round',x:-3,z:-2.6,u:'#ff6b5e'},{k:'round',x:-.6,z:-2.6,u:'#1fa3a1'},{k:'round',x:-3.2,z:0,u:'#ffd34a'},{k:'round',x:-.8,z:.1,u:'#ff6b5e'},{k:'stool',x:2.2,z:-1.2},{k:'stool',x:3.2,z:-1.2},{k:'round',x:-2.2,z:2.4,u:'#1fa3a1'},{k:'round',x:.6,z:2.5,u:'#ffd34a'}],
  props:th=>[['sea',{x:0,z:-12}],['counter',{x:2.7,z:-1.9,w:2.6,color:'#c9925a',top:'#e8c48a'}],['pass',{x:3.4,z:-3.95,w:2.4,color:th.w}],['railing',{x:0,z:-4,w:10,color:'#f4f0e6'}],['palm',{x:-4.4,z:-3.6}],['palm',{x:4.5,z:2.8}],['surf',{x:4.6,z:-.4,ry:-.4,color:'#ff8a5a'}],['surf',{x:4.7,z:.4,ry:-.3,color:'#1fa3a1'}],['crate',{x:-4.4,z:3.4}],['register',{x:1.8,z:-1.95,y:1.01}],['neon',{x:3.4,z:-3.8,y:2.6,text:th.sign,glow:'#1fa3a1'}]]},
 noodle:{size:[10,8],floor:th=>planks('#c08a5c','#a8744a',4),wall:th=>planks(shade(th.w,.05),th.w,2),wallH:2.8,
  light:{hemi:['#fff0e0','#6a5060',.85],sun:['#ffe6c8',.95,[3,9,6]],amb:'#ffb070'},door:[-5,2.6],pass:[0,-3.9],
  seats:[{k:'stool',x:-1.8,z:-1.5},{k:'stool',x:-.6,z:-1.5},{k:'stool',x:.6,z:-1.5},{k:'stool',x:1.8,z:-1.5},{k:'table',x:-3.3,z:1.2},{k:'table',x:-.8,z:1.4},{k:'table',x:1.8,z:1.4},{k:'stool',x:3,z:-1.5}],
  props:th=>[['counter',{x:.6,z:-2.2,w:5.6,color:'#6b4a32',top:'#e8d8b8'}],['pass',{x:0,z:-3.95,w:4,color:shade(th.w,.1)}],['lantern',{x:-2,z:-1,y:2.4,color:'#ff5a4a'}],['lantern',{x:0,z:-1,y:2.5,color:'#ffb347'}],['lantern',{x:2,z:-1,y:2.4,color:'#ff5a4a'}],['lantern',{x:-1.5,z:2,y:2.5,color:'#ffb347'}],['lantern',{x:1.5,z:2.2,y:2.4,color:'#ff5a4a'}],['plant',{x:-4.4,z:-3.4,leaf:'#4f8a3a'}],['art',{x:-4.95,z:-.6,y:1.7,ry:Math.PI/2,color:'#ff6b5e',frame:'#3b2a22'}],['neon',{x:-3.2,z:-3.97,y:2.1,text:th.sign,glow:'#ff6b5e'}]]},
 bakery:{size:[10,8],floor:th=>tiles(th.b,shade(th.b,-.08),6),wall:th=>stripes(th.w,'#fff6ee',8),wallH:2.8,
  light:{hemi:['#fff4ea','#c0a090',.9],sun:['#fff0d8',1.05,[-3,9,6]],amb:'#ffe0c0'},door:[-5,2.6],pass:[3.3,-3.9],
  seats:[{k:'round',x:-3.4,z:-2.4},{k:'round',x:-1.2,z:-2.6},{k:'round',x:-3.3,z:.2},{k:'round',x:-1,z:.1},{k:'round',x:1.4,z:.6},{k:'round',x:3.6,z:.8},{k:'round',x:-2.2,z:2.6},{k:'round',x:.6,z:2.8}],
  props:th=>[['display',{x:2.6,z:-2,color:'#fff6ee'}],['pass',{x:3.3,z:-3.95,w:2.6,color:shade(th.w,.15)}],['shelf',{x:.8,z:-3.8,bread:1,color:'#c9925a'}],['register',{x:3.6,z:-2.05,y:.9}],['plant',{x:4.4,z:3.3,pot:'#5cae9c'}],['plant',{x:-4.4,z:-3.5,pot:'#5cae9c'}],['art',{x:-4.95,z:-1,y:1.7,ry:Math.PI/2,color:'#ffd6e4'}],['neon',{x:-1.8,z:-3.97,y:2.2,text:th.sign,glow:'#f08fae'}]]},
 pizza:{size:[10,8],floor:th=>tiles('#f3ead8','#b23a2e',7),wall:th=>bricks('#c8644a','#e8d8c8'),wallH:2.8,
  light:{hemi:['#fff0e0','#7a5a4a',.8],sun:['#ffe8cc',1,[4,9,6]],amb:'#ffb070'},door:[-5,2.6],pass:[1.6,-3.6],
  seats:[{k:'table',x:-3.3,z:-2.4,cloth:'#ffffff'},{k:'table',x:-1.1,z:-2.4,cloth:'#ffffff'},{k:'table',x:-3.3,z:.1,cloth:'#ffffff'},{k:'table',x:-1.1,z:.1,cloth:'#ffffff'},{k:'table',x:1.4,z:.3,cloth:'#ffffff'},{k:'table',x:3.6,z:.3,cloth:'#ffffff'},{k:'table',x:-2.2,z:2.6,cloth:'#ffffff'},{k:'table',x:.6,z:2.6,cloth:'#ffffff'}],
  props:th=>[['oven',{x:3.4,z:-3.2}],['counter',{x:1.2,z:-2.6,w:2.2,color:'#b23a2e',top:'#f3ead8'}],['pans',{x:1.2,z:-3.9,y:2.2}],['plant',{x:-4.4,z:-3.4}],['plant',{x:4.4,z:3.3}],['register',{x:.5,z:-2.65,y:1.01}],['art',{x:-4.95,z:-1,y:1.7,ry:Math.PI/2,color:'#2f7d4a'}],['neon',{x:-1.8,z:-3.97,y:2.2,text:th.sign,glow:'#ff5a3a'}]]},
 rooftop:{size:[10,8],floor:th=>tiles(th.b,th.a,5),wall:null,open:1,night:1,
  light:{hemi:['#c8b8ff','#2a2040',.55],sun:['#ffc89a',.55,[-6,7,3]],amb:'#ffb070'},door:[-5,2.6],pass:[3.4,-3.9],
  seats:[{k:'round',x:-3.3,z:-2.4},{k:'round',x:-1,z:-2.5},{k:'round',x:-3.2,z:0},{k:'round',x:-.9,z:0},{k:'round',x:1.5,z:.6},{k:'round',x:3.6,z:.7},{k:'round',x:-2.2,z:2.5},{k:'round',x:.7,z:2.6}],
  props:th=>[['skyline',{x:0,z:-9}],['railing',{x:0,z:-4,w:10,color:'#d8d0e8'}],['counter',{x:2.8,z:-2,w:2.4,color:'#3a2c5a',top:'#f6f2ea'}],['pass',{x:3.4,z:-3.95,w:2.4,color:'#4a3c6a'}],['lights',{y:2.6,pts:[[-5,-4],[-2,-1],[1,-3],[4,0],[5,3]]}],['lights',{y:2.5,pts:[[-5,3],[-2,1],[1,2.5],[4,4]]}],['plant',{x:-4.4,z:-3.5,pot:'#e8a33d'}],['plant',{x:4.5,z:3.3,pot:'#e8a33d'}],['plant',{x:-4.5,z:3.3,pot:'#e8a33d'}],['register',{x:2,z:-2.05,y:1.01}]]},
 tea:{size:[10,8],floor:th=>grass('#8fcf7a','#79b866'),wall:null,open:1,
  light:{hemi:['#fffbea','#9ad08a',.95],sun:['#fff4d6',1.2,[-5,10,5]],amb:'#ffe8c0'},door:[-5,2.6],pass:[3.4,-3.9],
  seats:[{k:'round',x:-3.2,z:-2.4,cloth:'#ffe0ea'},{k:'round',x:-.9,z:-2.5,cloth:'#fff6d8'},{k:'round',x:-3.2,z:.1,cloth:'#fff6d8'},{k:'round',x:-.9,z:0,cloth:'#ffe0ea'},{k:'round',x:1.5,z:.5,cloth:'#e8f4ff'},{k:'round',x:3.6,z:.7,cloth:'#ffe0ea'},{k:'round',x:-2.1,z:2.6,cloth:'#e8f4ff'},{k:'round',x:.7,z:2.7,cloth:'#fff6d8'}],
  props:th=>[['hedge',{x:-1,z:-3.85,w:7.6}],['hedge',{x:-4.85,z:-.6,w:6,ry:Math.PI/2}],['counter',{x:2.9,z:-2,w:2.4,color:'#f6efe0',top:'#ffffff',trim:'#7fb58a'}],['pass',{x:3.4,z:-3.95,w:2.4,color:'#e9dcc4'}],['arch',{x:-4.4,z:2.6,ry:Math.PI/2}],['flowers',{x:4.3,z:3.3,w:1.2}],['flowers',{x:-3.6,z:3.6,w:1.6}],['plant',{x:4.5,z:-.6,pot:'#e58fa6'}],['register',{x:2,z:-2.05,y:1.01}],['coffee',{x:3.7,z:-2.05,y:1.01}],['neon',{x:3.4,z:-3.8,y:2.6,text:th.sign,glow:'#e58fa6'}]]},
 icecream:{size:[10,8],bg:'#f7d3df',floor:th=>checker('#fff4f8','#bff0e0',9),wall:th=>stripes('#ff9fc0','#ffd6e4',10),wallH:2.8,
  light:{hemi:['#fff6fa','#c0a0b0',.95],sun:['#fff2e6',1.05,[4,9,6]],amb:'#ffe0ec'},door:[-5,2.6],pass:[3.3,-3.9],
  seats:[{k:'round',x:-3.3,z:-2.4},{k:'round',x:-1.1,z:-2.5},{k:'round',x:-3.3,z:.1},{k:'round',x:-1,z:0},{k:'stool',x:1.6,z:-.95},{k:'stool',x:2.6,z:-.95},{k:'stool',x:3.6,z:-.95},{k:'round',x:-1.6,z:2.6}],
  props:th=>[['freezer',{x:2.6,z:-1.8,w:3,color:'#ffffff'}],['pass',{x:3.3,z:-3.95,w:2.6,color:'#ffd6e4'}],['cone',{x:4.4,z:2.9}],['plant',{x:-4.4,z:-3.4,pot:'#4cc9b0'}],['register',{x:1.3,z:-1.85,y:.92}],['art',{x:-4.95,z:-1,y:1.7,ry:Math.PI/2,color:'#bff0e0'}],['art',{x:-4.95,z:.6,y:1.7,ry:Math.PI/2,color:'#ffd36b'}],['neon',{x:-1.6,z:-3.97,y:2.15,text:th.sign,glow:'#ff5a9a'}],['fan',{x:-1.5,z:-1,y:2.75}]]},
 seafood:{size:[10,8],floor:th=>planks('#c9a77a','#b8956a',3),wall:null,open:1,
  light:{hemi:['#f4fbff','#7ab0c8',.9],sun:['#fff0dc',1.15,[6,9,3]],amb:'#ffe0b0'},door:[-5,2.6],pass:[3.4,-3.9],
  seats:[{k:'table',x:-3.2,z:-2.4,cloth:'#e8f4ff'},{k:'table',x:-.9,z:-2.4,cloth:'#e8f4ff'},{k:'table',x:-3.2,z:.1,cloth:'#e8f4ff'},{k:'table',x:-.9,z:.1,cloth:'#e8f4ff'},{k:'table',x:1.5,z:.6,cloth:'#e8f4ff'},{k:'table',x:3.6,z:.7,cloth:'#e8f4ff'},{k:'table',x:-2.1,z:2.6,cloth:'#e8f4ff'},{k:'table',x:.7,z:2.6,cloth:'#e8f4ff'}],
  props:th=>[['sea',{x:0,z:-12}],['lighthouse',{x:-6.5,z:-7}],['railing',{x:0,z:-4,w:10,color:'#ffffff'}],['counter',{x:2.8,z:-2,w:2.4,color:'#2f6f9a',top:'#f6f2ea'}],['pass',{x:3.4,z:-3.95,w:2.4,color:'#3f7fa8'}],['post',{x:-4.8,z:-3.8}],['post',{x:4.8,z:-3.8}],['post',{x:4.8,z:3.8}],['net',{x:-4.95,z:-1.4,y:1.2,ry:Math.PI/2}],['buoy',{x:-4.92,z:.6,y:1.3,ry:Math.PI/2}],['crate',{x:4.4,z:-.4,color:'#8a6a4a'}],['crate',{x:4.4,z:.2,color:'#a8774a'}],['register',{x:2,z:-2.05,y:1.01}],['neon',{x:3.4,z:-3.8,y:2.6,text:th.sign,glow:'#ffe8b0'}]]},
 truck:{size:[10,8],floor:th=>pavers('#d8d0c4','#a89e92'),wall:null,open:1,dusk:1,
  light:{hemi:['#ffe4d0','#5a4a6a',.75],sun:['#ffb88a',.85,[-6,6,4]],amb:'#ffc890'},door:[-5,2.6],pass:[2.6,-2.2],
  seats:[{k:'table',x:-3.2,z:-.9},{k:'table',x:-.9,z:-.9},{k:'table',x:-3.2,z:1.6},{k:'table',x:-.9,z:1.6},{k:'table',x:1.6,z:1.6},{k:'table',x:3.8,z:1.6},{k:'round',x:-3.6,z:-3.1},{k:'round',x:-1.4,z:-3.2}],
  props:th=>[['truck',{x:2.4,z:-3.3,color:'#ffb02e',text:th.sign}],['lights',{y:2.7,pts:[[-5,-4],[-2,-.5],[1,-1.5],[4,.2],[5,3]]}],['lights',{y:2.6,pts:[[-5,3.6],[-2,2.4],[1,3.2],[4.5,3.8]]}],['lamp',{x:-4.6,z:-3.6}],['lamp',{x:4.6,z:3.6}],['plant',{x:4.6,z:-.6,pot:'#3d9bff'}],['plant',{x:-4.6,z:3.4,pot:'#3d9bff'}],['crate',{x:4.4,z:-2.4,color:'#3d9bff'}]]}};
const VKEY=['diner','beach','noodle','bakery','pizza','rooftop','tea','icecream','seafood','truck'];

/* walkable grid built from furniture footprints, A* + line-of-sight smoothing */
function Grid(w,d,cell){this.w=w;this.d=d;this.c=cell;this.nx=Math.round(w/cell);this.nz=Math.round(d/cell);this.b=new Uint8Array(this.nx*this.nz)}
Grid.prototype.idx=function(x,z){const i=Math.floor((x+this.w/2)/this.c),j=Math.floor((z+this.d/2)/this.c);return[clamp(i,0,this.nx-1),clamp(j,0,this.nz-1)]};
Grid.prototype.block=function(x,z,hw,hd){for(let i=0;i<this.nx;i++)for(let j=0;j<this.nz;j++){const cx=-this.w/2+(i+.5)*this.c,cz=-this.d/2+(j+.5)*this.c;if(Math.abs(cx-x)<hw+.18&&Math.abs(cz-z)<hd+.18)this.b[j*this.nx+i]=1}};
Grid.prototype.free=function(i,j){return i>=0&&j>=0&&i<this.nx&&j<this.nz&&!this.b[j*this.nx+i]};
Grid.prototype.pos=function(i,j){return[-this.w/2+(i+.5)*this.c,-this.d/2+(j+.5)*this.c]};
Grid.prototype.los=function(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(this.c*.4));for(let k=1;k<n;k++){const x=lerp(a[0],b[0],k/n),z=lerp(a[1],b[1],k/n);const[i,j]=this.idx(x,z);if(!this.free(i,j))return false}return true};
Grid.prototype.path=function(a,b){const[si,sj]=this.idx(a[0],a[1]),[ei,ej]=this.idx(b[0],b[1]);const N=this.nx*this.nz,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),open=[[si,sj]],done=new Uint8Array(N);g[sj*this.nx+si]=0;
 const hf=(i,j)=>Math.hypot(i-ei,j-ej);let found=false,guard=0;
 while(open.length&&guard++<5000){let bi=0,bf=1e9;for(let k=0;k<open.length;k++){const[i,j]=open[k],f=g[j*this.nx+i]+hf(i,j);if(f<bf){bf=f;bi=k}}const[i,j]=open.splice(bi,1)[0];const id=j*this.nx+i;if(done[id])continue;done[id]=1;if(i===ei&&j===ej){found=true;break}
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;const endCell=ni===ei&&nj===ej;if(!endCell&&!this.free(ni,nj))continue;if(di&&dj&&(!this.free(i+di,j)||!this.free(i,j+dj))&&!endCell)continue;const nid=nj*this.nx+ni,ng=g[id]+(di&&dj?1.414:1);if(ng<g[nid]){g[nid]=ng;from[nid]=id;open.push([ni,nj])}}}
 if(!found)return[b];const cells=[];let c=ej*this.nx+ei;while(c>=0&&cells.length<400){cells.push(this.pos(c%this.nx,Math.floor(c/this.nx)));c=from[c]}cells.reverse();cells[0]=a;cells[cells.length-1]=b;
 const out=[a];let k=0;while(k<cells.length-1){let m=cells.length-1;while(m>k+1&&!this.los(cells[k],cells[m]))m--;out.push(cells[m]);k=m}return out.slice(1)};


/* ---------- rigged GLB people (Meshy humanoid skeleton) ---------- */
/* Walking comes from the model's own clip. Dining poses are layered on the bones here:
   each pose is a list of rotations in the character's own frame (x = pitch forward/back,
   z = swing out/in), applied on top of the rest pose, so any Meshy humanoid works. */
/* where to look when a copy of the game is missing its people (an early install, for one) */
const HOME='https://raw.githubusercontent.com/ZodiacMobb/fable-updates/main/game/';
const RIG={models:[],ready:false,loading:false,cbs:[]};
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)})}
async function loadModels(list,done){if(RIG.ready){done&&done(true);return}RIG.cbs.push(done);if(RIG.loading)return;RIG.loading=true;T=T||root.THREE;
 const fin=ok=>{RIG.ready=ok;const c=RIG.cbs;RIG.cbs=[];c.forEach(f=>f&&f(ok))};
 const lib=async f=>{try{await loadScript(f)}catch(e){await loadScript(HOME+f)}};try{if(!T.GLTFLoader)await lib('vendor/GLTFLoader.js');if(!T.SkeletonUtils)await lib('vendor/SkeletonUtils.js')}catch(e){console.warn('people: loader missing');fin(false);return}
 const L=new T.GLTFLoader();const out=[];
 await Promise.all((list||[]).map((m,i)=>new Promise(res=>{const get=(u,again)=>L.load(u,g=>{try{out[i]=prepModel(g,m)}catch(e){console.warn('model',m.file,e)}res()},undefined,()=>{if(again)get(HOME+m.file);else{console.warn('could not load',m.file);res()}});get(m.file,!/^(https?|blob|data):/.test(m.file))})));
 RIG.models=out.filter(Boolean);fin(RIG.models.length>0)}
function prepModel(g,m){const sc=g.scene;sc.updateMatrixWorld(true);let hips=null;sc.traverse(o=>{if(o.isBone&&/hips/i.test(o.name)&&!hips)hips=o});if(!hips)throw new Error('no Hips bone');
 const box=new T.Box3();const v=new T.Vector3();sc.traverse(o=>{if(o.isSkinnedMesh){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=7){v.fromBufferAttribute(pa,i);o.boneTransform?o.boneTransform(i,v):0;v.applyMatrix4(o.matrixWorld);box.expandByPoint(v)}}});
 const h=box.max.y-box.min.y||1.7;const walk=g.animations.find(a=>new RegExp(m.walk||'walk','i').test(a.name))||g.animations[0];
 const run=g.animations.find(a=>/run/i.test(a.name)&&a!==walk);let bob=null;if(run){const q=run.tracks.find(t=>/hips\.position$/i.test(t.name));if(q)bob={t:Array.from(q.times),v:Array.from(q.values)}}
 for(const c of[walk,run])if(c)c.tracks=c.tracks.filter(t=>!/hips\.(position|scale)$/i.test(t.name)&&!/\.scale$/.test(t.name));
 return{scene:sc,h,minY:box.min.y,walk,run,bob,meta:m}}
const ARMB=['LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand'];
function makeRigged(mi,o){const M=RIG.custom[mi]||RIG.models[mi%RIG.models.length];const sc=T.SkeletonUtils.clone(M.scene);const H=new T.Group();const tall=(o.kid?1.25:1.72)*(M.meta.scale||1)*(M.k||1);const k=tall/M.h;sc.scale.multiplyScalar(k);sc.position.y=-M.minY*k;H.add(sc);
 sc.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;if(m.material&&!Array.isArray(m.material)){m.material=m.material.clone();m.material.roughness=.7;m.material.metalness=0;m.material.envMapIntensity=M.canon?.35:.55}}});
 const B={};sc.traverse(b=>{if(M.canon?CANON.has(b.name):b.isBone)B[b.name]=b});sc.updateMatrixWorld(true);
 const rest={},restW={},cur={};const w=new T.Quaternion();for(const n in B){rest[n]=B[n].quaternion.clone();cur[n]=rest[n].clone();B[n].getWorldQuaternion(w);restW[n]=w.clone()}
 const ws=new T.Vector3();B.Hips.parent.getWorldScale(ws);const hipU=ws.y;/* one step up in the room, in the hip parent's own space (imported skeletons lie in any direction) */const upv=new T.Vector3(0,1,0).applyQuaternion(B.Hips.parent.getWorldQuaternion(new T.Quaternion()).invert()).divideScalar(hipU);const hips0=B.Hips.position.clone();const hipW=new T.Vector3();B.Hips.getWorldPosition(hipW);
 const mixer=new T.AnimationMixer(sc);let walk=null,run=null;if(M.walk){walk=mixer.clipAction(M.walk);walk.play()}if(M.run)run=mixer.clipAction(M.run);
 const holder=n=>{const g=new T.Group();if(B[n]){B[n].add(g);const s2=new T.Vector3();B[n].getWorldScale(s2);g.scale.setScalar(1/s2.x)}return g};
 const hand=holder('RightHand');const align=[hand];
 if(o.apron){const ap=holder('Hips');const a=mesh(rbox(.34,.46,.02,.01),mat(o.apron==='#ffffff'?'#ffffff':'#fff8ee'));a.position.set(0,-.12,.15);ap.add(a);const st=mesh(rbox(.36,.035,.03,.01),mat(o.apron));st.position.set(0,.1,.15);ap.add(st);align.push(ap)}
 if(o.badge){const hb=holder('Head');const star=mesh(geo('mstar',()=>{const s3=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.03:.075,a=i/10*TAU-Math.PI/2;i?s3.lineTo(Math.cos(a)*r,Math.sin(a)*r):s3.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s3,{depth:.02,bevelEnabled:false})}),mat('#ffc53d',{emissive:'#ffb000',emissiveIntensity:.5,metalness:.4,roughness:.3}));star.position.y=M.canon?M.headTop*M.h*k+.14:.42;hb.add(star);hb.userData.spin=star;align.push(hb)}
 H.add(blob(.3,.24));
 const V={root:H,rig:{sc,B,rest,restW,cur,mixer,walk,run,isRun:false,rk:0,bob:runBob(M,upv),k,hips0,upv,hipH:hipW.y,align,hy:0},A:{R:{hand}},phase:hashStr(String(mi)+Math.random())*6,mood:'h',lookT:0,lookY:0,scale:1};UXL.add(V);return V}
/* height of the hips through the run clip, as steps up and down around its average */
function runBob(M,upv){const b=M.bob;if(!b)return null;const u=upv.clone().normalize(),l=upv.length(),h=b.t.map((_,i)=>(b.v[i*3]*u.x+b.v[i*3+1]*u.y+b.v[i*3+2]*u.z)/l),lo=Math.min(...h);return{t:b.t,h:h.map(x=>x-lo-.02)}}
function poseDeltas(pose,t,ph){const d={};const P=(n,x,y,z)=>{d[n]=[x||0,y||0,z||0]};
 // relax the A-pose arms by default
 P('LeftArm',.03,0,-.2);P('RightArm',.03,0,.2);P('LeftForeArm',-.22,0,-.12);P('RightForeArm',-.22,0,.12);
 if(pose.startsWith('sit')){P('LeftUpLeg',-1.52,.06);P('RightUpLeg',-1.52,-.06);P('LeftLeg',1.45);P('RightLeg',1.45);P('LeftFoot',.1);P('RightFoot',.1);P('Spine01',.06);
  P('Spine01',.14);P('LeftArm',-.85,0,-.3);P('RightArm',-.85,0,.3);P('LeftForeArm',-.7,.35);P('RightForeArm',-.7,-.35);
  if(pose==='sit_game'){const c=Math.sin(t*9+ph);P('LeftArm',-.8,0,-.15);P('RightArm',-.8,0,.15);P('LeftForeArm',-1.25,.55+.04*c);P('RightForeArm',-1.25,-.55-.04*c);P('Head',.12,.05*Math.sin(t*1.3))}
  else if(pose==='sit_menu'){P('LeftArm',-.75,0,-.3);P('RightArm',-.75,0,.3);P('LeftForeArm',-1.35,.45);P('RightForeArm',-1.35,-.45);P('Head',.28);P('Spine02',.08)}
  else if(pose==='sit_eat'){const c=(t*.42+ph)%1,up=c<.38?Math.sin(c/.38*Math.PI):0;P('LeftArm',-.95,0,-.25);P('LeftForeArm',-.6,.4);P('RightArm',-.95-up*.25,0,.3);P('RightForeArm',-.75-up*1.35,-.35-up*.25);P('Head',.24-up*.2);P('Spine02',.12-up*.06);P('Spine01',.18)}
  else if(pose==='sit_wave'){const wv=Math.sin(t*9+ph);P('RightArm',-.25,0,-1.75);P('RightForeArm',-.25,0,-.55+.35*wv);P('Head',-.06,.15)}
  else if(pose==='sit_cheer'){const a=Math.sin(t*3+ph),b=Math.sin(t*3+ph-.7);P('LeftArm',-.15,0,1.95+.2*a);P('RightArm',-.15,0,-1.95+.2*a);P('LeftForeArm',-.2,0,.3+.3*b);P('RightForeArm',-.2,0,-.3+.3*b);P('Head',-.12,0,.08*b);P('Spine01',.04,0,.07*a)}
  else if(pose==='sit_drive'){const c=.05*Math.sin(t*2+ph);P('LeftArm',-1.05,0,-.35+c);P('RightArm',-1.05,0,.35+c);P('LeftForeArm',-.4,.1);P('RightForeArm',-.4,-.1);P('Head',.02,.1*Math.sin(t*.9))}
  else if(pose==='sit_pay'){P('RightArm',-1.25,0,.25);P('RightForeArm',-.3,-.2);P('Head',.08)}
  else if(pose==='sit_chat'){const c=Math.sin(t*2.2+ph);P('RightArm',-.6,0,.4+.1*c);P('RightForeArm',-1.2-.25*c,-.4);P('Head',-.04,.18*Math.sin(t*.7+ph));P('Spine02',0,.06*c)}}
 else if(pose==='arms_crossed'){P('LeftArm',-.6,0,-.15);P('RightArm',-.6,0,.15);P('LeftForeArm',-1.75,-.9);P('RightForeArm',-1.75,.9);P('Head',-.08)}
 else if(pose==='write'){P('LeftArm',-.7,0,-.3);P('LeftForeArm',-1.4,.5);P('RightArm',-.75,0,.2);P('RightForeArm',-1.3-.12*Math.sin(t*12),-.5);P('Head',.3)}
 else if(pose==='place'){P('Spine01',.22);P('Spine02',.1);P('LeftArm',-1.05,0,-.15);P('RightArm',-1.05,0,.15);P('LeftForeArm',-.35);P('RightForeArm',-.35);P('Head',.15)}
 else if(pose==='wipe'){const c=Math.sin(t*3.6+ph);P('Spine01',.16);P('RightArm',-.95,0,.2+.3*c);P('RightForeArm',-.6,-.2);P('Head',.25)}
 else if(pose==='carry'){P('LeftArm',-.5,0,-.2);P('RightArm',-.5,0,.2);P('LeftForeArm',-1.45,.25);P('RightForeArm',-1.45,-.25)}
 else if(pose==='cheer'){const a=Math.sin(t*5),b=Math.sin(t*5-.8);P('LeftArm',-.1,0,1.95+.16*a);P('RightArm',-.1,0,-1.95+.16*a);P('LeftForeArm',-.2,0,.32+.24*b);P('RightForeArm',-.2,0,-.32+.24*b);P('Head',-.12,0,.06*b);P('Spine02',-.06,0,.05*a)}
 else if(pose==='texting'){P('LeftArm',-.62,0,-.04);P('RightArm',-.62,0,.04);P('LeftForeArm',-1.25,-2,-.2);P('RightForeArm',-1.25,2,.2);P('Head',.42);P('Spine02',.06)}
 else if(pose==='lie'){const br=Math.sin(t*1.1+ph);P('Spine02',.02*br);P('Head',-.1,.25)}
 else if(pose==='phone'){P('RightArm',-.35,0,.5);P('RightForeArm',-2.35,-.2);P('Head',.05,-.12+.1*Math.sin(t*.8+ph),-.08);P('LeftArm',-.35,0,-.3);P('LeftForeArm',-1.2,.7)}
 else if(pose==='jacks'){const c=(Math.sin(t*6+ph)+1)/2;P('LeftArm',0,0,-.45+2.6*c);P('RightArm',0,0,.45-2.6*c);P('LeftUpLeg',0,0,.25*c);P('RightUpLeg',0,0,-.25*c)}
 else if(pose==='cook'){const c=Math.sin(t*7+ph);P('Spine01',.12);P('LeftArm',-.8,0,-.2);P('LeftForeArm',-.9,.4);P('RightArm',-.85,0,.2);P('RightForeArm',-.7-.25*Math.abs(c),-.3);P('Head',.32)}
 else if(pose==='pet'){P('Spine01',.35);P('Spine02',.2);P('RightArm',-1.2,0,.15);P('RightForeArm',-.3+.2*Math.sin(t*4+ph));P('Head',.3)}
 else if(pose==='idle'){const b=Math.sin(t*1.5+ph),w=Math.sin(t*.42+ph*1.7);P('Spine02',.02*b,0,.018*w);P('Spine01',0,.03*w,.015*w);P('LeftArm',.03+.02*b,0,-.2+.015*b);P('RightArm',.03-.02*w,0,.2-.015*b);P('LeftForeArm',-.24-.05*w,0,-.12);P('RightForeArm',-.24+.05*w,0,.12);P('Head',.01*b,.25*Math.sin(t*.35+ph),-.02*w)}
 return d}
/* where the hands go in poses that hold or touch something: metres from the middle of the shoulders, [out to that side, up, forward].
   The arms are bent to reach these points, so they fit slim and broad bodies alike and never cut through the chest */
function handsFor(pose,t,ph){const c=Math.sin(t*2.2+ph);switch(pose){
 case'texting':return{L:[.115,-.18,.26],R:[.11+.006*Math.sin(t*9),-.19,.29]};case'arms_crossed':return{L:[-.07,-.21,.22],R:[-.1,-.15,.26]};
 case'phone':return{R:[.235,.03,.09]};case'write':return{L:[.05,-.25,.28],R:[.05+.03*Math.sin(t*2.3),-.2+.008*Math.sin(t*12),.31]};
 case'wipe':{const q=Math.sin(t*3.6+ph);return{R:[.12-.17*q,-.04+.05*Math.cos(t*3.6+ph),.42]}}case'place':return{L:[.13,-.34,.4],R:[.13,-.34,.4]};
 case'carry':return{L:[.13,-.27,.31],R:[.13,-.27,.31]};case'cook':{const q=t*4+ph;return{L:[.17,-.34,.33],R:[.1+.05*Math.cos(q),-.3,.35+.045*Math.sin(q)]}}
 case'pet':return{R:[.04,-.6,.36+.05*Math.sin(t*4+ph)]};case'sit_menu':return{L:[.13,-.19,.33],R:[.13,-.19,.33]};case'sit_game':return{L:[.07,-.28,.28],R:[.07,-.28,.28]};
 case'sit_eat':{const k=(t*.42+ph)%1,u=k<.38?Math.sin(k/.38*Math.PI):0;return{L:[.16,-.33,.31],R:[.13-.09*u,-.32+.38*u,.33-.12*u]}}
 case'sit_wave':return{L:[.15,-.4,.27]};case'sit_pay':return{L:[.15,-.4,.27],R:[.1,-.16,.44]};case'sit_chat':return{L:[.14,-.41,.27],R:[.19+.04*c,-.23+.07*c,.32]};default:return null}}
function rigHands(g,p,pose,t,dt,md){const H=md&&md.hands||(pose==='idle'||pose==='walk'||pose==='run'?null:handsFor(pose,t,p.v.phase));if(!H&&!g.hon)return;const B=g.B,root=p.v.root,pw=b=>b.getWorldPosition(new T.Vector3());if(!B.LeftArm||!B.RightArm||!B.LeftForeArm||!B.LeftHand)return;const a=pw(B.LeftArm),b=pw(B.RightArm),C=a.clone().add(b).multiplyScalar(.5),e=pw(B.LeftForeArm),q=root.getWorldQuaternion(new T.Quaternion());if(!g.armU)g.armU=(a.distanceTo(e)+e.distanceTo(pw(B.LeftHand)))/.48;g.hs=g.hs||{L:{w:0,t:null},R:{w:0,t:null}};let on=0;
 for(const k of['L','R']){const s=k==='L'?'Left':'Right',h=g.hs[k],to=H&&H[k]&&!(md&&md.d&&md.d[s+'Arm']&&!(md.hands&&md.hands[k]))&&!(k==='R'&&md&&md.hd>0)?H[k]:null,f=1-Math.pow(.0015,dt);h.w+=((to?1:0)-h.w)*f;if(to){if(!h.t||h.w<.05)h.t=to.slice();else for(let i=0;i<3;i++)h.t[i]+=(to[i]-h.t[i])*(1-Math.pow(1e-6,dt))}if(h.w<.01||!h.t){h.w=to?h.w:0;continue}on=1;const v=new T.Vector3(h.t[0]*(k==='L'?1:-1),h.t[1],h.t[2]).multiplyScalar(g.armU).applyQuaternion(q).add(C);rigArm(g,root,s,[v.x,v.y,v.z],h.w)}g.hon=on}
/* line the walk and run clips up so both put the same foot forward at the same moment */
function gaitSync(g){const v=new T.Vector3(),h=new T.Vector3(),best=c=>{let bi=0,bz=-1e9;const D=c.getClip().duration;for(let i=0;i<20;i++){c.time=i/20*D;g.mixer.update(0);g.sc.updateMatrixWorld(true);g.B.LeftFoot.getWorldPosition(v);g.B.Hips.getWorldPosition(h);v.sub(h).applyQuaternion(g.sc.getWorldQuaternion(new T.Quaternion()).invert());if(v.z>bz){bz=v.z;bi=i/20}}return bi};
 const w=g.walk,r=g.run,ph=w.time/w.getClip().duration;w.play();r.play();w.setEffectiveWeight(1);r.setEffectiveWeight(0);w.timeScale=r.timeScale=0;const a=best(w);w.setEffectiveWeight(0);r.setEffectiveWeight(1);const b=best(r);w.time=ph*w.getClip().duration;r.time=((ph-a+b+1)%1)*r.getClip().duration}
/* plant a foot: bend hip and knee so the ankle is at `to` (world), w = how strongly */
function rigLeg(g,root,s,to,w){const B=g.B,U=B[s+'UpLeg'],K=B[s+'Leg'],F=B[s+'Foot'];if(!U||!K||!F||!to)return;const q0=[U,K,F].map(b=>b.quaternion.clone());for(const n of['UpLeg','Leg','Foot'])B[s+n].quaternion.copy(g.rest[s+n]);U.updateWorldMatrix(true,true);
 const P=b=>b.getWorldPosition(new T.Vector3()),a=P(U),k0=P(K),f0=P(F),l1=a.distanceTo(k0),l2=k0.distanceTo(f0),c=new T.Vector3(...to),d=c.clone().sub(a),len=clamp(d.length(),Math.abs(l1-l2)+.05,(l1+l2)*.992),n=d.normalize(),rq=root.getWorldQuaternion(new T.Quaternion()),f=to.p?to.p.clone():new T.Vector3(s==='Left'?.12:-.12,0,1).applyQuaternion(rq),pole=f.sub(n.clone().multiplyScalar(f.dot(n))).normalize(),x=(l1*l1-l2*l2+len*len)/(2*len),hh=Math.sqrt(Math.max(0,l1*l1-x*x)),kp=a.clone().addScaledVector(n,x).addScaledVector(pole,hh),end=a.clone().addScaledVector(n,len);
 aimBone(U,K,kp.clone().sub(a));aimBone(K,F,end.sub(P(K)));const pw=K.getWorldQuaternion(new T.Quaternion()).invert(),tip=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),to[3]||0);F.quaternion.copy((to.q?pw.multiply(to.q):pw.multiply(rq).multiply(tip)).multiply(g.restW[s+'Foot']));/* to.q: the sole follows this, to.p: where the knee points */
 [U,K,F].forEach((b,i)=>{const t=b.quaternion.clone();b.quaternion.copy(q0[i]).slerp(t,w)});U.updateWorldMatrix(false,true)}
/* reach: the hand goes to `to` (world) with a natural elbow */
function rigArm(g,root,s,to,w){const B=g.B,U=B[s+'Arm'],K=B[s+'ForeArm'],F=B[s+'Hand'];if(!U||!K||!F)return;U.updateWorldMatrix(true,true);const q0=[U,K].map(b=>b.quaternion.clone()),P=b=>b.getWorldPosition(new T.Vector3()),a=P(U),k0=P(K),f0=P(F),l1=a.distanceTo(k0),l2=k0.distanceTo(f0),d=new T.Vector3(...to).sub(a),len=clamp(d.length(),Math.abs(l1-l2)+.03,(l1+l2)*.985),n=d.normalize(),f=new T.Vector3(s==='Left'?.5:-.5,-.6,-.6).applyQuaternion(root.getWorldQuaternion(new T.Quaternion())),pole=f.sub(n.clone().multiplyScalar(f.dot(n))).normalize(),x=(l1*l1-l2*l2+len*len)/(2*len),kp=a.clone().addScaledVector(n,x).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-x*x))),end=a.clone().addScaledVector(n,len);
 aimBone(U,K,kp.clone().sub(a));aimBone(K,F,end.sub(P(K)));[U,K].forEach((b,i)=>{const t=b.quaternion.clone();b.quaternion.copy(q0[i]).slerp(t,w)});U.updateWorldMatrix(false,true)}
const RUNV=4.4;/* metres a second the running clip covers at normal speed */
const RQ={a:null,b:null,e:null};
function animateRig(p,pose,dt,t,speed){UXL.twos(p.v,dt,d=>animateRig0(p,pose,d,t,speed))}
function animateRig0(p,pose,dt,t,speed){const g=p.v.rig,B=g.B;if(!RQ.a){RQ.a=new T.Quaternion();RQ.b=new T.Quaternion();RQ.e=new T.Euler()}
 const running=pose==='run',walking=pose==='walk'||pose==='carry'||running;g.rk=running||(walking&&p.mod)?Math.min(1,(g.rk||0)+dt/.22):0;/* a run is too quick to smooth: ease in, then follow the clip exactly */const kk=Math.max(1-Math.pow(walking?.00002:.002,dt),g.rk*g.rk);
 if(walking&&g.walk){if(g.run&&(running||g.rw>0)){if(!g.rs){g.rs=1;gaitSync(g);g.rw=running&&!p.mod?1:0}g.rw=clamp(g.rw+(running?dt:-dt)/.3,0,1);const dw=g.walk.getClip().duration,dr=g.run.getClip().duration,hz=lerp(clamp(speed/1.35,.6,1.9)/dw,clamp(speed/RUNV,.6,1.7)/dr,g.rw);g.walk.timeScale=hz*dw;g.run.timeScale=hz*dr;g.walk.setEffectiveWeight(1-g.rw);g.run.setEffectiveWeight(g.rw)}else g.walk.timeScale=clamp(speed/1.15,.6,1.8);g.mixer.update(dt)}
 const d=poseDeltas(pose,t,p.v.phase);
 if(walking&&!g.walk){/* skeletons without a walk clip of ours step in code */const w=p.v.wp=(p.v.wp||0)+dt*(1.6+speed*3.6),s=Math.sin(w),A=Math.min(1,.45+speed*.4),kn=q=>.12+.85*A*Math.max(0,Math.sin(q-.9));d.LeftUpLeg=[-.52*A*s-.06,0,0];d.RightUpLeg=[.52*A*s-.06,0,0];d.LeftLeg=[kn(w+Math.PI),0,0];d.RightLeg=[kn(w),0,0];d.LeftFoot=[.12*s,0,0];d.RightFoot=[-.12*s,0,0];d.Spine02=[.04,.06*s,0];if(pose!=='carry'){d.LeftArm=[.42*A*s,0,-.5];d.RightArm=[-.42*A*s,0,.5];d.LeftForeArm=[-.28-.14*s,0,0];d.RightForeArm=[-.28+.14*s,0,0]}if(running){d.Spine02=[.16,.1*s,0];d.LeftForeArm=d.RightForeArm=[-1.35,0,0];d.LeftUpLeg[0]*=1.35;d.RightUpLeg[0]*=1.35}}
 const md=p.mod;if(md&&md.d)for(const n in md.d)d[n]=md.d[n];
 for(const n in B){const b=B[n];const useClip=walking&&!!g.walk&&!(pose==='carry'&&ARMB.includes(n));
  const tq=RQ.a.copy(useClip?b.quaternion:g.rest[n]);const dd=d[n];
  if(dd&&!useClip){RQ.e.set(dd[0],dd[1],dd[2],'XYZ');RQ.b.setFromEuler(RQ.e);const W=g.restW[n];tq.multiply(W.clone().invert().multiply(RQ.b).multiply(W))}
  if(md&&md.add&&md.add[n]){const a=md.add[n];RQ.e.set(a[0],a[1],a[2],'XYZ');RQ.b.setFromEuler(RQ.e);const W=g.restW[n];tq.multiply(W.clone().invert().multiply(RQ.b).multiply(W))}
  g.cur[n].slerp(tq,md&&md.k?Math.max(kk,md.k):kk);b.quaternion.copy(g.cur[n])}
 const hy=pose.startsWith('sit')?(p.sitY||.5)+.04-g.hipH:0;g.hy=lerp(g.hy,hy,1-Math.pow(.002,dt));if((running||g.rw>0&&walking)&&g.run&&g.bob){const b=g.bob,q=g.run.time;let i=0;while(i<b.t.length-2&&b.t[i+1]<q)i++;const f=clamp((q-b.t[i])/Math.max(1e-5,b.t[i+1]-b.t[i]),0,1);g.hy=lerp(g.hy,lerp(b.h[i],b.h[i+1],f)*g.rw,g.rk)}if(md&&md.hw)g.hy=lerp(g.hy,md.hipY-g.hipH,md.hw);B.Hips.position.copy(g.hips0).addScaledVector(g.upv,g.hy);
 p.v.root.updateMatrixWorld(true);if(md&&md.ik&&md.iw>0){rigLeg(g,p.v.root,'Left',md.ik.L,md.iw);rigLeg(g,p.v.root,'Right',md.ik.R,md.iw)}rigHands(g,p,pose,t,dt,md);if(md&&md.hd>0)rigArm(g,p.v.root,'Right',md.hand,md.hd);if(md&&md.hdl>0)rigArm(g,p.v.root,'Left',md.handl,md.hdl);const rq=RQ.b;p.v.root.getWorldQuaternion(rq);for(const h of g.align){h.parent.getWorldQuaternion(RQ.a);h.quaternion.copy(RQ.a.invert().multiply(rq));if(h.userData.spin)h.userData.spin.rotation.y=t*2}}

/* ---- characters the player brings along ----
   RIG.custom: id -> prepared model, used wherever a model number is (makeRigged('c:id')). Any humanoid skeleton
   works: bones are found by VRM role or by name, renamed to ours, then the arms are turned into our rest pose so
   every pose and motion in poseDeltas fits. Block skins (64x64 pictures) get a body of boxes with the same bones. */
RIG.custom={};
const rigOK=mi=>mi!=null&&(typeof mi==='string'?!!RIG.custom[mi]:RIG.ready&&mi>=0);
const CANON=new Set(['Hips','Spine','Spine01','Spine02','neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].map(p=>s+p))]);
const VRMB={hips:'Hips',spine:'Spine02',chest:'Spine01',upperChest:'Spine',neck:'neck',head:'Head',Shoulder:'Shoulder',UpperArm:'Arm',LowerArm:'ForeArm',Hand:'Hand',UpperLeg:'UpLeg',LowerLeg:'Leg',Foot:'Foot',Toes:'ToeBase'};
function boneRole(name){let n=name.replace(/^.*mixamorig\d*[_:]?/i,'').replace(/^(J_Bip_|Bip0*\d*[_ ]?|CC_Base_|DEF[-_]?|ORG[-_]?|Armature[_|])/i,'').replace(/^C_/,'');let s='';const m=n.match(/^(left|right)/i)||n.match(/(left|right)$/i)||n.match(/(?:^|[_. -])(l|r)(?=$|[_. -]|[A-Z])/i);
 if(m){s=/^l/i.test(m[1])?'Left':'Right';n=n.replace(m[0],'_')}n=n.toLowerCase().replace(/[^a-z]/g,'');
 const c=/^(hips?|pelvis)$/.test(n)?'Hips':/^neck$/.test(n)?'neck':/^head$/.test(n)?'Head':'';if(c)return s?'':c;if(!s)return'';
 const p=/^(shoulder|clavicle|collar)$/.test(n)?'Shoulder':/^(upperarm|uparm|arm|armupper)$/.test(n)?'Arm':/^(forearm|lowerarm|lowarm|elbow|armlower)$/.test(n)?'ForeArm':/^(hand|wrist)$/.test(n)?'Hand':/^(upleg|upperleg|thigh|legupper)$/.test(n)?'UpLeg':/^(leg|lowerleg|calf|shin|knee|leglower)$/.test(n)?'Leg':/^(foot|ankle)$/.test(n)?'Foot':/^(toes?|toebase|ball)$/.test(n)?'ToeBase':'';return p&&s+p}
/* turn a bone so it points at its child the way our own models rest */
function aimBone(b,ch,dir){const a=new T.Vector3(),c=new T.Vector3();b.updateWorldMatrix(true,true);b.getWorldPosition(a);ch.getWorldPosition(c).sub(a).normalize();const q=new T.Quaternion().setFromUnitVectors(c,dir.clone().normalize()),w=new T.Quaternion(),pw=new T.Quaternion();b.getWorldQuaternion(w);b.parent.getWorldQuaternion(pw);b.quaternion.copy(pw.invert().multiply(q.multiply(w)));b.updateWorldMatrix(false,true)}
function finishChar(top,B,meta){const need=['Hips','Head','LeftArm','LeftForeArm','RightArm','RightForeArm','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg'];for(const n of need)if(!B[n]){const e=new Error('missing '+n);e.why='nobones';throw e}
 const roles=new Map(Object.entries(B).map(([n,o])=>[o,n]));top.traverse(o=>{const r=roles.get(o);if(r)o.name=r;else if(CANON.has(o.name))o.name='x_'+o.name});
 const W=new T.Group();W.name='char';W.add(top);W.updateMatrixWorld(true);const P=n=>B[n].getWorldPosition(new T.Vector3());const up=P('Head').sub(P('Hips'));if(Math.abs(up.z)>Math.abs(up.y)*1.5){top.rotateOnWorldAxis(new T.Vector3(1,0,0),up.z>0?-Math.PI/2:Math.PI/2);W.updateMatrixWorld(true)}
 const lr=P('LeftArm').sub(P('RightArm'));const inner=new T.Group();inner.name='turn';W.remove(top);inner.add(top);inner.rotation.y=Math.atan2(lr.z,lr.x);W.add(inner);W.updateMatrixWorld(true);
 for(const s of[1,-1]){const S0=s>0?'Left':'Right';aimBone(B[S0+'Arm'],B[S0+'ForeArm'],new T.Vector3(.41*s,-.9,-.03));if(B[S0+'Hand'])aimBone(B[S0+'ForeArm'],B[S0+'Hand'],new T.Vector3(.5*s,-.84,.2))}W.updateMatrixWorld(true);
 const box=new T.Box3(),v=new T.Vector3();W.traverse(o=>{if(!o.isMesh||!o.visible)return;const pa=o.geometry.attributes.position,st=Math.max(1,pa.count/900|0);for(let i=0;i<pa.count;i+=st){v.fromBufferAttribute(pa,i);if(o.isSkinnedMesh)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);if(isFinite(v.x))box.expandByPoint(v)}});
 const h=box.max.y-box.min.y;if(!(h>0)){const e=new Error('empty');e.why='broken';throw e}const c=P('Hips');inner.position.x-=c.x;inner.position.z-=c.z;
 return{scene:W,h,minY:box.min.y,walk:null,meta:meta||{},canon:true,headTop:(box.max.y-P('Head').y)/h}}
const shrunk=(t,max)=>{const im=t.image,k=Math.min(1,max/Math.max(im.width,im.height));if(k===1)return t;const c=document.createElement('canvas');c.width=Math.max(1,im.width*k|0);c.height=Math.max(1,im.height*k|0);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const n=new T.CanvasTexture(c);for(const p of['wrapS','wrapT','flipY','encoding'])n[p]=t[p];n.offset.copy(t.offset);n.repeat.copy(t.repeat);t.dispose();if(im.close)im.close();return n};
/* .glb and .vrm */
async function charGLTF(buf,meta){T=T||root.THREE;if(!T.GLTFLoader)await loadScript('vendor/GLTFLoader.js');if(!T.SkeletonUtils)await loadScript('vendor/SkeletonUtils.js');const g=await new Promise((res,rej)=>new T.GLTFLoader().parse(buf,'',res,rej)).catch(e=>{e.why=/draco|meshopt/i.test(e.message)?'packed':'broken';throw e});
 const X=g.parser.json.extensions||{},B={};let name='';const hb=X.VRMC_vrm?Object.entries((X.VRMC_vrm.humanoid||{}).humanBones||{}).map(([k,v])=>[k,v.node]):X.VRM?((X.VRM.humanoid||{}).humanBones||[]).map(v=>[v.bone,v.node]):[];
 for(const[k,n]of hb){const m=k.match(/^(left|right)(.+)$/),r=m?VRMB[m[2]]&&(m[1]==='left'?'Left':'Right')+VRMB[m[2]]:VRMB[k];if(r&&n!=null)B[r]=await g.parser.getDependency('node',n)}
 if(X.VRMC_vrm)name=(X.VRMC_vrm.meta||{}).name;else if(X.VRM)name=(X.VRM.meta||{}).title;
 if(!hb.length){g.scene.traverse(o=>{const r=!o.isMesh&&boneRole(o.name||'');if(r&&!B[r])B[r]=o});if(B.Head&&B.Hips){const sp=[];for(let o=B.Head.parent;o&&o!==B.Hips;o=o.parent)if(o!==B.neck)sp.unshift(o);['Spine02','Spine01','Spine'].forEach((n,i)=>{if(sp[i])B[n]=sp[i]})}}
 /* materials: keep the picture and see-through parts, drop what a small room can't show */
 const seen=new Map();g.scene.traverse(o=>{if(!o.isMesh)return;const fix=m=>{if(seen.has(m))return seen.get(m);const n=new T.MeshStandardMaterial({color:m.color?m.color.clone():'#fff',map:m.map?shrunk(m.map,1024):null,roughness:.75,metalness:0,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||(m.transparent&&m.map?.02:0),depthWrite:m.depthWrite,vertexColors:m.vertexColors});n.skinning=!!m.skinning||!!o.isSkinnedMesh;n.morphTargets=!!m.morphTargets;if(m.isMeshBasicMaterial&&n.map){n.emissive=new T.Color('#ffffff');n.emissiveMap=n.map;n.emissiveIntensity=.12;n.color.multiplyScalar(.86)}seen.set(m,n);return n};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material)});
 g.scene.traverse(o=>{if(o.isLight||o.isCamera)o.visible=false});const M=finishChar(g.scene,B,meta);M.name=name||'';return M}
/* block skins: 64x64 (or 64x32), any multiple of that size */
function skinInfo(c){const w=c.width,h=c.height,k=w/64;if(!(k>=1&&k%1===0&&(h===w||h===w/2)))return null;const x=c.getContext('2d'),a=(u,v)=>x.getImageData(u*k,v*k,1,1).data[3];/* a skin has a solid face and body; an ordinary square picture has no empty corner */if(a(10,12)<200||a(22,24)<200||h===w&&a(1,1)>0&&a(58,2)>0&&a(62,18)>0)return null;return{k,old:h!==w,slim:h===w&&a(54,24)<10}}
function charBlock(cv,meta){T=T||root.THREE;const I=skinInfo(cv);if(!I){const e=new Error('skin');e.why='notskin';throw e}const x=cv.getContext('2d');const tx=new T.CanvasTexture(cv);tx.magFilter=T.NearestFilter;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;tx.encoding=T.sRGBEncoding;const H=I.old?32:64;
 const m0=new T.MeshStandardMaterial({map:tx,roughness:.85}),m1=new T.MeshStandardMaterial({map:tx,roughness:.85,transparent:false,alphaTest:.5,side:T.DoubleSide});
 const u=1/32;/* 32 pixels tall */const box=(par,U,V,w,h,d,cx,cy,cz,r0,r1,grow,mir)=>{/* rows r0..r1 of the side faces */const hh=r1-r0,g=new T.BoxGeometry((w+grow*2)*u,(hh+(grow?grow*(r0===0||r1===h?1:0)*(hh===h?2:1):0))*u,(d+grow*2)*u),uv=g.attributes.uv;const F=[[U+d+w,V+d+r0,d,hh],[U,V+d+r0,d,hh],[U+d,V,w,d],[U+d+w,V,w,d],[U+d,V+d+r0,w,hh],[U+2*d+w,V+d+r0,w,hh]];if(mir){const t=F[0];F[0]=F[1];F[1]=t}
  const e=.02;F.forEach(([a,b,ww,h2],f)=>{for(let i=0;i<4;i++){let s=uv.getX(f*4+i),t=uv.getY(f*4+i);if(mir)s=1-s;uv.setXY(f*4+i,(a+e+s*(ww-2*e))/64,1-(b+e+(1-t)*(h2-2*e))/H)}});const m=new T.Mesh(g,grow?m1:m0);m.position.set(cx*u,cy*u,cz*u);par.add(m)};
 const B={},bone=(n,p,X,Y,Z)=>{const o=new T.Group();o.name=n;o.position.set(X*u,Y*u,(Z||0)*u);if(p)p.add(o);B[n]=o;return o};const top=new T.Group();
 const hp=bone('Hips',top,0,12),s2=bone('Spine02',hp,0,2),s1=bone('Spine01',s2,0,4),ch=bone('Spine',s1,0,4),hd=bone('Head',ch,0,2);
 const two=(p,U,V,V2,w,h,d,...r)=>{box(p,U,V,w,h,d,...r,0);if(V2!=null)box(p,...(Array.isArray(V2)?V2:[U,V2]),w,h,d,...r,.28)};const nw=!I.old;
 two(hd,0,0,[32,0],8,8,8,0,4,0,0,8);two(s1,16,16,nw?32:null,8,12,4,0,2,0,0,8);two(hp,16,16,nw?32:null,8,12,4,0,2,0,8,12);
 const aw=I.slim?3:4;for(const s of[1,-1]){const L=s>0,S0=L?'Left':'Right',mir=L&&I.old,A=L&&nw?[32,48]:[40,16],A2=nw?(L?[48,48]:[40,32]):null,G=L&&nw?[16,48]:[0,16],G2=nw?(L?[0,48]:[0,32]):null;
  const a=bone(S0+'Arm',ch,s*(4+aw/2),0),f=bone(S0+'ForeArm',a,0,-4),h=bone(S0+'Hand',f,0,-5);const lim=(p,q,q2,w,cy,r0,r1)=>{box(p,q[0],q[1],w,12,4,0,cy,0,r0,r1,0,mir);if(q2)box(p,q2[0],q2[1],w,12,4,0,cy,0,r0,r1,.28,mir)};
  lim(a,A,A2,aw,-1,0,6);lim(f,A,A2,aw,-3,6,12);const l=bone(S0+'UpLeg',hp,s*2,0),k=bone(S0+'Leg',l,0,-6),ft=bone(S0+'Foot',k,0,-6);lim(l,G,G2,4,-3,0,6);lim(k,G,G2,4,-3,6,12)}
 const M=finishChar(top,B,meta);M.k=.92;return M}
/* a still picture for the character picker, drawn by one small renderer of its own */

/* ================= UXL: how each UI Experience lights the 3D scenes and draws the people =================
   '' is the normal game and changes nothing. sky/fog/hemi/sun are outdoors; tint is indoors: colour, amount, brightness.
   Splash Page also redraws people: ink outline, flat light with print dots in the shade, and poses held on twos (12 a second). */
const UXL=root.UXL={k:'',rigs:[],L:{
 dusk:{sky:['#4b2f86','#e98fb8','#ffc09a'],fog:[22,120],hemi:['#b57bd6','#5a3a7a',.8],sun:['#ff9d7a',1.3],tint:['#d98be0',.9,.8],fig:['#c9a0e8','#5a3a7a',.85,'#ffb08c',1]},
 flyer:{sky:['#ffc21a','#ffd55a','#ffe9a8'],fog:[60,210],hemi:['#fff0c8','#b08a50',.85],sun:['#fff3d0',1.55],tint:['#ffd25e',.75,.92],fig:['#ffffff','#c8a070',.95,'#fff2dc',.95]},
 ribbon:{sky:['#0a3a4c','#2b8494','#a9d8d4'],fog:[12,80],hemi:['#5fb6c4','#0b3442',.75],sun:['#d8fbff',.95],tint:['#79c6cc',.9,.74],fig:['#ffffff','#7fa8b0',.95,'#fff4e0',.8]},
 misprint:{sky:['#7f95ea','#cdd6ff','#f7f1e6'],fog:[60,210],hemi:['#ffffff','#c8b8d8',.9],sun:['#fff0f6',1.45],tint:['#ffb6da',.7,.94],fig:['#ffffff','#d8c0e8',1.05,'#fff0f0',.9]},
 kitchen:{sky:['#04161a','#0b3a35','#1f6a58'],fog:[14,85],hemi:['#3a9c88','#06201f',.62],sun:['#8fe6c8',.6],tint:['#8fd8a8',.95,.5],fig:['#5fb09a','#1a2a20',.55,'#ffb45e',1.25]},
 paper:{sky:['#0f5752','#3f9f90','#f59a5e'],fog:[40,150],hemi:['#a8e4d4','#4a6a5a',.8],sun:['#ffd9a0',1.4],tint:['#ffd19a',.85,.88],fig:['#fff2dc','#7a8a70',.9,'#ffd9a0',1]},
 splash:{sky:['#140a38','#7a1fa0','#ff4f9a'],fog:[40,170],hemi:['#a79bff','#3a0f5a',.9],sun:['#ffe3f0',1.5],tint:['#b58cff',.85,.9],fig:['#c8c0ff','#4a1f7a',.85,'#fff0f6',1.15],toon:'splash',twos:1},
 gouache:{sky:['#4a8fc4','#a8d4dc','#f6e4bc'],fog:[50,190],hemi:['#fff6e0','#8aa870',.9],sun:['#ffe2b0',1.45],tint:['#ffe0b0',.7,.98],fig:['#fff8e8','#a8b890',1,'#ffe6c0',.9]},
 oil:{sky:['#123a52','#1f8aa0','#e0a04a'],fog:[24,120],hemi:['#5ab0c0','#3a2030',.7],sun:['#ffc070',1.45],tint:['#e8a860',.85,.82],fig:['#58b8cc','#4a1f3a',.75,'#ffc878',1.25]},
 comet:{sky:['#1d2a78','#8a5fc8','#ffb48a'],fog:[34,150],hemi:['#a8a0ff','#6a3a7a',.85],sun:['#ffb0a0',1.25],tint:['#b8a0ff',.75,.92],fig:['#c0b8ff','#8a4a8a',.9,'#ffc0a8',1]},
 moon:{sky:['#0b1030','#1b2a59','#4a4f8a'],fog:[12,75],hemi:['#6a7ad8','#1a1430',.62],sun:['#a8b8ff',.75],tint:['#7a88d8',.9,.62],fig:['#8a98e8','#2a1f4a',.75,'#ffd27a',1],twos:1},
 neon:{sky:['#0b0b18','#3a1060','#ff2a85'],fog:[20,110],hemi:['#8a5aff','#10102a',.75],sun:['#ff8ad0',1.05],tint:['#a070ff',.85,.8],fig:['#8a7aff','#2a0a4a',.8,'#fff0a0',1.15],toon:'neon'},
 wash:{sky:['#e9e0cc','#dcd8c8','#efe7d4'],fog:[14,80],hemi:['#fbf6ea','#a8a498',.95],sun:['#fff6e6',1.1],tint:['#e0dccc',.6,.98],fig:['#ffffff','#b8b0a0',1.05,'#fff6e8',.8]},
 petal:{sky:['#160a3a','#5a2a9a','#ff9a4a'],fog:[24,120],hemi:['#a878ff','#4a1a3a',.75],sun:['#ffae5a',1.3],tint:['#ffa86a',.7,.86],fig:['#a88aff','#6a2a3a',.8,'#ffc070',1.2]},
 cel:{sky:['#7a68b0','#f58a98','#ffdcae'],fog:[45,170],hemi:['#ffd8e0','#8a78b0',.9],sun:['#ffd0a8',1.35],tint:['#ffc0b8',.65,.98],fig:['#ffe0e8','#a088b8',.95,'#ffe0b8',1],toon:'cel',twos:1},
 felt:{sky:['#f0d9a4','#f3e2b8','#fbf0d8'],fog:[30,140],hemi:['#fff0d0','#a86a3a',.9],sun:['#ffd890',1.3],tint:['#ffc880',.8,.92],fig:['#fff0d8','#a86a3a',.95,'#ffe0a8',1],twos:1}},
 get on(){return UXL.L[UXL.k]},
 set(k){UXL.k=UXL.L[k]?k:'';UXL.rigs=UXL.rigs.filter(w=>{const v=w.deref();if(!v)return false;UXL.dress(v);return true})},
 /* outdoors: called once when the street is built */
 out(sc,night){const U=UXL.on;if(!U)return;const d=night&&UXL.k!=='kitchen'?.55:1;sc.traverse(l=>{if(l.isHemisphereLight){l.color.set(U.hemi[0]);l.groundColor.set(U.hemi[1]);l.intensity=U.hemi[2]*(night?.85:1)}else if(l.isDirectionalLight){l.color.set(U.sun[0]);l.intensity=U.sun[1]*d}});sc.fog.near=U.fog[0];sc.fog.far=U.fog[1]},
 sky(a,night){const U=UXL.on;if(!U)return a;return night&&UXL.k!=='kitchen'?U.sky.map((c,i)=>shade(c,-.42+.1*i)):U.sky},
 /* indoors: tint the lights just before each picture, so venue and time-of-day changes still work */
 reg(sc){T=T||root.THREE;const c=new T.Color();sc.onBeforeRender=()=>{if(!T)T=root.THREE;const U=UXL.on,bg=sc.background,ud=sc.userData;if(bg&&bg.isColor){if(ud.bh==null||bg.getHex()!==ud.bh)ud.b0=bg.clone();bg.copy(ud.b0);if(U)bg.lerp(c.set(U.sky[1]),.72);ud.bh=bg.getHex()}if(U&&sc.environment){ud.env=sc.environment;sc.environment=null}else if(!U&&ud.env){sc.environment=ud.env;ud.env=null}const lit=ud.env?1.3:1;if(!sc.userData.uxl)sc.userData.uxl=sc.children.filter(l=>l.isLight&&l.color);for(const l of sc.userData.uxl){const u=l.userData;if(u.ah==null||l.color.getHex()!==u.ah||l.intensity!==u.ai){u.c=l.color.clone();u.i=l.intensity}else if(u.k===UXL.k)continue;l.color.copy(u.c);l.intensity=u.i;if(U){c.set(U.tint[0]).multiply(u.c);l.color.lerp(c,U.tint[1]);l.intensity=u.i*U.tint[2]*(l.isHemisphereLight?lit:l.isDirectionalLight&&ud.env?1.05:1)}u.ah=l.color.getHex();u.ai=l.intensity;u.k=UXL.k}}},
 add(v){UXL.rigs.push(new WeakRef(v));if(UXL.on&&UXL.on.toon)UXL.dress(v)},
 dress(v){const on=!!(UXL.on&&UXL.on.toon),L=[];const tk=on?UXL.on.toon:'';if((v.uxd||'')===tk)return;v.uxd=tk;v.root.traverse(m=>{if(m.isMesh&&!m.userData.hull&&m.material&&!Array.isArray(m.material)&&!m.material.transparent)L.push(m)});
  for(const m of L){const u=m.userData;if(on){if(!u.m0)u.m0=m.material;m.material=u['m_'+tk]||(u['m_'+tk]=toonMat(u.m0,m.isSkinnedMesh,tk));if(m.isSkinnedMesh&&!u.hullm){const g=m.geometry;g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3()),h=new T.SkinnedMesh(g,hullMat(Math.max(s.x,s.y,s.z)*.0062));h.bind(m.skeleton,m.bindMatrix);h.position.copy(m.position);h.quaternion.copy(m.quaternion);h.scale.copy(m.scale);h.userData.hull=1;h.frustumCulled=false;m.parent.add(h);u.hullm=h}if(u.hullm)u.hullm.visible=true}else{if(u.m0)m.material=u.m0;if(u.hullm)u.hullm.visible=false}}},
 /* on twos: hold each pose for a twelfth of a second. The camera, and you when you walk, stay smooth */
 twos(v,dt,fn){const U=UXL.on;if(!U||!U.twos||!dt||UXL.still){if(v.t2){v.t2=null;if(v.t2o){v.t2o.position.x=v.t2o.position.z=0}}fn(dt);return}
  const q=v.t2||(v.t2={a:Math.random()*.08,x:0,z:0,r:0,n:1}),R=v.root,o=v.rig&&(v.t2o||(v.t2o=R.children.find(c=>!c.isLight)));q.a+=dt;if(q.a>=1/12||q.n){const d=Math.min(q.a,.25);q.a=0;q.n=0;fn(d);q.x=R.position.x;q.z=R.position.z}
  if(o&&!v.isYou){let dx=q.x-R.position.x,dz=q.z-R.position.z;if(dx*dx+dz*dz>.2)dx=dz=0;const c=Math.cos(R.rotation.y),s=Math.sin(R.rotation.y),k=R.scale.x||1;o.position.x=(dx*c-dz*s)/k;o.position.z=(dx*s+dz*c)/k}}};
let TGR=null;function toonMat(m,skin,look){const Q=look==='neon'?['vec3(.5,.3,1.)','.0','vec3(1.,.1,.5)','vec3(0.,.9,1.)','.66']:look==='cel'?['vec3(.78,.62,.86)','.0','vec3(1.,.8,.6)','vec3(1.,.86,.7)','.84']:['vec3(.42,.22,.72)','1.','vec3(1.,.09,.36)','vec3(.05,.72,1.)','.74'];if(!TGR){TGR=new T.DataTexture(new Uint8Array([70,150,255]),3,1,T.LuminanceFormat);TGR.minFilter=TGR.magFilter=T.NearestFilter;TGR.needsUpdate=true}
 const q=new T.MeshToonMaterial({map:m.map||null,color:m.color?m.color.clone():'#fff',gradientMap:TGR,skinning:!!skin,vertexColors:m.vertexColors,side:m.side});if(m.emissive){q.emissive.copy(m.emissive);q.emissiveIntensity=m.emissiveIntensity}
 q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`float uB=dot(diffuseColor.rgb,vec3(.33)),uS=dot(reflectedLight.directDiffuse,vec3(.33))/max(uB,.02);vec2 uQ=mat2(.8,-.6,.6,.8)*gl_FragCoord.xy/6.5;float uD=length(fract(uQ)-.5);
  outgoingLight=mix(outgoingLight,outgoingLight*${Q[0]},max(step(uD,.34)*${Q[1]},.55*(1.-${Q[1]}))*(1.-smoothstep(.12,.34,uS)));float uF=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight=mix(outgoingLight,normal.x<0.?${Q[2]}:${Q[3]},step(${Q[4]},uF)*.85);gl_FragColor=vec4(outgoingLight,diffuseColor.a);`)};q.customProgramCacheKey=()=>'toon'+look;return q}
const HUL={};function hullMat(w){const k=w.toPrecision(3);if(HUL[k])return HUL[k];const q=new T.MeshBasicMaterial({color:'#0a0618',side:T.BackSide,skinning:true});q.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal+vec3(1e-6))*'+w.toFixed(6)+';')};q.customProgramCacheKey=()=>'hull'+k;return HUL[k]=q}
/* you, head to toe on a clear background, lit for the look you picked: stands on the main menu */
function figure(mi,look,pal,W0=560,H0=1080){const U=UXL.on;if(!U)return'';T=T||root.THREE;const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=T.sRGBEncoding;R.setSize(W0,H0,false);const sc=new T.Scene(),f=U.fig;sc.add(new T.HemisphereLight(f[0],f[1],f[2]));const l=new T.DirectionalLight(f[3],f[4]);l.position.set(3.4,3.6,4);sc.add(l);const cam=new T.PerspectiveCamera(22,W0/H0,.1,30);MC=MC0;let u='';
 try{const v=rigOK(mi)?makeRigged(mi,{}):makePerson(look||{},pal,{});v.root.rotation.y=.3;sc.add(v.root);const p={v,pose:'idle',sitY:.5};v.root.updateMatrixWorld(true);if(v.rig){v.phase=0;for(let i=0;i<30;i++)animateRig0(p,'idle',.05,.4,0)}else for(let i=0;i<12;i++)animate0(v,'idle',.05,.4,0);v.root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(v.root),s=v.rig&&RIG.custom[mi]?RIG.custom[mi].meta.scale||1:1;cam.position.set(0,1.02*s,5.35*s);cam.lookAt(0,.93*s,0);R.render(sc,cam);u=R.domElement.toDataURL('image/webp',.9)}finally{R.dispose();R.forceContextLoss&&R.forceContextLoss()}return u}
let PR=null;function portrait(mi,look,pal,W0=180,H0=216){T=T||root.THREE;if(!PR){const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=T.sRGBEncoding;const sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#b8a5b5',1));const l=new T.DirectionalLight('#fff2dc',.85);l.position.set(2,4,5);sc.add(l);PR={R,sc,cam:new T.PerspectiveCamera(24,W0/H0,.1,30)}}
 clearTimeout(PR.to);PR.to=setTimeout(()=>{if(PR){PR.R.dispose();PR.R.forceContextLoss&&PR.R.forceContextLoss();PR=null}},15000);const{R,sc,cam}=PR;R.setSize(W0,H0,false);MC=MC0;const v=rigOK(mi)?makeRigged(mi,{}):makePerson(look||{},pal,{});v.root.rotation.y=-.28;sc.add(v.root);const p={v,pose:'idle',sitY:.5};v.root.updateMatrixWorld(true);if(v.rig){v.phase=0;for(let i=0;i<30;i++)animateRig(p,'idle',.05,.4,0)}else animate(v,'idle',.05,.4,0);
 const s=v.rig&&RIG.custom[mi]?RIG.custom[mi].meta.scale||1:1;cam.position.set(0,1.18*s,4.5*s);cam.lookAt(0,.92*s,0);R.render(sc,cam);const u=R.domElement.toDataURL('image/webp',.85);sc.remove(v.root);return u}

/* ---------- the scene ---------- */
function create(host,opt){T=root.THREE;const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});R.setPixelRatio(Math.min(root.devicePixelRatio||1,1.75));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 R.domElement.className='d3c';host.prepend(R.domElement);
 const scene=new T.Scene();UXL.reg(scene);const cam=new T.OrthographicCamera(-5,5,4,-4,.1,100);const az=.62,el=.6,dist=30;cam.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);cam.lookAt(0,.6,0);
 const S={R,scene,cam,host,opt,venue:null,vk:'',key:'',grid:null,slots:[],people:[],seated:[],plates:[],tasks:[],staff:[],me:null,amb:[],t:0,run:false,ext:{},assets:{}};
 const hemi=new T.HemisphereLight('#fff6ec','#8a7f96',.62);scene.add(hemi);const sun=new T.DirectionalLight('#fff3e0',1.05);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;sc.near=1;sc.far=40;sun.shadow.bias=-.0008;sun.shadow.radius=4;scene.add(sun);scene.add(sun.target);
 const fill=new T.PointLight('#ffd9a8',.5,18,2);fill.position.set(0,3.2,1);scene.add(fill);
 // a cool light from behind outlines people against the room, so they read clearly
 const rim=new T.DirectionalLight('#bcd8ff',.7);rim.position.set(-Math.sin(az)*10,7,-Math.cos(az)*10);scene.add(rim);
 S.lights={hemi,sun,fill,rim};
 // soft studio reflections for every material, made once from a tiny glowing room
 try{const pm=new T.PMREMGenerator(R);const es=new T.Scene();const sky=new T.Mesh(new T.SphereGeometry(10,24,12),new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true}));
  const g=sky.geometry,cA=new T.Color('#fff4e6'),cB=new T.Color('#c9b8d8'),cols=[];const pa=g.attributes.position;for(let i=0;i<pa.count;i++){const c=cB.clone().lerp(cA,(pa.getY(i)/10+1)/2);cols.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(cols,3));es.add(sky);
  for(const[x,y,z,c]of[[0,9,0,'#ffffff'],[7,4,4,'#ffe2b8'],[-6,5,-5,'#cfe4ff']]){const pnl=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));pnl.position.set(x,y,z);pnl.lookAt(0,0,0);es.add(pnl)}
  scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 S.world=new T.Group();scene.add(S.world);
 // drifting specks of light in the air: warm and calm
 {const n=70,g=new T.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*10;P[i*3+1]=Math.random()*3+.3;P[i*3+2]=(Math.random()-.5)*8}
  g.setAttribute('position',new T.BufferAttribute(P,3));const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const m=new T.PointsMaterial({size:.09,map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55});S.motes=new T.Points(g,m);S.motes.renderOrder=5;scene.add(S.motes)}
 function resize(){const w=host.clientWidth||400,h=host.clientHeight||300;R.setSize(w,h,false);R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';
  const [vw,vd]=S.venue?S.venue.size:[10,8];const span=(vw*Math.cos(az)+vd*Math.sin(az))*1.02,spanY=((vw*Math.sin(az)+vd*Math.cos(az))*Math.sin(el)+2.6*Math.cos(el))*1.02;let hw=span/2*(S.arr?1.05:w<600?.76:.9),hh=hw*h/w;if(hh<spanY/2*.9){hh=spanY/2*.9;hw=hh*w/h}
  cam.left=-hw;cam.right=hw;cam.top=hh+.35;cam.bottom=-hh+.35;cam.updateProjectionMatrix()}
 S.resize=resize;
 S.build=(vi,th,tables,look)=>{const r=build(S,vi,th,tables,look);if(r!==false)S.world.traverse(m=>{const M=m.material;if(M&&M.envMapIntensity===1)M.envMapIntensity=.35});return r};
 return S}

/* a soft rug where nobody walks, so big floors feel lived in */
function cozy(S,V,th,night){const [W,D]=V.size;
 // rug: the open spot farthest from every seat
 let best=null;for(let gx=-W/2+1.6;gx<=W/2-1.6;gx+=.4)for(let gz=-D/2+1.6;gz<=D/2-1.6;gz+=.4){let m=9;for(const sl of S.slots){m=Math.min(m,Math.hypot(gx-sl.seat[0],gz-sl.seat[1])-.7)}m=Math.min(m,Math.hypot(gx-V.pass[0],gz-V.pass[1])-1.4);if(!best||m>best[2])best=[gx,gz,m]}
 if(best&&best[2]>.9){const r=Math.min(1.15,best[2]-.1);const mix=(c,f)=>'#'+new T.Color(c).lerp(new T.Color('#fff8ef'),f).getHexString();const tex=canvasTex(128,128,(x,w,h)=>{const c=[mix(th.bo||'#e8a33d',.45),mix(th.tp||'#f6f2ea',.2),mix(th.a||'#ff9fb2',.55),mix(th.t||'#ffffff',.3)];for(let i=0;i<6;i++){x.fillStyle=c[i%c.length];x.beginPath();x.arc(w/2,h/2,w/2*(1-i/6.5),0,7);x.fill()}for(let i=0;i<24;i++){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();const a=i/24*Math.PI*2;x.arc(w/2+Math.cos(a)*w*.42,h/2+Math.sin(a)*h*.42,2.2,0,7);x.fill()}});
  const rug=mesh(cyl(r,r,.02,40),new T.MeshStandardMaterial({map:tex,roughness:1,envMapIntensity:.05}));rug.position.set(best[0],.012,best[1]);rug.receiveShadow=true;S.world.add(rug)}}
function place(S,obj,o){obj.position.set(o.x||0,o.y||0,o.z||0);if(o.ry)obj.rotation.y=o.ry;S.world.add(obj);return obj}
function build(S,vi,th,tables){const vk=VKEY[vi%VKEY.length];const key=vk+'|'+th.w+th.bo+th.tp+'|'+tables+'|'+(S.opt.decoKey?S.opt.decoKey():'')+JSON.stringify(S.opt.layout&&S.opt.layout()||0);if(key===S.key)return false;S.key=key;
 // clear
 for(const p of S.people)S.world.remove(p.v.root);S.people=[];S.seated=[];S.plates=[];S.tasks=[];S.staff=[];S.me=null;
 S.world.clear();S.amb=[];const V=VENUES[vk];S.venue=V;S.vk=vk;const [W,D]=V.size;th=Object.assign({},th,{sign:th.n});
 const L=V.light,lt=S.lights;lt.hemi.color.set(L.hemi[0]);lt.hemi.groundColor.set(L.hemi[1]);lt.hemi.intensity=L.hemi[2];lt.sun.color.set(L.sun[0]);lt.sun.intensity=L.sun[1];lt.sun.position.set(...L.sun[2]);lt.fill.color.set(L.amb);
 const night=V.night||(S.opt.night&&S.opt.night());if(night&&!V.night){lt.sun.intensity*=.55;lt.hemi.intensity*=.75;lt.fill.intensity=1.1}else lt.fill.intensity=V.night?1.2:.5;
 S.scene.background=new T.Color(V.bg?V.bg:V.open?(V.night?'#2a2550':V.dusk?'#ffb98a':'#bfe9f5'):shade(th.w,vk==='noodle'?-.12:-.3));
 // floor and walls
 const ft=V.floor(th);const floor=mesh(new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:ft,roughness:.6,envMapIntensity:.06}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.world.add(floor);
 const edge=mesh(rbox(W+.3,.3,D+.3,.06),mat(V.open?'#a8774a':shade(th.w,-.12)));edge.position.y=-.26;S.world.add(edge);
 if(V.wall){const wt=V.wall(th),wm=new T.MeshStandardMaterial({map:wt,roughness:.9});const back=mesh(rbox(W+.3,V.wallH,.15,.03),wm);back.position.set(0,V.wallH/2,-D/2-.075);back.receiveShadow=true;S.world.add(back);
  const lw=mesh(rbox(.15,V.wallH,D,.03),wm);lw.position.set(-W/2-.075,V.wallH/2,0);lw.receiveShadow=true;S.world.add(lw);
  const trim=mat(th.t||'#ffffff');const t1=mesh(rbox(W+.3,.12,.2,.03),trim);t1.position.set(0,1.05,-D/2+.02);S.world.add(t1);const t2=mesh(rbox(.2,.12,D,.03),trim);t2.position.set(-W/2+.02,1.05,0);S.world.add(t2);
  // door on the left wall
  const dr=mesh(rbox(.1,2.1,1.1,.03),mat(shade(th.bo,-.1)));dr.position.set(-W/2+.02,1.05,V.door[1]);S.world.add(dr);const gl=mesh(rbox(.11,.9,.7,.02),mat('#bfe6f7',{roughness:.1,emissive:'#6fb8d8',emissiveIntensity:.25}));gl.position.set(-W/2+.03,1.45,V.door[1]);S.world.add(gl);
  // a window on the back wall
  const wn=mesh(rbox(1.6,1,.1,.03),mat('#bfe6f7',{emissive:S.opt.night&&S.opt.night()?'#2a3a7a':'#9fd8f0',emissiveIntensity:.35,roughness:.1}));wn.position.set(1,1.75,-D/2+.01);if(vk!=='diner'&&vk!=='pizza')S.world.add(wn)}
 else{const mat2=mesh(rbox(1.2,.04,1,.02),mat('#d27a36'));mat2.position.set(-W/2+.6,.02,V.door[1]);S.world.add(mat2)}
 // grid for walking
 const G=new Grid(W,D,.25);S.grid=G;
 // props. The player's own layout (restaurant.lay) moves tables and loose decorations; S.mv lists what can move, S.fx what can't
 const lay=S.opt.layout&&S.opt.layout()||{};S.mv=[];S.fx=[];let pi=-1;
 for(const[k,o0]of V.props(th)){pi++;const f=PROPS[k];if(!f)continue;const id='p'+pi+k,lp=lay[id],o=lp?Object.assign({},o0,{x:clamp(lp[0],-W/2,W/2),z:clamp(lp[1],-D/2,D/2)}):o0;const ob=S.ext[k]?S.ext[k].clone():f(o);place(S,ob,o);if(ob.userData.sway||ob.userData.spin||ob.userData.glow||ob.userData.bulbs||ob.userData.scroll||ob.userData.swing||ob.userData.steam)S.amb.push(ob);
  const fp={hedge:[(o.w||2)/2,.25],flowers:[(o.w||1.2)/2,.25],freezer:[(o.w||2.4)/2,.4],cone:[.35,.35],truck:[2.6,.85],lamp:[.1,.1],post:[.15,.15],lighthouse:[.5,.5],counter:[(o.w||3)/2+.05,.35],pass:[(o.w||2.4)/2,.15],display:[1.1,.35],shelf:[.7,.2],oven:[1.05,.9],plant:[.2,.2],palm:[.2,.2],crate:[.25,.2],surf:[.2,.2],railing:[o.w/2,.05]}[k];if(fp){const r=o.ry?Math.abs(Math.sin(o.ry))>.5:false,hx=r?fp[1]:fp[0],hz=r?fp[0]:fp[1];if(ARRK[k]&&!o.y)S.mv.push({id,n:ARRK[k],objs:[ob],x:o.x||0,z:o.z||0,x0:o0.x||0,z0:o0.z||0,hx,hz,cz:0});else S.fx.push({x:o.x||0,z:o.z||0,hx,hz});G.block(o.x||0,o.z||0,r?fp[1]:fp[0],r?fp[0]:fp[1])}}
 // seats: show as many as the restaurant owns (tables count), others are empty floor
 S.slots=[];const decoT=S.opt.tableStyle?S.opt.tableStyle():{};const boothC=decoT.bo||th.bo,topC=decoT.tp||th.tp;
 V.seats.slice(0,Math.max(1,Math.min(8,tables))).forEach((sd0,i)=>{const lp=sd0.k!=='stool'&&lay['s'+i],sd=lp?Object.assign({},sd0,{x:clamp(lp[0],-W/2,W/2),z:clamp(lp[1],-D/2,D/2)}):sd0,n0=S.world.children.length;const s={i,k:sd.k,x:sd.x,z:sd.z};let tableObj,seatPos,face,stand;
  if(sd.k==='booth'){const b=place(S,P_booth({color:boothC}),{x:sd.x,z:sd.z-.45});tableObj=place(S,P_table({top:topC}),{x:sd.x,z:sd.z+.25});seatPos=[sd.x,sd.z-.42];face=0;stand=[sd.x+.95,sd.z+.25];G.block(sd.x,sd.z-.1,.7,.6);s.seatY=.5}
  else if(sd.k==='stool'){tableObj=place(S,P_stool({color:boothC}),{x:sd.x,z:sd.z});seatPos=[sd.x,sd.z];face=Math.PI;stand=[sd.x,sd.z+.7];G.block(sd.x,sd.z,.18,.18);s.seatY=.72;s.counter=1}
  else{const round=sd.k==='round';tableObj=place(S,P_table({round,top:topC,cloth:sd.cloth,umbrella:sd.u}),{x:sd.x,z:sd.z});const ch=place(S,P_chair({color:boothC}),{x:sd.x,z:sd.z-.66});seatPos=[sd.x,sd.z-.56];face=0;stand=[sd.x+.85,sd.z];G.block(sd.x,sd.z-.25,.5,.75);s.seatY=.5;s.chair=ch;
   const ch2=place(S,P_chair({color:boothC}),{x:sd.x,z:sd.z+.72,ry:Math.PI});}
  if(lp&&stand[0]>W/2-.3)stand[0]=sd.x-(stand[0]-sd.x);
  if(sd.k==='stool')S.fx.push({x:sd.x,z:sd.z,hx:.18,hz:.18});else{const b=sd.k==='booth';S.mv.push({id:'s'+i,n:(b?'Booth ':'Table ')+(i+1),seat:b?.95:.85,sz:b?.25:0,objs:S.world.children.slice(n0),x:sd.x,z:sd.z,x0:sd0.x,z0:sd0.z,hx:b?.7:.5,hz:b?.6:.75,cz:b?-.1:-.25})}
  s.seat=seatPos;s.face=face;s.stand=stand;s.tableTop=s.counter?[sd.x,sd.z-.65,1.01]:[sd.x,sd.z-.15,.8];S.slots.push(s)});
 if(V.wall&&!V.open)cozy(S,V,th,night);
 // staff spots by the kitchen pass
 const ps=V.pass;S.passPt=[ps[0],ps[1]+.8];S.doorOut=[V.door[0]-1.2,V.door[1]];S.doorIn=[V.door[0]+.6,V.door[1]];S.hostPt=[V.door[0]+1.4,V.door[1]+.2];
 S.idle=[[ps[0]-1.2,ps[1]+1.1],[ps[0]+1.1,ps[1]+1.2],[ps[0]-.2,ps[1]+1.5],[ps[0]+.6,ps[1]+1.6]];
 S.resize();return true}

/* ---------- test feature: walk around your restaurant in third person ---------- */
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function isoPose(S){const c=S.cam,h=(c.top-c.bottom),fov=18,d=(h/2)/Math.tan(fov/2*Math.PI/180);return{az:.62,el:.6,dist:d,fov,tg:new T.Vector3(0,.6+((c.top+c.bottom)/2)*Math.cos(.6),0)}}
function walkFree(S,me){const g=S.grid,[vw,vd]=S.venue.size;me.pos[0]=clamp(me.pos[0],-vw/2+.4,vw/2-.4);me.pos[1]=clamp(me.pos[1],-vd/2+.4,vd/2-.4);const[i0,j0]=g.idx(me.pos[0],me.pos[1]);if(g.free(i0,j0))return;
 for(let r=.25;r<4;r+=.25)for(let a=0;a<16;a++){const x=me.pos[0]+Math.cos(a/16*Math.PI*2)*r,z=me.pos[1]+Math.sin(a/16*Math.PI*2)*r;if(Math.abs(x)>vw/2-.35||Math.abs(z)>vd/2-.35)continue;const[i,j]=g.idx(x,z);if(g.free(i,j)){me.pos[0]=x;me.pos[1]=z;return}}}
function walkStart(S,o){if(!S||!S.me||S.W)return false;const me=S.me;
 me.player=1;me.task=null;me.path=[];walkFree(S,me);me.then=null;me.after=null;me.wait=0;me.faceTo=null;me.carry=0;holdItem(me,null);me.pose='idle';
 const w=S.host.clientWidth||400,h=S.host.clientHeight||300;const cam=new T.PerspectiveCamera(50,w/h,.05,80);
 const W=S.W={cam,mode:'in',k:0,yaw:me.face+Math.PI,pitch:.5,dist:4.2,in:{},from:isoPose(S),rm:!!o.reduced,ring:null};
 const ring=mesh(new T.RingGeometry(.42,.52,32),new T.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.015;ring.renderOrder=4;S.world.add(ring);W.ring=ring;
 walkStations(S,o.stations);W.bg0=S.scene.background;S.scene.background=walkSky(S);if(W.rm)W.k=1;walkCam(S,0);return true}
/* a soft sky behind the room in third person instead of a flat colour */
function walkSky(S){const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d');const b=S.scene.background&&S.scene.background.isColor?S.scene.background.clone():new T.Color('#bfe9f5');
 const hsl={};b.getHSL(hsl);const top=new T.Color().setHSL(hsl.h,Math.min(.55,hsl.s*.7+.1),Math.max(.62,Math.min(.82,hsl.l+.35))),mid=new T.Color().setHSL((hsl.h+.04)%1,.6,.88),low=new T.Color().setHSL(hsl.h,Math.min(.4,hsl.s*.5),Math.max(.5,hsl.l+.15));
 const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#'+top.getHexString());gr.addColorStop(.62,'#'+mid.getHexString());gr.addColorStop(1,'#'+low.getHexString());g.fillStyle=gr;g.fillRect(0,0,4,256);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function walkStop(S,cb){if(!S||!S.W)return cb&&cb();const W=S.W;W.mode='out';W.k=W.rm?0:Math.min(W.k,1);W.done=()=>{if(W.bg0!==undefined){const bg=S.scene.background;S.scene.background=W.bg0;if(bg&&bg.dispose)bg.dispose()}if(W.ring)S.world.remove(W.ring);(W.st||[]).forEach(o=>S.world.remove(o.obj));S.W=null;const me=S.me;if(me){me.player=0;me.mv=0;me.pose='idle';holdItem(me,null);goTo(S,me,me.home,()=>{me.pose='idle'})}cb&&cb()};if(W.rm)W.done()}
/* the Figgy phone: a Meshy model at assets/props/phone.glb if there is one, else a built-in one */
const PHONE={glb:null,tried:false};
function phoneMesh(){if(PHONE.glb)return PHONE.glb.clone(true);const g=new T.Group();const body=mesh(rbox(.078,.155,.011,.008),mat('#9fe0c8',{roughness:.35,metalness:.3}));g.add(body);
 const scr=mesh(box(.068,.138,.002),new T.MeshStandardMaterial({color:'#101820',emissive:'#7fd4ff',emissiveIntensity:.55,roughness:.2}));scr.position.z=.0062;g.add(scr);
 const cam=mesh(rbox(.026,.026,.004,.004),mat('#7cc4ad'));cam.position.set(-.02,.05,-.007);g.add(cam);return g}
function phoneLoad(){if(PHONE.tried||!T.GLTFLoader)return;PHONE.tried=true;try{new T.GLTFLoader().load('assets/props/phone.glb',gl=>{const o=gl.scene;const b=new T.Box3().setFromObject(o),sz=new T.Vector3();b.getSize(sz);const k=.155/Math.max(sz.x,sz.y,sz.z);o.scale.setScalar(k);const c=new T.Vector3();b.getCenter(c);o.position.sub(c.multiplyScalar(k));const w=new T.Group();w.add(o);PHONE.glb=w},undefined,()=>{})}catch(e){}}
function walkPhone(S,on){const W=S.W,me=S.me;if(!W||!me)return;W.phone=!!on;if(on){for(const k in W.in)W.in[k]=k==='jx'||k==='jy'?null:false;W.keep=me.hold;if(me.hold)me.hold.visible=false;const ph=phoneMesh();ph.rotation.set(-.35,Math.PI,0);
  W.phObj=ph;me.v.A.R.hand.add(ph);ph.scale.setScalar(me.v.rig?.6:.8);ph.position.set(me.v.rig?.0:.02,me.v.rig?-.01:-.02,me.v.rig?.04:.07);me.pose='texting'}
 else{if(W.phObj&&W.phObj.parent)W.phObj.parent.remove(W.phObj);W.phObj=null;if(me.hold)me.hold.visible=true;me.pose=me.hold?'carry':'idle'}}
function walkTarget(S){const me=S.me;return new T.Vector3(me.pos[0],1.35,me.pos[1])}
function walkCam(S,dt){const W=S.W;if(!W)return;const host=S.host,w=host.clientWidth||400,h=host.clientHeight||300;if(W.cam.aspect!==w/h){W.cam.aspect=w/h;W.cam.updateProjectionMatrix()}
 if(W.mode==='in'){W.k=Math.min(1,W.k+dt/1.1);if(W.k>=1)W.mode='walk'}else if(W.mode==='out'){W.k=Math.max(0,W.k-dt/1.3);if(W.k<=0){W.done&&W.done();return}}
 const e=ease(W.k),F=W.from,tgt=walkTarget(S);
 // keep the camera inside the back and left walls
 const [vw,vd]=S.venue.size;let dist=W.dist;
 const inside=(az,el,d,t)=>{const x=t.x+Math.sin(az)*Math.cos(el)*d,z=t.z+Math.cos(az)*Math.cos(el)*d;return x>-vw/2+.2&&z>-vd/2+.2};let pit=W.pitch;
 for(let i=0;i<14&&!inside(W.yaw,pit,dist,tgt);i++){dist=Math.max(1.7,dist*.88);pit=Math.min(1.15,pit+.06)}
 const tp={az:W.yaw,el:pit,dist,fov:52,tg:tgt};
 let da=((tp.az-F.az)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;const az=F.az+da*e;
 let el=lerp(F.el,tp.el,e)+Math.sin(e*Math.PI)*.35,dd=lerp(F.dist,tp.dist,e);const fov=lerp(F.fov,tp.fov,e);
 const tg=F.tg.clone().lerp(tp.tg,e);
 // while swinging around, rise over the walls instead of passing through them
 for(let i=0;i<60&&!inside(az,el,dd,tg);i++)el=Math.min(1.45,el+.02);
 W.ph=clamp((W.ph||0)+(W.phone?1:-1)*dt/(W.rm?.01:.55),0,1);const pe=ease(W.ph);
 let cx=tg.x+Math.sin(az)*Math.cos(el)*dd,cy=tg.y+Math.sin(el)*dd,cz=tg.z+Math.cos(az)*Math.cos(el)*dd,look=tg;
 if(pe>0){const me=S.me,f=me.face,fx=Math.sin(f),fz=Math.cos(f),rx=fz,rz=-fx;const hp=new T.Vector3(me.pos[0]+fx*.32,1.2,me.pos[1]+fz*.32);
  const sx=me.pos[0]-fx*1.7-rx*.75,sz=me.pos[1]-fz*1.7-rz*.75;cx=lerp(cx,sx,pe);cy=lerp(cy,2.2,pe);cz=lerp(cz,sz,pe);look=tg.clone().lerp(hp,pe)}
 W.cam.fov=lerp(fov,48,pe);W.cam.updateProjectionMatrix();W.cam.position.set(cx,cy,cz);W.cam.lookAt(look);
 if(W.ring){const n=walkNear(S);W.ring.material.opacity=n&&W.mode==='walk'?.85:0;if(n){const sl=S.slots[n.i];W.ring.position.x=n.x;W.ring.position.z=n.z;W.ring.scale.setScalar(1+.06*Math.sin(S.t*5))}}}
function walkMove(S,me,dt){const W=S.W;if(W&&W.phone){me.mv=0;me.pose='texting';return}if(!W||!(W.mode==='walk'||W.mode==='in'&&W.k>.45)){me.mv=0;if(!me.cheerT)me.pose=me.hold?'carry':'idle';return}
 const I=W.in;let f=(I.f?1:0)-(I.b?1:0),r=(I.r?1:0)-(I.l?1:0);if(I.jx!=null){r+=I.jx;f-=I.jy}
 const m=Math.hypot(f,r);if(me.cheerT>0){me.cheerT-=dt;me.mv=0;return}
 if(m<.08){me.mv=0;me.pose=me.hold?'carry':'idle';return}
 const sp=(I.run?5.2:3.3)*Math.min(1,m);const fx=-Math.sin(W.yaw),fz=-Math.cos(W.yaw),rx=-fz,rz=fx;
 let dx=(fx*f+rx*r)/Math.max(1,m),dz=(fz*f+rz*r)/Math.max(1,m);const [vw,vd]=S.venue.size;
 const here=S.grid.idx(me.pos[0],me.pos[1]),stuck=!S.grid.free(here[0],here[1]);
 let unjam=false;const ok=(x,z)=>{if((Math.abs(x)>vw/2-.25&&Math.abs(x)>Math.abs(me.pos[0]))||(Math.abs(z)>vd/2-.25&&Math.abs(z)>Math.abs(me.pos[1])))return false;const[i,j]=S.grid.idx(x,z);if(!stuck&&!unjam&&!S.grid.free(i,j))return false;if(unjam)return true;
  for(const q of S.people){if(q===me||q.gone)continue;if(Math.hypot(q.pos[0]-x,q.pos[1]-z)<.42&&Math.hypot(q.pos[0]-me.pos[0],q.pos[1]-me.pos[1])>=Math.hypot(q.pos[0]-x,q.pos[1]-z))return false}return true};
 const nx=me.pos[0]+dx*sp*dt,nz=me.pos[1]+dz*sp*dt,ox=me.pos[0],oz=me.pos[1];
 if(ok(nx,nz)){me.pos[0]=nx;me.pos[1]=nz}else if(ok(nx,me.pos[1]))me.pos[0]=nx;else if(ok(me.pos[0],nz))me.pos[1]=nz;
 if(me.pos[0]===ox&&me.pos[1]===oz){me.jamT=(me.jamT||0)+dt;if(me.jamT>.5){unjam=true;if(ok(nx,nz)){me.pos[0]=nx;me.pos[1]=nz}unjam=false}}else me.jamT=0;
 me.face=Math.atan2(dx,dz);me.mv=sp;me.pose=me.hold?'carry':'walk'}
/* kitchen stations for cooking it yourself. The game passes which ones this menu needs (o.stations):
   pantry, plate, grill, coffee, oven, stove, cold; extra copies come from the Counter space upgrade */
function walkStations(S,list){const W=S.W,k=S.passPt,[vw,vd]=S.venue.size;W.st=[];const used=[];
 const spot=(ox,oz)=>{for(let r=0;r<12;r++)for(const[a,b]of[[ox,oz],[ox+r*.3,oz],[ox-r*.3,oz],[ox,oz+r*.3],[ox+r*.3,oz+r*.3],[ox-r*.3,oz+r*.3],[ox,oz-r*.3]]){const x=clamp(k[0]+a,-vw/2+.5,vw/2-.5),z=clamp(k[1]+b,-vd/2+.5,vd/2-.5);const[i,j]=S.grid.idx(x,z);if(S.grid.free(i,j)&&used.every(u=>Math.hypot(u[0]-x,u[1]-z)>.95)){used.push([x,z]);return[x,z]}}return[k[0]+ox,k[1]+oz]};
 const add=(key,label,obj,pos,extra)=>{obj.position.set(pos[0],0,pos[1]);obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});S.world.add(obj);W.st.push(Object.assign({key,label,obj,x:pos[0],z:pos[1]},extra||{}))};
 const base=(c,h=.8)=>{const m=mesh(rbox(.66,h,.48,.04),mat(c,{roughness:.5}));m.position.y=h/2;return m};
 const MK={
  pantry:()=>{const g=new T.Group();const c=mesh(rbox(.62,.5,.44,.04),mat('#b8834f'));c.position.y=.25;g.add(c);[['#e8453c',-.16,-.06],['#7cc242',.0,.08],['#ffd23f',.16,-.05],['#f08a24',-.05,.1],['#7cc242',.18,.1]].forEach(([col,x,z])=>{const v=mesh(sph(.08,10,8),mat(col,{roughness:.5}));v.position.set(x,.56,z);g.add(v)});return[g,{}]},
  plate:()=>{const g=new T.Group();g.add(base('#f4efe6',.74));for(let i=0;i<4;i++){const pl=mesh(cyl(.15,.12,.02,20),mat('#ffffff',{roughness:.3}));pl.position.y=.76+i*.022;g.add(pl)}return[g,{}]},
  grill:()=>{const g=new T.Group();g.add(base('#3b3f46'));g.children[0].material=mat('#3b3f46',{roughness:.45,metalness:.4});const top=mesh(box(.6,.02,.42),new T.MeshStandardMaterial({color:'#2a1a12',emissive:'#ff5a1a',emissiveIntensity:.35}));top.position.y=.81;g.add(top);
   for(let i=0;i<5;i++){const bar=mesh(box(.58,.015,.02),mat('#9aa0a8',{metalness:.6,roughness:.3}));bar.position.set(0,.83,-.16+i*.08);g.add(bar)}
   const food=mesh(cyl(.13,.13,.05,18),new T.MeshStandardMaterial({color:'#d98b8b',roughness:.6}));food.position.y=.86;food.visible=false;g.add(food);return[g,{food,glow:top,raw:'#d98b8b',done:'#8a5330',burnt:'#1d1410'}]},
  coffee:()=>{const g=new T.Group();g.add(base('#6b4a3a'));const m=mesh(rbox(.34,.42,.3,.04),mat('#c9ccd2',{metalness:.5,roughness:.3}));m.position.set(0,1.01,-.04);g.add(m);const sp=mesh(cyl(.025,.025,.08,8),mat('#444'));sp.position.set(0,.86,.08);g.add(sp);
   const lamp=mesh(sph(.025,8,6),new T.MeshStandardMaterial({color:'#222',emissive:'#5cff9a',emissiveIntensity:.2}));lamp.position.set(.12,1.12,.12);g.add(lamp);
   const food=mesh(cyl(.06,.05,.11,14),new T.MeshStandardMaterial({color:'#ffffff',roughness:.3}));food.position.set(0,.86,.1);food.visible=false;g.add(food);return[g,{food,glow:lamp,raw:'#ffffff',done:'#b88a5a',burnt:'#3a2418'}]},
  oven:()=>{const g=new T.Group();const b=base('#e8e2d8',.95);g.add(b);const win=mesh(box(.46,.32,.02),new T.MeshStandardMaterial({color:'#1a1410',emissive:'#ff8a2a',emissiveIntensity:.15}));win.position.set(0,.5,.245);g.add(win);
   const h=mesh(box(.4,.03,.03),mat('#9aa0a8',{metalness:.6}));h.position.set(0,.74,.26);g.add(h);const food=mesh(cyl(.1,.1,.04,16),new T.MeshStandardMaterial({color:'#f3d9a0'}));food.position.set(0,.98,0);food.visible=false;g.add(food);return[g,{food,glow:win,raw:'#f3d9a0',done:'#c98a3a',burnt:'#2a1a10'}]},
  stove:()=>{const g=new T.Group();g.add(base('#d9dde3'));const pot=mesh(cyl(.17,.15,.2,20),mat('#7a8494',{metalness:.6,roughness:.3}));pot.position.set(0,.9,0);g.add(pot);
   const ring=mesh(new T.TorusGeometry(.17,.015,6,24),new T.MeshStandardMaterial({color:'#331',emissive:'#ff4a1a',emissiveIntensity:.2}));ring.rotation.x=Math.PI/2;ring.position.y=.81;g.add(ring);
   const food=mesh(cyl(.15,.15,.02,18),new T.MeshStandardMaterial({color:'#f2e6c8'}));food.position.y=.98;food.visible=false;g.add(food);return[g,{food,glow:ring,raw:'#f2e6c8',done:'#e0a050',burnt:'#4a2a10'}]},
  cold:()=>{const g=new T.Group();g.add(base('#bfe3ef',.78));const bd=mesh(rbox(.4,.03,.28,.01),mat('#e2b98a'));bd.position.y=.8;g.add(bd);const kn=mesh(box(.18,.008,.03),mat('#d0d4da',{metalness:.7}));kn.position.set(.08,.825,.05);kn.rotation.y=.4;g.add(kn);return[g,{}]}};
 const LB={pantry:'Pantry',plate:'Plating',grill:'Grill',coffee:'Coffee bar',oven:'Oven',stove:'Stove',cold:'Cold prep'};
 const POS={pantry:[-1.3,1.1],grill:[0,1.25],plate:[1.3,1.1],coffee:[-.6,1.9],oven:[.6,1.9],stove:[-1.9,1.8],cold:[1.9,1.8]};
 (list&&list.length?list:['pantry','grill','plate']).forEach((key,n)=>{const f=MK[key];if(!f)return;const[obj,ex]=f();const p=POS[key]||[0,1.2];add(key,LB[key],obj,spot(p[0]+(n>6?(n-6)*.4:0),p[1]+(n>6?.6:0)),ex)});}
/* the closest thing to interact with: a table (by its standing spot) or the kitchen pass */
function walkNear(S){if(!S||!S.W||!S.me)return null;const p=S.me.pos;let best=null;
 S.slots.forEach((sl,i)=>{const d=Math.min(Math.hypot(sl.stand[0]-p[0],sl.stand[1]-p[1]),Math.hypot(sl.seat[0]-p[0],sl.seat[1]-p[1])-.3);if(d<1.15&&(!best||d<best.d))best={i,d,x:sl.stand[0],z:sl.stand[1]}});
 (S.W.st||[]).forEach((st,si)=>{const d=Math.hypot(st.x-p[0],st.z-p[1])-.25;if(d<1.05&&(!best||d<best.d+.15))best={i:-1,st:st.key,si,label:st.label,d,x:st.x,z:st.z}});return best}

/* people management */
function addPerson(S,look,o={}){const useRig=typeof o.mi==='string'?rigOK(o.mi):RIG.ready&&(o.role!=='me'||o.mi!=null);const v=useRig?makeRigged(o.mi!=null?o.mi:Math.floor(Math.random()*RIG.models.length),o):makePerson(look,S.opt.pal(),o);if(!useRig)v.root.traverse(m=>{if(m.isMesh&&m.geometry!==GC.blob)m.castShadow=!!S.opt.charShadows});S.world.add(v.root);const p={v,pos:[0,0],path:[],speed:o.speed||1.25,pose:'idle',face:0,wantFace:null,role:o.role||'cust',hold:null,task:null,seat:-1,t:0};S.people.push(p);return p}
function removePerson(S,p){S.world.remove(p.v.root);const i=S.people.indexOf(p);if(i>=0)S.people.splice(i,1)}
function goTo(S,p,to,then){p.path=S.grid.path(p.pos,to);p.then=then||null}
function holdItem(p,obj){if(p.hold){p.v.A.R.hand.remove(p.hold);p.hold=null}if(obj){obj.scale.setScalar(.9);obj.position.set(0,p.v.rig?-.02:-.06,p.v.rig?.06:.08);p.v.A.R.hand.add(obj);p.hold=obj}}
function noteMesh(){const g=new T.Group();const pad=mesh(rbox(.09,.12,.01,.004),mat('#ffffff'));g.add(pad);return g}
function drinkMesh(){const g=new T.Group();const c=mesh(cyl(.04,.03,.12,12),mat('#fff59a',{roughness:.3,transparent:true,opacity:.92}));g.add(c);const st=mesh(cyl(.005,.005,.12,6),mat('#ff6b5e'));st.position.set(.015,.08,0);st.rotation.z=.25;g.add(st);const lm=mesh(cyl(.03,.03,.008,10),mat('#9be15d'));lm.position.set(-.02,.065,0);lm.rotation.z=1.2;g.add(lm);return g}
function menuMesh(){const g=new T.Group();const m=mesh(rbox(.2,.28,.012,.005),mat('#c0466a'));g.add(m);const pg=mesh(rbox(.17,.25,.013,.004),mat('#fff6e0'));pg.position.z=.002;g.add(pg);return g}

/* ---------- moving furniture ---------- */
const ARRK={plant:'Plant',palm:'Palm',crate:'Crate',surf:'Surfboard',cone:'Giant cone',flowers:'Flower bed'};
/* which table spots and the kitchen can be walked to from the door, with everything where it is now */
function arrReach(S){const [W,D]=S.venue.size,G=new Grid(W,D,.25);for(const b of S.fx)G.block(b.x,b.z,b.hx,b.hz);for(const m of S.mv)G.block(m.x,m.z+m.cz,m.hx,m.hz);
 const seen=new Uint8Array(G.nx*G.nz),q=[G.idx(S.doorIn[0],S.doorIn[1])];seen[q[0][1]*G.nx+q[0][0]]=1;while(q.length){const[i,j]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(G.free(x,y)&&!seen[y*G.nx+x]){seen[y*G.nx+x]=1;q.push([x,y])}}}
 const at=(x,z)=>{const[i,j]=G.idx(x,z);return!!seen[j*G.nx+i]};const o={};o.kitchen=at(S.passPt[0],S.passPt[1]);
 for(const m of S.mv)if(m.seat)o[m.id]=at(m.x+(m.x+m.seat>W/2-.3?-m.seat:m.seat),m.z+m.sz);S.slots.forEach(sl=>{if(sl.counter)o['c'+sl.i]=at(sl.stand[0],sl.stand[1])});return o}
/* why a piece can't stay where it is, or '' */
function arrWhy(S,m,base){const [W,D]=S.venue.size,z=m.z+m.cz;if(Math.abs(m.x)+m.hx>W/2+.02||Math.abs(z)+m.hz>D/2+.02)return'That goes through the wall';
 const hit=(b,bz,g)=>Math.abs(b.x-m.x)<b.hx+m.hx-g&&Math.abs(bz-z)<b.hz+m.hz-g;
 if(hit({x:S.doorIn[0]+.1,hx:.7,hz:.55},S.doorIn[1],0))return'Keep the doorway clear';if(hit({x:S.passPt[0],hx:1.1,hz:.5},S.passPt[1],0))return'Keep the kitchen window clear';
 for(const b of S.fx)if(hit(b,b.z,.04))return'Something is already there';for(const b of S.mv)if(b!==m&&hit(b,b.z+b.cz,.04))return'Something is already there';
 const r=arrReach(S);for(const k in base)if(base[k]&&!r[k])return k==='kitchen'?'That blocks the way to the kitchen':k===m.id?'Nobody could walk up to that table':'That blocks the way to a table';return''}
function arrStart(S,cb){if(!S||S.arr||S.W)return false;const el=S.R.domElement,A=S.arr={sel:null,drag:null,cb},ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),v2=new T.Vector2(),hitP=new T.Vector3();
 const hideAll=()=>{for(const p of S.people)p.v.root.visible=false;for(const p of S.plates)if(p)p.visible=false};hideAll();A.tick=hideAll;
 const pad=A.pad=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#35c46a',transparent:true,opacity:.45,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.y=.03;pad.visible=false;S.world.add(pad);
 const aim=e=>{const r=el.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v2,S.cam);return ray.ray.intersectPlane(pl,hitP)};
 const show=()=>{const m=A.sel;pad.visible=!!m;if(m){pad.position.set(m.x,.03,m.z+m.cz);pad.scale.set(m.hx*2+.3,m.hz*2+.3,1);pad.material.color.set(A.why?'#ff4d63':'#35c46a')}A.cb(A)};
 const put=(m,x,z)=>{const dx=x-m.x,dz=z-m.z;m.x=x;m.z=z;for(const o of m.objs){o.position.x+=dx;o.position.z+=dz}};
 A.select=m=>{A.sel=m;A.why='';show()};
 A.next=()=>{A.select(S.mv[(S.mv.indexOf(A.sel)+1)%S.mv.length])};
 /* try a move; it goes back if it doesn't fit. true = kept */
 A.move=(m,x,z)=>{const ox=m.x,oz=m.z,b=arrReach(S);put(m,x,z);const w=arrWhy(S,m,b);if(w){put(m,ox,oz);A.sel=m;A.why='';show();return w}A.sel=m;A.why='';show();return''};
 /* put every piece where a saved layout says ({} = the original room), and read the layout back */
 A.load=l=>{for(const m of S.mv){const q=l[m.id];put(m,q?q[0]:m.x0,q?q[1]:m.z0)}A.select(null)};
 A.lay=()=>{const l={};for(const m of S.mv)if(m.x!==m.x0||m.z!==m.z0)l[m.id]=[+m.x.toFixed(3),+m.z.toFixed(3)];return l};
 const down=e=>{if(A.drag||!aim(e))return;const h=ray.intersectObjects(S.mv.flatMap(m=>m.objs),true)[0];let m=null;if(h){for(let q=h.object;q&&!m;q=q.parent)m=S.mv.find(k=>k.objs.includes(q))}
  if(!m){let bd=.8;for(const k of S.mv){const d=Math.hypot(k.x-hitP.x,k.z+k.cz-hitP.z);if(d<bd){bd=d;m=k}}}
  if(!m){A.select(null);return}e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}A.drag={id:e.pointerId,m,ox:hitP.x-m.x,oz:hitP.z-m.z,x:m.x,z:m.z,base:arrReach(S)};A.select(m)};
 const mv=e=>{const d=A.drag;if(!d||e.pointerId!==d.id||!aim(e))return;const [W,D]=S.venue.size,sn=v=>Math.round(v*8)/8,x=sn(clamp(hitP.x-d.ox,-W/2,W/2)),z=sn(clamp(hitP.z-d.oz,-D/2,D/2));if(x===d.m.x&&z===d.m.z)return;put(d.m,x,z);A.why=arrWhy(S,d.m,d.base);show()};
 const up=e=>{const d=A.drag;if(!d||e.pointerId!==d.id)return;A.drag=null;const w=e.type==='pointercancel'?'':A.why,moved=d.m.x!==d.x||d.m.z!==d.z;if(A.why||e.type==='pointercancel'){put(d.m,d.x,d.z);A.why='';show();if(w)A.cb(A,{bad:w});return}show();if(moved)A.cb(A,{id:d.m.id,from:[d.x,d.z],to:[d.m.x,d.m.z]})};
 el.addEventListener('pointerdown',down);el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 A.off=()=>{el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);S.world.remove(pad);pad.geometry.dispose();pad.material.dispose()};
 S.scene.background=new T.Color('#ffe3ea');S.resize();show();return A}
function arrStop(S){if(!S||!S.arr)return;S.arr.off();S.arr=null;S.key='';S.resize()}

const cmi=c=>RIG.ready?Math.floor(((c.id||Math.random())*1e6)%RIG.models.length):null;
const Diner3D={
 VENUES,VKEY,PROPS,makePerson,
 init(host,opt){const S=create(host,opt);this.S=S;return this},
 setVenue(vi,th,tables){const S=this.S;const changed=S.build(vi,th,tables);if(changed){this.spawnStaff();this.restoreSeated()}return changed},
 spawnStaff(){const S=this.S,o=S.opt;S.staff.forEach(p=>removePerson(S,p));S.staff=[];if(S.me)removePerson(S,S.me);
  const looks=o.staffLooks();looks.forEach((l,i)=>{const p=addPerson(S,l,{role:'staff',speed:1.6,apron:o.accent(),mi:RIG.ready?(RIG.models.length-1-i*3+RIG.models.length*4)%RIG.models.length:null});p.pos=S.idle[i%S.idle.length].slice();p.home=p.pos.slice();p.pose='wipe';S.staff.push(p)});
  const pm=o.playerModel?o.playerModel():-1;const me=addPerson(S,o.playerLook(),{role:'me',speed:1.9,badge:1,scarf:'#ffc53d',mi:rigOK(pm)?pm:null});me.pos=[S.passPt[0]-.4,S.passPt[1]+1.9];me.home=me.pos.slice();S.me=me},
 restoreSeated(){const S=this.S,seats=S.opt.seats();seats.forEach((s,i)=>{if(s.cust&&s.st!=='arrive'&&s.st!=='angry'&&S.slots[i])this.seatNow(i,s.cust)})},
 seatNow(i,c){const S=this.S,sl=S.slots[i];if(!sl)return;const p=addPerson(S,c.l,{kid:c.type==='kid',mi:cmi(c)});p.seat=i;p.pos=sl.seat.slice();p.face=sl.face;p.pose='sit';p.v.root.rotation.y=sl.face;p.sitY=sl.seatY;S.seated[i]=p;return p},
 arrive(i,c,cb){const S=this.S,sl=S.slots[i];if(!sl){cb&&cb();return}if(S.seated[i])removePerson(S,S.seated[i]);const p=addPerson(S,c.l,{kid:c.type==='kid',speed:1.25,mi:cmi(c)});p.pos=S.doorOut.slice();p.seat=i;S.seated[i]=p;p.mood='h';
  goTo(S,p,S.hostPt,()=>{p.pose='idle';p.wait=.7;p.after=()=>goTo(S,p,sl.stand,()=>{p.sitting=0;p.pose='sit';p.face=sl.face;p.pos=sl.seat.slice();p.sitY=sl.seatY;cb&&cb()})})},
 leave(i,c,mood){const S=this.S,p=S.seated[i];S.seated[i]=null;S.plates[i]&&(S.world.remove(S.plates[i]),S.plates[i]=null);if(!p)return;holdItem(p,null);p.menuHeld=null;const sl=S.slots[i];p.v.mood=mood==='s'?'s':'h';p.pose=mood==='s'?'arms_crossed':'idle';p.seat=-1;p.pos=sl?sl.stand.slice():p.pos;
  p.wait=mood==='s'?.9:.3;p.after=()=>goTo(S,p,S.doorIn,()=>goTo(S,p,S.doorOut,()=>{p.gone=1}))},
 task(who,i,kind){const S=this.S,sl=S.slots[i];if(!sl)return;if(who==='me'&&S.me&&S.me.player)return;let p=who==='me'?S.me:(typeof who==='number'?S.staff[who]:null);
  if(!p||p.task){const free=S.staff.filter(x=>!x.task);p=who==='me'&&S.me&&!S.me.task?S.me:free[0]||p}if(!p)return;
  S.ordering=S.ordering||{};S.serving=S.serving||{};if(p.ti!=null){S.ordering[p.ti]=0;S.serving[p.ti]=0}p.ti=i;p.wait=0;p.after=null;p.carry=0;
  const back=()=>{holdItem(p,null);goTo(S,p,p.home,()=>{p.task=null;p.pose=p.role==='staff'?'wipe':'idle'})};p.task=kind;
  if(kind==='order'){S.ordering=S.ordering||{};S.ordering[i]=1;goTo(S,p,sl.stand,()=>{p.pose='write';holdItem(p,noteMesh());p.faceTo=sl.seat;p.wait=1;p.after=()=>{S.ordering[i]=0;goTo(S,p,S.passPt,()=>{p.wait=.3;p.after=back})}})}
  else if(kind==='serve'){S.serving=S.serving||{};S.serving[i]=1;goTo(S,p,S.passPt,()=>{const dish=S.opt.dish(i);holdItem(p,dish?foodMesh(dish):null);p.carry=1;p.wait=.25;p.after=()=>goTo(S,p,sl.stand,()=>{p.carry=0;p.pose='place';p.faceTo=sl.seat;holdItem(p,null);S.serving[i]=0;p.wait=.5;p.after=back})})}
  else{goTo(S,p,sl.stand,()=>{p.pose='place';p.faceTo=sl.seat;p.wait=.6;p.after=back})}},
 frame(dt,noRender){const S=this.S;if(!S.venue)return;if(S.arr)S.arr.tick();S.t+=dt;const t=S.t,seats=S.opt.seats(),rm=S.opt.reduced();
 if(S.motes){S.motes.visible=!rm;if(!rm){const a=S.motes.geometry.attributes.position,P=a.array,[vw,vd]=S.venue?S.venue.size:[10,8];for(let i=0;i<P.length;i+=3){P[i]+=Math.sin(t*.3+i)*.0015;P[i+1]+=.0025+Math.sin(t*.5+i*1.7)*.001;P[i+2]+=Math.cos(t*.25+i)*.0015;if(P[i+1]>3.4){P[i+1]=.3;P[i]=(Math.random()-.5)*vw*.9;P[i+2]=(Math.random()-.5)*vd*.9}}a.needsUpdate=true}}
  // seated customers pose from game state; plates appear when food is on the table
  seats.forEach((s,i)=>{const p=S.seated[i];if(!p||p.path.length||p.wait>0||p.pose==='walk')return;if(p.seat!==i||p.pos[0]!==S.slots[i].seat[0])return;
   const low=(s.st==='wait'||s.st==='ready')&&s.pm&&s.pl/s.pm<.35;
   p.v.mood=s.st==='angry'||low?'s':s.st==='eat'?'h':s.st==='cook'?'o':'h';
   const vb=S.vk;p.pose=s.st==='wait'?(S.ordering&&S.ordering[i]?'sit_chat':(Math.sin(t*.8+i)>(vb==='rooftop'?.2:.55)?(vb==='rooftop'?'sit_chat':'sit_wave'):'sit_menu')):s.st==='cook'&&vb==='beach'?'sit_eat':s.st==='eat'&&!(S.serving&&S.serving[i])?'sit_eat':s.st==='pay'?'sit_pay':s.st==='cook'?'sit_chat':'sit';
   const wantHold=s.st==='wait'&&!(S.ordering&&S.ordering[i])?'menu':s.st==='cook'&&S.vk==='beach'?'drink':null;if(wantHold!==(p.menuHeld||null)){holdItem(p,wantHold==='menu'?menuMesh():wantHold==='drink'?drinkMesh():null);p.menuHeld=wantHold}
   const want=s.st==='eat'&&!(S.serving&&S.serving[i])?S.opt.dish(i):null;const pl=S.plates[i];
   if(want&&(!pl||pl.userData.k!==want)){if(pl)S.world.remove(pl);const m=foodMesh(want);m.userData.k=want;const tt=S.slots[i].tableTop;m.position.set(tt[0],tt[2],tt[1]+(S.slots[i].counter?0:.12));S.world.add(m);S.plates[i]=m}
   else if(!want&&pl){S.world.remove(pl);S.plates[i]=null}});
  if(!rm){const big=S.vk==='noodle';S.plates.forEach(pl=>pl&&steamTick(pl,t,big))}
  // move everyone
  for(const p of S.people.slice()){if(p.gone){removePerson(S,p);continue}
   if(p.player){walkMove(S,p,dt)}
   else if(p.wait>0){p.wait-=dt;if(p.wait<=0&&p.after){const f=p.after;p.after=null;f()}}
   else if(p.path.length){const tg=p.path[0];const dx=tg[0]-p.pos[0],dz=tg[1]-p.pos[1],d=Math.hypot(dx,dz);
    // give way to people right in front
    let slow=1;for(const q of S.people){if(q===p||q.pose.startsWith('sit'))continue;const ox=q.pos[0]-p.pos[0],oz=q.pos[1]-p.pos[1],od=Math.hypot(ox,oz);if(od<.5&&od>0&&(ox*dx+oz*dz)/(od*d+1e-6)>.6){slow=q.path.length?.35:.6;p.pos[0]-=oz/od*dt*.4;p.pos[1]+=ox/od*dt*.4}}
    const st=Math.min(d,p.speed*dt*slow);if(d>1e-4){p.pos[0]+=dx/d*st;p.pos[1]+=dz/d*st;p.face=Math.atan2(dx,dz)}if(d<.06){p.path.shift();if(!p.path.length&&p.then){const f=p.then;p.then=null;f()}}
    p.pose=p.carry?'carry':'walk'}
   else if(!p.player&&(p.pose==='walk'||p.pose==='carry'))p.pose='idle';
   if(p.faceTo&&!p.path.length){p.face=Math.atan2(p.faceTo[0]-p.pos[0],p.faceTo[1]-p.pos[1]);if(p.wait<=0)p.faceTo=null}
   const r=p.v.root;r.position.x=p.pos[0];r.position.z=p.pos[1];r.position.y=p.v.rig?0:p.pose.startsWith('sit')?(p.sitY||.5)-.5+.02:0;r.rotation.y=angLerp(r.rotation.y,p.face,1-Math.pow(.0001,dt));
   const spd=p.path.length?p.speed:(p.mv||0);if(p.v.rig)animateRig(p,p.pose,dt,t,spd);else animate(p.v,p.pose,dt,t,spd)}
  // ambient motion: calm and cheap
  if(!rm)for(const a of S.amb){const u=a.userData;if(u.sway)u.sway.rotation.z=Math.sin(t*.9+a.position.x)*.05;if(u.spin)u.spin.rotation.y+=dt*1.6;if(u.glow)u.glow.material.emissiveIntensity=1.1+.25*Math.sin(t*3.1)+.1*Math.sin(t*7.3);if(u.bulbs)u.bulbs.forEach((b,i)=>b.material.emissiveIntensity=.8+.3*Math.sin(t*1.3+i));if(u.scroll)u.scroll.offset.x=(t*.01)%1;if(u.swing)a.rotation.z=Math.sin(t*.8+a.position.x)*.06}
  if(S.W)walkCam(S,dt);
  if(!noRender)S.R.render(S.scene,S.W?S.W.cam:S.cam)},
 /* screen position above a table, for the order bubbles (CSS pixels inside the host) */
 anchor(i,h=1.95){const S=this.S,sl=S.slots[i];if(!sl)return null;const v=new T.Vector3(sl.seat[0],h,sl.seat[1]+.2).project(S.W?S.W.cam:S.cam);const w=S.host.clientWidth,hh=S.host.clientHeight;return[(v.x+1)/2*w,(1-v.y)/2*hh,v.z]},
 has(i){return!!this.S.slots[i]},
 loadModels(list,cb){loadModels(list,cb)},
 get modelsReady(){return RIG.ready},
 rebuild(){if(this.S)this.S.key=''},
 arrange:{start:cb=>arrStart(Diner3D.S,cb),stop(){arrStop(Diner3D.S)}},
 walk:{start(o){phoneLoad();return walkStart(Diner3D.S,o||{})},stop(cb,now){const S=Diner3D.S;if(S&&S.W){walkPhone(S,false);if(now)S.W.rm=true}walkStop(S,cb)},phone(on){walkPhone(Diner3D.S,on)},get on(){const S=Diner3D.S;return!!(S&&S.W)},input(k,v){const S=Diner3D.S;if(S&&S.W)S.W.in[k]=v},look(dx,dy){const S=Diner3D.S;if(S&&S.W&&S.W.mode==='walk'){S.W.yaw-=dx*.005;S.W.pitch=clamp(S.W.pitch+dy*.004,.15,1.15)}},zoom(d){const S=Diner3D.S;if(S&&S.W)S.W.dist=clamp(S.W.dist+d,2.2,7)},near(){return walkNear(Diner3D.S)},hold(dish){const S=Diner3D.S;if(!S||!S.me)return;if(dish==='raw'){const g=new T.Group();[['#e8453c',-.04],['#7cc242',.04],['#ffd23f',0]].forEach(([c,x],i)=>{const v=mesh(sph(.045,8,6),mat(c));v.position.set(x,i*.03,0);g.add(v)});holdItem(S.me,g)}else if(dish==='cooked'){holdItem(S.me,mesh(cyl(.11,.11,.04,16),mat('#7a4a2a')))}else holdItem(S.me,dish?foodMesh(dish):null)},
 cook(si,f){const S=Diner3D.S;if(!S||!S.W)return;const st=S.W.st[si];if(!st||!st.food)return;const fd=st.food,gl=st.glow;fd.visible=f!=null;if(gl)gl.material.emissiveIntensity=f!=null?.8+.25*Math.sin(S.t*9):(st.key==='oven'?.15:.25);if(f!=null){const c=f<1?new T.Color(st.raw).lerp(new T.Color(st.done),f):new T.Color(st.done).lerp(new T.Color(st.burnt),Math.min(1,(f-1)/.5));fd.material.color.copy(c);if(st.key==='grill')fd.rotation.y+=.002}},cheer(){const S=Diner3D.S;if(S&&S.me){S.me.pose='place';S.me.cheerT=.6}}},
 snap(){const S=this.S;if(!S||!S.venue)return null;S.R.render(S.scene,S.W?S.W.cam:S.cam);return S.R.domElement.toDataURL('image/png')},
 dispose(){const S=this.S;if(!S)return;S.R.dispose();S.R.domElement.remove();this.S=null}};
Diner3D.lib={UXL,setT(){T=root.THREE},useMats(c){MC=c||MC0},get T(){return T},geo,mat,mesh,rbox,sph,cyl,box,canvasTex,blob,shade,makePerson,animate,makeRigged,animateRig,RIG,rigOK,prepModel,charGLTF,charBlock,portrait,figure,Grid,PROPS,planks,hashStr,clamp,lerp,angLerp,foodMesh,noteMesh,menuMesh,loadModels};
root.Diner3D=Diner3D;
})(typeof window!=='undefined'?window:globalThis);
