/* PetLife: the rules for a family of pets. No drawing, no DOM: vet visits, shows, litters, growing up.
   A pet is {sp,br,pers,name,bond,hunger,clean,fun,tricks,tp,acc} as always, plus, only when needed:
   gr 0..100 (still growing; missing = grown), c1,c2 (a mixed coat), mk (its pattern), mix (the other breed), sick (what's wrong), vx (last vet visit, ms) */
(function(root){'use strict';
const cl=(a,b,x)=>Math.max(a,Math.min(b,x)),isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),HEX=/^#[0-9a-f]{6}$/i,MK=['plain','spots','patches','stripes','socks','points','saddle','mask','back'];
const MAX=6;
/* what's wrong, what you notice, where to look (the first is right), what the vet does */
const ILL={
 paw:['A sore paw','keeps lifting one front paw',['Check the paw','Look in the ears','Listen to the tummy'],'A tiny splinter. Out in one second.'],
 ear:['An itchy ear','keeps tilting and shaking {h} head',['Look in the ears','Check the paws','Look at the teeth'],'A few drops, twice a day. Smells like pears.'],
 tum:['A tummy ache','left half of breakfast in the bowl',['Listen to the tummy','Check the eyes','Look at the paws'],'Somebody ate a sock. Rice and rest.'],
 cold:['The sniffles','sneezes in threes, then looks surprised',['Listen to the chest','Check the tail','Look at the paws'],'Warm blanket, extra naps. Doctor’s orders.'],
 tooth:['A sore tooth','chews on one side only',['Look at the teeth','Look in the ears','Listen to the chest'],'A good cleaning and a softer toy.'],
 itch:['Itchy skin','scratches the same spot over and over',['Look under the fur','Listen to the tummy','Look at the teeth'],'Oat bath. Everybody in the room got wet.']};
/* how to keep each kind of pet calm; index = personality. The rest are offered as wrong turns */
const CALM=['Bring out the squeaky toy','Hold them close','Let them sniff the tools first','A treat, then another treat','Slow, quiet, no hurry','Tell them they’re the brave one'];
/* the show ladder never ends */
const SHOWS=['Block Party Pet Show','Paws in the Park','Borough Best in Show','The City Classic','Coast to Coast','The Grand Tail'];
const showName=c=>c<SHOWS.length?SHOWS[c]:SHOWS[SHOWS.length-1]+' ★'+(c-SHOWS.length+1);
const TOUCH=[['A bouncy blow-dry','play'],['A slow brush, a hundred strokes','groom'],['Perfect posture practice','train'],['A shiny coat snack','feed'],['A nap right before','Sleepy'],['A pep talk in the mirror','Brave']];
const RIV=[['Duchess','Mr. Peabody'],['Meatball','Auntie Bev'],['Sir Barksalot','the twins'],['Noodle','a very serious child'],['Princess Potato','Big Lou'],['Captain Fluff','a retired sailor'],['Tax Refund','an accountant'],['Beyond Reasonable Trout','a judge, on vacation'],['Gravy','the deli guy'],['Olive Garden','somebody’s nonna'],['Subwoofer','a DJ'],['Lady Marmalade','the choir'],['Kevin','also Kevin'],['Zamboni','a hockey dad'],['Crouton','a chef'],['Professor Beans','a grad student']];
function rivals(c,r){const R=r||Math.random,P=RIV.map(x=>[R(),x]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);return P.map(([n,o])=>({n,o,s:Math.round(cl(20,96,52+Math.min(30,c*5)+(R()-.5)*24))}))}
const lookPts=(p,i)=>Math.round(cl(0,30,(p.clean||0)*.17+(p.acc?4:0)+Math.min(4,(p.bond||0)/20)+(good(p,i)?6:2)));
const PK=['play','groom','train','feed','Sleepy','Brave'];
const good=(p,i)=>PK.indexOf(TOUCH[i][1])===(p.pers|0);
const trickOdds=(p,i)=>cl(.35,.97,.62+(Math.max(0,(p.tricks|0)-1-i))*.06+Math.min(.18,(p.bond||0)/500)+(p.fun>50?.05:-.05)-i*.035);
const trickPts=(i,ok)=>Math.round(ok?14+i*2.6:6+i*.8);
const runPts=(ok,n)=>Math.round(40*ok/Math.max(1,n));
/* what a pet would manage alone on the course, for the quick version */
const autoRun=(p,n,r)=>{const R=r||Math.random;let k=0;const o=cl(.45,.9,.5+(p.bond||0)/300+(p.fun>50?.1:0)+(p.gr!=null?-.1:0));for(let i=0;i<n;i++)if(R()<o)k++;return k};
function rank(me,riv){const L=riv.concat([{me:1,s:me}]).sort((a,b)=>b.s-a.s||(a.me?-1:1));return{list:L,place:L.findIndex(x=>x.me)+1}}
const prize=(c,pl)=>[9,5,3,1][pl-1]*(1+.15*Math.min(20,c));
/* growing up: care counts most, time does the rest */
const stage=p=>p.gr==null?2:p.gr<45?0:1,size=p=>p.gr==null?1:.5+.5*cl(0,100,p.gr)/100,STAGE=['Baby','Young','Grown up'];
function grow(p,n){if(p.gr==null)return false;const a=stage(p);p.gr+=n;if(p.gr>=100){delete p.gr;return true}return stage(p)!==a}
/* a coat from both sides */
const mixHex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function baby(a,b,ca,cb,r){const R=r||Math.random,A=R()<.5,shape=A?a:b,o=A?b:a,ps=R()<.7?(R()<.5?a.pers:b.pers):Math.floor(R()*6);let c1=R()<.6?(A?ca:cb)[0]:R()<.6?(A?cb:ca)[0]:mixHex(ca[0],cb[0],.5),c2=R()<.5?ca[1]:cb[1];if(c1.toLowerCase()===c2.toLowerCase())c2=c1.toLowerCase()==='#ffffff'?ca[0].toLowerCase()==='#ffffff'?cb[0]:ca[0]:'#ffffff';if(c1.toLowerCase()===c2.toLowerCase())c2='#8a6a5a';const x={sp:a.sp,br:shape.br|0,pers:ps|0,c1,c2,gr:0};if((o.br|0)!==(shape.br|0))x.mix=o.br|0;const k=R();if(k<.3)x.mk=MK[Math.floor(R()*5)];else if(o.mk&&k<.6)x.mk=o.mk;else if(shape.mk)x.mk=shape.mk;return x}
const litter=(a,b,ca,cb,r)=>{const R=r||Math.random,n=1+Math.floor(R()*3)+(a.sp==='bunny'||a.sp==='hamster'?1:0);return Array.from({length:n},()=>baby(a,b,ca,cb,R))};
const NAMES=['Biscuit','Mochi','Pepper','Luna','Waffles','Nugget','Pickles','Olive','Bean','Cookie','Churro','Peaches','Dumpling','Ziggy','Tofu','Clover','Pretzel','Maple','Gizmo','Fig','Paprika','Moose','Sesame','Juniper','Bagel','Ravioli','Domino','Poppy'];
function newPet(x,name,now){return Object.assign({bond:0,hunger:90,clean:90,fun:90,tricks:0,tp:0,acc:0,t:now,bondLv:0},x,{name})}
function fixPet(p){if(!isO(p)||typeof p.sp!=='string')return null;for(const[k,d]of[['br',0],['pers',0],['bond',0],['hunger',60],['clean',60],['fun',60],['tricks',0],['tp',0],['acc',0]])if(!isFinite(p[k])||p[k]==null)p[k]=d;p.pers=cl(0,5,p.pers|0);if(typeof p.name!=='string')p.name='Biscuit';if(p.gr!=null&&!isFinite(p.gr))delete p.gr;for(const k of['c1','c2'])if(p[k]!=null&&!HEX.test(p[k]))delete p[k];if(p.mk!=null&&!MK.includes(p.mk))delete p.mk;if(p.sick!=null&&!ILL[p.sick])delete p.sick;return p}
const fresh=()=>({cl:0,rib:[],n:0,vet:0,lit:null,nest:[],out:[],cd:0});
function fix(s){s=Object.assign(fresh(),isO(s)?s:{});for(const k of['rib','nest','out'])if(!Array.isArray(s[k]))s[k]=[];s.rib=s.rib.filter(isO).slice(-60);s.out=s.out.filter(isO).slice(-40);s.nest=s.nest.map(fixPet).filter(Boolean).slice(0,6);for(const k of['cl','n','vet','cd'])s[k]=Math.max(0,+s[k]||0);if(s.lit&&(!isO(s.lit)||!isFinite(s.lit.t)||!fixPet(s.lit.a)||!fixPet(s.lit.b)))s.lit=null;return s}
/* chance per second of catching something: rare, rarer after a checkup, likelier when nobody is looking after them */
const risk=(p,now)=>p.sick||now-(p.vx||0)<72e6?0:((p.hunger+p.clean+p.fun)/3<25?1/2700:1/14400);
const API={MAX,ILL,CALM,TOUCH,SHOWS,showName,rivals,lookPts,good,trickOdds,trickPts,runPts,autoRun,rank,prize,stage,size,STAGE,grow,mixHex,baby,litter,NAMES,newPet,fixPet,fresh,fix,risk,HEX};
root.PetLife=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
