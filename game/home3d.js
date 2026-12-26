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

/* ================= SimsPack: read furniture out of .package files =================
   A player can drop in custom content they already have for The Sims 4. It is read here, on their own
   computer: shapes, colors and names come out as plain arrays and nothing is ever sent anywhere.
   read(buffer, inflate) -> {items:[{name,price,desc,meshes,swatches,size}], why} */
const SimsPack=(()=>{
const T_MODL=0x01661233,T_MLOD=0x01D10F34,T_IMG=0x00B2D882,T_COBJ=0x319E4F1D,T_OBJD=0xC0DB5AE7,T_STBL=0x220557DA,T_RLE2=0x3453CF95,T_CASP=0x034AEECB;
const fnv=s=>{let h=0x811c9dc5;s=s.toLowerCase();for(let i=0;i<s.length;i++)h=Math.imul(h,0x01000193)^s.charCodeAt(i);return h>>>0};
function refpack(b){let i=2;const n=b[0]&0x80?4:3;let size=0;for(let k=0;k<n;k++)size=size*256+b[i++];if(size>2e8)throw Error('too big');const o=new Uint8Array(size);let q=0;
 while(i<b.length&&q<size){const c=b[i++];let p,L=0,f=0;if(c<0x80){const a=b[i++];p=c&3;L=((c>>2)&7)+3;f=((c&0x60)<<3)+a+1}else if(c<0xC0){const a=b[i++],d=b[i++];p=a>>6;L=(c&0x3f)+4;f=((a&0x3f)<<8)+d+1}else if(c<0xE0){const a=b[i++],d=b[i++],e=b[i++];p=c&3;L=((c&0x0c)<<6)+e+5;f=((c&0x10)<<12)+(a<<8)+d+1}else if(c<0xFC)p=((c&0x1f)+1)*4;else p=c&3;
  while(p--)o[q++]=b[i++];while(L--){o[q]=o[q-f];q++}if(c>=0xFC)break}return o}
async function open(buf,inflate){const b=new Uint8Array(buf),v=new DataView(buf);if(b.length<96||v.getUint32(0,true)!==0x46504244)throw Error('not a package');if(v.getUint32(4,true)!==2)return{old:1,list:[]};
 const n=v.getUint32(36,true);let p=v.getUint32(64,true)||v.getUint32(40,true);if(n>2e5||p>=b.length&&n)throw Error('damaged');const fl=n?v.getUint32(p,true):0;p+=4;const c={};for(let k=0;k<3;k++)if(fl>>k&1){c[k]=v.getUint32(p,true);p+=4}
 const list=[];for(let i=0;i<n;i++){const e=[];for(let k=0;k<8;k++){if(k in c)e.push(c[k]);else if(k===7&&!(e[5]>>>31))e.push(0);else{e.push(v.getUint32(p,true));p+=4}}list.push({t:e[0],g:e[1],id:((BigInt(e[2])<<32n)|BigInt(e[3])).toString(16),off:e[4],len:e[5]&0x7fffffff,m:e[7]&0xffff})}
 const by=new Map();for(const r of list){by.set(r.t+'|'+r.id,r);by.set(r.t+'|'+r.g+'|'+r.id,r)}
 const get=async r=>{if(!r)return null;if(r.d)return r.d;let d=b.subarray(r.off,r.off+r.len);if(r.m===0x5A42)d=await inflate(d);else if(r.m===0xFFFF||r.m===0xFFFE)d=refpack(d);else if(r.m===0xFFE0)return null;return r.d=d};
 return{list,by,get}}
const dv=d=>new DataView(d.buffer,d.byteOffset,d.byteLength);
/* a scene file: a set of chunks that point at each other or at other resources */
function rcol(d){const v=dv(d),pub=v.getUint32(4,true),nr=v.getUint32(12,true),nc=v.getUint32(16,true);if(nr>5000||nc>5000)throw Error('damaged');let p=20;const key=()=>{const id=((BigInt(v.getUint32(p+4,true))<<32n)|BigInt(v.getUint32(p,true))).toString(16),t=v.getUint32(p+8,true),g=v.getUint32(p+12,true);p+=16;return{t,g,id}};
 const ch=[],res=[];for(let i=0;i<nc;i++)ch.push(key());for(let i=0;i<nr;i++)res.push(key());for(let i=0;i<nc;i++){const o=v.getUint32(p,true),l=v.getUint32(p+4,true);p+=8;ch[i].d=nc===1&&!l?d.subarray(o):d.subarray(o,o+l)}
 const at=r=>{if(!r)return null;const k=r>>>28,i=(r&0x0fffffff)-1;return k===0?ch[i]:k===1?ch[i+pub]:k===3?res[i]:null};return{ch,res,at}}
const tag=d=>d&&d.length>=4?String.fromCharCode(d[0],d[1],d[2],d[3]):'';
function material(R,c){/* {map:id of the picture, uv:scale, shader} */const v=dv(c.d),ver=v.getUint32(4,true),o={shader:v.getUint32(12,true),uv:null,map:null};const s=ver<0x103?20:28;const n=v.getUint32(s+12,true);
 for(let i=0;i<n&&i<200;i++){const p=s+16+i*16,f=v.getUint32(p,true),ty=v.getUint32(p+4,true),k=v.getUint32(p+8,true),q=s+v.getUint32(p+12,true);
  if(f===0x6CC0FD85&&(ty===4||ty===0x10004)){if(k===4){const r=v.getUint32(q,true),t=R.at(r)||null;if(t)o.map=t.id;else o.map=((BigInt(v.getUint32(q+4,true))<<32n)|BigInt(v.getUint32(q,true))).toString(16)}else o.map=((BigInt(v.getUint32(q+4,true))<<32n)|BigInt(v.getUint32(q,true))).toString(16)}
  else if(f===0x420520E9&&ty===1)o.uv=Array.from({length:k},(_,j)=>v.getFloat32(q+j*4,true));else if((f===0x637DAA05||f===0x04A5DAA3)&&ty===1&&k>=3)o.col=[0,1,2].map(j=>v.getFloat32(q+j*4,true))}
 return o}
function vfmt(c){const v=dv(c.d),n=v.getUint32(12,true),L=[];for(let i=0;i<n;i++){const p=20+i*4;L.push({u:c.d[p],n:c.d[p+1],f:c.d[p+2],o:c.d[p+3]})}return{stride:v.getUint32(8,true),L}}
function meshOf(R,v,p,ver){const q=p+4,u=k=>v.getUint32(q+k*4,true);return{mat:u(1),vf:u(2),vb:u(3),ib:u(4),flags:u(5)>>>8,prim:u(5)&255,so:u(6),sv:u(7),si:u(8),mv:u(9),vc:u(10),pc:u(11)}}
function geometry(R,m,uvs){const V=R.at(m.vb),I=R.at(m.ib),F=R.at(m.vf);if(!V||!I||!F||!V.d||!I.d||!F.d||m.prim!==3||m.vc>3e5||m.pc>4e5)return null;const f=vfmt(F),v=dv(V.d),P=f.L.find(x=>x.u===0),N=f.L.find(x=>x.u===1),U=f.L.find(x=>x.u===2);if(!P)return null;
 const pos=new Float32Array(m.vc*3),nor=new Float32Array(m.vc*3),uv=new Float32Array(m.vc*2),b0=16+m.so;if(b0+m.vc*f.stride>V.d.length+3)return null;
 for(let i=0;i<m.vc;i++){const b=b0+i*f.stride;let p=b+P.o;
  if(P.f===2||P.f===3)for(let k=0;k<3;k++)pos[i*3+k]=v.getFloat32(p+k*4,true);else if(P.f===7||P.f===12){const w=v.getUint16(p+6,true)||(P.f===7?32767:511);for(let k=0;k<3;k++)pos[i*3+k]=v.getInt16(p+k*2,true)/w}else return null;
  if(N){p=b+N.o;if(N.f===5||N.f===8||N.f===4)for(let k=0;k<3;k++)nor[i*3+k]=V.d[p+(N.f===5?2-k:k)]/127.5-1;else if(N.f===2)for(let k=0;k<3;k++)nor[i*3+k]=v.getFloat32(p+k*4,true);else if(N.f===7)for(let k=0;k<3;k++)nor[i*3+k]=v.getInt16(p+k*2,true)/32767}
  if(U){p=b+U.o;const s=uvs&&uvs[0]||1/32767;if(U.f===1||U.f===2)for(let k=0;k<2;k++)uv[i*2+k]=v.getFloat32(p+k*4,true);else if(U.f===6)for(let k=0;k<2;k++)uv[i*2+k]=v.getInt16(p+k*2,true)*s;else if(U.f===7)for(let k=0;k<2;k++)uv[i*2+k]=v.getInt16(p+k*2,true)/32767}}
 const w=dv(I.d),fl=w.getUint32(8,true),big=fl&2,df=fl&1,n=m.pc*3,ix=new Uint32Array(n);let last=0;const tot=(I.d.length-16)/(big?4:2),end=Math.min(tot,m.si+n);let q=0;for(let i=df?0:m.si;i<end;i++){let c=big?w.getInt32(16+i*4,true):df?w.getInt16(16+i*2,true):w.getUint16(16+i*2,true);if(df){c+=last;last=c}if(i>=m.si)ix[q++]=c}
 let mx=0,mn=1e9;for(const i of ix){if(i>mx)mx=i;if(i<mn)mn=i}if(mx>=m.vc){if(mx-m.mv<m.vc&&mn>=m.mv)for(let i=0;i<n;i++)ix[i]-=m.mv;else return null}
 return{pos,nor:N?nor:null,uv:U?uv:null,ix}}
/* DXT pictures to plain pixels. Sims 4 keeps the blocks "shuffled" (DST) */
function dds(d,max=512){if(tag(d)!=='DDS ')return null;const v=dv(d);let h=v.getUint32(12,true),w=v.getUint32(16,true),mips=Math.max(1,v.getUint32(28,true));const cc=tag(d.subarray(84)),bits=v.getUint32(88,true);let b=d.subarray(128);if(w>8192||h>8192||!w||!h)return null;
 const five=/^D[XS]T5$/.test(cc),one=/^D[XS]T1$/.test(cc);if(!five&&!one){if(bits!==32||b.length<w*h*4)return null;const o=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){o[i*4]=b[i*4+2];o[i*4+1]=b[i*4+1];o[i*4+2]=b[i*4];o[i*4+3]=b[i*4+3]}return{w,h,d:o}}
 const S=five?16:8;if(cc[1]==='S'){const n=b.length/S|0,o=new Uint8Array(n*S);if(one){for(let i=0;i<n;i++){o.set(b.subarray(i*4,i*4+4),i*8);o.set(b.subarray(n*4+i*4,n*4+i*4+4),i*8+4)}}else{const o2=n*2,o1=n*6,o3=n*12;for(let i=0;i<n;i++){o.set(b.subarray(i*2,i*2+2),i*16);o.set(b.subarray(o1+i*6,o1+i*6+6),i*16+2);o.set(b.subarray(o2+i*4,o2+i*4+4),i*16+8);o.set(b.subarray(o3+i*4,o3+i*4+4),i*16+12)}}b=o}
 let off=0;while(mips>1&&(w>max||h>max)){off+=Math.max(1,w+3>>2)*Math.max(1,h+3>>2)*S;w=Math.max(1,w>>1);h=Math.max(1,h>>1);mips--}
 const bw=Math.max(1,w+3>>2),bh=Math.max(1,h+3>>2);if(off+bw*bh*S>b.length)return null;const o=new Uint8ClampedArray(w*h*4),C=new Uint8Array(16),A=new Uint8Array(8);let p=off;
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++,p+=S){let q=p;if(five){const a=b[p],c=b[p+1];A[0]=a;A[1]=c;if(a>c)for(let i=1;i<7;i++)A[i+1]=((7-i)*a+i*c)/7;else{for(let i=1;i<5;i++)A[i+1]=((5-i)*a+i*c)/5;A[6]=0;A[7]=255}q=p+8}
  const c0=b[q]|b[q+1]<<8,c1=b[q+2]|b[q+3]<<8;for(const[c,i]of[[c0,0],[c1,4]]){C[i]=(c>>11)*255/31;C[i+1]=(c>>5&63)*255/63;C[i+2]=(c&31)*255/31;C[i+3]=255}
  const t=one&&c0<=c1;for(let k=0;k<3;k++){C[8+k]=t?(C[k]+C[4+k])/2:(2*C[k]+C[4+k])/3;C[12+k]=t?0:(C[k]+2*C[4+k])/3}C[11]=255;C[15]=t?0:255;
  for(let i=0;i<16;i++){const X=x*4+(i&3),Y=y*4+(i>>2);if(X>=w||Y>=h)continue;const k=(b[q+4+(i>>2)]>>((i&3)*2)&3)*4,z=(Y*w+X)*4;o[z]=C[k];o[z+1]=C[k+1];o[z+2]=C[k+2];if(five){const bit=i*3,by=p+2+(bit>>3),sh=bit&7;o[z+3]=A[(b[by]|(bit>>3<5?b[by+1]<<8:0))>>sh&7]}else o[z+3]=C[k+3]}}
 return{w,h,d:o}}
/* RLE2 pictures: runs of empty, solid or full DXT5 blocks */
function rle(d,max=512){const cc=tag(d),vr=tag(d.subarray(4));if(cc!=='DXT5'||vr!=='RLE2')return null;const v=dv(d);let w=v.getUint16(8,true),h=v.getUint16(10,true);const n=v.getUint16(12,true);const H=[];for(let i=0;i<n;i++){const p=16+i*20;H.push([0,1,2,3,4].map(k=>v.getUint32(p+k*4,true)))}let i=0,W=w,Y=h;while(i<n-1&&(W>max||Y>max)){i++;W>>=1;Y>>=1}
 let[c,o2,o3,o0,o1]=H[i];const end=i+1<n?H[i+1][0]:H[0][1],bl=Math.max(1,W+3>>2)*Math.max(1,Y+3>>2),o=new Uint8Array(128+bl*16);o.set([68,68,83,32]);const x=dv(o);x.setUint32(12,Y,true);x.setUint32(16,W,true);x.setUint32(28,1,true);o.set([68,88,84,53],84);let q=128;
 for(;c<end;c+=2){const m=v.getUint16(c,true),op=m&3;for(let k=m>>2;k--&&q<o.length;q+=16){if(op===0){o[q+1]=5;o[q+8]=o[q+9]=255}else{if(op===1){o.set(d.subarray(o0,o0+2),q);o.set(d.subarray(o1,o1+6),q+2);o0+=2;o1+=6}else{o[q+1]=5;o.fill(255,q+2,q+8)}o.set(d.subarray(o2,o2+4),q+8);o.set(d.subarray(o3,o3+4),q+12);o2+=4;o3+=4}}}
 return dds(o,max)}
function strings(d,out){if(tag(d)!=='STBL')return;const v=dv(d),n=v.getUint32(7,true),td=new TextDecoder();let p=21;for(let i=0;i<n&&p+7<=d.length;i++){const k=v.getUint32(p,true),l=v.getUint16(p+5,true);p+=7;const s=td.decode(d.subarray(p,p+l)).trim();p+=l;if(s&&!out.has(k))out.set(k,s)}}
/* the object record: a table of typed fields */
function objd(d){const v=dv(d),o={};let p=v.getUint32(2,true);const n=v.getUint16(p,true);p+=2;const td=new TextDecoder();const str=q=>td.decode(d.subarray(q+4,q+4+v.getUint32(q,true)));
 for(let i=0;i<n;i++,p+=8){const k=v.getUint32(p,true),q=v.getUint32(p+4,true);if(k===0xE7F07786)o.name=str(q);else if(k===0xECD5A95F)o.variant=str(q);else if(k===0xE4F4FAA4)o.price=v.getUint32(q,true);else if(k===0x8D20ACC6){const c=v.getUint32(q,true)/4;o.models=[];for(let j=0;j<c&&j<8;j++){const z=q+4+j*16;o.models.push(((BigInt(v.getUint32(z,true))<<32n)|BigInt(v.getUint32(z+4,true))).toString(16))}}}return o}
async function read(buf,inflate){const P=await open(buf,inflate);if(P.old)return{items:[],why:'old'};const of=t=>P.list.filter(r=>r.t===t),names=new Map();for(const r of of(T_STBL).sort((a,b)=>parseInt(a.id.padStart(16,'0').slice(0,2),16)-parseInt(b.id.padStart(16,'0').slice(0,2),16)))try{const d=await P.get(r);d&&strings(d,names)}catch(e){}
 const objs=[];for(const r of of(T_OBJD))try{const o=objd(await P.get(r)),c=P.by.get(T_COBJ+'|'+r.id);if(c){const v=dv(await P.get(c));o.title=names.get(v.getUint32(8,true));o.cost=v.getUint32(16,true)}objs.push(o)}catch(e){}
 const items=[];let bad=0;const pics=new Map();const pic=async id=>{if(!id)return null;if(pics.has(id))return pics.get(id);let o=null;try{const r=P.by.get(T_IMG+'|'+id)||P.by.get(T_RLE2+'|'+id);if(r){const d=await P.get(r);o=tag(d)==='DDS '?dds(d):rle(d)}}catch(e){}pics.set(id,o);return o};
 for(const mr of of(T_MODL))try{const R=rcol(await P.get(mr)),mc=R.ch.find(c=>tag(c.d)==='MODL');if(!mc)continue;const v=dv(mc.d),n=v.getUint32(8,true),ver=v.getUint32(4,true);let p=12+24;if(ver>=0x300)p+=20;else if(ver>=258)p+=4+v.getUint32(p,true)*24+8;
   const lods=[];for(let i=0;i<n&&p+20<=mc.d.length;i++,p+=20)lods.push([v.getUint32(p+8,true),v.getUint32(p,true)]);lods.sort((a,b)=>a[0]-b[0]);
   const mine=objs.filter(o=>o.models&&o.models.includes(mr.id)),vars=mine.map(o=>o.variant?fnv(o.variant):0);let got=null;
   for(const[lid,ref]of lods){if(lid>=0x10000)continue;let R2=R,mc2=R.at(ref);if(mc2&&!mc2.d){const r=P.by.get(T_MLOD+'|'+mc2.g+'|'+mc2.id)||P.by.get(T_MLOD+'|'+mc2.id);if(!r)continue;R2=rcol(await P.get(r));mc2=R2.ch.find(c=>tag(c.d)==='MLOD')}if(!mc2||tag(mc2.d)!=='MLOD')continue;
    const w=dv(mc2.d),c=w.getUint32(8,true);let q=12;const meshes=[];for(let i=0;i<c;i++){const sz=w.getUint32(q,true),m=meshOf(R2,w,q);q+=4+sz;const M=R2.at(m.mat);if(m.flags&8||!M||!M.d)continue;
      const mats=[];if(tag(M.d)==='MTST'){const x=dv(M.d),mv=x.getUint32(4,true),k=x.getUint32(16,true),st=mv<0x300?8:12;for(let j=0;j<k&&20+j*st+8<=M.d.length;j++){const a=R2.at(x.getUint32(20+j*st,true));if(st===12&&x.getUint32(24+j*st,true)&&mats.length)continue;if(a&&a.d&&tag(a.d)==='MATD')mats.push([x.getUint32(20+j*st+st-4,true),material(R2,a)])}}else if(tag(M.d)==='MATD')mats.push([0,material(R2,M)]);if(!mats.length)continue;
      const g=geometry(R2,m,mats[0][1].uv);if(!g||!g.ix.length||!g.uv&&!mats[0][1].map)continue;meshes.push(Object.assign(g,{mats,flags:m.flags}))}
    if(meshes.length){got=meshes;break}}
   if(!got){bad++;continue}
   const sts=[...new Set(got.flatMap(m=>m.mats.map(x=>x[0])))],use=vars.filter(h=>h&&sts.includes(h)),keys=use.length?[...new Set(use)]:[sts.includes(0)?0:sts[0]];const sw=[];
   for(const k of keys.slice(0,24)){const maps=[];for(const m of got){const e=(m.mats.find(x=>x[0]===k)||m.mats[0])[1];maps.push({pic:await pic(e.map),id:e.map,col:e.col})}sw.push(maps)}
   const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const m of got)for(let i=0;i<m.pos.length;i++){const a=i%3;if(m.pos[i]<lo[a])lo[a]=m.pos[i];if(m.pos[i]>hi[a])hi[a]=m.pos[i]}
   const o=mine[0]||{};items.push({name:(mine.map(x=>x.title).find(Boolean)||(o.name||'').replace(/^.*:/,'').replace(/[_-]+/g,' ')||'').slice(0,40),price:o.cost||o.price||0,lo,hi,meshes:got.map(({pos,nor,uv,ix})=>({pos,nor,uv,ix})),swatches:sw})}catch(e){bad++;read.err=e}
 return{items,why:items.length?'':bad?'broken':of(T_CASP).length?'clothes':of(T_OBJD).length||of(T_COBJ).length||of(T_IMG).length?'recolor':'other'}}
return{read}})();
root.SimsPack=SimsPack;


/* ================= Estate3D: decorate the homes you own =================
   One room per property. game.js owns the data (items, prices, saving); this draws it,
   lets the player drag things around, and reports changes through opt.onMove / opt.onSelect. */
const EMAT={};
const RY=[0,Math.PI/2,Math.PI,-Math.PI/2];
const bx=(g,w,h,d,c,x,y,z,o,r=.03)=>{const m=L.mesh(L.rbox(w,h,d,r),L.mat(c,o),1);m.position.set(x,y,z);g.add(m);return m};
const cy=(g,a,b,h,c,x,y,z,o,n=18)=>{const m=L.mesh(L.cyl(a,b,h,n),L.mat(c,o),1);m.position.set(x,y,z);g.add(m);return m};
const sp=(g,r,c,x,y,z,o,s)=>{const m=L.mesh(L.sph(r),L.mat(c,o),1);m.position.set(x,y,z);if(s)m.scale.set(...s);g.add(m);return m};
const legs=(g,w,d,h,c)=>{for(const x of[-w,w])for(const z of[-d,d])bx(g,.06,h,.06,c,x,h/2,z,null,.015)};
const WOOD='#8a5a34',DW='#6b4428',MET={metalness:.55,roughness:.32},glow=(c,i=.9)=>({emissive:c,emissiveIntensity:i});
/* richer colors than the shared palette: hex values are drawn part way to linear light */
const deepC=c=>{const a=new T.Color(c),b=a.clone().convertSRGBToLinear();return'#'+a.lerp(b,.72).getHexString()};
function deepMats(f){const m0=L.mat;L.useMats(EMAT);L.mat=(c,o)=>m0(deepC(c),o);try{return f()}finally{L.mat=m0;L.useMats(null)}}
const FM={
 bed:c=>{const g=new T.Group(),b=bedM(c,'#ffffff');b.rotation.y=-Math.PI/2;g.add(b);return g},
 bunk:c=>{const g=new T.Group();for(const y of[.35,1.35]){bx(g,1,.12,1.95,WOOD,0,y,0);bx(g,.9,.14,1.8,'#fbf6ee',0,y+.12,0);bx(g,.93,.08,1.2,c,0,y+.2,.28);bx(g,.6,.12,.32,'#ffffff',0,y+.24,-.68)}for(const x of[-.48,.48])for(const z of[-.95,.95])bx(g,.08,1.95,.08,DW,x,.97,z);for(let i=0;i<5;i++)bx(g,.05,.04,.4,DW,.53,.35+i*.24,.6);return g},
 sofa:c=>sofaM(c),
 armchair:c=>{const g=new T.Group(),d=L.shade(c,-.12);bx(g,.95,.4,.8,c,0,.24,0,null,.1);bx(g,.95,.62,.2,d,0,.68,-.32,null,.09);for(const x of[-.44,.44])bx(g,.17,.52,.8,d,x,.4,0,null,.07);bx(g,.62,.12,.58,L.shade(c,.07),0,.48,.06,null,.05);return g},
 bean:c=>{const g=new T.Group();sp(g,.44,c,0,.24,0,null,[1,.6,1]);sp(g,.28,L.shade(c,.06),0,.42,-.16,null,[1,.8,.7]);return g},
 coffee:c=>{const g=new T.Group();bx(g,1.1,.08,.6,c,0,.4,0);legs(g,.46,.22,.38,DW);bx(g,.3,.04,.22,'#3d7bd9',-.2,.46,0,null,.01);cy(g,.05,.045,.1,'#ffffff',.28,.49,.05);return g},
 dining:c=>{const g=new T.Group();bx(g,1.7,.08,.95,c,0,.76,0);legs(g,.75,.38,.74,DW);for(const x of[-.45,.45])for(const s of[-1,1]){const h=chairM(L.shade(c,-.08));h.position.set(x,0,s*.68);h.rotation.y=s>0?Math.PI:0;g.add(h)}cy(g,.1,.07,.16,'#5bb6d6',0,.88,0);for(let i=0;i<4;i++)sp(g,.05,['#ff7fae','#ffd34a','#fff','#ff8a5a'][i],Math.cos(i*1.6)*.06,1.02+i%2*.05,Math.sin(i*1.6)*.06);return g},
 chair:c=>chairM(c),
 desk:c=>{const g=new T.Group();bx(g,1.4,.07,.65,c,0,.74,0);for(const x of[-.62,.62])bx(g,.07,.72,.58,DW,x,.36,0);bx(g,.4,.5,.55,L.shade(c,-.1),.4,.46,0);const s=bx(g,.62,.4,.04,'#20232e',-.12,1.05,-.15);bx(g,.56,.34,.01,'#7fd8ff',-.12,1.05,-.125,glow('#4fb8ff',.7),.004);cy(g,.03,.03,.14,'#444',-.12,.82,-.16);bx(g,.4,.02,.14,'#f3f3f6',-.12,.79,.12);return g},
 shelf:c=>{const g=new T.Group();g.add(shelfM(Array.from({length:44},(_,i)=>['#e85d75','#ffc53d','#3d9bff','#5bb45a','#b48cff','#f08a3a',c][(i*5)%7])));return g},
 dresser:c=>{const g=new T.Group();bx(g,1.2,.85,.48,c,0,.47,0);for(let i=0;i<3;i++)for(const x of[-.29,.29]){bx(g,.52,.22,.03,L.shade(c,.08),x,.2+i*.26,.245);sp(g,.025,'#ffc53d',x,.2+i*.26,.27,MET)}cy(g,.08,.06,.16,'#ff8fb0',-.35,.98,0);sp(g,.12,'#5bb45a',-.35,1.14,0);return g},
 wardrobe:c=>{const g=new T.Group();bx(g,1.25,2,.6,c,0,1.02,0);for(const x of[-.3,.3]){bx(g,.56,1.8,.03,L.shade(c,.08),x,1.05,.305);sp(g,.03,'#ffc53d',x*.25,1.05,.33,MET)}return g},
 tv:c=>{const g=new T.Group(),t=tvM();t.rotation.y=-Math.PI/2;g.add(t);g.userData.tv=t.userData.scr;return g},
 lamp:c=>{const g=new T.Group();cy(g,.15,.18,.05,'#3b2a22',0,.03,0);cy(g,.02,.02,1.4,'#3b2a22',0,.72,0);cy(g,.16,.27,.32,c,0,1.5,0,glow(c,.55));return g},
 plant:c=>{const g=plantM(true);g.scale.setScalar(1.25);return g},
 palm:c=>{const g=new T.Group();cy(g,.22,.17,.36,c,0,.18,0);cy(g,.04,.06,1.1,'#8a6239',0,.85,0);const s=new T.Group();s.position.y=1.4;for(let i=0;i<8;i++){const l=L.mesh(L.sph(.3,12,8),L.mat(i%2?'#3f9a48':'#5bb45a'),1);const a=i/8*TAU;l.scale.set(1.3,.12,.32);l.position.set(Math.cos(a)*.34,-.02+i%2*.1,Math.sin(a)*.34);l.rotation.set(0,-a,-.35);s.add(l)}g.add(s);g.userData.sway=s;return g},
 rug:c=>{const m=rugM([c,'#fff3d6',L.shade(c,-.18),'#ffc53d']);const g=new T.Group();m.scale.set(.86,.87,1);g.add(m);return g},
 runner:c=>{const g=new T.Group();const b=bx(g,2.4,.02,.9,c,0,.012,0,{roughness:1},.008);b.castShadow=false;for(const x of[-.9,-.45,0,.45,.9]){const s=bx(g,.1,.022,.8,x%.9?'#fff3d6':L.shade(c,-.2),x,.014,0,{roughness:1},.008);s.castShadow=false}return g},
 counter:c=>{const g=new T.Group();bx(g,1.2,.82,.62,c,0,.43,0);bx(g,1.24,.07,.68,'#f2ece2',0,.88,0);for(const x of[-.29,.29]){bx(g,.52,.62,.03,L.shade(c,.08),x,.44,.315);bx(g,.16,.025,.03,'#c9ccd2',x,.68,.34,MET,.01)}cy(g,.09,.07,.12,'#e8964a',-.35,.98,0);for(let i=0;i<3;i++)sp(g,.05,['#ff6b5a','#ffc53d','#7cc242'][i],-.35+Math.cos(i*2)*.045,1.05,Math.sin(i*2)*.045);return g},
 sink:c=>{const g=new T.Group();bx(g,1.2,.82,.62,c,0,.43,0);bx(g,1.24,.07,.68,'#f2ece2',0,.88,0);bx(g,.6,.03,.4,'#aeb6c0',0,.91,.02,MET);bx(g,.5,.02,.3,'#6fb6e0',0,.925,.02,{roughness:.1});cy(g,.02,.02,.3,'#c9ccd2',0,1.05,-.22,MET);bx(g,.04,.04,.2,'#c9ccd2',0,1.2,-.13,MET,.01);for(const x of[-.29,.29])bx(g,.52,.62,.03,L.shade(c,.08),x,.44,.315);return g},
 stove:c=>{const g=new T.Group();bx(g,.8,.88,.64,c,0,.45,0);bx(g,.78,.03,.62,'#23232b',0,.905,0);for(const x of[-.18,.18])for(const z of[-.14,.14])cy(g,.11,.11,.01,'#ff6a3a',x,.925,z,glow('#ff4a1a',.35));bx(g,.56,.4,.03,'#23232b',0,.4,.32);bx(g,.46,.28,.01,'#ffb04a',0,.4,.338,glow('#ff9a3a',.5),.004);bx(g,.5,.03,.04,'#c9ccd2',0,.66,.35,MET,.01);cy(g,.12,.1,.15,'#c0c4cc',-.18,1,-.14,MET);return g},
 fridge:c=>{const g=new T.Group();bx(g,.85,1.85,.7,c,0,.94,0,{roughness:.35},.07);bx(g,.8,.02,.02,L.shade(c,-.3),0,1.25,.35,null,.005);for(const[y,h]of[[1.5,.3],[.9,.45]])bx(g,.035,h,.05,'#c9ccd2',-.33,y,.375,MET,.012);bx(g,.14,.14,.01,'#ffd34a',.1,1.5,.355,null,.004);bx(g,.12,.15,.01,'#ff8fb0',.24,1.4,.355,null,.004);return g},
 bath:c=>{const g=new T.Group();const o=L.mesh(L.sph(.5,24,16),L.mat(c,{roughness:.25}),1);o.scale.set(1.75,.75,.85);o.position.y=.38;const w=cy(g,.5,.5,.03,'#8fdcf5',0,.72,0,{roughness:.1},28);w.scale.set(1.55,1,.7);g.add(o);const rim=L.mesh(new T.TorusGeometry(.5,.06,10,32),L.mat('#ffffff',{roughness:.25}),1);rim.rotation.x=Math.PI/2;rim.scale.set(1.62,.78,1);rim.position.y=.7;g.add(rim);for(let i=0;i<9;i++)sp(g,.07+i%3*.03,'#ffffff',-.5+i*.1,.76+i%2*.04,Math.sin(i*2)*.18);cy(g,.02,.02,.35,'#ffc53d',.82,.88,0,MET);return g},
 toilet:c=>{const g=new T.Group();cy(g,.17,.13,.38,c,0,.19,.08,{roughness:.25});const s=cy(g,.22,.2,.07,'#ffffff',0,.41,.1,{roughness:.25});s.scale.z=1.25;bx(g,.46,.42,.2,c,0,.6,-.24,{roughness:.25});cy(g,.03,.03,.02,'#c9ccd2',0,.82,-.24,MET);return g},
 vanity:c=>{const g=new T.Group();bx(g,.9,.75,.5,c,0,.39,0);bx(g,.95,.06,.55,'#ffffff',0,.79,0);const b=cy(g,.22,.15,.1,'#ffffff',0,.86,.02,{roughness:.2});cy(g,.02,.02,.2,'#ffc53d',0,.94,-.2,MET);cy(g,.36,.36,.04,'#ffc53d',0,1.5,-.22,MET,28).rotation.x=Math.PI/2;cy(g,.32,.32,.045,'#d8f1ff',0,1.5,-.215,{metalness:.3,roughness:.08},28).rotation.x=Math.PI/2;return g},
 fire:c=>{const g=new T.Group();bx(g,1.6,1.2,.45,c,0,.6,0);bx(g,1.8,.1,.55,WOOD,0,1.24,0);bx(g,.85,.7,.05,'#1d1518',0,.42,.215);for(const x of[-.15,.15])cy(g,.05,.05,.5,DW,x,.14,.24).rotation.z=Math.PI/2;const f=new T.Group();f.position.set(0,.16,.26);for(let i=0;i<5;i++){const m=new T.Mesh(new T.ConeGeometry(.09,.36+i%2*.14,8),L.mat(i%2?'#ffd34a':'#ff7a2a',glow(i%2?'#ffc53d':'#ff5a1a',1.2)));m.position.set(-.24+i*.12,.2,0);f.add(m)}g.add(f);g.userData.fire=f;cy(g,.06,.06,.2,'#fff3d6',-.55,1.39,0);cy(g,.06,.06,.28,'#fff3d6',-.38,1.43,0);bx(g,.36,.3,.04,'#ffc53d',.45,1.45,0);return g},
 fish:c=>{const g=new T.Group();bx(g,1.2,.6,.45,c,0,.3,0);const w=bx(g,1.15,.6,.42,'#6fd3ff',0,.93,0,{transparent:true,opacity:.42,roughness:.05});w.castShadow=false;bx(g,1.18,.06,.45,DW,0,1.26,0);bx(g,1.1,.06,.38,'#f3d9a0',0,.66,0);const f=[];for(let i=0;i<4;i++){const q=new T.Group();const col=['#ff8a3a','#ffd34a','#ff5d8a','#8f7aff'][i];sp(q,.055,col,0,0,0,null,[1.4,.9,.5]);const t=new T.Mesh(new T.ConeGeometry(.04,.07,4),L.mat(col));t.rotation.z=-Math.PI/2;t.position.x=-.09;q.add(t);q.position.set(0,.8+i*.1,-.1+i*.06);g.add(q);f.push(q)}for(const x of[-.4,.3,.45])cy(g,.015,.02,.3,'#3f9a48',x,.82,-.05);g.userData.fish=f;return g},
 piano:c=>{const g=new T.Group();bx(g,1.5,1.15,.45,c,0,.58,-.08,{roughness:.25});bx(g,1.45,.1,.35,c,0,.72,.28,{roughness:.25});bx(g,1.32,.03,.2,'#ffffff',0,.785,.33,null,.008);for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)bx(g,.05,.035,.11,'#1c1c26',-.6+i*.1,.8,.29,null,.008);for(const x of[-.66,.66])bx(g,.08,.68,.08,c,x,.34,.38);bx(g,.8,.07,.34,DW,0,.46,.75);legs(g,.01,.01,.01,DW);for(const x of[-.34,.34])bx(g,.06,.44,.28,DW,x,.22,.75);return g},
 arcade:c=>{const g=new T.Group();bx(g,.72,1.8,.6,c,0,.92,-.05);const s=bx(g,.56,.46,.02,'#7fd8ff',0,1.32,.26,glow('#4fb8ff',.8),.006);bx(g,.7,.1,.34,'#2b2b38',0,.98,.32);cy(g,.015,.015,.12,'#c9ccd2',-.18,1.08,.34);sp(g,.04,'#ff4d63',-.18,1.16,.34);for(let i=0;i<3;i++)cy(g,.03,.03,.03,['#ffc53d','#5bd6c4','#ff8fb0'][i],.04+i*.1,1.04,.34);bx(g,.66,.18,.04,'#ffd34a',0,1.7,.26,glow('#ffb02e',.7),.01);g.userData.scr=s;return g},
 pool:c=>{const g=new T.Group();bx(g,2.4,.2,1.35,DW,0,.76,0);bx(g,2.2,.03,1.15,c,0,.865,0,{roughness:1},.008);for(const x of[-1.05,1.05])for(const z of[-.52,.52])cy(g,.07,.09,.7,DW,x,.35,z);for(const x of[-1.08,0,1.08])for(const z of[-.56,.56])cy(g,.07,.07,.01,'#17131c',x,.885,z);let i=0;for(let r=0;r<4;r++)for(let k=0;k<=r;k++)sp(g,.045,['#ffc53d','#3d7bd9','#e23d4b','#8f7aff','#ff8a3a','#2bb673','#7a2f3a','#17131c'][i++%8],.4+r*.085,.92,(k-r/2)*.095,{roughness:.2});sp(g,.045,'#ffffff',-.6,.92,0,{roughness:.2});const q=cy(g,.012,.02,1.3,'#e8c27a',-.2,.93,.35);q.rotation.set(Math.PI/2,0,1.35);return g},
 hottub:c=>{const g=new T.Group();cy(g,.95,.95,.7,c,0,.35,0,null,32);for(let i=0;i<20;i++){const a=i/20*TAU;const b=bx(g,.2,.72,.05,i%2?WOOD:'#9a683e',Math.cos(a)*.95,.36,Math.sin(a)*.95);b.rotation.y=-a+Math.PI/2}cy(g,.85,.85,.03,'#6fd8f5',0,.68,0,{roughness:.08},32);const u=[];for(let i=0;i<8;i++)u.push(sp(g,.06,'#ffffff',Math.cos(i*2.4)*.5,.7,Math.sin(i*2.4)*.5));g.userData.bub=u;return g},
 player:c=>{const g=new T.Group();bx(g,.7,.6,.5,c,0,.32,0);for(const x of[-.17,.17])bx(g,.26,.44,.02,L.shade(c,-.2),x,.33,.255);bx(g,.62,.1,.44,DW,0,.68,0);const d=cy(g,.18,.18,.02,'#17131c',-.06,.745,0,null,28);cy(g,.06,.06,.022,'#ff4d63',-.06,.747,0);bx(g,.02,.02,.24,'#c9ccd2',.2,.77,.02,MET,.005).rotation.y=.4;g.userData.spin=d;return g},
 statue:c=>{const g=new T.Group();bx(g,.6,.4,.6,'#efe9df',0,.2,0);bx(g,.48,.08,.48,c,0,.44,0);const s=new T.Mesh(new T.TorusKnotGeometry(.24,.075,72,10),L.mat(c,{metalness:.6,roughness:.25}));s.castShadow=true;s.position.y=.92;g.add(s);g.userData.turn=s;return g},
 /* wall pieces: built facing +z, centered on the wall point */
 window:(c,st)=>windowM(st.night,st.dusk,c),
 art:c=>{const g=frameM();return g},
 abstract:c=>{const g=new T.Group();bx(g,.9,1.15,.05,'#2b1630',0,0,0);const t=L.canvasTex(96,128,(x,w,h)=>{x.fillStyle='#fff6e6';x.fillRect(0,0,w,h);[[30,40,26,c],[62,64,30,'#ffc53d'],[38,94,20,'#1bb5a5']].forEach(([a,b,r,k])=>{x.fillStyle=k;x.globalAlpha=.88;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()});x.globalAlpha=1;x.strokeStyle='#2b1630';x.lineWidth=3;x.beginPath();x.moveTo(10,118);x.quadraticCurveTo(50,20,88,60);x.stroke()});const m=new T.Mesh(new T.PlaneGeometry(.8,1.05),new T.MeshStandardMaterial({map:t}));m.position.z=.03;g.add(m);return g},
 mirror:c=>{const g=new T.Group();const a=cy(g,.5,.5,.05,c,0,0,0,MET,36);a.rotation.x=Math.PI/2;const b=cy(g,.44,.44,.055,'#dff3ff',0,0,.004,{metalness:.35,roughness:.06},36);b.rotation.x=Math.PI/2;return g},
 clock:c=>{const g=new T.Group();cy(g,.32,.32,.05,c,0,0,0,null,30).rotation.x=Math.PI/2;cy(g,.27,.27,.055,'#fffaf0',0,0,.003,null,30).rotation.x=Math.PI/2;const h=new T.Group(),m=new T.Group();h.position.z=m.position.z=.04;bx(h,.025,.15,.01,'#2b1630',0,.07,0,null,.004);bx(m,.018,.22,.01,'#e23d4b',0,.1,.005,null,.004);g.add(h,m);g.userData.clock=[h,m];return g},
 neon:c=>{const g=new T.Group();const p=new T.CatmullRomCurve3([[0,-.32],[-.38,.02],[-.34,.28],[-.14,.32],[0,.14],[.14,.32],[.34,.28],[.38,.02]].map(([x,y])=>new T.Vector3(x,y,.05)),true);const m=new T.Mesh(new T.TubeGeometry(p,64,.03,8,true),L.mat(c,glow(c,1.3)));g.add(m);bx(g,.95,.85,.03,'#2b1838',0,0,-.01);g.userData.neon=m;return g},
 wshelf:c=>{const g=new T.Group();bx(g,1.1,.06,.26,c,0,0,.12);for(let i=0;i<5;i++)bx(g,.06,.22+i%3*.04,.17,['#e85d75','#ffc53d','#3d9bff','#5bb45a','#b48cff'][i],-.44+i*.08,.14+i%3*.02,.12,null,.008);cy(g,.08,.06,.12,'#ff9f6b',.3,.09,.12);sp(g,.1,'#5bb45a',.3,.22,.12);return g}
};
const EST={S:null};
/* ================= FurnGen: furniture made to order =================
   A key like "g.sofa.retro.17" is a full recipe: type, style and design number. The same key always
   gives the same piece, so a save only stores the key. def(k) works without THREE; build(k,c) draws it. */
const FurnGen=(()=>{
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};
const rng=s=>{let a=hs(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* style: [name, wood, metal, soft colors, hard colors, leg shapes, arm shapes, patterns, roundness, price factor, words] */
const ST={
 modern:['Modern','#5b4636','#2f3140',['#e9e4da','#3a3f52','#c9563c','#5f7f8c','#d9b44a'],['#ffffff','#2f3140','#e6dfd3'],['block','slab'],['box','slim'],['plain','plain','grid'],.04,1.1,['Linea','Oslo','Mono','Cubo','Plano','Vela']],
 cottage:['Cottage','#c79a6b','#d9b36a',['#f4c6cf','#bcd6b0','#f7e3b5','#a9c8df','#fff4e6'],['#fff7ea','#bcd6b0','#a9c8df','#f4c6cf'],['turned','skirt'],['roll'],['floral','gingham','stripe','plain'],.1,1,['Honeysuckle','Bramble','Dovecote','Meadow','Primrose','Teacup']],
 retro:['Retro','#9a5a2e','#c9ccd2',['#f08a3a','#1bb5a5','#e0b02e','#c9472f','#7b9e3f'],['#f08a3a','#1bb5a5','#fbe7c0','#c9472f'],['peg','hairpin'],['slim','pill'],['plain','dots','stripe','arch'],.09,1,['Groovy','Starburst','Jukebox','Sundial','Boomerang','Disco']],
 rustic:['Rustic','#7a4a28','#4a4038',['#8f3b32','#5c6b45','#c8a27a','#3f5873','#d8c3a0'],['#8a5a34','#a8794c','#5e3d24'],['log','cross'],['log','box'],['plaid','plain','stripe'],.03,.95,['Timberline','Ember','Homestead','Barley','Trapper','Old Mill']],
 boho:['Boho','#b57e4a','#c08a3e',['#c65f3a','#d9a441','#2f7f78','#a8456b','#e8d7b8'],['#c98f55','#e8d7b8','#2f7f78'],['peg','cross'],['pill','roll'],['aztec','dots','floral','stripe'],.12,1.05,['Sahara','Dreamer','Paloma','Wildflower','Zephyr','Marigold']],
 glam:['Glam','#efe6dc','#e3b64f',['#e79ab4','#5a2c6b','#1f6f68','#f1ece4','#22315e'],['#ffffff','#f3d3dc','#22222c'],['gold','claw'],['roll','pill'],['tuft','plain','tuft'],.13,1.6,['Starlet','Duchess','Velvet Hour','Champagne','Opaline','Encore']],
 industrial:['Industrial','#8b5a35','#3b3d44',['#7a4a30','#4a4d55','#b7793f','#5d6b60'],['#8b5a35','#54575f','#a0683c'],['pipe','cross'],['pipe','box'],['plain','leather','plain'],.03,1.05,['Foundry','Dockyard','Rivet','Loft Nine','Girder','Boiler Room']],
 scandi:['Nordic','#e2c79f','#d7d3cb',['#dfe6e4','#9fb7b3','#e7c9b8','#f2efe8','#6f8592'],['#ffffff','#e2c79f','#cfdad6'],['peg'],['slim','pill'],['plain','cross','stripe','grid'],.08,1,['Fjord','Lumi','Birka','Snowdrift','Solveig','Hygge Hour']],
 pastel:['Sweet','#fff3f7','#ffd6e4',['#ffb3cd','#c9b6ff','#a9e4d7','#ffe08f','#ffc7a6'],['#ffd3e2','#dccfff','#bff0e2','#fff0b8'],['ball','skirt'],['cloud','pill'],['hearts','dots','plain','stars'],.15,1.05,['Marshmallow','Sprinkle','Cotton Candy','Peach Puff','Daydream','Jellybean']],
 gothic:['Gothic','#2b1d22','#8d7a55',['#5b1022','#2c2438','#1f3a33','#4a1d4f'],['#2b1d22','#3a2230','#54302c'],['claw','turned'],['roll','box'],['tuft','damask','plain'],.05,1.35,['Ravenwood','Nocturne','Candlewick','Belfry','Midnight Rose','Wraith']],
 coastal:['Coastal','#d8c4a0','#a9b7bd',['#5fa3c7','#f4efe2','#2e5f86','#8fd0c8','#f0b8a0'],['#ffffff','#9ccbe0','#e8dcc2'],['peg','slab'],['slim','roll'],['stripe','plain','waves'],.07,1,['Driftwood','Seaglass','Harbor','Tidepool','Sandbar','Regatta']],
 future:['Future','#eef1f7','#9aa8ff',['#e9ecf5','#6c5cff','#17c3d6','#ff4fa3','#2a2d45'],['#f4f6fb','#2a2d45','#dfe4f2'],['glow','slab'],['pill','slim'],['plain','circuit','plain'],.16,1.5,['Nova','Orbit','Quasar','Zero G','Halcyon','Pixel']]};
/* type: [nouns, aisle, width range, depth range, price, comfort, color set (0 soft,1 hard), extras, what it works like] */
const TY={
 sofa:[['Sofa','Couch','Settee'],'living',[1.7,2.7],[.85,1],120,9,0,{seat:.48,sf:.08}],loveseat:[['Loveseat','Snuggler'],'living',[1.3,1.6],[.85,.95],95,7,0,{seat:.48,sf:.08},'sofa'],armchair:[['Armchair','Lounge chair','Reading chair'],'living',[.85,1.1],[.8,.95],70,6,0,{seat:.48,sf:.06}],
 ottoman:[['Ottoman','Pouf','Footstool'],'living',[.5,.8],[.5,.75],30,3,0,{seat:.44},'chair'],bean:[['Floor cushion','Beanbag'],'living',[.75,1],[.75,1],35,4,0,{seat:.34}],coffee:[['Coffee table','Low table'],'living',[.8,1.4],[.6,.8],45,4,1],sidetable:[['Side table','End table'],'living',[.4,.55],[.4,.55],28,3,1],
 tv:[['TV stand','Media console'],'living',[1.3,2.1],[.45,.5],150,9,1],shelf:[['Bookcase','Open shelf','Library shelf'],'living',[.7,1.6],[.35,.45],90,7,1],sideboard:[['Sideboard','Cabinet','Credenza'],'living',[1.2,1.8],[.45,.55],110,7,1],fire:[['Fireplace','Hearth'],'living',[1.4,2],[.5,.6],420,16,1],desk:[['Desk','Writing desk','Work station'],'living',[1.1,1.6],[.6,.75],160,8,1],
 bed:[['Double bed','Platform bed','Bed'],'bedroom',[1.4,1.9],[2.15,2.15],150,10,0],single:[['Single bed','Daybed'],'bedroom',[1,1.15],[2.15,2.15],110,8,0,null,'bed'],canopy:[['Canopy bed','Four poster'],'bedroom',[1.6,1.9],[2.2,2.2],280,15,0,null,'bed'],nightstand:[['Nightstand','Bedside table'],'bedroom',[.4,.6],[.4,.45],35,3,1],dresser:[['Dresser','Chest of drawers'],'bedroom',[.8,1.5],[.45,.55],80,6,1],wardrobe:[['Wardrobe','Armoire','Closet'],'bedroom',[.95,1.7],[.55,.65],130,8,1],dressing:[['Dressing table','Makeup desk'],'bedroom',[.95,1.25],[.5,.55],140,8,1,null,'vanity'],
 counter:[['Counter','Kitchen cabinet'],'kitchen',[.8,1.6],[.65,.7],75,5,1],island:[['Kitchen island','Breakfast bar'],'kitchen',[1.4,2.1],[.8,1],190,10,1,null,'counter'],stove:[['Stove','Range cooker','Oven'],'kitchen',[.75,1.05],[.65,.7],140,8,1],fridge:[['Fridge','Icebox'],'kitchen',[.75,1.15],[.7,.75],180,9,1],
 table:[['Dining table','Kitchen table'],'kitchen',[1.1,2.1],[.8,1.1],120,8,1,null,'dining'],round:[['Round table','Bistro table'],'kitchen',[.8,1.3],[0,0],100,7,1,null,'dining'],chair:[['Chair','Dining chair','Kitchen chair'],'kitchen',[.45,.55],[.5,.5],22,2,0,{seat:.48}],stool:[['Bar stool','Counter stool'],'kitchen',[.4,.4],[.4,.4],24,2,0],cart:[['Tea cart','Serving trolley'],'kitchen',[.7,.95],[.4,.5],70,5,1],
 bath:[['Bathtub','Soaking tub'],'bath',[1.6,1.95],[.8,.95],240,12,1],shower:[['Shower','Walk-in shower'],'bath',[.9,1.15],[.9,.9],210,10,1],vanity:[['Vanity','Washstand'],'bath',[.7,1.4],[.5,.6],130,8,1],towels:[['Towel rack','Towel ladder'],'bath',[.5,.7],[.25,.3],35,3,0],washer:[['Washing machine','Dryer'],'bath',[.65,.7],[.65,.7],160,6,1],
 easel:[['Easel','Art corner'],'fun',[.7,.85],[.6,.65],90,8,0,null,'easel'],telescope:[['Telescope'],'fun',[.8,.8],[.8,.8],260,12,1,null,'telescope'],arcade:[['Arcade cabinet','Retro game'],'fun',[.7,.8],[.8,.9],380,14,1],treadmill:[['Treadmill','Running machine'],'fun',[.75,.85],[1.6,1.75],230,10,1,null,'treadmill'],drums:[['Drum kit'],'fun',[1.5,1.6],[1.3,1.3],340,14,1,null,'drums'],fish:[['Aquarium','Fish tank'],'fun',[.9,1.6],[.45,.55],300,13,1],toys:[['Toy shelf','Toy chest'],'fun',[.8,1.2],[.4,.5],80,6,1],
 floorlamp:[['Floor lamp','Standing light'],'decor',[.4,.55],[.4,.55],40,4,0,null,'lamp'],tablelamp:[['Lamp table','Glow stand'],'decor',[.4,.5],[.4,.5],45,4,0,null,'lamp'],vase:[['Floor vase','Flower urn'],'decor',[.35,.5],[.35,.5],40,4,1],sculpture:[['Sculpture','Statue'],'decor',[.5,.7],[.5,.7],260,11,1,null,'statue'],screen:[['Folding screen','Room divider'],'decor',[1.4,1.9],[.3,.3],120,7,0],clockcase:[['Grandfather clock'],'decor',[.5,.6],[.4,.45],240,10,1],candles:[['Candle stand','Candelabra'],'decor',[.4,.5],[.4,.5],45,4,1],
 paint:[['Painting','Canvas','Art print'],'wall',[.6,1.9],[.1,.1],60,5,0,{wall:1},'art'],gallery:[['Gallery wall','Picture set'],'wall',[1.3,2],[.1,.1],120,8,0,{wall:1},'art'],mirror:[['Mirror','Wall mirror'],'wall',[.6,1.2],[.1,.1],70,5,1,{wall:1}],curtain:[['Window','Curtained window'],'wall',[1.2,2.4],[.1,.1],95,6,0,{wall:1},'window'],wshelf:[['Wall shelf','Floating shelves'],'wall',[.8,1.5],[.1,.1],55,5,1,{wall:1}],sconce:[['Wall light','Sconce'],'wall',[.3,.4],[.1,.1],45,4,1,{wall:1},'lamp'],hanging:[['Tapestry','Wall hanging'],'wall',[.8,1.4],[.1,.1],65,5,0,{wall:1},'abstract'],
 pot:[['Potted plant','House plant'],'green',[.4,.65],[.4,.65],30,4,1,null,'plant'],tree:[['Indoor tree','Potted tree'],'green',[.7,.95],[.7,.95],85,7,1,null,'palm'],planter:[['Planter box','Flower box'],'green',[.9,1.5],[.35,.4],60,5,1,null,'plant'],
 carpet:[['Rug','Area rug'],'rugs',[1.6,3.2],[1.2,2.4],70,5,0,{flat:1},'rug'],circle:[['Round rug'],'rugs',[1.4,2.6],[0,0],65,5,0,{flat:1},'rug'],runner:[['Runner','Hall rug'],'rugs',[2,3],[.7,.9],50,4,0,{flat:1}],fluffy:[['Fluffy rug','Shag rug'],'rugs',[1.4,2.2],[1.1,1.6],80,6,0,{flat:1},'rug']};
const TK=Object.keys(TY),SK=Object.keys(ST),mem=new Map();
function def(k){if(mem.has(k))return mem.get(k);const[g,ty,st,n]=String(k).split('.'),t=TY[ty],s=ST[st];if(g!=='g'||!t||!s||!/^\d{1,6}$/.test(n||''))return null;const r=rng(k),pk=a=>a[r()*a.length|0],q=([a,b])=>Math.round((a+(b-a)*r())*10)/10;
 const w=ty==='chair'||ty==='stool'||ty==='ottoman'||ty==='sidetable'||ty==='sconce'?Math.round((t[2][0]+(t[2][1]-t[2][0])*r())*20)/20:Math.max(t[2][0],q(t[2])),d=t[3][1]?t[3][0]===t[3][1]?t[3][0]:Math.round((t[3][0]+(t[3][1]-t[3][0])*r())*20)/20:w,noun=pk(t[0]),word=pk(s[10]),cols=s[3+t[6]],c=pk(cols);
 const size=t[2][1]>t[2][0]?(w-t[2][0])/(t[2][1]-t[2][0]):.5;
 const o={k,ty,st,n:+n,base:t[8]||ty,w,d,c,cols,P:{leg:pk(s[5]),arm:pk(s[6]),pat:pk(s[7]),a:r(),b:r(),e:r(),f:pk(s[3]),h:pk(s[4])},f:null};
 o.f=[`${word} ${noun.toLowerCase()}`,t[1],w,d,Math.round(t[4]*s[9]*(.75+size*.6+r()*.25)),Math.max(1,Math.round(t[5]*(.85+size*.3)*(s[9]>1.2?1.15:1))),c,t[7]||undefined];mem.set(k,o);return o}
/* ---- drawing ---- */
const TX={};
function cloth(c,p,b){const k=[c,p,b].join();if(TX[k])return TX[k];const d=L.shade(c,-.1),l=L.shade(c,.1);if(p==='plain'||p==='tuft')return TX[k]=new T.MeshStandardMaterial({color:new T.Color(deepC(c)),roughness:p==='tuft'?.45:.85,envMapIntensity:.35});
 const t=L.canvasTex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const o='#fff8ee';x.fillStyle=o;x.strokeStyle=o;
  if(p==='stripe')for(let i=0;i<4;i++){x.fillStyle=i%2?d:o;x.fillRect(i*32+8,0,i%2?6:14,h)}
  else if(p==='gingham'){x.globalAlpha=.45;for(let i=0;i<4;i++){x.fillRect(i*32,0,16,h);x.fillRect(0,i*32,w,16)}}
  else if(p==='plaid'){for(let i=0;i<2;i++){x.globalAlpha=.4;x.fillStyle='#17131c';x.fillRect(i*64+6,0,22,h);x.fillRect(0,i*64+6,w,22);x.globalAlpha=.8;x.fillStyle=b;x.fillRect(i*64+44,0,5,h);x.fillRect(0,i*64+44,w,5)}}
  else if(p==='dots')for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%3?o:b;x.beginPath();x.arc(i*32+(j%2?24:8),j*32+16,6,0,TAU);x.fill()}
  else if(p==='floral')for(const[a,e,r]of[[24,26,7],[84,20,5],[56,66,8],[110,84,6],[20,100,5],[78,112,6]]){x.fillStyle='#6d9a5c';x.fillRect(a+r,e+r,8,4);x.fillStyle=o;for(let q=0;q<5;q++){x.beginPath();x.arc(a+Math.cos(q*1.257)*r,e+Math.sin(q*1.257)*r,r*.72,0,TAU);x.fill()}x.fillStyle=b;x.beginPath();x.arc(a,e,r*.55,0,TAU);x.fill()}
  else if(p==='hearts'||p==='stars')for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=i*42+(j%2?31:10)+4,e=j*42+18;x.fillStyle=(i+j)%2?o:b;x.beginPath();if(p==='hearts'){x.moveTo(a,e+9);x.bezierCurveTo(a-16,e-2,a-6,e-12,a,e-3);x.bezierCurveTo(a+6,e-12,a+16,e-2,a,e+9)}else for(let q=0;q<10;q++){const r=q%2?4:10,z=q*.628-1.57;x.lineTo(a+Math.cos(z)*r,e+Math.sin(z)*r)}x.fill()}
  else if(p==='aztec'){for(let j=0;j<4;j++){x.fillStyle=[b,o,d,l][j];x.beginPath();for(let i=0;i<=8;i++)x.lineTo(i*16,j*32+(i%2?6:20));for(let i=8;i>=0;i--)x.lineTo(i*16,j*32+(i%2?14:28));x.fill()}}
  else if(p==='damask'){x.globalAlpha=.3;x.fillStyle='#e8c98a';for(const[a,e]of[[32,32],[96,96]])for(let q=0;q<4;q++){x.beginPath();x.ellipse(a+Math.cos(q*1.57)*13,e+Math.sin(q*1.57)*13,q%2?7:14,q%2?14:7,0,0,TAU);x.fill()}}
  else if(p==='waves'){x.lineWidth=5;for(let j=0;j<4;j++){x.beginPath();for(let i=0;i<=128;i+=4)x.lineTo(i,j*32+16+Math.sin(i/128*TAU*2)*7);x.stroke()}}
  else if(p==='grid'){x.globalAlpha=.6;x.lineWidth=3;for(let i=0;i<4;i++){x.strokeRect(i*32+16,-4,.1,140);x.strokeRect(-4,i*32+16,140,.1)}}
  else if(p==='cross'){x.lineWidth=4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*32+(j%2?24:8),e=j*32+16;x.beginPath();x.moveTo(a-6,e);x.lineTo(a+6,e);x.moveTo(a,e-6);x.lineTo(a,e+6);x.stroke()}}
  else if(p==='arch'){x.lineWidth=7;for(const[a,e]of[[32,60],[96,60],[0,124],[64,124],[128,124]])[26,15].forEach((r,i)=>{x.strokeStyle=i?b:o;x.beginPath();x.arc(a,e,r,Math.PI,TAU);x.stroke()})}
  else if(p==='circuit'){x.strokeStyle=b;x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(i*32+8,0);x.lineTo(i*32+8,40+i*12);x.lineTo(i*32+24,56+i*12);x.lineTo(i*32+24,128);x.stroke();x.fillStyle=o;x.beginPath();x.arc(i*32+24,60+i*12,4,0,TAU);x.fill()}}
  else if(p==='leather'){x.globalAlpha=.16;x.fillStyle='#000';for(let i=0;i<160;i++)x.fillRect(i*37%128,i*59%128,3,1.5)}},[1.6,1.6]);
 return TX[k]=new T.MeshStandardMaterial({map:t,roughness:.88,envMapIntensity:.3})}
const fb=(g,w,h,d,m,x,y,z,r=.03)=>{const o=L.mesh(L.rbox(w,h,d,r),m,1);o.position.set(x,y,z);g.add(o);return o};
const picM=(w,h,seed,c,pal)=>{const r=rng(seed),W=192,H=Math.max(48,Math.round(192*h/w)),pk=a=>a[r()*a.length|0];/* a small original painting: landscape, shapes, botanical, night sky, portrait of fruit */
 const t=L.canvasTex(W,H,x=>{const kind=r()*6|0,bg=pk(['#fff6e6','#f3e3d3','#dfeef2','#2a2440','#f8d9d0'])
 ;x.fillStyle=bg;x.fillRect(0,0,W,H);const C=[c,...pal];
  if(kind===0){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,pk(['#8fc7ea','#ffb48a','#3b3566','#f7d3e0']));g.addColorStop(1,'#fff2d8');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle=pk(['#fff3b8','#ff7a59','#ffffff']);x.beginPath();x.arc(W*(.2+r()*.6),H*.32,H*.11,0,TAU);x.fill();for(let i=0;i<4;i++){x.fillStyle=L.shade(pk(C),-.05*i);x.beginPath();x.moveTo(0,H);const a=r()*9,b=.45+i*.13;for(let u=0;u<=W;u+=6)x.lineTo(u,H*(b+Math.sin(u/W*(3+i)+a)*.07));x.lineTo(W,H);x.fill()}}
  else if(kind===1){for(let i=0;i<7;i++){x.fillStyle=pk(C);x.globalAlpha=.88;const a=r()*W,b=r()*H,z=20+r()*46;x.beginPath();const m=r()*3|0;if(m===0)x.arc(a,b,z*.6,0,TAU);else if(m===1)x.rect(a-z/2,b-z/2,z,z*1.3);else x.arc(a,b,z*.7,Math.PI,TAU);x.fill()}x.globalAlpha=1;x.strokeStyle='#2b1630';x.lineWidth=3;x.beginPath();x.moveTo(r()*W,0);x.bezierCurveTo(r()*W,H*.3,r()*W,H*.7,r()*W,H);x.stroke()}
  else if(kind===2){x.strokeStyle='#3f6b45';x.lineWidth=4;for(let s=0;s<3;s++){const a=W*(.3+s*.2),lean=(r()-.5)*40;x.beginPath();x.moveTo(a,H);x.quadraticCurveTo(a,H*.6,a+lean,H*.25);x.stroke();for(let i=0;i<7;i++){const u=i/7,yy=H-(H*.75)*u,xx=a+lean*u*u;x.fillStyle=i%2?'#5e9562':'#3f7a50';x.beginPath();x.ellipse(xx+(i%2?12:-12),yy,13,6,(i%2?-.6:.6),0,TAU);x.fill()}x.fillStyle=pk(C);for(let q=0;q<6;q++){x.beginPath();x.arc(a+lean+Math.cos(q)*9,H*.25+Math.sin(q)*9,7,0,TAU);x.fill()}}}
  else if(kind===3){x.fillStyle='#1f2147';x.fillRect(0,0,W,H);for(let i=0;i<70;i++){x.fillStyle=pk(['#ffffff','#ffe6a8','#bcd4ff']);x.fillRect(r()*W,r()*H,r()*2.6+.6,r()*2.6+.6)}x.fillStyle='#fff1c0';x.beginPath();x.arc(W*.68,H*.3,H*.14,0,TAU);x.fill();x.fillStyle='#1f2147';x.beginPath();x.arc(W*.74,H*.27,H*.12,0,TAU);x.fill();x.fillStyle=L.shade(c,-.15);x.beginPath();x.moveTo(0,H);for(let u=0;u<=W;u+=24)x.lineTo(u,H*(.62+r()*.25));x.lineTo(W,H);x.fill()}
  else if(kind===4){x.fillStyle=pk(C);x.fillRect(0,H*.66,W,H);for(let i=0;i<4;i++){const a=W*(.26+i*.16),z=H*(.1+r()*.05);x.fillStyle=pk(['#e2574c','#f2a93b','#8bb84a','#7d4f9e','#f6d04d']);x.beginPath();x.arc(a,H*.64-z*.4,z,0,TAU);x.fill();x.strokeStyle='#4b3621';x.lineWidth=3;x.beginPath();x.moveTo(a,H*.64-z*1.3);x.lineTo(a+4,H*.64-z*1.7);x.stroke()}}
  else{const n=3+(r()*3|0);for(let i=n;i>0;i--){x.fillStyle=C[i%C.length];x.beginPath();x.arc(W/2,H/2,Math.min(W,H)*.48*i/n,0,TAU);x.fill()}}});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.8}));m.userData.own=1;return m};
const rugTex=(o,round)=>{const P=o.P,r=rng(o.k+'r');const W=256,H=round?256:Math.max(64,Math.round(256*o.d/o.w)),C=[o.c,'#fff4e0',P.f,L.shade(o.c,-.16),P.h];return L.canvasTex(W,H,x=>{const k=r()*6|0;if(round){x.beginPath();x.arc(128,128,126,0,TAU);x.clip()}x.fillStyle=C[0];x.fillRect(0,0,W,H);
 if(k===0){for(let i=0;i<4;i++){x.fillStyle=C[(i+1)%5];const m=(i+1)*Math.min(W,H)*.09;if(round){x.beginPath();x.arc(128,128,126-m,0,TAU);x.fill()}else x.fillRect(m,m,W-2*m,H-2*m)}}
 else if(k===1){for(let i=0;i<W/22;i++){x.fillStyle=C[[1,0,3,0,2][i%5]];x.fillRect(i*22,0,12,H)}}
 else if(k===2){const z=32;for(let i=0;i<=W/z;i++)for(let j=0;j<=H/z;j++){x.fillStyle=C[(i+j)%2?1:(i*j)%3?0:2];x.beginPath();x.moveTo(i*z,j*z-z/2);x.lineTo(i*z+z/2,j*z);x.lineTo(i*z,j*z+z/2);x.lineTo(i*z-z/2,j*z);x.fill()}}
 else if(k===3){x.fillStyle=C[1];x.fillRect(12,12,W-24,H-24);x.fillStyle=C[0];x.fillRect(20,20,W-40,H-40);for(let i=0;i<26;i++){const a=30+r()*(W-60),b=30+r()*(H-60);x.fillStyle=C[1+(i%3)];for(let q=0;q<5;q++){x.beginPath();x.arc(a+Math.cos(q*1.257)*6,b+Math.sin(q*1.257)*6,5,0,TAU);x.fill()}}}
 else if(k===4){for(let i=0;i<9;i++){x.fillStyle=C[1+i%4];x.globalAlpha=.9;x.beginPath();x.ellipse(r()*W,r()*H,20+r()*46,18+r()*34,r()*3,0,TAU);x.fill()}x.globalAlpha=1}
 else{x.lineWidth=9;for(let j=0;j<H/20+1;j++){x.strokeStyle=C[[1,3,2][j%3]];x.beginPath();for(let i=0;i<=16;i++)x.lineTo(i*16,j*24+(i%2?0:12));x.stroke()}}
 if(!round){x.strokeStyle=C[3];x.lineWidth=8;x.strokeRect(4,4,W-8,H-8)}})};
function build(k,c){const o=def(k);if(!o)return new T.Group();const s=ST[o.st],P=o.P,W=o.w,D=o.d,wood=s[1],met=s[2],rd=s[8],g=new T.Group(),r=rng(k+'b'),dk=L.shade(c,-.1),lt=L.shade(c,.08),MM=o.st==='glam'||o.st==='gothic'||o.st==='industrial'?MET:{metalness:.35,roughness:.4};
 const F=cloth(c,P.pat,P.f),Fd=cloth(dk,'plain'),F2=cloth(P.f===c?'#fff4e0':P.f,s[7][(P.a*s[7].length)|0],c);
 const leg=(w,d,h,q=g)=>{const t=P.leg;if(t==='slab'||t==='skirt'){if(t==='skirt')fb(q,w*2+.06,h,d*2+.06,cloth(L.shade(c,.05),'stripe',P.f),0,h/2,0,.015);else for(const x of[-w,w])bx(q,.06,h,d*2,wood,x,h/2,0,null,.01);return}
  for(const x of[-w,w])for(const z of[-d,d]){if(t==='peg'){const m=cy(q,.028,.018,h,wood,x,h/2,z);m.rotation.set(z>0?-.12:.12,0,x>0?.12:-.12)}else if(t==='hairpin'||t==='pipe')cy(q,t==='pipe'?.026:.012,t==='pipe'?.026:.012,h,met,x,h/2,z,MM,10);else if(t==='gold'){cy(q,.022,.014,h,met,x,h/2,z,MM)}else if(t==='claw'){sp(q,.045,o.st==='glam'?met:wood,x,.045,z,MM);cy(q,.03,.02,h,o.st==='glam'?met:wood,x,h/2,z,o.st==='glam'?MM:null)}else if(t==='turned'){cy(q,.028,.022,h,wood,x,h/2,z);if(h>.16){sp(q,.04,wood,x,h*.72,z);sp(q,.035,wood,x,h*.2,z)}}else if(t==='ball'){if(h>.2)cy(q,.022,.022,h,met,x,h/2,z);sp(q,.055,met,x,.055,z)}else if(t==='log')cy(q,.05,.055,h,wood,x,h/2,z,null,9);else if(t==='glow'){cy(q,.03,.03,h,'#dfe4f2',x,h/2,z);cy(q,.034,.034,.025,met,x,.03,z,glow(met,1))}else bx(q,.06,h,.06,wood,x,h/2,z,null,.012)}
  if(t==='cross'&&h>.2)for(const x of[-w,w]){const m=bx(q,.035,Math.hypot(h,d*2)*.96,.035,wood,x,h/2,0,null,.01);m.rotation.x=Math.atan2(d*2,h)}if(t==='pipe'&&h>.25)for(const z of[-d,d])cy(q,.016,.016,w*2,met,0,h*.3,z,MM,8).rotation.z=Math.PI/2};
 const knob=(x,y,z)=>{const u=P.b;if(u<.33)sp(g,.02,met,x,y,z,MM);else if(u<.66)bx(g,.11,.018,.025,met,x,y,z,MM,.006);else{const m=cy(g,.028,.028,.012,met,x,y,z,MM);m.rotation.x=Math.PI/2}};
 const front=(x,y,w,h,z,q=P.e)=>{/* a door or drawer face in the style's look */bx(g,w,h,.025,q>.75?wood:lt,x,y,z,null,.01);if(q<.35&&h>.16&&w>.16)bx(g,w-.1,h-.1,.03,c,x,y,z,null,.008);else if(q<.5&&w>.16)for(let i=1;i<4;i++)bx(g,.012,h-.05,.03,dk,x-w/2+w*i/4,y,z,null,.003)};
 const box=(h,y0,cols,rows,mat=c)=>{bx(g,W,h,D-.04,mat,0,y0+h/2,-.02,o.st==='future'||o.st==='glam'?{roughness:.3}:null,rd*.4+.01);const cw=(W-.06)/cols,rh=(h-.05)/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=-W/2+.03+cw*(i+.5),y=y0+.025+rh*(j+.5);front(x,y,cw-.025,rh-.025,D/2-.035);knob(rh>cw*1.2?x+(i%2?-1:1)*cw*.34:x,rh>cw*1.2?y:y+rh*.12,D/2-.01)}};
 const deco=(x,y,z,n=r()*7|0)=>{const q=P.f;if(n===0){cy(g,.05,.035,.13,q,x,y+.065,z);for(let i=0;i<4;i++)sp(g,.035,['#ff8fb0','#ffd34a','#ffffff'][i%3],x+Math.cos(i*1.6)*.04,y+.18+i%2*.03,z+Math.sin(i*1.6)*.04)}else if(n===1)for(let i=0;i<3;i++)bx(g,.2-i*.02,.035,.14,[c,q,'#fff4e0'][i],x,y+.018+i*.036,z,null,.006).rotation.y=i*.2;else if(n===2){cy(g,.035,.035,.1,'#fff4e0',x,y+.05,z);cy(g,.006,.006,.03,'#ffb02e',x,y+.115,z,glow('#ffb02e',1.2))}else if(n===3){cy(g,.06,.04,.08,q,x,y+.04,z);sp(g,.075,'#5bb45a',x,y+.13,z)}else if(n===4){bx(g,.16,.2,.02,met,x,y+.1,z,MM).rotation.x=-.15;bx(g,.12,.16,.022,q,x,y+.1,z+.002,null,.004).rotation.x=-.15}else if(n===5){sp(g,.06,q,x,y+.06,z,MM);sp(g,.035,q,x,y+.15,z,MM)}else{cy(g,.045,.04,.09,'#ffffff',x,y+.045,z);bx(g,.02,.05,.015,'#ffffff',x+.055,y+.045,z)}};
 const pillow=(x,y,z,m,q=.32)=>{const p=fb(g,q,q*.9,.12,m,x,y,z,.05);p.rotation.x=-.25;p.rotation.z=(r()-.5)*.35;return p};
 const M={};
 M.sofa=()=>{const lh=P.leg==='skirt'?.1:.08+P.a*.08,aw=P.arm==='slim'||P.arm==='pipe'?.08:P.arm==='cloud'?.24:.17,ah=.5+P.b*.14,bh=.72+P.e*.28,iw=W-aw*2;leg(W/2-.1,D/2-.1,lh);fb(g,W-.04,.24,D-.04,Fd,0,lh+.12,0,rd*.7+.02);
  const n=W>2.25?3:W>1.2?2:1;for(let i=0;i<n;i++){const cw=iw/n;fb(g,cw-.015,.15,D-.24,F,-iw/2+cw*(i+.5),lh+.3,.08,Math.min(.065,rd+.02));if(P.pat!=='tuft'||n>1)fb(g,cw-.02,bh-lh-.32,.17,F,-iw/2+cw*(i+.5),(bh+lh+.36)/2,-D/2+.24,Math.min(.08,rd+.03)).rotation.x=-.1}
  fb(g,W-.02,bh-lh-.1,.16,P.arm==='log'?L.mat(wood):Fd,0,lh+(bh-lh)/2,-D/2+.09,rd*.6+.02);if(P.pat==='tuft')for(let i=0;i<n*3;i++)for(let j=0;j<2;j++)sp(g,.018,dk,-iw/2+iw*(i+.5)/(n*3),.62+j*.14,-D/2+.335);
  for(const x of[-1,1]){const X=x*(W/2-aw/2);if(P.arm==='roll'){fb(g,aw,ah-lh-.06,D-.02,Fd,X,lh+(ah-lh)/2-.02,0,.05);const m=cy(g,aw*.62,aw*.62,D-.02,'#fff',X,ah-.02,0);m.material=F;m.rotation.x=Math.PI/2}else if(P.arm==='pipe'){for(const z of[-D/2+.1,D/2-.1])cy(g,.022,.022,ah,met,X,ah/2,z,MM);cy(g,.026,.026,D-.16,met,X,ah,0,MM).rotation.x=Math.PI/2}else if(P.arm==='log'){cy(g,.07,.07,D,wood,X,ah,0,null,10).rotation.x=Math.PI/2;for(const z of[-D/2+.12,D/2-.12])cy(g,.06,.065,ah,wood,X,ah/2,z,null,10)}else if(P.arm==='slim')bx(g,aw,.06,D-.06,wood,X,ah,0,null,.02),bx(g,aw,ah-lh,.07,wood,X,(ah+lh)/2,D/2-.09,null,.02),bx(g,aw,ah-lh,.07,wood,X,(ah+lh)/2,-D/2+.09,null,.02);else fb(g,aw,ah-lh,D-.02,Fd,X,lh+(ah-lh)/2,0,P.arm==='box'?.03:aw/2-.005)}
  if(ty(o,'armchair')){if(P.a>.6)pillow(0,.62,-.08,F2,.28)}else{pillow(-iw/2+.2,.64,-.06,F2);if(P.a>.35)pillow(iw/2-.2,.64,-.06,cloth('#fff4e0','plain'))}};
 M.loveseat=M.armchair=M.sofa;
 M.ottoman=()=>{const round=P.a>.5;leg(W/2-.12,D/2-.12,.1);if(round){const m=cy(g,W/2-.01,W/2-.02,.32,'#fff',0,.28,0,null,28);m.material=F;const t=sp(g,W/2-.02,'#fff',0,.42,0,null,[1,.18,1]);t.material=F}else{fb(g,W,.24,D,Fd,0,.22,0,.04);fb(g,W-.02,.13,D-.02,F,0,.39,0,.06)}sp(g,.025,dk,0,.455+(round?.04:0),0)};
 M.bean=()=>{if(P.a>.5){sp(g,W/2,'#fff',0,.24,0,null,[1,.55,D/W]).material=F;sp(g,W*.32,'#fff',0,.42,-.16,null,[1,.8,.7]).material=F}else{for(let i=0;i<2;i++)fb(g,W-i*.08,.17,D-i*.08,i?F2:F,0,.09+i*.16,0,.08).rotation.y=i*.18;pillow(0,.42,-D/2+.12,F,.4)}};
 const topShape=(y,h,col,rr)=>{if(rr)return cy(g,W/2,W/2-.02,h,col,0,y,0,null,36);return bx(g,W,h,D,col,0,y,0,o.st==='glam'||o.st==='future'?{roughness:.15}:null,Math.min(h*.45,rd))};
 M.coffee=()=>{const h=.38+P.b*.08;topShape(h,.06,c);if(P.a>.5){bx(g,W-.16,.03,D-.14,wood,0,.15,0)}leg(W/2-.09,D/2-.09,h-.03);deco(-W*.24,h+.03,0);if(P.e>.4)deco(W*.22,h+.03,.05)};
 M.sidetable=()=>{const h=.5;if(P.a>.45){cy(g,W/2,W/2-.015,.04,c,0,h,0,null,30);cy(g,.03,.03,h,met,0,h/2,0,MM);cy(g,W*.3,W*.34,.03,met,0,.015,0,MM,24)}else{topShape(h,.04,c);leg(W/2-.05,D/2-.05,h-.02);bx(g,W-.08,.12,D-.06,lt,0,h-.09,0)}deco(0,h+.02,0)};
 M.nightstand=()=>{const lh=.1+P.a*.12;leg(W/2-.05,D/2-.06,lh);box(.52-lh,lh,1,P.b>.5?2:1);bx(g,W+.03,.03,D,wood,0,.535,0,null,.01);if(P.e>.5){cy(g,.05,.06,.12,P.f,0,.61,-.04);cy(g,.07,.12,.15,'#fff1cf',0,.75,-.04,glow('#ffdf9a',.6))}else deco(0,.55,0)};
 M.tv=()=>{const lh=.08+P.a*.08;leg(W/2-.12,D/2-.08,lh);box(.42-lh+.06,lh,W>1.7?3:2,1);const sw=Math.min(W-.1,1.5),y=.48,s0=bx(g,sw,sw*.56,.05,'#1c1c26',0,y+.07+sw*.28,-.05,{roughness:.3},.015);bx(g,.4,.03,.2,'#1c1c26',0,y+.015,-.05);bx(g,.06,.1,.04,'#1c1c26',0,y+.05,-.06);const sc=new T.Mesh(new T.PlaneGeometry(sw-.06,sw*.56-.06),new T.MeshStandardMaterial({color:'#20232e',emissive:'#000',roughness:.3}));sc.position.set(0,y+.07+sw*.28,-.022);g.add(sc);g.userData.tv=sc};
 M.shelf=()=>{const h=1.2+P.a*.9,n=Math.round(h/.38),open=P.b>.5;if(open){for(const x of[-W/2+.03,W/2-.03])for(const z of[-D/2+.03,D/2-.03])bx(g,.045,h,.045,met,x,h/2,z,MM,.008)}else{for(const x of[-1,1])bx(g,.05,h,D,c,x*(W/2-.025),h/2,0);bx(g,W-.06,h,.03,dk,0,h/2,-D/2+.02);bx(g,W+.04,.05,D+.03,c,0,h,0)}
  for(let i=0;i<=n-(open?0:1);i++){const y=.08+i*(h-.1)/n;bx(g,W-.05,.035,D-.02,open?wood:c,0,y,0,null,.008);if(i===n)break;const gap=(h-.1)/n;let x=-W/2+.08;while(x<W/2-.12){if(r()>.78){const z=x+.08;if(z<W/2-.1)deco(z,y+.018,.02,[1,3,5,0][r()*4|0]);x+=.24}else{const w=.03+r()*.03,bh=Math.min(gap-.07,.17+r()*.1);bx(g,w,bh,D*.55,[c,P.f,P.h,'#e8c98a','#7a4a5c','#3d6b8f','#fff4e0'][r()*7|0],x+w/2,y+.018+bh/2,.02,null,.004);x+=w+.004}}}};
 M.sideboard=()=>{const lh=.12+P.a*.1;leg(W/2-.1,D/2-.09,lh);box(.72-lh,lh,W>1.5?4:3,P.b>.6?2:1);bx(g,W+.04,.04,D,wood,0,.74,0,null,.012);deco(-W*.32,.76,0);deco(W*.3,.76,0);if(P.e>.5)deco(0,.76,0)};
 M.dresser=()=>{const lh=.08+P.a*.08,h=.7+P.b*.5;leg(W/2-.08,D/2-.08,lh);box(h,lh,W>1.1?2:1,h>.95?4:3);bx(g,W+.03,.035,D+.01,wood,0,lh+h+.015,0,null,.01);deco(-W*.28,lh+h+.03,0);deco(W*.25,lh+h+.03,0)};
 M.wardrobe=()=>{const h=1.75+P.a*.35;leg(W/2-.08,D/2-.08,.08);box(h,.08,W>1.35?3:2,1);if(P.b>.5)bx(g,W+.07,.08,D+.04,wood,0,h+.12,0,null,.02);if(P.e>.6)bx(g,W/3-.08,h-.3,.02,'#d8f1ff',0,h/2+.1,D/2-.015,{metalness:.35,roughness:.08},.008)};
 M.fire=()=>{const h=1.05+P.a*.3,brick=P.b>.6;bx(g,W-.2,h,D-.12,c,0,h/2,-.04);if(brick)for(let j=0;j<h/.14-1;j++)for(let i=0;i<7;i++)bx(g,(W-.24)/7-.02,.11,.02,j%2===i%2?dk:lt,-(W-.2)/2+(W-.2)*(i+.5)/7,.08+j*.14,D/2-.1,null,.006);else for(const x of[-1,1])bx(g,.16,h,.08,lt,x*(W/2-.2),h/2,D/2-.09);bx(g,W,.09,D,wood,0,h+.03,0,null,.02);bx(g,W-.1,.05,D,L.shade(c,-.2),0,.025,0,null,.01);const ow=W*.46;bx(g,ow,h*.6,.06,'#1d1518',0,h*.33,D/2-.095);for(const x of[-.12,.12])cy(g,.045,.045,.4,DW,x,.12,D/2-.05).rotation.z=Math.PI/2;const f=new T.Group();f.position.set(0,.12,D/2-.05);for(let i=0;i<5;i++){const m=new T.Mesh(L.geo('gflame'+i%2,()=>new T.ConeGeometry(.08,.32+i%2*.12,8)),L.mat(i%2?'#ffd34a':'#ff7a2a',glow(i%2?'#ffc53d':'#ff5a1a',1.2)));m.position.set(-.2+i*.1,.18,0);f.add(m)}g.add(f);g.userData.fire=f;deco(-W*.33,h+.075,0,2);deco(W*.33,h+.075,0);if(P.e>.4){const p=picM(.5,.4,k,c,s[3]);p.position.set(0,h+.32,-.02);bx(g,.56,.46,.03,met,0,h+.32,-.045,MM);g.add(p)}};
 M.desk=()=>{bx(g,W,.05,D,wood,0,.74,0,null,.015);if(P.a>.5){bx(g,.36,.5,D-.08,c,W/2-.22,.47,0);for(let i=0;i<3;i++){bx(g,.31,.13,.02,lt,W/2-.22,.3+i*.17,D/2-.035);knob(W/2-.22,.3+i*.17,D/2-.015)}}leg(W/2-.06,D/2-.07,.72);if(P.b>.4){bx(g,.6,.36,.03,'#20232e',-.1,1.05,-.14);bx(g,.55,.31,.012,'#7fd8ff',-.1,1.05,-.12,glow(met,.35),.004);cy(g,.02,.02,.12,'#444',-.1,.82,-.15);bx(g,.36,.02,.13,'#f3f3f6',-.1,.78,.1)}else{bx(g,.34,.02,.24,'#fff8e8',-.1,.775,.05).rotation.y=.2;deco(-W*.33,.765,-.1,0)}deco(W*.32,.765,-.1,P.e>.5?1:3)};
 const bedCore=(hb)=>{const lh=P.leg==='skirt'?.1:.14;leg(W/2-.08,D/2-.1,lh);const soft=P.a>.45,hm=soft?Fd:L.mat(wood);fb(g,W,.2,D-.06,soft?Fd:L.mat(wood),0,lh+.1,.02,.04);fb(g,W-.08,.2,D-.16,L.mat('#fffaf2'),0,.42,.03,.07);
  fb(g,W-.02,.13,D*.6,F,0,.49,D*.17,.055);fb(g,W,.05,.26,F2,0,.555,-D*.1,.02);const n=W>1.3?2:1;for(let i=0;i<n;i++)for(let j=0;j<(P.b>.5?2:1);j++){const p=fb(g,Math.min(.62,W/n-.12),.15,.36,j?F2:L.mat('#ffffff'),n===2?(i?1:-1)*W*.24:0,.58+j*.06,-D/2+.36+j*.16,.065);p.rotation.x=.25}if(P.pat!=='plain')pillow(0,.66,-D/2+.72,F2,.26);
  if(hb===0)return;const z=-D/2+.05,H=.95+P.e*.4,kind=(P.b*5|0);if(kind===0)for(let i=0;i<Math.round(W/.2);i++)bx(g,.05,H-.2,.05,wood,-W/2+.05+i*(W-.1)/(Math.round(W/.2)-1),H/2,z,null,.02),i||bx(g,W+.04,.09,.07,wood,0,H-.12,z,null,.03);else if(kind===1){const m=cy(g,W/2,W/2,.09,'#fff',0,H*.52,z,null,40);m.material=hm;m.rotation.x=Math.PI/2;fb(g,W,H*.5,.09,hm,0,H*.26,z,.03)}else if(kind===2){for(let i=0;i<4;i++)fb(g,W/4-.012,H-.12,.12,Fd,-W/2+W*(i+.5)/4,H/2,z,.045)}else if(kind===3){fb(g,W+.04,H-.1,.1,hm,0,H/2,z,.05);for(let i=0;i<6;i++)for(let j=0;j<3;j++)sp(g,.018,dk,-W/2+W*(i+.5)/6,.62+j*.16,z+.055)}else{fb(g,W+.06,H-.18,.09,hm,0,H/2,z,.03);for(const x of[-1,1]){bx(g,.08,H,.1,wood,x*(W/2+.01),H/2,z);sp(g,.055,wood,x*(W/2+.01),H+.03,z)}}};
 M.bed=M.single=()=>bedCore(1);
 M.canopy=()=>{bedCore(1);const H=2;for(const x of[-1,1])for(const z of[-1,1])cy(g,.03,.035,H,P.leg==='gold'?met:wood,x*(W/2-.03),H/2,z*(D/2-.05),P.leg==='gold'?MM:null);for(const x of[-1,1])bx(g,.05,.05,D-.06,wood,x*(W/2-.03),H,0);for(const z of[-1,1])bx(g,W,.05,.05,wood,0,H,z*(D/2-.05));const v=new T.MeshStandardMaterial({color:new T.Color(lt),transparent:true,opacity:.55,side:T.DoubleSide,roughness:1});for(const x of[-1,1]){const m=new T.Mesh(L.geo('cv'+D,()=>new T.PlaneGeometry(.5,1.75)),v);m.rotation.y=Math.PI/2;m.position.set(x*(W/2-.03),1.1,-D/2+.33);g.add(m)}const t=new T.Mesh(L.geo('ct'+W+D,()=>new T.PlaneGeometry(W-.06,D-.1)),v);t.rotation.x=-Math.PI/2;t.position.y=H+.03;g.add(t)};
 M.dressing=()=>{bx(g,W,.05,D,c,0,.74,0,null,.02);for(const x of[-1,1]){bx(g,W*.26,.16,D-.06,lt,x*W*.34,.63,0);knob(x*W*.34,.63,D/2-.02)}leg(W/2-.06,D/2-.07,.72);const R=.3+P.a*.08;if(P.b>.4){const a=cy(g,R,R,.035,met,0,1.16,-D/2+.06,MM,34);a.rotation.x=Math.PI/2;const b=cy(g,R-.04,R-.04,.04,'#d8f1ff',0,1.16,-D/2+.063,{metalness:.35,roughness:.08},34);b.rotation.x=Math.PI/2}else{bx(g,.62,.74,.035,met,0,1.16,-D/2+.06,MM,.012);bx(g,.54,.66,.04,'#d8f1ff',0,1.16,-D/2+.063,{metalness:.35,roughness:.08},.01);if(P.e>.4)for(let i=0;i<5;i++)for(const x of[-.29,.29])sp(g,.022,'#fff3c8',x,.9+i*.13,-D/2+.09,glow('#ffe9a8',1))}deco(-W*.36,.765,.02);deco(W*.34,.765,.02,5)};
 const stone=()=>P.h===c?'#f2ece2':P.a>.6?wood:'#f2ece2';
 M.counter=()=>{bx(g,W-.03,.09,D-.12,dk,0,.045,-.02);box(.77,.09,W>1.1?2:1,P.b>.6?3:1);bx(g,W+.02,.055,D+.01,stone(),0,.885,0,{roughness:.3},.012);deco(-W*.28,.915,-.05);if(W>1)deco(W*.26,.915,-.05,P.e>.5?6:3)};
 M.island=()=>{const dd=D-.24;bx(g,W-.1,.84,dd,c,0,.43,-.1);const n=W>1.7?3:2;for(let i=0;i<n;i++){const w=(W-.16)/n,x=-W/2+.08+w*(i+.5);front(x,.44,w-.03,.72,-.1+dd/2+.01);knob(x,.68,-.1+dd/2+.03)}bx(g,W,.07,D,stone(),0,.89,0,{roughness:.25},.02);cy(g,.15,.1,.1,P.f,-W*.2,.975,0);for(let i=0;i<4;i++)sp(g,.055,['#ff6b5a','#ffc53d','#7cc242','#ff9a3d'][i],-W*.2+Math.cos(i*1.6)*.07,1.04,Math.sin(i*1.6)*.07);deco(W*.28,.925,0)};
 M.stove=()=>{const ret=o.st==='retro'||o.st==='cottage'||o.st==='pastel';bx(g,W,.86,D-.03,c,0,.45,0,{roughness:.3},ret?.07:.02);bx(g,W-.03,.03,D-.05,'#23232b',0,.895,0);for(const x of[-1,1])for(const z of[-.14,.14])cy(g,.1,.1,.012,P.e>.5?'#ff6a3a':'#3a3a44',x*W*.24,.915,z,P.e>.5?glow('#ff4a1a',.35):null,22);const n=W>.95?2:1;for(let i=0;i<n;i++){const w=(W-.12)/n,x=-W/2+.06+w*(i+.5);bx(g,w-.04,.42,.03,lt,x,.36,D/2-.02);bx(g,w-.14,.24,.012,'#ffb04a',x,.36,D/2,glow('#ff9a3a',.45),.004);bx(g,w-.1,.025,.04,met,x,.6,D/2+.015,MM,.008)}for(let i=0;i<4;i++){const m=cy(g,.028,.028,.03,met,-W*.3+i*W*.2,.74,D/2-.005,MM);m.rotation.x=Math.PI/2}if(ret)bx(g,W,.22,.05,c,0,1,-D/2+.04,null,.02);cy(g,.11,.1,.14,P.f,-W*.24,.99,-.14,{roughness:.3})};
 M.fridge=()=>{const h=1.6+P.a*.4,ret=rd>.08,two=W>.95;bx(g,W,h,D-.04,c,0,h/2+.03,0,{roughness:.3},ret?.12:.03);if(two){bx(g,.012,h-.1,.02,dk,0,h/2+.03,D/2-.02,null,.003);for(const x of[-.05,.05])bx(g,.022,h*.4,.04,met,x,h*.6,D/2+.005,MM,.008)}else{const y=h*(.62+P.b*.1);bx(g,W-.03,.014,.02,dk,0,y,D/2-.02,null,.004);bx(g,.03,h*.16,.045,met,-W/2+.1,y+h*.13,D/2+.005,MM,.01);bx(g,.03,h*.26,.045,met,-W/2+.1,y-h*.2,D/2+.005,MM,.01)}for(let i=0;i<3;i++)bx(g,.09,.1,.012,[P.f,'#ffd34a','#ff8fb0'][i],W*.1+i*.1-(two?.36:0),h*.78-(i%2)*.12,D/2-.012,null,.004)};
 M.table=()=>{topShape(.74,.055,c);leg(W/2-.1,D/2-.1,.72);bx(g,W-.2,.07,D-.2,wood,0,.68,0);if(P.a>.5){fb(g,W*.86,.008,.3,F2,0,.772,0,.003)}deco(0,.775,0,0);if(P.b>.5)for(const x of[-1,1]){cy(g,.13,.09,.02,'#ffffff',x*W*.28,.785,.16);cy(g,.035,.03,.08,P.f,x*W*.28+.2,.815,.12)}};
 M.round=()=>{cy(g,W/2,W/2-.02,.05,c,0,.74,0,null,40);if(P.a>.4){cy(g,.05,.06,.7,P.b>.5?met:wood,0,.36,0,P.b>.5?MM:null);cy(g,W*.24,W*.28,.05,P.b>.5?met:wood,0,.025,0,P.b>.5?MM:null,28)}else leg(W*.3,W*.3,.72);deco(0,.765,0,0)};
 M.chair=()=>{leg(W/2-.05,D/2-.06,.44);const b=P.b*4|0,wm=P.e>.5?met:wood;fb(g,W,.07,D-.04,P.a>.4?F:L.mat(c),0,.47,.01,.03);const z=-D/2+.05;if(b===0){for(let i=0;i<4;i++)bx(g,.028,.42,.028,wm,-W/2+.06+i*(W-.12)/3,.7,z,null,.01);bx(g,W,.07,.045,wm,0,.93,z,null,.02)}else if(b===1){for(const x of[-1,1])bx(g,.035,.5,.035,wm,x*(W/2-.04),.72,z,null,.01);for(let i=0;i<3;i++)bx(g,W-.06,.06,.03,c,0,.62+i*.14,z,null,.012)}else if(b===2)fb(g,W,.46,.07,P.a>.4?F:L.mat(c),0,.74,z,.035);else{const m=cy(g,W/2,W/2,.05,'#fff',0,.8,z,null,30);m.material=P.a>.4?F:L.mat(c);m.rotation.x=Math.PI/2;for(const x of[-.08,.08])bx(g,.03,.2,.03,wm,x,.56,z)}};
 M.stool=()=>{const h=.7;if(P.a>.5){cy(g,.025,.025,h-.04,met,0,h/2,0,MM);cy(g,.17,.19,.03,met,0,.015,0,MM,26);const t=new T.Mesh(L.geo('gtor',()=>new T.TorusGeometry(.13,.012,8,26)),L.mat(met,MM));t.rotation.x=Math.PI/2;t.position.y=.26;g.add(t)}else leg(.13,.13,h-.03);const m=cy(g,.19,.18,.08,'#fff',0,h,0,null,28);m.material=F;if(P.b>.55)fb(g,.32,.2,.04,F,0,h+.18,-.16,.02)};
 M.cart=()=>{for(const y of[.2,.72]){bx(g,W-.05,.03,D-.04,P.a>.5?c:wood,0,y,0);for(const z of[-1,1])cy(g,.01,.01,W-.05,met,0,y+.07,z*(D/2-.03),MM,8).rotation.z=Math.PI/2}for(const x of[-1,1])for(const z of[-1,1]){cy(g,.014,.014,.78,met,x*(W/2-.03),.45,z*(D/2-.03),MM,8);const m=cy(g,.045,.045,.025,'#2b2b33',x*(W/2-.03),.045,z*(D/2-.03));m.rotation.x=Math.PI/2}for(let i=0;i<3;i++)deco(-W*.28+i*W*.28,.735,0,[6,0,3][i]);for(let i=0;i<3;i++)cy(g,.035,.035,.2,[P.f,c,'#7fae6a'][i],-W*.25+i*.14,.32,0)};
 M.bath=()=>{const claw=P.leg==='claw'||P.leg==='turned'||P.leg==='ball'||P.a>.6,wm={roughness:.2};if(claw){const y=.36,b=sp(g,.5,c,0,y,0,wm,[W/1.06,.7,D/1.06]);for(const x of[-1,1])for(const z of[-1,1])sp(g,.06,met,x*W*.3,.05,z*D*.28,MM);const rim=new T.Mesh(L.geo('grim',()=>new T.TorusGeometry(.5,.05,10,36)),L.mat('#ffffff',wm));rim.rotation.x=Math.PI/2;rim.scale.set(W*.94,D*.94,1);rim.position.y=.66;rim.castShadow=true;g.add(rim);const w=cy(g,.5,.5,.02,'#8fdcf5',0,.665,0,{roughness:.1},32);w.scale.set(W*.92,1,D*.9)}else{bx(g,W,.6,D,c,0,.3,0,wm,.03);bx(g,W+.02,.05,D+.02,'#ffffff',0,.615,0,wm,.02);bx(g,W-.22,.02,D-.22,'#8fdcf5',0,.64,0,{roughness:.1},.009)}for(let i=0;i<8;i++)sp(g,.05+i%3*.025,'#ffffff',-W*.28+i*.08,.69+i%2*.03,Math.sin(i*2)*D*.18);cy(g,.018,.018,.3,met,W/2-.1,.78,0,MM);bx(g,.14,.03,.03,met,W/2-.16,.92,0,MM)};
 M.shower=()=>{bx(g,W,.08,D,'#ffffff',0,.04,0,{roughness:.2},.02);bx(g,W,2.05,.04,c,0,1.06,-D/2+.02);bx(g,.04,2.05,D,lt,-W/2+.02,1.06,0);const gl={transparent:true,opacity:.28,roughness:.05};const a=bx(g,W-.02,1.95,.02,'#bfe9f5',0,1.05,D/2-.02,gl,.005);a.castShadow=false;for(const x of[-W/2+.02,W/2-.02])bx(g,.03,2,.03,met,x,1.06,D/2-.02,MM);bx(g,W,.03,.03,met,0,2.06,D/2-.02,MM);cy(g,.014,.014,1,met,0,1.5,-D/2+.07,MM);cy(g,.12,.12,.02,met,0,1.98,-D/2+.22,MM,24);bx(g,.3,.02,.1,met,W*.2,1.1,-D/2+.1,MM);for(let i=0;i<3;i++)cy(g,.025,.025,.12,[P.f,'#ffd34a','#fff'][i],W*.12+i*.08,1.17,-D/2+.1)};
 M.vanity=()=>{leg(W/2-.07,D/2-.08,.14);box(.62,.14,W>1?3:2,1);bx(g,W+.03,.05,D+.02,stone(),0,.79,0,{roughness:.2},.015);const n=W>1.15?2:1;for(let i=0;i<n;i++){const x=n===2?(i?.27:-.27)*W:0;cy(g,.19,.13,.1,'#ffffff',x,.86,.02,{roughness:.15},28);cy(g,.165,.165,.012,'#bfe9f5',x,.908,.02,{roughness:.05},28);cy(g,.014,.014,.2,met,x,.92,-.2,MM);bx(g,.02,.02,.12,met,x,1.02,-.15,MM,.006)}if(P.a>.4){bx(g,W*.8,.8,.035,met,0,1.5,-D/2+.04,MM,.012);bx(g,W*.8-.06,.74,.04,'#d8f1ff',0,1.5,-D/2+.043,{metalness:.35,roughness:.08},.01)}else{const m=cy(g,.34,.34,.035,met,0,1.45,-D/2+.04,MM,36);m.rotation.x=Math.PI/2;const q=cy(g,.31,.31,.04,'#d8f1ff',0,1.45,-D/2+.043,{metalness:.35,roughness:.08},36);q.rotation.x=Math.PI/2}};
 M.towels=()=>{for(const x of[-1,1]){const m=bx(g,.035,1.5,.035,wood,x*(W/2-.03),.74,0);m.rotation.x=-.1}for(let i=0;i<4;i++)cy(g,.014,.014,W-.05,wood,0,.35+i*.32,.03-i*.035+.02,null,8).rotation.z=Math.PI/2;fb(g,W*.7,.42,.06,F,-.02,.8,.03,.025);fb(g,W*.55,.34,.06,F2,.03,1.18,-.01,.025)};
 M.washer=()=>{bx(g,W,.86,D-.03,c,0,.45,0,{roughness:.3},.04);bx(g,W-.04,.12,.02,lt,0,.8,D/2-.02);const a=cy(g,.24,.24,.04,met,0,.42,D/2-.01,MM,32);a.rotation.x=Math.PI/2;const b=cy(g,.19,.19,.05,'#6fb6e0',0,.42,D/2-.008,{roughness:.08},32);b.rotation.x=Math.PI/2;for(let i=0;i<3;i++)sp(g,.02,[P.f,'#7cd27a','#ffd34a'][i],W*.12+i*.06,.8,D/2-.005);bx(g,.3,.16,.24,P.f,0,.96,-.05,null,.03)};
 M.easel=()=>{for(const x of[-1,1]){const m=bx(g,.04,1.6,.04,wood,x*.2,.8,.05);m.rotation.set(-.12,0,-x*.13)}const b=bx(g,.04,1.5,.04,wood,0,.74,-.17);b.rotation.x=.2;bx(g,W-.08,.05,.09,wood,0,.62,.14);const p=picM(W-.12,.7,k,c,s[3]);p.position.set(0,1.02,.125);p.rotation.x=-.12;g.add(p);const q=bx(g,W-.1,.73,.03,'#fff8ee',0,1.02,.105);q.rotation.x=-.12;cy(g,.05,.04,.1,P.f,W*.3,.7,.15);for(let i=0;i<3;i++)cy(g,.006,.006,.18,'#c9a26a',W*.3+(i-1)*.02,.82,.15).rotation.z=(i-1)*.2};
 M.telescope=()=>{for(let i=0;i<3;i++){const a=i/3*TAU,m=cy(g,.018,.022,1.05,wood,Math.cos(a)*.18,.5,Math.sin(a)*.18);m.rotation.set(Math.sin(a)*.34,0,-Math.cos(a)*-.34)}sp(g,.06,met,0,1,0,MM);const t=new T.Group();t.position.y=1.1;t.rotation.x=-.6;for(const[a,b,h,z,q]of[[.075,.085,.55,.16,c],[.06,.06,.3,-.24,lt],[.095,.095,.05,.44,met],[.035,.045,.1,-.42,met]]){const m=cy(t,a,b,h,q,0,0,z,q===met?MM:null,22);m.rotation.x=Math.PI/2}g.add(t)};
 M.arcade=()=>{const h=1.65+P.a*.2;bx(g,W-.06,h,D*.55,c,0,h/2,-D*.18);for(const x of[-1,1])bx(g,.05,h+.04,D*.75,P.f,x*(W/2-.03),h/2,-D*.1,null,.02);const sc=bx(g,W-.2,.42,.02,met,0,h*.72,D*.1,glow(P.f,.7),.006);g.userData.scr=sc;bx(g,W-.1,.1,D*.42,'#2b2b38',0,h*.54,D*.22);cy(g,.014,.014,.1,'#c9ccd2',-.16,h*.54+.09,D*.24);sp(g,.036,'#ff4d63',-.16,h*.54+.15,D*.24);for(let i=0;i<4;i++)cy(g,.026,.026,.025,['#ffc53d','#5bd6c4','#ff8fb0','#8f7aff'][i],.02+i%2*.09,h*.54+.06,D*.2+(i>>1)*.08);bx(g,W-.1,.17,.05,'#ffd34a',0,h-.09,D*.1,glow(c,.6),.012);bx(g,W-.24,.3,.02,dk,0,.35,D*.1)};
 M.treadmill=()=>{bx(g,W,.12,D-.1,c,0,.1,.05,null,.04);bx(g,W-.18,.02,D-.24,'#23232b',0,.165,.05);for(const x of[-1,1]){const m=bx(g,.06,1.15,.06,met,x*(W/2-.05),.7,-D/2+.22,MM);m.rotation.x=-.12;const q=bx(g,.045,.045,.5,met,x*(W/2-.05),.98,-D/2+.42,MM)}bx(g,W-.04,.3,.06,'#23232b',0,1.28,-D/2+.12).rotation.x=-.4;bx(g,W-.3,.18,.02,'#7fd8ff',0,1.3,-D/2+.16,glow(P.f,.5),.005).rotation.x=-.4};
 M.drums=()=>{const dr=(R,h,x,y,z,ax)=>{const m=cy(g,R,R,h,c,x,y,z,{roughness:.25},30),a=cy(g,R*.96,R*.96,h+.012,'#fff8ee',x,y,z,null,30),b=[-1,1].map(q=>cy(g,R+.008,R+.008,.02,met,x+(ax?0:0),y+(ax?0:q*h/2),z+(ax?q*h/2:0),MM,30));if(ax)for(const q of[m,a,...b])q.rotation.x=Math.PI/2};dr(.32,.38,0,.33,.15,1);dr(.16,.2,-.24,.82,.1);dr(.17,.22,.2,.82,.1);dr(.22,.34,.55,.4,-.05);dr(.18,.16,-.5,.6,-.05);for(const[x,z,y]of[[-.62,.3,1.15],[.6,.35,1.2],[-.72,-.1,.8]]){cy(g,.01,.01,y,met,x,y/2,z,MM,8);const m=cy(g,.2,.21,.012,'#e3b64f',x,y,z,MET,28);m.rotation.z=.12}const m=cy(g,.17,.16,.07,'#fff',0,.48,-.5);m.material=F2;cy(g,.02,.02,.46,met,0,.23,-.5,MM)};
 M.fish=()=>{const lh=.55;box(lh-.04,.04,W>1.2?3:2,1);const h=.5+P.a*.15,w=bx(g,W-.05,h,D-.08,'#6fd3ff',0,lh+h/2,0,{transparent:true,opacity:.4,roughness:.05});w.castShadow=false;bx(g,W-.02,.06,D-.05,c,0,lh+h+.03,0);bx(g,W-.1,.05,D-.12,['#f3d9a0','#ffb3cd','#dfe4f2'][P.b*3|0],0,lh+.03,0);const f=[];for(let i=0;i<5;i++){const q=new T.Group(),col=['#ff8a3a','#ffd34a','#ff5d8a','#8f7aff',P.f][i];sp(q,.045+r()*.02,col,0,0,0,null,[1.4,.9,.5]);const t=new T.Mesh(L.geo('gtail',()=>new T.ConeGeometry(.035,.06,4)),L.mat(col));t.rotation.z=-Math.PI/2;t.position.x=-.08;q.add(t);q.position.set(0,lh+.14+i*h*.15,-.08+i*.04);g.add(q);f.push(q)}for(let i=0;i<4;i++)cy(g,.012,.018,.15+r()*.2,i%2?'#3f9a48':'#c94f7c',-W*.35+i*W*.22,lh+.14,-.06+i%2*.1);cy(g,.06,.08,.14,'#c98f55',W*.2,lh+.12,.02,null,8);g.userData.fish=f};
 M.toys=()=>{box(.5,.04,2,1);bx(g,W+.03,.04,D,wood,0,.56,0);sp(g,.1,'#c98f55',-W*.28,.7,0);sp(g,.075,'#c98f55',-W*.28,.86,.01);for(const x of[-1,1])sp(g,.03,'#a8703a',-W*.28+x*.055,.93,0);for(let i=0;i<5;i++)bx(g,.09,.09,.09,['#ff6b6b','#ffd34a','#5bb6d6','#7cc27a','#b48cff'][i],W*.05+(i%3)*.1+(i>2?.05:0),.625+(i>2?.09:0),0,null,.01);const b=sp(g,.09,P.f,W*.4,.67,.02);const rr=cy(g,.092,.092,.03,'#ffffff',W*.4,.67,.02,null,24)};
 M.floorlamp=()=>{const n=P.a*5|0,G=glow(c,.5),h=1.35;cy(g,W*.34,W*.38,.035,met,0,.018,0,MM,26);if(n===0){cy(g,.016,.016,h,met,0,h/2,0,MM);const m=cy(g,.13,.24,.28,'#fff',0,h+.1,0,null,26);m.material=cloth(c,P.pat,P.f).clone();m.material.emissive=new T.Color('#ffcf8a');m.material.emissiveIntensity=.35}else if(n===1){cy(g,.016,.016,h,met,0,h/2,0,MM);sp(g,.17,'#fff3d6',0,h+.12,0,glow('#ffdf9a',.75))}else if(n===2){for(let i=0;i<3;i++){const a=i/3*TAU,m=cy(g,.018,.022,h,wood,Math.cos(a)*.13,h/2,Math.sin(a)*.13);m.rotation.set(Math.sin(a)*.17,0,Math.cos(a)*-.17*-1)}cy(g,.19,.21,.26,c,0,h+.08,0,G,28)}else if(n===3){cy(g,.02,.02,h,met,-.1,h/2,0,MM);const m=new T.Mesh(L.geo('garc',()=>new T.TorusGeometry(.17,.016,8,22,Math.PI)),L.mat(met,MM));m.position.set(.07,h,0);g.add(m);sp(g,.13,c,.24,h-.08,0,G,[1,.75,1])}else for(let i=0;i<5;i++)sp(g,.13-.004*i,i%2?'#fff3d6':c,0,.18+i*.23,0,glow(i%2?'#ffdf9a':c,.45),[1,.95,1])};
 M.tablelamp=()=>{M.sidetable0();cy(g,.05,.075,.16,P.f,0,.6,0);cy(g,.09,.16,.19,c,0,.78,0,glow(c,.5),24)};M.sidetable0=()=>{topShape(.5,.04,wood,P.a>.5);leg(W/2-.07,D/2-.07,.48)};
 M.vase=()=>{const h=.45+P.a*.35,pr=[[.0,0],[W*.28,0],[W*(.3+P.b*.18),h*.3],[W*(.44-P.b*.14),h*.55],[W*.16,h*.85],[W*.22,h]].map(q=>new T.Vector2(q[0],q[1]));const m=new T.Mesh(L.geo('gv'+k,()=>new T.LatheGeometry(new T.SplineCurve(pr).getPoints(22),28)),new T.MeshStandardMaterial({color:new T.Color(deepC(c)),roughness:.3,side:T.DoubleSide}));m.castShadow=true;m.userData.own=1;g.add(m);if(P.e>.5)cy(g,W*.32,W*.32,.02,P.f,0,h*.5,0,null,26);const n=5+(r()*4|0),kind=r()*3|0;for(let i=0;i<n;i++){const a=i/n*TAU,l=.3+r()*.3,x=Math.cos(a)*l*.3,z=Math.sin(a)*l*.3;const s0=cy(g,.007,.007,l,'#4f8a4c',x/2,h+l/2-.04,z/2,null,6);s0.rotation.set(z*.9,0,-x*.9);if(kind===0)sp(g,.05,[P.f,'#fff','#ffd34a'][i%3],x,h+l-.04,z);else if(kind===1)sp(g,.03,'#e8d7b8',x,h+l,z,null,[.8,3,.8]);else sp(g,.07,i%2?'#5bb45a':'#3f8f52',x,h+l-.05,z,null,[1.3,.35,.8])}};
 M.sculpture=()=>{const h=.3+P.a*.25;bx(g,W*.8,h,D*.8,o.st==='future'?'#2a2d45':'#efe9df',0,h/2,0);const n=P.b*5|0,mt={metalness:.5,roughness:.28},s0=new T.Group();s0.position.y=h;if(n===0){const m=new T.Mesh(L.geo('gk'+(P.e*4|0),()=>new T.TorusKnotGeometry(.18,.055,80,10,2+(P.e*3|0),3)),L.mat(c,mt));m.position.y=.32;m.castShadow=true;s0.add(m)}else if(n===1)for(let i=0;i<4;i++)sp(s0,.16-.03*i,[c,P.f][i%2],Math.sin(i*2)*.02,.15+i*.21,0,mt);else if(n===2){for(let i=0;i<9;i++){const m=bx(s0,.3-.018*i,.06,.1,c,0,.05+i*.075,0,mt,.01);m.rotation.y=i*.24}}else if(n===3){const m=new T.Mesh(L.geo('gring',()=>new T.TorusGeometry(.24,.05,12,40)),L.mat(c,mt));m.position.y=.32;m.castShadow=true;s0.add(m);sp(s0,.09,P.f,0,.32,0,mt)}else{/* a sleepy cat */sp(s0,.17,c,0,.16,0,mt,[1,1.05,.9]);sp(s0,.11,c,0,.38,.03,mt);for(const x of[-1,1]){const e=new T.Mesh(L.geo('gear',()=>new T.ConeGeometry(.04,.08,4)),L.mat(c,mt));e.position.set(x*.06,.49,.03);s0.add(e)}}g.add(s0);if(n!==4)g.userData.turn=s0};
 M.screen=()=>{const n=W>1.6?4:3,w=W/n;for(let i=0;i<n;i++){const q=new T.Group();q.position.set(-W/2+w*(i+.5),0,0);q.rotation.y=(i%2?1:-1)*.32;const H=1.55+(P.a>.5?(i===0||i===n-1?0:.12):0);for(const x of[-1,1])bx(q,.035,H,.04,wood,x*(w/2-.02),H/2,0);for(const y of[.12,H-.03])bx(q,w,.04,.04,wood,0,y,0);fb(q,w-.06,H-.2,.015,i%2&&P.b>.5?F2:F,0,H/2+.05,0,.005);g.add(q)}};
 M.clockcase=()=>{const h=1.75;bx(g,W,.22,D,c,0,.11,0);bx(g,W-.12,h-.5,D-.1,c,0,h/2,0);bx(g,W,.42,D,c,0,h-.05,0,null,.04);const m=cy(g,.16,.16,.02,'#fffaf0',0,h-.05,D/2+.002,null,30);m.rotation.x=Math.PI/2;const q=new T.Mesh(L.geo('gcr',()=>new T.TorusGeometry(.165,.014,8,32)),L.mat(met,MM));q.position.set(0,h-.05,D/2+.01);g.add(q);const a=new T.Group(),b=new T.Group();a.position.set(0,h-.05,D/2+.02);b.position.copy(a.position);bx(a,.016,.08,.008,'#2b1630',0,.04,0,null,.003);bx(b,.012,.12,.008,'#2b1630',0,.055,.004,null,.003);g.add(a,b);g.userData.clock=[a,b];bx(g,W-.24,h*.42,.02,'#2a2028',0,h*.45,D/2-.05);cy(g,.006,.006,h*.3,met,0,h*.5,D/2-.035,MM,6);const pn=cy(g,.05,.05,.012,'#e3b64f',0,h*.34,D/2-.03,MET,24);pn.rotation.x=Math.PI/2;for(const x of[-1,0,1])sp(g,x?.03:.05,met,x*(W/2-.05),h+.18+(x?0:.03),0,MM)};
 M.candles=()=>{const h=.8+P.a*.4;cy(g,.02,.03,h,met,0,h/2,0,MM);cy(g,W*.3,W*.36,.04,met,0,.02,0,MM,22);const n=P.b>.5?5:3;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W/n,y=h+.1-Math.abs(i-(n-1)/2)*.05;bx(g,.012,.12,.012,met,x,y-.06,0,MM,.004);cy(g,.03,.02,.02,met,x,y,0,MM);cy(g,.018,.018,.13,'#fff4e0',x,y+.07,0);sp(g,.014,'#ffb02e',x,y+.155,0,glow('#ff9a2e',1.4),[1,1.9,1])}bx(g,W*.8,.015,.015,met,0,h-.02,0,MM,.005)};
 const frame=(w,h,x,y,sd)=>{const f=P.a>.7?met:P.a>.4?wood:P.e>.5?'#ffffff':'#2b1d22';bx(g,w,h,.045,f,x,y,0,f===met?MM:null,.012);if(P.b>.5)bx(g,w-.06,h-.06,.05,'#fffaf0',x,y,.001,null,.006);const m=P.b>.5?.17:.07,p=picM(w-m,h-m,sd,c,s[3]);p.position.set(x,y,.03);g.add(p)};
 M.paint=()=>{const h=W>1.2?W*(.45+P.b*.2):W*(.8+P.e*.5);frame(W,Math.min(1.35,h),0,.1,k)};
 M.gallery=()=>{const n=3+(P.e*3|0),L0=n===3?[[-.33,0,.3,.5],[0,.05,.3,.62],[.33,0,.3,.5]]:n===4?[[-.3,.2,.36,.4],[.12,.22,.4,.34],[-.22,-.24,.5,.36],[.24,-.22,.3,.42]]:[[-.36,.1,.24,.36],[-.09,.22,.26,.32],[.26,.16,.38,.46],[-.2,-.24,.5,.3],[.24,-.28,.3,.32]];L0.forEach(([x,y,w,h],i)=>frame(w*W,h*1.1,x*W,y*1.1,k+i))};
 M.mirror=()=>{const n=P.a*4|0,G={metalness:.35,roughness:.07};if(n===0){const a=cy(g,W/2,W/2,.04,c,0,0,0,null,40);a.rotation.x=Math.PI/2;const b=cy(g,W/2-.05,W/2-.05,.045,'#dff3ff',0,0,.003,G,40);b.rotation.x=Math.PI/2}else if(n===1){bx(g,W,W*1.5>1.6?1.6:W*1.5,.04,c,0,0,0,null,.015);bx(g,W-.1,(W*1.5>1.6?1.6:W*1.5)-.1,.045,'#dff3ff',0,0,.003,G,.01)}else if(n===2){for(let i=0;i<14;i++){const a=i/14*TAU,m=bx(g,.03,W*.18,.02,c,Math.cos(a)*W*.38,Math.sin(a)*W*.38,0,MM,.006);m.rotation.z=a-Math.PI/2}const b=cy(g,W*.3,W*.3,.04,'#dff3ff',0,0,.01,G,40);b.rotation.x=Math.PI/2}else{const a=cy(g,W/2,W/2,.04,c,0,.25,0,null,40);a.rotation.x=Math.PI/2;bx(g,W,.7,.04,c,0,-.1,0,null,.012);const b=cy(g,W/2-.05,W/2-.05,.045,'#dff3ff',0,.25,.003,G,40);b.rotation.x=Math.PI/2;bx(g,W-.1,.62,.045,'#dff3ff',0,-.09,.0031,G,.008)}};
 M.curtain=(st)=>{const h=1.35,n=st&&st.night,sky=n?'#26305e':st&&st.dusk?'#ffb98a':'#a9defa';bx(g,W-.24,h,.04,'#ffffff',0,0,-.01);const a=new T.Mesh(L.geo('gw'+W,()=>new T.PlaneGeometry(W-.34,1.25)),L.mat(sky,glow(sky,.35)));a.position.z=.013;g.add(a);const cols=P.a>.5?2:3;for(let i=1;i<cols;i++)bx(g,.035,h-.08,.03,'#ffffff',-(W-.24)/2+(W-.24)*i/cols,0,.015,null,.006);bx(g,W-.3,.03,.03,'#ffffff',0,.1,.015,null,.006);bx(g,W-.16,.05,.12,wood,0,-h/2-.02,.04);const cu=W*.17,H=h+(P.b>.5?.55:.15);for(const x of[-1,1]){for(let i=0;i<4;i++)fb(g,cu/4+.012,H,.05,F,x*(W/2-cu*(i+.5)/4),h/2+.1-H/2,.05+(i%2)*.022,.02)}cy(g,.018,.018,W+.05,met,0,h/2+.12,.07,MM,10).rotation.z=Math.PI/2;for(const x of[-1,1])sp(g,.035,met,x*(W/2+.03),h/2+.12,.07,MM);if(P.e>.6)fb(g,W-.05,.2,.04,F2,0,h/2+.03,.1,.018)};
 M.wshelf=()=>{const n=1+(P.a*3|0);for(let i=0;i<n;i++){const y=(i-(n-1)/2)*.36,w=W*(1-i*.14);bx(g,w,.04,.22,c,0,y,.1);if(P.b>.5)for(const x of[-1,1])bx(g,.02,.1,.16,met,x*w*.36,y-.06,.08,MM,.005);for(let j=0;j<3;j++)deco(-w*.34+j*w*.33,y+.02,.1)}};
 M.sconce=()=>{bx(g,.1,.2,.03,met,0,0,0,MM,.012);cy(g,.012,.012,.12,met,0,.02,.07,MM,8).rotation.x=Math.PI/2;if(P.a>.5)cy(g,.07,.12,.16,c,0,.08,.14,glow(c,.6),22);else sp(g,.09,'#fff3d6',0,.09,.14,glow('#ffdf9a',.8))};
 M.hanging=()=>{const h=W*(.8+P.a*.5),t=rugTex(o,false);const m=new T.Mesh(new T.PlaneGeometry(W-.06,h),new T.MeshStandardMaterial({map:t,roughness:1}));m.userData.own=1;m.position.set(0,-.05,.012);g.add(m);cy(g,.018,.018,W+.06,wood,0,h/2-.04,.015,null,10).rotation.z=Math.PI/2;for(let i=0;i<Math.round(W/.07);i++)bx(g,.016,.13,.012,'#fff4e0',-W/2+.05+i*.07,-h/2-.1,.01,null,.004)};
 const potM=(R,h)=>{const n=P.b*4|0;if(n===0)cy(g,R,R*.72,h,c,0,h/2,0,null,26);else if(n===1){bx(g,R*1.7,h,R*1.7,c,0,h/2,0)}else if(n===2){sp(g,R,c,0,h*.5,0,null,[1,h/R/2,1]);cy(g,R*.72,R*.72,.03,c,0,h*.96,0,null,26)}else{cy(g,R*.95,R*.8,h*.75,c,0,h*.62,0,null,26);for(let i=0;i<4;i++)cy(g,.014,.01,h*.42,wood,Math.cos(i*1.57+.78)*R*.7,h*.2,Math.sin(i*1.57+.78)*R*.7,null,8)}if(P.pat!=='plain'&&n!==1)cy(g,R*.93+.004,R*.88+.004,.04,P.f,0,h*.6,0,null,26);cy(g,R*.66,R*.66,.02,'#4b3322',0,h*.97,0,null,22)};
 M.pot=()=>{const R=W*.3,h=.2+P.a*.14;potM(R,h);const lf=new T.Group();lf.position.y=h;const G=[['#5bb45a','#3f9a48'],['#4f8f6a','#7fb77a'],['#7c9a4a','#a9bd63'],['#3f7a4e','#8fce8a'],['#7d5aa0','#5b8f5a']][P.e*5|0],n=r()*6|0,add=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;lf.add(m)};
  if(n===0)for(let i=0;i<12;i++){const a=i*2.4,l=.24+r()*.2,m=sp(lf,.09,G[i%2],Math.cos(a)*l*.55,l,Math.sin(a)*l*.55,null,[1.5,.22,.75]);m.rotation.set(0,-a,.6)}
  else if(n===1)for(let i=0;i<9;i++){const a=i*2.4,H=.35+r()*.35,m=new T.Mesh(L.geo('gsn'+(i%3),()=>new T.ConeGeometry(.035,.42+i%3*.1,5)),L.mat(G[i%2]));m.rotation.set(Math.sin(a)*.16,a,-Math.cos(a)*.16);add(m,Math.cos(a)*R*.4,.2+(i%3)*.05,Math.sin(a)*R*.4)}
  else if(n===2){cy(lf,.09,.1,.36,G[0],0,.18,0,null,10);sp(lf,.09,G[0],0,.36,0);for(const x of[-1,1]){const a=cy(lf,.04,.04,.12,G[0],x*.12,.22,0,null,8);a.rotation.z=x*1.57;cy(lf,.04,.045,.14,G[0],x*.17,.28,0,null,8);sp(lf,.04,G[0],x*.17,.35,0)}sp(lf,.035,'#ff7fae',0,.46,0)}
  else if(n===3)for(let i=0;i<16;i++){const a=i*2.4,l=.1+r()*.16;sp(lf,.05+r()*.03,i%4?G[i%2]:P.f,Math.cos(a)*l,.08+r()*.24,Math.sin(a)*l)}
  else if(n===4)for(let i=0;i<14;i++){const a=i*2.4,q=(i%4)/4,m=sp(lf,.045,G[i%2],Math.cos(a)*(R*.7+q*.09),.06-q*.18*(1),Math.sin(a)*(R*.7+q*.09))}
  else for(let i=0;i<7;i++){const a=i/7*TAU,l=.32+r()*.15;cy(lf,.008,.008,l,'#5a8a4c',Math.cos(a)*l*.25,l/2,Math.sin(a)*l*.25,null,6).rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);const m=sp(lf,.1,G[i%2],Math.cos(a)*l*.5,l,Math.sin(a)*l*.5,null,[1.2,.18,1.05]);m.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)}
  g.add(lf);g.userData.sway=lf};
 M.tree=()=>{const h=.3+P.a*.1;potM(W*.27,h);const H=.7+P.e*.5,n=r()*3|0,s0=new T.Group();cy(g,.025,.04,H,'#8a6239',0,h+H/2,0,null,9);s0.position.y=h+H;if(n===0)for(let i=0;i<14;i++){const a=i*2.4;sp(s0,.13+r()*.06,i%2?'#5bb45a':'#3f9a48',Math.cos(a)*W*.24,(r()-.2)*.34,Math.sin(a)*W*.24);if(P.b>.6&&i%3===0)sp(s0,.035,['#ffb02e','#ff6b6b','#ffd34a'][i%3],Math.cos(a)*W*.36,(r()-.3)*.3,Math.sin(a)*W*.36)}else if(n===1)for(let i=0;i<9;i++){const a=i/9*TAU,l=sp(s0,.28,i%2?'#3f9a48':'#5bb45a',Math.cos(a)*W*.27,.02+i%2*.1,Math.sin(a)*W*.27,null,[1.2,.12,.3]);l.rotation.set(0,-a,-.35)}else for(let j=0;j<3;j++)sp(s0,W*(.34-j*.07),['#3f7a4e','#4f8f5a','#5fa368'][j],0,-.08+j*.24,0);g.add(s0);g.userData.sway=s0};
 M.planter=()=>{const h=.35+P.a*.15;if(P.b>.5){bx(g,W,h-.14,D,c,0,h/2+.07,0);leg(W/2-.07,D/2-.05,.16)}else for(let i=0;i<3;i++)bx(g,W,h/3-.012,D,i%2?c:lt,0,h/6+i*h/3,0,null,.008);const f=new T.Group();f.position.y=h;const n=Math.round(W/.1);for(let i=0;i<n;i++){const x=-W/2+.08+i*(W-.16)/(n-1),z=(i%2-.5)*D*.35,l=.12+r()*.2;cy(f,.007,.007,l,'#4f8a4c',x,l/2,z,null,6);sp(f,.06,i%3?'#5bb45a':'#3f8f52',x,l*.4,z,null,[1.1,.6,1]);if(i%2)sp(f,.045,[P.f,'#ffd34a','#ffffff'][i%3],x,l,z)}g.add(f);g.userData.sway=f};
 const flatM=(rd2)=>{const t=rugTex(o,rd2),m=new T.Mesh(rd2?new T.CircleGeometry(W/2,48):new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:t,roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=.034;m.receiveShadow=true;m.userData.own=1;g.add(m);const b=rd2?cy(g,W/2,W/2,.018,dk,0,.011,0,null,48):bx(g,W,.018,D,dk,0,.011,0,null,.006);b.castShadow=false;if(!rd2&&P.a>.4)for(const x of[-1,1])for(let i=0;i<Math.round(D/.08);i++)bx(g,.07,.008,.02,'#fff4e0',x*(W/2+.03),.008,-D/2+.05+i*.08,null,.003).castShadow=false};
 M.carpet=()=>flatM(false);M.runner=()=>flatM(false);M.circle=()=>flatM(true);
 M.fluffy=()=>{const m=L.mat(c,{roughness:1}),n=P.a>.5;const b=n?cy(g,W/2,W/2,.05,c,0,.025,0,{roughness:1},40):fb(g,W,.05,D,m,0,.027,0,.024);if(n)b.scale.z=D/W;b.castShadow=false;const ge=L.geo('gfl',()=>new T.SphereGeometry(.07,6,5)),N=90,im=new T.InstancedMesh(ge,L.mat(lt,{roughness:1}),N),q=new T.Matrix4();for(let i=0;i<N;i++){let x=(r()-.5)*.96,z=(r()-.5)*.96;if(n&&Math.hypot(x,z)>.47){x*=.6;z*=.6}q.makeScale(1,.45,1);q.setPosition(x*W,.045,z*D);im.setMatrixAt(i,q)}im.receiveShadow=true;g.add(im)};
 (M[o.ty]||M.pot)(EST.S&&EST.S.st);return g}
const ty=(o,a)=>o.ty===a;
/* an endless, shuffled list for one aisle. seed changes daily so there is always something new */
function shelf(cat,style,seed,from,count,only){const ts=TK.filter(t=>(cat==='all'||TY[t][1]===cat)&&(!only||only.includes(t))),out=[];if(!ts.length)return out;for(let i=from;i<from+count;i++){const r=rng(seed+cat+style+i),t=ts[(i*7+hs(seed+cat)+(r()*3|0))%ts.length],s=style&&style!=='any'?style:SK[r()*SK.length|0];out.push(`g.${t}.${s}.${r()*99999|0}`)}return out}
return{def,build,shelf,styles:SK.map(k=>[k,ST[k][0]]),types:TK.length,TY,hash:hs,typesOf:c=>TK.filter(t=>TY[t][1]===c).map(t=>[t,TY[t][0][0]])}})();
root.FurnGen=FurnGen;
/* ---- furniture the player brought along (see SimsPack). MODG: id -> {meshes, sw:[[picture index or color]], tex:[canvas]} */
const MODG=new Map();
function modBuild(id,c){const m=MODG.get(id),g=new T.Group();if(!m){/* the file is not on this device: a wrapped gift keeps the spot */const w=.5;bx(g,w,w,w,'#d9c2ea',0,w/2,0);bx(g,w+.01,w+.01,.09,'#8f7aff',0,w/2,0);bx(g,.09,w+.01,w+.01,'#8f7aff',0,w/2,0);sp(g,.08,'#8f7aff',0,w+.05,0);return g}
 const n=Math.max(0,parseInt(String(c).slice(1))||0),sw=m.sw[n]||m.sw[0];m.geo=m.geo||m.meshes.map(q=>{if(q.o)return null;const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(q.pos,3));if(q.uv)e.setAttribute('uv',new T.BufferAttribute(q.uv,2));e.setIndex(new T.BufferAttribute(q.ix,1));if(q.nor)e.setAttribute('normal',new T.BufferAttribute(q.nor,3));else e.computeVertexNormals();return e});m.mats=m.mats||{};
 m.meshes.forEach((q,i)=>{const s=sw[i],k=JSON.stringify(s);let a=m.mats[k];if(!a){const o={roughness:.75,envMapIntensity:.35,side:T.DoubleSide};if(s&&s.t!=null&&m.tex[s.t]){const t=new T.CanvasTexture(m.tex[s.t]);t.encoding=T.sRGBEncoding;t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;o.map=t;o.alphaTest=.4}else o.color=new T.Color(s&&s.c||'#cfc6bd');a=m.mats[k]=new T.MeshStandardMaterial(o)}const e=new T.Mesh(m.geo[i],a);e.castShadow=e.receiveShadow=true;g.add(e)});return g}
const furnMesh=(k,c,st)=>deepMats(()=>k[1]==='.'&&k[0]==='g'?FurnGen.build(k,c):k[1]==='.'&&k[0]==='m'?modBuild(k.slice(2),c):(FM[k]||FM.plant)(c,st));
const freeOwn=g=>g.traverse(o=>{if(o.userData.own&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();o.geometry.dispose()}});

function estTex(p,floor){const{canvasTex}=L;const[a,b]=[p.a,p.b];
 return canvasTex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.strokeStyle=b;const k=p.k;
  if(k==='planks'){for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(0,i*32,w,31);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,i*32+30,w,2);c.fillRect((i*107)%w,i*32,2,31)}}
  else if(k==='check'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(i*64,j*64,64,64)}
  else if(k==='tile'){c.lineWidth=4;for(let i=0;i<=4;i++){c.strokeRect(-2,i*64,w+4,.1);c.strokeRect(i*64,-2,.1,h+4)}}
  else if(k==='carpet'){c.globalAlpha=.3;for(let i=0;i<2600;i++)c.fillRect((i*73.7)%w,(i*41.3)%h,2,3)}
  else if(k==='stripe'){for(let i=0;i<4;i++)c.fillRect(i*64,0,32,h)}
  else if(k==='dots'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(i*64+(j%2?48:16),j*64+32,9,0,TAU);c.fill()}}
  else if(k==='leaf'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.save();c.translate(i*64+(j%2?48:16),j*64+32);c.rotate((i+j)%2?.6:-.6);c.beginPath();c.ellipse(0,0,7,20,0,0,TAU);c.fill();c.beginPath();c.ellipse(12,6,5,13,1,0,TAU);c.fill();c.restore()}}
  else if(k==='brick'){for(let j=0;j<8;j++)for(let i=-1;i<4;i++)c.fillRect(i*64+(j%2?32:0)+2,j*32+2,60,28)}
  else if(k==='star'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+(j%2?48:16),y=j*64+32;c.beginPath();for(let q=0;q<10;q++){const r=q%2?4:11,t=q/10*TAU-Math.PI/2;c.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}c.fill()}}
 },[1,1])}
const fpOf=it=>it.r%2?[it.d,it.w]:[it.w,it.d];
/* Floor plan. Squares are 1 unit; the last row or column takes the extra half in odd sized homes.
   Edges: v{i},{j} is the line x=i beside square row j, h{i},{j} the line z=j beside column i.
   st.wl[edge]: 1 wall, 2 doorway, 3 low wall, 4 glass. Faces are edge|side (1 = the + side). Works without THREE. */
const PL={n:v=>Math.floor(v+.01),line:(v,i)=>i>=PL.n(v)?v/2:-v/2+i,cell:(v,x)=>clampN(Math.floor(x+v/2),0,PL.n(v)-1),
 seg(st,k){const[i,j]=k.slice(1).split(',').map(Number),nc=PL.n(st.w),nr=PL.n(st.d);if(k[0]==='v'){return{v:1,i,j,c:PL.line(st.w,i),a:PL.line(st.d,j),b:PL.line(st.d,j+1),out:i<=0?1:i>=nc?3:-1,ok:i<=nc&&j<nr}}return{v:0,i,j,c:PL.line(st.d,j),a:PL.line(st.w,i),b:PL.line(st.w,i+1),out:j<=0?0:j>=nr?2:-1,ok:j<=nr&&i<nc}},
 sides:(i,j)=>[['v'+i+','+j,1],['v'+(i+1)+','+j,0],['h'+i+','+j,1],['h'+i+','+(j+1),0]],
 faceCell(f){const[k,q]=f.split('|'),[i,j]=k.slice(1).split(',').map(Number);return+q?[i,j]:k[0]==='v'?[i-1,j]:[i,j-1]},
 rooms(st){const nc=PL.n(st.w),nr=PL.n(st.d),id=new Int16Array(nc*nr).fill(-1),list=[],wl=st.wl||{};const cut=k=>wl[k]&&wl[k]!==3;
  for(let q=0;q<nc*nr;q++){if(id[q]>=0)continue;const r=[],n=list.length,todo=[q];id[q]=n;while(todo.length){const c=todo.pop(),i=c%nc,j=c/nc|0;r.push([i,j]);for(const[a,b,k]of[[i-1,j,'v'+i+','+j],[i+1,j,'v'+(i+1)+','+j],[i,j-1,'h'+i+','+j],[i,j+1,'h'+i+','+(j+1)]])if(a>=0&&b>=0&&a<nc&&b<nr&&id[b*nc+a]<0&&!cut(k)){id[b*nc+a]=n;todo.push(b*nc+a)}}list.push(r)}
  return{nc,nr,id,list,at:(x,z)=>id[PL.cell(st.d,z)*nc+PL.cell(st.w,x)]}},
 roomOf(st,i,j){const r=PL.rooms(st);return r.list[r.id[j*r.nc+i]]||[]},
 faces(st,cells){const o=[];for(const[i,j]of cells)for(const[k,q]of PL.sides(i,j)){const g=PL.seg(st,k);if(g.out>=0||(st.wl[k]&&st.wl[k]!==4))o.push(k+'|'+q)}return o}};
function estWallPos(S,it){const{w,d}=S.st,o=.03;const u=it.u||0;if(it.l!=null){const n=it.l,f=.09;return[[u,n+f],[n+f,u],[u,n-f],[n-f,u]][it.r%4]}return[[u,-d/2+o],[-w/2+o,u],[u,d/2-o],[w/2-o,u]][it.r%4]}
function hitsWall(st,it,k){const[a,b]=fpOf(it),g=PL.seg(st,k),x=g.v?it.x:it.z,z=g.v?it.z:it.x,hx=(g.v?a:b)/2-.07,hz=(g.v?b:a)/2-.07;return Math.abs(g.c-x)<hx&&z+hz>g.a&&z-hz<g.b}
function estOK(S,it){const st=S.st,{w,d}=st;
 if(it.wall){const len=it.r%2?d:w;if(Math.abs(it.u)+it.w/2>len/2+.01)return false;
  if(it.l!=null){let at=it.u-it.w/2+.02;const end=it.u+it.w/2-.02,v=it.r%2;for(let q=0;q<PL.n(v?d:w);q++){const i=Math.round(it.l+(v?w:d)/2),k=v?'v'+i+','+q:'h'+q+','+i,g=PL.seg(st,k);if(g.a<=at&&st.wl[k]===1&&g.b>at)at=g.b}if(at<end)return false}
  return!st.items.some(o=>o!==it&&o.wall&&o.r%4===it.r%4&&(o.l==null?it.l==null:it.l!=null&&Math.abs(o.l-it.l)<.1)&&Math.abs(o.u-it.u)<(o.w+it.w)/2-.02)}
 const[a,b]=fpOf(it);if(Math.abs(it.x)+a/2>w/2+.01||Math.abs(it.z)+b/2>d/2+.01)return false;if(it.flat)return true;
 for(const k in st.wl)if(hitsWall(st,it,k))return false;
 return!st.items.some(o=>{if(o===it||o.wall||o.flat)return false;const[p,q]=fpOf(o);return Math.abs(o.x-it.x)<(a+p)/2-.02&&Math.abs(o.z-it.z)<(b+q)/2-.02})}
function estClamp(S,it){const{w,d}=S.st,sn=v=>Math.round(v*8)/8;if(it.wall){const m=(it.r%2?d:w)/2-it.w/2;it.u=clampN(sn(it.u||0),-m,m);return}
 const[a,b]=fpOf(it);it.x=clampN(sn(it.x),-(w-a)/2,(w-a)/2);it.z=clampN(sn(it.z),-(d-b)/2,(d-b)/2)}
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function estSpot(S,it){const r0=it.r|0,x0=it.x||0,z0=it.z||0;for(let q=0;q<4;q++){const r=it.r=(r0+q)%4;const len=it.wall?(r%2?S.st.d:S.st.w):0;
  if(it.wall){for(let k=0;k<len/2;k+=.25)for(const s of[1,-1]){it.u=k*s;if(estOK(S,it))return true}}
  else for(let k=0;k<=Math.max(S.st.w,S.st.d);k+=.5)for(let i=-k;i<=k;i+=.5)for(let j=-k;j<=k;j+=.5){if(Math.max(Math.abs(i),Math.abs(j))<k)continue;it.x=x0+i;it.z=z0+j;if(estOK(S,it))return true}}
 it.r=0;return false}
function estPlace(S,o,it){o.rotation.y=RY[it.r%4];if(it.wall){const p=estWallPos(S,it);o.position.set(p[0],it.y||1.6,p[1])}else o.position.set(it.x,it.flat?S.st.items.indexOf(it)*.0008:0,it.z)}
function estBuildItem(S,it){const g=furnMesh(it.k,it.c,S.st);const o=new T.Group();o.add(g);o.userData={id:it.id,a:g.userData};estPlace(S,o,it);S.items.set(it.id,o);S.world.add(o);return o}
function estGrid(S){const G=new L.Grid(S.st.w,S.st.d,.25);for(const it of S.st.items)if(!it.wall&&!it.flat){const[a,b]=fpOf(it);G.block(it.x,it.z,a/2-.05,b/2-.05)}
 for(const k in S.st.wl)if(S.st.wl[k]!==2){const g=PL.seg(S.st,k),m=(g.a+g.b)/2,h=(g.b-g.a)/2-.1;if(g.v)G.block(g.c,m,0,h);else G.block(m,g.c,h,0)}
 S.grid=G;S.free=[];for(let i=0;i<G.nx;i++)for(let j=0;j<G.nz;j++)if(G.free(i,j))S.free.push(G.pos(i,j));
 for(const p of S.mob){p.path=[];p.sit=0;p.lie=0;p.use=null;p.busy=0;p.then=null;p.wait=.6;p.pose='idle';const[i,j]=G.idx(p.pos[0],p.pos[1]);if(!G.free(i,j)&&S.free.length){let b=null,bd=1e9;for(const f of S.free){const q=Math.hypot(f[0]-p.pos[0],f[1]-p.pos[1]);if(q<bd){bd=q;b=f}}p.pos=b.slice()}}}
/* a route, or null when walls or furniture cut the spot off */
function estPath(S,a,b){const r=S.grid.path(a,b);return r.length===1&&!S.grid.los(a,b)?null:r}
function estCam(S){const{az,el,zoom}=S,D0=40;S.cam.position.set(Math.sin(az)*Math.cos(el)*D0,Math.sin(el)*D0+.7,Math.cos(az)*Math.cos(el)*D0);S.cam.lookAt(0,.7,0);
 const W0=S.w||400,H0=S.h||300;const{w,d}=S.st||{w:6,d:5};const a=(w*Math.abs(Math.cos(az))+d*Math.abs(Math.sin(az)))/2+.35,b=((w*Math.abs(Math.sin(az))+d*Math.abs(Math.cos(az)))*Math.sin(el)+2.7*Math.cos(el))/2+.35;
 let hw=Math.max(a,b*W0/H0)/zoom,hh=hw*H0/W0;S.cam.left=-hw;S.cam.right=hw;S.cam.top=hh+.35;S.cam.bottom=-hh+.35;S.cam.updateProjectionMatrix();
 const v=[Math.cos(az)>.02,Math.sin(az)>.02,Math.cos(az)<-.02,Math.sin(az)<-.02];S.vis=v;S.walls.forEach((m,i)=>m.visible=v[i]);if(S.st)for(const it of S.st.items)if(it.wall){const o=S.items.get(it.id);if(o)o.visible=v[it.r%4]&&(it.l!=null?S.wv==='up':S.wv!=='down')}}
function estRay(S,e){const r=S.R.domElement.getBoundingClientRect();S.ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},S.cam);return S.ray}
function estHit(S,e){const hs=estRay(S,e).intersectObjects([...S.items.values()].filter(o=>o.visible),true);let flat=null;for(const h of hs){let o=h.object;while(o&&o.userData.id==null)o=o.parent;if(!o)continue;const it=S.st.items.find(i=>i.id===o.userData.id);if(!it)continue;if(it.flat){flat=flat||it;continue}return it}return flat}
function estFloor(S,e){const p=new T.Vector3();return estRay(S,e).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p)}
function estWallHit(S,e){const ray=estRay(S,e).ray,st=S.st,{w,d}=st,N=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];let best=null,bs=1e9,near=null,nd=1e9;const cast=(r,c)=>ray.intersectPlane(new T.Plane(new T.Vector3(...N[r]),r<2?-c:c),new T.Vector3());
 for(let r=0;r<4;r++){if(!S.vis[r])continue;const v=r%2,len=v?d:w;const p=cast(r,(r<2?-1:1)*(v?w:d)/2);if(p){const u=v?p.z:p.x,over=Math.max(0,Math.abs(u)-len/2)+Math.max(0,p.y-2.7)+Math.max(0,-p.y);if(over<bs){bs=over;best={r,u}}}
  if(S.wv==='up')for(const k in st.wl){if(st.wl[k]!==1)continue;const g=PL.seg(st,k);if(g.v!==v)continue;const q=cast(r,g.c);if(!q||q.y<0||q.y>2.7)continue;const u=v?q.z:q.x;if(u<g.a||u>g.b)continue;const D=q.distanceTo(ray.origin);if(D<nd){nd=D;near={r,u,l:g.c}}}}
 return near||best}
/* ---- building tools ---- */
const nearLine=(v,x)=>{let b=0,q=1e9;for(let i=0;i<=PL.n(v);i++){const e=Math.abs(PL.line(v,i)-x);if(e<q){q=e;b=i}}return b};
function toolKeys(S,a,b){const st=S.st,nc=PL.n(st.w),nr=PL.n(st.d),o=new Set();const H=(j,i0,i1)=>{if(j>0&&j<nr)for(let i=Math.min(i0,i1);i<Math.max(i0,i1);i++)o.add('h'+i+','+j)},V=(i,j0,j1)=>{if(i>0&&i<nc)for(let j=Math.min(j0,j1);j<Math.max(j0,j1);j++)o.add('v'+i+','+j)};
 if(S.tool.k==='room'){H(a[1],a[0],b[0]);H(b[1],a[0],b[0]);V(a[0],a[1],b[1]);V(b[0],a[1],b[1])}
 else if(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]))H(a[1],a[0],b[0]);else V(a[0],a[1],b[1]);return[...o]}
const wallFree=(S,k)=>!S.st.items.some(it=>!it.wall&&!it.flat&&hitsWall(S.st,it,k));
function drawDraft(S,keys,node){const G=S.draft;while(G.children.length)G.remove(G.children[0]);if(node){const m=new T.Mesh(S.dg||(S.dg=new T.SphereGeometry(.13,14,10)),S.dm[0]);m.position.set(PL.line(S.st.w,node[0]),.12,PL.line(S.st.d,node[1]));G.add(m)}
 for(const k of keys){const g=PL.seg(S.st,k),m=new T.Mesh(S.db||(S.db=new T.BoxGeometry(1,1,1)),S.dm[wallFree(S,k)?0:1]);const len=g.b-g.a;m.scale.set(g.v?.14:len,.9,g.v?len:.14);m.position.set(g.v?g.c:(g.a+g.b)/2,.45,g.v?(g.a+g.b)/2:g.c);G.add(m)}}
function faceHit(S,e){const ms=S.faceM.filter(m=>m.userData.g<0||S.vis[m.userData.g]);const h=estRay(S,e).intersectObjects(ms,false)[0];return h?h.object.userData.keys[h.faceIndex>>1]:null}
function edgeHit(S,e){const st=S.st,f=faceHit(S,e);if(f&&st.wl[f.split('|')[0]])return f.split('|')[0];const p=estFloor(S,e);if(!p)return null;let b=null,q=.42;for(const k in st.wl){const g=PL.seg(st,k),x=g.v?p.x:p.z,u=g.v?p.z:p.x,D=Math.abs(x-g.c)+Math.max(0,g.a-u,u-g.b);if(D<q){q=D;b=k}}return b}
function prune(S){const out=[];for(let q=1;q;){q=0;for(const it of S.st.items)if(it.wall&&it.l!=null&&!estOK(S,it)){out.push(it.k);S.st.items.splice(S.st.items.indexOf(it),1);const o=S.items.get(it.id);if(o)S.world.remove(o);S.items.delete(it.id);q=1;break}}return out}
function toolDown(S,e){const t=S.tool,st=S.st,p=estFloor(S,e);const g={tool:1,n:0,bad:0,seen:new Set()};
 if(['room','wall','low','glass'].includes(t.k)){if(!p)return null;g.a=g.b=[nearLine(st.w,p.x),nearLine(st.d,p.z)];g.keys=[];drawDraft(S,[],g.a)}else toolMove(S,e,g);return g}
function toolMove(S,e,g){const t=S.tool,st=S.st;
 if(g.a){const p=estFloor(S,e);if(!p)return;const b=[nearLine(st.w,p.x),nearLine(st.d,p.z)];if(b[0]===g.b[0]&&b[1]===g.b[1])return;g.b=b;g.keys=toolKeys(S,g.a,b);drawDraft(S,g.keys,b);S.opt.onTick&&S.opt.onTick();return}
 let ch=0;
 if(t.k==='door'){if(g.done)return;const k=edgeHit(S,e);g.done=1;if(k&&st.wl[k]){st.wl[k]=st.wl[k]===2?1:2;ch=1}else g.miss=1}
 else if(t.k==='erase'){const k=edgeHit(S,e);if(k&&st.wl[k]){delete st.wl[k];for(const q of[0,1])delete st.wc[k+'|'+q];ch=1}}
 else if(t.k==='floor'){const p=estFloor(S,e);if(p&&Math.abs(p.x)<=st.w/2&&Math.abs(p.z)<=st.d/2){const i=PL.cell(st.w,p.x),j=PL.cell(st.d,p.z);for(const[a,b]of t.one?[[i,j]]:PL.roomOf(st,i,j)){const k=a+','+b;if((st.fc[k]??st.floorI)!==t.skin){st.fc[k]=t.skin;ch=1}}}}
 else if(t.k==='paint'){const f=faceHit(S,e);let fs=[];if(f)fs=t.one?[f]:PL.faces(st,PL.roomOf(st,...PL.faceCell(f)));else if(!t.one){const p=estFloor(S,e);if(p&&Math.abs(p.x)<=st.w/2&&Math.abs(p.z)<=st.d/2)fs=PL.faces(st,PL.roomOf(st,PL.cell(st.w,p.x),PL.cell(st.d,p.z)))}for(const k of fs)if((st.wc[k]??st.wallI)!==t.skin){st.wc[k]=t.skin;ch=1}}
 if(ch){g.n++;Estate3D.shell()}}
function toolUp(S,g,cancel){drawDraft(S,[]);const st=S.st,t=S.tool;if(g.a){if(cancel)return;const v={room:1,wall:1,low:3,glass:4}[t.k];for(const k of g.keys){if(!wallFree(S,k)){g.bad++;continue}if(st.wl[k]===v)continue;if(t.k==='room'&&st.wl[k])continue;st.wl[k]=v;g.n++}if(g.n)Estate3D.shell()}
 const pr=g.n?prune(S):[];if(g.n){estGrid(S);estCam(S)}S.opt.onBuild({k:t.k,n:g.n,bad:g.bad,miss:g.miss,pruned:pr,tap:g.a&&!g.keys.length})}
function estMark(S,it,ok){const f=S.foot;if(!it){f.visible=false;return}f.visible=true;f.material.color.set(ok?'#35d07f':'#ff3b52');if(it.wall){const p=estWallPos(S,it);f.rotation.set(0,RY[it.r%4],0);f.position.set(p[0],it.y||1.6,p[1]);f.scale.set(it.w+.12,1.3,1)}else{const[a,b]=fpOf(it);f.rotation.set(-Math.PI/2,0,0);f.position.set(it.x,.03,it.z);f.scale.set(a+.14,b+.14,1)}}
const Estate3D={
 get S(){return EST.S},FM,
 mount(host,opt){if(EST.S)this.dispose();L=root.Diner3D.lib;L.setT();T=L.T;
  const R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});R.setPixelRatio(Math.min(root.devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.domElement.className='estc';host.prepend(R.domElement);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,120);
  const hemi=new T.HemisphereLight('#fff4e6','#8a6a5a',.85);scene.add(hemi);const sun=new T.DirectionalLight('#fff1d6',.95);sun.position.set(5,11,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=c.bottom=-12;c.right=c.top=12;c.far=45;sun.shadow.bias=-.0008;sun.shadow.radius=4;scene.add(sun);const warm=new T.PointLight('#ffcf8a',.4,12,2);warm.position.set(0,2.2,0);scene.add(warm);
  const foot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#35d07f',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));foot.visible=false;foot.renderOrder=2;scene.add(foot);
  const S=EST.S={R,scene,cam,host,opt,hemi,sun,warm,foot,world:new T.Group(),shell:new T.Group(),walls:[],items:new Map(),mob:[],free:[],sel:null,az:.68,el:.6,zoom:1,taz:null,t:0,ray:new T.Raycaster(),st:null,vis:[1,1,0,0],wv:'cut',tool:null,faceM:[],draft:new T.Group(),dm:['#35d07f','#ff3b52'].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.6,depthTest:false}))};S.draft.renderOrder=5;scene.add(S.world,S.shell,S.draft);
  const cv=R.domElement,pt=new Map();let drag=null,moved=0,pinch=0;
  cv.addEventListener('pointerdown',e=>{if(!S.st)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;
   if(pt.size===2){const[a,b]=[...pt.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag&&drag.it){Object.assign(drag.it,drag.from);estPlace(S,S.items.get(drag.it.id),drag.it);estMark(S,drag.it,true)}if(drag&&drag.tool){if(drag.a)toolUp(S,drag,true);else if(drag.n)toolUp(S,drag)}drag=null;return}
   if(e.button===2||e.button===1){drag={orbit:2};return}
   if(S.tool){drag=toolDown(S,e);return}
   if(S.live){drag={orbit:1,it:estHit(S,e)};return}
   const it=estHit(S,e);if(it){const p=it.wall?null:estFloor(S,e);drag={it,from:{x:it.x,z:it.z,r:it.r,u:it.u,l:it.l},off:p?[it.x-p.x,it.z-p.z]:[0,0]};Estate3D.select(it.id);opt.onSelect(it.id)}else drag={orbit:1}});
  cv.addEventListener('pointermove',e=>{const l=pt.get(e.pointerId);if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];pt.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
   if(pt.size===2){const[a,b]=[...pt.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)S.zoom=clampN(S.zoom*q/pinch,.8,3);pinch=q;estCam(S);return}
   if(drag&&drag.tool){toolMove(S,e,drag);return}
   if(!drag||moved<5)return;if(drag.orbit){S.taz=null;S.az-=dx*.008;S.el=clampN(S.el+dy*.004,.35,1.2);estCam(S);return}
   const it=drag.it;if(it.wall){const h=estWallHit(S,e);if(h){it.r=h.r;it.u=h.u;if(h.l!=null)it.l=h.l;else delete it.l}}else{const p=estFloor(S,e);if(p){it.x=p.x+drag.off[0];it.z=p.z+drag.off[1]}}estClamp(S,it);drag.ok=estOK(S,it);const o=S.items.get(it.id);estPlace(S,o,it);if(!it.wall&&!it.flat)o.position.y=.12;estMark(S,it,drag.ok)});
  const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);const g=drag;drag=null;pinch=0;if(!g)return;if(g.tool){toolUp(S,g,e.type!=='pointerup');return}
   if(S.live&&g.orbit===1){if(moved<8&&e.type==='pointerup')opt.onUse(g.it?g.it.id:null,e);return}
   if(g.orbit){if(moved<6&&e.type==='pointerup'){Estate3D.select(null);opt.onSelect(null)}return}
   if(moved>=5){const ok=estOK(S,g.it);if(!ok)Object.assign(g.it,g.from);estPlace(S,S.items.get(g.it.id),g.it);estMark(S,g.it,true);estGrid(S);opt.onMove(g.it,ok)}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();S.zoom=clampN(S.zoom*(e.deltaY<0?1.1:.91),.8,3);estCam(S)},{passive:false});
  this.resize();return this},
 resize(){const S=EST.S;if(!S)return;const w=S.host.clientWidth||400,h=S.host.clientHeight||320;if(w===S.w&&h===S.h)return;S.w=w;S.h=h;S.R.setSize(w,h,false);if(S.st)estCam(S)},
 /* keep: the same home after undo or a rebuild, so people stay where they are */
 load(st,keep){const S=EST.S;S.st=st;for(const k of['wl','fc','wc'])st[k]=st[k]||{};S.world.clear();S.items.clear();S.sel=null;estMark(S,null);this.shell();for(const it of st.items)estBuildItem(S,it);
  if(keep){for(const p of S.mob)S.world.add(p.C);estGrid(S);estCam(S);return}
  S.mob=[];const mk=(d,o)=>{L.useMats(null);const v=d.mi!=null&&L.RIG.ready?L.makeRigged(d.mi,{}):L.makePerson(d.look,S.opt.pal(),o.kid?{kid:true}:{});v.root.traverse(m=>{if(m.isMesh&&!(m.material&&m.material.depthWrite===false))m.castShadow=true});const C=new T.Group(),Rt=new T.Group();C.add(Rt);Rt.add(v.root);C.scale.setScalar(o.sc||1);S.world.add(C);S.mob.push(Object.assign({v,C,Rt,pos:[0,0],path:[],face:0,pose:'idle',wait:1,speed:1.1},o))};
  if(st.me)mk(st.me,{me:1});if(st.partner)mk(st.partner,{pos:[-.8,.6],wait:2,speed:1,adult:1});
  (st.kids||[]).forEach((k,i)=>{if(k.stage>0)mk(k,{kid:1,sc:[0,.64,.88,1.1][k.stage]||1.1,pos:[.4+i*.5,1.2],wait:1+i,speed:[0,.6,1,1.1][k.stage]||1})});
  if(st.pet){L.useMats(EMAT);let a;try{a=makePet(st.pet)}finally{L.useMats(null)}S.world.add(a.root);S.mob.push({a,C:a.root,pos:[.6,.6],path:[],face:0,pose:'idle',wait:2,speed:.95})}
  estGrid(S);estCam(S)},
 shell(){const S=EST.S,st=S.st,{w,d}=st;S.shell.traverse(o=>{if(o.userData.own||o.userData.line){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}});S.shell.clear();S.walls=[];S.scene.background=new T.Color(st.night?'#2a2145':'#f7d9c9');S.hemi.intensity=st.night?.6:.85;S.sun.intensity=st.night?.35:.95;S.sun.color.set(st.night?'#9fb0ff':st.dusk?'#ffc08a':'#fff1d6');S.warm.intensity=st.night?1.1:.35;
  S.faceM=[];const Q=new Map(),HI={up:2.7,cut:.8,down:.14}[S.wv],HO=S.wv==='down'?.14:2.7;
  const quad=(kind,skin,g,p,n,uv,key)=>{const id=kind+skin+'|'+g;let q=Q.get(id);if(!q)Q.set(id,q={kind,skin,g,pos:[],uv:[],nor:[],ix:[],keys:[]});const a=p[0],b=p[1],c=p[2],e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const f=(e1[1]*e2[2]-e1[2]*e2[1])*n[0]+(e1[2]*e2[0]-e1[0]*e2[2])*n[1]+(e1[0]*e2[1]-e1[1]*e2[0])*n[2]>0;const o=q.pos.length/3;p.forEach((v,i)=>{q.pos.push(...v);q.uv.push(...uv[i]);q.nor.push(...n)});q.ix.push(...(f?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]));q.keys.push(key)};
  const wf=(v,c,a,b,y0,y1,side,key,g,off)=>{if(y1-y0<.01)return;const x=c+(side?off:-off),P=(u,y)=>v?[x,y,u]:[u,y,x],n=v?[side?1:-1,0,0]:[0,0,side?1:-1];quad('wall',st.wc[key]??st.wallI,g,[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,[[a/2,y0/2],[b/2,y0/2],[b/2,y1/2],[a/2,y1/2]],key)};
  const nc=PL.n(w),nr=PL.n(d);
  for(let i=0;i<nc;i++)for(let j=0;j<nr;j++){const a=PL.line(w,i),b=PL.line(w,i+1),c=PL.line(d,j),e=PL.line(d,j+1);quad('floor',st.fc[i+','+j]??st.floorI,-1,[[a,0,c],[b,0,c],[b,0,e],[a,0,e]],[0,1,0],[[a/2.4,-c/2.4],[b/2.4,-c/2.4],[b/2.4,-e/2.4],[a/2.4,-e/2.4]],i+','+j)}
  deepMats(()=>{const M=(W,H,D,c,x,y,z,o,r,g=S.shell)=>{const m=L.mesh(r?L.rbox(W,H,D,r):L.geo('ew'+[W,H,D].map(v=>v.toFixed(3)),()=>new T.BoxGeometry(W,H,D)),L.mat(c,o),1);m.position.set(x,y,z);g.add(m);return m};
  M(w+.3,.3,d+.3,'#6b4428',0,-.16,0,null,.06);
  for(let r=0;r<4;r++){const g=new T.Group(),k=new T.Group(),len=(r%2?d:w)+.3;M(len,HO,.14,'#fff6ea',0,HO/2,0,null,0,k);if(HO>1){M(len,.16,.05,'#ffffff',0,.08,.09,null,.015,k);M(len,.1,.2,'#fff6ea',0,HO+.02,0,null,.02,k)}k.rotation.y=RY[r];const p=[[0,-d/2-.07],[-w/2-.07,0],[0,d/2+.07],[w/2+.07,0]][r];k.position.set(p[0],0,p[1]);g.add(k);S.shell.add(g);S.walls.push(g);
   const v=r%2,n=v?nr:nc,line=r===3?nc:r===2?nr:0;for(let q=0;q<n;q++){const key=(v?'v'+line+','+q:'h'+q+','+line),sg=PL.seg(st,key),side=r<2?1:0;wf(v,sg.c,sg.a,sg.b,0,HO,side,key+'|'+side,r,.004)}}
  for(const k in st.wl){const g=PL.seg(st,k),y=st.wl[k];if(!g.ok||g.out>=0)continue;const m=(g.a+g.b)/2,len=g.b-g.a;const B=(L0,H,D,c,u,yy,o,r)=>g.v?M(D,H,L0,c,g.c,yy,u,o,r):M(L0,H,D,c,u,yy,g.c,o,r);
   if(y===1||y===3){const H=y===3?Math.min(.95,HI):HI;B(len+.12,H,.12,'#fff6ea',m,H/2);if(y===3)B(len+.16,.06,.2,'#c08a5a',m,H+.03,null,.02);for(const q of[0,1])wf(g.v,g.c,g.a,g.b,0,H,q,k+'|'+q,-1,.0615)}
   else if(y===2){const H=Math.min(2.15,HI);for(const u of[g.a+.05,g.b-.05])B(.12,H,.17,'#c08a5a',u,H/2);if(HI>2.2){B(len,.1,.18,'#c08a5a',m,2.16);B(len+.12,HI-2.2,.12,'#fff6ea',m,(HI+2.2)/2);for(const q of[0,1])wf(g.v,g.c,g.a,g.b,2.2,HI,q,k+'|'+q,-1,.0615)}}
   else{const H=HI;B(len,.08,.12,'#4a4d5e',m,.04);B(len,.07,.12,'#4a4d5e',m,H-.035);for(const u of[g.a,g.b])B(.08,H,.12,'#4a4d5e',u,H/2);if(H>.3)B(len-.06,H-.1,.03,'#bfe9f5',m,H/2,{transparent:true,opacity:.35,roughness:.1})}}});
  for(const q of Q.values()){const t=estTex(S.opt.skin(q.kind,q.skin)),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.setIndex(q.ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.88}));m.userData={own:1,g:q.g,keys:q.keys};m.receiveShadow=true;(q.g>=0?S.walls[q.g]:S.shell).add(m);if(q.kind==='wall')S.faceM.push(m)}
  if(S.gridOn){const v=[];for(let i=0;i<=nc;i++)v.push(PL.line(w,i),.015,-d/2,PL.line(w,i),.015,d/2);for(let j=0;j<=nr;j++)v.push(-w/2,.015,PL.line(d,j),w/2,.015,PL.line(d,j));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#3d9bff',transparent:true,opacity:.55}));m.userData.line=1;S.shell.add(m)}
  estCam(S)},
 tool(t){const S=EST.S;S.tool=t;const g=!!t;drawDraft(S,[]);if(t)this.select(null);if(g!==!!S.gridOn){S.gridOn=g;this.shell()}S.R.domElement.style.cursor=t?'crosshair':''},
 wallView(v){const S=EST.S;S.wv=v;this.shell()},
 live(on){EST.S.live=!!on},
 /* send your character to a piece of furniture; cb(true) once they are there, cb(false) if they can't reach it */
 use(id,o,cb){const S=EST.S,it=S.st.items.find(x=>x.id===id),p=S.mob.find(x=>x.me);if(!it||!p)return cb(false);if(p.exit&&(p.sit||p.lie))p.pos=p.exit.slice();p.sit=p.lie=0;p.use=null;p.then=null;const[a,b]=fpOf(it),A=RY[it.r];let ex=null,path=null;
  for(let q=0;q<4&&!ex;q++){const an=A+[0,Math.PI/2,-Math.PI/2,Math.PI][q],sx=Math.round(Math.sin(an)),sz=Math.round(Math.cos(an));for(const f of[0,.4,-.4]){const e=[it.x+sx*(a/2+.32)+(sx?0:f*a),it.z+sz*(b/2+.32)+(sz?0:f*b)];if(Math.abs(e[0])>S.st.w/2-.1||Math.abs(e[1])>S.st.d/2-.1)continue;const[i,j]=S.grid.idx(e[0],e[1]);if(!S.grid.free(i,j))continue;const r=estPath(S,p.pos,e);if(r){ex=e;path=r;break}}}
  if(!ex)return cb(false);p.busy=1;p.wait=0;p.path=path;p.then=()=>{p.use=o;p.exit=ex;p.pose=o.pose;if(o.lie){p.lie=o.lie;p.pos=[it.x+Math.sin(A)*1.02,it.z+Math.cos(A)*1.02];p.face=A}else if(o.sit){p.sit=o.sit;p.pos=[it.x+Math.sin(A)*(it.sf||0),it.z+Math.cos(A)*(it.sf||0)];p.face=A}else p.face=Math.atan2(it.x-ex[0],it.z-ex[1]);cb(true)};if(!path.length){const f=p.then;p.then=null;f()}},
 release(){const S=EST.S,p=S&&S.mob.find(x=>x.me);if(!p||!p.busy)return;if(p.use&&p.exit)p.pos=p.exit.slice();p.sit=p.lie=0;p.use=null;p.busy=0;p.then=null;p.path=[];p.pose='idle';p.wait=.8},
 add(it){const S=EST.S;if(!estSpot(S,it)){return false}S.st.items.push(it);const o=estBuildItem(S,it);if(S.pop)S.pop.scale.setScalar(1);o.scale.setScalar(.01);S.pop=o;if(it.wall&&!S.vis[it.r%4]){S.taz=[.68,.68+Math.PI/2,.68+Math.PI,.68-Math.PI/2][it.r%4]}estCam(S);estGrid(S);this.select(it.id);return true},
 remove(id){const S=EST.S;const i=S.st.items.findIndex(x=>x.id===id);if(i<0)return;S.st.items.splice(i,1);const o=S.items.get(id);if(o)S.world.remove(o);S.items.delete(id);this.select(null);estGrid(S)},
 rotate(id){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return false;const from={x:it.x,z:it.z,r:it.r,u:it.u,l:it.l};if(it.wall)delete it.l;for(let k=1;k<4;k++){it.r=(from.r+k)%4;estClamp(S,it);if(estOK(S,it)){estPlace(S,S.items.get(id),it);if(it.wall)S.taz=[.68,.68+Math.PI/2,.68+Math.PI,.68-Math.PI/2][it.r];estMark(S,it,true);estCam(S);estGrid(S);return true}Object.assign(it,from);if(it.wall)delete it.l}Object.assign(it,from);return false},
 nudge(id,sx,sy){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return false;const from={x:it.x,z:it.z,u:it.u};if(it.wall)it.u+=[1,-1,-1,1][it.r%4]*sx*.125;else{const q=Math.round((S.az-.68)/(Math.PI/2)),a=q*Math.PI/2;it.x+=(sx*Math.cos(a)+sy*Math.sin(a))*.125;it.z+=(-sx*Math.sin(a)+sy*Math.cos(a))*.125}estClamp(S,it);const ok=estOK(S,it);if(!ok)Object.assign(it,from);estPlace(S,S.items.get(id),it);estMark(S,it,true);if(ok)estGrid(S);return ok},
 recolor(id){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return;S.world.remove(S.items.get(id));estBuildItem(S,it);estCam(S)},
 select(id){const S=EST.S;S.sel=id;estMark(S,id==null?null:S.st.items.find(x=>x.id===id),true)},
 turn(n){const S=EST.S;S.taz=(S.taz==null?S.az:S.taz)+n*Math.PI/2},
 zoom(f){const S=EST.S;S.zoom=clampN(S.zoom*f,.8,3);estCam(S)},
 frame(dt){const S=EST.S;if(!S||!S.st)return;this.resize();S.t+=dt;const t=S.t,rm=S.opt.reduced();
  if(S.taz!=null){const q=S.taz-S.az;if(Math.abs(q)<.01||rm){S.az=S.taz;S.taz=null}else S.az+=q*Math.min(1,dt*7);estCam(S)}
  if(S.pop){const s=S.pop.scale.x+(1-S.pop.scale.x)*Math.min(1,dt*10);S.pop.scale.setScalar(rm||s>.985?1:s);if(rm||s>.985)S.pop=null}
  for(const p of S.mob){if(p.use){}else if(p.wait>0){p.wait-=dt;if(p.wait<=0&&p.sit){p.sit=0;p.pos=p.exit;p.pose='idle';p.wait=.5}}
   else if(p.path.length){const g=p.path[0],dx=g[0]-p.pos[0],dz=g[1]-p.pos[1],q=Math.hypot(dx,dz),s=Math.min(q,p.speed*dt);if(q>1e-4){p.pos[0]+=dx/q*s;p.pos[1]+=dz/q*s;p.face=Math.atan2(dx,dz)}p.pose='walk';if(q<.05){p.path.shift();if(!p.path.length){p.pose='idle';p.wait=1.5+Math.random()*3;if(p.then){const f=p.then;p.then=null;f()}}}}
   else if(S.free.length){const seats=p.me||p.adult?S.st.items.filter(i=>i.seat&&!S.mob.some(o=>o!==p&&o.at===i.id)):[];p.at=null;if(seats.length&&Math.random()<.45){const it=pick(seats,Math.random()),a=RY[it.r],[,b]=[it.w,it.d],ex=[it.x+Math.sin(a)*(b/2+.35),it.z+Math.cos(a)*(b/2+.35)];const[i,j]=S.grid.idx(ex[0],ex[1]);if(S.grid.free(i,j)&&Math.abs(ex[0])<S.st.w/2-.1&&Math.abs(ex[1])<S.st.d/2-.1){const pa=estPath(S,p.pos,ex);if(pa&&pa.length){p.path=pa;p.at=it.id;p.then=()=>{p.exit=ex;p.pos=[it.x+Math.sin(a)*(it.sf||0),it.z+Math.cos(a)*(it.sf||0)];p.face=a;p.sit=it.seat;p.pose='sit_chat';p.wait=7+Math.random()*7}}}}
     if(!p.path.length&&!p.sit)p.path=estPath(S,p.pos,pick(S.free,Math.random()).slice())||[];if(!p.path.length)p.wait=1}
   p.C.rotation.y=L.angLerp(p.C.rotation.y,p.face,1-Math.pow(.0005,dt));
   if(p.a){p.C.position.set(p.pos[0],0,p.pos[1]);animPet(p.a,p.path.length?'walk':'sit',dt,t,p.path.length>0)}
   else{const sitting=p.pose.startsWith('sit'),k=p.C.scale.x||1;p.Rt.rotation.x=p.lie?-Math.PI/2:0;p.C.position.set(p.pos[0],p.lie?p.lie:p.v.rig||!sitting?0:p.sit-.5,p.pos[1]);if(p.v.rig)L.animateRig({v:p.v,sitY:(p.sit||.5)/k},p.pose,dt,t,p.path.length?p.speed/k:0);else L.animate(p.v,({lie:'idle',phone:'idle',jacks:'idle',cook:'idle',sit_game:'sit_menu'})[p.pose]||p.pose,dt,t,p.path.length?p.speed:0)}}
  if(!rm)for(const o of S.items.values()){const a=o.userData.a;if(a.fire)a.fire.children.forEach((m,i)=>m.scale.y=1+Math.sin(t*9+i*2)*.22);if(a.fish)a.fish.forEach((f,i)=>{const q=t*(.5+i*.12)+i*2;f.position.x=Math.sin(q)*.42;f.rotation.y=Math.cos(q)>0?0:Math.PI});if(a.sway)a.sway.rotation.z=Math.sin(t*.8)*.05;if(a.bub)a.bub.forEach((b,i)=>b.position.y=.68+Math.abs(Math.sin(t*2+i))*.07);if(a.turn)a.turn.rotation.y=t*.4;if(a.tv){a.tv.material.emissive.set(['#6fd3ff','#ff7fb0','#9be15d','#ffc53d'][Math.floor(t*.6)%4]);a.tv.material.emissiveIntensity=.6}if(a.curtains)a.curtains.forEach((c,i)=>c.rotation.z=Math.sin(t*.9+i)*.02);if(a.clock){const n=new Date();a.clock[1].rotation.z=-n.getMinutes()/60*TAU;a.clock[0].rotation.z=-(n.getHours()%12+n.getMinutes()/60)/12*TAU}}
  S.R.render(S.scene,S.cam)},
 plan:PL,
 snap(){const S=EST.S;if(!S||!S.st)return null;const v=S.foot.visible;S.foot.visible=false;S.R.render(S.scene,S.cam);const u=S.R.domElement.toDataURL('image/png');S.foot.visible=v;return u},
 mods:MODG,
 /* a picture of one piece. With a canvas in `to` it draws there (the slowly turning preview) */
 thumb(k,c,f,W0=208,H0=156,spin,to){const S=EST.S;const sc=S.tsc||(S.tsc=(()=>{const q=new T.Scene();q.add(new T.HemisphereLight('#ffffff','#a58f98',.8));const l=new T.DirectionalLight('#fff1d6',.72);l.position.set(4,6,3);q.add(l);S.tcam=new T.OrthographicCamera(-1,1,1,-1,.1,60);return q})());const key=W0+'x'+H0,rts=S.trts||(S.trts={});const rt=rts[key]||(rts[key]=(()=>{const q=S.R.capabilities.isWebGL2?new T.WebGLMultisampleRenderTarget(W0,H0):new T.WebGLRenderTarget(W0,H0);q.texture.encoding=T.sRGBEncoding;return q})());
  const g=furnMesh(k,c,S.st);if(spin!=null)g.rotation.y=spin;sc.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());const zz=spin!=null?Math.hypot(f[2],f[3])*.72:0;const r=Math.max(z.y*.62+(zz||Math.max(z.x,z.z))*.3,(zz?zz*2:z.x+z.z)*.36*H0/W0*1.05,.3),cam=S.tcam;cam.left=-r*W0/H0;cam.right=r*W0/H0;cam.top=r;cam.bottom=-r;const wall=f[7]&&f[7].wall;cam.position.set(m.x+(wall?3:6),m.y+(wall?2:6),m.z+9);cam.lookAt(m);cam.updateProjectionMatrix();
  const R=S.R,ca=new T.Color(),al=R.getClearAlpha();R.getClearColor(ca);R.setClearColor('#000000',0);R.setRenderTarget(rt);R.clear();R.render(sc,cam);const px=new Uint8Array(W0*H0*4);R.readRenderTargetPixels(rt,0,0,W0,H0,px);R.setRenderTarget(null);R.setClearColor(ca,al);sc.remove(g);freeOwn(g);
  const cv=to||document.createElement('canvas');cv.width=W0;cv.height=H0;const x=cv.getContext('2d'),d=x.createImageData(W0,H0);for(let y=0;y<H0;y++)d.data.set(px.subarray((H0-1-y)*W0*4,(H0-y)*W0*4),y*W0*4);x.putImageData(d,0,0);return to?null:cv.toDataURL()},
 dispose(){const S=EST.S;if(!S)return;S.R.dispose();S.R.forceContextLoss&&S.R.forceContextLoss();S.R.domElement.remove();EST.S=null}};
root.Estate3D=Estate3D;
})(typeof window!=='undefined'?window:globalThis);
