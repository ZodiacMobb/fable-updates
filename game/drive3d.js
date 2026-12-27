/* Drive3D: you at the wheel of your own car, on the same streets you walk (web/home3d.js, web/district3d.js).
   start(S)            get in the car parked on this street
   step(S,dt)          called by Town3D.frame: steering, speed, bumping, stopping for people, the driver's seat
   park(S)             pull over to the curb and get out; false when there's no room
   Right turns the way you see it turn. Forward is (sin h, cos h), like everybody else here. */
(function(root){'use strict';
const PI=Math.PI,cl=(a,b,x)=>Math.max(a,Math.min(b,x)),ang=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d},eas=(k,dt)=>1-Math.exp(-dt*k);
/* top speed, pull, half length by kind */
const KD={hatch:[13,5.5,1.95],taxi:[13.5,5.8,2.1],wagon:[13,5.2,2.2],van:[12,4.6,2.3],sedan:[14.5,6.4,2.1],suv:[14,6,2.2],convertible:[16,7.4,2.1],sport:[18,9,2.1]};
/* seat height, driver's size, how far back: a low roof needs a low seat */const SEAT={hatch:[.02,.88,-.12],sedan:[.02,.88,-.12],taxi:[.02,.88,-.12],wagon:[.04,.9,-.12],van:[.32,1,.15],suv:[.2,.95,-.1],convertible:[.16,1,-.12],sport:[-.1,.82,-.2]};
const HW=.93,lanes=S=>S.room?{lo:-4.12,hi:4.12,mid:0,end:58,y:.03}:{lo:16.02,hi:22.82,mid:19.42,end:58,y:.04};
const here=S=>!S.room?S.sc:S.room.tr==='street'?S.room.sc:null;
const Drive3D={KD,lanes,
 /* the lane you'd drive in going that way */lane:(S,d)=>S.room?d*2.05:d>0?20.95:17.7,
 start(S,kind,o={}){const sc=here(S),m=sc&&sc.userData.myCar;if(!m||S.drv)return false;const k=KD[kind]||KD.sedan;if(m.arr){const i=m.arr.indexOf(m.b);if(i>=0)m.arr.splice(i,1)}sc.userData.myCar=null;if(S.room)for(const c of S.room.traffic||[])c.zt=c.d*2.05;
  const D=S.drv={g:m.g,sc,kind,top:k[0],acc:k[1],L:k[2],x:m.g.position.x,z:m.g.position.z,h:m.g.rotation.y,v:0,s:0,sq:0,ln:0,yv:0,bump:0,went:0,sc0:S.v.root.scale.x,pad:null,out:0};Object.assign(D,o);
  S.P.drv=D;S.P.vx=S.P.vz=S.P.sp=0;S.auto=null;S.distTo=null;S.yawTo=null;S.idleLook=9;S.keepP=[S.pitch,S.dist];S.pitch=.2;if(o.snap){S.yaw=D.h+PI;S.camP=null;S.cd=null}Drive3D.step(S,0);return true},
 /* leave the seat and leave the car where it is, solid again */
 stop(S,px,pz){const D=S.drv;if(!D)return;S.drv=null;S.P.drv=null;S.v.root.visible=true;S.v.root.scale.setScalar(D.sc0);D.g.steer&&D.g.steer(0);D.g.ride&&D.g.ride(0,0,0);D.g.rotation.y=D.h;const b={x0:D.x-2.2,x1:D.x+2.2,z0:D.z-.95,z1:D.z+.95},arr=S.room?S.room.base||S.room.box:S.box;arr.push(b);D.sc.userData.myCar={x:D.x,z:D.z,g:D.g,b,arr};
  if(S.room)for(const c of S.room.traffic||[])if(Math.sign(c.z)===Math.sign(D.z))c.zt=c.d*1.45;const P=S.P;P.x=px;P.z=pz;P.vx=P.vz=0;P.face=pz<D.z?PI:0;P.y=Town3D.ground&&!S.room?Town3D.ground(px,pz):.15;const near=(S.room?S.room.box:S.box).filter(q=>q!==b);for(let i=0;i<4;i++)Town3D.hit(P,near,.27);if(S.keepP){S.pitch=S.keepP[0];S.distTo=S.keepP[1]}S.yawTo=P.face+PI-.5},
 /* driving out of this street: the car goes with you, so take it off this one */
 lift(S){const D=S.drv;if(!D)return null;S.drv=null;S.P.drv=null;D.sc.remove(D.g);S.v.root.visible=true;S.v.root.scale.setScalar(D.sc0);return D},
 /* a free piece of curb a little way ahead */
 spot(S){const D=S.drv,R=lanes(S),f=Math.sin(D.h)>=0?1:-1,side=S.room?(D.z<0?-1:1):-1,z=S.room?side*3.35:17.05,bx=(S.room?S.room.base||[]:S.box);
  for(let u=5.5;u<20;u+=.75){const x=D.x+f*u;if(Math.abs(x)>R.end-3)break;const a={x0:x-2.7,x1:x+2.7,z0:z-1,z1:z+1};if(bx.some(b=>b.r?b.x+b.r>a.x0&&b.x-b.r<a.x1&&b.z+b.r>a.z0&&b.z-b.r<a.z1:b.x1>a.x0&&b.x0<a.x1&&b.z1>a.z0&&b.z0<a.z1))continue;const w=S.room?side*5.3:15.35;let y=0;for(const q of[1.2,-1.2,0,2,-2])if(!bx.some(b=>b.r?Math.hypot(b.x-x-q,b.z-w)<b.r+.3:x+q>b.x0-.3&&x+q<b.x1+.3&&w>b.z0-.3&&w<b.z1+.3)){y=q;return{x,z,f,px:x+y,pz:w}}}return null},
 park(S){const D=S.drv;if(!D||D.pk||D.gone)return false;const q=Drive3D.spot(S);if(!q)return false;D.pk={q,t:0,x:D.x,z:D.z,h:D.h,T:1.15+Math.abs(q.x-D.x)*.12,v:D.v};return true},
 step(S,dt){const D=S.drv,I=S.in,P=S.P,R=lanes(S),t=S.t,v0=D.v;
  /* what your hands are doing */const q=D.pad||{};let th=(I.f?1:0)-(I.b?1:0)-(I.jy||0),st=(I.r?1:0)-(I.l?1:0)+(I.jx||0),br=!!I.brake;if(q.st)st+=q.st;if(q.th)th+=q.th;st=cl(-1,1,st);th=cl(-1,1,th);if(Math.abs(th)<.12)th=0;if(S.talk||D.hold||S.emoT>0){th=0;st=0;br=D.v>0}
  if(D.gone){th=.6;st=0;br=false}
  const F=[Math.sin(D.h),Math.cos(D.h)];
  if(D.pk){/* pulling in: along the road and over to the curb on one smooth curve, nose following the path */const p=D.pk;/* somebody in the way: wait for them, and give up on this spot if they stay */{let w=0;const u=cl(0,1,(p.t+.35)/p.T),nx=p.x+(p.q.x-p.x)*u*(2-u),nz=p.z+(p.q.z-p.z)*u*u*(3-2*u);for(const o of S.room?S.room.ppl||[]:S.folk){const r=o.v&&o.v.root;if(!r||!r.visible)continue;const f=Math.abs(r.position.x-nx),l=Math.abs(r.position.z-nz);if(f<D.L+.45&&l<1.12)w=1}if(w){p.w=(p.w||0)+dt;D.v=0;if(p.w>3){D.pk=null;S.on('nopark')}}else p.t+=dt}const u=cl(0,1,p.t/p.T),e=u*u*(3-2*u),e1=x=>x*(2-x),ox=D.x,oz=D.z;D.x=p.x+(p.q.x-p.x)*e1(u);D.z=p.z+(p.q.z-p.z)*e;const dx=D.x-ox,dz=D.z-oz,to=p.q.f*PI/2,g=u<.96&&Math.hypot(dx,dz)>1e-4?Math.atan2(dx,dz):to;D.h+=ang(D.h,g)*eas(9,dt);D.v=dt?Math.hypot(dx,dz)/dt:0;D.s=cl(-.5,.5,ang(to,D.h)*1.6);if(u>=1){D.h=to;D.v=0;Drive3D.stop(S,p.q.px,p.q.pz);S.on('parked');return}}
  else{
   if(br)D.v-=Math.sign(D.v)*Math.min(Math.abs(D.v),16*dt);else if(th>0)D.v+=D.v<0?14*dt:D.acc*th*Math.max(0,1-D.v/(D.top*Math.max(.35,th)))*dt*1.25;else if(th<0)D.v=D.v>.15?Math.max(0,D.v+13*th*dt):Math.max(-3.8,D.v+4*th*dt);
   if(!th&&!br){const c=(1.1+.1*Math.abs(D.v))*dt;D.v-=Math.sign(D.v)*Math.min(Math.abs(D.v),c)}
   const sp=Math.abs(D.v),mx=.74-(.74-.13)*cl(0,1,sp/D.top)**.6;D.s+=(st*mx-D.s)*eas(st?6.5:9,dt);
   let yr=-D.v*Math.tan(D.s)/2.65;D.h+=yr*dt;
   /* let go of the wheel and it settles straight down the road */if(Math.abs(st)<.1&&sp>1.5){const ax=D.v*Math.sin(D.h)>=0===D.v>=0?PI/2:-PI/2,d=ang(D.h,ax);if(Math.abs(d)<.75)D.h+=d*eas(2.1*Math.min(1,sp/6),dt)}
   /* people first: the car brakes by itself for anyone in front of it */
   const see=(x,z)=>{const dx=x-D.x,dz=z-D.z,s=D.v<0?-1:1,f=(dx*F[0]+dz*F[1])*s,l=Math.abs(dx*F[1]-dz*F[0]);if(f>0&&f<18&&l<1.45){const g=Math.max(0,f-D.L-.75),m=Math.sqrt(2*11*g);if(Math.abs(D.v)>m){D.v=s*m;D.kind1=1}}};
   for(const p of S.room?S.room.ppl||[]:S.folk){const r=p.v&&p.v.root;if(r&&r.visible&&r.position.z>R.lo-1.2&&r.position.z<R.hi+1.2)see(r.position.x,r.position.z)}
   D.x+=F[0]*D.v*dt;D.z+=F[1]*D.v*dt;
   /* the curb */const c=Math.abs(Math.cos(D.h)),ex=c*D.L*.92+Math.abs(Math.sin(D.h))*HW,lo=R.lo+ex,hi=R.hi-ex;let sc=0;if(D.z<lo){D.z=lo;sc=-1}else if(D.z>hi){D.z=hi;sc=1}if(sc&&dt){const into=Math.cos(D.h)*Math.sign(D.v||1)*sc;if(into>.05&&sp>.4){D.v*=Math.exp(-dt*into*5);const ax=Math.sin(D.h)>=0?PI/2:-PI/2;D.h+=ang(D.h,ax)*eas(Math.min(4,sp*.7),dt)}}
   /* parked cars, traffic, anything solid on the road */const bx=S.room?S.room.box:S.box.concat(S.town.carBox()),nr=bx.filter(b=>b.r?Math.hypot(b.x-D.x,b.z-D.z)<4.5+b.r:b.x1>D.x-4.5&&b.x0<D.x+4.5&&b.z1>D.z-4.5&&b.z0<D.z+4.5);
   if(nr.length){let mxd=0,mx0=0,mz0=0,tw=0;for(const o of[D.L-HW+.05,0,-(D.L-HW+.05)]){const a={x:D.x+Math.sin(D.h)*o,z:D.z+Math.cos(D.h)*o},x=a.x,z=a.z;Town3D.hit(a,nr,HW);const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d>mxd){mxd=d;mx0=dx;mz0=dz;tw=o*(dx*Math.cos(D.h)-dz*Math.sin(D.h))}}
    if(mxd>.002){const m=Math.min(1,.5/mxd);D.x+=mx0*m;D.z=cl(lo,hi,D.z+mz0*m);const n=(mx0*Math.sin(D.h)+mz0*Math.cos(D.h))/mxd,hit=-n*D.v;D.h+=cl(-.03,.03,tw*.3);if(hit>0){if(hit>2.2&&t-D.bump>.8){D.bump=t;D.bumps=(D.bumps||0)+1;S.on('bump',hit)}D.v=hit>2.2?-D.v*.12*Math.abs(n)+D.v*(1-Math.abs(n)):D.v*(1-Math.abs(n)*eas(20,dt))}}}
   D.went+=Math.abs(D.v)*dt;
   if(Math.abs(D.x)>R.end&&!D.gone&&!S.hop&&Math.sign(D.v*Math.sin(D.h))===Math.sign(D.x)){D.gone=1;S.on('edge',Math.sign(D.x))}}
  /* the body: leans out of a turn, dips when it brakes, sits back when it pulls away */
  const g=D.g,ac=dt?(D.v-v0)/dt:0,sp=Math.abs(D.v),rm=S.rm?0:1;D.sq+=(cl(-1,1,-ac/11)*.034*rm-D.sq)*eas(7,dt);D.ln+=(cl(-1,1,-D.v*Math.tan(D.s)*Math.abs(D.v)/2.65/9)*.045*rm-D.ln)*eas(6,dt);g.position.set(D.x,R.y,D.z);g.rotation.y=D.h;g.steer&&g.steer(-D.s);g.roll&&dt&&g.roll(D.v*dt);const j=Math.min(1,sp/6)*rm;g.ride&&g.ride(D.sq+.003*Math.sin(t*13)*j,D.ln+.003*Math.sin(t*9.1)*j,.005*Math.sin(t*17)*j);
  /* you, in the seat */P.x=D.x;P.z=D.z;P.y=R.y;P.face=D.h;P.vx=P.vz=P.sp=0;
  /* the view swings in behind you unless you're looking around */const back=D.h+PI-(D.v<-.5?0:D.s*.25);if(S.idleLook>1.1&&!S.talk){S.yaw+=ang(S.yaw,back)*eas(S.rm?9:sp>1?3.4:1.4,dt);S.pitch+=((S.cam.aspect<1?.27:.2)-S.pitch)*eas(1.5,dt)}},
 /* where the driver sits, in the car's own space */
 seat(S){const D=S.drv,r=S.v.root,v=D.sv||(D.sv=new root.THREE.Vector3());D.g.updateMatrixWorld(true);const Q=SEAT[D.kind]||SEAT.sedan;r.scale.setScalar(D.sc0*Q[1]);v.set(.37,Q[0],Q[2]).applyMatrix4((D.g.body||D.g).matrixWorld);r.position.copy(v);r.rotation.y=D.h}};
root.Drive3D=Drive3D;
})(window);
