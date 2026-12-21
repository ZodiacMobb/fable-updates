/* Home3D: the 3D home on the Life screen.
   A cozy room under the same fixed camera as the restaurants. You, your partner and your kids
   are the same rigged 3D characters (or your own built look), and pets are 3D animals with
   their own walk cycles. game.js tells it what you're doing; it decides who walks where.
   It reuses the shared helpers from diner3d.js (Diner3D.lib). */
(function(root){
'use strict';
const TAU=Math.PI*2;
let L,T;
const W=7,D=5.4;
const P={bed:[-2.35,-1.35],head:-3.4,sofa:[1.2,-2.2],seatA:[.72,-1.98],seatB:[1.68,-1.98],tv:[-3.32,1.25],bean:[-1.85,1.25],table:[2.35,1.35],chairA:[2.35,.72],window:[-.55,-2.62],mat:[.25,1.55],stove:[2.35,1.35],crib:[-.75,-2.25],shelf:[3.05,-2.45]};
const SPOTS=[[0,0],[-.9,.6],[1,.4],[.4,-.9],[-1.4,-.3],[1.6,1.6],[-.4,2],[.9,-1],[-2,1.9],[2.8,.2]];

function pick(a,r){return a[Math.floor(r*a.length)%a.length]}

/* ---------- room props ---------- */
function bedM(c1,c2){const{mesh,mat,rbox}=L;const g=new T.Group();
 const fr=mesh(rbox(2.05,.32,1.45,.05),mat('#8a5a34'),1);fr.position.set(0,.2,0);g.add(fr);
 const hb=mesh(rbox(.12,1.05,1.5,.05),mat('#7a4a2a'),1);hb.position.set(-1.02,.62,0);g.add(hb);
 const mt=mesh(rbox(1.95,.2,1.35,.08),mat('#fbf6ee'),1);mt.position.set(.02,.45,0);g.add(mt);
 const bl=mesh(rbox(1.35,.08,1.42,.04),mat(c1),1);bl.position.set(.32,.57,0);g.add(bl);
 const fold=mesh(rbox(.18,.1,1.44,.04),mat(c2));fold.position.set(-.33,.59,0);g.add(fold);
 const pl=mesh(rbox(.36,.14,.9,.07),mat('#ffffff'),1);pl.position.set(-.72,.62,0);g.add(pl);return g}
function sofaM(c){const{mesh,mat,rbox}=L;const g=new T.Group();const d=L.shade(c,-.12);
 const b=mesh(rbox(2.1,.42,.85,.1),mat(c),1);b.position.y=.24;g.add(b);
 const bk=mesh(rbox(2.1,.55,.22,.1),mat(d),1);bk.position.set(0,.66,-.32);g.add(bk);
 for(const x of[-1.02,1.02]){const a=mesh(rbox(.18,.55,.85,.08),mat(d),1);a.position.set(x,.4,0);g.add(a)}
 for(const x of[-.47,.47]){const cu=mesh(rbox(.9,.12,.6,.05),mat(L.shade(c,.06)),1);cu.position.set(x,.48,.08);g.add(cu)}
 const pil=mesh(rbox(.32,.3,.1,.05),mat('#fff3d6'));pil.position.set(-.75,.7,-.15);pil.rotation.z=.2;g.add(pil);return g}
function tvM(){const{mesh,mat,rbox}=L;const g=new T.Group();const st=mesh(rbox(.5,.5,1.4,.04),mat('#6b4428'),1);st.position.y=.25;g.add(st);
 const tv=mesh(rbox(.08,.72,1.22,.03),mat('#1c1c26'),1);tv.position.set(-.05,.98,0);g.add(tv);
 const scr=new T.Mesh(new T.PlaneGeometry(1.1,.62),new T.MeshStandardMaterial({color:'#20232e',emissive:'#000000',roughness:.3}));scr.rotation.y=Math.PI/2;scr.position.set(-.005,.98,0);g.add(scr);g.userData.scr=scr;
 const pad=mesh(rbox(.14,.04,.2,.02),mat('#3b3b4a'));pad.position.set(0,.52,.4);g.add(pad);return g}
function tableM(c){const{mesh,mat,rbox,cyl}=L;const g=new T.Group();const top=mesh(cyl(.55,.55,.06,28),mat(c),1);top.position.y=.76;g.add(top);const leg=mesh(cyl(.06,.08,.74,10),mat('#6b4428'),1);leg.position.y=.38;g.add(leg);const ft=mesh(cyl(.3,.32,.04,18),mat('#6b4428'));ft.position.y=.02;g.add(ft);return g}
function chairM(c){const{mesh,mat,rbox}=L;const g=new T.Group();const s=mesh(rbox(.46,.06,.44,.03),mat(c),1);s.position.y=.47;g.add(s);const b=mesh(rbox(.46,.5,.06,.03),mat(c),1);b.position.set(0,.74,-.2);g.add(b);for(const[x,z]of[[-.19,-.17],[.19,-.17],[-.19,.17],[.19,.17]]){const l=mesh(rbox(.05,.46,.05,.015),mat('#5a3a22'));l.position.set(x,.23,z);g.add(l)}return g}
function shelfM(books){const{mesh,mat,rbox}=L;const g=new T.Group();const c='#8a5a34';const back=mesh(rbox(1.1,1.9,.08,.02),mat(L.shade(c,-.1)),1);back.position.set(0,.95,-.14);g.add(back);
 for(const x of[-.53,.53]){const s=mesh(rbox(.06,1.9,.34,.02),mat(c),1);s.position.set(x,.95,0);g.add(s)}
 for(let r=0;r<5;r++){const sh=mesh(rbox(1.1,.05,.34,.02),mat(c),1);sh.position.set(0,.05+r*.45,0);g.add(sh)}
 const list=books.length?books:[];let k=0;for(let r=0;r<4&&k<list.length;r++){let x=-.46;while(x<.42&&k<list.length){const b=list[k++],th=.05+((k*7)%4)*.012,h=.28+((k*13)%5)*.025;const m=mesh(rbox(th,h,.24,.008),mat(b));m.position.set(x+th/2,.08+r*.45+h/2,.02);if(k%9===0)m.rotation.z=.18;g.add(m);x+=th+.008}}
 return g}
function lampM(on){const{mesh,mat,cyl}=L;const g=new T.Group();const b=mesh(cyl(.12,.15,.05,14),mat('#3b2a22'));b.position.y=.03;g.add(b);const p=mesh(cyl(.02,.02,1.4,8),mat('#3b2a22'));p.position.y=.72;g.add(p);
 const sh=mesh(cyl(.16,.26,.3,18,1,true),mat('#ffe7b0',{emissive:'#ffcf70',emissiveIntensity:on?.9:.15,side:T.DoubleSide}));sh.position.y=1.48;g.add(sh);return g}
function plantM(big){const{mesh,mat,cyl,sph}=L;const g=new T.Group();const pot=mesh(cyl(.17,.13,.3,14),mat('#d27a36'),1);pot.position.y=.15;g.add(pot);const lf=new T.Group();
 for(let i=0;i<(big?7:5);i++){const l=mesh(sph(.13,10,8),mat(i%2?'#3f9a48':'#5bb45a'));l.scale.set(.6,1.6,.35);const a=i/(big?7:5)*TAU;l.position.set(Math.cos(a)*.12,.42+(i%3)*.1+(big?.15:0),Math.sin(a)*.12);l.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);lf.add(l)}
 g.add(lf);g.userData.sway=lf;return g}
function frameM(){const{mesh,mat,rbox,canvasTex}=L;const g=new T.Group();const f=mesh(rbox(1,.75,.05,.02),mat('#c9a14a'));g.add(f);
 const art=new T.Mesh(new T.PlaneGeometry(.86,.61),new T.MeshStandardMaterial({map:canvasTex(128,90,(c,w,h)=>{c.fillStyle='#bfe6f7';c.fillRect(0,0,w,h);c.fillStyle='#ffc94a';c.beginPath();c.arc(36,28,12,0,TAU);c.fill();c.fillStyle='#6cc05a';c.beginPath();c.moveTo(0,h);c.lineTo(40,48);c.lineTo(70,70);c.lineTo(100,40);c.lineTo(w,h);c.fill()})}));art.position.z=.03;g.add(art);return g}
function chandM(){const{mesh,mat,cyl,sph}=L;const g=new T.Group();const c=mesh(cyl(.01,.01,.6,6),mat('#c9a14a'));c.position.y=.3;g.add(c);const r=mesh(new T.TorusGeometry(.32,.03,8,24),mat('#c9a14a',{metalness:.5,roughness:.35}));r.rotation.x=Math.PI/2;g.add(r);
 for(let i=0;i<6;i++){const b=mesh(sph(.05,8,6),mat('#fff3c4',{emissive:'#ffd27a',emissiveIntensity:1}));const a=i/6*TAU;b.position.set(Math.cos(a)*.32,.06,Math.sin(a)*.32);g.add(b)}return g}
function rugM(cols){const{canvasTex}=L;const t=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);const rr=[124,104,78,50];rr.forEach((r,i)=>{c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(128,128,r,0,TAU);c.fill()});c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.setLineDash([6,8]);c.beginPath();c.arc(128,128,114,0,TAU);c.stroke()});
 const m=new T.Mesh(new T.PlaneGeometry(2.9,2.3),new T.MeshStandardMaterial({map:t,transparent:true,roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=.015;m.receiveShadow=true;return m}
function windowM(night,dusk,cur){const{mesh,mat,rbox,canvasTex}=L;const g=new T.Group();
 const sky=canvasTex(128,96,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,night?'#1a1f4a':dusk?'#ff9a76':'#6cc4f0');gr.addColorStop(1,night?'#3a2f6a':dusk?'#ffd27a':'#d8f1ff');c.fillStyle=gr;c.fillRect(0,0,w,h);
  if(night){c.fillStyle='#fff';for(let i=0;i<18;i++)c.fillRect((i*37)%w,(i*23)%(h*.6),1.5,1.5);c.fillStyle='#fff6d0';c.beginPath();c.arc(90,22,8,0,TAU);c.fill()}else{c.fillStyle='#fff6b0';c.beginPath();c.arc(90,dusk?60:22,10,0,TAU);c.fill()}
  c.fillStyle=night?'#2a2550':'#7cc46a';c.beginPath();c.moveTo(0,h);c.quadraticCurveTo(30,62,64,78);c.quadraticCurveTo(96,60,w,76);c.lineTo(w,h);c.fill()});
 const gl=new T.Mesh(new T.PlaneGeometry(1.5,1.05),new T.MeshBasicMaterial({map:sky}));gl.position.z=.02;g.add(gl);
 const fr=mat('#ffffff');for(const[x,y,w,h]of[[0,.56,1.66,.08],[0,-.56,1.66,.08],[-.79,0,.08,1.2],[.79,0,.08,1.2],[0,0,.05,1.1],[0,0,1.55,.05]]){const b=mesh(rbox(w,h,.08,.015),fr);b.position.set(x,y,.03);g.add(b)}
 const sill=mesh(rbox(1.8,.06,.22,.02),fr);sill.position.set(0,-.62,.1);g.add(sill);
 const rod=mesh(L.cyl(.015,.015,2.2,6),mat('#8a5a34'));rod.rotation.z=Math.PI/2;rod.position.set(0,.72,.12);g.add(rod);
 const cs=[];for(const s of[-1,1]){const c=mesh(rbox(.34,1.45,.05,.02),mat(cur));c.position.set(s*.98,.02,.13);g.add(c);cs.push(c)}g.userData.curtains=cs;return g}
function cribM(){const{mesh,mat,rbox}=L;const g=new T.Group();const c='#f3e2c4';const bs=mesh(rbox(1.05,.08,.6,.02),mat(c),1);bs.position.y=.42;g.add(bs);const mt=mesh(rbox(.98,.08,.54,.03),mat('#ffffff'));mt.position.y=.48;g.add(mt);
 for(let i=0;i<=10;i++){for(const z of[-.28,.28]){const b=mesh(rbox(.025,.5,.025,.008),mat(c));b.position.set(-.5+i*.1,.62,z);g.add(b)}}
 for(const z of[-.28,.28]){const r=mesh(rbox(1.05,.04,.05,.015),mat(c));r.position.set(0,.87,z);g.add(r)}for(const x of[-.52,.52]){const e=mesh(rbox(.05,.9,.6,.02),mat(c),1);e.position.set(x,.45,0);g.add(e)}return g}
function stoveM(){const{mesh,mat,rbox,cyl}=L;const g=new T.Group();const pot=mesh(cyl(.14,.12,.16,16),mat('#c0c4cc',{metalness:.5,roughness:.35}));pot.position.y=.87;g.add(pot);const lid=mesh(cyl(.145,.145,.02,16),mat('#9aa0aa',{metalness:.5}));lid.position.y=.96;g.add(lid);g.userData.lid=lid;return g}
function matM(c){const{mesh,mat,rbox}=L;const m=mesh(rbox(1.3,.03,.65,.015),mat(c));m.position.y=.016;return m}
function petFurn(k){const{mesh,mat,rbox,cyl,sph}=L;const g=new T.Group();
 if(k==='bed'){const r=mesh(new T.TorusGeometry(.3,.1,10,22),mat('#c2456a'),1);r.rotation.x=Math.PI/2;r.position.y=.1;g.add(r);const c=mesh(cyl(.3,.3,.06,22),mat('#f6d3dd'));c.position.y=.05;g.add(c)}
 else if(k==='bowl'){const b=mesh(cyl(.13,.1,.08,16),mat('#3d7bd9'),1);b.position.y=.04;g.add(b);const f=mesh(cyl(.11,.11,.02,14),mat('#a0612e'));f.position.y=.08;g.add(f)}
 else if(k==='toy'){const b=mesh(cyl(.2,.17,.22,14),mat('#d9b48a'),1);b.position.y=.11;g.add(b);[['#ff5d73',-.06],['#ffc53d',.07],['#5bd6c4',0]].forEach(([c,x],i)=>{const s=mesh(sph(.07,10,8),mat(c));s.position.set(x,.25+i*.02,(i-1)*.05);g.add(s)})}
 else if(k==='tower'){for(let i=0;i<3;i++){const p=mesh(cyl(.05,.05,.42,10),mat('#d9b48a'),1);p.position.set(0,.21+i*.42,0);g.add(p);const pl=mesh(cyl(.26-i*.04,.26-i*.04,.06,18),mat('#9a6b9e'),1);pl.position.set(0,.42+i*.42,0);g.add(pl)}const b=mesh(cyl(.3,.3,.06,18),mat('#9a6b9e'));b.position.y=.03;g.add(b)}
 else if(k==='house'){const b=mesh(rbox(.6,.45,.55,.04),mat('#f08a3a'),1);b.position.y=.23;g.add(b);const r=mesh(new T.ConeGeometry(.5,.32,4),mat('#c2456a'),1);r.rotation.y=Math.PI/4;r.position.y=.6;g.add(r);const d=mesh(L.cyl(.13,.13,.02,16),mat('#3b2a22'));d.rotation.x=Math.PI/2;d.position.set(0,.2,.28);g.add(d)}
 return g}

/* ---------- 3D pets ---------- */
function makePet(p){const{mesh,mat,sph,cyl}=L;const deep=c=>{const a=new T.Color(c),b=a.clone().convertSRGBToLinear();return'#'+a.lerp(b,.55).getHexString()};const sp=p.sp||'cat',c1=deep(p.c1||'#e8a25a'),c2=deep(p.c2||'#ffffff');
 const S={cat:.9,dog:1.15,bunny:.75,hamster:.42}[sp]||1;const H=new T.Group(),B=new T.Group();H.add(B);B.scale.setScalar(S);
 const body=mesh(sph(.2,18,14),mat(c1),1);const bodyL={cat:[1.45,.95,1],dog:[1.55,1.05,1.05],bunny:[1.1,1,1],hamster:[1.2,1,1.2]}[sp];body.scale.set(bodyL[2],bodyL[1],bodyL[0]);body.position.y=.34;B.add(body);
 const belly=mesh(sph(.16,14,10),mat(c2));belly.scale.set(.9,.7,1.2);belly.position.set(0,.29,.04);B.add(belly);
 const head=new T.Group();head.position.set(0,sp==='hamster'?.42:.55,sp==='hamster'?.22:.3);B.add(head);
 const hs=mesh(sph(sp==='dog'?.15:.14,18,14),mat(c1),1);head.add(hs);
 if(sp==='dog'){const sn=mesh(sph(.085,14,10),mat(c2));sn.scale.set(1,.8,1.3);sn.position.set(0,-.04,.12);head.add(sn)}else{const mz=mesh(sph(.06,12,8),mat(c2));mz.scale.set(1.3,.8,.8);mz.position.set(0,-.04,.11);head.add(mz)}
 const nose=mesh(sph(.025,8,6),mat(sp==='dog'?'#2b1a1a':'#ff8fa8'));nose.position.set(0,-.01,sp==='dog'?.23:.15);head.add(nose);
 const eyes=[];for(const s of[-1,1]){const e=mesh(sph(.028,10,8),mat('#1a1420',{roughness:.2}));e.position.set(s*.06,.03,.12);head.add(e);eyes.push(e);const gl=mesh(sph(.009,6,4),mat('#ffffff',{emissive:'#ffffff'}));gl.position.set(s*.06+.008,.043,.145);head.add(gl)}
 const ears=[];for(const s of[-1,1]){let e;if(sp==='cat'){e=mesh(new T.ConeGeometry(.055,.12,4),mat(c1),1);e.position.set(s*.08,.13,0);e.rotation.z=-s*.25}
  else if(sp==='dog'){e=mesh(sph(.07,10,8),mat(L.shade(c1,-.12)),1);e.scale.set(.45,1.2,.8);e.position.set(s*.14,.0,-.01);e.rotation.z=s*.3}
  else if(sp==='bunny'){e=mesh(sph(.05,10,8),mat(c1),1);e.scale.set(.8,3.4,.5);e.position.set(s*.05,.24,-.03);e.rotation.z=-s*.12;const inn=mesh(sph(.03,8,6),mat('#ffc1d4'));inn.scale.set(.7,3.6,.3);inn.position.set(0,0,.03);e.add(inn)}
  else{e=mesh(sph(.04,8,6),mat('#ffc1d4'),1);e.position.set(s*.09,.1,0)}head.add(e);ears.push(e)}
 const legs=[];const ly=.2,lz=sp==='hamster'?.1:.15,lx=.09;for(const[x,z]of[[-lx,lz],[lx,lz],[-lx,-lz],[lx,-lz]]){const lg=new T.Group();lg.position.set(x,ly,z);const l=mesh(cyl(.035,.03,.2,8),mat(c1),1);l.position.y=-.1;lg.add(l);const paw=mesh(sph(.038,8,6),mat(c2));paw.position.y=-.2;paw.scale.set(1,.6,1.3);lg.add(paw);B.add(lg);legs.push(lg)}
 const tail=new T.Group();tail.position.set(0,.38,-.27);B.add(tail);
 if(sp==='cat'||sp==='dog'){let prev=tail;for(let i=0;i<4;i++){const seg=new T.Group();seg.position.y=i?.08:0;const m=mesh(cyl(.03-i*.004,.035-i*.004,.09,8),mat(i===3&&sp==='cat'?c2:c1));m.position.y=.045;seg.add(m);prev.add(seg);prev=seg;if(!i)seg.rotation.x=-.9}tail.userData.segs=[];tail.traverse(o=>{if(o.isGroup&&o!==tail)tail.userData.segs.push(o)})}
 else{const pom=mesh(sph(.06,10,8),mat(c2));tail.add(pom)}
 // accessories
 const acc=p.acc|0;if(acc){const ac=['','#e23b4a','#ff5d73','#ff7fb0','#ffc53d','#7c5cff','#ff9fc0','#ffc53d'][acc];
  if(acc===5){const h=mesh(new T.ConeGeometry(.06,.16,12),mat('#7c5cff'));h.position.set(0,.2,0);head.add(h)}
  else if(acc===7){const c=mesh(cyl(.07,.07,.06,8,1,true),mat('#ffc53d',{metalness:.5,roughness:.3,side:T.DoubleSide}));c.position.set(0,.16,0);head.add(c)}
  else if(acc===6){for(let i=0;i<6;i++){const f=mesh(sph(.025,6,4),mat(['#ff7fb0','#ffc53d','#ffffff'][i%3]));const a=i/6*TAU;f.position.set(Math.cos(a)*.1,.12,Math.sin(a)*.08);head.add(f)}}
  else{const col=mesh(new T.TorusGeometry(.1,.018,6,18),mat(ac));col.rotation.x=Math.PI/2+.4;col.position.set(0,-.09,-.02);head.add(col);if(acc===4){const bl=mesh(sph(.025,8,6),mat('#ffc53d',{metalness:.6}));bl.position.set(0,-.13,.08);head.add(bl)}if(acc===3){const bw=mesh(sph(.04,8,6),mat(ac));bw.scale.set(1.8,.8,.6);bw.position.set(0,-.12,.08);head.add(bw)}}}
 H.add(L.blob(.22*S,.3*S));
 return{root:H,B,body,head,legs,tail,ears,eyes,sp,S,phase:Math.random()*6,blink:2}}
function animPet(a,mode,dt,t,moving){const k=1-Math.pow(.001,dt);const ph=a.phase;const sp=a.sp;
 const gait=moving?t*(sp==='hamster'?16:sp==='bunny'?7:9):0;
 a.legs.forEach((l,i)=>{const tgt=moving&&sp!=='bunny'?Math.sin(gait+(i===0||i===3?0:Math.PI))*.6:moving&&sp==='bunny'?(i<2?-.4:.6)*Math.max(0,Math.sin(gait)):mode==='sit'&&i>1?-1.2:mode==='sleep'?(i<2?-1.3:1.3):0;l.rotation.x+= (tgt-l.rotation.x)*k});
 let by=0,bx=0;if(moving&&sp==='bunny')by=Math.max(0,Math.sin(gait))*.12;if(mode==='sit')bx=-.35;if(mode==='sleep'){by=-.12}
 a.B.position.y+=(by-a.B.position.y)*(sp==='bunny'&&moving?1:k);a.B.rotation.x+=(bx-a.B.rotation.x)*k;
 const br=Math.sin(t*(mode==='sleep'?1.4:2.4)+ph);a.body.scale.y=(a.sp==='bunny'?1:a.sp==='hamster'?1:a.sp==='dog'?1.05:.95)*(1+br*.025);
 a.head.rotation.x+=((mode==='sleep'?.45:mode==='beg'?-.35:Math.sin(t*.7+ph)*.08)-a.head.rotation.x)*k;a.head.rotation.y=Math.sin(t*.45+ph)*(mode==='sleep'?0:.35);
 if(a.tail.userData.segs){const wag=sp==='dog'?(mode==='sleep'?.1:moving||mode==='beg'?.9:.4):.35;const sp2=sp==='dog'?12:3;a.tail.userData.segs.forEach((s,i)=>{s.rotation.z=Math.sin(t*sp2+ph-i*.6)*wag*(.4+i*.2);if(i)s.rotation.x=sp==='cat'?.35:.15})}
 a.blink-=dt;const shut=mode==='sleep'||a.blink<.12;a.eyes.forEach(e=>e.scale.y=shut?.15:1);if(a.blink<0)a.blink=2+Math.random()*3;
 if(sp==='bunny')a.ears.forEach((e,i)=>e.rotation.x=Math.sin(t*1.3+ph+i)*.12)}

/* ---------- scene ---------- */
function create(host,opt){L=root.Diner3D.lib;L.setT();T=L.T;
 const R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(root.devicePixelRatio||1,1.75));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.domElement.className='h3c';
 const scene=new T.Scene();const cam=new T.OrthographicCamera(-5,5,4,-4,.1,100);const az=.62,el=.58,dist=30;cam.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);cam.lookAt(0,.7,0);
 const hemi=new T.HemisphereLight('#fff4e6','#8a6a5a',.85);scene.add(hemi);const sun=new T.DirectionalLight('#fff1d6',.95);sun.position.set(4,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-6;sc.right=6;sc.top=6;sc.bottom=-6;sc.far=40;sun.shadow.bias=-.0008;sun.shadow.radius=4;scene.add(sun);
 const lamp=new T.PointLight('#ffcf8a',.6,9,2);lamp.position.set(-3,1.6,-2.3);scene.add(lamp);const tvl=new T.PointLight('#7fd8ff',0,5,2);tvl.position.set(-2.8,1,1.25);scene.add(tvl);
 const S={R,scene,cam,host,opt,world:new T.Group(),key:'',people:{},pets:[],amb:{},t:0,grid:null,hemi,sun,lamp,tvl,az,el};scene.add(S.world);
 S.resize=()=>{const h=S.host;if(!h)return;const w=h.clientWidth||400,hh=Math.round(Math.min(560,Math.max(300,w*.62)));R.setSize(w,hh,false);R.domElement.style.width=w+'px';R.domElement.style.height=hh+'px';
  const span=(W*Math.cos(az)+D*Math.sin(az))*1.0,spanY=((W*Math.sin(az)+D*Math.cos(az))*Math.sin(el)+2.9*Math.cos(el))*1.0;let hw=span/2*.98,ah=hw*hh/w;if(ah<spanY/2){ah=spanY/2;hw=ah*w/hh}cam.left=-hw;cam.right=hw;cam.top=ah+.45;cam.bottom=-ah+.45;cam.updateProjectionMatrix()};
 return S}

function build(S,st){const key=st.key;if(key===S.key)return;S.key=key;L.useMats(MCH);try{build0(S,st)}finally{L.useMats(null)}}
const MCH={};
function build0(S,st){const{mesh,mat,rbox,canvasTex}=L;
 for(const k in S.people)S.people[k]&&S.world.remove(S.people[k].C);S.people={};S.pets=[];S.world.clear();S.amb={};
 const V=st.vibe;const night=st.night;S.hemi.intensity=night?.55:.85;S.sun.intensity=night?.35:.95;S.sun.color.set(night?'#9fb0ff':st.dusk?'#ffc08a':'#fff1d6');S.lamp.intensity=night?1.1:.45;
 S.scene.background=new T.Color(V.bg||'#2a1830');
 // floor
 const fl=mesh(new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:L.planks('#c08a5a','#b07a4c',3),roughness:.85}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;S.world.add(fl);
 const edge=mesh(rbox(W+.3,.3,D+.3,.06),mat('#6b4428'));edge.position.y=-.16;S.world.add(edge);
 // walls with the room's vibe pattern
 const TL=new T.TextureLoader();const tex=TL.load(st.wallURL),tex2=TL.load(st.wallURL);for(const x of[tex,tex2]){x.encoding=T.sRGBEncoding;x.wrapS=T.RepeatWrapping}tex.repeat.set(1.4,1);
 const WH=2.7;const back=mesh(rbox(W+.3,WH,.15,.03),new T.MeshStandardMaterial({map:tex,roughness:.9}));back.position.set(0,WH/2,-D/2-.075);back.receiveShadow=true;S.world.add(back);
 const left=mesh(rbox(.15,WH,D,.03),new T.MeshStandardMaterial({map:tex2,roughness:.9}));left.position.set(-W/2-.075,WH/2,0);left.receiveShadow=true;S.world.add(left);
 const trim=mat('#ffffff');const t1=mesh(rbox(W+.3,.14,.06,.02),trim);t1.position.set(0,.07,-D/2+.03);S.world.add(t1);const t2=mesh(rbox(.06,.14,D,.02),trim);t2.position.set(-W/2+.03,.07,0);S.world.add(t2);
 const add=(o,x,z,ry=0,y=0)=>{o.position.set(x,y,z);o.rotation.y=ry;S.world.add(o);return o};
 const G=new L.Grid(W,D,.25);S.grid=G;
 // window + curtains
 const wn=add(windowM(night,st.dusk,V.cur||'#e86b8f'),P.window[0],-D/2+.01,0,1.6);S.amb.win=wn;
 // bed and nightstand
 add(bedM(st.shirt,V.mc||'#ffc53d'),P.bed[0],P.bed[1]);G.block(P.bed[0],P.bed[1],1.05,.75);
 const ns=add(mesh(rbox(.5,.55,.45,.04),mat('#8a5a34'),1),-3.1,-2.45,0,.28);G.block(-3.1,-2.45,.25,.22);const nl=add(lampM(night),-3.1,-2.45,0,.55);nl.scale.setScalar(.45);
 // sofa, coffee table
 add(sofaM(st.sofa),P.sofa[0],P.sofa[1]);G.block(P.sofa[0],P.sofa[1],1.1,.45);
 const ct=add(mesh(rbox(1.1,.08,.55,.04),mat('#8a5a34'),1),P.sofa[0],-1.05,0,.4);for(const[x,z]of[[-.48,-.22],[.48,-.22],[-.48,.22],[.48,.22]])add(mesh(rbox(.06,.4,.06,.02),mat('#6b4428')),P.sofa[0]+x,-1.05+z,0,.2);G.block(P.sofa[0],-1.05,.55,.28);
 const mug=add(mesh(L.cyl(.05,.045,.1,12),mat('#ffffff')),P.sofa[0]+.3,-1.0,0,.49);
 // tv corner + beanbag
 const tv=add(tvM(),P.tv[0],P.tv[1]);S.amb.tv=tv;G.block(P.tv[0],P.tv[1],.28,.72);
 const bean=add(mesh(L.sph(.38,16,12),mat(V.mc||'#ffc53d'),1),P.bean[0],P.bean[1],0,.18);bean.scale.set(1,.5,1);S.amb.bean=bean;
 // bookshelf with your shelved books
 add(shelfM(st.books),P.shelf[0],P.shelf[1]);G.block(P.shelf[0],P.shelf[1],.56,.2);
 // dining table + chairs (also where you cook and eat)
 add(tableM('#e8d2b0'),P.table[0],P.table[1]);G.block(P.table[0],P.table[1],.5,.5);add(chairM(st.sofa),P.chairA[0],P.chairA[1]-.05);add(chairM(st.sofa),P.table[0],P.table[1]+.66,Math.PI);
 S.amb.stove=add(stoveM(),P.table[0]+.15,P.table[1]-.05);
 // rug and exercise mat
 S.world.add(rugM(V.rug||['#c2456a','#f3d2a8','#55285c','#ffc53d']));const em=add(matM('#5bd6c4'),P.mat[0],P.mat[1]);
 // home upgrades by tier
 const tier=st.home;if(tier>=1){add(plantM(false),-.05,-2.45);G.block(-.05,-2.45,.2,.2)}if(tier>=2){S.amb.p2=add(plantM(true),3.1,2.2);G.block(3.1,2.2,.2,.2)}
 if(tier>=3){const f=add(frameM(),1.2,-D/2+.04,0,1.75)}if(tier>=4){add(lampM(night),2.05,-2.35);G.block(2.05,-2.35,.15,.15)}if(tier>=5){add(chandM(),0,.1,0,2.55)}
 if(tier>=2){const fr2=frameM();fr2.scale.setScalar(.7);fr2.rotation.y=Math.PI/2;fr2.position.set(-W/2+.04,1.75,-.1);S.world.add(fr2)}
 // pet furniture
 const pf={bed:[-1.25,2.15],bowl:[-.45,2.4],toy:[.75,2.35],tower:[3.05,-.75],house:[3.0,.45]};S.petSpots={};for(const k in pf)if(st.petFurn[k]){add(petFurn(k),pf[k][0],pf[k][1]);S.petSpots[k]=pf[k];G.block(pf[k][0],pf[k][1],k==='tower'||k==='house'?.3:.15,k==='tower'||k==='house'?.3:.15)}
 // crib if there's a baby
 if(st.kids.some(k=>k.stage===0)){add(cribM(),P.crib[0],P.crib[1]);G.block(P.crib[0],P.crib[1],.55,.32)}
 // people
 const mk=(id,o)=>{let v;if(o.mi!=null&&L.RIG.ready)v=L.makeRigged(o.mi,{kid:o.kid});else v=L.makePerson(o.look,S.opt.pal(),{kid:o.kid});v.root.traverse(m=>{if(m.isMesh&&!(m.material&&m.material.depthWrite===false))m.castShadow=true});
  if(v.rig&&o.kid&&v.rig.B.Head){v.rig.B.Head.scale.setScalar(o.headS||1.25)}
  const C=new T.Group(),Rt=new T.Group();C.add(Rt);Rt.add(v.root);C.scale.setScalar(o.scale||1);S.world.add(C);
  const p={id,v,C,Rt,pos:o.at.slice(),path:[],speed:o.speed||1.1,pose:'idle',face:o.face||0,role:o.role,plan:null,wait:Math.random()*2,t:0,kid:o.kid,stage:o.stage};C.position.set(p.pos[0],0,p.pos[1]);S.people[id]=p;return p};
 mk('me',{mi:st.me.mi,look:st.me.look,at:[.2,.4],speed:1.25,role:'me'});
 if(st.partner)mk('partner',{mi:st.partner.mi,look:st.partner.look,at:[-.6,1.1],speed:1.05,role:'partner'});
 st.kids.forEach((k,i)=>{if(k.stage===0){const b=babyM();b.position.set(P.crib[0]-.15+i*.25,.55,P.crib[1]);S.world.add(b);S.amb['baby'+i]=b;return}
  const sc=[0,.64,.88,1.2][k.stage]||1.2;mk('kid'+i,{mi:k.mi,look:k.look,kid:true,scale:sc,headS:[1,1.45,1.3,1.1][k.stage],at:SPOTS[(i*3+2)%SPOTS.length],speed:[0,.6,1,1.15][k.stage],role:'kid',stage:k.stage})});
 if(st.pet){const a=makePet(st.pet);a.pos=[-.8,1.8];a.path=[];a.face=0;a.mode='idle';a.wait=1;a.speed={cat:.9,dog:1.1,bunny:.8,hamster:.5}[st.pet.sp]||.9;S.world.add(a.root);S.pets.push(a)}
 S.resize()}
function babyM(){const{mesh,mat,sph}=L;const g=new T.Group();const bl=mesh(sph(.13,14,10),mat('#bfe3ff'),1);bl.scale.set(1.5,.7,1);g.add(bl);const h=mesh(sph(.08,14,10),mat('#f1c7a0'),1);h.position.set(-.18,.04,0);g.add(h);const cap=mesh(sph(.083,12,8,0,TAU,0,Math.PI/2),mat('#ffd1e0'));cap.position.set(-.19,.06,0);g.add(cap);g.userData.breath=bl;return g}

/* who goes where: a tiny planner per person and pet */
function plan(S,p,st,t){const act=st.act;
 if(p.role==='me'){if(act){const sp={sleep:{to:[P.bed[0]+1.15,P.bed[1]+.95],pose:'lie'},eat:{to:[P.chairA[0],P.chairA[1]+.12],pose:'sit_eat',face:0,sitY:.47},cook:{to:[P.table[0]-.75,P.table[1]+.1],pose:'cook',face:Math.PI/2},play:{to:[P.bean[0]+.05,P.bean[1]],pose:'sit_game',face:-Math.PI/2,sitY:.34},call:{to:[P.window[0]+.2,-1.85],pose:'phone',face:Math.PI*.8},read:{to:P.seatA,pose:'sit_menu',face:0,sitY:.48,hold:'book'},gym:{to:P.mat,pose:'jacks',face:.3}}[act];
   if(sp){if(p.goal!==act){p.goal=act;p.sit=0;p.lying=0;go(S,p,act==='sleep'?[P.bed[0]+1.25,P.bed[1]+1]:act==='read'?[P.seatA[0],P.seatA[1]+.55]:act==='eat'?[P.chairA[0]+.55,P.chairA[1]+.25]:act==='play'?[P.bean[0]+.6,P.bean[1]]:sp.to,()=>{p.pos=sp.to.slice();if(act==='sleep'){p.lying=1;p.pose='lie'}else{p.pose=sp.pose;p.face=sp.face!=null?sp.face:p.face;p.sitY=sp.sitY;p.hold=sp.hold||(act==='call'?'phone':act==='play'?'pad':null)}})}return}}
  else if(p.goal){p.goal=null;p.lying=0;p.hold=null;p.pose='idle';p.wait=.4;p.pos=p.pos[0]<-1.6&&p.pos[1]<-.5?[P.bed[0]+1.25,P.bed[1]+1]:p.pos;return}}
 if(p.wait>0||p.path.length||p.goal)return;
 const r=Math.random();
 if(p.role==='partner'){if(st.act==='call'&&r<.5){p.pose='phone';p.wait=4;return}
  if(r<.3){goSit(S,p,P.seatB,'sit_chat',0,.48,7+Math.random()*6);return}if(r<.45&&S.people.me){const m=S.people.me;go(S,p,[m.pos[0]+.7,m.pos[1]+.3],()=>{p.pose='idle';p.faceTo=m.pos.slice();p.wait=3});return}}
 if(p.role==='kid'){if(p.stage>=3&&r<.35){goSit(S,p,P.seatA,'sit_chat',0,.48,6+Math.random()*5);return}const pet=S.pets[0];if(pet&&r<.55){go(S,p,[pet.pos[0]+.5,pet.pos[1]+.25],()=>{p.pose=p.stage<=2?'pet':'idle';p.faceTo=pet.pos.slice();p.wait=3+Math.random()*2});return}
  if(p.stage===1&&r<.75){p.pose='cheer';p.wait=1.2;return}}
 if(p.role==='me'&&r<.25){p.pose='idle';p.wait=2+Math.random()*3;return}
 const s=SPOTS[Math.floor(Math.random()*SPOTS.length)];go(S,p,s,()=>{p.pose='idle';p.wait=1.5+Math.random()*4})}
function goSit(S,p,seat,pose,face,y,dur){go(S,p,[seat[0],seat[1]+.55],()=>{p.pos=seat.slice();p.pose=pose;p.face=face;p.sitY=y;p.sitting=1;p.wait=dur;p.after=()=>{p.sitting=0;p.pos=[seat[0],seat[1]+.55];p.pose='idle'}})}
function go(S,p,to,then){if(p.sitting){p.sitting=0;p.pos=[p.pos[0],p.pos[1]+.55]}p.path=S.grid.path(p.pos,to);p.then=then||null;p.pose='walk'}
function petPlan(S,a,st){if(a.wait>0||a.path.length)return;const r=Math.random(),me=S.people.me;
 if(st.act==='sleep'&&me&&r<.6){goP(S,a,[P.bed[0]+1.3,P.bed[1]+1.15],()=>{a.mode='sleep';a.wait=8});return}
 if(S.petSpots.bed&&r<.2){goP(S,a,S.petSpots.bed,()=>{a.mode='sleep';a.wait=8+Math.random()*8});return}
 if(S.petSpots.bowl&&r<.32){goP(S,a,[S.petSpots.bowl[0],S.petSpots.bowl[1]-.3],()=>{a.mode='eat';a.face=0;a.wait=3});return}
 if(me&&r<.6){goP(S,a,[me.pos[0]+.45,me.pos[1]+.45],()=>{a.mode=a.sp==='dog'?'beg':'sit';a.faceTo=me.pos.slice();a.wait=2.5+Math.random()*2});return}
 if(r<.72){a.mode='sit';a.wait=2+Math.random()*3;return}
 const s=SPOTS[Math.floor(Math.random()*SPOTS.length)];goP(S,a,[s[0]+.3,s[1]+.4],()=>{a.mode='idle';a.wait=1+Math.random()*3})}
function goP(S,a,to,then){a.path=S.grid.path(a.pos,to);a.then=then;a.mode='walk'}

function holdMesh(k){const{mesh,mat,rbox}=L;const g=new T.Group();if(k==='book'){const b=mesh(rbox(.2,.26,.04,.01),mat('#c2456a'));g.add(b);const pg=mesh(rbox(.18,.24,.03,.005),mat('#fff6e0'));pg.position.z=.01;g.add(pg)}else if(k==='phone'){const b=mesh(rbox(.06,.12,.012,.006),mat('#2b2b38'));g.add(b)}else if(k==='pad'){const b=mesh(rbox(.16,.05,.08,.02),mat('#3b3b4a'));g.add(b)}return g}

const Home3D={
 S:null,
 mount(host,opt){if(!this.S)this.S=create(host,opt);const S=this.S;S.host=host;S.opt=opt;if(S.R.domElement.parentNode!==host)host.prepend(S.R.domElement);S.resize();return this},
 sync(st){const S=this.S;if(!S)return;build(S,st);S.st=st},
 frame(dt,noRender){const S=this.S;if(!S||!S.st)return;S.t+=dt;const t=S.t,st=S.st,rm=S.opt.reduced&&S.opt.reduced();
  for(const id in S.people){const p=S.people[id];plan(S,p,st,t);
   if(p.wait>0){p.wait-=dt;if(p.wait<=0&&p.after){const f=p.after;p.after=null;f()}}
   else if(p.path.length){const tg=p.path[0],dx=tg[0]-p.pos[0],dz=tg[1]-p.pos[1],d=Math.hypot(dx,dz);const stp=Math.min(d,p.speed*dt);if(d>1e-4){p.pos[0]+=dx/d*stp;p.pos[1]+=dz/d*stp;p.face=Math.atan2(dx,dz)}p.pose='walk';if(d<.05){p.path.shift();if(!p.path.length){p.pose='idle';if(p.then){const f=p.then;p.then=null;f()}}}}
   if(p.faceTo&&!p.path.length){p.face=Math.atan2(p.faceTo[0]-p.pos[0],p.faceTo[1]-p.pos[1]);p.faceTo=null}
   // what's in their hand
   if((p.hold||null)!==(p.held||null)){const h=p.v.A&&p.v.A.R&&p.v.A.R.hand;if(h){if(p.hm){h.remove(p.hm);p.hm=null}if(p.hold){L.useMats(MCH);try{p.hm=holdMesh(p.hold)}finally{L.useMats(null)}p.hm.position.set(0,p.v.rig?-.02:-.06,p.v.rig?.06:.08);h.add(p.hm)}}p.held=p.hold}
   const C=p.C,lying=p.lying&&p.pose==='lie';
   if(lying){C.position.set(P.bed[0]+1.02,.66,P.bed[1]);C.rotation.y=Math.PI/2;p.Rt.rotation.x+=(-Math.PI/2-p.Rt.rotation.x)*Math.min(1,dt*4)}
   else{p.Rt.rotation.x+=(0-p.Rt.rotation.x)*Math.min(1,dt*6);C.position.set(p.pos[0],p.v.rig?0:(p.pose.startsWith('sit')?(p.sitY||.5)-.5:0),p.pos[1]);C.rotation.y=L.angLerp(C.rotation.y,p.face,1-Math.pow(.0001,dt))}
   const sc=C.scale.x||1;const ps={v:p.v,sitY:p.pose.startsWith('sit')?(p.sitY||.5)/sc:0.5};
   if(p.v.rig)L.animateRig(ps,p.pose==='lie'?'lie':p.pose,dt,t,p.path.length?p.speed/sc:0);else L.animate(p.v,p.pose==='lie'?'idle':p.pose==='phone'||p.pose==='jacks'||p.pose==='cook'||p.pose==='pet'?'idle':p.pose==='sit_game'?'sit_menu':p.pose,dt,t,p.path.length?p.speed:0)}
  for(const a of S.pets){petPlan(S,a,st);
   if(a.wait>0){a.wait-=dt;if(a.wait<=0&&a.mode!=='walk')a.mode='idle'}
   else if(a.path.length){const tg=a.path[0],dx=tg[0]-a.pos[0],dz=tg[1]-a.pos[1],d=Math.hypot(dx,dz);const stp=Math.min(d,a.speed*dt);if(d>1e-4){a.pos[0]+=dx/d*stp;a.pos[1]+=dz/d*stp;a.face=Math.atan2(dx,dz)}if(d<.05){a.path.shift();if(!a.path.length){a.mode='idle';if(a.then){const f=a.then;a.then=null;f()}}}}
   if(a.faceTo&&!a.path.length){a.face=Math.atan2(a.faceTo[0]-a.pos[0],a.faceTo[1]-a.pos[1]);a.faceTo=null}
   a.root.position.set(a.pos[0],0,a.pos[1]);a.root.rotation.y=L.angLerp(a.root.rotation.y,a.face,1-Math.pow(.0005,dt));animPet(a,a.mode,dt,t,a.path.length>0)}
  // ambient
  const A=S.amb;if(A.tv){const on=st.act==='play';const sc=A.tv.userData.scr;sc.material.emissive.set(on?['#6fd3ff','#ff7fb0','#9be15d','#ffc53d'][Math.floor(t*1.5)%4]:'#000000');sc.material.emissiveIntensity=on?.9:0;S.tvl.intensity=on?.9+.3*Math.sin(t*5):0}
  if(!rm){if(A.win)A.win.userData.curtains.forEach((c,i)=>c.rotation.z=Math.sin(t*.9+i)*.02);for(const k in A){const o=A[k];if(o&&o.userData&&o.userData.sway)o.userData.sway.rotation.z=Math.sin(t*.8)*.05;if(o&&o.userData&&o.userData.breath)o.userData.breath.scale.y=.7+.04*Math.sin(t*1.6)}
   if(A.stove){const cooking=st.act==='cook'||st.act==='eat';A.stove.visible=st.act==='cook';A.stove.userData.lid.position.y=.96+(cooking?Math.max(0,Math.sin(t*9))*.02:0)}}
  if(!noRender)S.R.render(S.scene,S.cam)},
 /* screen point above someone's head, for speech bubbles */
 anchor(id,h=2.05){const S=this.S;if(!S)return null;const p=S.people[id];if(!p)return null;const v=new T.Vector3();if(p.lying)v.set(P.bed[0]-.4,1.1,P.bed[1]);else v.set(p.pos[0],h*(p.C.scale.x||1)*(p.pose.startsWith('sit')?.8:1),p.pos[1]);v.project(S.cam);const w=S.host.clientWidth,hh=S.R.domElement.clientHeight;return[(v.x+1)/2*w,(1-v.y)/2*hh]},
 rebuild(){if(this.S)this.S.key=''},
 snap(){const S=this.S;if(!S||!S.st)return null;S.R.render(S.scene,S.cam);return S.R.domElement.toDataURL('image/png')},
 dispose(){const S=this.S;if(!S)return;S.R.dispose();S.R.domElement.remove();this.S=null}};
Home3D.makePet=p=>{L=root.Diner3D.lib;L.setT();T=L.T;L.useMats(MCH);try{return makePet(p)}finally{L.useMats(null)}};Home3D.animPet=animPet;
root.Home3D=Home3D;
})(typeof window!=='undefined'?window:globalThis);
