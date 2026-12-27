/* Chapters: a text life simulation for Fable Project.
   Pure rules and data, no screen code. The UI lives in game.js ("chapters" section).
   A life is one plain JSON object, so it saves inside the main save (S.lsim.cur).
   Works in the browser (window.LifeSim) and in Node (require) for tests. */
(function(root){
'use strict';

/* ---------- random numbers: seeded, stored in the life so a reload continues the same way ---------- */
function rnd(s){let t=(s.rs=(s.rs+0x6D2B79F5)>>>0);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const ri=(s,n)=>Math.floor(rnd(s)*n);
const pick=(s,a)=>a[ri(s,a.length)];
const chance=(s,p)=>rnd(s)<p;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=n=>(n<0?'-':'')+'ƒ'+Math.round(Math.abs(n)).toLocaleString('en-US');

/* ---------- setup data ---------- */
const GENDERS=['Woman','Man','Non-binary'];
const BACKGROUNDS=[
 {k:'harbor',n:'Harbor town',d:'Salt air, ferry horns, everyone knows your name.',fx:{health:3,happy:3}},
 {k:'city',n:'Big city',d:'Busy streets, late trains, a hundred things to do.',fx:{social:6}},
 {k:'farm',n:'Farm country',d:'Early mornings, wide skies, hard work.',fx:{health:6}},
 {k:'mountain',n:'Mountain village',d:'Quiet, snowy winters and a tiny school.',fx:{happy:6}},
 {k:'suburb',n:'Suburbs',d:'Cul-de-sacs, a good library and soccer on Saturdays.',fx:{smarts:6}}];
const WEALTH=[
 {k:'tight',n:'Money is tight',d:'Your family makes it work, barely.',help:.1,allow:5},
 {k:'okay',n:'Comfortable',d:'Not rich, never hungry.',help:.5,allow:20},
 {k:'rich',n:'Well-off',d:'A big house and bigger expectations.',help:1,allow:60}];
const TRAITS={
 curious:{n:'Curious',d:'Learns faster from books and school.'},
 kind:{n:'Kind',d:'Makes friends easily; people remember it.'},
 bold:{n:'Bold',d:'Risky choices work out more often.'},
 easygoing:{n:'Easygoing',d:'Bad days hit a little softer.'},
 driven:{n:'Driven',d:'Gets ahead at work faster.'},
 creative:{n:'Creative',d:'Better at art and music; gets ideas.'},
 athletic:{n:'Athletic',d:'Exercise does more; tends to stay healthy.'},
 frugal:{n:'Frugal',d:'Spends less on living costs.'},
 anxious:{n:'Anxious',d:'Worries more, but studies hard.'},
 charming:{n:'Charming',d:'Better luck in love and interviews.'}};
const NAMES={f:['Ada','Bea','Cleo','Dara','Edie','Fern','Gia','Hana','Iris','June','Kira','Lena','Mira','Nell','Opal','Pia','Rue','Suki','Tova','Wren','Yara','Zia','Alma','Bryn','Coral','Dina','Esme','Faye','Greta','Ines'],
 m:['Abe','Bram','Cal','Dev','Eli','Finn','Gus','Hal','Ivo','Jem','Kai','Lars','Milo','Nico','Otis','Pax','Rafe','Sol','Teo','Vic','Wes','Yuri','Zane','Arlo','Beck','Cyrus','Dane','Ezra','Femi','Gil'],
 n:['Ash','Briar','Cass','Dell','Ellis','Fen','Indy','Jules','Kit','Lake','Marlo','Noor','Onyx','Pim','Quill','Remy','Sage','Tam','Vale','Wynn']};
const SURN=['Ashby','Brook','Calder','Dunmore','Ellery','Fairley','Garrow','Holt','Ingram','Juniper','Kestrel','Larkin','Merrow','Northey','Oakes','Pell','Quarry','Rook','Selby','Thorne','Underhill','Vance','Whitlow','Yardley'];
const nameFor=(s,g)=>pick(s,g==='m'?NAMES.m:g==='f'?NAMES.f:pick(s,[NAMES.f,NAMES.m,NAMES.n]));

const MAJORS=[
 {k:'cs',n:'Computer science'},{k:'nursing',n:'Nursing'},{k:'edu',n:'Education'},{k:'biz',n:'Business'},
 {k:'arts',n:'Fine arts'},{k:'eng',n:'Engineering'},{k:'bio',n:'Biology'},{k:'lit',n:'Literature'}];
const GRAD=[
 {k:'med',n:'Medical school',yrs:4,need:s=>hasDeg(s,'bio')||hasDeg(s,'nursing'),min:70,why:'Needs a biology or nursing degree'},
 {k:'law',n:'Law school',yrs:3,need:s=>s.edu.deg.length>0,min:60,why:'Needs a college degree'},
 {k:'ma',n:"Master's degree",yrs:2,need:s=>s.edu.deg.length>0,min:50,why:'Needs a college degree'}];
const TUITION=11000,GRAD_TUITION=16000;

/* req: '' none, 'hs' high school, 'deg' any degree, 'deg:x' that degree, 'grad:x' that graduate program */
const JOBS=[
 {k:'paper',n:'Paper route',part:1,minAge:12,maxAge:17,req:'',sal:1800},
 {k:'scoop',n:'Ice cream scooper',part:1,minAge:14,maxAge:22,req:'',sal:4200},
 {k:'shelf',n:'Library page',part:1,minAge:14,maxAge:22,req:'',sal:3800,sm:45},
 {k:'cashier',n:'Cashier',req:'',sal:24000},{k:'cook',n:'Line cook',req:'',sal:28000},
 {k:'ware',n:'Warehouse worker',req:'',sal:31000,hp:45},{k:'barista',n:'Barista',req:'',sal:25000},
 {k:'recep',n:'Receptionist',req:'hs',sal:33000,so:40},{k:'elec',n:'Electrician apprentice',req:'hs',sal:39000,sm:40},
 {k:'driver',n:'Delivery driver',req:'hs',sal:36000,flag:'license'},{k:'baker',n:'Baker',req:'hs',sal:34000},
 {k:'dev',n:'Software developer',req:'deg:cs',sal:92000,sm:60},{k:'nurse',n:'Nurse',req:'deg:nursing',sal:71000},
 {k:'teacher',n:'Teacher',req:'deg:edu',sal:52000},{k:'acct',n:'Accountant',req:'deg:biz',sal:66000,sm:50},
 {k:'design',n:'Graphic designer',req:'deg:arts',sal:54000},{k:'engr',n:'Engineer',req:'deg:eng',sal:86000,sm:60},
 {k:'lab',n:'Lab researcher',req:'deg:bio',sal:58000,sm:55},{k:'editor',n:'Book editor',req:'deg:lit',sal:50000},
 {k:'manager',n:'Office manager',req:'deg',sal:61000,so:50},
 {k:'doctor',n:'Doctor',req:'grad:med',sal:210000,sm:65},{k:'lawyer',n:'Lawyer',req:'grad:law',sal:140000,sm:60},
 {k:'prof',n:'Professor',req:'grad:ma',sal:88000,sm:65}];
const LEVELS=['Trainee','','Senior','Lead','Principal'];

/* ---------- small state helpers ---------- */
const hasDeg=(s,k)=>s.edu.deg.includes(k);
const has=(s,k)=>!!s.flags[k];
const trait=(s,k)=>s.traits.includes(k);
const alive=p=>p&&p.alive;
const people=(s,kind)=>s.people.filter(p=>p.alive&&(!kind||p.k===kind));
const partner=s=>s.people.find(p=>p.alive&&(p.k==='partner'||p.k==='spouse'));
const parents=s=>people(s).filter(p=>p.k==='mother'||p.k==='father'||p.k==='parent');
const livesAtHome=s=>s.home==='parents';
function flag(s,k,v=1){s.flags[k]=v}
function log(s,t,major){s.log.push({a:s.age,t,m:major?1:0});if(s.log.length>600)s.log.splice(0,s.log.length-600)}
/* every change goes through chg so the UI can show what just moved */
function chg(s,k,v){if(!v)return 0;let b;
 if(k==='money'){b=s.money;s.money=Math.round(s.money+v)}
 else if(k==='debt'){b=s.debt;s.debt=Math.max(0,Math.round(s.debt+v))}
 else{if(v<0&&k==='happy'){if(trait(s,'easygoing'))v*=.7;if(trait(s,'anxious'))v*=1.25}
  b=s.st[k];s.st[k]=clamp(Math.round(s.st[k]+v),0,100);v=s.st[k]-b;if(!v)return 0;
  s._fx[k]=(s._fx[k]||0)+v;return v}
 const d=(k==='money'?s.money:s.debt)-b;if(d)s._fx[k]=(s._fx[k]||0)+d;return d}
function bond(p,v){if(p)p.bond=clamp(Math.round(p.bond+v),0,100)}
function addPerson(s,o){const p=Object.assign({id:'p'+(s.nid++),alive:true,bond:50},o);s.people.push(p);return p}
const learn=s=>trait(s,'curious')?1.5:trait(s,'anxious')?1.2:1;
function canPay(s,c){return s.money>=c}
function pay(s,c){chg(s,'money',-c)}

/* ---------- create a life ---------- */
function randomSetup(seed){const s={rs:(seed>>>0)||1};const gi=ri(s,3),g=['f','m','n'][gi];const keys=Object.keys(TRAITS);const t=[];while(t.length<2){const k=pick(s,keys);if(!t.includes(k))t.push(k)}
 return{name:nameFor(s,g)+' '+pick(s,SURN),gender:gi,bg:ri(s,BACKGROUNDS.length),wealth:ri(s,3),traits:t,siblings:ri(s,3)}}
function newLife(o,seed){o=o||{};const s={v:1,rs:(seed>>>0)||((Date.now()^0x9e3779b9)>>>0),alive:true,age:0,
 name:String(o.name||'Someone').slice(0,32),gender:clamp(o.gender|0,0,2),bg:clamp(o.bg|0,0,BACKGROUNDS.length-1),wealth:clamp(o.wealth|0,0,2),
 traits:(o.traits||[]).filter(k=>TRAITS[k]).slice(0,3),st:{health:0,happy:0,smarts:0,social:0},money:0,debt:0,inv:0,
 people:[],nid:1,edu:{stage:'none',grades:60,hs:0,deg:[],col:null,grad:null,gradDone:[]},job:null,career:{years:0,best:'',last:0},
 home:'parents',houseValue:0,conds:[],flags:{},skills:{art:0,music:0,sport:0},used:{},seen:{},recent:[],pending:null,log:[],_fx:{},
 happySum:0,years:0,cause:'',born:new Date().getFullYear()};
 const B=BACKGROUNDS[s.bg];
 s.st.health=clamp(78+ri(s,15)+(trait(s,'athletic')?6:0),0,100);s.st.happy=clamp(60+ri(s,20),0,100);s.st.smarts=clamp(35+ri(s,30)+(trait(s,'curious')?8:0),0,100);s.st.social=clamp(35+ri(s,30)+(trait(s,'charming')||trait(s,'kind')?8:0),0,100);
 for(const k in B.fx)s.st[k]=clamp(s.st[k]+B.fx[k],0,100);
 const sur=s.name.split(' ').slice(1).join(' ')||pick(s,SURN);
 addPerson(s,{k:'mother',n:nameFor(s,'f')+' '+sur,age:24+ri(s,14),bond:60+ri(s,30)});
 addPerson(s,{k:'father',n:nameFor(s,'m')+' '+sur,age:25+ri(s,15),bond:55+ri(s,30)});
 const sib=o.siblings==null?ri(s,3):clamp(o.siblings|0,0,3);
 for(let i=0;i<sib;i++){const g=pick(s,['f','m','n']);addPerson(s,{k:'sibling',n:nameFor(s,g),g,age:Math.max(0,ri(s,9)-(i?0:3)),bond:50+ri(s,30)})}
 s._fx={};
 log(s,`You were born in ${B.n.toLowerCase()} to ${s.people[0].n.split(' ')[0]} and ${s.people[1].n.split(' ')[0]}. ${WEALTH[s.wealth].d}`,1);
 if(sib)log(s,`You have ${sib===1?'a sibling':sib+' siblings'}: ${people(s,'sibling').map(p=>p.n).join(', ')}.`);
 return s}

/* ---------- labels ---------- */
function stage(s){const a=s.age;if(!s.alive)return'Remembered';if(a<3)return'Baby';if(a<5)return'Toddler';if(a<13)return'Kid';if(a<18)return'Teen';if(a<30)return'Young adult';if(a<60)return'Adult';return'Elder'}
function jobTitle(j){if(!j)return'';if(j.retired)return'Retired';const l=LEVELS[Math.min(j.lvl,4)];return(l?l+' ':'')+j.n.toLowerCase().replace(/^./,c=>c.toUpperCase())}
function eduLabel(s){const e=s.edu;if(e.grad)return GRAD.find(g=>g.k===e.grad.k).n+`, year ${e.grad.y}`;if(e.col)return MAJORS.find(m=>m.k===e.col.k).n+` student, year ${e.col.y}`;
 if(e.stage==='primary')return'Primary school';if(e.stage==='middle')return'Middle school';if(e.stage==='high')return'High school';
 if(e.gradDone.length)return GRAD.find(g=>g.k===e.gradDone[e.gradDone.length-1]).n.replace(' school','')+' graduate';if(e.deg.length)return MAJORS.find(m=>m.k===e.deg[e.deg.length-1]).n+' degree';if(e.hs)return'High school diploma';return s.age<5?'Not in school yet':'No diploma'}
const netWorth=s=>s.money+s.inv+s.houseValue-s.debt;
const inSchool=s=>['primary','middle','high'].includes(s.edu.stage)||!!s.edu.col||!!s.edu.grad;
const meetsReq=(s,r)=>!r||(r==='hs'?s.edu.hs||s.edu.deg.length>0:r==='deg'?s.edu.deg.length>0:r.startsWith('deg:')?hasDeg(s,r.slice(4)):r.startsWith('grad:')?s.edu.gradDone.includes(r.slice(5)):false);
function reqText(r){if(!r)return'';if(r==='hs')return'high school diploma';if(r==='deg')return'any college degree';if(r.startsWith('deg:'))return MAJORS.find(m=>m.k===r.slice(4)).n.toLowerCase()+' degree';return GRAD.find(g=>g.k===r.slice(5)).n.toLowerCase()}
function livingCost(s){if(s.age<18||s.home==='parents')return 0;let c=s.home==='own'?5000:13000;c+=4000;if(trait(s,'frugal'))c*=.85;if(!s.job)c*=.55;return Math.round(c)}

/* ---------- actions: the things you can do this year ---------- */
/* each: id, n label, g group, when(s) shows it, cost(s) money, why(s) reason it is unavailable or '' */
const ACTIONS=[
 {id:'play',g:'Life',n:'Play outside',when:s=>s.age>=3&&s.age<13,why:()=>'',run:s=>{chg(s,'health',2+ri(s,3));chg(s,'happy',4+ri(s,4));if(chance(s,.15)){const g=pick(s,['f','m','n']);const f=addPerson(s,{k:'friend',n:nameFor(s,g),g,age:s.age,bond:45});return`You built a fort in the park and made a new friend, ${f.n}.`}return pick(s,['You raced the neighbor kids to the end of the street.','You spent the afternoon catching tadpoles.','You drew a hopscotch board that stretched down the whole block.'])}},
 {id:'study',g:'School',n:'Study hard',when:s=>inSchool(s)&&s.age>=6,why:()=>'',run:s=>{chg(s,'smarts',2+Math.round(ri(s,3)*learn(s)));s.edu.grades=clamp(s.edu.grades+5+ri(s,5),0,100);chg(s,'happy',-1-ri(s,2));return'You studied every evening this year. Your grades went up.'}},
 {id:'read',g:'Life',n:'Read a book',when:s=>s.age>=5,why:()=>'',run:s=>{chg(s,'smarts',1+Math.round((1+ri(s,2))*learn(s)));chg(s,'happy',2+ri(s,2));s.flags.books=(s.flags.books||0)+1;return pick(s,['You read a thick mystery and guessed the twist on page 300.','You read a book about the ocean and talked about whales for a week.','You finished a fantasy series in one rainy month.','You read a biography of an inventor and started a notebook of ideas.'])}},
 {id:'friends',g:'Life',n:'Hang out with friends',when:s=>s.age>=6,why:()=>'',run:s=>{chg(s,'social',2+ri(s,4));chg(s,'happy',3+ri(s,3));const fr=people(s,'friend');fr.forEach(f=>bond(f,4));if(!fr.length||chance(s,trait(s,'kind')?.35:.2)){const g=pick(s,['f','m','n']);const f=addPerson(s,{k:'friend',n:nameFor(s,g),g,age:Math.max(5,s.age+ri(s,5)-2),bond:45});return`You went out more this year and got close with ${f.n}.`}return`You spent good time with ${fr.map(f=>f.n).slice(0,3).join(', ')}.`}},
 {id:'exercise',g:'Health',n:'Exercise',when:s=>s.age>=8,why:s=>s.st.health<8?'Too unwell to exercise':'',run:s=>{const m=trait(s,'athletic')?1.5:1;chg(s,'health',Math.round((3+ri(s,4))*m));chg(s,'happy',1+ri(s,3));s.skills.sport++;return pick(s,['You took up running and finished a 10K.','You joined a climbing gym.','You swam laps three mornings a week.','You started cycling everywhere.'])}},
 {id:'doctor',g:'Health',n:'See a doctor',cost:s=>s.age<18?0:250,when:s=>s.age>=3,why:s=>s.age>=18&&!canPay(s,250)?'Costs ƒ250':'',run:s=>{if(s.age>=18)pay(s,250);let t='The doctor gave you a check-up.';if(s.conds.length){const c=s.conds[0];if(chance(s,.65)){s.conds.shift();t=`The doctor treated your ${c.n}. You're on the mend.`;chg(s,'health',6)}else t=`The doctor is still working on your ${c.n}. Come back next year.`}else chg(s,'health',2+ri(s,3));if(s.flags.ignored_scare){delete s.flags.ignored_scare;t+=' You finally got that lump checked: harmless.'}return t}},
 {id:'meditate',g:'Health',n:'Meditate',when:s=>s.age>=12,why:()=>'',run:s=>{chg(s,'happy',3+ri(s,4));chg(s,'health',1);return'You started a quiet ten minutes every morning. It helped.'}},
 {id:'art',g:'Hobbies',n:'Paint or draw',when:s=>s.age>=6,why:()=>'',run:s=>{s.skills.art+=trait(s,'creative')?2:1;chg(s,'happy',2+ri(s,3));return s.skills.art>=6?'Your paintings are getting really good. People ask to buy them.':'You filled a sketchbook this year.'}},
 {id:'music',g:'Hobbies',n:'Practice music',when:s=>s.age>=6,why:()=>'',run:s=>{s.skills.music+=trait(s,'creative')?2:1;chg(s,'happy',2+ri(s,3));chg(s,'smarts',1);return s.skills.music>=6?'You can play almost anything by ear now.':'You practiced scales until the neighbors knew them too.'}},
 {id:'teenjob',g:'Work',n:'Find a part-time job',when:s=>s.age>=12&&s.age<18&&!s.job,why:()=>'',run:s=>openings(s,true)},
 {id:'jobs',g:'Work',n:'Look for a job',when:s=>s.age>=18&&!s.job&&!s.edu.col&&!s.edu.grad,why:()=>'',run:s=>openings(s,false)},
 {id:'workhard',g:'Work',n:'Work hard',when:s=>s.job&&!s.job.retired,why:()=>'',run:s=>{s.job.perf=clamp(s.job.perf+(trait(s,'driven')?14:10)+ri(s,6),0,100);chg(s,'happy',-2);chg(s,'health',-1);return'You stayed late and took on the hard projects. Your boss noticed.'}},
 {id:'raise',g:'Work',n:'Ask for a raise',when:s=>s.job&&!s.job.retired&&!s.job.part,why:s=>s.job&&s.job.yrs<1?'Wait until you have worked a full year':'',run:s=>{const p=(s.job.perf/100)*.8+(trait(s,'charming')?.1:0);if(chance(s,p)){const r=Math.round(s.job.sal*.08);s.job.sal+=r;return`Your boss agreed. Your salary went up by ${money(r)}.`}s.job.perf=clamp(s.job.perf-8,0,100);chg(s,'happy',-3);return'Your boss said "not this year." It was awkward.'}},
 {id:'quit',g:'Work',n:'Quit your job',when:s=>s.job&&!s.job.retired,why:()=>'',run:s=>{const n=jobTitle(s.job);s.job=null;chg(s,'happy',2);return`You quit your job as ${n.toLowerCase()}.`}},
 {id:'retire',g:'Work',n:'Retire',when:s=>s.job&&!s.job.retired&&!s.job.part&&s.age>=55,why:()=>'',run:s=>{const pen=s.career.years>=10?Math.round(s.job.sal*.4):6000;const n=jobTitle(s.job);s.job={retired:1,n:'Retired',sal:pen,lvl:0,perf:0,yrs:0};log(s,`You retired after working as ${n.toLowerCase()}.`,1);chg(s,'happy',8);return`You retired. Your pension pays ${money(pen)} a year.`}},
 {id:'college',g:'School',n:'Go to college',when:s=>s.age>=17&&!s.edu.col&&!s.edu.grad&&s.edu.stage!=='high'&&s.age<60,why:s=>!s.edu.hs?'Needs a high school diploma':s.job&&!s.job.part&&!s.job.retired?'Quit your full-time job first':'',run:s=>({menu:'major'})},
 {id:'grad',g:'School',n:'Apply to graduate school',when:s=>s.edu.deg.length>0&&!s.edu.col&&!s.edu.grad&&s.age<60,why:s=>s.job&&!s.job.part&&!s.job.retired?'Quit your full-time job first':'',run:s=>({menu:'grad'})},
 {id:'dropout',g:'School',n:'Drop out',when:s=>(s.edu.stage==='high'&&s.age>=16)||!!s.edu.col||!!s.edu.grad,why:()=>'',run:s=>{let t;if(s.edu.stage==='high'){s.edu.stage='done';flag(s,'dropped_hs');t='You left high school.'}else if(s.edu.col){t=`You left college after ${s.edu.col.y-1} year${s.edu.col.y===2?'':'s'}.`;s.edu.col=null;flag(s,'dropped_col')}else{t='You left graduate school.';s.edu.grad=null}chg(s,'happy',-2);log(s,t,1);return t}},
 {id:'ged',g:'School',n:'Earn an equivalency diploma',cost:()=>300,when:s=>s.age>=18&&!s.edu.hs&&s.edu.stage!=='high',why:s=>!canPay(s,300)?'Costs ƒ300':'',run:s=>{pay(s,300);if(chance(s,.35+s.st.smarts/150)){s.edu.hs=1;log(s,'You earned your high school equivalency diploma.',1);chg(s,'happy',6);return'You passed the exam and earned your diploma.'}chg(s,'happy',-3);return"You didn't pass this time. You can try again next year."}},
 {id:'love',g:'Love',n:'Look for love',when:s=>s.age>=16&&!partner(s),why:()=>'',run:s=>dating(s)},
 {id:'adopt',g:'Love',n:'Adopt a child',cost:()=>9000,when:s=>s.age>=25&&s.age<=60,why:s=>!canPay(s,9000)?'Costs ƒ9,000':livesAtHome(s)?'Get your own place first':people(s,'child').filter(c=>c.age<18).length>=4?'Your home is full':'',run:s=>{pay(s,9000);const g=pick(s,['f','m','n']);const c=addPerson(s,{k:'child',n:nameFor(s,g),g,age:ri(s,8),bond:60});log(s,`You adopted ${c.n}, age ${c.age}.`,1);chg(s,'happy',10);return`You adopted ${c.n}. Welcome home.`}},
 {id:'moveout',g:'Home',n:'Move out',when:s=>s.age>=18&&s.home==='parents',why:()=>'',run:s=>{s.home='rent';log(s,'You moved into your own apartment.',1);chg(s,'happy',5);return`You found a small apartment. Rent and bills are about ${money(livingCost(s))} a year.`}},
 {id:'movehome',g:'Home',n:'Move back with family',when:s=>s.age>=18&&s.home==='rent',why:s=>!parents(s).length?'Your parents have passed on':parents(s).every(p=>p.bond<35)?'Your parents are not close enough to say yes':'',run:s=>{s.home='parents';chg(s,'happy',-3);return'You moved back into your old room. Cheap, a little embarrassing.'}},
 {id:'house',g:'Home',n:'Buy a small house',cost:()=>140000,when:s=>s.age>=21&&s.home!=='own',why:s=>!canPay(s,140000)?'Costs ƒ140,000':'',run:s=>{pay(s,140000);s.home='own';s.houseValue=140000;log(s,'You bought a house.',1);chg(s,'happy',10);return'You bought a little house with a crooked fence. It is all yours.'}},
 {id:'invest',g:'Money',n:'Invest some savings',when:s=>s.age>=18,why:s=>s.money<1000?'Needs at least ƒ1,000 saved':'',run:s=>{const a=Math.round(s.money*.4);pay(s,a);s.inv+=a;return`You put ${money(a)} into an index fund. It can go up or down each year.`}},
 {id:'cashout',g:'Money',n:'Cash out investments',when:s=>s.inv>0,why:()=>'',run:s=>{const a=s.inv;s.inv=0;chg(s,'money',a);return`You sold your investments for ${money(a)}.`}},
 {id:'paydebt',g:'Money',n:'Pay off debt',when:s=>s.debt>0,why:s=>s.money<=0?'No money to pay with':'',run:s=>{const a=Math.min(s.money,s.debt);pay(s,a);chg(s,'debt',-a);return s.debt?`You paid ${money(a)}. You still owe ${money(s.debt)}.`:`You paid off the last ${money(a)} of your debt. Free!`}},
 {id:'vacation',g:'Life',n:'Take a vacation',cost:()=>2500,when:s=>s.age>=18,why:s=>!canPay(s,2500)?'Costs ƒ2,500':'',run:s=>{pay(s,2500);chg(s,'happy',8+ri(s,5));chg(s,'health',2);return pick(s,['You spent a week on a quiet island with no phone signal.','You rode a night train through the mountains.','You went camping by a lake and saw the northern lights.','You toured old bookshops in a city you had always wanted to see.'])}}];
const ACT=Object.fromEntries(ACTIONS.map(a=>[a.id,a]));
function actions(s){if(!s.alive||s.pending)return[];return ACTIONS.filter(a=>a.when(s)).map(a=>{const why=s.used[a.id]?'Already done this year':a.why(s)||'';return{id:a.id,n:a.n,g:a.g,cost:a.cost?a.cost(s):0,ok:!why,why}})}
function begin(s){s._fx={}}
function result(s,text,extra){const r=Object.assign({text,fx:Object.assign({},s._fx),pending:s.pending,died:!s.alive},extra||{});s._fx={};return r}
function doAction(s,id){begin(s);const a=ACT[id];if(!a||!a.when(s))return result(s,"You can't do that right now.");if(s.pending)return result(s,'Decide on the open choice first.');
 if(s.used[id])return result(s,"You've already done that this year.");const why=a.why(s);if(why)return result(s,why);
 const out=a.run(s);if(out&&out.menu){menu(s,out.menu);return result(s,'')}
 s.used[id]=1;if(typeof out==='string'&&out){log(s,out);return result(s,out)}return result(s,'')}

/* ---------- menus reuse the choice box: job openings, majors, dating ---------- */
function openings(s,teen){const pool=JOBS.filter(j=>teen?j.part&&s.age>=j.minAge&&s.age<=j.maxAge:!j.part);const ok=pool.filter(j=>meetsReq(s,j.req)&&(!j.flag||has(s,j.flag)));
 const list=[];const src=ok.length?ok:pool;for(let i=0;i<20&&list.length<3;i++){const j=pick(s,src);if(!list.includes(j.k))list.push(j.k)}
 s.pending={id:'m_jobs',ctx:{list},menu:1};return{menu:'jobs'}}
function dating(s){const want=pick(s,['f','m','n']);const list=[0,1].map(()=>{const g=pick(s,['f','m','n',want]);return{n:nameFor(s,g)+' '+pick(s,SURN),g,age:Math.max(16,s.age+ri(s,9)-4),vibe:pick(s,['loves old movies','runs a food truck','is training for a marathon','paints murals','teaches swimming','collects vinyl records','is always reading','fixes bikes'])}});
 s.pending={id:'m_date',ctx:{list},menu:1};return{menu:'date'}}
function menu(s,k){if(k==='major')s.pending={id:'m_major',ctx:{},menu:1};else if(k==='grad')s.pending={id:'m_grad',ctx:{},menu:1}}
const MENUS={
 m_jobs:{text:(s,c)=>s.age<18?'A few places are hiring teens. Which one do you apply to?':'You found some openings. Which one do you apply to?',
  choices:(s,c)=>c.list.map(k=>{const j=JOBS.find(x=>x.k===k);const why=!meetsReq(s,j.req)?'Needs a '+reqText(j.req):j.flag&&!has(s,j.flag)?"Needs a driver's license":'';return{t:`${j.n} · ${money(j.sal)}/yr`,why,k}}),
  pick:(s,c,ch)=>{const j=JOBS.find(x=>x.k===ch.k);const fit=.45+(s.st.smarts-(j.sm||40))/150+(s.st.social-(j.so||40))/200+(trait(s,'charming')?.12:0)+(has(s,'honest')&&!has(s,'honest_paid')?.1:0)-(has(s,'record')?.15:0);
   s.used[s.age<18?'teenjob':'jobs']=1;
   if(chance(s,clamp(fit,.15,.95))){s.job={k:j.k,n:j.n,sal:j.sal,lvl:j.part?0:j.req.startsWith('grad')?1:0,perf:50,yrs:0,lyrs:0,part:j.part?1:0};if(!j.part)log(s,`You got a job as ${j.n.toLowerCase()}.`,1);chg(s,'happy',5);return`You got the job! You're now working as ${j.n.toLowerCase()} for ${money(j.sal)} a year.`}
   chg(s,'happy',-3);return`${j.n}: they went with someone else. You can try again next year.`}},
 m_major:{text:()=>`Pick a major. Tuition is ${money(TUITION)} a year. Family help, savings or student loans will cover it.`,
  choices:s=>MAJORS.map(m=>({t:m.n,k:m.k,why:hasDeg(s,m.k)?'You already have this degree':''})),
  pick:(s,c,ch)=>{s.edu.col={k:ch.k,y:1};s.used.college=1;if(s.job&&s.job.part)s.job=null;const m=MAJORS.find(x=>x.k===ch.k);log(s,`You started college, studying ${m.n.toLowerCase()}.`,1);chg(s,'happy',5);return`You moved into a dorm and started studying ${m.n.toLowerCase()}.`}},
 m_grad:{text:s=>`Graduate school costs ${money(GRAD_TUITION)} a year. Your grades are ${s.edu.grades}/100.`,
  choices:s=>GRAD.map(g=>({t:`${g.n} · ${g.yrs} years`,k:g.k,why:s.edu.gradDone.includes(g.k)?'Already finished':!g.need(s)?g.why:s.edu.grades<g.min?`Needs grades of ${g.min}+`:''})),
  pick:(s,c,ch)=>{const g=GRAD.find(x=>x.k===ch.k);s.used.grad=1;if(chance(s,.55+s.st.smarts/250)){s.edu.grad={k:g.k,y:1};log(s,`You were accepted to ${g.n.toLowerCase()}.`,1);chg(s,'happy',6);return`You were accepted to ${g.n.toLowerCase()}!`}chg(s,'happy',-4);return`${g.n} turned you down this year.`}},
 m_date:{text:()=>'A friend set up a few introductions. Who do you ask out?',
  choices:(s,c)=>c.list.map((p,i)=>({t:`${p.n}, ${p.age}, ${p.vibe}`,k:i})),
  pick:(s,c,ch)=>{const p=c.list[ch.k];s.used.love=1;const odds=.35+s.st.social/220+(trait(s,'charming')?.18:0)+(trait(s,'bold')?.06:0);
   if(chance(s,clamp(odds,.2,.9))){const q=addPerson(s,{k:'partner',n:p.n,g:p.g,age:p.age,bond:55,since:s.age});log(s,`You started dating ${q.n}.`,1);chg(s,'happy',8);return`${p.n.split(' ')[0]} said yes. You're dating now.`}
   chg(s,'happy',-4);return`${p.n.split(' ')[0]} wasn't interested. Ouch.`}}};

/* ---------- people: what you can do with each person ---------- */
function personActions(s,id){const p=s.people.find(x=>x.id===id);if(!p||!p.alive||!s.alive||s.pending)return[];const u=k=>s.used[id+':'+k]?'Already done this year':'';const L=[];
 if(s.age>=3)L.push({id:'time',n:'Spend time together',why:u('time')});
 if(['mother','father'].includes(p.k)&&s.age>=10)L.push({id:'ask',n:'Ask for money',why:u('ask')||(p.bond<30?"You're not close enough to ask":'')});
 if(p.k==='partner'){L.push({id:'propose',n:'Propose (ring ƒ1,500)',why:u('propose')||(s.age<18?'Too young':p.bond<65?'Not close enough yet':s.age-(p.since||s.age)<1?'Too soon':!canPay(s,1500)?'Costs ƒ1,500':'')});L.push({id:'breakup',n:'Break up',why:''})}
 if(p.k==='spouse'){L.push({id:'baby',n:'Try for a baby',why:u('baby')||(s.age>48?'Past the age for this':people(s,'child').filter(c=>c.age<18).length>=4?'Your home is full':'')});L.push({id:'divorce',n:'Divorce',why:''})}
 if(p.k==='child'&&p.age>=18&&s.age>=40)L.push({id:'help',n:'Ask them for help',why:u('help')||(p.bond<50?"You're not close enough":'')});
 if(p.k==='friend')L.push({id:'drift',n:'Let the friendship fade',why:''});
 return L}
function doPerson(s,id,act){begin(s);const p=s.people.find(x=>x.id===id);const ok=personActions(s,id).find(a=>a.id===act);if(!p||!ok)return result(s,"You can't do that right now.");if(ok.why)return result(s,ok.why);
 const first=p.n.split(' ')[0];let t='';
 if(act==='time'){s.used[id+':time']=1;bond(p,6+ri(s,6));chg(s,'happy',2+ri(s,3));t=pick(s,[`You and ${first} cooked dinner together.`,`You took a long walk with ${first}.`,`You and ${first} watched a terrible movie and loved it.`,`You helped ${first} fix something around the house.`])}
 else if(act==='ask'){s.used[id+':ask']=1;const W=WEALTH[s.wealth];if(chance(s,p.bond/130)){const a=Math.round((s.age<18?W.allow*(2+ri(s,4)):W.allow*(20+ri(s,60))));chg(s,'money',a);bond(p,-3);t=`${first} gave you ${money(a)}.`}else{bond(p,-6);t=`${first} said no.`}}
 else if(act==='propose'){s.used[id+':propose']=1;pay(s,1500);if(chance(s,.35+p.bond/150)){p.k='spouse';bond(p,10);chg(s,'happy',12);log(s,`You married ${p.n}.`,1);t=`${first} said yes! You had a small wedding with everyone you love.`}else{bond(p,-15);chg(s,'happy',-8);t=`${first} said they aren't ready. The ring is back in its box.`}}
 else if(act==='breakup'){p.k='ex';p.alive=true;chg(s,'happy',-6);log(s,`You broke up with ${p.n}.`,1);t=`You and ${first} broke up.`}
 else if(act==='divorce'){p.k='ex';const half=Math.round(Math.max(0,s.money)/2);pay(s,half);chg(s,'happy',-10);log(s,`You divorced ${p.n}.`,1);t=`You and ${first} divorced. They kept ${money(half)}.`}
 else if(act==='baby'){s.used[id+':baby']=1;if(chance(s,s.age<35?.6:s.age<42?.4:.2)){const g=pick(s,['f','m','n']);const c=addPerson(s,{k:'child',n:nameFor(s,g),g,age:0,bond:70});chg(s,'happy',12);log(s,`Your child ${c.n} was born.`,1);t=`${c.n} was born. Tiny, loud, perfect.`}else t='No baby this year. Maybe next year.'}
 else if(act==='help'){s.used[id+':help']=1;const a=1000+ri(s,4000);chg(s,'money',a);bond(p,-2);t=`${first} sent you ${money(a)} and a card.`}
 else if(act==='drift'){p.k='old friend';p.alive=false;t=`You and ${first} drifted apart.`}
 if(t)log(s,t);return result(s,t)}

/* ---------- events: things that happen to you ---------- */
/* prep returns a context (or false when it can't happen); choices can be hidden (show) or blocked (why). */
const fn=p=>p.n.split(' ')[0];
const EVENTS=[
 {id:'first_words',min:1,max:2,once:1,w:9,prep:()=>({}),text:()=>'You said your first word. Everyone argues about what it was.',choices:[{t:'It was "book"',do:s=>{chg(s,'smarts',3);flag(s,'first_book');return'Your family swears you said "book." They buy you a shelf of picture books.'}},{t:'It was "no"',do:s=>{chg(s,'happy',2);flag(s,'stubborn_baby');return'"No." It became your favorite word for a year.'}}]},
 {id:'broken_toy',min:4,max:9,once:1,prep:s=>{const f=people(s,'friend')[0]||people(s,'sibling')[0];return f?{p:f.id}:false},text:(s,c)=>`${fn(P(s,c.p))} broke your favorite toy and hid the pieces.`,choices:[
  {t:'Forgive them',do:(s,c)=>{bond(P(s,c.p),10);chg(s,'social',3);flag(s,'forgave');return`You forgave ${fn(P(s,c.p))}. They gave you their best marble to make up for it.`}},
  {t:'Tell a grown-up',do:(s,c)=>{bond(P(s,c.p),-5);parents(s).forEach(p=>bond(p,4));return'A grown-up sorted it out. You got a new toy and a lecture about sharing.'}},
  {t:'Break something of theirs',do:(s,c)=>{bond(P(s,c.p),-15);chg(s,'happy',2);flag(s,'petty');return`You broke ${fn(P(s,c.p))}'s kite. Even. But nobody felt better.`}}]},
 {id:'stray',min:5,max:13,once:1,prep:()=>({}),text:()=>'A skinny gray kitten followed you all the way home from school.',choices:[
  {t:'Beg to keep it',do:s=>{const yes=s.wealth>0||parents(s).some(p=>p.bond>70);if(yes){flag(s,'pet',s.age);chg(s,'happy',10);log(s,'You adopted a kitten and named it Pocket.',1);return'Your family said yes. You named the kitten Pocket.'}chg(s,'happy',-5);return'Your family said you couldn\'t afford a pet. You cried, then fed it anyway.'}},
  {t:'Take it to the shelter',do:s=>{chg(s,'happy',-2);flag(s,'kind_shelter');chg(s,'social',2);return'You carried it to the shelter. The volunteer said you did the right thing.'}}]},
 {id:'bully',min:7,max:15,once:1,prep:s=>inSchool(s)?{n:nameFor(s,pick(s,['f','m']))}:false,text:(s,c)=>`An older kid named ${c.n} has been taking your lunch money.`,choices:[
  {t:'Stand up to them',do:(s,c)=>{const odds=.35+(trait(s,'bold')?.25:0)+s.st.health/400;if(chance(s,odds)){chg(s,'social',6);chg(s,'happy',5);flag(s,'stood_up',c.n);return`You told ${c.n} to back off in front of everyone. It worked.`}chg(s,'health',-6);chg(s,'happy',-4);flag(s,'stood_up',c.n);return`It didn't go well. ${c.n} shoved you into the lockers. But they never took your money again.`}},
  {t:'Tell a teacher',do:(s,c)=>{chg(s,'happy',2);flag(s,'told_teacher');return`A teacher had a word with ${c.n}. Things got quieter.`}},
  {t:'Avoid them',do:(s,c)=>{chg(s,'happy',-4);chg(s,'social',-2);return'You took the long way around for the rest of the year.'}}]},
 {id:'spelling',min:8,max:12,once:1,prep:s=>inSchool(s)?{}:false,text:()=>'Your class is holding a spelling bee.',choices:[
  {t:'Practice every night',do:s=>{chg(s,'smarts',3);if(chance(s,s.st.smarts/120)){flag(s,'spell_champ');chg(s,'happy',8);log(s,'You won the school spelling bee.',1);return'You won with "rhythm." Your picture went up in the hallway.'}chg(s,'happy',-2);return'You went out on "necessary." Two s\'s. Always two s\'s.'}},
  {t:'Wing it',do:s=>{if(chance(s,s.st.smarts/200)){chg(s,'happy',6);return'You somehow made it to the final round.'}return'You were out in the first round and didn\'t mind much.'}},
  {t:'Sit it out',do:s=>'You watched from the audience and cheered for your friends.'}]},
 {id:'science_fair',min:10,max:14,once:1,prep:s=>inSchool(s)?{}:false,text:()=>'The science fair is coming up. What do you build?',choices:[
  {t:'A solar oven',do:s=>{chg(s,'smarts',4);if(chance(s,.3+s.st.smarts/200)){flag(s,'science_ribbon');return'Your oven melted cheese on toast in front of the judges. Blue ribbon!'}return'It was cloudy on fair day. Your oven made very warm, very raw toast.'}},
  {t:'A robot from junk',do:s=>{chg(s,'smarts',3);s.skills.art++;if(chance(s,.25+s.st.smarts/220)){flag(s,'science_ribbon');return'Your robot waved at the judges. They loved it.'}return'Your robot fell apart halfway across the table. People clapped anyway.'}},
  {t:'Copy a project online',do:s=>{if(chance(s,.4)){flag(s,'copied');chg(s,'happy',-6);s.edu.grades=clamp(s.edu.grades-10,0,100);return'Your teacher recognized it. You got a zero and a talk.'}chg(s,'happy',-1);return'Nobody noticed. It felt hollow.'}}]},
 {id:'move',min:6,max:15,once:1,w:.6,prep:s=>s.home==='parents'&&parents(s).length?{}:false,text:()=>"Your family is moving to a new town for a parent's job.",choices:[
  {t:'Make the best of it',do:s=>{people(s,'friend').forEach(f=>bond(f,-25));chg(s,'social',2);chg(s,'happy',-2);return'New school, new street. You joined the drama club to meet people.'}},
  {t:'Sulk for a year',do:s=>{people(s,'friend').forEach(f=>bond(f,-20));chg(s,'happy',-8);parents(s).forEach(p=>bond(p,-8));return'You barely spoke at dinner for months. It was a hard year.'}}]},
 {id:'exam_cheat',min:13,max:22,prep:s=>inSchool(s)&&!has(s,'cheat_seen')?{}:false,text:()=>'Someone is passing around the answers to tomorrow\'s big exam.',choices:[
  {t:'Use the answers',do:s=>{flag(s,'cheat_seen');if(chance(s,.35)){flag(s,'caught_cheating');s.edu.grades=clamp(s.edu.grades-15,0,100);chg(s,'happy',-8);log(s,'You were caught cheating on an exam.',1);return'You were caught. Zero on the exam and a note on your record.'}flag(s,'cheated');s.edu.grades=clamp(s.edu.grades+8,0,100);return'You aced it. Nobody knows. You know.'}},
  {t:'Study instead',do:s=>{flag(s,'cheat_seen');chg(s,'smarts',3);s.edu.grades=clamp(s.edu.grades+4,0,100);return'You stayed up studying and did fine on your own.'}},
  {t:'Report it',do:s=>{flag(s,'cheat_seen');flag(s,'reported_cheat');chg(s,'social',-4);return'The exam was rewritten. Some classmates figured out it was you.'}}]},
 {id:'crush',min:13,max:17,once:1,prep:s=>partner(s)?false:{n:nameFor(s,pick(s,['f','m','n']))},text:(s,c)=>`You can't stop thinking about ${c.n} from your class.`,choices:[
  {t:'Tell them',do:(s,c)=>{if(chance(s,.3+s.st.social/200+(trait(s,'charming')?.15:0))){addPerson(s,{k:'partner',n:c.n,age:s.age,bond:55,since:s.age});chg(s,'happy',10);log(s,`Your first relationship: ${c.n}.`,1);return`${c.n} liked you too! You held hands at the movies.`}chg(s,'happy',-6);flag(s,'first_rejection');return`${c.n} said they just want to be friends. You lived.`}},
  {t:'Write it in your diary',do:s=>{chg(s,'smarts',1);flag(s,'diary');return'You filled pages about them and never said a word.'}}]},
 {id:'party',min:15,max:20,prep:s=>({}),w:.8,text:()=>"There's a big party this weekend while someone's parents are away.",choices:[
  {t:'Go',do:s=>{chg(s,'social',5);chg(s,'happy',4);if(chance(s,.18)){parents(s).forEach(p=>bond(p,-10));chg(s,'happy',-6);return'The police showed up and called everyone\'s parents. Yours were not amused.'}return'You danced, laughed, and got home just before curfew.'}},
  {t:'Stay home',do:s=>{chg(s,'smarts',1);return'You stayed in and finished a puzzle. Monday, everyone had stories.'}}]},
 {id:'license',min:16,max:30,once:1,prep:s=>has(s,'license')?false:{},text:()=>"You're old enough to take the driving test.",choices:[
  {t:'Take the test',do:s=>{if(chance(s,.5+s.st.smarts/250)){flag(s,'license');chg(s,'happy',6);return'You passed! You can drive now.'}chg(s,'happy',-3);s.seen.license=0;return'You rolled through a stop sign. Fail. You can try again another year.'}},
  {t:'Not yet',do:s=>{s.seen.license=0;return'You decided to wait.'}}]},
 {id:'band',min:14,max:24,once:1,prep:s=>s.skills.music>=2?{}:false,text:()=>'Some friends are starting a band and need someone like you.',choices:[
  {t:'Join',do:s=>{flag(s,'band');s.skills.music+=2;chg(s,'social',5);chg(s,'happy',6);log(s,'You joined a band called The Paper Moths.',1);return'You joined The Paper Moths. First gig: a laundromat.'}},
  {t:'Focus on school',do:s=>{chg(s,'smarts',2);return'You said no and hit the books.'}}]},
 {id:'wallet',min:12,max:80,once:1,prep:s=>({a:40+ri(s,260),n:nameFor(s,pick(s,['f','m']))+' '+pick(s,SURN)}),text:(s,c)=>`You found a wallet on the sidewalk with ${money(c.a)} inside and an ID for ${c.n}.`,choices:[
  {t:'Return it',do:(s,c)=>{flag(s,'honest',c.n);chg(s,'happy',4);return`You returned it to ${c.n}. They shook your hand and asked your name.`}},
  {t:'Keep the Fabs',do:(s,c)=>{chg(s,'money',c.a);chg(s,'happy',-3);flag(s,'kept_wallet');return`You kept the ${money(c.a)} and dropped the wallet in a mailbox.`}}]},
 {id:'honest_payoff',min:20,max:80,once:1,w:3,prep:s=>has(s,'honest')&&!s.job?{n:s.flags.honest}:false,text:(s,c)=>`At a job interview, the manager looks up: it's ${c.n}, whose wallet you returned years ago.`,choices:[
  {t:'Say hello',do:(s,c)=>{flag(s,'honest_paid');const pool=JOBS.filter(j=>!j.part&&meetsReq(s,j.req)&&(!j.flag||has(s,j.flag)));const j=pool.sort((a,b)=>b.sal-a.sal)[0];if(j){s.job={k:j.k,n:j.n,sal:j.sal,lvl:0,perf:60,yrs:0,lyrs:0};log(s,`${c.n} hired you as ${j.n.toLowerCase()}.`,1);chg(s,'happy',8);return`"I never forgot that." ${c.n} hired you on the spot as ${j.n.toLowerCase()}.`}chg(s,'happy',5);return`${c.n} remembered you and said a lovely thing about honesty.`}}]},
 {id:'lend',min:20,max:75,prep:s=>{const f=people(s,'friend').filter(f=>f.bond>40);return f.length&&s.money>=500&&!has(s,'lent')?{p:pick(s,f).id,a:Math.min(5000,Math.round(s.money*.3/100)*100||500)}:false},text:(s,c)=>`${fn(P(s,c.p))} is short on rent and asks to borrow ${money(c.a)}.`,choices:[
  {t:'Lend it',do:(s,c)=>{pay(s,c.a);flag(s,'lent',c.p);s.flags.lent_amt=c.a;bond(P(s,c.p),10);return`You lent ${fn(P(s,c.p))} ${money(c.a)}. They promised to pay it back.`}},
  {t:'Say no kindly',do:(s,c)=>{bond(P(s,c.p),-8);return`You said you couldn't. ${fn(P(s,c.p))} said they understood.`}}]},
 {id:'lend_back',min:21,max:90,once:1,w:4,prep:s=>has(s,'lent')&&alive(P(s,s.flags.lent))?{p:s.flags.lent,a:s.flags.lent_amt}:false,text:(s,c)=>`${fn(P(s,c.p))} shows up at your door about the money you lent.`,choices:[
  {t:'Hear them out',do:(s,c)=>{const p=P(s,c.p);if(p.bond>45&&chance(s,.7)){chg(s,'money',c.a);bond(p,8);return`${fn(p)} paid you back every last Fab, plus a homemade pie.`}bond(p,-20);chg(s,'happy',-5);flag(s,'burned');return`${fn(p)} apologized: they can't pay you back. Things are strained.`}}]},
 {id:'credit',min:20,max:65,prep:s=>s.job&&!s.job.retired&&!s.job.part?{n:nameFor(s,pick(s,['f','m']))}:false,text:(s,c)=>`Your coworker ${c.n} presented your idea to the boss as their own.`,choices:[
  {t:'Call it out in the meeting',do:(s,c)=>{if(chance(s,.45+(trait(s,'bold')?.2:0))){s.job.perf=clamp(s.job.perf+12,0,100);return'You calmly showed your notes. The boss gave you the credit.'}s.job.perf=clamp(s.job.perf-6,0,100);chg(s,'happy',-4);return`It turned into an argument. The boss looked tired of both of you.`}},
  {t:'Talk to them privately',do:(s,c)=>{chg(s,'social',3);s.job.perf=clamp(s.job.perf+4,0,100);return`${c.n} got embarrassed and made it right at the next meeting.`}},
  {t:'Let it go',do:s=>{chg(s,'happy',-4);return'You let it go. It stung for weeks.'}}]},
 {id:'layoff',min:20,max:66,w:.5,prep:s=>s.job&&!s.job.retired&&!s.job.part&&s.job.perf<60?{}:false,text:()=>'Your company is cutting jobs, and your team is on the list.',choices:[
  {t:'Take the severance',do:s=>{const a=Math.round(s.job.sal*.25);chg(s,'money',a);log(s,`You were laid off from your job as ${jobTitle(s.job).toLowerCase()}.`,1);s.job=null;chg(s,'happy',-8);return`You left with ${money(a)} in severance and a box of desk plants.`}},
  {t:'Fight to stay',do:s=>{if(chance(s,.3+s.job.perf/200)){s.job.perf=clamp(s.job.perf+10,0,100);return'You made your case. They kept you on.'}log(s,'You were laid off.',1);s.job=null;chg(s,'happy',-10);return'It didn\'t work. You were let go without severance.'}}]},
 {id:'headhunter',min:24,max:60,w:.7,prep:s=>s.job&&!s.job.retired&&!s.job.part&&s.job.perf>=55?{}:false,text:s=>`A rival company offers you a job like yours for ${money(Math.round(s.job.sal*1.2))}, starting fresh.`,choices:[
  {t:'Take the offer',do:s=>{s.job.sal=Math.round(s.job.sal*1.2);s.job.perf=50;s.job.lyrs=0;chg(s,'happy',3);return'You switched companies. New desk, better pay.'}},
  {t:'Use it to ask for more',do:s=>{if(chance(s,.55)){s.job.sal=Math.round(s.job.sal*1.1);return'Your boss matched part of it. A 10% raise.'}s.job.perf=clamp(s.job.perf-5,0,100);return'Your boss called your bluff. Awkward.'}},
  {t:'Stay loyal',do:s=>{s.job.perf=clamp(s.job.perf+6,0,100);return'You turned it down. Your boss heard about it and was grateful.'}}]},
 {id:'side_biz',min:22,max:60,once:1,prep:s=>trait(s,'creative')||s.skills.art>=4||s.skills.music>=4?{}:false,text:()=>"You have an idea for a small business: hand-bound notebooks made from old books.",choices:[
  {t:'Start it (ƒ2,000)',why:s=>canPay(s,2000)?'':'Costs ƒ2,000',do:s=>{pay(s,2000);flag(s,'biz',1);log(s,'You started a notebook business called Second Chapter.',1);return'You launched Second Chapter from your kitchen table.'}},
  {t:'Keep it a hobby',do:s=>{s.skills.art++;return'You made a few for friends. They loved them.'}}]},
 {id:'biz_grows',min:23,max:75,w:2,prep:s=>has(s,'biz')&&s.flags.biz<4?{}:false,text:()=>'Second Chapter got an order from a big bookstore chain.',choices:[
  {t:'Scale up',do:s=>{if(chance(s,.6)){const a=8000*s.flags.biz;chg(s,'money',a);s.flags.biz++;chg(s,'happy',6);return`The order went out on time. You made ${money(a)}.`}chg(s,'money',-3000);chg(s,'happy',-6);return'You couldn\'t keep up and lost money on rush shipping.'}},
  {t:'Stay small',do:s=>{chg(s,'money',2500);chg(s,'happy',3);return'You turned it down and kept doing it your way. Steady sales.'}}]},
 {id:'health_scare',min:35,max:90,once:1,prep:()=>({}),text:()=>'You found a strange lump. It doesn\'t hurt.',choices:[
  {t:'Get it checked (ƒ400)',why:s=>canPay(s,400)?'':'Costs ƒ400',do:s=>{pay(s,400);chg(s,'happy',2);return'The doctor said it was nothing serious. What a relief.'}},
  {t:'Ignore it',do:s=>{flag(s,'ignored_scare');return'You decided not to think about it.'}}]},
 {id:'scare_worse',min:36,max:95,once:1,w:3,prep:s=>has(s,'ignored_scare')?{}:false,text:()=>'That lump you ignored is getting bigger and it aches now.',choices:[
  {t:'See a specialist',do:s=>{delete s.flags.ignored_scare;const c=Math.min(Math.max(0,s.money),3000);pay(s,c);if(c<3000)chg(s,'debt',3000-c);chg(s,'health',-10);return'Surgery and a long recovery. You should have gone sooner.'}},
  {t:'Keep ignoring it',do:s=>{s.conds.push({k:'tumor',n:'growing illness',sev:8});chg(s,'health',-15);return'You told yourself it would go away. It did not.'}}]},
 {id:'flu',min:3,max:100,w:.6,prep:s=>s.conds.length<2?{}:false,text:()=>'You caught a nasty flu that won\'t quit.',choices:[
  {t:'Rest and drink soup',do:s=>{chg(s,'health',-3);return'A week in bed. You came out of it okay.'}},
  {t:'Push through',do:s=>{if(chance(s,.4)){s.conds.push({k:'pneu',n:'chest infection',sev:5});chg(s,'health',-8);return'It turned into a chest infection. See a doctor.'}chg(s,'health',-4);return'You pushed through, coughing the whole time.'}}]},
 {id:'marathon',min:22,max:60,once:1,prep:s=>s.skills.sport>=3?{}:false,text:()=>'A friend dares you to sign up for a marathon.',choices:[
  {t:'Train for it',do:s=>{chg(s,'health',5);if(chance(s,.5+s.st.health/300)){flag(s,'marathon');chg(s,'happy',10);log(s,'You ran a full marathon.',1);return'You crossed the finish line and cried a little.'}chg(s,'health',-6);return'You hurt your knee at mile 18. Next time.'}},
  {t:'Cheer from the side',do:s=>'You held a sign that said "You Paid For This."'}]},
 {id:'reunion',min:28,max:70,once:1,prep:()=>({}),text:s=>has(s,'stood_up')?`At your school reunion, ${s.flags.stood_up}, the kid who bullied you, walks over.`:'You got an invitation to your school reunion.',choices:[
  {t:'Go',do:s=>{chg(s,'social',4);if(has(s,'stood_up')){chg(s,'happy',8);return`${s.flags.stood_up} apologized. They said you were the only one who ever stood up to them, and it changed them.`}if(has(s,'caught_cheating'))return'Someone brought up the exam you got caught cheating on. Everyone laughed. You laughed too, eventually.';if(has(s,'spell_champ'))return'Your old teacher still remembered your spelling bee win.';return'You caught up with old classmates. Everyone looked older except you.'}},
  {t:'Skip it',do:()=>'You stayed home. Some doors are fine closed.'}]},
 {id:'parent_ill',min:28,max:75,once:1,prep:s=>{const p=parents(s).filter(p=>p.age>=60);return p.length?{p:pick(s,p).id}:false},text:(s,c)=>`${fn(P(s,c.p))} is sick and needs help at home.`,choices:[
  {t:'Care for them yourself',do:(s,c)=>{bond(P(s,c.p),20);chg(s,'happy',-5);if(s.job)s.job.perf=clamp(s.job.perf-10,0,100);flag(s,'carer');return`You spent the year looking after ${fn(P(s,c.p))}. Hard, and you'd do it again.`}},
  {t:'Pay for a nurse (ƒ6,000)',why:s=>canPay(s,6000)?'':'Costs ƒ6,000',do:(s,c)=>{pay(s,6000);bond(P(s,c.p),6);return`A nurse visited every day. ${fn(P(s,c.p))} recovered slowly.`}},
  {t:"Let siblings handle it",do:(s,c)=>{bond(P(s,c.p),-15);people(s,'sibling').forEach(p=>bond(p,-10));return'Your siblings stepped in. They haven\'t forgotten.'}}]},
 {id:'startup',min:25,max:70,once:1,prep:s=>s.money>=5000&&people(s,'friend').length?{p:pick(s,people(s,'friend')).id}:false,text:(s,c)=>`${fn(P(s,c.p))} is starting a company and asks you to invest ${money(5000)}.`,choices:[
  {t:'Invest',do:(s,c)=>{pay(s,5000);if(chance(s,.3+(trait(s,'bold')?.1:0))){const a=30000+ri(s,40000);chg(s,'money',a);bond(P(s,c.p),10);log(s,`Your investment in ${fn(P(s,c.p))}'s company paid off.`,1);return`It took off! Your share paid out ${money(a)}.`}bond(P(s,c.p),4);return'The company folded after a year. The money is gone.'}},
  {t:'Pass',do:(s,c)=>`You wished ${fn(P(s,c.p))} luck.`}]},
 {id:'kid_trouble',min:30,max:70,prep:s=>{const k=people(s,'child').filter(k=>k.age>=8&&k.age<=16);return k.length?{p:pick(s,k).id}:false},text:(s,c)=>`${fn(P(s,c.p))} got in trouble at school for fighting.`,choices:[
  {t:'Ground them',do:(s,c)=>{bond(P(s,c.p),-8);return`${fn(P(s,c.p))} sulked for a month but never fought again.`}},
  {t:'Talk it through',do:(s,c)=>{bond(P(s,c.p),8);chg(s,'happy',1);return`${fn(P(s,c.p))} told you they were defending a friend. You were quietly proud.`}}]},
 {id:'midlife',min:40,max:55,once:1,prep:()=>({}),text:()=>'You wake up one morning feeling like you need something new.',choices:[
  {t:'Learn to paint',do:s=>{s.skills.art+=3;chg(s,'happy',6);return'You signed up for an evening art class and loved it.'}},
  {t:'Buy a motorcycle (ƒ8,000)',why:s=>canPay(s,8000)?'':'Costs ƒ8,000',do:s=>{pay(s,8000);chg(s,'happy',10);flag(s,'moto');return'You bought a red motorcycle. Your family is nervous.'}},
  {t:'Travel alone for a month (ƒ4,000)',why:s=>canPay(s,4000)?'':'Costs ƒ4,000',do:s=>{pay(s,4000);chg(s,'happy',9);chg(s,'social',3);return'You backpacked through three countries and came home lighter.'}}]},
 {id:'moto_spill',min:41,max:80,once:1,w:2,prep:s=>has(s,'moto')?{}:false,text:()=>'Your motorcycle skidded on wet leaves.',choices:[
  {t:'Get up and assess',do:s=>{if(chance(s,.08)){die(s,'a motorcycle accident');return'You were badly hurt and did not recover.'}chg(s,'health',-12);return'A broken arm and a scraped helmet. You sold the bike.'}}]},
 {id:'grandkid',min:45,max:100,prep:s=>{const k=people(s,'child').filter(k=>k.age>=24&&k.age<=45);return k.length?{p:pick(s,k).id}:false},w:.8,text:(s,c)=>`${fn(P(s,c.p))} calls with big news: you're going to be a grandparent.`,choices:[
  {t:'Celebrate',do:(s,c)=>{s.flags.grandkids=(s.flags.grandkids||0)+1;chg(s,'happy',10);bond(P(s,c.p),6);log(s,`${fn(P(s,c.p))} had a baby. You're a grandparent.`,1);return'You cried, then started knitting.'}}]},
 {id:'old_friend',min:60,max:100,once:1,prep:s=>has(s,'forgave')||has(s,'petty')?{}:false,text:()=>'A letter arrives from someone you knew as a small child.',choices:[
  {t:'Read it',do:s=>{if(has(s,'forgave')){chg(s,'happy',10);return'"You forgave me for breaking your toy when we were five. I have thought about that kindness my whole life." You kept the letter.'}chg(s,'happy',2);return'"I never got another kite like that one," it says. There\'s a kite in the envelope.'}}]},
 {id:'scam',min:62,max:100,prep:()=>({}),w:.7,text:()=>'A caller says your bank account was hacked and asks for your password to "secure it."',choices:[
  {t:'Give the password',do:s=>{const a=Math.round(Math.max(0,s.money)*.6);pay(s,a);chg(s,'happy',-10);return a?`It was a scam. They drained ${money(a)}.`:'It was a scam, but there wasn\'t much to take.'}},
  {t:'Hang up and call the bank',do:s=>{chg(s,'smarts',2);return'The bank said it was a scam. You told all your friends.'}}]},
 {id:'pet_old',min:12,max:40,once:1,prep:s=>has(s,'pet')&&s.age-s.flags.pet>=12?{}:false,text:()=>'Pocket the cat is very old now and sleeps in the sun all day.',choices:[
  {t:'Stay close',do:s=>{chg(s,'happy',-6);log(s,'Pocket the cat passed away, old and loved.',1);return'Pocket passed away in your lap. Best cat there ever was.'}}]},
 {id:'gallery',min:18,max:90,once:1,prep:s=>s.skills.art>=6?{}:false,text:()=>'A little gallery wants to show your paintings.',choices:[
  {t:'Say yes',do:s=>{const a=1500+ri(s,6000);chg(s,'money',a);chg(s,'happy',10);log(s,'You had your first art show.',1);return`You sold ${ri(s,6)+2} paintings for ${money(a)}.`}},
  {t:'Too nervous',do:s=>{chg(s,'happy',-2);return'You said no. Maybe someday.'}}]},
 {id:'gig',min:16,max:70,once:1,prep:s=>has(s,'band')||s.skills.music>=7?{}:false,text:()=>'A local festival offers you a spot on the small stage.',choices:[
  {t:'Play it',do:s=>{chg(s,'social',6);chg(s,'happy',8);chg(s,'money',400);return'Two hundred people sang along to the chorus. Unreal.'}},
  {t:'Pass',do:()=>'You went as a fan instead.'}]},
 {id:'lottery',min:18,max:100,w:.35,prep:()=>({}),text:()=>'A scratch card is sitting on the counter at the corner shop.',choices:[
  {t:'Buy one (ƒ5)',why:s=>canPay(s,5)?'':'Costs ƒ5',do:s=>{pay(s,5);if(chance(s,.08)){const a=pick(s,[20,50,100,1000]);chg(s,'money',a);return`You won ${money(a)}!`}return'Nothing. Not even a free card.'}},
  {t:'Skip it',do:()=>'You bought gum instead.'}]},
 {id:'storm',min:22,max:100,once:1,prep:s=>s.home==='own'?{}:false,text:()=>'A storm tore part of the roof off your house.',choices:[
  {t:'Fix it properly (ƒ9,000)',why:s=>canPay(s,9000)?'':'Costs ƒ9,000',do:s=>{pay(s,9000);return'New roof. The house looks better than before.'}},
  {t:'Patch it yourself',do:s=>{chg(s,'health',-2);s.houseValue=Math.round(s.houseValue*.92);return'You patched it with tarps and stubbornness. It mostly holds.'}}]},
 {id:'promo_move',min:25,max:60,once:1,prep:s=>s.job&&!s.job.retired&&!s.job.part&&s.job.perf>=60?{}:false,text:()=>'You are offered a promotion, but it means moving across the country.',choices:[
  {t:'Take it',do:s=>{s.job.lvl=Math.min(4,s.job.lvl+1);s.job.sal=Math.round(s.job.sal*1.25);s.job.lyrs=0;people(s).filter(p=>p.k==='friend').forEach(p=>bond(p,-20));chg(s,'happy',2);log(s,`You moved for a promotion: ${jobTitle(s.job).toLowerCase()}.`,1);return'You packed up and moved. Big title, quiet weekends.'}},
  {t:'Stay where you are',do:s=>{chg(s,'happy',3);return'You turned it down. Home is home.'}}]},
 {id:'stranger',min:16,max:85,w:.6,prep:()=>({}),text:()=>'An elderly stranger dropped their groceries all over a busy crosswalk.',choices:[
  {t:'Help pick them up',do:s=>{chg(s,'happy',3);chg(s,'social',2);s.flags.helped=(s.flags.helped||0)+1;return'You gathered everything up and walked them home. They gave you an orange.'}},
  {t:'Keep walking',do:s=>{chg(s,'happy',-1);return'You told yourself someone else would help.'}}]},
 {id:'sibling_fight',min:6,max:40,prep:s=>{const p=people(s,'sibling');return p.length?{p:pick(s,p).id}:false},w:.6,text:(s,c)=>`You and ${fn(P(s,c.p))} had a huge fight over something small.`,choices:[
  {t:'Apologize first',do:(s,c)=>{bond(P(s,c.p),8);return`You said sorry first. ${fn(P(s,c.p))} said sorry too.`}},
  {t:'Wait for them',do:(s,c)=>{bond(P(s,c.p),-10);return`Neither of you budged. It took months to thaw.`}}]},
 {id:'school_trip',min:9,max:17,prep:s=>inSchool(s)?{}:false,w:.7,text:()=>'Your class is going on an overnight trip to a science museum.',choices:[
  {t:'Go',do:s=>{chg(s,'social',3);chg(s,'smarts',2);chg(s,'happy',4);return'You slept under a dinosaur skeleton. Best night ever.'}},
  {t:'Stay home',do:s=>'You heard all about it on Monday.'}]},
 {id:'quiet_year',min:5,max:100,w:.5,prep:()=>({}),text:()=>'Nothing big happened this year. How do you spend the quiet?',choices:[
  {t:'Rest',do:s=>{chg(s,'health',2);chg(s,'happy',2);return'You slept in, took walks, and felt more like yourself.'}},
  {t:'Learn something new',do:s=>{chg(s,'smarts',3);return pick(s,['You learned to bake bread.','You learned a little sign language.','You learned to fix a leaky tap.','You learned the names of the stars over your house.'])}},
  {t:'Call old friends',do:s=>{chg(s,'social',3);people(s,'friend').forEach(f=>bond(f,5));return'You called people you missed. Everyone was glad you did.'}}]}];
const EV=Object.fromEntries(EVENTS.map(e=>[e.id,e]));

/* ---------- AI storyteller hooks (Chapters only). Everything the AI suggests is clamped here,
   so a strange answer can never break a life: small stat moves, money scaled to the life. ---------- */
const AISTAT=['health','happy','smarts','social'];
function aiMoneyCap(s){const inc=s.job&&!s.job.retired?s.job.sal:0;return Math.round(s.age<13?60:s.age<18?400:Math.max(800,Math.min(25000,inc*.15+Math.max(0,s.money)*.15)))}
function aiPerson(s,name){if(!name)return null;const n=String(name).toLowerCase().trim();if(!n)return null;
 return s.people.find(p=>p.alive&&p.n.toLowerCase()===n)||s.people.find(p=>p.alive&&p.n.split(' ')[0].toLowerCase()===n.split(' ')[0])||null}
function aiFx(s,o,lim){lim=lim||10;const E=o.effects||{};
 for(const k of AISTAT){const v=Math.round(+E[k]||0);if(v)chg(s,k,clamp(v,-lim,lim))}
 let m=Math.round(+E.money||0);if(m){const cap=aiMoneyCap(s);m=clamp(m,-cap,cap);
  if(m<0&&-m>Math.max(0,s.money)){const short=-m-Math.max(0,s.money);if(s.money>0)chg(s,'money',-s.money);chg(s,'debt',short)}else chg(s,'money',m)}
 const p=aiPerson(s,o.person);if(p&&o.closeness)bond(p,clamp(Math.round(+o.closeness||0),-10,10));
 const mem=String(o.memory||'').trim();if(mem){s.aiMem=s.aiMem||[];s.aiMem.push(`Age ${s.age}: ${mem.slice(0,140)}`);if(s.aiMem.length>24)s.aiMem.shift()}}
const AIEV={text:(s,c)=>c.text,choices:(s,c)=>c.choices.map(ch=>({t:ch.label,do:s=>{aiFx(s,ch);return ch.result}}))};
/* an AI event becomes the open choice for this year */
function aiEvent(s,ev){if(!s.alive||!ev||!ev.text||!Array.isArray(ev.choices)||ev.choices.length<2)return false;
 s.pending={id:'ai',ctx:{text:String(ev.text).slice(0,400),choices:ev.choices.slice(0,3).map(c=>({label:String(c.label).slice(0,60),result:String(c.result).slice(0,300),effects:c.effects||{},person:c.person||'',closeness:c.closeness|0,memory:String(c.memory||c.label).slice(0,140)}))}};return true}
/* a free-form action the player typed, already judged by the AI */
function aiDo(s,o){begin(s);if(!s.alive)return result(s,'');const t=String(o.result||'').slice(0,400);
 if(o.allowed){aiFx(s,o,12);s.used.ai_any=(s.used.ai_any||0)+1}else s.used.ai_any=(s.used.ai_any||0)+1;
 if(t)log(s,t,!!o.major);return result(s,t)}
/* a conversation nudges how close you are */
function aiTalk(s,id,v){begin(s);const p=s.people.find(x=>x.id===id);if(!p)return result(s,'');const k=id+':talk';const used=s.used[k]|0;
 if(used<3){bond(p,clamp(Math.round(v||0),-4,4));if(v>0&&used===0)chg(s,'happy',1)}s.used[k]=used+1;return result(s,'')}
/* a story paragraph tucked into the log for a year */
function aiNote(s,age,text){text=String(text||'').trim().slice(0,600);if(!text)return;let i=s.log.length;while(i>0&&s.log[i-1].a>age)i--;s.log.splice(i,0,{a:age,t:text,ai:1})}
function P(s,id){return s.people.find(p=>p.id===id)||{n:'Someone',bond:0}}
function pending(s){const p=s.pending;if(!p)return null;const d=p.id==='ai'?AIEV:MENUS[p.id]||EV[p.id];if(!d)return null;
 const text=typeof d.text==='function'?d.text(s,p.ctx):d.text;
 const ch=(typeof d.choices==='function'?d.choices(s,p.ctx):d.choices).map((c,i)=>({i,t:c.t,why:c.why?(typeof c.why==='function'?c.why(s,p.ctx):c.why):''})).filter((c,i)=>{const o=(typeof d.choices==='function'?d.choices(s,p.ctx):d.choices)[i];return!o.show||o.show(s,p.ctx)});
 if(p.menu)ch.push({i:-1,t:'Never mind',why:''});return{id:p.id,text,choices:ch,menu:!!p.menu}}
function choose(s,i){begin(s);const p=s.pending;if(!p)return result(s,'');const d=p.id==='ai'?AIEV:MENUS[p.id]||EV[p.id];if(!d){s.pending=null;return result(s,'')}
 if(i===-1&&p.menu){s.pending=null;return result(s,'')}
 const list=typeof d.choices==='function'?d.choices(s,p.ctx):d.choices;const c=list[i];if(!c)return result(s,'Pick one of the options.');
 const why=c.why?(typeof c.why==='function'?c.why(s,p.ctx):c.why):'';if(why)return result(s,why);
 s.pending=null;const t=(d.pick?d.pick(s,p.ctx,c):c.do(s,p.ctx))||'';if(t)log(s,t,0);return result(s,t)}

function rollEvent(s){const pool=EVENTS.filter(e=>s.age>=e.min&&s.age<=e.max&&!(e.once&&s.seen[e.id])&&!s.recent.includes(e.id));
 const cand=[];for(const e of pool){const c=e.prep(s);if(c)cand.push([e,c])}if(!cand.length)return null;
 let tot=cand.reduce((a,[e])=>a+(e.w||1),0),r=rnd(s)*tot;for(const[e,c]of cand){r-=e.w||1;if(r<=0){s.seen[e.id]=1;s.recent.push(e.id);if(s.recent.length>8)s.recent.shift();s.pending={id:e.id,ctx:c};return e.id}}return null}

/* ---------- a year passes ---------- */
function die(s,cause){if(!s.alive)return;s.alive=false;s.cause=cause;s.pending=null;log(s,`You died at ${s.age} from ${cause}.`,1)}
function ageUp(s){begin(s);if(!s.alive)return result(s,'');if(s.pending)return result(s,'Decide on the open choice first.');
 s.age++;s.used={};s.years++;const lines=[];const say=t=>{lines.push(t);log(s,t)};
 // people age; parents may pass on
 for(const p of s.people){if(!p.alive)continue;p.age++;if(p.k!=='child'&&p.k!=='spouse')p.bond=clamp(p.bond-1,0,100);
  const risk=p.age<60?0:0.00003*Math.exp(.1*p.age);if(p.age>=50&&chance(s,risk)){p.alive=false;chg(s,'happy',p.k==='mother'||p.k==='father'||p.k==='spouse'||p.k==='child'?-15:-5);const t=`${p.n} (${p.k==='spouse'?'your spouse':'your '+p.k}) passed away at ${p.age}.`;lines.push(t);log(s,t,1);
   if((p.k==='mother'||p.k==='father')&&chance(s,.5)){const a=Math.round([3000,20000,90000][s.wealth]*(0.5+rnd(s)));chg(s,'money',a);const t2=`You inherited ${money(a)}.`;lines.push(t2);log(s,t2)}}}
 for(const c of people(s,'child'))if(c.age===18&&s.home!=='parents'){const t=`${c.n} moved out to start their own life.`;lines.push(t);log(s,t,1)}
 for(const p of s.people)if(p.k==='ex')p.alive=false;
 // school
 const e=s.edu;if(s.age===5){e.stage='primary';say('You started primary school.')}else if(s.age===11&&e.stage==='primary'){e.stage='middle';say('You started middle school.')}else if(s.age===14&&e.stage==='middle'){e.stage='high';say('You started high school.')}
 if(['primary','middle','high'].includes(e.stage)){e.grades=clamp(Math.round(e.grades+(s.st.smarts-55)/8+ri(s,9)-5-(s.job&&s.job.part?3:0)),0,100)}
 if(s.age===18&&e.stage==='high'){e.stage='done';if(e.grades>=35){e.hs=1;const t=`You graduated from high school with grades of ${e.grades}/100.`;lines.push(t);log(s,t,1);chg(s,'happy',6)}else{const t="You didn't have the grades to graduate high school. An equivalency diploma is still an option.";lines.push(t);log(s,t,1);chg(s,'happy',-6)}}
 const tuition=(amt,label)=>{const fam=s.age<26&&parents(s).length?Math.round(amt*WEALTH[s.wealth].help):0;let left=amt-fam;if(e.grades>=88){left=Math.round(left*.4);}const own=Math.min(Math.max(0,s.money),left);pay(s,own);if(left-own>0)chg(s,'debt',left-own);
  lines.push(`${label}: family paid ${money(fam)}${e.grades>=88?', a scholarship cut the rest':''}, you paid ${money(own)}${left-own>0?`, loans covered ${money(left-own)}`:''}.`)};
 if(e.col){tuition(TUITION,'Tuition');e.grades=clamp(Math.round(e.grades+(s.st.smarts-55)/9+ri(s,9)-5),0,100);
  if(e.grades<20){say('Your grades were too low, and the college asked you to leave.');log(s,'You were dismissed from college.',1);e.col=null;chg(s,'happy',-8)}
  else if(e.col.y>=4){e.deg.push(e.col.k);const m=MAJORS.find(x=>x.k===e.col.k);const t=`You graduated with a degree in ${m.n.toLowerCase()}!`;lines.push(t);log(s,t,1);e.col=null;chg(s,'happy',10);chg(s,'smarts',4)}else e.col.y++}
 if(e.grad){tuition(GRAD_TUITION,'Graduate tuition');const g=GRAD.find(x=>x.k===e.grad.k);if(e.grad.y>=g.yrs){e.gradDone.push(g.k);const t=`You finished ${g.n.toLowerCase()}!`;lines.push(t);log(s,t,1);e.grad=null;chg(s,'happy',10);chg(s,'smarts',5)}else e.grad.y++}
 // work
 if(s.job){const j=s.job;chg(s,'money',j.sal);if(!j.retired){j.yrs++;j.lyrs++;s.career.years++;j.perf=clamp(Math.round(j.perf+ri(s,11)-6),0,100);
  if(!j.part&&j.lvl<4&&j.lyrs>=2&&j.perf>=70&&chance(s,.55+(trait(s,'driven')?.2:0))){j.lvl++;j.lyrs=0;j.sal=Math.round(j.sal*1.22);j.perf=55;const t=`You were promoted to ${jobTitle(j).toLowerCase()}! New salary: ${money(j.sal)}.`;lines.push(t);log(s,t,1);chg(s,'happy',6)}
  if(!j.part&&j.perf<12&&chance(s,.5)){const t=`You were fired from your job as ${jobTitle(j).toLowerCase()}.`;lines.push(t);log(s,t,1);s.job=null;chg(s,'happy',-10)}
  if(s.job&&j.part&&s.age>=19){lines.push(`You left your ${j.n.toLowerCase()} job.`);s.job=null}
  if(s.job){if(j.sal>s.career.last)s.career.last=j.sal;s.career.best=jobTitle(j)}}}
 else if(s.age<18&&s.age>=8){const a=WEALTH[s.wealth].allow*(s.age<13?2:4);chg(s,'money',a)}
 // money
 const lc=livingCost(s);if(lc){if(s.money>=lc)pay(s,lc);else{const short=lc-Math.max(0,s.money);pay(s,Math.max(0,s.money));chg(s,'debt',short);chg(s,'happy',-4);lines.push(`You couldn't cover living costs of ${money(lc)}. ${money(short)} went on credit.`)}}
 if(s.debt>0){const int=Math.round(s.debt*.06);chg(s,'debt',int)}
 if(s.debt>Math.max(60000,(s.job&&!s.job.retired?s.job.sal:0)*2)&&s.money<s.debt*.05){const t=`Your debts of ${money(s.debt)} became impossible to pay. You declared bankruptcy and started over.`;chg(s,'debt',-s.debt);s.inv=0;if(s.home==='own'){s.home='rent';s.houseValue=0}flag(s,'bankrupt');chg(s,'happy',-12);lines.push(t);log(s,t,1)}
 if(s.inv>0){const r=(rnd(s)*.28)-.09;const d=Math.round(s.inv*r);s.inv=Math.max(0,s.inv+d);if(Math.abs(d)>=100)lines.push(`Your investments ${d>=0?'grew':'fell'} by ${money(Math.abs(d))}.`)}
 if(s.home==='own'){s.houseValue=Math.round(s.houseValue*(1+(rnd(s)*.06-.01)))}
 if(s.age>=22&&s.home==='parents')chg(s,'happy',-1);
 // health and mood
 if(s.age>=45)chg(s,'health',-(ri(s,3)+Math.floor((s.age-45)/12)));if(s.age<18&&s.st.health<70)chg(s,'health',2);
 for(const c of s.conds.slice()){chg(s,'health',-c.sev);if(chance(s,.15)){s.conds.splice(s.conds.indexOf(c),1);lines.push(`Your ${c.n} cleared up on its own.`)}}
 if(s.debt>20000)chg(s,'happy',-2);if(partner(s))chg(s,'happy',1);
 chg(s,'happy',Math.round((60-s.st.happy)/12));
 s.happySum+=s.st.happy;
 if(s.age>=50&&chance(s,.03+(s.age-50)/400)&&s.conds.length<2){const c=pick(s,[{k:'heart',n:'heart trouble',sev:4},{k:'joint',n:'joint pain',sev:2},{k:'lungs',n:'breathing trouble',sev:3}]);if(!s.conds.find(x=>x.k===c.k)){s.conds.push(c);lines.push(`You've developed ${c.n}. A doctor might help.`)}}
 // death check
 const base=0.00003*Math.exp(.1*s.age),hf=1.7-s.st.health/100;
 const ill=s.conds.slice().sort((a,b)=>b.sev-a.sev)[0];const ic=ill?'complications of '+ill.n:'';
 if(s.st.health<=0)die(s,ic||'poor health');
 else if(s.age>=110||(s.age>=40&&chance(s,base*hf)))die(s,s.age>=80?'old age':ic||'a sudden illness');
 else if(s.age>=16&&chance(s,.0008))die(s,pick(s,['a car accident','a fall while hiking','a freak boating accident']));
 if(!s.alive){lines.push(`You died at ${s.age} from ${s.cause}.`);return result(s,lines.join('\n'),{lines})}
 // something happens (fewer events for babies)
 if(s.age>=1&&chance(s,s.age<4?.5:.8))rollEvent(s);
 return result(s,'',{lines})}

/* ---------- end of life ---------- */
function summary(s){const kids=s.people.filter(p=>p.k==='child').length,sp=s.people.find(p=>p.k==='spouse');
 const hl=[];const F=s.flags;
 if(F.spell_champ)hl.push('Spelling bee champion');if(F.science_ribbon)hl.push('Science fair ribbon');if(F.stood_up)hl.push('Stood up to a bully');if(F.honest)hl.push('Returned a lost wallet');if(F.marathon)hl.push('Ran a marathon');if(F.band)hl.push('Played in The Paper Moths');if(F.biz)hl.push('Founded Second Chapter');if(F.carer)hl.push('Cared for a sick parent');if(F.grandkids)hl.push(`${F.grandkids} grandchild${F.grandkids>1?'ren':''}`);if((F.books||0)>=10)hl.push(`Read ${F.books} books`);if((F.helped||0)>=3)hl.push('Helped strangers often');if(F.caught_cheating)hl.push('Got caught cheating once');if(F.bankrupt)hl.push('Went bankrupt and started over');
 const avg=s.years?Math.round(s.happySum/s.years):s.st.happy;
 const score=Math.round(avg*.6+Math.min(30,s.age/3)+Math.min(20,hl.length*3)+(sp?5:0)+Math.min(10,kids*3)+Math.min(15,Math.max(0,netWorth(s))/40000));
 return{name:s.name,age:s.age,cause:s.cause,edu:eduLabel(s),job:s.career.best||(s.job?jobTitle(s.job):'Never worked'),net:netWorth(s),spouse:sp?sp.n:'',kids,friends:people(s,'friend').length,avgHappy:avg,highlights:hl,score,
  major:s.log.filter(l=>l.m).slice(-14)}}

const API={aiEvent,aiDo,aiTalk,aiNote,aiMoneyCap,newLife,randomSetup,actions,doAction,personActions,doPerson,pending,choose,ageUp,summary,stage,jobTitle,eduLabel,netWorth,livingCost,money,
 GENDERS,BACKGROUNDS,WEALTH,TRAITS,EVENTS,JOBS,MAJORS};
root.LifeSim=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
