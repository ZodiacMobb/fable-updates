/* PoseLab: poses the player makes. The first half is rules only (works without THREE), the second is the 3D studio.
   A pose is angles, so it fits every body: {b:{bone:[x,y,z]}, h:[left hand, right hand], j:jump}. Angles turn a bone
   away from how it rests, the same way poseDeltas in diner3d.js does. */
(function(root){'use strict';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* how far each joint goes. Written for the left side; the right side is its mirror image */
const LIM={Hips:[[-1.55,1.55],[-1.2,1.2],[-1.55,1.55]],Spine02:[[-.35,.75],[-.5,.5],[-.4,.4]],Spine01:[[-.3,.5],[-.35,.35],[-.3,.3]],Head:[[-.6,.6],[-1.05,1.05],[-.5,.5]],
 Arm:[[-2.9,.95],[-1.3,1.3],[-.7,2.35]],ForeArm:[[-2.35,.02],[-.7,.7],[-.25,.25]],UpLeg:[[-2.05,.7],[-.7,.7],[-.25,1]],Leg:[[0,2.35],[0,0],[0,0]],Foot:[[-.6,.75],[-.35,.35],[-.25,.25]]};
const SIDES=['Left','Right'],BONES=['Hips','Spine02','Spine01','Head',...SIDES.flatMap(s=>['Arm','ForeArm','UpLeg','Leg','Foot'].map(n=>s+n))];
const lim=n=>{const m=n.match(/^(Left|Right)(.+)$/);if(!m)return LIM[n];const L=LIM[m[2]];return m[1]==='Left'?L:[L[0],[-L[1][1],-L[1][0]],[-L[2][1],-L[2][0]]]};
/* curl of the first two fingers, the last two, and the thumb */
const HANDS=[['Relaxed',[.4,.62,.32]],['Open',[.03,.05,.02]],['Fist',[1.5,1.5,1.15]],['Peace',[.04,1.55,1.2]],['Thumb up',[1.5,1.55,0]],['Hang loose',[1.4,.25,0]]];
const REST={LeftArm:[.03,0,-.2],RightArm:[.03,0,.2],LeftForeArm:[-.22,0,-.12],RightForeArm:[-.22,0,.12]};
const num=v=>typeof v==='number'&&isFinite(v)?v:0;
function clean(p){const q={b:{},h:[0,0],j:0};p=p&&typeof p==='object'?p:{};const b=p.b&&typeof p.b==='object'?p.b:{};for(const n of BONES){const L=lim(n),a=Array.isArray(b[n])?b[n]:REST[n]||[0,0,0];q.b[n]=[0,1,2].map(i=>+cl(num(a[i]),L[i][0],L[i][1]).toFixed(3))}
 for(let i=0;i<2;i++){const h=Array.isArray(p.h)?p.h[i]:0;q.h[i]=Number.isInteger(h)&&HANDS[h]?h:0}q.j=+cl(num(p.j),0,.6).toFixed(2);return q}
const other=n=>n.startsWith('Left')?'Right'+n.slice(4):n.startsWith('Right')?'Left'+n.slice(5):n;
function mirror(p){const q={b:{},h:[p.h[1],p.h[0]],j:p.j};for(const n of BONES){const a=p.b[other(n)];q.b[n]=[a[0],-a[1],-a[2]]}return clean(q)}
/* a new pose between two others, joint by joint, so arms, legs and back mix freely */
function blend(a,b,f){const q={b:{},h:f<.5?a.h.slice():b.h.slice(),j:a.j+(b.j-a.j)*f};for(const n of BONES)q.b[n]=a.b[n].map((v,i)=>v+(b.b[n][i]-v)*f);return clean(q)}
function mix(arms,legs,back){const q={b:{},h:arms.h.slice(),j:legs.j};for(const n of BONES)q.b[n]=(/Arm/.test(n)?arms:/Leg|Foot/.test(n)?legs:back).b[n].slice();return clean(q)}
/* 0 to 100: how close one set of joint places is to another */
function score(a,b){let s=0,w=0;for(const k in b){if(!a[k])continue;const d=Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1],a[k][2]-b[k][2]),q=/hand|foot/.test(k)?2:1;s+=q*d;w+=q}return w?Math.round(100*Math.exp(-Math.max(0,s/w-.035)*3.9)):0}
/* starting points, as places for hands and feet. Metres on a 1.72 m body, seen from the pose's own side: x to their left, z forward.
   a: [hand, elbow points towards], l: foot place from where it stands, t: angles for the back, hips and head */
const PRE={
 easy:['Easy',{L:[.27,.86,.08],R:[-.27,.86,.08],l:[.03,0,.02],r:[-.03,0,-.02],t:{Hips:[0,.1,0],Head:[0,-.1,.05]}}],
 hips:['Hands on hips',{L:[.2,1.06,.04],Le:[.46,1.18,-.12],R:[-.2,1.06,.04],Re:[-.46,1.18,-.12],l:[.1,0,.03],r:[-.06,0,-.02],t:{Hips:[0,0,.05],Head:[-.08,.18,.06]}}],
 hero:['Hero landing',{L:[.62,1.18,-.28],R:[-.16,.42,.3],l:[.2,0,.3],r:[-.2,.05,-.42],t:{Hips:[.3,0,0],Spine02:[.35,-.2,0],Head:[-.45,.1,0]},h:[1,2],dn:.42}],
 flex:['Flex',{L:[.44,1.72,.12],Le:[.6,1.42,0],R:[-.44,1.72,.12],Re:[-.6,1.42,0],l:[.1,0,0],r:[-.1,0,0],t:{Head:[-.05,.35,0]},h:[2,2]}],
 star:['Star jump',{L:[.62,1.86,0],R:[-.62,1.86,0],l:[.42,.12,0],r:[-.42,.12,0],t:{Head:[-.15,0,0]},h:[1,1],j:.38}],
 peace:['Peace',{L:[.3,.88,.04],R:[-.26,1.62,.3],Re:[-.42,1.2,.12],l:[.05,0,.03],r:[-.04,0,0],t:{Hips:[0,.15,-.06],Head:[0,-.12,-.18]},h:[0,3]}],
 point:['To the sky',{L:[.2,1.05,.05],Le:[.45,1.15,-.12],R:[-.5,2.02,.12],l:[.16,0,.04],r:[-.08,0,0],t:{Spine02:[-.1,0,.12],Head:[-.25,-.35,0]},h:[0,3]}],
 disco:['Disco',{L:[.46,.86,.1],R:[-.5,1.98,.1],l:[.22,0,0],r:[-.05,.02,.02],t:{Hips:[0,0,-.14],Spine02:[0,.1,.14],Head:[-.1,-.35,0]},h:[2,3]}],
 lean:['Cool lean',{L:[.24,.95,.14],R:[-.1,1.44,.3],l:[.04,0,.2],r:[-.1,0,-.05],t:{Hips:[-.12,.35,0],Spine02:[.05,-.15,0],Head:[.12,-.25,.1]},h:[0,4]}],
 think:['Thinking',{L:[-.08,1.14,.24],R:[-.02,1.5,.21],Re:[-.17,1.16,.26],l:[.06,0,.04],r:[-.03,0,0],t:{Head:[.08,.15,.12]},h:[0,2]}],
 model:['Runway',{L:[.22,1.06,.02],Le:[.48,1.16,-.14],R:[-.3,.86,-.08],l:[-.03,0,.24],r:[-.02,0,-.12],t:{Hips:[0,.25,.1],Spine02:[-.08,-.15,-.06],Head:[-.05,-.15,0]}}],
 yoga:['Tree',{L:[.05,1.98,.04],Le:[.34,1.72,0],R:[-.05,1.98,.04],Re:[-.34,1.72,0],l:[-.1,.44,.03],lk:[.42,.62,.12],r:[.04,0,0],t:{},h:[1,1]}],
 warrior:['Warrior',{L:[.78,1.32,0],R:[-.78,1.32,0],l:[.46,0,0],r:[-.42,0,0],t:{Head:[0,.95,0]},h:[1,1],dn:.16}],
 kick:['High kick',{L:[.34,1.34,.32],R:[-.42,1.12,-.1],l:[.12,.86,.72],r:[-.02,0,0],t:{Hips:[-.25,0,0],Spine02:[.25,0,0]},h:[2,2]}],
 arab:['Ballet',{L:[.66,1.5,.18],R:[-.36,1.78,.26],l:[.12,.62,-.62],r:[0,0,0],t:{Hips:[.32,0,0],Spine02:[-.3,0,0],Head:[-.2,0,0]},h:[1,1]}],
 squat:['Squat',{L:[.24,.56,.36],R:[-.24,.56,.36],l:[.16,0,.02],r:[-.16,0,.02],t:{Hips:[.32,0,0],Spine02:[.2,0,0],Head:[-.35,0,0]},h:[0,3],dn:.48}],
 shy:['Bashful',{L:[.05,.86,.2],R:[-.05,.86,.2],l:[-.02,0,.05],r:[.02,0,0],t:{Hips:[0,.15,.05],Spine02:[.06,0,0],Head:[.25,-.2,.22]}}],
 loose:['Hang loose',{L:[.6,1.5,.14],R:[-.3,1.0,.2],l:[.2,0,.04],r:[-.12,0,0],t:{Hips:[0,.15,.08],Spine02:[-.06,0,-.1],Head:[-.1,.2,-.12]},h:[5,5],dn:.06}]};
/* share code: every angle in hundredths, bones in order */
const CODE='FABLE-POSE1.',b64=s=>root.btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),name=s=>String(s||'').replace(/[<>"&]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
const encode=(p,n)=>{p=clean(p);return CODE+b64(unescape(encodeURIComponent(JSON.stringify([name(n),BONES.flatMap(b=>p.b[b].map(v=>Math.round(v*100))),p.h,Math.round(p.j*100)]))))};
function decode(s){const m=String(s||'').slice(0,4000).replace(/\s+/g,'').match(/FABLE-POSE1\.([\w-]{20,1500})/);if(!m)return null;try{const a=JSON.parse(decodeURIComponent(escape(root.atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))));if(!Array.isArray(a)||!Array.isArray(a[1])||a[1].length!==BONES.length*3)return null;const b={};BONES.forEach((n,i)=>b[n]=a[1].slice(i*3,i*3+3).map(v=>num(v)/100));return{n:name(a[0])||'Shared pose',p:clean({b,h:a[2],j:num(a[3])/100})}}catch(e){return null}}
const api={encode,decode,name,LIM,BONES,HANDS,PRE,clean,mirror,blend,mix,score,lim};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.PoseLab=api;
if(!root.document)return;

/* ================= in 3D ================= */
let T,L;const lib=()=>{L=Diner3D.lib;L.setT();T=L.T;return L};let q1,q2,e1,v1,v2;
const init=()=>{if(q1)return;q1=new T.Quaternion();q2=new T.Quaternion();e1=new T.Euler();v1=new T.Vector3();v2=new T.Vector3()};
/* the shoulder blade lifts with a raised arm */
const shoulder=(n,a)=>{const m=n==='Left'?1:-1,up=Math.max(0,a[2]*m-.75)*.24+Math.max(0,-a[0]-1.35)*.16;return[0,0,m*Math.min(.4,up)]};
function want(g,n,d,out){out.copy(g.rest[n]);if(d&&(d[0]||d[1]||d[2])){e1.set(d[0],d[1],d[2],'XYZ');q1.setFromEuler(e1);const W=g.restW[n];out.multiply(q2.copy(W).invert().multiply(q1).multiply(W))}return out}
/* what can touch the floor, and how thick it is there */
const SOLE={LeftFoot:0,RightFoot:0,LeftToeBase:0,RightToeBase:0,LeftHand:.05,RightHand:.05,LeftLeg:.06,RightLeg:.06,LeftForeArm:.05,RightForeArm:.05,Hips:.13,Spine:.13,Head:.06};
function floorOf(g,rt){if(!g.sole){g.sole={}}let m=1e9;const s=rt.scale.y||1,y0=rt.getWorldPosition(v1).y;for(const n in SOLE){const b=g.B[n];if(!b)continue;const c=g.sole[n]!=null?g.sole[n]:SOLE[n];m=Math.min(m,(b.getWorldPosition(v2).y-y0)/s-c)}return m}
/* resting heights of feet and toes, measured once while the body still stands the way it came */
function soles(g,rt){if(g.soled)return;const B=g.B,keep={};for(const n in B){keep[n]=B[n].quaternion.clone();B[n].quaternion.copy(g.rest[n])}const hp=B.Hips.position.clone();B.Hips.position.copy(g.hips0);rt.updateMatrixWorld(true);g.sole=Object.assign({},SOLE);const s=rt.scale.y||1,y0=rt.getWorldPosition(v1).y;for(const n of['LeftFoot','RightFoot','LeftToeBase','RightToeBase'])if(B[n])g.sole[n]=(B[n].getWorldPosition(v2).y-y0)/s;for(const n in B)B[n].quaternion.copy(keep[n]);B.Hips.position.copy(hp);g.soled=1}
/* put a body in a pose. k: 0..1 how much of the way to go this frame */
function pose(p,P,k,t,live){lib();init();const g=p.v.rig,B=g.B,rt=p.v.root,tq=g.ptq||(g.ptq=new T.Quaternion());soles(g,rt);const br=live?Math.sin(t*1.7+p.v.phase):0;
 for(const n in B){let d=P.b[n];if(n==='LeftShoulder')d=shoulder('Left',P.b.LeftArm);else if(n==='RightShoulder')d=shoulder('Right',P.b.RightArm);else if(n==='neck')d=P.b.Head.map(v=>v*.45);else if(n==='Head')d=d.map(v=>v*.62);else if(n==='Spine01'&&br)d=[d[0]+br*.012,d[1],d[2]];want(g,n,d,tq);if(k>=1)g.cur[n].copy(tq);else g.cur[n].slerp(tq,k);B[n].quaternion.copy(g.cur[n])}
 g.lp='~';g.pt=0;if(g.ho)g.ho[0]=g.ho[1]=g.ho[2]=0;B.Hips.position.copy(g.hips0);rt.updateMatrixWorld(true);const y=-floorOf(g,rt)+P.j;g.hy=k>=1?y:g.hy+(y-g.hy)*Math.max(k,.35);B.Hips.position.addScaledVector(g.upv,g.hy);rt.updateMatrixWorld(true);
 if(g.fg){const c=i=>({c:HANDS[P.h[i]][1]});L.liveHands(g,p,'~',live?t:0,k>=1?1:.016,{palm:{L:c(0),R:c(1)}})}}
/* where the joints are, in the body's own space, from the hips: used for matching poses */
const KEYS={hipsUp:'Spine',head:'Head',Lelbow:'LeftForeArm',Relbow:'RightForeArm',Lhand:'LeftHand',Rhand:'RightHand',Lknee:'LeftLeg',Rknee:'RightLeg',Lfoot:'LeftFoot',Rfoot:'RightFoot'};
function places(p){const g=p.v.rig,B=g.B,rt=p.v.root,o={},h=rt.worldToLocal(B.Hips.getWorldPosition(new T.Vector3())),s=g.hipH||1;for(const k in KEYS)if(B[KEYS[k]]){const v=rt.worldToLocal(B[KEYS[k]].getWorldPosition(new T.Vector3())).sub(h).divideScalar(s);o[k]=[v.x,v.y,v.z]}return o}

/* ---- bending a chain of joints so that its end reaches a place ----
   vars: [bone, axis] pairs to turn. goals: [bone, place in body space, weight]. A gentle search: small enough steps that a
   drag feels attached to the finger, with a cost for moving more than needed and for limbs that would sink into the body */
const SEG=[['Hips','Spine',.135],['Spine','neck',.13],['neck','Head',.09]];
function solve(p,P,vars,goals,opt={}){const g=p.v.rig,B=g.B,rt=p.v.root,x=vars.map(([n,a])=>P.b[n][a]),x0=x.slice(),R=vars.map(([n,a])=>lim(n)[a]),used=[...new Set(vars.map(v=>v[0]))];const inv=new T.Matrix4().copy(rt.matrixWorld).invert(),A=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3(),E=new T.Vector3(),at=(n,o)=>o.setFromMatrixPosition(B[n].matrixWorld).applyMatrix4(inv),off=g.k?1:1;
 const arms=used.filter(n=>/ForeArm$|Arm$/.test(n)).map(n=>n.startsWith('Left')?'Left':'Right').filter((s,i,a)=>a.indexOf(s)===i);let top=B.Hips;for(const n of used)if(n!=='Hips')top=null;
 const roots=top?[B.Hips]:used.map(n=>/(Left|Right)Arm$/.test(n)&&B[n].parent||B[n]);
 const put=()=>{vars.forEach(([n,a],i)=>P.b[n][a]=x[i]);for(const n of used){want(g,n,n==='Head'?P.b.Head.map(v=>v*.62):P.b[n],B[n].quaternion);if(n==='Head'&&B.neck)want(g,'neck',P.b.Head.map(v=>v*.45),B.neck.quaternion);if(n==='LeftArm'&&B.LeftShoulder)want(g,'LeftShoulder',shoulder('Left',P.b.LeftArm),B.LeftShoulder.quaternion);if(n==='RightArm'&&B.RightShoulder)want(g,'RightShoulder',shoulder('Right',P.b.RightArm),B.RightShoulder.quaternion)}for(const r of roots)r.updateWorldMatrix(false,true)};
 const cost=()=>{put();let c=0;for(const[n,to,w,nose]of goals){at(n,A);if(nose){D.set(0,nose[1],nose[2]);E.setFromMatrixScale(B[n].matrixWorld);B[n].getWorldQuaternion(q1);want(g,n,null,q2);D.applyQuaternion(q2.copy(g.restW[n]).invert()).applyQuaternion(q1);D.transformDirection(inv);const len=Math.hypot(nose[1],nose[2]);A.addScaledVector(D,len)}c+=w*A.distanceToSquared(to)}
  for(let i=0;i<x.length;i++)c+=(opt.stay||.0025)*(x[i]-x0[i])**2;
  for(const s of arms){at(s+'Hand',C);at(s+'ForeArm',D);for(const f of[0,.5,1,1.25]){A.copy(D).lerp(C,f);for(const[a,b,r]of SEG){if(!B[a]||!B[b])continue;at(a,E);const q=at(b,v2).sub(E),l=q.lengthSq(),u=cl(v1.copy(A).sub(E).dot(q)/l,0,1),dx=A.x-E.x-q.x*u,dy=A.y-E.y-q.y*u,dz=A.z-E.z-q.z*u,dd=Math.hypot(dx,dy,dz),rr=r*(f===0?.75:1);if(dd<rr)c+=2.2*(rr-dd)**2}}}
  return c};
 let c=cost();for(const st of opt.wide?[.7,.35,.18,.09,.045,.022,.011]:[.16,.08,.04,.02,.01])for(let n=0;n<(opt.wide?5:3);n++){let any=0;for(let i=0;i<x.length;i++)for(const m of[st,-st]){const o=x[i],v=cl(o+m,R[i][0],R[i][1]);if(v===o)continue;x[i]=v;const q=cost();if(q<c-1e-9){c=q;any=1;break}x[i]=o}if(!any)break}put();if(!opt.wide&&goals.some(([n,to,w,nose])=>!nose&&at(n,A).distanceTo(to)>.035))return solve(p,P,vars,goals,{...opt,wide:1});return c}
const V=(n,...a)=>a.map(i=>[n,i]),armV=s=>[...V(s+'Arm',0,1,2),...V(s+'ForeArm',0,1)],legV=s=>[...V(s+'UpLeg',0,1,2),...V(s+'Leg',0)];
/* keep a sole level with the floor */
const flat=(P,s)=>{const f=s+'Foot',R=lim(f);P.b[f][0]=cl(-(P.b[s+'UpLeg'][0]+P.b[s+'Leg'][0]+P.b.Hips[0])*.96,R[0][0],R[0][1]);P.b[f][2]=cl(-(P.b[s+'UpLeg'][2]+P.b.Hips[2])*.9,R[2][0],R[2][1])};
/* body space of this figure, scaled from the 1.72 m one the starting points are written for */
function preset(p,key){lib();init();const D=PRE[key][1],P=clean({b:D.t,h:D.h,j:D.j}),g=p.v.rig,B=g.B,rt=p.v.root;pose(p,clean({}),1,0);const at=n=>rt.worldToLocal(B[n].getWorldPosition(new T.Vector3())),hy=at('Hips').y,sh=at('LeftArm').y,k=hy/.95,ka=(sh-hy)/(1.42-.95),w=Math.abs(at('LeftArm').x)/.17;
 const y=v=>v<.95?v*k:hy+(v-.95)*ka,U=([a,b,c])=>new T.Vector3(a*(.5+w*.5),y(b),c),F={L:at('LeftFoot'),R:at('RightFoot')};pose(p,P,1,0);const h1=at('Hips'),dy=hy-h1.y+(D.dn||0)*k;/* sinking the hips is the same as lifting the feet towards them */
 for(const s of['L','R']){const S0=s==='L'?'Left':'Right',l=D[s==='L'?'l':'r'],G=[[S0+'Foot',F[s].clone().add(new T.Vector3(l[0],l[1]*k,l[2])).add(new T.Vector3(0,h1.y-hy+(D.dn||0)*k,0)),1]];const kn=D[s==='L'?'lk':'rk'];if(kn)G.push([S0+'Leg',U(kn).add(new T.Vector3(0,h1.y-hy,0)),.4]);solve(p,P,legV(S0),G,{wide:1,stay:.0006});flat(P,S0)}
 pose(p,clean({...P,j:0}),1,0);const h2=at('Hips').y,sink=h2-hy;for(const s of['L','R']){const S0=s==='L'?'Left':'Right',G=[[S0+'Hand',U(D[s]).add(new T.Vector3(0,D.dn?0:sink,0)),1]];if(D[s+'e'])G.push([S0+'ForeArm',U(D[s+'e']).add(new T.Vector3(0,sink,0)),.35]);solve(p,P,armV(S0),G,{wide:1,stay:.0004})}
 return clean(P)}
/* the dots you drag: [bone, what moves, name, a point in front of the bone] */
const DOTS={Lhand:['LeftHand','Left hand'],Rhand:['RightHand','Right hand'],Lelbow:['LeftForeArm','Left elbow'],Relbow:['RightForeArm','Right elbow'],Lfoot:['LeftFoot','Left foot'],Rfoot:['RightFoot','Right foot'],Lknee:['LeftLeg','Left knee'],Rknee:['RightLeg','Right knee'],head:['Head','Head',[0,.07,.13]],chest:['Spine','Chest',[0,.02,.14]],hips:['Hips','Hips']};
const S={on:false};
const ST={
 S,get DOTS(){return DOTS},pose,places,preset,at(P){pose(S.p,clean(P),1,0);const a=places(S.p);pose(S.p,S.P,1,S.t);return a},
 mount(host,o){lib();init();this.dispose();const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(root.devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;host.append(R.domElement);R.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60),hemi=new T.HemisphereLight('#ffffff','#9a8a9c',.95),key=new T.DirectionalLight('#fff3e0',.95),rim=new T.DirectionalLight('#cfe2ff',.35);key.position.set(2.2,4.2,3.6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-2,right:2,top:2.6,bottom:-1,near:.5,far:12});key.shadow.radius=5;key.shadow.bias=-.0006;rim.position.set(-3,3,-3);sc.add(hemi,key,rim);
  /* a curved paper backdrop, like a photo studio */const pts=[];for(let i=0;i<=24;i++){const f=i/24;pts.push(f<.4?[6-f/.4*7.4,0]:f<.7?[-1.4-Math.sin((f-.4)/.3*PI/2)*1.2,(1-Math.cos((f-.4)/.3*PI/2))*1.2]:[-2.6,1.2+(f-.7)/.3*6])}const G=new T.PlaneGeometry(26,1,1,24),pa=G.attributes.position;for(let i=0;i<pa.count;i++){const q=pts[24-(i/2|0)];pa.setY(i,q[1]);pa.setZ(i,q[0])}G.computeVertexNormals();const paper=new T.Mesh(G,new T.MeshStandardMaterial({color:'#f2c9d4',roughness:1,side:T.DoubleSide}));paper.receiveShadow=true;sc.add(paper);
  const v=L.makeRigged(o.mi,o.wear?{wear:o.wear}:{});for(const m of v.root.children)if(m.isMesh)m.visible=false;/* the soft blob: here the light casts a real shadow */sc.add(v.root);v.root.updateMatrixWorld(true);const p={v,pose:'~',sitY:.5};v.phase=0;
  Object.assign(S,{on:true,R,sc,cam,host,p,paper,hemi,key,rim,yaw:.25,pitch:.08,dist:1,P:clean(o.pose),show:clean(o.pose),t:0,drag:null,sel:null,H:v.rig.B.Head.getWorldPosition(new T.Vector3()).y+(v.rig.topY||.2),thumb:null,shake:0});S.ro=new ResizeObserver(()=>this.size());S.ro.observe(host);this.size();pose(p,S.P,1,0);return S},
 /* the same person in other clothes, still in the same pose */redress(mi,wear){if(!S.on)return;S.sc.remove(S.p.v.root);const v=L.makeRigged(mi,wear?{wear}:{npc:1});for(const m of v.root.children)if(m.isMesh)m.visible=false;S.sc.add(v.root);v.root.updateMatrixWorld(true);v.phase=0;S.p={v,pose:'~',sitY:.5};pose(S.p,S.P,1,S.t)},
 size(){if(!S.on)return;const w=S.host.clientWidth||300,h=S.host.clientHeight||300;S.R.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();S.w=w;S.h=h},
 dispose(){if(!S.on)return;S.on=false;S.ro.disconnect();S.sc.traverse(m=>{if(m.isMesh&&m===S.paper){m.geometry.dispose();m.material.dispose()}});S.R.dispose();S.R.forceContextLoss&&S.R.forceContextLoss();S.R.domElement.remove();S.sc=S.p=S.R=null},
 back(c,look){S.paper.material.color.set(c).convertSRGBToLinear();S.sc.background=new T.Color(c).convertSRGBToLinear();const K={soft:[.62,'#fff3e0',.6,.3],gold:[.42,'#ffbf73',.85,.55],night:[.3,'#a9b8ff',.62,.9],spot:[.2,'#fff6e4',1.05,.2]}[look||'soft'];S.hemi.intensity=K[0];S.key.color.set(K[1]);S.key.intensity=K[2];S.rim.intensity=K[3]},
 set(P,now){S.P=clean(P);if(now)S.show=clean(P);S.mv=now?0:1},
 view(){S.paper.rotation.y=S.yaw;const c=S.cam,h=S.H,d=Math.max(1.56,1.62/Math.max(.3,c.aspect))/.536*h*.8*S.dist*(S.w/S.h<.8&&c.aspect<.8?.86:1);c.position.set(Math.sin(S.yaw)*Math.cos(S.pitch)*d,h*(S.tight?.52:.47)+Math.sin(S.pitch)*d,Math.cos(S.yaw)*Math.cos(S.pitch)*d);if(c.position.y<.06)c.position.y=.06;c.lookAt(0,h*(S.tight?.52:.47)+S.P.j*.4,0);c.updateMatrixWorld()},
 frame(dt){if(!S.on)return;S.t+=dt;if(S.drag)pose(S.p,S.P,1,S.t);else pose(S.p,S.P,1-Math.exp(-dt*11),S.t,1);this.view();S.R.render(S.sc,S.cam)},
 dot(k,o){const D=DOTS[k],b=S.p.v.rig.B[D[0]];o.setFromMatrixPosition(b.matrixWorld);if(D[2]){const g=S.p.v.rig;b.getWorldQuaternion(q1);v1.set(...D[2]).applyQuaternion(q2.copy(g.restW[D[0]]).invert()).applyQuaternion(q1);o.add(v1)}return o},
 dots(){const o=new T.Vector3(),r={};for(const k in DOTS){this.dot(k,o).project(S.cam);r[k]=[(o.x+1)/2*S.w,(1-o.y)/2*S.h,o.z]}return r},
 pick(x,y,touch){const d=this.dots();let b=null,m=touch?46:30;for(const k in d){const q=Math.hypot(d[k][0]-x,d[k][1]-y)+(k==='hips'||k==='chest'?6:0);if(q<m){m=q;b=k}}return b},
 grab(k){const o=this.dot(k,new T.Vector3());S.sel=k;const g=S.p.v.rig,rt=S.p.v.root;S.drag={k,pl:new T.Plane().setFromNormalAndCoplanarPoint(S.cam.getWorldDirection(new T.Vector3()),o),o,hit:o.clone(),off:null,f:['LeftFoot','RightFoot'].map(n=>g.B[n].getWorldPosition(new T.Vector3())),ray:new T.Raycaster()}},
 drop(){S.drag=null;S.P=clean(S.P)},
 /* the dot follows the pointer, and the body follows the dot */
 move(x,y){const d=S.drag;if(!d)return;d.ray.setFromCamera({x:x/S.w*2-1,y:1-y/S.h*2},S.cam);const h=d.ray.ray.intersectPlane(d.pl,new T.Vector3());if(!h)return;if(!d.off)d.off=d.o.clone().sub(h);h.add(d.off);const p=S.p,P=S.P,g=p.v.rig,rt=p.v.root,k=d.k,s=k[0]==='L'?'Left':'Right';pose(p,P,1,S.t);rt.worldToLocal(h);const D=DOTS[k];
  if(/hand/.test(k))solve(p,P,armV(s),[[D[0],h,1]]);else if(/elbow/.test(k))solve(p,P,V(s+'Arm',0,1,2),[[D[0],h,1]]);
  else if(/foot/.test(k)){solve(p,P,legV(s),[[D[0],h,1]]);if(h.y<.35)flat(P,s)}else if(/knee/.test(k)){solve(p,P,V(s+'UpLeg',0,1,2),[[D[0],h,1]]);flat(P,s)}
  else if(k==='head')solve(p,P,V('Head',0,1,2),[[D[0],h,1,D[2]]],{stay:.0008});else if(k==='chest')solve(p,P,[...V('Spine02',0,1,2),...V('Spine01',0,1,2)],[[D[0],h,1,D[2]]],{stay:.0012});
  else{/* hips: the feet stay where they are and the knees do the work */const now=rt.worldToLocal(g.B.Hips.getWorldPosition(new T.Vector3())),dx=now.sub(h);for(const[i,q]of[[0,'Left'],[1,'Right']]){const f=rt.worldToLocal(d.f[i].clone()).add(dx);solve(p,P,legV(q),[[q+'Foot',f,1]]);flat(P,q)}}
  pose(p,P,1,S.t)},
 hold(){S.drag=null},
 /* a small picture of a pose, from the front */
 shot(P,w,h,o={}){const keep=[S.yaw,S.pitch,S.dist,S.P],c=document.createElement('canvas');c.width=w;c.height=h;S.yaw=o.yaw??.3;S.pitch=.06;S.tight=1;S.dist=o.dist||1.02;S.P=clean(P);pose(S.p,S.P,1,0);const pr=S.R.getPixelRatio();S.R.setPixelRatio(1);S.R.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();this.view();S.R.render(S.sc,S.cam);c.getContext('2d').drawImage(S.R.domElement,0,0,w,h);const at=places(S.p);[S.yaw,S.pitch,S.dist,S.P]=keep;S.tight=0;S.R.setPixelRatio(pr);this.size();pose(S.p,S.P,1,S.t);return{img:c.toDataURL('image/webp',.86),at}},
 photo(px=1280){const pr=S.R.getPixelRatio(),w=px,h=px;S.R.setPixelRatio(1);S.R.setSize(w,h,false);S.cam.aspect=1;S.cam.updateProjectionMatrix();const d=S.dist;if(S.w/S.h<1)S.dist=d*1;this.view();S.R.render(S.sc,S.cam);const u=S.R.domElement.toDataURL('image/jpeg',.92);S.dist=d;S.R.setPixelRatio(pr);this.size();return u}};
api.Studio=ST})(typeof window!=='undefined'?window:globalThis);
