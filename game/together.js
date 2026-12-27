/* Together: being on the same street as your friends, live.
   Everyone keeps one small note online that only they can write: which street they're on, the steps they
   just took, what they said and the move they made. Friends read each other's notes and play the steps
   back a moment later, so people walk instead of jumping. Notes are written only when something happens,
   and read quickly only when a friend is on your street, which keeps it inside the free online plan.
   No game rules here: game.js decides what a high five is worth. */
(function(root){
'use strict';
const FAST=1100,BEAT=20000,GONE=46000,LAG=1700,MAXR=14000,MAXW=6000;
const POSES=['idle','walk','run','sit_chat','cheer','wave','nod','dance','arms_crossed','shrug'];
const num=(x,a,b,d)=>typeof x==='number'&&isFinite(x)?Math.max(a,Math.min(b,x)):d;
const txt=(x,n)=>typeof x==='string'?x.slice(0,n):'';
/* a trail is [[ms, x, z, facing], …], newest last; ms count from the first step in the note */
function cleanTrail(t){const o=[];if(!Array.isArray(t))return o;let last=-1;for(const q of t.slice(-40)){if(!Array.isArray(q))continue;const ms=num(q[0],0,60000,null),x=num(q[1],-90,90,null),z=num(q[2],-90,90,null);if(ms==null||x==null||z==null||ms<last)continue;last=ms;o.push([ms,x,z,num(q[3],-7,7,0)])}return o}
function read(d){if(!d||typeof d!=='object')return null;const j=(s,f)=>{try{return JSON.parse(s,root.FableSocial&&FableSocial.plain)}catch(e){return f}};
 return{q:num(d.q,0,1e9,0),s:txt(d.s,24),n:txt(d.n,18)||'A friend',t0:num(d.t0,0,1e14,0),tr:cleanTrail(j(d.tr||'[]',[])),mi:Number.isInteger(d.mi)&&d.mi>=0&&d.mi<60?d.mi:null,w:j(d.w||'{}',{}),l:j(d.l||'null',null),c:txt(d.c,90),ci:num(d.ci,0,1e9,0),e:POSES.includes(d.e)?d.e:'',ei:num(d.ei,0,1e9,0),to:txt(d.to,60),k:txt(d.k,12),at:num(d.at,0,1e14,0)}}
/* one friend, played back */
function Mate(uid){return{uid,s:'',n:'',Q:[],off:null,x:0,z:0,f:0,sp:0,on:false,ev:[],ci:null,ei:null,q:-1,look:0}}
function feed(m,d,now,age){const fresh=age<GONE,was=m.on;m.on=fresh&&!!d.s;m.age=age;if(!m.on){m.s='';m.Q=[];m.q=d.q;m.ci=d.ci;m.ei=d.ei;return m}
 m.n=d.n;const lk=JSON.stringify([d.mi,d.w,d.l]);if(lk!==m.lk){m.lk=lk;m.mi=d.mi;m.w=d.w;m.l=d.l;m.look++}
 if(d.s!==m.s){m.s=d.s;m.Q=[];m.off=null;m.set=false}
 if(d.q!==m.q||!m.set&&!m.Q.length){m.q=d.q;if(d.tr.length){const base=d.t0,end=base+d.tr[d.tr.length-1][0],o=now-end;/* their clock against ours: the quickest note so far is the truest */
   m.off=m.off==null||Math.abs(o-m.off)>8000?o:Math.min(m.off+15,o);
   if(!m.set){const l=d.tr[d.tr.length-1];m.x=l[1];m.z=l[2];m.f=l[3];m.set=true;m.Q=[[base+l[0],l[1],l[2],l[3]]]}
   else{const lt=m.Q.length?m.Q[m.Q.length-1][0]:0;for(const q of d.tr){const T=base+q[0];if(T>lt)m.Q.push([T,q[1],q[2],q[3]])}if(m.Q.length>160)m.Q.splice(0,m.Q.length-160)}}}
 /* words and moves count once, and never the ones from before you met */
 if(m.ci==null||!was){m.ci=d.ci;m.ei=d.ei;if(d.at&&age<9000&&d.c&&!was&&d.ci)m.ev.push({t:'say',c:d.c})}
 else{if(d.ci!==m.ci){m.ci=d.ci;if(d.c)m.ev.push({t:'say',c:d.c})}if(d.ei!==m.ei){m.ei=d.ei;m.ev.push({t:'move',e:d.e,to:d.to,k:d.k})}}
 return m}
function play(m,now,dt){if(!m.set||m.off==null)return;const T=now-m.off-LAG,Q=m.Q;while(Q.length>2&&Q[1][0]<=T)Q.shift();let x=m.x,z=m.z,f=m.f;
 if(Q.length){const a=Q[0],b=Q[1];if(b&&T>a[0]){const k=Math.min(1,(T-a[0])/Math.max(1,b[0]-a[0]));if(Math.hypot(b[1]-a[1],b[2]-a[2])>7){x=k<1?a[1]:b[1];z=k<1?a[2]:b[2];f=b[3]}else{x=a[1]+(b[1]-a[1])*k;z=a[2]+(b[2]-a[2])*k;f=a[3]+Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]))*k}}else{x=a[1];z=a[2];f=a[3]}}
 const far=Math.hypot(x-m.x,z-m.z)>4;let e=dt>0&&!far?1-Math.exp(-dt*12):1;/* after a slow note they catch up at a brisk walk (or half again their own pace), never a sprint */if(dt>0&&!far){const a=Q[0],b=Q[1],own=a&&b?Math.hypot(b[1]-a[1],b[2]-a[2])/Math.max(.05,(b[0]-a[0])/1000):0,top=Math.max(4.8,own*1.5)*dt,g=Math.hypot(x-m.x,z-m.z)*e;if(g>top)e*=top/g}const ox=m.x,oz=m.z;m.x+=(x-m.x)*e;m.z+=(z-m.z)*e;m.f+=Math.atan2(Math.sin(f-m.f),Math.cos(f-m.f))*(dt>0?1-Math.exp(-dt*10):1);
 if(dt>0){const v=far?0:Math.hypot(m.x-ox,m.z-oz)/dt;m.sp+=(v-m.sp)*(1-Math.exp(-dt*9))}}
/* your own steps, noted down as you go: straight, steady walking needs few points */
function Me(){return{B:[],l:null,q:0,ci:0,ei:0,c:'',e:'',to:'',k:'',dirty:true,sent:0,s:''}}
function note(me,s,x,z,f,now){if(s!==me.s){me.s=s;me.B=[];me.l=null;me.dirty=true}const l=me.l,mv=!l||Math.hypot(x-l[1],z-l[2])>.03||Math.abs(Math.atan2(Math.sin(f-l[3]),Math.cos(f-l[3])))>.12;
 if(!mv){me.still=[now,x,z,f];return}if(l&&now-l[0]<240)return;
 /* where you stood until this moment, so friends don't see you drift off early */if(me.still&&l&&me.still[0]-l[0]>400)me.B.push(me.still);me.still=null;me.l=[now,x,z,f];me.B.push(me.l);if(me.B.length>36)me.B.shift();me.dirty=true}
function pack(me,o,now){const B=me.B.length?me.B:me.l?[[now,me.l[1],me.l[2],me.l[3]]]:[],t0=B.length?B[0][0]:now,r=v=>Math.round(v*100)/100;
 return{q:me.q+1,s:me.s,n:o.n,t0:Math.round(t0),tr:JSON.stringify(B.map(q=>[Math.round(q[0]-t0),r(q[1]),r(q[2]),r(Math.atan2(Math.sin(q[3]),Math.cos(q[3])))])),mi:o.mi==null?-1:o.mi,w:o.w||'{}',l:o.l||'null',c:me.c,ci:me.ci,e:me.e,ei:me.ei,to:me.to,k:me.k,at:Math.round(now)}}

const TG={FAST,BEAT,GONE,LAG,POSES,read,Mate,feed,play,Me,note,pack,
 me:Me(),M:{},err:0,busyW:false,busyR:{},rd:{},used:{d:'',r:0,w:0},
 _use(k){const d=new Date().toISOString().slice(0,10);if(this.used.d!==d)this.used={d,r:0,w:0};this.used[k]++;return this.used[k]},
 /* near the day's free allowance everything slows down instead of stopping */
 _slow(){const u=this.used;return u.r>MAXR||u.w>MAXW?6:1},
 say(c){this.me.c=String(c).slice(0,90);this.me.ci=(this.me.ci+1)%1e9;this.me.dirty=true;this.me.now=1},
 move(e,to,k){this.me.e=e;this.me.to=to||'';this.me.k=k||'';this.me.ei=(this.me.ei+1)%1e9;this.me.dirty=true;this.me.now=1},
 same(){return Object.values(this.M).filter(m=>m.on&&m.s&&m.s===this.me.s&&m.s!=='x')},
 online(){return Object.values(this.M).filter(m=>m.on)},
 /* call often: sends and reads only when it's time to */
 tick(o){const now=Date.now(),SO=root.FableSocial;if(!SO||now<this.err)return;const same=this.same().length>0,sl=this._slow();
  if(o.out&&!this.busyW){const me=this.me,gap=now-me.sent,due=me.s!==me.ss?gap>900:me.now?gap>450:same?me.dirty&&gap>FAST*sl:gap>BEAT*.75;
   if(due||gap>BEAT){const d=pack(me,o,now),n=me.B.length;me.q=d.q;me.ss=me.s;me.dirty=false;me.now=0;me.sent=now;this.busyW=true;this._use('w');
    SO.liveSet(d).then(()=>{me.B.splice(0,n)}).catch(e=>this._fail(e)).finally(()=>{this.busyW=false})}}
  const K=o.keys||{},F=o.friends.filter(u=>K[u]).slice(0,30);for(const k in this.M)if(!F.includes(k))delete this.M[k];let j=0;
  for(const u of F){const m=this.M[u],every=o.out?(m&&m.on?(m.s===this.me.s?FAST*sl:7000):15000+F.length*1500):o.slow||20000;if(this.busyR[u]||now-(this.rd[u]||0)<every||j>5)continue;j++;this.rd[u]=now;this.busyR[u]=true;this._use('r');
   SO.liveGet(u,K[u]).then(r=>{if(!r)return;const d=read(r.d);if(d){const q=this.M[u]||(this.M[u]=Mate(u));feed(q,d,Date.now(),r.age)}}).catch(e=>this._fail(e)).finally(()=>{this.busyR[u]=false})}},
 _fail(e){this.err=Date.now()+(e&&(e.status===429||e.status===403)?90000:8000);this.why=e&&e.status||0},
 leave(){const SO=root.FableSocial,me=this.me;const was=me.ss;Object.assign(me,{s:'',ss:'',B:[],l:null,still:null,c:'',e:'',sent:0,dirty:true});if(SO&&was)SO.liveDel().catch(()=>{})}};
root.Together=TG;if(typeof module!=='undefined')module.exports=TG;
})(typeof window!=='undefined'?window:globalThis);
