/* Curb Club: the skateboarding rules, with no graphics in here, so robots can play it for testing (tools/skate-bots.js).
   Units are metres and seconds. y is up. Everything solid is a height field: the ground is the tallest shape under you.
   All parks, names, goals and music are original to this game. */
(function(root){
'use strict';
/* feel, in one place: 1 is how the game ships. The dev menu turns these while you play */const TUNE={turn:1,ease:1,push:1,top:1,jump:1,spin:1,bal:1,assist:1,glide:1,dist:1,high:1,fov:1,camq:1,look:1,shake:1,tilt:1,glow:1},BASE=Object.assign({},TUNE);
let G=17;const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const DIR=[[0,1],[1,0],[0,-1],[-1,0]];/* which way a ramp climbs: 0 +z, 1 +x, 2 -z, 3 -x */
/* ---- tricks: [name, points, seconds, board roll turns, board yaw turns, board pitch turns] ---- */
const FLIP={c:['Kickflip',100,.46,1,0,0],w:['Kickflip',100,.46,1,0,0],e:['Heelflip',100,.46,-1,0,0],s:['Pop Shove-it',100,.44,0,.5,0],n:['Impossible',160,.56,0,0,1],nw:['Hardflip',220,.54,1,-.5,0],ne:['Inward Heelflip',220,.54,-1,.5,0],sw:['Varial Kickflip',200,.52,1,.5,0],se:['Varial Heelflip',200,.52,-1,-.5,0]};
const FLIP2={Kickflip:['Double Kickflip',260,.72,2,0,0],'Double Kickflip':['Triple Kickflip',480,.95,3,0,0],Heelflip:['Double Heelflip',260,.72,-2,0,0],'Double Heelflip':['Triple Heelflip',480,.95,-3,0,0],'Pop Shove-it':['360 Shove-it',240,.62,0,1,0],'Varial Kickflip':['360 Flip',420,.68,1,1,0],'Varial Heelflip':['Laser Flip',440,.68,-1,-1,0],Impossible:['Double Impossible',380,.85,0,0,2]};
const GRAB={c:['Indy',120,'R',0,0],e:['Indy',120,'R',0,0],w:['Melon',120,'L',0,0],n:['Nosegrab',130,'L',.25,1],s:['Tailgrab',130,'R',-.25,-1],nw:['Mute',150,'L',.1,.4],ne:['Crossbone',150,'R',.15,.3],sw:['Method',170,'L',-.35,-.2],se:['Stalefish',160,'R',-.15,-.4]};
const GRIND={c:['50-50',100,0,0],n:['Nosegrind',140,0,.3],s:['5-0',140,0,-.3],w:['Boardslide',160,PI/2,0],e:['Lipslide',160,-PI/2,0],nw:['Crooked Grind',190,.5,.26],ne:['Overcrook',190,-.5,.26],sw:['Smith Grind',200,.35,-.24],se:['Feeble Grind',200,-.35,-.24]};
/* on the coping, going straight up: stop there and balance */
const LIP={c:['Axle Stall',220],n:['Nose Stall',260],s:['Tail Stall',240],w:['Rock to Fakie',200],e:['Handplant',420]};
/* one foot on the ground, the other pops the tail */
const NC={c:['No Comply',160,.36,0,0,0],n:['No Comply',160,.4,0,0,0],s:['No Comply Shove-it',240,.44,0,.5,0],w:['No Comply Kickflip',280,.5,1,0,0],e:['No Comply Heelflip',280,.5,-1,0,0]};
/* the big ones: only with a full meter. Two directions, then the button */
const SPEC=[['s','n','flip','Rent Is Due',1500,.95,2,1,1],['w','e','flip','Quarter in the Dryer',1400,.9,3,1,0],['n','s','grab','Fire Escape',1500],['e','w','grab','Pigeon Air',1400],['s','n','grind','Corner Store Slide',1200,PI/2,.1],['w','e','grind','Late Fee',1200,-PI/2,-.2]];
const FLK={ollie:null,kick:FLIP.w,heel:FLIP.e,shove:FLIP.s,varial:FLIP.sw,tre:FLIP2['Varial Kickflip'],vheel:FLIP.se,laser:FLIP2['Varial Heelflip'],imp:FLIP.n,hard:FLIP.nw};

/* ---- parks ---- */
const box=(x,z,w,d,h,o)=>Object.assign({k:'box',x,z,w,d,h,y0:0},o),ramp=(x,z,dir,L,W,h,o)=>Object.assign({k:'ramp',x,z,dir,L,W,h,y0:0},o),qp=(x,z,dir,R,W,deck,o)=>Object.assign({k:'qp',x,z,dir,R,W,L:R*.98+deck,run:R*.98,h:R*.801,y0:0},o);
const PARKS=[
{id:'stoop',n:'Stoop Street',d:'A sunny block of ledges, stairs and one very long rail',w:46,l:32,start:[-9,-9.2,PI/2],flat:[-9,-10.4,PI/2],sky:'day',
 shapes:[
  qp(0,14.4,0,2.6,30,1.05),qp(-21,0,3,2.4,16,.65,{}),qp(21,0,1,2.4,16,.65,{}),
  /* the stoop: a raised landing with steps down one side */
  box(-9,5.5,9,5,1.1,{g:1,t:'stone'}),ramp(-9,1.6,0,2.8,5,1.1,{t:'steps'}),ramp(-3.1,5.5,3,2.8,5,1.1,{t:'bank'}),
  /* funbox */
  box(6.5,2,3.4,4.4,.75,{t:'wood'}),ramp(6.5,-1.7,0,3,4.4-1,.75,{t:'wood'}),ramp(6.5,5.7,2,3,4.4-1,.75,{t:'wood'}),
  /* ledges, planters, benches */
  box(-13,-8,7,.9,.46,{g:1,t:'ledge'}),box(12.5,-8,7,.9,.46,{g:1,t:'ledge'}),box(0,-3.2,1.2,5,.42,{g:1,t:'planter'}),box(-2.6,10.2,5,.35,2.7,{t:'wall'}),box(14.5,6,.6,3.2,.5,{g:1,t:'bench'}),box(-17,-2,.6,3.2,.5,{g:1,t:'bench'}),
  ramp(-6.5,-13.4,2,2.2,4,.7,{t:'wood'}),ramp(8,-13.6,2,2.2,4,.7,{t:'wood'})],
 rails:[[-9,1.95,3.1,-9,.85,.1,'rail'],[1.5,.55,9.6,13.5,.55,9.6,'rail'],[6.5,1.3,.2,6.5,1.3,3.8,'rail'],[-18.5,.5,7.5,-14.4,.5,10.6,'rail']],
 letters:[[0,3.8,14.8],[-9,2.9,1.2],[6.5,2.6,2],[13,1.7,-8],[-21.5,3.6,0]],tape:[-9,3.3,5.5],
 smash:[[-4,-6],[4,-6],[17,-3],[-16,8],[10,9.5]],smashN:'trash cans',
 gaps:[{n:'Down the stoop',a:[-13.6,3,-4.4,8,1],b:[-12,-4,-6,.3,-1],p:600},{n:'Over the funbox',a:[4.5,-4,8.5,-.1,0],b:[4.5,4.2,8.5,9,-1],p:500}],
 score:[4000,15000,45000],combo:9000},
{id:'drain',n:'The Drain',d:'An empty reservoir with walls big enough to fly out of',w:40,l:30,start:[0,-8,PI/2],flat:[-7,-10,PI/2],sky:'dusk',
 shapes:[
  qp(-17.2,0,3,3.4,30,2.2),qp(17.2,0,1,3.4,30,2.2),qp(0,13.4,0,3,22,.6),qp(0,-13.4,2,3,22,.6),
  /* the spine: two ramps back to back */
  Object.assign(qp(-1.35,0,1,2.4,9,.35),{t:'spine'}),Object.assign(qp(1.35,0,3,2.4,9,.35),{t:'spine'}),
  box(8,7,4,1,.5,{g:1,t:'ledge'}),box(-8,-7,4,1,.5,{g:1,t:'ledge'}),ramp(8,-7,0,2.6,3,.8,{t:'wood'}),ramp(-8,7,2,2.6,3,.8,{t:'wood'}),box(0,9.7,5.5,.35,2.6,{t:'wall'})],
 rails:[[-10,.6,3.4,-4.4,.6,3.4,'pipe'],[4.4,.6,-3.4,10,.6,-3.4,'pipe']],
 letters:[[-17.4,4.6,-6],[17.4,4.6,6],[0,3.6,1],[0,4.2,14.1],[-8,2.2,8.6]],tape:[17.4,5.5,-7],
 smash:[[6,2],[-6,-2],[11,-10],[-11,10],[0,8]],smashN:'paint buckets',
 gaps:[{n:'Over the spine',a:[-3.6,-4.5,.2,4.5,1],b:[.3,-4.5,3.8,4.5,-1],p:700},{n:'Out of the drain',a:[-18.4,-14,-16,14,1.5],b:[-20,-15,-17.8,15,2.5],p:900}],
 score:[8000,30000,90000],combo:20000},
{id:'roof',n:'Rooftop Run',d:'Four roofs, three gaps and a long way down',w:60,l:26,start:[-22.4,0,PI/2],flat:[-11,-2.2,PI/2],sky:'night',void:-5,
 shapes:[
  box(-22,0,14,18,0,{y0:-9,t:'roof'}),box(-4.2,0,16,18,-.9,{y0:-9,t:'roof'}),box(12.4,0,12,18,.1,{y0:-9,t:'roof'}),box(25,0,9,18,-.8,{y0:-9,t:'roof'}),
  ramp(-16.4,0,1,2.8,5,.75,{t:'wood'}),ramp(2.4,0,1,2.8,6,1.3,{y0:-.9,t:'wood'}),ramp(17,0,1,2.8,5,.75,{y0:.1,t:'wood'}),
  qp(-26.8,0,3,2.2,12,.05,{}),qp(27.2,0,1,2.4,14,.0,{y0:-.8}),
  box(-22,-6.4,6,1,.46,{g:1,t:'ledge'}),box(-5,5.6,8,1,-.4,{g:1,y0:-.9,t:'vent'}),box(-6,-5.6,3,3,.0,{g:1,y0:-.9,t:'vent'}),box(12.4,-5.4,6,1,.6,{g:1,y0:.1,t:'ledge'}),box(-4.4,8.5,9,.3,1.8,{y0:-.9,t:'wall'})],
 rails:[[-20,.55,6.4,-15.4,.55,6.4,'pipe'],[-9.5,-.35,1.2,-2,-.35,1.2,'pipe'],[8,.7,5.6,17,.7,5.6,'pipe']],
 letters:[[-13.7,2.4,0],[-5,.9,5.6],[5,1.9,0],[19.6,2.1,0],[28,2.6,3]],tape:[-6,1.6,-5.6],
 smash:[[-24,5],[-10,-3],[1,-6],[11,3],[23,-4]],smashN:'pigeon-proof boxes',
 gaps:[{n:'First jump',a:[-18,-4,-14.9,4,0],b:[-12.3,-9,3.8,9,-1.5],p:500},{n:'The wide one',a:[1,-4,4,4,0],b:[6.4,-9,18.4,9,-.5],p:900},{n:'Last roof',a:[15,-4,18.6,4,.2],b:[20.4,-9,29.6,9,-1.5],p:700}],
 score:[7000,28000,80000],combo:18000}];

class World{constructor(P){this.P=P;this.sh=P.shapes;this.flat={k:'flat'};this.floor=P.void!=null?-99:0;
  const R=this.rails=P.rails.map(r=>({a:r.slice(0,3),b:r.slice(3,6),t:r[6]}));
  for(const s of this.sh){if(s.k==='box'&&s.g){const x0=s.x-s.w/2,x1=s.x+s.w/2,z0=s.z-s.d/2,z1=s.z+s.d/2,h=s.h;if(s.w>=s.d*.8||s.w>2)R.push({a:[x0,h,z0],b:[x1,h,z0],t:'edge'},{a:[x0,h,z1],b:[x1,h,z1],t:'edge'});if(s.d>=s.w*.8||s.d>2)R.push({a:[x0,h,z0],b:[x0,h,z1],t:'edge'},{a:[x1,h,z0],b:[x1,h,z1],t:'edge'})}
   else if(s.k==='qp'){const D=DIR[s.dir],u=s.run-s.L/2,cx=s.x+D[0]*u,cz=s.z+D[1]*u,y=s.y0+s.h,px=D[1],pz=-D[0];R.push({a:[cx-px*s.W/2,y,cz-pz*s.W/2],b:[cx+px*s.W/2,y,cz+pz*s.W/2],t:'coping',D})}}
  this.walls=[];const wl=(x0,z0,x1,z1,nx,nz,y0,y1)=>{const L=hyp(x1-x0,z1-z0);this.walls.push({a:[x0,z0],d:[(x1-x0)/L,(z1-z0)/L],L,n:[nx,nz],y0,y1})};
  for(const s of this.sh)if(s.t==='wall'){const a=s.w>s.d,h=(a?s.d:s.w)/2,l=(a?s.w:s.d)/2;for(const q of[-1,1])a?wl(s.x-l,s.z+q*h,s.x+l,s.z+q*h,0,q,s.y0,s.h):wl(s.x+q*h,s.z-l,s.x+q*h,s.z+l,q,0,s.y0,s.h)}
  if(P.void==null){const X=P.w/2,Z=P.l/2;wl(-X,-Z,X,-Z,0,1,0,1.5);wl(-X,Z,X,Z,0,-1,0,1.5);wl(-X,-Z,-X,Z,1,0,0,1.5);wl(X,-Z,X,Z,-1,0,0,1.5)}
  for(const r of R){r.L=hyp(r.b[0]-r.a[0],r.b[1]-r.a[1],r.b[2]-r.a[2]);r.d=[0,1,2].map(i=>(r.b[i]-r.a[i])/r.L)}}
 one(s,x,z,o){const dx=x-s.x,dz=z-s.z;if(s.k==='box'){if(Math.abs(dx)>s.w/2||Math.abs(dz)>s.d/2)return false;o.y=s.h;o.n[0]=0;o.n[1]=1;o.n[2]=0;return true}
  const D=DIR[s.dir],u=dx*D[0]+dz*D[1]+s.L/2,v=dx*D[1]-dz*D[0];if(u<0||u>s.L||Math.abs(v)>s.W/2)return false;
  if(s.k==='ramp'){const q=hyp(s.h,s.L);o.y=s.y0+s.h*u/s.L;o.n[0]=-D[0]*s.h/q;o.n[1]=s.L/q;o.n[2]=-D[1]*s.h/q;return true}
  if(u>=s.run){o.y=s.y0+s.h;o.n[0]=0;o.n[1]=1;o.n[2]=0;return true}
  const c=Math.sqrt(s.R*s.R-u*u);o.y=s.y0+s.R-c;o.n[0]=-D[0]*u/s.R;o.n[1]=c/s.R;o.n[2]=-D[1]*u/s.R;return true}
 at(x,z,open){const o={y:0,n:[0,1,0]};let b={y:this.floor,n:[0,1,0],s:this.flat};for(const s of this.sh)if(!(open&&s.t==='wall')&&this.one(s,x,z,o)&&o.y>b.y)b={y:o.y,n:o.n.slice(),s};return b}}

const dirOf=(x,y)=>{const m=hyp(x,y);if(m<.4)return'c';const a=Math.round(Math.atan2(x,y)/(PI/4));return['n','ne','e','se','s','sw','w','nw'][(a+8)%8]};
/* stats run 0 to 10 */
const STAT0={speed:3,air:3,spin:3,balance:3};

class Skater{
 constructor(P,o={}){this.W=new World(P);this.P=P;this.stat=Object.assign({},STAT0,o.stat);this.ev=o.on||(()=>{});this.rnd=o.rnd||Math.random;this.I={x:0,y:0,jump:false,out:false};this.reset()}
 reset(at){const s=at||this.P.start;this.x=s[0];this.z=s[1];this.h=s[2];const q=this.W.at(this.x,this.z);this.y=q.y;this.n=q.n;this.s=q.s;this.v=[0,0,0];this.st='ride';this.sx=0;this.cw=1;this.bump=0;this.cruise=false;this.sw=false;this.crouch=0;this.rot=this.rv=0;this.man=this.gr=this.vert=this.trick=this.grab=this.wr=this.lip=this.nc=null;this.wrT=9;this.air=0;this.push=0;this.combo=this.newCombo();this.sp=at&&this.sp||0;this.t=this.t||0;this.buf={};this.dirs=[];this.used=this.used||{};this.safe=s.slice();this.top=0;this.land=9;this.hard=0;this.bail=null;this.wallT=0;this.mark=this.mark||null}
 newCombo(){return{it:[],base:0,mult:0,pend:0,rep:{}}}
 speed(){return hyp(...this.v)}
 get total(){return Math.round(this.combo.base)*this.combo.mult}
 get special(){return this.sp>=1}
 /* ---- scoring ---- */
 /* riding with the other foot in front pays a fifth more. e.s is the stance or side to say before the name; the name itself never changes */add(name,pts,kind){const c=this.combo,k=[1,.75,.5,.25,.12][Math.min(4,this.used[name]||0)]*(this.sw&&kind!=='gap'&&kind!=='revert'?1.2:1);this.used[name]=(this.used[name]||0)+1;const e={n:name,p:pts*k,k:kind,sw:!!this.sw,s:this.sw&&/flip|grab|nc|manual/.test(kind)?'Switch':''};c.it.push(e);c.base+=e.p;c.mult++;c.pend=9;this.ev('trick',e);return e}
 grow(e,p){e.p+=p;this.combo.base+=p}
 bank(){const c=this.combo;if(!c.it.length)return;const t=this.total;this.sp=cl(this.sp+t/7000,0,1.6);this.ev('bank',{pts:t,mult:c.mult,it:c.it,base:Math.round(c.base)});this.combo=this.newCombo()}
 fall(why){if(this.st==='bail')return;const lost=this.total;this.st='bail';this.bail={t:0,why,v:this.v.slice(),y0:this.y};this.man=this.gr=this.trick=this.grab=this.vert=this.wr=this.lip=this.nc=null;this.combo=this.newCombo();this.sp=0;this.perf=0;this.crouch=0;this.ev('bail',{why,lost})}
 /* ---- buttons ---- */
 dir(){return dirOf(this.I.x,this.I.y)}
 steer(x,y){const a=this.dir();this.I.x=x;this.I.y=y;const b=this.dir();if(a!==b&&b.length===1&&b!=='c'){this.dirs.push([b,this.t]);if(this.dirs.length>4)this.dirs.shift()}}
 spec(btn){if(!this.special)return null;const d=this.dirs.filter(e=>this.t-e[1]<.7);if(d.length<2)return null;const[a,b]=d.slice(-2);return SPEC.find(q=>q[0]===a[0]&&q[1]===b[0]&&q[2]===btn)||null}
 /* the flick stick asks for a special by name */big(k){const f=this.force;this.force=null;return this.special&&f&&f[2]===k?f:null}
 press(k,arg){if(this.st==='bail')return false;
  if(this.st==='lip'){if(k==='grind'||k==='manual'||k==='flip')this.dropIn();return true}
  if((k==='flip'||k==='grab')&&!arg&&this.st==='ride'&&!this.nc&&!this.man&&!this.I.jump&&this.land>.2&&this.n[1]>.9){this.nc={t:0,b:k==='grab',f:NC[this.dir()]||NC.c};this.combo.pend=Math.max(this.combo.pend,.4);this.ev('plant');return true}
  if(k==='flip'){if(this.st==='grind'||this.st==='wall'||this.st==='ride'&&arg)this.pop(arg&&arg.c!=null?arg.c:.5,arg&&arg.nollie);if(this.st!=='air')return false;if(this.grab)return false;
   if(this.trick&&this.trick.t<this.trick.T*.62&&!arg&&FLIP2[this.trick.n]){const f=FLIP2[this.trick.n],q=this.trick;this.combo.base-=q.e.p;q.e.n=f[0];q.e.p=f[1];this.combo.base+=f[1];Object.assign(q,{n:f[0],T:f[2],r:f[3],y:f[4],p:f[5]});this.ev('up',q.e);return true}
   if(this.trick)return false;const sp=this.big('flip')||!arg&&this.spec('flip'),f=sp?[sp[3],sp[4],sp[5],sp[6],sp[7],sp[8]]:arg?arg.f:FLIP[this.dir()];if(!f)return true;const T=f[2]*(1-.02*this.stat.spin);this.trick={n:f[0],t:0,T,r:f[3],y:f[4],p:f[5],sp:!!sp,e:this.add((arg&&arg.nollie?'Nollie ':'')+f[0],f[1],'flip')};if(sp)this.ev('special',sp[3]);return true}
  if(k==='grab'){if(this.st!=='air'||this.grab||this.trick&&this.trick.t<this.trick.T*.8)return false;this.trick=null;const sp=this.big('grab')||!arg&&this.spec('grab'),f=sp?[sp[3],sp[4],'R',-.5,0]:GRAB[arg||this.dir()];this.grab={n:f[0],t:0,hand:f[2],pitch:f[3],end:f[4],sp:!!sp,out:0,e:this.add(f[0],f[1],'grab')};if(sp)this.ev('special',sp[3]);return true}
  if(k==='ungrab'){if(this.grab)this.grab.out=.0001;return true}
  if(k==='grind'){if(this.st==='grind')return this.swapGrind();this.buf.grind=.28;this.buf.gd=this.dir();this.buf.gs=this.spec('grind');this.buf.lip=false;return true}
  if(k==='manual'){if(this.st==='air'&&this.vert||this.st==='ride'&&this.s&&this.s.k==='qp'&&this.n[1]<.62&&this.v[1]>.4){this.buf.grind=.5;this.buf.gd=this.dir();this.buf.gs=null;this.buf.lip=true;return true}if(this.st==='ride'&&this.land<.45||this.st==='ride'&&!this.man&&this.n[1]>.93)return this.goManual(arg);this.buf.man=.45;this.buf.mn=arg;return true}
  if(k==='revert'){if(this.st==='ride'&&this.land<.5&&this.wasVert&&!this.rev){this.rev=.32;this.sw=!this.sw;this.add('Revert',100,'revert');this.combo.pend=.7;return true}return false}
  return false}
 goManual(nose){if(this.man||this.st!=='ride'||this.n[1]<.9||this.speed()<1.2)return false;this.man={b:0,bv:(this.rnd()-.5)*.8,t:0,nose:!!nose,e:this.add(nose?'Nose Manual':'Manual',100,'manual')};return true}
 jumpDown(){if(this.st==='bail'&&!this.bail.void&&this.bail.t>.7){this.up();return}this.I.jump=true}
 jumpUp(){if(!this.I.jump)return;this.I.jump=false;if(this.st==='bail')return;if(this.st==='air'){if(!this.popped&&this.air<.13&&!this.vert&&!this.trick&&!this.grab){this.st='ride';this.pop(Math.max(.15,this.late||0));return}this.buf.pop=.14;return}if(this.st==='lip')this.dropIn();else if(this.st==='ride'&&!this.nc||this.st==='grind'||this.st==='wall')this.pop(this.crouch)}
 pop(c,nollie){if(this.st==='wall'){const w=this.wr;this.v[0]+=w.w.n[0]*(2.6+c*.8);this.v[2]+=w.w.n[1]*(2.6+c*.8);this.v[1]=Math.max(0,this.v[1])*.5+4.7+this.stat.air*.12+c;this.offWall();this.goAir();this.ev('ollie');return}
  if(this.st==='grind'){const g=this.gr;this.gr=null;this.v[1]=Math.max(0,this.v[1])+4.4+this.stat.air*.12+c*1.2;const px=g.r.D?-g.r.D[0]*1.4:0,pz=g.r.D?-g.r.D[1]*1.4:0;this.v[0]+=px-(this.I.x*g.dir*g.r.d[2])*1.6;this.v[2]+=pz+(this.I.x*g.dir*g.r.d[0])*1.6;this.y+=.05;this.goAir();this.ev('ollie');return}
  if(this.st!=='ride')return;const J=(4.7+c*2.3+this.stat.air*.14)*TUNE.jump;this.man=null;const n=this.n;if(n[1]>.5){this.v[1]=Math.max(this.v[1],0)+J}else{const m=this.speed()||1,k=1+J*.45/m;if(this.v[1]>0)for(let i=0;i<3;i++)this.v[i]*=k}
  this.nollie=!!nollie;this.popT=0;this.goAir();this.ev('ollie')}
 offWall(){this.wr=null;this.wrT=0;this.n=[0,1,0];this.s=this.W.flat;this.h=Math.atan2(this.v[0],this.v[2])}
 goAir(){this.late=this.crouch;this.st='air';this.air=0;this.rot=0;this.rv=0;this.man=null;this.from=[this.x,this.z,this.y];this.airN=this.combo.it.length;this.vert=null;this.crouch=0;this.popped=true;this.maxY=this.y;
  const s=this.s;if(s&&s.k==='qp'&&this.n[1]<.55&&this.v[1]>0){const D=DIR[s.dir],vn=this.v[0]*D[0]+this.v[2]*D[1];if(vn>-.5&&!this.I.out){this.v[0]-=D[0]*vn;this.v[2]-=D[1]*vn;const u=(this.x-s.x)*D[0]+(this.z-s.z)*D[1]+s.L/2,over=u-(s.run-.12);if(over>-.6){this.x-=D[0]*Math.max(0,over);this.z-=D[1]*Math.max(0,over);this.v[0]-=D[0]*.36;this.v[2]-=D[1]*.36;this.v[1]=hyp(this.v[1],Math.max(0,vn));this.vert={D,vy:this.v[1],y:this.y}}else{this.v[0]+=D[0]*vn;this.v[2]+=D[1]*vn}}else if(this.I.out&&vn>0){this.v[0]+=D[0]*1.6;this.v[2]+=D[1]*1.6}}}
 /* ---- one small slice of time ---- */
 step(dt){this.t+=dt;for(const k of['grind','man','pop'])if(this.buf[k]>0)this.buf[k]-=dt;if(this.rev>0){this.rev-=dt;if(this.rev<=0)this.rev=0}
  this.land+=dt;this.wrT+=dt;this.popT=(this.popT??9)+dt;this.wallT=Math.max(0,this.wallT-dt);if(this.sp>0&&!this.combo.it.length)this.sp=Math.max(0,this.sp-dt*.022);
  if(this.st==='ride')this.ride(dt);else if(this.st==='air')this.fly(dt);else if(this.st==='grind')this.slide(dt);else if(this.st==='wall')this.onWall(dt);else if(this.st==='lip')this.stall(dt);else this.lie(dt);
  if(this.nc){const q=this.nc,a=q.t;q.t+=dt;if(this.st==='ride'&&a<.17&&q.t>=.17){this.pop(q.b?.85:.12);this.nc=q;if(q.b)this.add('Boneless',220,'nc');else{const f=q.f;this.trick={n:f[0],t:0,T:f[2],r:f[3],y:f[4],p:f[5],e:this.add(f[0],f[1],'flip')}}}else if(this.st!=='ride'&&this.st!=='air'||q.t>.6)this.nc=null}
  if(this.st==='wall')return;
  const X=this.P.w/2-.35,Z=this.P.l/2-.35;if(Math.abs(this.x)>X){this.x=cl(this.x,-X,X);this.v[0]=0}if(Math.abs(this.z)>Z){this.z=cl(this.z,-Z,Z);this.v[2]=0}}
 /* Steering in one place. The stick is eased and curved so small pushes make small turns, and it always means left and right
    ON SCREEN: when you roll back toward the camera (off a wall, down a ramp) this.cam says so, and the turn is mirrored until the camera is behind you again */
 helm(dt){const x=this.I.x,a=Math.abs(x);let w=1;if(this.cam!=null){const c=Math.cos(this.h-this.cam);w=c>.12?1:c<-.12?-1:this.cw||1}this.cw=w;const to=(x<0?-1:1)*Math.pow(a,1.55)*w;this.sx+=(to-this.sx)*(1-Math.exp(-dt*TUNE.ease*(Math.abs(to)>Math.abs(this.sx)&&to*this.sx>=0?9.5:15)));if(!a&&Math.abs(this.sx)<.004)this.sx=0;return this.sx*(this.sens||1)*TUNE.turn}
 ride(dt){const I=this.I,v=this.v,n=this.n;let sp=this.speed();
  this.crouch=I.jump?Math.min(1,this.crouch+dt*1.9):Math.max(0,this.crouch-dt*4);
  /* steer: right on the stick is right on the screen, which is a falling heading */const ix=-this.helm(dt),tr=ix*(this.man?1.1:cl(3.15-sp*.15,1.55,3.15))*dt;this.lean=(this.lean||0)+((ix*cl(sp/5,0,1))-(this.lean||0))*(1-Math.exp(-dt*9));
  if(sp<.5)this.h+=tr;else if(tr){const c=Math.cos(tr),s=Math.sin(tr),d=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],cx=n[1]*v[2]-n[2]*v[1],cy=n[2]*v[0]-n[0]*v[2],cz=n[0]*v[1]-n[1]*v[0];v[0]=v[0]*c+cx*s+n[0]*d*(1-c);v[1]=v[1]*c+cy*s+n[1]*d*(1-c);v[2]=v[2]*c+cz*s+n[2]*d*(1-c)}
  /* push, brake, pump */this.pushing=false;const top=(7.9+this.stat.speed*.28)*TUNE.top;
  if(sp>=top)this.cruise=true;else if(sp<top*.9||n[1]<.97)this.cruise=false;const bk=I.y<-.5&&-I.y>Math.abs(I.x)*.8;if((I.y>.35||this.auto&&!bk)&&!this.man&&n[1]>.86&&!this.cruise&&sp<top&&!I.jump&&!(this.bump>0)){const a=(9*(1-sp/top)+1.4)*TUNE.push,f=[Math.sin(this.h),0,Math.cos(this.h)],d=f[0]*n[0]+f[2]*n[2];v[0]+=(f[0]-n[0]*d)*a*dt;v[1]+=-n[1]*d*a*dt;v[2]+=(f[2]-n[2]*d)*a*dt;this.pushing=true;this.push+=dt*(1.1+sp*.06)}
  if(this.bump>0)this.bump-=dt;if(bk&&!this.man){const k=Math.exp(-dt*2.6);v[0]*=k;v[1]*=k;v[2]*=k;this.braking=true}else this.braking=false;
  v[0]+=G*n[1]*n[0]*dt;v[1]+=(-G+G*n[1]*n[1])*dt;v[2]+=G*n[1]*n[2]*dt;
  if(I.jump&&n[1]<.95&&sp>1.5&&sp<13){const k=1+2.4*dt/sp;v[0]*=k;v[1]*=k;v[2]*=k}
  {const k=Math.exp(-dt*(this.man?.12:.075+.0035*sp)/TUNE.glide);v[0]*=k;v[1]*=k;v[2]*=k}
  if(n[1]>.995&&sp<.06&&!(I.y>.35)){v[0]=v[2]=0}sp=this.speed();if(sp>15.5){const k=15.5/sp;v[0]*=k;v[1]*=k;v[2]*=k}
  /* rolling the other way: same direction of travel, other foot in front */
  const hv=hyp(v[0],v[2]);if(hv>.45){const nh=Math.atan2(v[0],v[2]),d=Math.cos(nh-this.h);if(d<-.25)this.sw=!this.sw;this.h=nh}
  /* move */const ox=this.x,oz=this.z,oy=this.y;let q=this.go(dt);
  const yb=oy+v[1]*dt-.5*G*dt*dt,hs=hyp(this.x-ox,this.z-oz),gap=yb-q.y;
  if(gap>.004&&oy+v[1]*dt-q.y>.012&&!(sp<5&&gap<hs*.75&&q.s===this.s)&&!(sp<4.2&&gap<hs*.8)){this.y=Math.max(oy+v[1]*dt,q.y);this.popT=9;this.goAir();this.popped=false;return}
  const m=this.speed();this.y=q.y;this.n=q.n;this.s=q.s;const d=v[0]*q.n[0]+v[1]*q.n[1]+v[2]*q.n[2];v[0]-=q.n[0]*d;v[1]-=q.n[1]*d;v[2]-=q.n[2]*d;const m2=this.speed();if(m2>.01&&m>.3){const k=m/m2;if(k<3)for(let i=0;i<3;i++)v[i]*=k}
  if(q.n[1]>.985&&this.W.P.void==null||q.n[1]>.985&&q.y>-3)if((this.sv=(this.sv||0)+dt)>.5){this.sv=0;this.safe=[this.x-v[0]*.12,this.z-v[2]*.12,this.h]}
  if(this.man)this.doMan(dt);else if(this.combo.it.length){if(this.buf.man>0&&this.goManual(this.buf.mn))this.buf.man=0;else if((this.combo.pend-=dt)<=0)this.bank()}
  if(this.buf.grind>0)this.catchRail()}
 /* move sideways through the world, stopping at walls */
 go(dt){const v=this.v,W=this.W;const nx=this.x+v[0]*dt,nz=this.z+v[2]*dt,h=hyp(v[0],v[2])*dt,lim=q=>q.s.k==='qp'||q.s.k==='ramp'?.17+h*5.6:.17+h*Math.max(0,1-this.n[1])*6,ok=q=>q.y-this.y<=lim(q);let q=W.at(nx,nz);if(ok(q)){this.x=nx;this.z=nz;return q}
  const a=W.at(nx,this.z),b=W.at(this.x,nz),imp=ok(a)?Math.abs(v[2]):ok(b)?Math.abs(v[0]):hyp(v[0],v[2]);if(imp>1.5&&!this.wallT){this.wallT=.4;this.ev('wall',imp)}
  if(imp>8.5&&this.st==='ride'){this.fall('Straight into a wall');return W.at(this.x,this.z)}
  const R=this.st==='ride'&&this.n[1]>.9;if(ok(a)){this.x=nx;v[2]*=R?0:-.22;if(R&&Math.abs(v[0])<.5){v[0]=0;this.bump=.35}return a}if(ok(b)){this.z=nz;v[0]*=R?0:-.22;if(R&&Math.abs(v[2])<.5){v[2]=0;this.bump=.35}return b}v[0]*=R?0:-.3;v[2]*=R?0:-.3;if(R)this.bump=.35;return W.at(this.x,this.z)}
 balance(o,inp,dt,hard){const k=(2.1+o.t*.42)*(1-this.stat.balance*.045)*hard*TUNE.bal;o.ns=(o.ns||0)+dt;o.bv+=(o.b*k+inp*6.2+(Math.sin(o.ns*2.3+o.b)*.35+(this.rnd()-.5)*2.2)*(1-this.stat.balance*.04))*dt;o.bv*=Math.exp(-dt*1.5);o.b+=o.bv*dt;return Math.abs(o.b)<1}
 doMan(dt){const m=this.man;m.t+=dt;this.grow(m.e,110*dt);this.combo.pend=.12;if(this.n[1]<.88||this.speed()<.7){this.man=null;this.combo.pend=.12;return}if(!this.balance(m,-this.I.y,dt,1)){this.man=null;if(this.speed()>2.2)this.fall('Lost the manual');else this.combo.pend=.05}}
 /* ---- rails ---- */
 near(rad,up){let best=null,bd=rad;const p=[this.x,this.y,this.z];for(const r of this.W.rails){const u=cl((p[0]-r.a[0])*r.d[0]+(p[1]-r.a[1])*r.d[1]+(p[2]-r.a[2])*r.d[2],0,r.L),x=r.a[0]+r.d[0]*u,y=r.a[1]+r.d[1]*u,z=r.a[2]+r.d[2]*u,h=hyp(p[0]-x,p[2]-z),dy=p[1]-y;if(dy<-.42||dy>up)continue;const d=h+Math.abs(dy)*.35;if(d<bd&&!(u<=.02&&this.v[0]*r.d[0]+this.v[2]*r.d[2]<0)&&!(u>=r.L-.02&&this.v[0]*r.d[0]+this.v[2]*r.d[2]>0)){bd=d;best={r,u,x,y,z}}}return best}
 catchRail(){if(this.st==='air'&&this.air<.1)return false;const q=this.near(this.st==='air'?.95:.55,this.st==='air'?.75:.3);if(!q)return false;if(this.st==='ride'&&q.r.t!=='coping')return false;if(this.lastR===q.r&&this.t-this.lastT<.25)return false;
  const r=q.r;let s=this.v[0]*r.d[0]+this.v[1]*r.d[1]*.3+this.v[2]*r.d[2],dir=s<0?-1:1;if(Math.abs(s)<.4){const f=Math.sin(this.h)*r.d[0]+Math.cos(this.h)*r.d[2];dir=f<0?-1:1}
  if(r.D&&this.st!=='bail'&&(this.buf.lip||(this.vert||this.st==='ride'&&this.v[1]>.5)&&Math.abs(s)<1.9)){if(this.trick&&this.trick.t<this.trick.T*.72){this.fall('Landed on the lip mid-flip');return false}const k=this.buf.gd&&LIP[this.buf.gd]?this.buf.gd:'c',f=LIP[k];this.buf.grind=0;this.settle(true);this.trick=this.grab=null;this.st='lip';this.x=q.x;this.y=q.y;this.z=q.z;this.lip={r,k,dir,t:0,b:0,bv:(this.rnd()-.5)*.6,e:this.add(f[0],f[1],'lip')};this.v=[0,0,0];this.vert=null;this.rot=0;this.h=Math.atan2(r.D[0],r.D[1]);this.n=[0,1,0];this.ev('lip',f[0]);return true}
  const sp=this.buf.gs,f=sp?[sp[3],sp[4],sp[5],sp[6]]:GRIND[this.buf.gd||'c'];this.buf.grind=0;this.settle(true);if(this.trick&&this.trick.t<this.trick.T*.72){this.fall('Landed on the rail mid-flip');return false}this.trick=this.grab=null;
  this.st='grind';this.x=q.x;this.y=q.y;this.z=q.z;this.gr={r,u:q.u,dir,s:Math.max(Math.abs(s),r.t==='coping'?3.6:4.4),b:0,bv:(this.rnd()-.5)*.7,t:0,n:f[0],yaw:f[2],pitch:f[3],e:this.add(f[0],f[1],'grind')};if(sp)this.ev('special',sp[3]);if(this.from){const ox=q.x-this.from[0],oz=q.z-this.from[1],rt=-ox*Math.cos(this.h)+oz*Math.sin(this.h);if(Math.abs(rt)>.12)this.gr.e.s=(rt>0)!==!!this.sw?'Frontside':'Backside'}this.vert=null;this.rot=0;this.h=Math.atan2(r.d[0]*dir,r.d[2]*dir);this.ev('grind',r.t);return true}
 /* change to another grind while you are on it: a new trick, and it steadies you a little */
 swapGrind(){const g=this.gr,k=this.dir(),f=GRIND[k];if(!f||g.n===f[0]||g.t<.3)return false;g.n=f[0];g.yaw=f[2];g.pitch=f[3];g.t=.12;g.b*=.6;g.bv*=.4;const s=g.e.s;g.e=this.add(f[0],f[1]*.8,'grind');g.e.s=s;this.ev('swap',f[0]);return true}
/* balance on the coping until you jump, or roll back in by yourself after a while */
 stall(dt){const l=this.lip;l.t+=dt;this.grow(l.e,260*dt);this.combo.pend=.5;this.crouch=this.I.jump?Math.min(1,this.crouch+dt*3):0;if(!this.balance(l,this.I.x,dt,.85)){this.fall('Slipped off the lip');return}if(l.t>2.4)this.dropIn()}
 dropIn(){const l=this.lip,D=l.r.D;if(l.k!=='n'&&l.k!=='w')this.sw=!this.sw;this.lip=null;this.lastR=l.r;this.lastT=this.t;this.x-=D[0]*.16;this.z-=D[1]*.16;this.y+=.04;this.v=[-D[0]*.9,1.1,-D[1]*.9];this.goAir();this.popped=false;this.vert={D,vy:1,y:this.y,soft:1};this.ev('drop')}
 /* ---- walls ---- */
 catchWall(test){if(this.air<.08||this.vert||this.wrT<.55||this.trick&&this.trick.t<this.trick.T*.7)return false;let b=null,bd=.7;for(const w of this.W.walls){const dx=this.x-w.a[0],dz=this.z-w.a[1],o=dx*w.n[0]+dz*w.n[1],u=dx*w.d[0]+dz*w.d[1];if(o<-.12||o>bd||u<.1||u>w.L-.25||this.y+.35>w.y1||this.y<w.y0-.1)continue;const vn=this.v[0]*w.n[0]+this.v[2]*w.n[1],vt=this.v[0]*w.d[0]+this.v[2]*w.d[1];if(vn>.5||Math.abs(vt)<2.2)continue;bd=o;b={w,u,vt}}
  if(!b)return false;const{w,u,vt}=b;if(this.W.at(w.a[0]+w.d[0]*u+w.n[0]*.05,w.a[1]+w.d[1]*u+w.n[1]*.05).y>this.y-.02)return false;if(test)return true;this.buf.grind=0;this.settle(true);this.trick=this.grab=null;const m=Math.min(11,Math.abs(vt)*.6+hyp(this.v[0],this.v[2])*.4);this.st='wall';this.wr={w,u,dir:vt<0?-1:1,s:m,t:0,e:this.add('Wallride',240,'wall')};this.v[1]=cl(this.v[1]*.55+1.5,.8,3.6);this.rot=0;this.ev('wallride');return true}
 onWall(dt){const r=this.wr,w=r.w;r.t+=dt;r.s=Math.max(2,r.s-.8*dt);r.u+=r.s*r.dir*dt;this.v[1]-=6.6*dt;this.y+=this.v[1]*dt;if(this.y>w.y1-.3){this.y=w.y1-.3;this.v[1]=Math.min(0,this.v[1])}this.x=w.a[0]+w.d[0]*r.u+w.n[0]*.03;this.z=w.a[1]+w.d[1]*r.u+w.n[1]*.03;this.v[0]=w.d[0]*r.dir*r.s;this.v[2]=w.d[1]*r.dir*r.s;this.h=Math.atan2(this.v[0],this.v[2]);this.crouch=this.I.jump?Math.min(1,this.crouch+dt*3):0;this.grow(r.e,200*dt);this.combo.pend=.5;
  const g=this.W.at(this.x+w.n[0]*.1,this.z+w.n[1]*.1);if(this.y<=g.y+.03){this.x+=w.n[0]*.34;this.z+=w.n[1]*.34;this.v[0]+=w.n[0]*1.1;this.v[2]+=w.n[1]*1.1;this.offWall();this.goAir();this.popped=false;this.y=Math.max(this.y,g.y+.02);return}
  if(r.u<.05||r.u>w.L-.05){this.v[0]+=w.n[0]*1.2;this.v[2]+=w.n[1]*1.2;this.offWall();this.goAir();this.popped=false}}
 slide(dt){const g=this.gr,r=g.r;g.t+=dt;g.s=Math.max(1.6,g.s-(G*.45*r.d[1]*g.dir+.22)*dt);g.u+=g.s*g.dir*dt;this.crouch=this.I.jump?Math.min(1,this.crouch+dt*2.4):0;this.x=r.a[0]+r.d[0]*g.u;this.y=r.a[1]+r.d[1]*g.u;this.z=r.a[2]+r.d[2]*g.u;for(let i=0;i<3;i++)this.v[i]=r.d[i]*g.dir*g.s;this.grow(g.e,150*dt);this.combo.pend=.4;this.n=[0,1,0];
  if(!this.balance(g,this.I.x,dt,1.1)){this.lastR=r;this.lastT=this.t;this.fall('Slipped off the rail');return}
  if(g.u<=0||g.u>=r.L){this.lastR=r;this.lastT=this.t;this.gr=null;this.v[1]=Math.max(this.v[1],0)+1.7;if(r.D){this.v[0]-=r.D[0]*1.2;this.v[2]-=r.D[1]*1.2}this.goAir();this.popped=false}}
 /* ---- in the air ---- */
 fly(dt){const v=this.v,I=this.I;this.air+=dt;this.maxY=Math.max(this.maxY,this.y);const want=-I.x*TUNE.spin*(4.6+this.stat.spin*.34)*(this.grab?1.12:1);this.rv+=(want-this.rv)*(1-Math.exp(-dt*11));if(this.air>.05)this.rot+=this.rv*dt;if(Math.abs(I.x)<.15&&v[1]<0&&!this.bare){const o=Math.round(this.rot/PI)*PI-this.rot;if(Math.abs(o)<1.15)this.rot+=o*(1-Math.exp(-dt*6.5*TUNE.assist))}v[1]-=G*dt;
  if(this.trick){this.trick.t+=dt;if(this.trick.t>=this.trick.T)this.trick=null}if(this.grab){const g=this.grab;g.t+=dt;if(!g.out)this.grow(g.e,(g.sp?420:240)*dt);else if((g.out+=dt)>.13)this.grab=null}
  if(!this.vert){const w=(this.cw||1)*(this.bare?.5:.7);v[0]-=Math.cos(this.h)*I.x*w*dt;v[2]+=Math.sin(this.h)*I.x*w*dt}
  if(this.buf.grind>0&&v[1]<4.5&&this.catchRail())return;if(this.buf.grind>0&&this.catchWall())return;
  const nx=this.x+v[0]*dt,nz=this.z+v[2]*dt,ny=this.y+v[1]*dt;let q=this.W.at(nx,nz);
  if(q.y>ny&&q.y-this.y>.26&&q.n[1]>.9&&q.s.k!=='ramp'){/* clipped the side of something */if(q.y-this.y<.62&&v[1]<2){/* close enough: a lucky landing on top */}else{const a=this.W.at(nx,this.z),b=this.W.at(this.x,nz);if(!this.wallT){this.wallT=.4;this.ev('wall',hyp(v[0],v[2]))}if(a.y<=ny+.2){this.x=nx;v[2]*=-.2}else if(b.y<=ny+.2){this.z=nz;v[0]*=-.2}else{v[0]*=-.25;v[2]*=-.25}this.y=ny;q=this.W.at(this.x,this.z);if(this.y<=q.y)this.touch(q);return}}
  this.x=nx;this.z=nz;this.y=ny;if(this.P.void!=null&&this.y<this.P.void){this.fall('A long way down');this.bail.void=true;return}
  if(ny<=q.y)this.touch(q)}
 /* spins are worth more the further round you go */
 settle(rail){const c=this.combo,k=Math.round(Math.abs(this.rot)/PI),a=c.it.slice(this.airN).filter(e=>e.k==='flip'||e.k==='grab'||e.k==='nc');if(k>=1){const nm=k*180+'',fs=(this.rot>0)!==!!this.sw?'Frontside':'Backside';if(a.length){const e=a[0];e.n=nm+' '+e.n;e.s=(e.sw?'Switch ':'')+fs;const s=a.reduce((x,y)=>x+y.p,0)*.5*k;this.grow(e,s);this.ev('up',e)}else if(!rail||k>1)this.add((this.vert?'Vert ':'')+nm,120*k,'spin').s=(this.sw?'Switch ':'')+fs}else if(!a.length&&this.air>.55&&!rail)this.add(this.vert?'Vert Air':this.nollie?'Nollie':this.popped?'Ollie':'Big Drop',this.vert?120:60,'air')}
 touch(q){const v=this.v,n=q.n,imp=-(v[0]*n[0]+v[1]*n[1]+v[2]*n[2]);this.y=q.y;this.n=n;this.s=q.s;const dv=this.rot/PI,off=Math.abs(dv-Math.round(dv))*180,flips=Math.round(dv);this.hard=imp;
  if(this.trick&&this.trick.t<this.trick.T*.86)return this.fall('Board still spinning');if(this.grab&&!this.grab.out)return this.fall('Still holding the board');if(off>62)return this.fall('Landed sideways');if(imp>17.5)return this.fall('Too heavy a landing');
  this.settle(false);const m0=this.speed();v[0]+=n[0]*imp;v[1]+=n[1]*imp;v[2]+=n[2]*imp;if(this.vert&&n[1]<.75){const m=this.speed();if(m>.1){const k=Math.min(1.25,m0*.97/m);for(let i=0;i<3;i++)v[i]*=k}}
  const sk=off>34;if(sk){for(let i=0;i<3;i++)v[i]*=.72;this.ev('sketchy');const l=this.combo;l.base*=.8}else if(this.air>.5&&off<9&&this.combo.it.length>this.airN){/* square, soft and on the bolts */const l=this.combo;l.base*=1.1;this.sp=cl(this.sp+.05,0,1.6);this.perf=(this.perf||0)+1;this.ev('clean',this.perf)}else if(this.combo.it.length>this.airN)this.perf=0
  if(flips%2)this.sw=!this.sw;const hv=hyp(v[0],v[2]);if(hv>.3){const nh=Math.atan2(v[0],v[2]);if(Math.cos(nh-this.h)<-.25)this.sw=!this.sw;this.h=nh}this.trick=this.grab=this.nc=null;this.wasVert=!!this.vert&&!this.vert.soft;this.st='ride';this.land=0;this.lastAir=this.air;const fr=this.from,b=[this.x,this.z,this.y];this.vert=null;this.rot0=this.rot;this.rot=0;this.combo.pend=this.wasVert?.5:.3;
  this.ev('land',{imp,air:this.air,sketchy:sk});if(this.air>.25&&fr)for(const g of this.P.gaps){const f=(r,p)=>p[0]>=r[0]&&p[0]<=r[2]&&p[1]>=r[1]&&p[1]<=r[3];if(f(g.a,fr)&&fr[2]>=g.a[4]-.4&&f(g.b,b)&&b[2]>=g.b[4]){this.add(g.n,g.p,'gap');this.combo.pend=.45;this.ev('gap',g)}}
  if(this.buf.man>0&&this.goManual(this.buf.mn))this.buf.man=0;this.crouch=I0(this.I);if(this.buf.pop>0&&!this.man){this.buf.pop=0;this.pop(.2)}}
 lie(dt){const b=this.bail,v=this.v;b.t+=dt;if(b.void){if(b.t>.9)this.up();else{v[1]-=G*dt;this.y+=v[1]*dt}return}
  const q=this.W.at(this.x,this.z);if(this.y>q.y+.02){v[1]-=G*dt;const o=[this.x,this.z];this.x+=v[0]*dt;this.z+=v[2]*dt;this.y+=v[1]*dt;const r=this.W.at(this.x,this.z);if(r.y>this.y+.5){this.x=o[0];this.z=o[1];v[0]*=-.2;v[2]*=-.2}if(this.y<this.W.at(this.x,this.z).y)this.y=this.W.at(this.x,this.z).y;if(this.P.void!=null&&this.y<this.P.void){b.void=true;b.t=.3}}
  else{const k=Math.exp(-dt*3.4);v[0]=v[0]*k+G*q.n[1]*q.n[0]*dt;v[2]=v[2]*k+G*q.n[1]*q.n[2]*dt;v[1]=0;const nx=this.x+v[0]*dt,nz=this.z+v[2]*dt,r=this.W.at(nx,nz);if(r.y-this.y<.3){this.x=nx;this.z=nz;this.y=r.y>this.y-.3?r.y:this.y;this.n=r.n}else{v[0]*=-.2;v[2]*=-.2}}
  if(b.t>1.7)this.up()}
 up(){const b=this.bail,q=this.W.at(this.x,this.z);if(b.void||q.n[1]<.97||q.y<-3){const s=this.safe;this.x=s[0];this.z=s[1];this.h=s[2]}const r=this.W.at(this.x,this.z);this.y=r.y;this.n=r.n;this.s=r.s;this.v=[0,0,0];this.st='ride';this.bail=null;this.land=9;this.wasVert=false;this.ev('up2')}}
const I0=I=>I.jump?.2:0;

/* ---- the flick stick: pull back to load the tail, then flick. The path decides the trick ---- */
class Flick{constructor(){this.set=null;this.t=0;this.mx=0;this.c=0;this.hold=0;this.arm=true}
 /* x right, y down, both -1..1. Returns null, {pop:kind,c,nollie} or {grab:dir} / {ungrab} */
 feed(x,y,dt,air){this.t+=dt;const m=hyp(x,y);if(m<.25)this.arm=true;
  if(air&&this.pre&&!this.gb){if(y>.6&&Math.abs(x)<.62){this.set='tail';this.c=Math.min(1,(this.c||0)+dt*1.9);this.mx=0;this.lost=0;this.hold=0;return null}if(this.set){this.set=null;this.c=0;this.arm=false}}if(air){this.set=null;if(m>.7&&this.arm){this.hold+=dt;if(this.hold>.07&&!this.gb){this.gb=true;return{grab:dirOf(x,-y)}}}else{this.hold=0;if(this.gb&&m<.4){this.gb=false;return{ungrab:true}}}return null}
  if(this.gb){this.gb=false}this.hold=0;
  if(!this.set){if(this.arm&&Math.abs(y)>.6&&Math.abs(x)<.62){this.set=y>0?'tail':'nose';this.c=0;this.mx=0;this.lost=0;this.sd=0}else if(this.arm&&Math.abs(x)>.82&&Math.abs(y)<.4){if((this.sd=(this.sd||0)+dt)>.09){this.sd=0;this.arm=false;return{plant:x<0?'nc':'bone'}}}else this.sd=0;return null}
  const s=this.set==='tail'?1:-1,yy=y*s;if(yy>.5){this.c=Math.min(1,this.c+dt*1.9);this.mx=0;this.lost=0;return null}
  if(Math.abs(yy)<=.5&&Math.abs(x)>Math.abs(this.mx))this.mx=x;this.lost+=dt;
  if(yy<-.42||yy<.1&&Math.abs(x)>.86){const a=this.mx,e=x,side=Math.abs(a)>.66;let k;if(side&&yy<-.42&&yy>=-.72&&!(Math.abs(e)>.36&&Math.sign(e)!==Math.sign(a)))return null;/* still deciding: straight up, or across? */if(side&&yy<-.42&&Math.abs(e)<.38)k=a<0?'shove':'imp';else if(side&&yy<-.42&&Math.sign(e)!==Math.sign(a))k=a<0?'laser':'tre';else if(e<-.36)k=side&&yy>-.42?'varial':'kick';else if(e>.36)k=side&&yy>-.42?'vheel':'heel';else k='ollie';const r={pop:k,c:this.c,nollie:this.set==='nose'};this.set=null;this.arm=false;return r}
  if(this.lost>.3||m<.18&&this.lost>.1){this.set=null}return null}}
/* ---- replays: a light copy of everything the picture needs, and a blend between two copies ---- */
const KEEP=['x','y','z','h','st','sw','crouch','rot','rv','land','hard','lean','pushing','push','popT','nollie','t'],SUB=['man','gr','vert','trick','grab','bail','wr','lip','nc'];
function snap(s){const o={v:s.v.slice(),n:s.n.slice(),j:s.I.jump};for(const k of KEEP)o[k]=s[k];for(const k of SUB)o[k]=s[k]?Object.assign({},s[k]):null;return o}
function blend(a,b,k){const o=Object.assign({},a,{I:{jump:a.j},speed(){return hyp(...this.v)}});if(b&&hyp(b.x-a.x,b.y-a.y,b.z-a.z)<1.2){const L=(p,q)=>p+(q-p)*k;o.v=a.v.map((q,i)=>L(q,b.v[i]));if(a.st===b.st){o.n=a.n.map((q,i)=>L(q,b.n[i]));for(const q of['rot','crouch','lean','push','popT','land'])if(b[q]>=a[q]||q==='rot'||q==='crouch'||q==='lean')o[q]=L(a[q]||0,b[q]||0);for(const q of SUB)if(a[q]&&b[q]&&b[q].t>=a[q].t){o[q]=Object.assign({},a[q],{t:L(a[q].t,b[q].t)});if(a[q].b!=null&&typeof a[q].b==='number')o[q].b=L(a[q].b,b[q].b)}}for(const q of['x','y','z'])o[q]=L(a[q],b[q]);let d=(b.h-a.h)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;o.h=Math.abs(d)<1?a.h+d*k:a.h}return o}
/* ---- a rival who does one named flat-ground trick: '180 Kickflip', 'Boneless', 'Melon'... ---- */
function planOf(name){const all=String(name).replace(/^Nollie /,''),r=planAs(all,0);if(r)return r;const m=all.match(/^(\d+)(?: |$)/);if(!m||+m[1]%180)return null;const n=all.slice(m[0].length),spin=+m[1]/180;return n?planAs(n,spin):{spin}}
function planAs(n,spin){for(const k in NC)if(NC[k][0]===n)return{spin,nc:k};if(n==='Boneless')return{spin,bone:1};for(const k in GRAB)if(GRAB[k][0]===n)return{spin,grab:k};for(const f of[...Object.values(FLIP),...Object.values(FLIP2)])if(f[0]===n)return{spin,flip:f};return null}
class Rival{constructor(P,name,ok,o={}){this.p=planOf(name);this.ok=ok;this.name=name;this.done=null;this.t=0;this.s=new Skater(P,{stat:{speed:6,air:9,spin:10,balance:9},rnd:o.rnd,on:(k,v)=>{if(k==='land'&&this.t>.6&&this.done==null){if(!this.ok)this.s.fall(['Lost it at the end','Feet slipped','Board shot out'][Math.floor(this.s.rnd()*3)]);this.hit=true}if(k==='bail')this.hit=true;o.on&&o.on(k,v)}});const f=P.flat;this.s.bare=1;this.s.reset(f);this.s.v=[Math.sin(f[2])*5.2,0,Math.cos(f[2])*5.2];this.s.auto=0}
 step(dt){const s=this.s,p=this.p;this.t+=dt;const T=this.t;if(s.st==='ride'&&!this.hit){if(p.nc||p.bone){if(T>.5&&!this.go){this.go=1;const d={c:[0,0],n:[0,1],s:[0,-.45],w:[-1,0],e:[1,0]}[p.nc||'c'];s.steer(...d);s.press(p.bone?'grab':'flip');s.steer(0,0)}}else if(T>.3&&!s.I.jump&&!this.go){this.go=1;s.jumpDown()}else if(this.go===1&&T>.86){this.go=2;s.jumpUp()}}
  if(s.st==='air'){const g=s.W.at(s.x,s.z).y,h=s.y-g,left=(s.v[1]+Math.sqrt(Math.max(0,s.v[1]**2+2*G*h)))/G;if(s.air>.05&&!this.did){this.did=1;if(p.flip)s.press('flip',{f:p.flip});if(p.grab)s.press('grab',p.grab)}if(s.grab&&left<.22)s.press('ungrab');const e=p.spin*PI-s.rot;s.steer(p.spin?-cl(e*2.6-s.rv*.12,-1,1):0,0)}else s.steer(0,0);
  s.step(dt);if(this.hit){this.w=(this.w||0)+dt;if(this.w>1.25)this.done=this.ok?1:0}return this.done}}
root.SkateCore={FLIP2,snap,blend,planOf,Rival,LIP,NC,World,Skater,Flick,PARKS,DIR,FLIP,GRAB,GRIND,FLK,SPEC,STAT0,G,TUNE,BASE,setG(v){G=v},dirOf};
if(typeof module!=='undefined')module.exports=root.SkateCore;
})(typeof window!=='undefined'?window:globalThis);
