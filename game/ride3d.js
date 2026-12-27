/* Ride3D: somebody gets a ride. A friend steps out of their house, a car pulls up, and the next thing you see is it stopping at yours.
   The same scene takes you to a real friend who asked you over. It borrows the street (web/home3d.js) and gives everything back:
   while it plays, S.cine holds it, the street ignores your controls, and the camera is ours. */
(function(root){'use strict';
const PI=Math.PI,cl=(a,b,x)=>Math.max(a,Math.min(b,x)),e2=u=>{u=cl(0,1,u);return u*u*(3-2*u)},ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const CURB=17.05,DOOR=15.62,HOME=10.6;
/* the car, once per street */
const wheels=S=>{if(S.rideCar&&S.rideCar.sc===S.sc)return S.rideCar.g;const L=root.Diner3D.lib,CK=root.Transit3D._().K.carKit;L.setT();const g=CK.make('sedan','#2f8f86');g.traverse(m=>{if(m.isMesh)m.castShadow=true});g.visible=false;S.sc.add(g);S.rideCar={g,sc:S.sc};return g};
const mk=(S,o)=>{
 const L=root.Diner3D.lib,life=S.town.life,P=S.P,g=wheels(S),tall=()=>S.cam.aspect<1;
 const C={x:0,z:CURB,v:0,sq:0,on:0,to:0,t:0,mode:''},cars=[];S.sc.children.forEach(m=>{if(m.userData.car&&m!==g)cars.push(m)});
 const A=o.ids.map((id,i)=>{const p=S.folk.find(f=>f.id===id),a=life.A[id];return{id,i,p,a,x:0,y:0,z:0,ry:0,sp:0,path:[],st:'',u:0,h:a.h}});
 for(const q of A){life.lend(q.id,1);q.p.em=null;q.p.mod=null}
 const put=(q,x,z,ry)=>{q.x=x;q.z=z;q.ry=ry;q.sp=0;q.path=[]};
 /* the car rolls in and settles, or eases off and away */
 const come=(x,from=20)=>{C.x0=x;C.D=from;C.t=0;C.mode='in';C.x=x+from;C.z=17.75;C.v=0;C.first=1};
 const leave=()=>{C.t=0;C.mode='out'};
 const drive=dt=>{if(!C.mode){g.visible=false;return}g.visible=true;C.t+=dt;const x=C.x,z=C.z;if(C.mode==='in'){const u=cl(0,1,C.t/2.5);C.x=C.x0+C.D*Math.pow(1-u,2.1);C.z=mix(17.75,CURB,e2((u-.35)/.6))}else{const t=C.t;C.x=C.x-Math.min(8,3.1*t)*dt;/* wide enough to clear whatever is parked ahead */C.z=mix(CURB,20.4,e2(t/2.3))}
  const v=dt&&!C.first?Math.hypot(C.x-x,C.z-z)/dt:0,ac=dt?(v-C.v)/dt:0;if(!C.first)C.sq+=(cl(-1,1,-ac/9)*.03-C.sq)*(1-Math.exp(-dt*7));C.first=0;C.v=v;const yw=v>.35?cl(-.5,.5,Math.atan2(C.z-z,x-C.x)):0;C.yw=(C.yw||0)+(yw-(C.yw||0))*(1-Math.exp(-dt*9));
  g.position.set(C.x,.03,C.z);g.rotation.y=-PI/2+C.yw;if(g.roll)g.roll(v*dt);if(g.steer)g.steer(-C.yw*1.4);if(g.ride)g.ride(S.rm?0:C.sq,0,S.rm?0:.003*Math.sin(S.t*17)*Math.min(1,v/5))};
 const gy=(q)=>{const h=S.town.HD.find(h=>Math.abs(h.dx-q.x)<.95&&q.z<14.4);if(h)return q.z<h.z+1.4?.4:q.z<h.z+1.87?.21:.06;return q.z>=14.5&&q.z<15.95?.07:q.z<14.4&&Math.abs(q.x)<.9?.08:.04};
 const draw=(q,pose,sp,dt,y=0)=>{const r=q.p.v.root;r.visible=q.st!=='gone';if(r.parent!==S.sc)S.sc.add(r);r.position.set(q.x,q.y+y,q.z);r.rotation.set(0,q.ry,0);q.p.sitNow=false;if(!r.visible||!(dt>0))return;if(q.p.v.rig)L.animateRig(q.p,pose,dt,S.t+q.i*1.7,sp);else{q.p.v.mod=null;L.animate(q.p.v,pose,dt,S.t+q.i*1.7,sp)}};
 const wave=(k,t)=>({k:0,d:{RightArm:[-.4*k,0,(-2.1+.12*Math.sin(t*8))*k],RightForeArm:[-.25*k,0,(-.35+.4*Math.sin(t*8))*k],Head:[-.05*k,0,.08*k]}});
 const move=(q,dt)=>{q.y+=(gy(q)-q.y)*(1-Math.exp(-dt*12));q.p.mod=null;
  if(q.st==='gone'){draw(q,'idle',0,0);return}
  if(q.st==='in'||q.st==='out'){/* into the back seat, or out of it: down behind the roofline, never through the door */q.u+=dt/(q.st==='in'?.95:.8);const k=q.st==='in'?e2(q.u):1-e2(q.u);q.ry+=ang(q.ry,q.st==='in'?-.5:PI-.3)*(1-Math.exp(-dt*8));q.z=mix(DOOR,DOOR+.6,k*k);q.p.mod={k:0,add:{Spine01:[.45*k,0,0],Head:[.15*k,0,0],LeftUpLeg:[-1.1*k,0,0],RightUpLeg:[-1.1*k,0,0],LeftLeg:[1.5*k,0,0],RightLeg:[1.5*k,0,0]}};draw(q,'idle',0,dt,-.5*k);if(q.u>=1){if(q.st==='in'){q.st='gone';if(q.p)q.p.v.root.visible=false;if(C.onIn)C.onIn(q)}else{q.st='';q.p.mod=null}}return}
  if(q.path.length){const[tx,tz]=q.path[0],dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz),last=q.path.length===1;q.ry+=ang(q.ry,Math.atan2(dx,dz))*(1-Math.exp(-dt*9));const want=(q.pc||1.55)*(last?Math.min(1,d*1.8+.25):1)*Math.max(.25,Math.cos(ang(q.ry,Math.atan2(dx,dz))));q.sp+=(want-q.sp)*(1-Math.exp(-dt*7));const m=Math.min(d,q.sp*dt);q.x+=dx/(d||1)*m;q.z+=dz/(d||1)*m;if(d-m<(last?.08:.3)){q.path.shift();if(!q.path.length&&q.then){const f=q.then;q.then=null;f(q)}}draw(q,q.sp>.18?'walk':'idle',q.sp,dt);return}
  q.sp*=Math.exp(-dt*8);if(q.fc!=null)q.ry+=ang(q.ry,q.fc)*(1-Math.exp(-dt*6));if(q.w>0){q.w-=dt;const u=q.w/q.wT;q.p.mod=wave(e2(Math.min(1,u*5,(1-u)*5)),S.t)}draw(q,q.sp>.2?'walk':'idle',q.sp,dt)};
 const hi=(q,T=1.7)=>{q.w=q.wT=T};
 const board=q=>{q.st='in';q.u=0;if(o.snd)o.snd('door')};
 /* you, when it's you who is going */const me={wp:[],hide:0,dip:0};
 const mine=dt=>{if(me.wp.length&&!S.auto){S.auto=me.wp.shift();S.autoT=0}if(me.dip>0){me.dip=Math.min(1,me.dip+dt/.95);const k=e2(me.dip);S.v.root.position.y-=.5*k;S.v.root.position.z+=.6*k*k;if(me.dip>=1&&!me.hide){me.hide=1;if(C.onIn)C.onIn()}}if(me.hide)S.v.root.visible=false};
 /* ---- the shots ---- */
 const from=A.filter(q=>o.from&&o.from[q.id]!=='car'),lead=from[0],hs=lead&&S.town.HD.find(h=>h.k===100+lead.h),SH=[];
 const cam=(p,l,f)=>{const c=S.cam;c.position.set(...p);c.lookAt(...l);const fv=f*(tall()?1.34:1);if(Math.abs(c.fov-fv)>.01){c.fov=fv;c.updateProjectionMatrix()}C.look=l;C.eye=p};
 if(hs){const X=hs.dx,Z=hs.z,both=from.filter(q=>q.h===lead.h);
  SH.push({T:2.9,go(){A.forEach(q=>{q.st='gone'});both.forEach((q,i)=>{put(q,X,Z+.75-i*.7,0);q.st='';q.pc=1.6;q.y=.4;q.path=[[X,Z+3],[X+.1*i,13.9],[X+.3,14.9]]});hs.busy=1;if(o.snd)o.snd('door');if(o.say)o.say('out',lead.id)},tick(t){hs.door.rotation.y=-1.6*e2(t/.4)*(1-e2((t-1.5)/.6))},
   cam(t){const k=S.rm?0:e2(t/2.9);cam([X+1.15-.35*k,1.5+.1*k,Z+8.9-.5*k],[mix(X,lead.x,.6),1.25,mix(Z+1,lead.z,.7)],38)}});
  SH.push({T:20,go(){hs.busy=0;hs.door.rotation.y=0;const cx=X+1.7;come(cx,22);if(o.snd)o.snd('car');let n=both.length;both.forEach((q,i)=>{put(q,X+.9+i*.8,14.7,.2);q.y=.07;q.path=[[X+1.3+i*.7,15.25]];q.fc=.9});C.cx=cx;C.onIn=()=>{if(--n===0){leave();if(o.snd)o.snd('go');this.end=this.t+1.9}else next()};const next=()=>{const q=both.find(q=>q.st!=='gone');q.path=[[cx+.55,DOOR]];q.then=board};this.next=next;this.w=0},
   tick(t){if(!this.w&&t>1.5){this.w=1;hi(lead,1.5)}if(this.w===1&&t>2.75){this.w=2;this.next()}},
   cam(t){const x=C.cx,k=S.rm?0:e2(t/6),a=C.mode==='out'&&!S.rm?e2(C.t/1.9):0;cam(tall()?[x-2.3+.5*k,1.5,23.2]:[x-3.7+.9*k,1.32,22.1-.3*k],[x-.1-a*2.4,1.02,15.9],tall()?46:40)}})}
 if(o.me)SH.push({T:20,go(){A.forEach(q=>q.st='gone');const cx=HOME;P.x=.3;P.z=11.4;P.vx=P.vz=0;P.face=0;S.held=S.mv=null;me.wp=[[.4,14.7],[cx+.2,15.3],[cx+.55,DOOR]];S.auto=null;S.v.root.position.set(P.x,P.y,P.z);come(cx,24);C.t=-1.1;C.cx=cx;if(o.snd)o.snd('car');if(o.say)o.say('me');C.onIn=()=>{leave();if(o.snd)o.snd('go');this.end=this.t+1.7}},
   tick(t){if(!me.dip&&!me.wp.length&&!S.auto&&t>1&&C.mode==='in'&&C.t>2.5){me.dip=.01;if(o.snd)o.snd('door')}},
   cam(t){const x=C.cx,k=S.rm?0:e2(t/6),a=C.mode==='out'&&!S.rm?e2(C.t/1.8):0;cam(tall()?[x-.6,1.7,24.6]:[x+2.4-.9*k,1.5,23.1],[mix(x-3.2,x-.2,k)-a*2.4,1.05,14.9],tall()?54:46)}});
 else{
  SH.push({T:20,cut:1,go(){A.forEach(q=>{q.st='gone'});P.x=.75;P.z=10.3;P.vx=P.vz=0;P.face=0;S.held=S.mv=S.sit=null;come(HOME,20);C.cx=HOME;if(o.snd)o.snd('car');if(o.say)o.say('here');this.n=0},
   tick(t){if(t>2.45&&this.n<A.length&&(this.n===0||t>this.nx)){const q=A[this.n++];put(q,HOME+(this.n%2?.6:-.35),DOOR+.6,PI);q.y=.07;q.st='out';q.u=0;q.pc=1.5;q.path=[[HOME-1.2,15.3],[2.2,15.2]];q.fc=null;this.nx=t+.75;if(o.snd)o.snd('door')}if(this.n===A.length&&!this.end&&A[A.length-1].st!=='out')this.end=t+1.25},
   cam(t){const x=C.cx,k=S.rm?0:e2(t/6);cam(tall()?[x+1.5,1.75,24]:[x+4.1-.8*k,1.6,22.4],[x-1.5,1.12,14.4],tall()?52:42)}});
  SH.push({T:20,go(){leave();if(o.snd)o.snd('go');A.forEach((q,i)=>{const[x,z,ry]=o.spots[i];put(q,1.7+i*.85,15.25,-PI/2);q.st='';q.y=.07;q.pc=1.55;q.path=[[.25+(i%2?-.35:.3),14.5],[i%2?-.5:.5,13.1],[x,z]];q.fc=ry;q.then=q=>{if(i===0)hi(q,1.6)}});if(o.say)o.say('hi',A[0].id);this.wv=0},
   tick(t){if(!this.wv&&t>.5){this.wv=1;S.mv={k:'wave',t:0,T:1.9,i:0}}if(!this.end&&A.every(q=>!q.path.length))this.end=t+1.1},
   cam(t){const k=S.rm?0:e2(t/5);cam(tall()?[-1.5,1.85,6]:[-2.5+.5*k,1.72,6.9+.3*k],[.55,1.12,13.1-.9*k],tall()?52:44)}})}
 let i=-1,s=null,fd=0,dead=0;const nextShot=()=>{i++;s=SH[i]||null;if(!s)return fin();s.t=0;s.end=0;s.go();if(s.cut&&i)fd=1};
 const fin=()=>{if(dead)return;dead=1;C.mode='';g.visible=false;if(hs){hs.busy=0;hs.door.rotation.y=0}cars.forEach(m=>m.visible=true);S.cine=null;S.dy=0;S.fade=0;S.auto=null;S.v.root.visible=true;
  A.forEach((q,j)=>{life.lend(q.id,0);q.p.mod=null;q.p.em=null;const[x,z,ry]=o.spots[j];life.visit(q.id,x,z,ry,o.stay||260)});
  if(!o.me){P.x=.75;P.z=10.3;P.face=0;P.vx=P.vz=0;S.yaw=PI+.25;S.pitch=.22;S.idleLook=0;S.camP=s||!C.eye?null:{p:C.eye.slice(),l:C.look.slice()};S.cd=null}if(o.done)o.done()};
 return{step(dt){if(dead)return;s||nextShot();if(dead)return;s.t+=dt;/* nothing gets between you and the shot */cars.forEach(m=>m.visible=false);drive(dt);if(s.tick)s.tick(s.t);A.forEach(q=>move(q,dt));mine(dt);
   if(s.end&&s.t>s.end||s.t>s.T){nextShot();if(dead)return;drive(0);A.forEach(q=>move(q,.0001));mine(0)}
   fd=Math.max(0,fd-dt/.4);S.fade=o.me&&s.end?cl(0,1,1-(s.end-s.t)/.35):fd*fd;s.cam(s.t);
   for(const m of S.town.trees.concat(S.TR)){const e=C.eye,l=C.look;let d=9;for(let k=0;k<=6;k++)d=Math.min(d,Math.hypot(m.position.x-mix(e[0],l[0],k/8),m.position.z-mix(e[2],l[2],k/8)));m.visible=d>1.5}
   S.mark.visible=false;const x=Math.round(C.look[0]);S.sun.target.position.x=x;S.sun.position.x=x-12},
  skip(){if(dead)return;if(o.me){s={t:0};fin();return}s={t:0};fin()}}};
root.Ride3D={
 /* o: ids, from {id:'car'} for anybody already across town, spots [[x,z,ry]…], me, snd(k), say(k,id), done() */
 play(S,o){if(!S||S.cine||S.room||S.drv||S.hop||S.trip)return false;S.dy=1;S.auto=null;S.talk=null;S.cine=mk(S,o);return true},
 step(S,dt){if(S.cine)S.cine.step(dt)},skip(S){if(S&&S.cine)S.cine.skip()}};
})(window);
