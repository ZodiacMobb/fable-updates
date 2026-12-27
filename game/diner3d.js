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
const GC={};let MC={__d:1};const MC0=MC;
function geo(k,f){return GC[k]||(GC[k]=f())}
/*<fin>*/
/* ---------- finishes: what a surface is made of ----------
   Every plain color gets one: how rough it is, how unevenly it catches the light, its small bumps, and wear in the color.
   rough, uneven sheen, wear in the color, bump, detail per meter, soft edge (fuzz), grain (long fibers), metal, reflections */
const FINS={cloth:[.96,.03,.13,.55,10,.55,0,0,.2],knit:[1,.02,.16,.8,6,.7,0,0,.15],fur:[1,.02,.14,.5,5,.6,0,0,.15],leather:[.56,.17,.12,.35,6,.05,0,0,.5],wood:[.6,.17,.3,.16,1.5,0,1,0,.45],paint:[.7,.12,.09,.1,2.2,0,0,0,.4],enamel:[.42,.1,.045,.03,1.6,0,0,0,.6],ceramic:[.24,.07,.03,0,1.4,0,0,0,.8],plaster:[.95,.04,.1,.22,1.6,0,0,0,.2],stone:[.86,.1,.2,.4,1.8,0,0,0,.3],plant:[.72,.14,.2,.25,3.5,.15,0,0,.35],rubber:[.92,.06,.1,.2,5,0,0,0,.2],steel:[.4,.16,.08,.05,2.4,0,.6,.85,1],brass:[.36,.17,.14,.05,2.4,0,0,.85,1],food:[.62,.16,.14,.2,7,.1,0,0,.4],person:[.62,.05,.03,.06,7,.22,0,0,.35]};
let FCTX='',FTEX=null;const inFin=(f,fn)=>(...a)=>{const p=FCTX;FCTX=f;try{return fn(...a)}finally{FCTX=p}};
function finOf(c,o){if(o.fin)return o.fin;if(o.transparent||o.alphaTest||o.map||o.vertexColors||o.flatShading)return'';const k=new T.Color(c),h={};k.getHSL(h);const H=h.h*360,Sa=h.s,Li=h.l;
 if((o.metalness||0)>=.3)return H>22&&H<62&&Sa>.3?'brass':'steel';if(FCTX==='person'||FCTX==='food'||FCTX==='fur')return FCTX;if(o.emissive&&(o.emissiveIntensity??1)>.3)return'';if(o.roughness!=null&&o.roughness<.2)return'ceramic';
 if(H>=10&&H<=44&&Sa>.16&&Sa<.72&&Li>.12&&Li<.7&&!(FCTX==='cloth'&&Li>.55))return'wood';if(FCTX)return FCTX;if(H>78&&H<168&&Sa>.18&&Li>.2&&Li<.72)return'plant';if(Li<.2)return'rubber';if(Li>.86&&Sa<.7)return'enamel';return'paint'}
function finTex(){return FTEX||(FTEX=(()=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,N=256,d=new Uint8Array(N*N*4),lay=(n,seed)=>{const g=[];for(let i=0;i<n*n;i++)g.push(r());return(x,y)=>{x=x/N*n;y=y/N*n;const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>g[(j%n)*n+i%n];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v}},A=[lay(8),lay(16),lay(32)],B=[lay(64),lay(128)];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,big=A[0](x,y)*.5+A[1](x,y)*.3+A[2](x,y)*.2,sm=B[0](x,y)*.45+B[1](x,y)*.35+r()*.2,wv=.5+.25*Math.sin(x/N*Math.PI*2*64)*Math.cos(y/N*Math.PI*2*32)+.25*Math.cos(x/N*Math.PI*2*32)*Math.sin(y/N*Math.PI*2*64);d[i]=Math.max(0,Math.min(255,(big-.5)*430+128));d[i+1]=Math.max(0,Math.min(255,(sm-.5)*330+128));d[i+2]=wv*255;d[i+3]=255}
 const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})())}
/* baked: the finish is painted on the corners, so many surfaces can share one mesh */
function finish(m,f,baked){const v=FINS[f]||FINS.paint;m.userData.fin=f;const u={fT:{value:finTex()},fA:{value:new T.Vector4(v[1],v[2],v[3],v[4])},fB:{value:new T.Vector4(v[0],v[7],v[5],v[6])}};if(!baked){m.roughness=v[0];if(v[7])m.metalness=v[7];m.envMapIntensity=v[8]}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 fP;varying vec3 fN;\n'+(baked?'attribute vec4 finA;attribute vec4 finB;varying vec4 vA;varying vec4 vB;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fP=position;fN=normal;'+(baked?'vA=finA*vec4(1.,1.,1.,12.);vB=finB;':''));
  s.fragmentShader='uniform sampler2D fT;varying vec3 fP;varying vec3 fN;\n'+(baked?'varying vec4 vA;varying vec4 vB;\n':'uniform vec4 fA;uniform vec4 fB;\n')+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec4 A=${baked?'vA':'fA'},B=${baked?'vB':'fB'};vec3 an=abs(fN);vec2 q=an.y>an.x&&an.y>an.z?fP.xz:an.x>an.z?fP.zy:fP.xy;
 float K=A.w;vec2 st=mix(vec2(1.),vec2(.14,1.6),step(.5,B.w));vec3 big=texture2D(fT,q*K*.16*st+.37).rgb,sml=texture2D(fT,q*K*.55*st).rgb;float n1=big.r-.5,n2=sml.g-.5,wv=(sml.b-.5)*step(.3,B.z);
 float w=B.w>.5?.5*n1+.95*(texture2D(fT,q*K*vec2(.05,.75)+.11).r-.5):n1*.75+n2*.55;diffuseColor.rgb*=1.+A.y*(w+wv*.35)*1.7;
 ${baked?'roughnessFactor=B.x;metalnessFactor=B.y;':''}roughnessFactor=clamp(roughnessFactor+A.x*(n1*1.7+n2*.5),.07,1.);
 float hh=(n2+wv*1.2)*A.z*.0042/max(.6,K*.2);vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float fd=1.-smoothstep(.004,.016,length(px)+length(py));vec3 ra=cross(py,normal),rb=cross(normal,px);float dt=dot(px,ra)*faceDirection;vec3 gd=sign(dt)*(dFdx(hh)*ra+dFdy(hh)*rb);normal=normalize(mix(normal,abs(dt)*normal-gd*4.,fd*step(.001,A.z))+normal*1e-5);
 float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);diffuseColor.rgb*=1.+B.z*rm*1.3;}`)};m.customProgramCacheKey=()=>baked?'finB':'fin';return m}
const finVals=f=>{const v=FINS[f]||FINS.paint;return[[v[1],v[2],v[3],Math.min(1,v[4]/12)],[v[0],v[7],Math.min(1,v[5]),v[6]]]};
/* a soft room for things to reflect, once for each screen */
function roomEnv(R,top='#fff4e6',low='#b3a2b8'){const pm=new T.PMREMGenerator(R),es=new T.Scene(),sky=new T.Mesh(new T.SphereGeometry(10,24,12),new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true})),g=sky.geometry,cA=new T.Color(top),cB=new T.Color(low),cols=[],pa=g.attributes.position;for(let i=0;i<pa.count;i++){const c=cB.clone().lerp(cA,(pa.getY(i)/10+1)/2);cols.push(c.r*.38,c.g*.38,c.b*.38)}g.setAttribute('color',new T.Float32BufferAttribute(cols,3));es.add(sky);for(const[x,y,z,w,h,c]of[[0,9,0,5,5,'#ffffff'],[8,3.5,2,2.4,4.6,'#fff0d2'],[8,3.5,-3,2.4,4.6,'#fff0d2'],[-7,5,-4,4,3,'#cfe4ff'],[0,-6,0,16,16,'#6a5148']]){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);es.add(p)}const t=pm.fromScene(es,.02).texture;pm.dispose();return t}
/*</fin>*/
function mat(c,o){o=o||{};const k=FCTX+c+JSON.stringify(o);if(MC[k])return MC[k];const f=finOf(c,o),q=Object.assign({color:c,roughness:.72,metalness:0,envMapIntensity:.35},o);delete q.fin;const m=MC[k]=new T.MeshStandardMaterial(q);/* our colors are written as screen colors: bring them most of the way to real light, so nothing looks chalky */if(MC.__d&&!q.map){m.color.lerp(m.color.clone().convertSRGBToLinear(),.62)}if(f)finish(m,f);return m}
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
function makePerson(look,pal,o={}){const FP=FCTX;FCTX='person';try{return makePerson1(look,pal,o)}finally{FCTX=FP}}
function makePerson1(look,pal,o={}){if(look&&(look.hs>54||look.fh>5))look={...look,hs:{55:0,56:15,57:9,58:43,59:22,60:24,61:43,62:9,63:1,64:8,65:6,66:13,67:43,68:14}[look.hs]??look.hs,fh:{6:4,7:3,8:2}[look.fh]??look.fh};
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
  else if(pose==='sit_wave'){P('Head',-.06,.15,-.08);P('Spine02',-.04,0,.05)}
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
function foodMesh(k){const FP=FCTX;FCTX='food';try{return foodMesh1(k)}finally{FCTX=FP}}
function foodMesh1(k){const g=new T.Group();const [kind,c]=FOODC[k]||['blob','#d8a060'];const plate=mesh(cyl(.13,.1,.02,20),mat('#ffffff',{roughness:.35}));g.add(plate);let f;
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
const RIG={poses:{},models:[],ready:false,loading:false,cbs:[]};
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)})}
async function loadModels(list,done){if(RIG.ready){done&&done(true);return}RIG.cbs.push(done);if(RIG.loading)return;RIG.loading=true;T=T||root.THREE;
 const fin=ok=>{RIG.ready=ok;const c=RIG.cbs;RIG.cbs=[];c.forEach(f=>f&&f(ok))};
 const lib=async f=>{try{await loadScript(f)}catch(e){await loadScript(HOME+f)}};try{if(!T.GLTFLoader)await lib('vendor/GLTFLoader.js');if(!T.SkeletonUtils)await lib('vendor/SkeletonUtils.js')}catch(e){console.warn('people: loader missing');fin(false);return}
 const L=new T.GLTFLoader();const out=[];
 await Promise.all((list||[]).map((m,i)=>new Promise(res=>{const get=(u,again)=>L.load(u,g=>{try{out[i]=prepModel(g,m)}catch(e){console.warn('model',m.file,e)}res()},undefined,()=>{if(again)get(HOME+m.file);else{console.warn('could not load',m.file);res()}});get(m.file,!/^(https?|blob|data):/.test(m.file))})));
 RIG.models=out.filter(Boolean);fin(RIG.models.length>0);loadKids()}
/* children are their own people, sculpted as children (tools/kids), never a grown-up made small */
RIG.kids=[];let KQ=null;function loadKids(){if(KQ)return KQ;const l=(root.FABLE_MODELS&&root.FABLE_MODELS.kids)||[];const L=new T.GLTFLoader(),one=(m,u,again)=>new Promise(res=>L.load(u,g=>{try{const M=prepModel(g,m);M.child=m;RIG.kids.push(M)}catch(e){console.warn('child',m.file,e)}res()},undefined,()=>again?one(m,HOME+m.file).then(res):res()));
 return KQ=l.reduce((q,m)=>q.then(()=>one(m,m.file,!/^(https?|blob|data):/.test(m.file))),Promise.resolve()).then(()=>{RIG.kids.sort((a,b)=>a.child.file<b.child.file?-1:1);RIG.kidsReady=RIG.kids.length>0})}
/* which child: the same seed is always the same child; a family's child takes after them (skin tone, boy or girl) */
function pickKid(o,mi){if(!RIG.kidsReady)return null;if(o.at!=null)return RIG.kids[o.at*5%RIG.kids.length];const h=hashStr('kid'+(o.seed!=null?o.seed:mi)),lum=c=>{const q=new T.Color(c);return q.r*.4+q.g*.4+q.b*.2};let l=RIG.kids;if(o.g!=null){const m=l.filter(k=>k.child.g===o.g);if(m.length)l=m}if(o.tone){const a=lum(o.tone);l=l.slice().sort((x,y)=>Math.abs(lum(x.child.tone)-a)-Math.abs(lum(y.child.tone)-a)).slice(0,2)}return l[Math.floor(h*l.length)%l.length]}
/*<fing>*/
/* The people models come with one bone for the whole hand. This finds the knuckles and the thumb in the mesh and gives
   each hand five more joints: two for the index side, two for the little-finger side, one for the thumb. */
function fingerize(sc){const out={};sc.updateMatrixWorld(true);sc.traverse(m=>{if(!m.isSkinnedMesh)return;const bs=m.skeleton.bones,G=m.geometry,pos=G.attributes.position,si=G.attributes.skinIndex,sw=G.attributes.skinWeight,gi=['getX','getY','getZ','getW'];let SI=null,SW=null;
 for(const S0 of['Left','Right']){const hi=bs.findIndex(b=>b.name===S0+'Hand'),fi=bs.findIndex(b=>b.name===S0+'ForeArm');if(hi<0||fi<0||bs[hi].children.some(c=>c.isBone))continue;const hb=bs[hi],M=m.skeleton.boneInverses[hi].clone().multiply(m.bindMatrix),V=[];
  for(let i=0;i<pos.count;i++){let w=0;for(let k=0;k<4;k++)if(si[gi[k]](i)===hi)w+=sw[gi[k]](i);if(w>.02)V.push({i,w,q:new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(M)})}
  const C=V.filter(v=>v.w>.5);if(C.length<60)continue;const fp=new T.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[fi].clone().invert()).applyMatrix4(m.skeleton.boneInverses[hi]);let f=fp.multiplyScalar(-1).normalize();
  for(let r=0;r<3;r++){const L=Math.max(...C.map(v=>v.q.dot(f))),c=new T.Vector3();let n=0;for(const v of C)if(v.q.dot(f)>L*.62){c.add(v.q);n++}f=c.divideScalar(n).normalize()}
  const L=Math.max(...C.map(v=>v.q.dot(f))),u=new T.Vector3(1,0,0);if(Math.abs(f.x)>.8)u.set(0,1,0);u.addScaledVector(f,-u.dot(f)).normalize();const w=f.clone().cross(u);let a=0,b=0,c=0,mu=0,mw=0,n=0;const D=C.filter(v=>v.q.dot(f)>L*.5);for(const v of D){mu+=v.q.dot(u);mw+=v.q.dot(w);n++}mu/=n;mw/=n;for(const v of D){const x=v.q.dot(u)-mu,y=v.q.dot(w)-mw;a+=x*x;b+=x*y;c+=y*y}
  const th=.5*Math.atan2(2*b,a-c),N=w.clone().multiplyScalar(Math.cos(th)).addScaledVector(u,-Math.sin(th)),hq=hb.getWorldQuaternion(new T.Quaternion()),X=hb.getWorldPosition(new T.Vector3()).x;if(N.clone().applyQuaternion(hq).dot(new T.Vector3(-Math.sign(X),-.35,0))<0)N.negate();const s=f.clone().cross(N).normalize();if(s.clone().applyQuaternion(hq).z<0)s.negate();
  /* where the joints sit, as shares of the hand's length: along, toward the thumb, toward the palm */
  const sm=(p,q,x)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)},A=v=>v.q.dot(f)/L,Bb=v=>v.q.dot(s)/L,Cc=v=>v.q.dot(N)/L,tip=C.filter(v=>A(v)>.77).map(Bb).sort((x,y)=>x-y),e1=tip[Math.floor(tip.length*.96)]||.22,e0=tip[Math.floor(tip.length*.04)]||-.22,mc=(p,q)=>{const z=C.filter(v=>A(v)>p&&A(v)<q&&Bb(v)<e1);return z.reduce((x,v)=>x+Cc(v),0)/Math.max(1,z.length)},c1=mc(.47,.6),c2=mc(.66,.78),at=(x,y,z)=>f.clone().multiplyScalar(x*L).addScaledVector(s,y*L).addScaledVector(N,z*L);
  const J={i1:at(.53,e1*.55,c1),i2:at(.73,e1*.55,c2),p1:at(.5,e0*.55,c1),p2:at(.67,e0*.55,c2),t1:at(.3,e1*.85,mc(.2,.4)+.05)},K=S0[0],ids={},nb=bs.slice(),nv=m.skeleton.boneInverses.map(x=>x.clone()),mk=(n,par,rel)=>{const b=new T.Bone();b.name='fg'+K+n;b.position.copy(J[n]);if(rel)b.position.sub(J[rel]);par.add(b);ids[n]=nb.length;nb.push(b);nv.push(new T.Matrix4().makeTranslation(-J[n].x,-J[n].y,-J[n].z).multiply(m.skeleton.boneInverses[hi]));return b};
  const i1=mk('i1',hb),p1=mk('p1',hb);mk('i2',i1,'i1');mk('p2',p1,'p1');mk('t1',hb);
  if(!SI){SI=new Uint16Array(pos.count*4);SW=new Float32Array(pos.count*4);for(let i=0;i<pos.count;i++)for(let k=0;k<4;k++){SI[i*4+k]=si[gi[k]](i);SW[i*4+k]=sw[gi[k]](i)}}
  for(const v of V){const a=A(v),b=Bb(v),c=Cc(v),th=sm(e1+.005,e1+.06,b)*sm(.2,.36,a)*(1-sm(.72,.78,a))*sm(-.06,0,c),fg=sm(.46,.6,a)*(1-th),k2=sm(.65,.77,a),t=sm(e0*.75,e1*.75,b),W=[];for(let k=0;k<4;k++){const q=SI[v.i*4+k],x=SW[v.i*4+k];if(x>0&&q!==hi)W.push([q,x])}
   W.push([hi,v.w*(1-fg-th)],[ids.t1,v.w*th],[ids.i1,v.w*fg*(1-k2)*t],[ids.p1,v.w*fg*(1-k2)*(1-t)],[ids.i2,v.w*fg*k2*t],[ids.p2,v.w*fg*k2*(1-t)]);W.sort((x,y)=>y[1]-x[1]);const Z=W.slice(0,4),sum=Z.reduce((x,y)=>x+y[1],0)||1;for(let k=0;k<4;k++){SI[v.i*4+k]=Z[k][1]>0?Z[k][0]:0;SW[v.i*4+k]=Math.max(0,Z[k][1])/sum}}
  m.bind(new T.Skeleton(nb,nv),m.bindMatrix.clone());bs.length=0;bs.push(...nb);out[K]={f:f.clone(),n:N.clone(),s:s.clone()}
 }
 if(SI){G.setAttribute('skinIndex',new T.BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.BufferAttribute(SW,4))}
});return out}
/* what each hand is doing: c = curl of index side, little-finger side and thumb; p = which way the palm faces; f = where the
   fingers point (left out: along the forearm). Written for a left hand: +x is away from the body, y up, z forward. */
const HOLD={c:[1.05,1.25,.9],p:[-.75,-.5,.1]},FLAT={c:[.1,.16,.1],p:[-.1,-1,.05],f:[-.22,-.08,1]},LAP={c:[.3,.42,.25],p:[-.12,-1,-.1],f:[-.3,-.3,1]},CUP={c:[.6,.68,.7],p:[-.9,.05,.35],f:[-.45,.15,1]};
function handSpec(pose,k,t,ph,h){const R=k==='R';switch(pose){
 case'walk':return{c:[.42,.62,.3],p:[-1,-.05,-.12]};case'run':return{c:[1.05,1.15,.8],p:[-1,-.1,-.05]};
 case'sit':return LAP;case'sit_wave':case'wave':return R?{c:[.04,.08,.05],p:[-.1,.05,1],f:[.05,1,.05]}:LAP;
 case'sit_chat':return h&&h.t&&h.t[1]>-.34?{c:[.22,.42,.2],p:[-.65,.55,.2],f:[-.25,.18,1]}:LAP;
 case'sit_eat':return h&&h.t&&h.t[1]>-.25&&!R?CUP:R?HOLD:{c:[.34,.46,.3],p:[-.35,-1,0],f:[-.45,-.12,1]};
 case'sit_menu':return{c:[.7,.75,.55],p:[-.55,.35,-.5],f:[-.45,.55,.7]};case'texting':case'sit_game':return{c:[.8,.95,.45],p:[-.55,.7,-.25],f:[-.55,.35,.8]};
 case'phone':return R?{c:[.85,.8,.5],p:[-1,.05,-.1],f:[-.05,1,-.12]}:{c:[.4,.6,.3]};
 case'write':return R?{c:[1.1,1.25,.95],p:[-.6,-.8,0]}:FLAT;case'wipe':return FLAT;case'pet':return R?FLAT:{c:[.45,.55,.3],p:[-.2,-1,0]};
 case'cook':return R?HOLD:{c:[1.1,1.2,.85],p:[-.3,-1,0]};case'place':case'carry':return{c:[.45,.5,.3],p:[-.7,.7,0],f:[-.35,.1,1]};
 case'sit_drive':return{c:[1.15,1.2,.9],p:[-.35,-.5,.8]};case'sit_pay':return R?{c:[.7,.9,.7],p:[-.8,-.3,.1]}:LAP;
 case'arms_crossed':return R?{c:[.5,.75,.3],p:[-.35,-.1,-1],f:[-.8,.12,-.62]}:{c:[.6,.9,.4],p:[-.3,.05,-1],f:[-.7,.3,-.68]};case'cheer':case'sit_cheer':return{c:[.12,.2,.1],p:[-.3,.1,1]};
 case'lie':return{c:[.35,.5,.3]}}return{c:[.4,.62,.32]}}
const HQ={};
function liveHands(g,p,pose,t,dt,md){const F0=g.fg;if(!F0)return;if(!HQ.a)for(const k of'abcdef')HQ[k]=new T.Quaternion(),HQ[k+'v']=new T.Vector3();const root=p.v.root,ph=p.v.phase,B=g.B,rq=root.getWorldQuaternion(HQ.a),ir=HQ.b.copy(rq).invert();
 for(const k of['L','R']){const I=F0[k],s=k==='L'?'Left':'Right',m=k==='L'?1:-1,H=B[s+'Hand'],E=B[s+'ForeArm'];if(!I||!H||!E)continue;const o=g.wr[k],h=g.hs&&g.hs[k],S0=md&&md.palm&&md.palm[k]||handSpec(pose,k,t,ph,h&&h.w>.4?h:null);
  E.updateWorldMatrix(true,true);const ew=E.getWorldPosition(HQ.av),a=H.getWorldPosition(HQ.bv).sub(ew).normalize(),eq=E.getWorldQuaternion(HQ.c),hq=H.getWorldQuaternion(HQ.d);
  /* fingers: where they want to point, never bent further than a wrist goes */const pf=HQ.cv.copy(a);pf.y-=.16*(1-Math.abs(a.y));pf.normalize();if(S0.f){const d=HQ.dv.set(S0.f[0]*m,S0.f[1],S0.f[2]).normalize().applyQuaternion(rq),an=a.angleTo(d),lim=.95;pf.copy(a).lerp(d,an<1e-3?1:Math.min(1,lim/an*.85)).normalize()}
  const P=S0.p||[-.92,-.12,-.36],pn=HQ.ev.set(P[0]*m,P[1],P[2]).applyQuaternion(rq);pn.addScaledVector(pf,-pn.dot(pf));if(pn.lengthSq()<.02)pn.copy(I.n).applyQuaternion(hq).addScaledVector(pf,0);pn.normalize();
  const bw=new T.Matrix4().makeBasis(pf,pn,HQ.fv.copy(pf).cross(pn)),q=HQ.e.setFromRotationMatrix(bw).multiply(I.iq);
  /* the wrist follows a beat behind the arm, so it trails and settles */q.premultiply(ir);if(!o.q)o.q=q.clone();else o.q.slerp(q,1-Math.exp(-dt*(pose==='walk'||pose==='run'?13:9)));q.copy(o.q).premultiply(rq);
  /* half of the turn happens in the forearm, as in a real arm */const n0=HQ.dv.copy(I.n).applyQuaternion(hq),n1=HQ.ev.copy(I.n).applyQuaternion(q);n0.addScaledVector(a,-n0.dot(a)).normalize();n1.addScaledVector(a,-n1.dot(a)).normalize();let th=Math.atan2(HQ.fv.copy(n0).cross(n1).dot(a),n0.dot(n1));o.th=o.th==null?th:o.th+Math.atan2(Math.sin(th-o.th),Math.cos(th-o.th))*(1-Math.exp(-dt*12));const tw=clamp(o.th*.5,-.8,.8);
  const e2=HQ.f.setFromAxisAngle(a,tw).multiply(eq);E.parent.getWorldQuaternion(HQ.c);E.quaternion.copy(HQ.c.invert().multiply(e2));e2.setFromAxisAngle(a,tw).multiply(E.parent.getWorldQuaternion(HQ.c).multiply(E.quaternion).premultiply(HQ.d.setFromAxisAngle(a,-tw)));H.quaternion.copy(e2.invert().multiply(q));
  /* fingers never quite hold still */const c=S0.c,G=I.b;if(G)for(let i=0;i<3;i++){const to=c[i]+.055*Math.sin(t*(.7+i*.23)+ph*3+i*2+m)+(pose==='texting'&&i===2?.28*Math.max(0,Math.sin(t*11+m+ph)):0);o.c[i]+=(to-o.c[i])*(1-Math.exp(-dt*(i===2?9:7+i)))}
  if(G){G.i1.quaternion.setFromAxisAngle(I.cx,o.c[0]*.85);G.i2.quaternion.setFromAxisAngle(I.cx,o.c[0]*1.05);G.p1.quaternion.setFromAxisAngle(I.cx,o.c[1]*.9);G.p2.quaternion.setFromAxisAngle(I.cx,o.c[1]*1.05);G.t1.quaternion.setFromAxisAngle(I.tx,o.c[2]*.62)}
 }root.updateMatrixWorld(true)}
/*</fing>*/
function prepModel(g,m){const sc=g.scene;/* small models keep bone shares as bytes; spell them out so every step reads them the same way */sc.traverse(o=>{const w=o.isSkinnedMesh&&o.geometry.attributes.skinWeight;if(w&&w.normalized){const n=w.count,f=new Float32Array(n*4),k=w.array instanceof Uint16Array?65535:255;for(let i=0;i<n;i++){f[i*4]=w.getX(i)/k;f[i*4+1]=w.getY(i)/k;f[i*4+2]=w.getZ(i)/k;f[i*4+3]=w.getW(i)/k}o.geometry.setAttribute('skinWeight',new T.BufferAttribute(f,4))}});sc.updateMatrixWorld(true);let hips=null;sc.traverse(o=>{if(o.isBone&&/hips/i.test(o.name)&&!hips)hips=o});if(!hips)throw new Error('no Hips bone');
 const box=new T.Box3();const v=new T.Vector3();sc.traverse(o=>{if(o.isSkinnedMesh){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=7){v.fromBufferAttribute(pa,i);o.boneTransform?o.boneTransform(i,v):0;v.applyMatrix4(o.matrixWorld);box.expandByPoint(v)}}});
 const h=box.max.y-box.min.y||1.7;const walk=g.animations.find(a=>new RegExp(m.walk||'walk','i').test(a.name))||g.animations[0];
 const run=g.animations.find(a=>/run/i.test(a.name)&&a!==walk);let bob=null;if(run){const q=run.tracks.find(t=>/hips\.position$/i.test(t.name));if(q)bob={t:Array.from(q.times),v:Array.from(q.values)}}
 for(const c of[walk,run])if(c)c.tracks=c.tracks.filter(t=>!/hips\.(position|scale)$/i.test(t.name)&&!/\.scale$/.test(t.name));
 /* how wide the hips and trousers are, so hanging hands stay outside them */let hipx=0;sc.traverse(o=>{if(!o.isSkinnedMesh)return;const G=o.geometry.attributes,I=o.skeleton.bones.map(b=>/hips|upleg/i.test(b.name)),q=new T.Vector3();for(let i=0;i<G.position.count;i++){if(!I[G.skinIndex.getX(i)])continue;q.fromBufferAttribute(G.position,i);o.boneTransform(i,q);q.applyMatrix4(o.matrixWorld);const y=(q.y-box.min.y)/h;if(y>.4&&y<.53)hipx=Math.max(hipx,Math.abs(q.x-(box.min.x+box.max.x)/2))}});
 let fg=null;try{fg=fingerize(sc)}catch(e){console.warn('fingers off:',e)}
 return{scene:sc,h,minY:box.min.y,walk,run,bob,meta:m,fg,hipx}}
const ARMB=['LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand'];
/* the same person in other clothes: one or two dye windows a model (hue from, hue to, least saturation), moved to a new hue. skin and hair sit outside them */
const DYE=[[43,82,.45],[165,215,.4,318,356,.6],[338,364,.72],[200,232,.5],[205,236,.5],[250,284,.35,166,200,.45],[205,236,.5],[245,284,.12],[78,150,.08],[52,82,.4],[21,34,.86],[168,197,.5,334,362,.35]],DYEC=[[8,.88,.95],[42,.95,1],[148,.72,.8],[186,.85,.85],[218,.8,.85],[266,.62,.9],[332,.78,.95],[96,.55,.75]];
function dye(m,mi,v){const w=DYE[mi];if(!w||!v)return;const mid=((w[0]+w[1])/2)%360,far=c=>Math.min(Math.abs(c[0]-mid),360-Math.abs(c[0]-mid))>38,C=DYEC.filter(far),c=C[(v*3+mi)%C.length],u={dA:{value:new T.Vector4(w[0]/360,w[1]/360,w[2],mid/360)},dB:{value:new T.Vector4((w[3]||9*360)/360,(w[4]||9*360)/360,w[5]||2,((w[3]+w[4])/2||0)/360)},dC:{value:new T.Vector4(c[0]/360,((c[0]+165)%360)/360,c[1],c[2])}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform vec4 dA;uniform vec4 dB;uniform vec4 dC;\nvec3 d2h(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-6)),d/(q.x+1e-6),q.x);}vec3 d2r(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}float dW(vec4 w,vec3 c){float h=c.x<w.y-1.?c.x+1.:c.x;return smoothstep(w.x-.012,w.x+.004,h)*(1.-smoothstep(w.y-.004,w.y+.012,h))*smoothstep(w.z-.1,w.z,c.y)*smoothstep(.1,.2,c.z);}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec4 dx=texture2D(map,vUv);{vec3 c=d2h(dx.rgb);float a=dW(dA,c),b=dW(dB,c);if(a>0.){float h=c.x<dA.y-1.?c.x+1.:c.x;dx.rgb=mix(dx.rgb,d2r(vec3(fract(dC.x+h-dA.w+1.),min(1.,c.y*(dA.z<.2?1.6:dC.z)),c.z*dC.w)),a);}else if(b>0.){float h=c.x<dB.y-1.?c.x+1.:c.x;dx.rgb=mix(dx.rgb,d2r(vec3(fract(dC.y+h-dB.w+1.),c.y*dC.z,c.z*dC.w)),b);}}dx=mapTexelToLinear(dx);diffuseColor*=dx;`)};m.customProgramCacheKey=()=>'dye'}
function makeRigged(mi,o){const KD=o.kid&&typeof mi!=='string'&&pickKid(o,mi);const M=KD||RIG.custom[mi]||RIG.models[mi%RIG.models.length];const sc=T.SkeletonUtils.clone(M.scene);const H=new T.Group();const tall=(o.kid?1.25:1.72)*(M.meta.scale||1)*(M.k||1);const k=M.child?1:tall/M.h;sc.scale.multiplyScalar(k);sc.position.y=-M.minY*k;H.add(sc);
 sc.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;if(m.material&&!Array.isArray(m.material)){m.material=m.material.clone();if(!M.child)m.material.roughness=.7;m.material.metalness=0;m.material.envMapIntensity=M.canon?.35:.55;if(o.fit&&!M.child&&typeof mi==='number'&&m.material.map)dye(m.material,mi%RIG.models.length,o.fit)}}});
 if(M.child){/* the same child in another outfit: shift the plain clothes */const v=Math.floor(hashStr('fit'+(o.seed!=null?o.seed:mi))*5);let keep=0;sc.traverse(m=>{if(m.isMesh&&m.material.name==='top'&&m.material.map)keep=1});if(v&&o.tone==null)sc.traverse(m=>{if(m.isMesh&&/^(top2?|bottom|shoe|lace|cord)$/.test(m.material.name)&&!m.material.map&&!(keep&&/^(top2|cord)$/.test(m.material.name)))m.material.color.offsetHSL([0,.09,.33,.52,.78][v],0,0)})}
 const B={};const FB={};sc.traverse(b=>{if(b.isBone&&/^fg[LR][ipt][12]$/.test(b.name))FB[b.name]=b;else if(M.canon?CANON.has(b.name):b.isBone)B[b.name]=b});let fg=null;if(M.fg&&(M.fg.L||M.fg.R)){fg={};for(const k in M.fg){const I=M.fg[k],b={};for(const n of['i1','i2','p1','p2','t1'])b[n]=FB['fg'+k+n];const cx=I.f.clone().cross(I.n).normalize();fg[k]={f:I.f,n:I.n,s:I.s,cx,tx:I.s.clone().cross(I.n).addScaledVector(I.s.clone().cross(I.f),.55).normalize(),iq:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(I.f,I.n,cx)).invert(),b:b.t1?b:null}}}sc.updateMatrixWorld(true);
 const rest={},restW={},cur={};const w=new T.Quaternion();for(const n in B){rest[n]=B[n].quaternion.clone();cur[n]=rest[n].clone();B[n].getWorldQuaternion(w);restW[n]=w.clone()}
 const ws=new T.Vector3();B.Hips.parent.getWorldScale(ws);const hipU=ws.y;/* one step up in the room, in the hip parent's own space (imported skeletons lie in any direction) */const upv=new T.Vector3(0,1,0).applyQuaternion(B.Hips.parent.getWorldQuaternion(new T.Quaternion()).invert()).divideScalar(hipU);const hips0=B.Hips.position.clone();const hipW=new T.Vector3();B.Hips.getWorldPosition(hipW);
 const iq=B.Hips.parent.getWorldQuaternion(new T.Quaternion()).invert(),rtv=new T.Vector3(1,0,0).applyQuaternion(iq).divideScalar(hipU),fwv=new T.Vector3(0,0,1).applyQuaternion(iq).divideScalar(hipU);let ft=null;if(B.LeftFoot){const v=B.LeftFoot.getWorldPosition(new T.Vector3());ft={x:Math.abs(v.x-hipW.x),y:v.y}}
 const mixer=new T.AnimationMixer(sc);let walk=null,run=null;if(M.walk){walk=mixer.clipAction(M.walk);walk.play()}if(M.run)run=mixer.clipAction(M.run);
 const holder=n=>{const g=new T.Group();if(B[n]){B[n].add(g);const s2=new T.Vector3();B[n].getWorldScale(s2);g.scale.setScalar(1/s2.x)}return g};
 const hand=holder('RightHand');const align=[hand];
 if(o.apron){const ap=holder('Hips');const a=mesh(rbox(.34,.46,.02,.01),mat(o.apron==='#ffffff'?'#ffffff':'#fff8ee'));a.position.set(0,-.12,.15);ap.add(a);const st=mesh(rbox(.36,.035,.03,.01),mat(o.apron));st.position.set(0,.1,.15);ap.add(st);align.push(ap)}
 if(o.badge){const hb=holder('Head');const star=mesh(geo('mstar',()=>{const s3=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.03:.075,a=i/10*TAU-Math.PI/2;i?s3.lineTo(Math.cos(a)*r,Math.sin(a)*r):s3.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s3,{depth:.02,bevelEnabled:false})}),mat('#ffc53d',{emissive:'#ffb000',emissiveIntensity:.5,metalness:.4,roughness:.3}));star.position.y=M.canon?M.headTop*M.h*k+.14:.42;hb.add(star);hb.userData.spin=star;align.push(hb)}
 H.add(blob(.3,.24));
 const V={root:H,rig:{topY:(M.headTop||.13)*M.h*k,hipm:(M.hipx||0)*k,fg,wr:{L:{q:null,c:[.4,.6,.3]},R:{q:null,c:[.4,.6,.3]}},sc,B,rest,restW,cur,mixer,walk,run,isRun:false,rk:0,bob:runBob(M,upv),k,hips0,upv,rtv,fwv,ft,hipH:hipW.y,align,hy:0},A:{R:{hand}},phase:hashStr(String(mi)+Math.random())*6,mood:'h',lookT:0,lookY:0,scale:1};if(M.child){const q=n=>B[n].getWorldPosition(new T.Vector3());V.rig.kid=[q('LeftUpLeg').distanceTo(q('LeftLeg')),q('LeftLeg').distanceTo(q('LeftFoot'))];V.child=M.child}/* your own outfit (closet3d.js) */const wr=!o.npc&&!o.plain&&!o.fit&&!o.kid&&typeof RIG.wear==='function'?RIG.wear():null;if(o.wear||wr&&wr.mi===mi)try{root.Closet&&Closet.dress(V,mi,o.wear||wr.w)}catch(e){console.warn('outfit',e)}UXL.add(V);return V}
/* height of the hips through the run clip, as steps up and down around its average */
function runBob(M,upv){const b=M.bob;if(!b)return null;const u=upv.clone().normalize(),l=upv.length(),h=b.t.map((_,i)=>(b.v[i*3]*u.x+b.v[i*3+1]*u.y+b.v[i*3+2]*u.z)/l),lo=Math.min(...h);return{t:b.t,h:h.map(x=>x-lo-.02)}}
function poseDeltas(pose,t,ph){const d={};const P=(n,x,y,z)=>{d[n]=[x||0,y||0,z||0]};
 // relax the A-pose arms by default
 P('LeftArm',.03,0,-.2);P('RightArm',.03,0,.2);P('LeftForeArm',-.22,0,-.12);P('RightForeArm',-.22,0,.12);
 if(pose.startsWith('sit')){P('LeftUpLeg',-1.52,.06);P('RightUpLeg',-1.52,-.06);P('LeftLeg',1.45);P('RightLeg',1.45);P('LeftFoot',.1);P('RightFoot',.1);P('Spine01',.06);
  P('Spine01',.14);P('LeftArm',-.85,0,-.3);P('RightArm',-.85,0,.3);P('LeftForeArm',-.7,.35);P('RightForeArm',-.7,-.35);
  if(pose==='sit_game'){const c=Math.sin(t*9+ph);P('LeftArm',-.8,0,-.15);P('RightArm',-.8,0,.15);P('LeftForeArm',-1.25,.55+.04*c);P('RightForeArm',-1.25,-.55-.04*c);P('Head',.12,.05*Math.sin(t*1.3))}
  else if(pose==='sit_menu'){P('LeftArm',-.75,0,-.3);P('RightArm',-.75,0,.3);P('LeftForeArm',-1.35,.45);P('RightForeArm',-1.35,-.45);P('Head',.28);P('Spine02',.08)}
  else if(pose==='sit_eat'){const c=(t*.42+ph)%1,up=c<.38?Math.sin(c/.38*Math.PI):0;P('LeftArm',-.95,0,-.25);P('LeftForeArm',-.6,.4);P('RightArm',-.95-up*.25,0,.3);P('RightForeArm',-.75-up*1.35,-.35-up*.25);P('Head',.16+.03*Math.sin(t*5.5+ph)*(c>.4&&c<.8?1:0));P('Spine02',.1);P('Spine01',.15)}
  else if(pose==='sit_wave'){const wv=Math.sin(t*9+ph);P('RightArm',-.25,0,-1.75);P('RightForeArm',-.25,0,-.55+.35*wv);P('Head',-.06,.15)}
  else if(pose==='sit_cheer'){const a=Math.sin(t*3+ph),b=Math.sin(t*3+ph-.7);P('LeftArm',-.15,0,1.95+.2*a);P('RightArm',-.15,0,-1.95+.2*a);P('LeftForeArm',-.2,0,.3+.3*b);P('RightForeArm',-.2,0,-.3+.3*b);P('Head',-.12,0,.08*b);P('Spine01',.04,0,.07*a)}
  else if(pose==='sit_drive'){const c=.05*Math.sin(t*2+ph);P('LeftArm',-1.05,0,-.35+c);P('RightArm',-1.05,0,.35+c);P('LeftForeArm',-.4,.1);P('RightForeArm',-.4,-.1);P('Head',.02,.1*Math.sin(t*.9))}
  else if(pose==='sit_pay'){P('RightArm',-1.25,0,.25);P('RightForeArm',-.3,-.2);P('Head',.08)}
  else if(pose==='sit_chat'){const c=Math.sin(t*2.2+ph);P('RightArm',-.6,0,.4+.1*c);P('RightForeArm',-1.2-.25*c,-.4);P('Head',-.04,.18*Math.sin(t*.7+ph));P('Spine02',0,.06*c)}}
 else if(pose==='arms_crossed'){P('LeftArm',-.6,0,-.15);P('RightArm',-.6,0,.15);P('LeftForeArm',-1.75,-.9);P('RightForeArm',-1.75,.9);P('Head',-.08)}
 else if(pose==='write'){P('LeftArm',-.7,0,-.3);P('LeftForeArm',-1.4,.5);P('RightArm',-.75,0,.2);P('RightForeArm',-1.3-.12*Math.sin(t*12),-.5);P('Head',.3)}
 else if(pose==='place'){P('Spine01',.22);P('Spine02',.1);P('LeftArm',-1.05,0,-.15);P('RightArm',-1.05,0,.15);P('LeftForeArm',-.35);P('RightForeArm',-.35);P('Head',.15)}
 else if(pose==='wipe'){const c=Math.sin(t*3.6+ph);P('Spine01',.24);P('Spine02',.12);P('RightArm',-.95,0,.2+.3*c);P('RightForeArm',-.6,-.2);P('Head',.25)}
 else if(pose==='carry'){P('LeftArm',-.5,0,-.2);P('RightArm',-.5,0,.2);P('LeftForeArm',-1.45,.25);P('RightForeArm',-1.45,-.25)}
 else if(pose==='cheer'){const a=Math.sin(t*5),b=Math.sin(t*5-.8);P('LeftArm',-.1,0,1.95+.16*a);P('RightArm',-.1,0,-1.95+.16*a);P('LeftForeArm',-.2,0,.32+.24*b);P('RightForeArm',-.2,0,-.32+.24*b);P('Head',-.12,0,.06*b);P('Spine02',-.06,0,.05*a)}
 else if(pose==='texting'){P('LeftArm',-.62,0,-.04);P('RightArm',-.62,0,.04);P('LeftForeArm',-1.25,-2,-.2);P('RightForeArm',-1.25,2,.2);P('Head',.42);P('Spine02',.06)}
 else if(pose==='lie'){const br=Math.sin(t*1.1+ph);P('Spine02',.02*br);P('Head',-.1,.25)}
 else if(pose==='phone'){P('RightArm',-.35,0,.5);P('RightForeArm',-2.35,-.2);P('Head',.05,-.12+.1*Math.sin(t*.8+ph),-.08);P('LeftArm',-.35,0,-.3);P('LeftForeArm',-1.2,.7)}
 else if(pose==='jacks'){const c=(Math.sin(t*6+ph)+1)/2;P('LeftArm',0,0,-.45+2.6*c);P('RightArm',0,0,.45-2.6*c);P('LeftUpLeg',0,0,.25*c);P('RightUpLeg',0,0,-.25*c)}
 else if(pose==='cook'){const c=Math.sin(t*7+ph);P('Spine01',.12);P('LeftArm',-.8,0,-.2);P('LeftForeArm',-.9,.4);P('RightArm',-.85,0,.2);P('RightForeArm',-.7-.25*Math.abs(c),-.3);P('Head',.32)}
 else if(pose==='pet'){P('Spine01',.2);P('Spine02',.14);P('RightArm',-1.2,0,.15);P('RightForeArm',-.3+.2*Math.sin(t*4+ph));P('Head',.3)}
 else if(pose==='idle'){const b=Math.sin(t*1.5+ph),w=Math.sin(t*.42+ph*1.7);P('Spine02',.02*b,0,.018*w);P('Spine01',0,.03*w,.015*w);P('LeftArm',.03+.02*b,0,-.2+.015*b);P('RightArm',.03-.02*w,0,.2-.015*b);P('LeftForeArm',-.24-.05*w,0,-.12);P('RightForeArm',-.24+.05*w,0,.12);P('Head',.01*b,.25*Math.sin(t*.35+ph),-.02*w)}
 return d}
/*<body>*/
/* ---------- body mechanics: weight, planted feet, resting hands ----------
   People stand on one leg at a time and shift now and then, bend their knees to reach and lift, and rest their hands somewhere.
   Every person has their own habits, picked from their own number, so a room never moves in step. */
const hN=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)},eas=x=>x*x*(3-2*x);
/* a held look that jumps now and then, the way eyes and heads really move */
function glance(t,ph,every=3.2){const k=t/every+ph*3.7,i=Math.floor(k),f=eas(Math.min(1,(k-i)*every/.45)),a=q=>{const r=hN(q,ph);return r<.45?0:(hN(q,ph+5)-.5)*2};return a(i-1)*(1-f)+a(i)*f}
/* resting hands while standing, metres from the middle of the shoulders [out, up, forward] */
const RESTS=[null,{R:[.225,-.4,.02]},{L:[.225,-.4,.02]},{L:[.165,-.47,.1],R:[.165,-.47,.1]},{L:[-.03,-.35,.2],R:[.0,-.31,.235]},{R:[.165,-.47,.1]},{L:[-.07,-.21,.22],R:[-.1,-.15,.26]},{L:[.02,-.4,.2],R:[.03,-.41,.23]}];
function restHands(g,ph,t){const T0=9+4*hN(3,ph),k=Math.floor(t/T0+ph),fav=1+Math.floor(hN(1,ph)*(RESTS.length-1)),r=hN(k,ph+2);return r<.42?null:r<.8?RESTS[fav]:RESTS[1+Math.floor(hN(k,ph+9)*(RESTS.length-1))]}
/* how each job uses the legs: drop and lean of the hips, how far the lead foot steps, sway */
function jobBody(pose,t,ph){const s=Math.sin;switch(pose){
 case'cook':{const q=t*4+ph;return{y:-.035,z:.03,x:.018*s(t*.9+ph)+.008*s(q),lead:.15,w:1,yaw:.05*s(t*.9+ph)}}
 case'wipe':{const q=t*3.6+ph;return{y:-.055,z:.05,x:-.035*s(q),lead:.2,w:1.1,yaw:-.1*s(q)}}
 case'place':return{y:-.09,z:.09,x:0,lead:.27,w:1};
 case'pet':return{y:-.36,z:-.05,x:.02,lead:.24,w:1.05,yaw:.12,knee:1};
 case'write':return{y:-.015,z:0,x:.03+.006*s(t*.8+ph),lead:.07,w:.85,yaw:.06};
 case'cheer':{const b=Math.abs(s(t*5));return{y:-.075*(1-b),z:0,x:.02*s(t*2.5),lead:.03,w:1,heel:.35*b}}
 case'arms_crossed':case'texting':case'phone':case'idle':return null}return{y:-.02,z:0,x:0,lead:.08,w:.9}}
const LEGLESS=new Set(['walk','run','carry','lie','jacks']);
/* changes the bend of the body (d) and says where hips and feet go; null when something else is in charge of the legs */
function bodyPlan(p,pose,dt,t,d,md){const g=p.v.rig,ph=p.v.phase,off=LEGLESS.has(pose)||!g.ft||(md&&(md.ik||md.hw||md.d&&(md.d.LeftUpLeg||md.d.Hips)));if(off){g.sf=null;/* setting off: let go of the floor gently */if(LEGLESS.has(pose)&&!(md&&(md.ik||md.hw))&&g.bl&&g.sw>0){g.sw=Math.max(0,g.sw-dt/.24);return{h:[0,0,0],L:g.bl.L,R:g.bl.R,sit:g.bl.sit,w:g.bl.w,out:1}}g.sw=0;g.bl=null;return null}
 const u=g.hipH/.95,sit=pose.startsWith('sit'),b=Math.sin(t*1.45+ph*2),add=(n,x,y,z)=>{const o=d[n]||[0,0,0];d[n]=[o[0]+x,o[1]+y,o[2]+z]};
 g.sw=Math.min(1,(g.sw||0)+dt/.38);/* the shoulder goes with the hand: up when it lifts, forward when it reaches */if(g.hs)for(const k of['L','R']){const h=g.hs[k],m=k==='L'?1:-1;if(h.t&&h.w>0)add(k==='L'?'LeftShoulder':'RightShoulder',0,-m*clamp((h.t[2]-.2)*.7,0,.22)*h.w,m*clamp((h.t[1]+.16)*.6,0,.26)*h.w)}if(g.hs&&g.hs.L.t&&g.hs.R.t)add('Spine02',0,clamp((g.hs.L.t[2]*g.hs.L.w-g.hs.R.t[2]*g.hs.R.w)*-.55,-.13,.13),0);add('Spine01',-.012*b,0,0);add('LeftShoulder',0,0,.018*b);add('RightShoulder',0,0,-.018*b);
 const fx=Math.max(.075*u,g.ft.x*.72);
 if(sit){if(pose==='sit_drive')return null;const y0=(p.sitY||.5),st=Math.floor(hN(4,ph)*5),tall=y0>.64,fy=g.kid?Math.max(g.ft.y,y0+.01-g.kid[1]):g.ft.y+(tall?Math.max(0,y0-.5):0),dg=g.kid&&fy>g.ft.y+.03,lean=pose==='sit'||pose==='sit_chat'||pose==='sit_wave'?[-.2,-.1,.02,-.16,-.06][st]:0,side=hN(6,ph)<.5?-1:1,sh=.05*glance(t,ph+4,7);
  add('Spine01',lean*.6,0,.03*side+sh*.5);add('Spine02',lean*.5,.05*side,sh);add('Head',-lean*.75,.34*glance(t,ph,3.4),-.05*side);
  const z=g.kid?g.kid[0]*.96+(dg?.0:.06):.40*u,F=[[[fx*1.25,z+.05,.18],[fx*1.1,z-.12,.1]],[[-.035*u,z+.02,-.1],[.05*u,z+.09,.25]],[[fx*1.7,z-.02,.32],[fx*1.6,z+.03,.3]],[[fx*1.1,z-.16,.1,.45],[fx*1.2,z+.12,.2]],[[fx*.8,z-.04,.02],[fx*.85,z-.01,.05]]][st];const tap=st===2&&pose!=='sit_eat'?Math.max(0,Math.sin(t*5+ph))*.02:0;
  const m=side>0?[F[0],F[1]]:[F[1],F[0]];if(dg){/* feet that don't reach the floor swing a little */const sw=(q,k)=>.045*Math.sin(t*(2.1+hN(13,ph))+k)*(.35+.65*Math.max(0,glance(t,ph+k,5)));return{h:[0,0,0],L:[fx*.9,fy,z+sw(0,0),.12,-.12],R:[-fx*.9,fy,z+sw(1,2.6),-.12,-.12],sit:1,w:1}}return{h:[0,0,0],L:[m[0][0],fy+(m[0][3]?.05:0),m[0][1],m[0][2],m[0][3]||0],R:[-m[1][0],fy+tap+(m[1][3]?.05:0),m[1][1],-m[1][2],m[1][3]||0],sit:1,w:tall?.8:1}}
 const j=jobBody(pose,t,ph);let F=g.sf;if(!F||F.job!==!!j){const s=hN(7,ph)<.5?-1:1;F=g.sf={job:!!j,s,at:t+2+6*hN(8,ph),L:[g.ft.x,0,.1,0],R:[-g.ft.x,0,-.1,0],mv:null,n:0};const a=s>0?'R':'L',o=s>0?'L':'R';F.to={};F.to[o]=[s*fx*.95,-.01*u,s*.12];F.to[a]=[-s*fx*1.12,.085*u,-s*(.28+.2*hN(9,ph))];if(j){const l=hN(11,ph)<.5?-1:1,A=l>0?'L':'R',B=l>0?'R':'L';F.s=l;F.to[A]=[l*fx*1.05*j.w,j.lead*u*.6,l*.12];F.to[B]=[-l*fx*1.15*j.w,-j.lead*u*.4,-l*.32]}F.k=0}
 /* feet travel to their new spot in a small step, one after the other */
 F.k=Math.min(2,F.k+dt/.34);const ft={};for(const[k,i]of[['L',F.s>0?0:1],['R',F.s>0?1:0]]){const c=F[k],to=F.to[k];if(to){const q=clamp(F.k-i*.75,0,1);if(!c.a||F.k<=dt/.34+1e-6)c.a=c.slice(0,3);const e=eas(q);ft[k]=[c.a[0]+(to[0]-c.a[0])*e,g.ft.y+Math.sin(q*Math.PI)*.035*u*Math.min(1,Math.hypot(to[0]-c.a[0],to[1]-c.a[1])*12),c.a[1]+(to[1]-c.a[1])*e,(c.a[2]||0)+(to[2]-(c.a[2]||0))*e,Math.sin(q*Math.PI)*.25];if(q>=1){F[k]=to.slice();F.to[k]=null}}else ft[k]=[c[0],g.ft.y,c[1],c[2],0]}
 if(j){if(j.heel){ft.L[4]=ft.R[4]=j.heel;ft.L[1]+=.07*j.heel*u;ft.R[1]+=.07*j.heel*u}if(j.knee){const K=F.s>0?'R':'L';ft[K][4]=.75;ft[K][1]+=.055*u;ft[K][2]-=.1*u}add('Hips',j.y<-.2?.2:-j.y*.9,j.yaw||0,0);add('Spine02',0,-(j.yaw||0)*.8,0);add('Head',0,.12*glance(t,ph,4),0);return{h:[j.x*u,j.y*u,j.z*u],L:ft.L,R:ft.R,w:1}}
 /* standing around: one leg carries the weight, the other rests; every few seconds they swap */
 if(t>F.at){F.n++;const r=hN(F.n,ph+20);F.at=t+4+8*hN(F.n,ph+21);F.k=0;for(const k of['L','R'])F[k].a=null;F.to={};if(r<.75)F.s=-F.s;const s=F.s,a=s>0?'R':'L';F.to[a]=[-s*fx*(1+.35*hN(F.n,ph+22)),(.12*hN(F.n,ph+23)-.02)*u,-s*(.18+.3*hN(F.n,ph+24))]}
 F.sx=lerp(F.sx??F.s,F.s,1-Math.pow(.03,dt));const s=F.sx,S=F.s>0?ft.L:ft.R,am=.75+.45*hN(12,ph),w=Math.sin(t*.5+ph*1.7);
 add('Hips',0,s*.09*am,s*.062*am);add('Spine02',.012,-s*.07*am,-s*.075*am);add('Spine01',-.01,-s*.05*am,-s*.035*am+.008*w);add('neck',.03,0,s*.02);add('Head',.03*glance(t,ph+2,5),(pose==='idle'?.38:.12)*glance(t,ph,3.3),s*.035*am+.05*glance(t,ph+7,6));
 add('LeftArm',s>0?.05:-.02,0,s>0?-.03:.04);add('RightArm',s>0?-.02:.05,0,s>0?-.04:.03);
 return{h:[s*Math.abs(S[0])*.42+.006*w,g.kid?.009-.002*Math.abs(w):-.014*u-.006*Math.abs(w),S[2]*.4],L:ft.L,R:ft.R,w:1}}
const BV={a:null};
function plantFeet(g,root,B1,dt){let B0=g.bl;if(!B0)B0=g.bl={L:B1.L.slice(),R:B1.R.slice(),sit:B1.sit,w:B1.w};else if(!B1.out){const f=1-Math.pow(1e-5,dt);for(const k of['L','R'])for(let i=0;i<5;i++)B0[k][i]=(B0[k][i]||0)+((B1[k][i]||0)-(B0[k][i]||0))*f;B0.sit=B1.sit;B0.w+=(B1.w-B0.w)*f}if(!BV.a)BV.a=new T.Quaternion();const rq=root.getWorldQuaternion(BV.a);for(const[s,f]of[['Left',B0.L],['Right',B0.R]]){const v=root.localToWorld(new T.Vector3(f[0],f[1],f[2])),to=[v.x,v.y,v.z];const yq=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),f[3]);to.q=rq.clone().multiply(yq).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),f[4]||0));to.p=(B0.sit?new T.Vector3(f[0]*1.1,.55,1):new T.Vector3(Math.sin(f[3]),0,Math.cos(f[3]))).applyQuaternion(rq);rigLeg(g,root,s,to,eas(g.sw)*B0.w)}}
/*</body>*/
/* where the hands go in poses that hold or touch something: metres from the middle of the shoulders, [out to that side, up, forward].
   The arms are bent to reach these points, so they fit slim and broad bodies alike and never cut through the chest */
function handsFor(pose,t,ph){const c=Math.sin(t*2.2+ph);switch(pose){
 case'texting':return{L:[.115,-.18,.26],R:[.11+.006*Math.sin(t*9),-.19,.29]};case'arms_crossed':{const b=.004*Math.sin(t*1.45+ph*2);return{L:[-.035,-.215+b,.185],R:[-.02,-.165+b,.262]}};
 case'phone':return{R:[.235,.03,.09]};case'write':return{L:[.05,-.25,.28],R:[.05+.03*Math.sin(t*2.3),-.2+.008*Math.sin(t*12),.31]};
 case'wipe':{const q=Math.sin(t*3.6+ph);return{L:[.15,-.42,.36],R:[.1-.17*q,-.43,.42+.05*Math.cos(t*3.6+ph)]}}case'place':return{L:[.13,-.34,.4],R:[.13,-.34,.4]};
 case'carry':return{L:[.13,-.27,.31],R:[.13,-.27,.31]};case'cook':{const q=t*4+ph,k=(t*.13+ph)%1,o=k>.62&&k<.86?Math.sin((k-.62)/.24*Math.PI):0,a=Math.min(1,o*2.2);return{L:[.16-.02*a,-.31,.32],R:[(.08+.055*Math.cos(q))*(1-a)+.09*a,(-.29+.012*Math.sin(q*2))*(1-a)+(-.1+.018*Math.sin(t*13))*a,(.34+.05*Math.sin(q))*(1-a)+.35*a]}}case'pet':return{L:[.1,-.42,.3],R:[.03,-.4,.42+.05*Math.sin(t*3.2+ph)]};case'sit':{const k=hN(5,ph);return k<.4?{L:[.15,-.35,.3],R:[.14,-.35,.31]}:k<.7?{L:[.02,-.37,.25],R:[.03,-.385,.28]}:{L:[.15,-.35,.27],R:[.06,-.33,.29]}}case'sit_wave':return{L:[.15,-.35,.3],R:[.27+.055*Math.sin(t*8+ph),.2,.16]};case'sit_menu':return{L:[.13,-.19,.33],R:[.13,-.19,.33]};case'sit_game':return{L:[.07,-.28,.28],R:[.07,-.28,.28]};
 case'sit_eat':{const c=t*.33+ph,n=Math.floor(c),k=c-n,r=hN(n,ph),u=k<.5?Math.sin(k/.5*Math.PI)**1.4:0,sip=r>.72,idle=r<.2;return{L:sip?[.14-.08*u,-.29+.23*u,.32-.1*u]:[.15,-.29,.31],R:sip||idle?[.12,-.29,.33]:[.12-.06*u,-.29+.23*u,.34-.12*u]}}case'sit_pay':return{L:[.15,-.4,.27],R:[.1,-.16,.44]};case'sit_chat':{const m=Math.floor(t/2.6+ph),r=hN(m,ph),e=Math.sin(Math.PI*((t/2.6+ph)%1));return r<.3?{L:[.15,-.35,.3],R:[.14,-.345,.31]}:r<.65?{L:[.15,-.35,.3],R:[.12+.08*e,-.38+.2*e+.02*c,.26+.09*e]}:{L:[.13+.06*e,-.39+.16*e,.25+.08*e],R:[.13+.07*e,-.39+.18*e-.02*c,.25+.09*e]}};default:return null}}
/* arms at rest hang a little bent and clear of the hips, and drift as the weight shifts */
function hangHands(t,ph){const w=Math.sin(t*.42+ph*1.7),b=Math.sin(t*1.45+ph*2);return{L:[.222+.006*w,-.452+.004*b,.045+.014*w],R:[.222-.006*w,-.45+.004*b,.05-.016*w]}}
function rigHands(g,p,pose,t,dt,md){const H=md&&md.hands||(pose==='idle'?(md&&(md.d||md.add||md.hd>0)?null:restHands(g,p.v.phase,t)||hangHands(t,p.v.phase)):pose==='walk'||pose==='run'?null:handsFor(pose,t,p.v.phase));if(!H&&!g.hon)return;const B=g.B,root=p.v.root,pw=b=>b.getWorldPosition(new T.Vector3());if(!B.LeftArm||!B.RightArm||!B.LeftForeArm||!B.LeftHand)return;const a=pw(B.LeftArm),b=pw(B.RightArm),C=a.clone().add(b).multiplyScalar(.5),e=pw(B.LeftForeArm),q=root.getWorldQuaternion(new T.Quaternion());if(!g.armU)g.armU=(a.distanceTo(e)+e.distanceTo(pw(B.LeftHand)))/.48;g.hs=g.hs||{L:{w:0,t:null},R:{w:0,t:null}};let on=0;
 for(const k of['L','R']){const s=k==='L'?'Left':'Right',h=g.hs[k],to=H&&H[k]&&!(md&&md.d&&md.d[s+'Arm']&&!(md.hands&&md.hands[k]))&&!(k==='R'&&md&&md.hd>0)?H[k]:null,f=dt/.42;h.v=clamp((h.v||0)+(to?f:-f),0,1);h.w=h.v*h.v*(3-2*h.v);if(to&&to[1]<-.37&&to[2]<.17&&!pose.startsWith('sit')&&g.hipm&&g.armU)to[0]=Math.max(to[0],Math.min(.34,(g.hipm+.05)/g.armU));if(to){if(!h.t||h.w<.05){h.t=to.slice();h.s=[0,0,0]}else{const W=pose==='idle'?5.5:13,Z=pose==='idle'?.95:.72,n=Math.ceil(dt/.02);for(let j=0;j<n;j++)for(let i=0;i<3;i++){h.s[i]+=(W*W*(to[i]-h.t[i])-2*Z*W*h.s[i])*dt/n;h.t[i]+=h.s[i]*dt/n}}}if(h.w<1e-4||!h.t)continue;on=1;const v=new T.Vector3(h.t[0]*(k==='L'?1:-1),h.t[1],h.t[2]).multiplyScalar(g.armU).applyQuaternion(q).add(C);/* a hand in the lap rests on this body's own thigh, whatever its size */if((pose==='sit'||pose==='sit_wave'||pose==='sit_pay')&&h.t[1]<-.3&&h.t[0]>.09&&B[s+'UpLeg']&&B[s+'Leg']){const u=pw(B[s+'UpLeg']),n=pw(B[s+'Leg']);u.lerp(n,.62);u.y+=.098*(g.hipH/.95)*(g.kid?1.05:1);v.lerp(u,Math.min(1,(-.3-h.t[1])*40))}rigArm(g,root,s,[v.x,v.y,v.z],h.w,.46+.7*clamp(h.t[1]+.24,0,.5)+.09*Math.sin(t*.63+p.v.phase*2+(k==='L'?0:2)))}g.hon=on}
/* ---- a walk of your own ----
   The recorded steps drive the legs. Everything above them is worked out here: arms hang close and swing against the legs from the shoulder,
   the elbow follows a beat late and folds a little on the way forward, ribs turn against the hips and the head stays level. Everybody gets their own version of it. */
const leftAt=g=>{const c=g.walk.getClip();if(c.lf==null){const v=new T.Vector3(),h=new T.Vector3(),q=new T.Quaternion(),t0=g.walk.time;let bz=-1e9;for(let i=0;i<24;i++){g.walk.time=i/24*c.duration;g.mixer.update(0);g.sc.updateMatrixWorld(true);g.B.LeftFoot.getWorldPosition(v);g.B.RightFoot.getWorldPosition(h);v.sub(h).applyQuaternion(g.sc.getWorldQuaternion(q).invert());if(v.z>bz){bz=v.z;c.lf=i/24}}g.walk.time=t0;g.mixer.update(0)}return c.lf};
const armOut=g=>{/* how far from straight down this model's arm rests, so everyone's hangs the same */if(g.ao!=null)return g.ao;const q=['LeftArm','LeftForeArm'].map(n=>g.B[n].quaternion.clone());g.B.LeftArm.quaternion.copy(g.rest.LeftArm);const a=new T.Vector3(),b=new T.Vector3();g.B.LeftArm.updateWorldMatrix(true,true);g.B.LeftArm.getWorldPosition(a);g.B.LeftForeArm.getWorldPosition(b);b.sub(a).applyQuaternion(g.sc.getWorldQuaternion(new T.Quaternion()).invert());g.B.LeftArm.quaternion.copy(q[0]);return g.ao=Math.atan2(Math.abs(b.x),-b.y)};
const stride=(p,g)=>{if(g.st1)return g.st1;const u=k=>hN(k,p.v.phase+.37),big=clamp((armOut(g)-.13)*1.5,0,.6);return g.st1={sw:.3+.2*u(1),el:.2+.3*u(2),tw:.06+.08*u(3),sway:.02+.045*u(4),dip:.02+.03*u(5),ln:-.02+.07*u(6),hd:-.05+.1*u(7),ab:.2+.05*u(8)+big,as:-.08+.16*u(9)}};
function ownWalk(p,g,d,t,speed,md){const c=g.walk.getClip(),f=(g.walk.time/c.duration-leftAt(g))*TAU,S=stride(p,g),k=clamp(speed/1.3,.55,1.5),s=Math.cos(f),l=Math.cos(f-.55),A=S.sw*k,b=Math.cos(f*2-.5);
 /* s=1: left foot in front, so the left arm is behind */
 d.LeftArm=[A*(s*1.0+.02)+S.as*.3,.05,-S.ab];d.RightArm=[-A*(s*1.0-.02)-S.as*.3,-.05,S.ab];
 d.LeftForeArm=[-S.el*(.75-.55*l)-.06,.1,-.06];d.RightForeArm=[-S.el*(.75+.55*l)-.06,-.1,.06];
 d.LeftShoulder=[0,-.05*s*k,.012*b];d.RightShoulder=[0,-.05*s*k,-.012*b];
 d.Spine02=[S.ln+.012*b,-.02*s,-S.sway*Math.sin(f)];d.Spine01=[.012*b,S.tw*s*k,S.sway*.8*Math.sin(f)];d.Spine=[0,S.tw*.5*s*k,S.sway*.3*Math.sin(f)];
 d.neck=[-S.ln*.5,-S.tw*.6*s*k,0];d.Head=[-S.ln*.4+S.dip*b,-S.tw*.8*s*k+S.hd*Math.sin(t*.5+p.v.phase),.02*Math.sin(f)]}
const OWNW=new Set(['LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','Spine','Spine01','Spine02','neck','Head']);
/* line the walk and run clips up so both put the same foot forward at the same moment */
function gaitSync(g){const v=new T.Vector3(),h=new T.Vector3(),best=c=>{let bi=0,bz=-1e9;const D=c.getClip().duration;for(let i=0;i<20;i++){c.time=i/20*D;g.mixer.update(0);g.sc.updateMatrixWorld(true);g.B.LeftFoot.getWorldPosition(v);g.B.Hips.getWorldPosition(h);v.sub(h).applyQuaternion(g.sc.getWorldQuaternion(new T.Quaternion()).invert());if(v.z>bz){bz=v.z;bi=i/20}}return bi};
 const w=g.walk,r=g.run,ph=w.time/w.getClip().duration;w.play();r.play();w.setEffectiveWeight(1);r.setEffectiveWeight(0);w.timeScale=r.timeScale=0;const a=best(w);w.setEffectiveWeight(0);r.setEffectiveWeight(1);const b=best(r);w.time=ph*w.getClip().duration;r.time=((ph-a+b+1)%1)*r.getClip().duration}
/* plant a foot: bend hip and knee so the ankle is at `to` (world), w = how strongly */
function rigLeg(g,root,s,to,w){const B=g.B,U=B[s+'UpLeg'],K=B[s+'Leg'],F=B[s+'Foot'];if(!U||!K||!F||!to)return;const q0=[U,K,F].map(b=>b.quaternion.clone());for(const n of['UpLeg','Leg','Foot'])B[s+n].quaternion.copy(g.rest[s+n]);U.updateWorldMatrix(true,true);
 const P=b=>b.getWorldPosition(new T.Vector3()),a=P(U),k0=P(K),f0=P(F),l1=a.distanceTo(k0),l2=k0.distanceTo(f0),c=new T.Vector3(...to),d=c.clone().sub(a),len=clamp(d.length(),Math.abs(l1-l2)+.05,(l1+l2)*.992),n=d.normalize(),rq=root.getWorldQuaternion(new T.Quaternion()),f=to.p?to.p.clone():new T.Vector3(s==='Left'?.12:-.12,0,1).applyQuaternion(rq),pole=f.sub(n.clone().multiplyScalar(f.dot(n))).normalize(),x=(l1*l1-l2*l2+len*len)/(2*len),hh=Math.sqrt(Math.max(0,l1*l1-x*x)),kp=a.clone().addScaledVector(n,x).addScaledVector(pole,hh),end=a.clone().addScaledVector(n,len);
 aimBone(U,K,kp.clone().sub(a));aimBone(K,F,end.sub(P(K)));const pw=K.getWorldQuaternion(new T.Quaternion()).invert(),tip=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),to[3]||0);F.quaternion.copy((to.q?pw.multiply(to.q):pw.multiply(rq).multiply(tip)).multiply(g.restW[s+'Foot']));/* to.q: the sole follows this, to.p: where the knee points */
 [U,K,F].forEach((b,i)=>{const t=b.quaternion.clone();b.quaternion.copy(q0[i]).slerp(t,w)});U.updateWorldMatrix(false,true)}
/* reach: the hand goes to `to` (world) with a natural elbow */
function rigArm(g,root,s,to,w,eo=.5){const B=g.B,U=B[s+'Arm'],K=B[s+'ForeArm'],F=B[s+'Hand'];if(!U||!K||!F)return;U.updateWorldMatrix(true,true);const q0=[U,K].map(b=>b.quaternion.clone()),P=b=>b.getWorldPosition(new T.Vector3()),a=P(U),k0=P(K),f0=P(F),l1=a.distanceTo(k0),l2=k0.distanceTo(f0),d=new T.Vector3(...to).sub(a),len=clamp(d.length(),Math.abs(l1-l2)+.03,(l1+l2)*.985),n=d.normalize(),f=new T.Vector3(s==='Left'?eo:-eo,-.6,-.6).applyQuaternion(root.getWorldQuaternion(new T.Quaternion())),pole=f.sub(n.clone().multiplyScalar(f.dot(n))).normalize(),x=(l1*l1-l2*l2+len*len)/(2*len),kp=a.clone().addScaledVector(n,x).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-x*x))),end=a.clone().addScaledVector(n,len);
 aimBone(U,K,kp.clone().sub(a));aimBone(K,F,end.sub(P(K)));[U,K].forEach((b,i)=>{const t=b.quaternion.clone();b.quaternion.copy(q0[i]).slerp(t,w)});U.updateWorldMatrix(false,true)}
const RUNV=4.4;/* metres a second the running clip covers at normal speed */
const RQ={a:null,b:null,e:null};
function animateRig(p,pose,dt,t,speed){UXL.twos(p.v,dt,d=>animateRig0(p,pose,d,t,speed))}
function animateRig0(p,pose,dt,t,speed){const mine=pose[0]==='~'&&RIG.poses[pose];/* a pose the player made (pose3d.js) */if(mine&&root.PoseLab){PoseLab.Studio.pose(p,mine,1-Math.exp(-dt*9),t,1);return}const g=p.v.rig,B=g.B;if(!RQ.a){RQ.a=new T.Quaternion();RQ.b=new T.Quaternion();RQ.e=new T.Euler()}
 const running=pose==='run',walking=pose==='walk'||pose==='carry'||running;g.rk=running||(walking&&p.mod)?Math.min(1,(g.rk||0)+dt/.22):0;/* a run is too quick to smooth: ease in, then follow the clip exactly *//* every change of pose starts soft, then catches up */if(g.lp!==pose){g.lp=pose;g.pt=0}g.pt=Math.min(1,(g.pt||0)+dt/.2);const soft=p.mod?1:g.pt*g.pt*(3-2*g.pt),kk=Math.max((1-Math.pow(walking?.00002:.002,dt))*soft,g.rk*g.rk);
 if(walking&&g.walk){if(g.run&&(running||g.rw>0)){if(!g.rs){g.rs=1;gaitSync(g);g.rw=running&&!p.mod?1:0}g.rw=clamp(g.rw+(running?dt:-dt)/.3,0,1);const dw=g.walk.getClip().duration,dr=g.run.getClip().duration,hz=lerp(clamp(speed/1.35,.6,1.9)/dw,clamp(speed/RUNV,.6,1.7)/dr,g.rw);g.walk.timeScale=hz*dw;g.run.timeScale=hz*dr;g.walk.setEffectiveWeight(1-g.rw);g.run.setEffectiveWeight(g.rw)}else g.walk.timeScale=clamp(speed/1.15,.6,1.8);g.mixer.update(dt)}
 const d=poseDeltas(pose,t,p.v.phase);
 if(walking&&!g.walk){/* skeletons without a walk clip of ours step in code */const w=p.v.wp=(p.v.wp||0)+dt*(1.6+speed*3.6),s=Math.sin(w),A=Math.min(1,.45+speed*.4),kn=q=>.12+.85*A*Math.max(0,Math.sin(q-.9));d.LeftUpLeg=[-.52*A*s-.06,0,0];d.RightUpLeg=[.52*A*s-.06,0,0];d.LeftLeg=[kn(w+Math.PI),0,0];d.RightLeg=[kn(w),0,0];d.LeftFoot=[.12*s,0,0];d.RightFoot=[-.12*s,0,0];d.Spine02=[.04,.06*s,0];if(pose!=='carry'){d.LeftArm=[.42*A*s,0,-.5];d.RightArm=[-.42*A*s,0,.5];d.LeftForeArm=[-.28-.14*s,0,0];d.RightForeArm=[-.28+.14*s,0,0]}if(running){d.Spine02=[.16,.1*s,0];d.LeftForeArm=d.RightForeArm=[-1.35,0,0];d.LeftUpLeg[0]*=1.35;d.RightUpLeg[0]*=1.35}}
 const own=walking&&!running&&!!g.walk&&!g.kid&&!(g.rw>.02);if(own){const cr=pose==='carry'?{L:d.LeftArm,R:d.RightArm,l:d.LeftForeArm,r:d.RightForeArm}:0;ownWalk(p,g,d,t,speed,p.mod);if(cr){d.LeftArm=cr.L;d.RightArm=cr.R;d.LeftForeArm=cr.l;d.RightForeArm=cr.r}}
 const md=p.mod,BP=bodyPlan(p,pose,dt,t,d,md);if(md&&md.d)for(const n in md.d)d[n]=md.d[n];
 /* past shoulder height the shoulder itself lifts and the arm does less, the way ours do */for(const k of['Left','Right']){const q=d[k+'Arm'];if(!q||walking&&g.walk&&pose!=='carry')continue;const e=Math.abs(q[2])-.95;if(e>0){const m=Math.sign(q[2]),o=d[k+'Shoulder']||[0,0,0];d[k+'Shoulder']=[o[0],o[1],o[2]+m*Math.min(.42,e*.42)];d[k+'Arm']=[q[0],q[1],m*(.95+e*.5)]}}
 for(const n in B){const b=B[n];const useClip=walking&&!!g.walk&&!(own?OWNW.has(n):pose==='carry'&&ARMB.includes(n));
  const tq=RQ.a.copy(useClip?b.quaternion:g.rest[n]);const dd=d[n];
  if(dd&&!useClip){RQ.e.set(dd[0],dd[1],dd[2],'XYZ');RQ.b.setFromEuler(RQ.e);const W=g.restW[n];tq.multiply(W.clone().invert().multiply(RQ.b).multiply(W))}
  if(own&&(n==='LeftUpLeg'||n==='RightUpLeg')){/* feet land under the hips, not on a tightrope */RQ.e.set(0,0,n==='LeftUpLeg'?.045:-.045,'XYZ');RQ.b.setFromEuler(RQ.e);const W=g.restW[n];tq.multiply(W.clone().invert().multiply(RQ.b).multiply(W))}
  if(md&&md.add&&md.add[n]){const a=md.add[n];RQ.e.set(a[0],a[1],a[2],'XYZ');RQ.b.setFromEuler(RQ.e);const W=g.restW[n];tq.multiply(W.clone().invert().multiply(RQ.b).multiply(W))}
  g.cur[n].slerp(tq,md&&md.k?Math.max(kk,md.k):kk);b.quaternion.copy(g.cur[n])}
 const hy=pose.startsWith('sit')?(p.sitY||.5)+.04-g.hipH:0;g.hy=lerp(g.hy,hy,(1-Math.pow(.002,dt))*soft);if((running||g.rw>0&&walking)&&g.run&&g.bob){const b=g.bob,q=g.run.time;let i=0;while(i<b.t.length-2&&b.t[i+1]<q)i++;const f=clamp((q-b.t[i])/Math.max(1e-5,b.t[i+1]-b.t[i]),0,1);g.hy=lerp(g.hy,lerp(b.h[i],b.h[i+1],f)*g.rw,g.rk)}if(md&&md.hw)g.hy=lerp(g.hy,md.hipY-g.hipH,md.hw);B.Hips.position.copy(g.hips0).addScaledVector(g.upv,g.hy);
{const o=g.ho||(g.ho=[0,0,0]),e=(1-Math.pow(.0006,dt))*soft;for(let i=0;i<3;i++)o[i]+=((BP?BP.h[i]:0)-o[i])*e;B.Hips.position.addScaledVector(g.rtv,o[0]).addScaledVector(g.upv,o[1]).addScaledVector(g.fwv,o[2])}
 p.v.root.updateMatrixWorld(true);if(BP)plantFeet(g,p.v.root,BP,dt*soft);if(md&&md.ik&&md.iw>0){rigLeg(g,p.v.root,'Left',md.ik.L,md.iw);rigLeg(g,p.v.root,'Right',md.ik.R,md.iw)}rigHands(g,p,pose,t,dt,md);if(md&&md.hd>0)rigArm(g,p.v.root,'Right',md.hand,md.hd);if(md&&md.hdl>0)rigArm(g,p.v.root,'Left',md.handl,md.hdl);liveHands(g,p,pose,t,dt,md);const rq=RQ.b;p.v.root.getWorldQuaternion(rq);for(const h of g.align){h.parent.getWorldQuaternion(RQ.a);h.quaternion.copy(RQ.a.invert().multiply(rq));if(h.userData.spin)h.userData.spin.rotation.y=t*2}}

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
 try{scene.environment=roomEnv(R)}catch(e){}
 S.world=new T.Group();scene.add(S.world);
 // drifting specks of light in the air: warm and calm
 {const n=70,g=new T.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*10;P[i*3+1]=Math.random()*3+.3;P[i*3+2]=(Math.random()-.5)*8}
  g.setAttribute('position',new T.BufferAttribute(P,3));const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const m=new T.PointsMaterial({size:.045,map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.4});S.motes=new T.Points(g,m);S.motes.renderOrder=5;scene.add(S.motes)}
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
 /* web/rooms3d.js draws the detailed rooms; without it, the simple ones below */const RM=root.Rooms3D&&root.Rooms3D.on()?root.Rooms3D:null,FN=(k,f)=>o=>RM&&RM.P[k]?RM.P[k](o):f(o),mkT=FN('table',P_table),mkC=FN('chair',P_chair),mkS=FN('stool',P_stool),mkB=FN('booth',P_booth);
 // clear
 S.world.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose()});
 for(const p of S.people)S.world.remove(p.v.root);S.people=[];S.seated=[];S.plates=[];S.tasks=[];S.staff=[];S.me=null;
 S.world.clear();S.amb=[];const V=VENUES[vk];S.venue=V;S.vk=vk;const [W,D]=V.size;th=Object.assign({},th,{sign:th.n});
 if(RM)RM.use(vk,th,!!(V.night||(S.opt.night&&S.opt.night())));if(S.opt.menu)th.menu=S.opt.menu(vi);const L=V.light,lt=S.lights;lt.hemi.color.set(L.hemi[0]);lt.hemi.groundColor.set(L.hemi[1]);lt.hemi.intensity=L.hemi[2]*.72;lt.sun.color.set(L.sun[0]);lt.sun.intensity=L.sun[1]*1.15;lt.sun.position.set(...L.sun[2]);lt.fill.color.set(L.amb);
 const night=V.night||(S.opt.night&&S.opt.night());if(night&&!V.night){lt.sun.intensity*=.55;lt.hemi.intensity*=.75;lt.fill.intensity=1.1}else lt.fill.intensity=V.night?1.2:.5;
 S.scene.background=new T.Color(V.bg?V.bg:V.open?(V.night?'#2a2550':V.dusk?'#ffb98a':'#bfe9f5'):shade(th.w,vk==='noodle'?-.12:-.3));
 if(RM)S.scene.background=RM.sky(V,vk,th,!!night);
 // floor and walls
 const floor=mesh(new T.PlaneGeometry(W,D),RM?RM.floor(vk,th,W,D):new T.MeshStandardMaterial({map:V.floor(th),roughness:.6,envMapIntensity:.06}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.world.add(floor);
 const edge=mesh(rbox(W+.3,.3,D+.3,.06),mat(V.open?'#a8774a':shade(th.w,-.12)));edge.position.y=-.26;S.world.add(edge);
 if(RM&&V.wall){const wm=mat(shade(th.w,-.12)),b=mesh(rbox(W+.3,V.wallH,.15,.03),wm),l=mesh(rbox(.15,V.wallH,D,.03),wm),g=new T.Group();b.position.set(0,V.wallH/2,-D/2-.08);l.position.set(-W/2-.08,V.wallH/2,0);S.world.add(b,l);RM.walls(g,vk,th,W,D,V.wallH);S.world.add(RM.fuse(g))}
 else if(V.wall){const wt=V.wall(th),wm=new T.MeshStandardMaterial({map:wt,roughness:.9});const back=mesh(rbox(W+.3,V.wallH,.15,.03),wm);back.position.set(0,V.wallH/2,-D/2-.075);back.receiveShadow=true;S.world.add(back);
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
 for(const[k,o0]of V.props(th)){pi++;const f=RM&&RM.P[k]||PROPS[k];if(!f)continue;const id='p'+pi+k,lp=lay[id],o=lp?Object.assign({},o0,{x:clamp(lp[0],-W/2,W/2),z:clamp(lp[1],-D/2,D/2)}):o0;const ob=S.ext[k]?S.ext[k].clone():f(o);place(S,ob,o);if(ob.userData.sway||ob.userData.spin||ob.userData.glow||ob.userData.bulbs||ob.userData.scroll||ob.userData.swing||ob.userData.steam)S.amb.push(ob);
  const fp={hedge:[(o.w||2)/2,.25],flowers:[(o.w||1.2)/2,.25],freezer:[(o.w||2.4)/2,.4],cone:[.35,.35],truck:[2.6,.85],lamp:[.1,.1],post:[.15,.15],lighthouse:[.5,.5],counter:[(o.w||3)/2+.05,.35],pass:[(o.w||2.4)/2,.15],display:[1.1,.35],shelf:[.7,.2],oven:[1.05,.9],plant:[.2,.2],palm:[.2,.2],crate:[.25,.2],surf:[.2,.2],railing:[o.w/2,.05]}[k];if(fp){const r=o.ry?Math.abs(Math.sin(o.ry))>.5:false,hx=r?fp[1]:fp[0],hz=r?fp[0]:fp[1];if(ARRK[k]&&!o.y)S.mv.push({id,n:ARRK[k],objs:[ob],x:o.x||0,z:o.z||0,x0:o0.x||0,z0:o0.z||0,hx,hz,cz:0});else S.fx.push({x:o.x||0,z:o.z||0,hx,hz});G.block(o.x||0,o.z||0,r?fp[1]:fp[0],r?fp[0]:fp[1])}}
 // seats: show as many as the restaurant owns (tables count), others are empty floor
 S.slots=[];const decoT=S.opt.tableStyle?S.opt.tableStyle():{};const boothC=decoT.bo||th.bo,topC=decoT.tp||th.tp;
 V.seats.slice(0,Math.max(1,Math.min(8,tables))).forEach((sd0,i)=>{const lp=sd0.k!=='stool'&&lay['s'+i],sd=lp?Object.assign({},sd0,{x:clamp(lp[0],-W/2,W/2),z:clamp(lp[1],-D/2,D/2)}):sd0,n0=S.world.children.length;const s={i,k:sd.k,x:sd.x,z:sd.z};let tableObj,seatPos,face,stand;
  if(sd.k==='booth'){const b=place(S,mkB({color:boothC}),{x:sd.x,z:sd.z-.45});tableObj=place(S,mkT({top:topC,seed:i}),{x:sd.x,z:sd.z+.25});seatPos=[sd.x,sd.z-.42];face=0;stand=[sd.x+.95,sd.z+.25];G.block(sd.x,sd.z-.1,.7,.6);s.seatY=.5}
  else if(sd.k==='stool'){tableObj=place(S,mkS({color:boothC}),{x:sd.x,z:sd.z});seatPos=[sd.x,sd.z];face=Math.PI;stand=[sd.x,sd.z+.7];G.block(sd.x,sd.z,.18,.18);s.seatY=.72;s.counter=1}
  else{const round=sd.k==='round';tableObj=place(S,mkT({round,seed:i,top:topC,cloth:sd.cloth,umbrella:sd.u}),{x:sd.x,z:sd.z});const ch=place(S,mkC({color:boothC}),{x:sd.x,z:sd.z-.66});seatPos=[sd.x,sd.z-.56];face=0;stand=[sd.x+.85,sd.z];G.block(sd.x,sd.z-.25,.5,.75);s.seatY=.5;s.chair=ch;
   const ch2=place(S,mkC({color:boothC}),{x:sd.x,z:sd.z+.72,ry:Math.PI});}
  if(lp&&stand[0]>W/2-.3)stand[0]=sd.x-(stand[0]-sd.x);
  if(sd.k==='stool')S.fx.push({x:sd.x,z:sd.z,hx:.18,hz:.18});else{const b=sd.k==='booth';S.mv.push({id:'s'+i,n:(b?'Booth ':'Table ')+(i+1),seat:b?.95:.85,sz:b?.25:0,objs:S.world.children.slice(n0),x:sd.x,z:sd.z,x0:sd0.x,z0:sd0.z,hx:b?.7:.5,hz:b?.6:.75,cz:b?-.1:-.25})}
  s.seat=seatPos;s.face=face;s.stand=stand;s.tableTop=s.counter?[sd.x,sd.z-.65,1.01]:[sd.x,sd.z-.15,.8];S.slots.push(s)});
 if(RM)RM.dress(S,V,vk,th,!!night);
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
function walkStop(S,cb){if(!S||!S.W)return cb&&cb();const W=S.W;W.mode='out';if(W.fh&&S.me&&S.me.v){S.me.v.root.visible=true;W.fh=false}W.k=W.rm?0:Math.min(W.k,1);W.done=()=>{if(W.bg0!==undefined){const bg=S.scene.background;S.scene.background=W.bg0;if(bg&&bg.dispose)bg.dispose()}if(W.ring)S.world.remove(W.ring);(W.st||[]).forEach(o=>S.world.remove(o.obj));S.W=null;const me=S.me;if(me){me.player=0;me.mv=0;me.pose='idle';holdItem(me,null);goTo(S,me,me.home,()=>{me.pose='idle'})}cb&&cb()};if(W.rm)W.done()}
/* the Figgy phone: a Meshy model at assets/props/phone.glb if there is one, else a built-in one */
const PHONE={glb:null,tried:false};
function phoneMesh(sw){if(sw&&root.Phones){const q=new T.Group(),d=root.Phones.BUILD[sw.kind](T,{low:sw.kind==='swing',flat:1,fin:sw.fin,show:'#bfe0ff',apps:sw.apps});root.Phones.fold(T,d,[d.g,...d.moving]);d.g.scale.setScalar(sw.kind==='swing'?.0125:.0102);if(sw.kind==='swing')d.g.rotation.z=Math.PI/2;q.add(d.g);return q}if(PHONE.glb)return PHONE.glb.clone(true);const g=new T.Group();const body=mesh(rbox(.078,.155,.011,.008),mat('#9fe0c8',{roughness:.35,metalness:.3}));g.add(body);
 const scr=mesh(box(.068,.138,.002),new T.MeshStandardMaterial({color:'#101820',emissive:'#7fd4ff',emissiveIntensity:.55,roughness:.2}));scr.position.z=.0062;g.add(scr);
 const cam=mesh(rbox(.026,.026,.004,.004),mat('#7cc4ad'));cam.position.set(-.02,.05,-.007);g.add(cam);return g}
function phoneLoad(){if(PHONE.tried||!T.GLTFLoader)return;PHONE.tried=true;try{new T.GLTFLoader().load('assets/props/phone.glb',gl=>{const o=gl.scene;const b=new T.Box3().setFromObject(o),sz=new T.Vector3();b.getSize(sz);const k=.155/Math.max(sz.x,sz.y,sz.z);o.scale.setScalar(k);const c=new T.Vector3();b.getCenter(c);o.position.sub(c.multiplyScalar(k));const w=new T.Group();w.add(o);PHONE.glb=w},undefined,()=>{})}catch(e){}}
function walkPhone(S,on,sw){const W=S.W,me=S.me;if(!W||!me)return;W.phone=!!on;if(on){for(const k in W.in)W.in[k]=k==='jx'||k==='jy'?null:false;W.keep=me.hold;if(me.hold)me.hold.visible=false;const ph=phoneMesh(sw);ph.rotation.set(-.35,Math.PI,0);
  W.phObj=ph;me.v.A.R.hand.add(ph);ph.scale.setScalar(me.v.rig?.6:.8);ph.position.set(me.v.rig?.0:.02,me.v.rig?-.01:-.02,me.v.rig?.04:.07);me.pose='texting'}
 else{if(W.phObj&&W.phObj.parent)W.phObj.parent.remove(W.phObj);W.phObj=null;if(me.hold)me.hold.visible=true;me.pose=me.hold?'carry':'idle'}}
function walkTarget(S){const me=S.me;return new T.Vector3(me.pos[0],1.35,me.pos[1])}
/* the clearest side to watch two people talk from: inside the walls, no one and no furniture in the way */
function talkView(S,p){const W=S.W,m=S.me,[vw,vd]=S.venue.size,ln=Math.atan2(p.pos[0]-m.pos[0],p.pos[1]-m.pos[1]),mx=(m.pos[0]+p.pos[0])/2,mz=(m.pos[1]+p.pos[1])/2,tall=S.host.clientWidth<S.host.clientHeight,D=tall?3.5:2.9,sit=p.pose.startsWith('sit');let b=null,bs=1e9;
 for(const o of[1.5,-1.5,1.15,-1.15,1.9,-1.9,2.3,-2.3,2.6,-2.6])for(const el of[.24,.42,.62]){const y=ln+o;let c=Math.abs(Math.abs(o)-(tall?2.3:1.6))*.8+(el-.24)*1.6+Math.abs(((y-W.yaw)%6.283+9.425)%6.283-3.1416)*.15;for(let i=1;i<=8;i++){const d=D*i/8,x=mx+Math.sin(y)*Math.cos(el)*d,z=mz+Math.cos(y)*Math.cos(el)*d,hy=1.05+Math.sin(el)*d;if(x<-vw/2+.3||z<-vd/2+.3)c+=(9-i)*.7;if(hy<1.25){const[gi,gj]=S.grid.idx(x,z);if(d>.7&&Math.abs(x)<vw/2&&Math.abs(z)<vd/2&&!S.grid.free(gi,gj))c+=.12}for(const q of S.people)if(q!==p&&q!==m&&!q.gone&&q.v.root.visible&&Math.hypot(x-q.pos[0],z-q.pos[1])<.55&&hy<1.9)c+=1}if(c<bs){bs=c;b={az:y,el}}}
 b.d=D;b.tg=new T.Vector3(mx,sit?1.02:1.16,mz);W.tkc=b;W.tkp=p}
function walkCam(S,dt){const W=S.W;if(!W)return;const host=S.host,w=host.clientWidth||400,h=host.clientHeight||300;if(W.cam.aspect!==w/h){W.cam.aspect=w/h;W.cam.updateProjectionMatrix()}
 if(W.mode==='in'){W.k=Math.min(1,W.k+dt/1.1);if(W.k>=1)W.mode='walk'}else if(W.mode==='out'){W.k=Math.max(0,W.k-dt/1.3);if(W.k<=0){W.done&&W.done();return}}
 const e=ease(W.k),F=W.from,tgt=walkTarget(S);
 // keep the camera inside the back and left walls
 const [vw,vd]=S.venue.size;let dist=W.dist;
 const inside=(az,el,d,t)=>{const x=t.x+Math.sin(az)*Math.cos(el)*d,z=t.z+Math.cos(az)*Math.cos(el)*d;return x>-vw/2+.2&&z>-vd/2+.2};let pit=W.pitch;
 for(let i=0;i<14&&!inside(W.yaw,pit,dist,tgt);i++){dist=Math.max(1.7,dist*.88);pit=Math.min(1.15,pit+.06)}
 const tp={az:W.yaw,el:pit,dist,fov:52,tg:tgt};
 /* talking: look at both people from the side, with room under them for the words */
 W.tv=clamp((W.tv||0)+(W.tkp?1:-1)*dt/(W.rm?.01:.5),0,1);const tv=ease(W.tv);if(W.tkp&&W.tkp.gone)W.tkp=null;
 if(tv>0&&W.tkc){const c=W.tkc,d3=((c.az-tp.az)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;tp.az+=d3*tv;tp.el=lerp(tp.el,c.el,tv);tp.dist=lerp(tp.dist,c.d,tv);tp.fov=lerp(tp.fov,46,tv);tp.tg=tp.tg.clone().lerp(c.tg,tv)}
 if(tv>0){W.vo=1;W.cam.setViewOffset(w,h,0,h*(w<h?.2:.17)*tv,w,h)}else if(W.vo){W.vo=0;W.cam.clearViewOffset()}
 let da=((tp.az-F.az)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;const az=F.az+da*e;
 let el=lerp(F.el,tp.el,e)+Math.sin(e*Math.PI)*.35,dd=lerp(F.dist,tp.dist,e);const fov=lerp(F.fov,tp.fov,e);
 const tg=F.tg.clone().lerp(tp.tg,e);
 // while swinging around, rise over the walls instead of passing through them
 for(let i=0;i<60&&!inside(az,el,dd,tg);i++)el=Math.min(1.45,el+.02);
 W.ph=clamp((W.ph||0)+(W.phone?1:-1)*dt/(W.rm?.01:.55),0,1);const pe=ease(W.ph);
 let cx=tg.x+Math.sin(az)*Math.cos(el)*dd,cy=tg.y+Math.sin(el)*dd,cz=tg.z+Math.cos(az)*Math.cos(el)*dd,look=tg;
 if(pe>0){const me=S.me,f=me.face,fx=Math.sin(f),fz=Math.cos(f),rx=fz,rz=-fx;const hp=new T.Vector3(me.pos[0]+fx*.32,1.2,me.pos[1]+fz*.32);
  const sx=me.pos[0]-fx*1.7-rx*.75,sz=me.pos[1]-fz*1.7-rz*.75;cx=lerp(cx,sx,pe);cy=lerp(cy,2.2,pe);cz=lerp(cz,sz,pe);look=tg.clone().lerp(hp,pe)}
 W.cam.fov=lerp(fov,48,pe);W.cam.position.set(cx,cy,cz);W.cam.lookAt(look);
 {const on=W.fp&&W.mode==='walk'&&!W.tkp;W.fk=W.rm?(on?1:0):clamp((W.fk||0)+(on?1:-1)*dt/.42,0,1);const me=S.me;if(W.fk>0){const k=ease(W.fk),v=W.yaw+Math.PI,el=-(W.pitch-.42)*1.1,b=W.rm?0:Math.min(1,(me.mv||0)/3),s=Math.sin(S.t*5),c=W.cam,ex=me.pos[0]+Math.sin(v)*.1,ez=me.pos[1]+Math.cos(v)*.1,y=1.58+b*.02*Math.abs(s),q=c.quaternion.clone(),m=c.position.clone().lerp(new T.Vector3(ex,y,ez),k);c.position.set(ex,y,ez);c.lookAt(ex+Math.sin(v)*Math.cos(el),y+Math.sin(el),ez+Math.cos(v)*Math.cos(el));const q2=c.quaternion.clone();c.quaternion.copy(q).slerp(q2,k);c.position.copy(m);c.fov=lerp(c.fov,62,k)}if(me.v){const h=W.fk>.6;if(h!==!!W.fh){W.fh=h;me.v.root.visible=!h}}}W.cam.updateProjectionMatrix();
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
 const tone=(c,k)=>{const q=new T.Color(c);q.offsetHSL(0,0,k);return'#'+q.getHexString()},ste=mat('#c3c9d0',{metalness:.72,roughness:.32}),dks=mat('#4a4f58',{metalness:.55,roughness:.42}),brs=mat('#c8973a',{metalness:.7,roughness:.32}),blk=mat('#23232a',{roughness:.6});
 const PM=(g,ge,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=mesh(ge,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);g.add(q);return q},turn=(pts,n=26)=>new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),n);
 const wdT=c=>new T.MeshStandardMaterial({roughness:.62,map:canvasTex(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=['rgba(255,240,210,.1)','rgba(50,24,10,.1)'][i%2];g.fillRect(0,i*h/4,w,h/4)}for(let i=0;i<120;i++){g.strokeStyle=`rgba(${i%3?'60,30,14':'255,236,200'},${.05+.09*Math.random()})`;g.lineWidth=.6+1.4*Math.random();const y=Math.random()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+7*Math.random()-3,w*.6,y+7*Math.random()-3,w,y);g.stroke()}g.fillStyle='rgba(30,14,8,.45)';for(let i=1;i<4;i++)g.fillRect(0,i*h/4-1,w,2)},[1,1])});
 /* a real cabinet: toe kick, framed doors with knobs, a worktop that hangs over, a splash behind */
 const base=(g,c,top,h=.8,o={})=>{const body=mat(c,{roughness:.5}),fr=mat(tone(c,.05),{roughness:.45}),dk=mat(tone(c,-.12),{roughness:.6});PM(g,box(.6,.08,.4),blk,0,.04,-.01);PM(g,rbox(.64,h-.12,.46,.015),body,0,.08+(h-.12)/2,0);PM(g,rbox(.7,.045,.53,.014),top,0,h-.022,.005);PM(g,rbox(.7,.07,.025,.008),top,0,h+.03,-.25);if(o.bare)return;const n=o.n||2,w=.6/n;for(let i=0;i<n;i++){const x=-.3+w*(i+.5);if(o.drawer!==0){PM(g,rbox(w-.025,.13,.02,.006),fr,x,h-.13,.235);PM(g,rbox(.1,.014,.018,.005),brs,x,h-.13,.254)}const H=h-.36;PM(g,rbox(w-.025,H,.02,.006),fr,x,.11+H/2,.235);PM(g,rbox(w-.09,H-.07,.012,.004),dk,x,.11+H/2,.242);PM(g,sph(.013,10,8),brs,x+(i%2?-1:1)*(w/2-.05),.11+H*.8,.255)}};
 const knob=(g,x,y,z)=>{PM(g,cyl(.024,.026,.022,16),blk,x,y,z,Math.PI/2);PM(g,box(.006,.02,.006),mat('#f4efe6'),x,y+.008,z+.012)};
 const jar=(g,x,y,z,r,h,c,lid)=>{PM(g,turn([[0,0],[r,0],[r*1.02,h*.1],[r,h*.82],[r*.8,h*.92],[r*.8,h]],20),mat(c,{roughness:.25}),x,y,z);PM(g,cyl(r*.86,r*.86,h*.12,20),lid,x,y+h*1.02,z)};
 const MK={
  pantry:()=>{const g=new T.Group(),wd=wdT('#b8834f'),wd2=wdT('#9a6a3c');for(const e of[-1,1])for(const z of[-.2,.2])PM(g,rbox(.045,1.02,.045,.008),wd2,e*.31,.51,z);for(const[y,t]of[[.14,0],[.5,.12]]){PM(g,rbox(.6,.025,.42,.006),wd,0,y,0);for(const z of[-.2,.2])PM(g,rbox(.58,.09,.02,.006),wd,0,y+.05,z);PM(g,rbox(.02,.09,.4,.006),wd,-.29,y+.05,0);PM(g,rbox(.02,.09,.4,.006),wd,.29,y+.05,0)}PM(g,rbox(.7,.03,.48,.01),wd2,0,1.02,0);
   const tom=mat('#d9402f',{roughness:.3}),lf=mat('#5f9a45',{roughness:.7}),lem=mat('#f2c230',{roughness:.45}),car=mat('#ee8a2c',{roughness:.55});for(let i=0;i<9;i++){const x=-.21+(i%3)*.085,z=-.11+Math.floor(i/3)*.1;PM(g,sph(.045,14,10),tom,x,.56+.01*(i%2),z).scale.y=.88;PM(g,new T.ConeGeometry(.018,.014,5),lf,x,.6+.01*(i%2),z)}for(let i=0;i<8;i++){const q=PM(g,sph(.04,14,10),lem,.06+(i%2)*.075,.56,-.12+Math.floor(i/2)*.08);q.scale.set(1.25,.95,.95)}for(let i=0;i<5;i++)PM(g,new T.ConeGeometry(.02,.2,10),car,.235,.565+.012*(i%2),-.13+i*.06,0,0,Math.PI/2);
   /* greens, a sack and jars */for(let i=0;i<3;i++){const x=-.2+i*.2;PM(g,sph(.075,14,10),mat('#a6cf72',{roughness:.7}),x,.24,.03);for(let j=0;j<7;j++){const q=PM(g,sph(.052,10,8),mat(j%2?'#7fb552':'#92c664',{roughness:.75}),x+.05*Math.cos(j*.9),.235+.02*(j%2),.03+.05*Math.sin(j*.9));q.scale.set(1,.8,.5);q.rotation.y=-j*.9}}
   jar(g,-.24,1.035,-.08,.055,.16,'#e8d0a0',brs);jar(g,-.1,1.035,-.1,.05,.13,'#a8452f',brs);jar(g,.03,1.035,-.09,.055,.18,'#d8c8b0',brs);PM(g,turn([[0,0],[.1,.01],[.115,.09],[.1,.19],[.05,.23],[.075,.27]],18),mat('#cdb48c',{roughness:.95}),.21,1.035,-.04);return[g,{}]},
  plate:()=>{const g=new T.Group();base(g,'#f1ebe0',wdT('#c89560'),.76);const ch=mat('#ffffff',{roughness:.22}),rm=mat('#d9707a',{roughness:.35});for(let i=0;i<7;i++){PM(g,turn([[0,0],[.08,0],[.145,.018],[.15,.022],[.143,.024],[.08,.008],[0,.008]],30),ch,-.14,.765+i*.017,.02);}PM(g,new T.TorusGeometry(.138,.004,6,34),rm,-.14,.765+6*.017+.021,.02,Math.PI/2);for(let i=0;i<4;i++)PM(g,turn([[.03,0],[.04,0],[.08,.05],[.085,.06],[.078,.058],[.036,.012],[0,.01]],24),ch,.16,.765+i*.022,-.08);/* napkins and a bell */for(let i=0;i<5;i++)PM(g,rbox(.12,.008,.12,.003),mat(i%2?'#fff6e6':'#f3c0c8',{roughness:.95}),.22,.77+i*.009,.12,0,.06*i);PM(g,turn([[.05,0],[.052,.008],[.045,.03],[.02,.045],[0,.047]],22),brs,.05,.765,.15);PM(g,sph(.009,10,8),brs,.05,.818,.15);return[g,{}]},
  grill:()=>{const g=new T.Group();base(g,'#50545d',ste,.8,{drawer:0});for(let i=0;i<4;i++)knob(g,-.21+i*.14,.705,.252);PM(g,rbox(.6,.02,.02,.008),ste,0,.62,.275);const glow=PM(g,box(.54,.012,.36),new T.MeshStandardMaterial({color:'#2a1a12',emissive:'#ff5a1a',emissiveIntensity:.35,map:canvasTex(128,96,(q,w,h)=>{q.fillStyle='#5a3a2a';q.fillRect(0,0,w,h);for(let i=0;i<160;i++){q.fillStyle=['#2a1a14','#8a5a3a','#fff0d8','#1a1010'][i%4];q.beginPath();q.arc(Math.random()*w,Math.random()*h,2+4*Math.random(),0,7);q.fill()}},[1,1])}),0,.808,0);glow.material.emissiveMap=glow.material.map;for(const z of[-.2,.2])PM(g,rbox(.6,.045,.03,.01),dks,0,.82,z);for(const e of[-1,1])PM(g,rbox(.03,.045,.4,.01),dks,e*.285,.82,0);for(let i=0;i<13;i++)PM(g,cyl(.006,.006,.38,8),ste,-.24+i*.04,.838,0,Math.PI/2);/* hood back, tongs */PM(g,rbox(.66,.26,.02,.01),ste,0,.95,-.24);PM(g,rbox(.5,.012,.012,.004),brs,0,1.03,-.218);for(const e of[-1,1])PM(g,rbox(.012,.2,.006,.002),ste,.2+e*.014,.93,-.215,0,0,e*.06);
   const food=mesh(cyl(.13,.13,.05,24),new T.MeshStandardMaterial({color:'#d98b8b',roughness:.6}));food.position.y=.868;food.visible=false;g.add(food);return[g,{food,glow,raw:'#d98b8b',done:'#8a5330',burnt:'#1d1410'}]},
  coffee:()=>{const g=new T.Group();base(g,'#7a5242',wdT('#d6a870'));const rd=mat('#b8392f',{roughness:.28,metalness:.1});PM(g,rbox(.46,.05,.3,.02),ste,-.03,.835,-.05);PM(g,rbox(.44,.3,.14,.03),rd,-.03,1,-.13);PM(g,rbox(.46,.13,.3,.035),rd,-.03,1.17,-.05);PM(g,rbox(.47,.018,.31,.008),ste,-.03,1.1,-.05);PM(g,rbox(.4,.012,.26,.004),ste,-.03,1.24,-.05);for(let i=0;i<9;i++)PM(g,box(.38,.004,.008),blk,-.03,.862,-.09+i*.018);for(const x of[-.13,.07]){PM(g,cyl(.032,.028,.04,18),ste,x,1.08,.03);PM(g,cyl(.034,.03,.02,18),dks,x,1.052,.03);PM(g,cyl(.009,.012,.11,10),blk,x,1.052,.1,Math.PI/2);PM(g,cyl(.006,.006,.03,8),ste,x,1.03,.03)}PM(g,cyl(.028,.028,.01,20),mat('#fff6e6'),-.03,1.17,.102,Math.PI/2);PM(g,box(.003,.018,.003),blk,-.03,1.176,.109);PM(g,cyl(.005,.005,.16,8),ste,.17,1,.07,.25);/* cups on top, a hopper of beans */for(let i=0;i<6;i++)PM(g,turn([[.018,0],[.02,0],[.03,.035],[.032,.045],[.028,.043],[.016,.006],[0,.006]],18),mat('#fff8ee',{roughness:.25}),-.19+(i%3)*.075,1.246,-.1+Math.floor(i/3)*.08);PM(g,cyl(.05,.03,.13,20),mat('#e8d8c0',{transparent:true,opacity:.45,roughness:.1}),.26,1.12,-.1);PM(g,cyl(.045,.028,.09,20),mat('#3a2016',{roughness:.7}),.26,1.1,-.1);PM(g,rbox(.1,.24,.12,.02),dks,.26,.93,-.1);
   const lamp=mesh(sph(.012,10,8),new T.MeshStandardMaterial({color:'#222',emissive:'#5cff9a',emissiveIntensity:.2}));lamp.position.set(.12,1.17,.104);g.add(lamp);
   const food=mesh(turn([[.03,0],[.034,0],[.05,.06],[.055,.09],[.049,.088],[.03,.01],[0,.075],[.047,.076]],22),new T.MeshStandardMaterial({color:'#ffffff',roughness:.3}));food.position.set(-.13,.862,.05);food.visible=false;g.add(food);return[g,{food,glow:lamp,raw:'#ffffff',done:'#b88a5a',burnt:'#3a2418'}]},
  oven:()=>{const g=new T.Group(),en=mat('#e9dfcf',{roughness:.28}),en2=mat('#d8cbb6',{roughness:.3});PM(g,box(.6,.08,.42),blk,0,.04,-.01);PM(g,rbox(.66,.88,.48,.03),en,0,.52,0);PM(g,rbox(.7,.035,.52,.012),ste,0,.965,.005);PM(g,rbox(.6,.52,.03,.02),en2,0,.42,.24);const win=PM(g,rbox(.44,.28,.012,.01),new T.MeshStandardMaterial({color:'#3a241a',emissive:'#ff8a2a',emissiveIntensity:.15,roughness:.15}),0,.42,.258);for(const y of[.35,.45])PM(g,box(.42,.005,.004),ste,0,y,.266);PM(g,cyl(.012,.012,.48,12),brs,0,.63,.29,0,0,Math.PI/2);for(const e of[-1,1])PM(g,cyl(.01,.01,.04,10),brs,e*.2,.63,.27,Math.PI/2);PM(g,rbox(.6,.12,.02,.01),en2,0,.81,.24);for(let i=0;i<4;i++)knob(g,-.22+i*.1,.81,.258);PM(g,rbox(.13,.05,.008,.004),mat('#1a2420',{emissive:'#5cffb0',emissiveIntensity:.25}),.2,.81,.254);/* a cloth over the rail */PM(g,rbox(.13,.2,.01,.004),mat('#d9707a',{roughness:.95}),-.12,.55,.306);PM(g,rbox(.13,.012,.012,.004),mat('#fff6ee',{roughness:.95}),-.12,.48,.308);
   const food=mesh(cyl(.1,.1,.04,24),new T.MeshStandardMaterial({color:'#f3d9a0'}));food.position.set(0,1.003,0);food.visible=false;g.add(food);return[g,{food,glow:win,raw:'#f3d9a0',done:'#c98a3a',burnt:'#2a1a10'}]},
  stove:()=>{const g=new T.Group();base(g,'#4f7f86',ste,.8,{drawer:0});for(let i=0;i<4;i++)knob(g,-.21+i*.14,.705,.252);PM(g,rbox(.66,.2,.02,.01),ste,0,.92,-.24);PM(g,cyl(.2,.2,.012,30),blk,0,.808,0);for(let i=0;i<4;i++)PM(g,rbox(.36,.014,.016,.004),blk,0,.822,0,0,i*Math.PI/4);const cp=mat('#c8743c',{metalness:.65,roughness:.3});PM(g,turn([[0,0],[.14,0],[.158,.015],[.162,.17],[.172,.182],[.165,.19],[.152,.17],[.148,.02],[0,.02]],32),cp,0,.83,0);for(const e of[-1,1])PM(g,new T.TorusGeometry(.032,.008,8,18,Math.PI),brs,e*.16,.97,0,Math.PI/2,0,-e*Math.PI/2);
   const ring=mesh(new T.TorusGeometry(.13,.012,8,30),new T.MeshStandardMaterial({color:'#331',emissive:'#ff4a1a',emissiveIntensity:.2}));ring.rotation.x=Math.PI/2;ring.position.y=.82;g.add(ring);jar(g,.26,.8,-.16,.035,.11,'#c8a050',ste);jar(g,-.26,.8,-.16,.035,.11,'#8a4a2c',ste);PM(g,cyl(.008,.006,.3,8),wdT('#b07a48'),.1,1.05,.03,.2,0,-.5);
   const food=mesh(cyl(.148,.148,.02,28),new T.MeshStandardMaterial({color:'#f2e6c8'}));food.position.y=.985;food.visible=false;g.add(food);return[g,{food,glow:ring,raw:'#f2e6c8',done:'#e0a050',burnt:'#4a2a10'}]},
  cold:()=>{const g=new T.Group();base(g,'#a9cdd8',ste,.78);PM(g,rbox(.36,.028,.27,.01),wdT('#d8ab74'),.1,.796,.04);PM(g,box(.17,.004,.032),mat('#dfe3e8',{metalness:.8,roughness:.2}),.1,.815,.1,0,.35);PM(g,rbox(.09,.016,.022,.006),blk,.216,.817,.056,0,.35);/* cut tomato and herbs */for(let i=0;i<5;i++)PM(g,cyl(.034,.034,.008,18),mat('#dd4a38',{roughness:.3}),.02+i*.026,.822+.002*i,-.02,.25,0,.1);for(let i=0;i<9;i++){const q=PM(g,sph(.016,8,6),mat(i%2?'#5f9a45':'#7fb552',{roughness:.7}),.2+.03*Math.cos(i*2.4),.818,-.03+.03*Math.sin(i*2.4));q.scale.set(1.4,.4,.8);q.rotation.y=i}/* pans of toppings on ice */for(let i=0;i<3;i++){PM(g,rbox(.13,.03,.13,.008),ste,-.22,.79,-.15+i*.14);PM(g,rbox(.108,.012,.108,.006),mat(['#7fb552','#f0b83a','#e8705a'][i],{roughness:.7}),-.22,.806,-.15+i*.14)}return[g,{}]}};
 const LB={pantry:'Pantry',plate:'Plating',grill:'Grill',coffee:'Coffee bar',oven:'Oven',stove:'Stove',cold:'Cold prep'};
 const POS={pantry:[-1.3,1.1],grill:[0,1.25],plate:[1.3,1.1],coffee:[-.6,1.9],oven:[.6,1.9],stove:[-1.9,1.8],cold:[1.9,1.8]};
 (list&&list.length?list:['pantry','grill','plate']).forEach((key,n)=>{const f=MK[key];if(!f)return;const[obj,ex]=f();const p=POS[key]||[0,1.2];add(key,LB[key],obj,spot(p[0]+(n>6?(n-6)*.4:0),p[1]+(n>6?.6:0)),ex)});}
/* the closest thing to interact with: a table (by its standing spot) or the kitchen pass */
function walkNear(S){if(!S||!S.W||!S.me)return null;const p=S.me.pos;let best=null;
 S.slots.forEach((sl,i)=>{const d=Math.min(Math.hypot(sl.stand[0]-p[0],sl.stand[1]-p[1]),Math.hypot(sl.seat[0]-p[0],sl.seat[1]-p[1])-.3);if(d<1.15&&(!best||d<best.d))best={i,d,x:sl.stand[0],z:sl.stand[1]}});
 (S.W.st||[]).forEach((st,si)=>{const d=Math.hypot(st.x-p[0],st.z-p[1])-.25;if(d<1.05&&(!best||d<best.d+.15))best={i:-1,st:st.key,si,label:st.label,d,x:st.x,z:st.z}});return best}

/* people management */
/* two out of three guests come in a different color than the last one like them */const cfit=c=>Math.floor(hashStr('ft'+c.id)*9);
function addPerson(S,look,o={}){const useRig=typeof o.mi==='string'?rigOK(o.mi):RIG.ready&&(o.role!=='me'||o.mi!=null);const v=useRig?makeRigged(o.mi!=null?o.mi:Math.floor(Math.random()*RIG.models.length),o.role==='me'?o:Object.assign({npc:1},o)):makePerson(look,S.opt.pal(),o);if(!useRig)v.root.traverse(m=>{if(m.isMesh&&m.geometry!==GC.blob)m.castShadow=!!S.opt.charShadows});S.world.add(v.root);const p={v,mi:useRig?o.mi:null,kid:!!o.kid,pos:[0,0],path:[],speed:o.speed||1.25,pose:'idle',face:0,wantFace:null,role:o.role||'cust',hold:null,task:null,seat:-1,t:0};S.people.push(p);return p}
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

/* which person a guest is: never the player's double, and nobody already in the room if there is anyone else to be */
const CMI=new WeakMap(),cmi=(c,S)=>{if(!RIG.ready)return null;const n=RIG.models.length,o=S.opt,me=o.playerModel?o.playerModel():-1;let v=CMI.get(c);if(v!=null&&v<n&&v!==me)return v;v=Math.floor(((c.id||Math.random())*1e6)%n);if(c.type!=='kid'){const used=new Set();for(const q of[...S.staff,...S.people])if(q.mi!=null&&!q.kid)used.add(q.mi);let w=v,k=0;while(k<n&&(w===me||used.has(w))){w=(w+1)%n;k++}if(k<n)v=w;else if(v===me)v=(v+1)%n}CMI.set(c,v);return v};
const Diner3D={
 VENUES,VKEY,PROPS,makePerson,
 init(host,opt){const S=create(host,opt);this.S=S;return this},
 setVenue(vi,th,tables){const S=this.S;const changed=S.build(vi,th,tables);if(changed){this.spawnStaff();this.restoreSeated()}return changed},
 spawnStaff(){const S=this.S,o=S.opt;S.staff.forEach(p=>removePerson(S,p));S.staff=[];if(S.me)removePerson(S,S.me);
  const looks=o.staffLooks();looks.forEach((l,i)=>{const p=addPerson(S,l,{role:'staff',speed:1.6,apron:o.accent(),mi:RIG.ready?(RIG.models.length-1-i*3+RIG.models.length*4)%RIG.models.length:null});p.pos=S.idle[i%S.idle.length].slice();p.home=p.pos.slice();p.pose='wipe';S.staff.push(p)});
  const pm=o.playerModel?o.playerModel():-1;const me=addPerson(S,o.playerLook(),{role:'me',speed:1.9,badge:1,scarf:'#ffc53d',mi:rigOK(pm)?pm:null});me.pos=[S.passPt[0]-.4,S.passPt[1]+1.9];me.home=me.pos.slice();S.me=me},
 restoreSeated(){const S=this.S,seats=S.opt.seats();seats.forEach((s,i)=>{if(s.cust&&s.st!=='arrive'&&s.st!=='angry'&&S.slots[i])this.seatNow(i,s.cust)})},
 seatNow(i,c){const S=this.S,sl=S.slots[i];if(!sl)return;const p=addPerson(S,c.l,{kid:c.type==='kid',seed:c.id,mi:cmi(c,S),fit:cfit(c)});p.seat=i;p.pos=sl.seat.slice();p.face=sl.face;p.pose='sit';p.v.root.rotation.y=sl.face;p.sitY=sl.seatY;S.seated[i]=p;return p},
 arrive(i,c,cb){const S=this.S,sl=S.slots[i];if(!sl){cb&&cb();return}if(S.seated[i])removePerson(S,S.seated[i]);const p=addPerson(S,c.l,{kid:c.type==='kid',seed:c.id,speed:1.25,mi:cmi(c,S),fit:cfit(c)});p.pos=S.doorOut.slice();p.seat=i;S.seated[i]=p;p.mood='h';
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
   else if(p.tk){/* talking to you: stop, turn, use their hands */if(!p.pose.startsWith('sit')){p.pose='idle';p.face=Math.atan2(S.me.pos[0]-p.pos[0],S.me.pos[1]-p.pos[1]);p.mod={k:0,d:{RightArm:[-.55-.18*Math.sin(t*2.1),0,.05],RightForeArm:[-1-.3*Math.sin(t*3.3),-.2,.1],Head:[.03,.1*Math.sin(t*1.7),0]}}}}
   else if(p.wait>0){p.wait-=dt;if(p.wait<=0&&p.after){const f=p.after;p.after=null;f()}}
   else if(p.path.length){const tg=p.path[0];const dx=tg[0]-p.pos[0],dz=tg[1]-p.pos[1],d=Math.hypot(dx,dz);
    // give way to people right in front
    let slow=1;for(const q of S.people){if(q===p||q.pose.startsWith('sit'))continue;const ox=q.pos[0]-p.pos[0],oz=q.pos[1]-p.pos[1],od=Math.hypot(ox,oz);if(od<.5&&od>0&&(ox*dx+oz*dz)/(od*d+1e-6)>.6){slow=q.path.length?.35:.6;p.pos[0]-=oz/od*dt*.4;p.pos[1]+=ox/od*dt*.4}}
    const st=Math.min(d,p.speed*dt*slow);if(d>1e-4){p.pos[0]+=dx/d*st;p.pos[1]+=dz/d*st;p.face=Math.atan2(dx,dz)}if(d<.06){p.path.shift();if(!p.path.length&&p.then){const f=p.then;p.then=null;f()}}
    p.pose=p.carry?'carry':'walk'}
   else if(!p.player&&(p.pose==='walk'||p.pose==='carry'))p.pose='idle';
   if(p.faceTo&&!p.path.length){p.face=Math.atan2(p.faceTo[0]-p.pos[0],p.faceTo[1]-p.pos[1]);if(p.wait<=0)p.faceTo=null}
   const r=p.v.root;r.position.x=p.pos[0];r.position.z=p.pos[1];r.position.y=p.v.rig?0:p.pose.startsWith('sit')?(p.sitY||.5)-.5+.02:0;r.rotation.y=angLerp(r.rotation.y,p.face,1-Math.pow(.0001,dt));
   const spd=p.tk?0:p.path.length?p.speed:(p.mv||0),ps=p.tk&&p.pose.startsWith('sit')?'sit_chat':p.pose;if(p.v.rig)animateRig(p,ps,dt,t,spd);else animate(p.v,ps,dt,t,spd)}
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
 walk:{start(o){phoneLoad();return walkStart(Diner3D.S,o||{})},stop(cb,now){const S=Diner3D.S;if(S&&S.W){walkPhone(S,false);if(now)S.W.rm=true}walkStop(S,cb)},fp(v){const S=Diner3D.S;if(S&&S.W)S.W.fp=v},phone(on,sw){walkPhone(Diner3D.S,on,sw)},get on(){const S=Diner3D.S;return!!(S&&S.W)},input(k,v){const S=Diner3D.S;if(S&&S.W)S.W.in[k]=v},look(dx,dy){const S=Diner3D.S;if(S&&S.W&&S.W.mode==='walk'){S.W.yaw-=dx*.005;S.W.pitch=clamp(S.W.pitch+dy*.004,.15,1.15)}},zoom(d){const S=Diner3D.S;if(S&&S.W)S.W.dist=clamp(S.W.dist+d,2.2,7)},near(){return walkNear(Diner3D.S)},/* the person right by you, whoever they are */who(){const S=Diner3D.S;if(!S||!S.W||!S.me)return null;const m=S.me;let b=null,bd=9;for(const p of S.people){if(p===m||p.gone||!p.v.root.visible)continue;const dx=p.pos[0]-m.pos[0],dz=p.pos[1]-m.pos[1],d=Math.hypot(dx,dz),f=d<.7?1:(dx*Math.sin(m.face)+dz*Math.cos(m.face))/d,s=d-.6*f;if(d<1.85&&f>-.4&&s<bd){bd=s;b=p}}return b&&{p:b,seat:S.seated.indexOf(b),role:b.role}},talk(p,on){const S=Diner3D.S;if(!p)return;p.tk=on?1:0;p.mod=null;if(S&&S.W){if(on)setTimeout(()=>{if(S.W&&p.tk)talkView(S,p)},0);else S.W.tkp=null}if(on&&S&&S.me){for(const k in S.W.in)S.W.in[k]=k==='jx'||k==='jy'?null:false;S.me.face=Math.atan2(p.pos[0]-S.me.pos[0],p.pos[1]-S.me.pos[1])}},there(p){const S=Diner3D.S;return!!S&&S.people.includes(p)&&!p.gone},hold(dish){const S=Diner3D.S;if(!S||!S.me)return;if(dish==='raw'){const g=new T.Group();[['#e8453c',-.04],['#7cc242',.04],['#ffd23f',0]].forEach(([c,x],i)=>{const v=mesh(sph(.045,8,6),mat(c));v.position.set(x,i*.03,0);g.add(v)});holdItem(S.me,g)}else if(dish==='cooked'){holdItem(S.me,mesh(cyl(.11,.11,.04,16),mat('#7a4a2a')))}else holdItem(S.me,dish?foodMesh(dish):null)},
 cook(si,f){const S=Diner3D.S;if(!S||!S.W)return;const st=S.W.st[si];if(!st||!st.food)return;const fd=st.food,gl=st.glow;fd.visible=f!=null;if(gl)gl.material.emissiveIntensity=f!=null?.8+.25*Math.sin(S.t*9):(st.key==='oven'?.15:.25);if(f!=null){const c=f<1?new T.Color(st.raw).lerp(new T.Color(st.done),f):new T.Color(st.done).lerp(new T.Color(st.burnt),Math.min(1,(f-1)/.5));fd.material.color.copy(c);if(st.key==='grill')fd.rotation.y+=.002}},cheer(){const S=Diner3D.S;if(S&&S.me){S.me.pose='place';S.me.cheerT=.6}}},
 snap(){const S=this.S;if(!S||!S.venue)return null;S.R.render(S.scene,S.W?S.W.cam:S.cam);return S.R.domElement.toDataURL('image/png')},
 dispose(){const S=this.S;if(!S)return;S.R.dispose();S.R.domElement.remove();this.S=null}};
Diner3D.lib={finish,finVals,inFin,roomEnv,FINS,UXL,setT(){T=root.THREE},useMats(c){MC=c||MC0},get T(){return T},geo,mat,mesh,rbox,sph,cyl,box,canvasTex,blob,shade,makePerson,animate,makeRigged,animateRig,liveHands,RIG,rigOK,prepModel,charGLTF,loadKids,charBlock,portrait,figure,Grid,PROPS,planks,hashStr,clamp,lerp,angLerp,foodMesh,noteMesh,menuMesh,loadModels};
root.Diner3D=Diner3D;
})(typeof window!=='undefined'?window:globalThis);
