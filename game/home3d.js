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
function estWallPos(S,it){const{w,d}=S.st,o=.03;const u=it.u||0;return[[u,-d/2+o],[-w/2+o,u],[u,d/2-o],[w/2-o,u]][it.r%4]}
function estOK(S,it){const{w,d}=S.st;
 if(it.wall){const len=it.r%2?d:w;if(Math.abs(it.u)+it.w/2>len/2+.01)return false;return!S.st.items.some(o=>o!==it&&o.wall&&o.r%4===it.r%4&&Math.abs(o.u-it.u)<(o.w+it.w)/2-.02)}
 const[a,b]=fpOf(it);if(Math.abs(it.x)+a/2>w/2+.01||Math.abs(it.z)+b/2>d/2+.01)return false;if(it.flat)return true;
 return!S.st.items.some(o=>{if(o===it||o.wall||o.flat)return false;const[p,q]=fpOf(o);return Math.abs(o.x-it.x)<(a+p)/2-.02&&Math.abs(o.z-it.z)<(b+q)/2-.02})}
function estClamp(S,it){const{w,d}=S.st,sn=v=>Math.round(v*8)/8;if(it.wall){const m=(it.r%2?d:w)/2-it.w/2;it.u=clampN(sn(it.u||0),-m,m);return}
 const[a,b]=fpOf(it);it.x=clampN(sn(it.x),-(w-a)/2,(w-a)/2);it.z=clampN(sn(it.z),-(d-b)/2,(d-b)/2)}
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function estSpot(S,it){for(let r=0;r<4;r++){it.r=r;const len=it.wall?(r%2?S.st.d:S.st.w):0;
  if(it.wall){for(let k=0;k<len/2;k+=.25)for(const s of[1,-1]){it.u=k*s;if(estOK(S,it))return true}}
  else for(let k=0;k<Math.max(S.st.w,S.st.d);k+=.5)for(let i=-k;i<=k;i+=.5)for(let j=-k;j<=k;j+=.5){if(Math.max(Math.abs(i),Math.abs(j))<k)continue;it.x=i;it.z=j;if(estOK(S,it))return true}}
 it.r=0;return false}
function estPlace(S,o,it){o.rotation.y=RY[it.r%4];if(it.wall){const p=estWallPos(S,it);o.position.set(p[0],it.y||1.6,p[1])}else o.position.set(it.x,it.flat?S.st.items.indexOf(it)*.0008:0,it.z)}
function estBuildItem(S,it){const f=FM[it.k]||FM.plant;const g=deepMats(()=>f(it.c,S.st));const o=new T.Group();o.add(g);o.userData={id:it.id,a:g.userData};estPlace(S,o,it);S.items.set(it.id,o);S.world.add(o);return o}
function estGrid(S){const G=new L.Grid(S.st.w,S.st.d,.25);for(const it of S.st.items)if(!it.wall&&!it.flat){const[a,b]=fpOf(it);G.block(it.x,it.z,a/2-.05,b/2-.05)}S.grid=G;S.free=[];for(let i=0;i<G.nx;i++)for(let j=0;j<G.nz;j++)if(G.free(i,j))S.free.push(G.pos(i,j));
 for(const p of S.mob){p.path=[];p.sit=0;p.then=null;p.wait=.6;p.pose='idle';const[i,j]=G.idx(p.pos[0],p.pos[1]);if(!G.free(i,j)&&S.free.length){let b=null,bd=1e9;for(const f of S.free){const q=Math.hypot(f[0]-p.pos[0],f[1]-p.pos[1]);if(q<bd){bd=q;b=f}}p.pos=b.slice()}}}
function estCam(S){const{az,el,zoom}=S,D0=40;S.cam.position.set(Math.sin(az)*Math.cos(el)*D0,Math.sin(el)*D0+.7,Math.cos(az)*Math.cos(el)*D0);S.cam.lookAt(0,.7,0);
 const W0=S.w||400,H0=S.h||300;const{w,d}=S.st||{w:6,d:5};const a=(w*Math.abs(Math.cos(az))+d*Math.abs(Math.sin(az)))/2+.35,b=((w*Math.abs(Math.sin(az))+d*Math.abs(Math.cos(az)))*Math.sin(el)+2.7*Math.cos(el))/2+.35;
 let hw=Math.max(a,b*W0/H0)/zoom,hh=hw*H0/W0;S.cam.left=-hw;S.cam.right=hw;S.cam.top=hh+.35;S.cam.bottom=-hh+.35;S.cam.updateProjectionMatrix();
 const v=[Math.cos(az)>.02,Math.sin(az)>.02,Math.cos(az)<-.02,Math.sin(az)<-.02];S.vis=v;S.walls.forEach((m,i)=>m.visible=v[i]);if(S.st)for(const it of S.st.items)if(it.wall){const o=S.items.get(it.id);if(o)o.visible=v[it.r%4]}}
function estRay(S,e){const r=S.R.domElement.getBoundingClientRect();S.ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},S.cam);return S.ray}
function estHit(S,e){const hs=estRay(S,e).intersectObjects([...S.items.values()].filter(o=>o.visible),true);let flat=null;for(const h of hs){let o=h.object;while(o&&o.userData.id==null)o=o.parent;if(!o)continue;const it=S.st.items.find(i=>i.id===o.userData.id);if(!it)continue;if(it.flat){flat=flat||it;continue}return it}return flat}
function estFloor(S,e){const p=new T.Vector3();return estRay(S,e).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p)}
function estWallHit(S,e){const ray=estRay(S,e).ray,{w,d}=S.st;let best=null,bs=1e9;for(let r=0;r<4;r++){if(!S.vis[r])continue;const n=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][r];const p=ray.intersectPlane(new T.Plane(new T.Vector3(...n),r%2?w/2:d/2),new T.Vector3());if(!p)continue;const u=r%2?p.z:p.x,len=r%2?d:w,over=Math.max(0,Math.abs(u)-len/2)+Math.max(0,p.y-2.7)+Math.max(0,-p.y);if(over<bs){bs=over;best={r,u}}}return best}
function estMark(S,it,ok){const f=S.foot;if(!it){f.visible=false;return}f.visible=true;f.material.color.set(ok?'#35d07f':'#ff3b52');if(it.wall){const p=estWallPos(S,it);f.rotation.set(0,RY[it.r%4],0);f.position.set(p[0],it.y||1.6,p[1]);f.scale.set(it.w+.12,1.3,1)}else{const[a,b]=fpOf(it);f.rotation.set(-Math.PI/2,0,0);f.position.set(it.x,.03,it.z);f.scale.set(a+.14,b+.14,1)}}
const Estate3D={
 get S(){return EST.S},FM,
 mount(host,opt){if(EST.S)this.dispose();L=root.Diner3D.lib;L.setT();T=L.T;
  const R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});R.setPixelRatio(Math.min(root.devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.domElement.className='estc';host.prepend(R.domElement);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,120);
  const hemi=new T.HemisphereLight('#fff4e6','#8a6a5a',.85);scene.add(hemi);const sun=new T.DirectionalLight('#fff1d6',.95);sun.position.set(5,11,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.far=45;sun.shadow.bias=-.0008;sun.shadow.radius=4;scene.add(sun);const warm=new T.PointLight('#ffcf8a',.4,12,2);warm.position.set(0,2.2,0);scene.add(warm);
  const foot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#35d07f',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));foot.visible=false;foot.renderOrder=2;scene.add(foot);
  const S=EST.S={R,scene,cam,host,opt,hemi,sun,warm,foot,world:new T.Group(),shell:new T.Group(),walls:[],items:new Map(),mob:[],free:[],sel:null,az:.68,el:.6,zoom:1,taz:null,t:0,ray:new T.Raycaster(),st:null,vis:[1,1,0,0]};scene.add(S.world,S.shell);
  const cv=R.domElement,pt=new Map();let drag=null,moved=0,pinch=0;
  cv.addEventListener('pointerdown',e=>{if(!S.st)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;
   if(pt.size===2){const[a,b]=[...pt.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag&&drag.it){Object.assign(drag.it,drag.from);estPlace(S,S.items.get(drag.it.id),drag.it);estMark(S,drag.it,true)}drag=null;return}
   const it=estHit(S,e);if(it){const p=it.wall?null:estFloor(S,e);drag={it,from:{x:it.x,z:it.z,r:it.r,u:it.u},off:p?[it.x-p.x,it.z-p.z]:[0,0]};Estate3D.select(it.id);opt.onSelect(it.id)}else drag={orbit:1}});
  cv.addEventListener('pointermove',e=>{const l=pt.get(e.pointerId);if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];pt.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
   if(pt.size===2){const[a,b]=[...pt.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)S.zoom=clampN(S.zoom*q/pinch,.8,3);pinch=q;estCam(S);return}
   if(!drag||moved<5)return;if(drag.orbit){S.taz=null;S.az-=dx*.008;S.el=clampN(S.el+dy*.004,.35,1.2);estCam(S);return}
   const it=drag.it;if(it.wall){const h=estWallHit(S,e);if(h){it.r=h.r;it.u=h.u}}else{const p=estFloor(S,e);if(p){it.x=p.x+drag.off[0];it.z=p.z+drag.off[1]}}estClamp(S,it);drag.ok=estOK(S,it);const o=S.items.get(it.id);estPlace(S,o,it);if(!it.wall&&!it.flat)o.position.y=.12;estMark(S,it,drag.ok)});
  const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);const g=drag;drag=null;pinch=0;if(!g)return;if(g.orbit){if(moved<6&&e.type==='pointerup'){Estate3D.select(null);opt.onSelect(null)}return}
   if(moved>=5){const ok=estOK(S,g.it);if(!ok)Object.assign(g.it,g.from);estPlace(S,S.items.get(g.it.id),g.it);estMark(S,g.it,true);estGrid(S);opt.onMove(g.it,ok)}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();S.zoom=clampN(S.zoom*(e.deltaY<0?1.1:.91),.8,3);estCam(S)},{passive:false});
  this.resize();return this},
 resize(){const S=EST.S;if(!S)return;const w=S.host.clientWidth||400,h=S.host.clientHeight||320;if(w===S.w&&h===S.h)return;S.w=w;S.h=h;S.R.setSize(w,h,false);if(S.st)estCam(S)},
 load(st){const S=EST.S;S.st=st;S.world.clear();S.items.clear();S.mob=[];S.sel=null;estMark(S,null);this.shell();for(const it of st.items)estBuildItem(S,it);
  const mk=(v,o)=>{v.root.traverse(m=>{if(m.isMesh&&!(m.material&&m.material.depthWrite===false))m.castShadow=true});const C=new T.Group();C.add(v.root);S.world.add(C);S.mob.push(Object.assign({v,C,pos:[0,0],path:[],face:0,pose:'idle',wait:1,speed:1.1},o))};
  if(st.me){L.useMats(null);mk(st.me.mi!=null&&L.RIG.ready?L.makeRigged(st.me.mi,{}):L.makePerson(st.me.look,S.opt.pal(),{}),{me:1})}
  if(st.pet){L.useMats(EMAT);let a;try{a=makePet(st.pet)}finally{L.useMats(null)}S.world.add(a.root);S.mob.push({a,C:a.root,pos:[.6,.6],path:[],face:0,pose:'idle',wait:2,speed:.95})}
  estGrid(S);estCam(S)},
 shell(){const S=EST.S,st=S.st,{w,d}=st;S.shell.traverse(o=>{if(o.isMesh&&o.userData.own){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}});S.shell.clear();S.walls=[];S.scene.background=new T.Color(st.night?'#2a2145':'#f7d9c9');S.hemi.intensity=st.night?.6:.85;S.sun.intensity=st.night?.35:.95;S.sun.color.set(st.night?'#9fb0ff':st.dusk?'#ffc08a':'#fff1d6');S.warm.intensity=st.night?1.1:.35;
  const own=(g,p,rx,ry)=>{const t=estTex(p);t.repeat.set(rx,ry);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.88}));m.userData.own=1;m.receiveShadow=true;return m};
  deepMats(()=>{
  const f=own(new T.PlaneGeometry(w,d),st.floor,w/2.4,d/2.4);f.rotation.x=-Math.PI/2;S.shell.add(f);const e=L.mesh(L.rbox(w+.3,.3,d+.3,.06),L.mat('#6b4428'));e.position.y=-.16;S.shell.add(e);
  for(let r=0;r<4;r++){const len=(r%2?d:w)+.3,g=new T.Group();const m=own(new T.BoxGeometry(len,2.7,.14),st.wall,len/2,1.35);m.position.y=1.35;g.add(m);const tr=L.mesh(L.rbox(len,.16,.05,.015),L.mat('#ffffff'));tr.position.set(0,.08,.09);g.add(tr);const cr=L.mesh(L.rbox(len,.1,.2,.02),L.mat('#fff6ea'));cr.position.set(0,2.72,0);g.add(cr);
   g.rotation.y=RY[r];const p=[[0,-d/2-.07],[-w/2-.07,0],[0,d/2+.07],[w/2+.07,0]][r];g.position.set(p[0],0,p[1]);S.shell.add(g);S.walls.push(g)}});
  estCam(S)},
 add(it){const S=EST.S;if(!estSpot(S,it)){return false}S.st.items.push(it);const o=estBuildItem(S,it);o.scale.setScalar(.01);S.pop=o;if(it.wall&&!S.vis[it.r%4]){S.taz=[.68,.68+Math.PI/2,.68+Math.PI,.68-Math.PI/2][it.r%4]}estCam(S);estGrid(S);this.select(it.id);return true},
 remove(id){const S=EST.S;const i=S.st.items.findIndex(x=>x.id===id);if(i<0)return;S.st.items.splice(i,1);const o=S.items.get(id);if(o)S.world.remove(o);S.items.delete(id);this.select(null);estGrid(S)},
 rotate(id){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return false;const from={x:it.x,z:it.z,r:it.r,u:it.u};for(let k=1;k<4;k++){it.r=(from.r+k)%4;estClamp(S,it);if(estOK(S,it)){estPlace(S,S.items.get(id),it);if(it.wall)S.taz=[.68,.68+Math.PI/2,.68+Math.PI,.68-Math.PI/2][it.r];estMark(S,it,true);estCam(S);estGrid(S);return true}Object.assign(it,from)}return false},
 nudge(id,sx,sy){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return false;const from={x:it.x,z:it.z,u:it.u};if(it.wall)it.u+=[1,-1,-1,1][it.r%4]*sx*.125;else{const q=Math.round((S.az-.68)/(Math.PI/2)),a=q*Math.PI/2;it.x+=(sx*Math.cos(a)+sy*Math.sin(a))*.125;it.z+=(-sx*Math.sin(a)+sy*Math.cos(a))*.125}estClamp(S,it);const ok=estOK(S,it);if(!ok)Object.assign(it,from);estPlace(S,S.items.get(id),it);estMark(S,it,true);if(ok)estGrid(S);return ok},
 recolor(id){const S=EST.S,it=S.st.items.find(x=>x.id===id);if(!it)return;S.world.remove(S.items.get(id));estBuildItem(S,it);estCam(S)},
 select(id){const S=EST.S;S.sel=id;estMark(S,id==null?null:S.st.items.find(x=>x.id===id),true)},
 turn(n){const S=EST.S;S.taz=(S.taz==null?S.az:S.taz)+n*Math.PI/2},
 zoom(f){const S=EST.S;S.zoom=clampN(S.zoom*f,.8,3);estCam(S)},
 frame(dt){const S=EST.S;if(!S||!S.st)return;this.resize();S.t+=dt;const t=S.t,rm=S.opt.reduced();
  if(S.taz!=null){const q=S.taz-S.az;if(Math.abs(q)<.01||rm){S.az=S.taz;S.taz=null}else S.az+=q*Math.min(1,dt*7);estCam(S)}
  if(S.pop){const s=S.pop.scale.x+(1-S.pop.scale.x)*Math.min(1,dt*10);S.pop.scale.setScalar(rm||s>.985?1:s);if(rm||s>.985)S.pop=null}
  for(const p of S.mob){if(p.wait>0){p.wait-=dt;if(p.wait<=0&&p.sit){p.sit=0;p.pos=p.exit;p.pose='idle'}}
   else if(p.path.length){const g=p.path[0],dx=g[0]-p.pos[0],dz=g[1]-p.pos[1],q=Math.hypot(dx,dz),s=Math.min(q,p.speed*dt);if(q>1e-4){p.pos[0]+=dx/q*s;p.pos[1]+=dz/q*s;p.face=Math.atan2(dx,dz)}p.pose='walk';if(q<.05){p.path.shift();if(!p.path.length){p.pose='idle';p.wait=1.5+Math.random()*3;if(p.then){const f=p.then;p.then=null;f()}}}}
   else if(S.free.length){const seats=p.me?S.st.items.filter(i=>i.seat):[];if(seats.length&&Math.random()<.45){const it=pick(seats,Math.random()),a=RY[it.r],[,b]=[it.w,it.d],ex=[it.x+Math.sin(a)*(b/2+.35),it.z+Math.cos(a)*(b/2+.35)];const[i,j]=S.grid.idx(ex[0],ex[1]);if(S.grid.free(i,j)&&Math.abs(ex[0])<S.st.w/2-.1&&Math.abs(ex[1])<S.st.d/2-.1){p.path=S.grid.path(p.pos,ex);p.then=()=>{p.exit=ex;p.pos=[it.x+Math.sin(a)*(it.sf||0),it.z+Math.cos(a)*(it.sf||0)];p.face=a;p.sit=it.seat;p.pose='sit_chat';p.wait=7+Math.random()*7}}}
     if(!p.path.length&&!p.sit)p.path=S.grid.path(p.pos,pick(S.free,Math.random()).slice());if(!p.path.length)p.wait=1}
   p.C.rotation.y=L.angLerp(p.C.rotation.y,p.face,1-Math.pow(.0005,dt));
   if(p.a){p.C.position.set(p.pos[0],0,p.pos[1]);animPet(p.a,p.path.length?'walk':'sit',dt,t,p.path.length>0)}
   else{const sitting=p.pose.startsWith('sit');p.C.position.set(p.pos[0],p.v.rig||!sitting?0:p.sit-.5,p.pos[1]);if(p.v.rig)L.animateRig({v:p.v,sitY:p.sit||.5},p.pose,dt,t,p.path.length?p.speed:0);else L.animate(p.v,p.pose,dt,t,p.path.length?p.speed:0)}}
  if(!rm)for(const o of S.items.values()){const a=o.userData.a;if(a.fire)a.fire.children.forEach((m,i)=>m.scale.y=1+Math.sin(t*9+i*2)*.22);if(a.fish)a.fish.forEach((f,i)=>{const q=t*(.5+i*.12)+i*2;f.position.x=Math.sin(q)*.42;f.rotation.y=Math.cos(q)>0?0:Math.PI});if(a.sway)a.sway.rotation.z=Math.sin(t*.8)*.05;if(a.bub)a.bub.forEach((b,i)=>b.position.y=.68+Math.abs(Math.sin(t*2+i))*.07);if(a.turn)a.turn.rotation.y=t*.4;if(a.tv){a.tv.material.emissive.set(['#6fd3ff','#ff7fb0','#9be15d','#ffc53d'][Math.floor(t*.6)%4]);a.tv.material.emissiveIntensity=.6}if(a.curtains)a.curtains.forEach((c,i)=>c.rotation.z=Math.sin(t*.9+i)*.02);if(a.clock){const n=new Date();a.clock[1].rotation.z=-n.getMinutes()/60*TAU;a.clock[0].rotation.z=-(n.getHours()%12+n.getMinutes()/60)/12*TAU}}
  S.R.render(S.scene,S.cam)},
 snap(){const S=EST.S;if(!S||!S.st)return null;const v=S.foot.visible;S.foot.visible=false;S.R.render(S.scene,S.cam);const u=S.R.domElement.toDataURL('image/png');S.foot.visible=v;return u},
 thumb(k,c,f){const S=EST.S,W0=184,H0=136;const sc=S.tsc||(S.tsc=(()=>{const q=new T.Scene();q.add(new T.HemisphereLight('#ffffff','#b9a3a8',1.05));const l=new T.DirectionalLight('#fff1d6',.9);l.position.set(3,6,5);q.add(l);S.tcam=new T.OrthographicCamera(-1,1,1,-1,.1,60);S.trt=new T.WebGLRenderTarget(W0,H0);S.trt.texture.encoding=T.sRGBEncoding;return q})());
  const g=deepMats(()=>FM[k](c,S.st));sc.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());const r=Math.max(z.y*.62+Math.max(z.x,z.z)*.3,(z.x+z.z)*.36*H0/W0*1.05,.3),cam=S.tcam;cam.left=-r*W0/H0;cam.right=r*W0/H0;cam.top=r;cam.bottom=-r;const wall=f[7]&&f[7].wall;cam.position.set(m.x+(wall?3:6),m.y+(wall?2:6),m.z+9);cam.lookAt(m);cam.updateProjectionMatrix();
  const R=S.R,ca=new T.Color(),al=R.getClearAlpha();R.getClearColor(ca);R.setClearColor('#000000',0);R.setRenderTarget(S.trt);R.clear();R.render(sc,cam);const px=new Uint8Array(W0*H0*4);R.readRenderTargetPixels(S.trt,0,0,W0,H0,px);R.setRenderTarget(null);R.setClearColor(ca,al);sc.remove(g);
  const cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const x=cv.getContext('2d'),d=x.createImageData(W0,H0);for(let y=0;y<H0;y++)d.data.set(px.subarray((H0-1-y)*W0*4,(H0-y)*W0*4),y*W0*4);x.putImageData(d,0,0);return cv.toDataURL()},
 dispose(){const S=EST.S;if(!S)return;S.R.dispose();S.R.forceContextLoss&&S.R.forceContextLoss();S.R.domElement.remove();EST.S=null}};
root.Estate3D=Estate3D;
})(typeof window!=='undefined'?window:globalThis);
