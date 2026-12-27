/* The city's trains and buses: who runs where, when, and how to get there. No drawing in here.
   Trains keep to a timetable worked out from the clock, so the train you see leave is the one the
   next station sees arrive, and a sign that says "2 min" is telling the truth.
   Uptown is up the map (or west on the crosstown lines), downtown is down (or east). */
(function(root){'use strict';
/* The city, told as a book. n name, x y place on the map, l which side its name goes, a the picture on its walls, w what it is known for */
const Z=(n,x,y,l,a,w)=>({n,x,y,l,a,w});
const ST={
 /* Prologue: the north, where every line begins */
 ou:Z('Once Upon Av',50,12,'r','castle','The first stop of every story.'),ol:Z('Opening Line',50,18,'r','type','Everybody here remembers how it started.'),pf:Z('Preface Park',50,24,'r','leaf','Read this part first. Then get a hot dog.'),dd:Z('Dedication St',50,30,'r','hearts','Every bench has somebody’s name on it.'),
 nb:Z('Nib St',26,12,'r','quill','Pen shops, and people with opinions about pens.'),bl:Z('Blotter Hill',26,20,'r','ink','It rains sideways and nobody minds.'),tt:Z('Title Page',26,28,'r','type','Big signs. Bigger egos.'),
 ep:Z('Epigraph Av',82,12,'r','book','Somebody wiser said it better.'),lm:Z('Lullaby Mills',82,19,'r','moon','The quietest block in the whole city.'),rh:Z('Rhyme St',75,29,'r','quill','Where every sign ends like the last one.'),
 /* Midleaf: the middle of everything */
 be:Z('Bookend Bridge',50,38,'r','bridge','Two stone lions, one very long view.'),fh:Z('Cliffhanger Heights',50,45,'r','hill','Steep stairs, and the best pizza argument in town.'),mp:Z('Maple Leaf Park',50,52,'br','leaf','Dogs, drums and one very bold squirrel.'),gs:Z('Storybook Lane',50,59,'r','garden','Home. Your block, your shops, your people.'),us:Z('Grand Library',50,66,'br','rings','Every line leads here sooner or later. So does everybody.'),tl:Z('Footlight Row',50,73,'br','curtain','Marquees, matinees and late dinners.'),cw:Z('Canal Page',50,80,'br','canal','Lanterns on the water, noodles till two.'),ft:Z('Foundry Type',50,87,'br','mural','Brick lofts, loud art, smooth ledges.'),pn:Z('Penny Press',50,94,'r','type','Yesterday’s news, half price.'),
 al:Z('Allegory Av',36,45,'r','cat','It means something. Ask anyone.'),wc:Z('West Cover',36,52,'bl','ship','Sunsets, mostly.'),gr:Z('Grimoire St',36,59,'r','moon','Candles, cats, and a shop that is only sometimes there.'),cy:Z('Scholar Yard',36,66,'bl','books','Book stalls, and people who are late to things.'),mn:Z('Manuscript Sq',36,73,'bl','quill','Everybody here is almost done with it.'),vs:Z('Verse St',36,80,'bl','book','Open mic every night, whether you like it or not.'),ba:Z('Backstory',36,87,'bl','key','There’s more to it. There always is.'),hb:Z('Harbor Binding',36,94,'l','ship','Ropes, crates, and one enormous cat.'),
 ry:Z('Ribbon River',24,66,'l','river','Slow water, fast joggers.'),br:Z('Bindery Row',24,73,'l','book','Smells like glue and good intentions.'),pp:Z('Paperback Pier',24,80,'l','waves','Bring a book. Leave a book.'),
 bb:Z('Ballad Bridge',64,40,'r','bridge','Somebody’s always singing under it.'),ob:Z('Moon Observatory',64,52,'br','planets','You can see the whole city, and one planet.'),so:Z('Sonnet Sq',64,59,'r','hearts','Fourteen benches. Fourteen first dates.'),mh:Z('Kind Word Hill',64,66,'br','hearts','The hospital, the flower carts, the kind faces.'),hk:Z('Haiku St',64,73,'br','garden','Short block. Small bridge. Enough.'),pr:Z('Prologue Lofts',64,80,'br','chimneys','Named by somebody who got lost.'),px:Z('Proofreader’s Cross',64,87,'br','type','They’ve noticed your sign has a typo.'),
 /* Folio: wide streets and far-off places */
 fp:Z('Folio Plaza',84,66,'b','rings','Five ways to go, and a very good pretzel.'),ef:Z('Moonlit Market',95,66,'b','market','Night market. Bring cash and an appetite.'),cb:Z('Chapbook Av',106,66,'b','books','Tiny shops with tiny doors.'),tb:Z('Tall Tale Blvd',117,66,'b','castle','You should’ve seen the size of it.'),wf:Z('Wayfarer Airport',130,66,'r','plane','The rest of the world starts here.'),
 vv:Z('Velvet Villain',91,59,'l','cat','The nicest neighborhood with the worst name.'),mc:Z('Moth & Candle',98,52,'b','moon','Bars with low lights and long stories.'),fz:Z('Fable Plaza',82,52,'b','castle','A fountain with nine animals. They all have a point.'),dn:Z('Dragon’s Nook',105,45,'l','dragon','Keeps its heat on all year.'),ki:Z('Kingdom Come',113,37,'l','castle','Everything’s a palace if you squint.'),qn:Z('Quest’s End',121,29,'l','key','You made it. Now what?'),ff:Z('Far Far Av',132,28,'br','dragon','It really is.'),ec:Z('Enchanted Pkwy',124,36,'r','leaf','The trees lean in to listen.'),lb:Z('Lantern Blvd',116,44,'r','market','Lit up every night of the year.'),
 le:Z('Leatherbound',130,76,'r','book','Old money, older trees.'),cd:Z('Codex Gardens',130,86,'r','garden','Tomatoes on every roof.'),bi:Z('Bibliophile Bay',130,97,'r','waves','Boats named after somebody’s favorite aunt.'),
 /* Inkwell: brick, beaches and big dinners */
 gy:Z('Ghostwriter Yards',80,80,'b','chimneys','Nobody’s ever seen who paints the murals.'),er:Z('Errata',91,80,'r','ink','They meant to call it something else.'),ty:Z('Typo Twon',85,87,'br','type','Too late to fix the signs now.'),am:Z('Ampersand Av',97,87,'t','rings','This & that & the other.'),se:Z('Serif St',106,94,'r','type','Fancy little feet on everything.'),ss:Z('Sans Serif St',114,102,'r','mural','No fancy little feet on anything.'),cc:Z('Comma Cove',122,110,'r','waves','Pause here,'),
 iw:Z('Inkwell Heights',60,108,'r','ink','Stoops, stoops, and a view worth the stairs.'),dj:Z('Dust Jacket St',67,115,'r','cat','Vintage coats as far as the eye can see.'),sy:Z('Spine St',74,122,'r','book','The street that holds the rest of it up.'),sp:Z('Last Page Beach',81,129,'r','waves','Gulls, fried fish, and a boardwalk that goes on.'),
 cl:Z('Colophon',50,110,'l','quill','The small print, but make it a neighborhood.'),ca:Z('Calligraphy Ct',58,118,'l','ink','Even the graffiti has good handwriting.'),sl:Z('Slipcase St',66,126,'l','book','Narrow houses, snug fit.'),sf:Z('Sandy Folio',74,134,'l','ship','End of the line. Mind the crabs.'),
 kq:Z('Kiln & Quill',71,97,'r','chimneys','Studios, rooftops, somebody always rehearsing.'),eg:Z('Easter Egg Alley',78,97,'r','key','Look closer.'),fn:Z('Footnote Sq',78,104,'br','type','See below.'),wd:Z('Wordsmith Works',78,112,'l','chimneys','Hammers by day, slam poetry by night.'),gl:Z('Glossary Park',85,111,'r','leaf','Every tree has a label.'),mo:Z('Moral of the St',92,118,'r','cat','And that’s why you always bring a sweater.'),he:Z('Happy Ending Beach',99,125,'br','waves','Everybody claps when the sun goes down.'),pa:Z('Pages & Pines',114,118,'r','leaf','More trees than people. Barely.'),
 /* Epilogue: the island */
 gq:Z('Epilogue Landing',30,108,'l','ship','The ferry horn is the town clock.'),af:Z('Afterword',24,114,'l','hill','Quiet lawns, loud wind chimes.'),ak:Z('Acknowledgments',24,121,'l','hearts','Everybody waves. Everybody.'),ix:Z('Index Point',24,128,'l','bridge','You can find anything here, alphabetically.')};
/* g: which tracks they share. A list may also hold corners [x,y] for the drawing. ch: which chapter it is on the map */
const LINE=(n,c,g,pts,head,off,o)=>Object.assign({n,c,s:'round',g,pts,st:pts.filter(p=>typeof p==='string'),head,off},o),TK=['ou','ol','pf','dd','be','fh','mp','gs','us','tl','cw','ft','pn',[50,98],'iw','dj','sy','sp'];
const LN={
 H:LINE('Hardcover Local','#d8352f','trunk',TK,62,[4,31]),
 X:LINE('Hardcover Express','#d8352f','trunk',['ou','pf','be','us','cw','pn','iw','sp'],78,[22,50],{s:'diamond',all:TK.filter(p=>typeof p==='string')}),
 C:LINE('Crosstown Chapter','#16857f','cross',['ry','cy','us','mh','fp','ef','cb','tb','wf'],66,[12,40]),
 P:LINE('Poetry Line','#3f8f3a','park',['ep','lm',[82,22],'rh','bb','ob','so','mh','hk','pr','px',[64,90],'kq','fn','gl','mo','he'],70,[17,47]),
 G:LINE('Goldleaf Line','#eb9a1c','gold',['ff','ec','lb',[108,52],'mc','fz','ob','mp','wc',[30,52],[24,58],'ry','br','pp',[24,81],[30,87],'ba','ft','px','ty','am',[99,87],'se','ss','cc'],72,[8,38]),
 I:LINE('Inkline','#2766c4','ink',['nb','bl','tt',[26,30],[36,40],'al','wc','gr','cy','mn','vs','ba','hb',[36,96],'cl','ca','sl','sf'],68,[26,55]),
 V:LINE('Villain Line','#8a3aa8','villain',['mn','tl','hk',[77,73],'fp','vv','mc','dn','ki','qn'],64,[14,44]),
 L:LINE('Pencil Line','#7d828a','pencil',['pp','vs','cw','pr','gy','er',[92,80],'ty',[78,94],'eg','fn','wd'],74,[20,52]),
 J:LINE('Leather Line','#8a5a34','leather',['wf','le','cd','bi',[130,102],'cc','pa',[107,125],'he'],80,[10,46]),
 E:LINE('Epilogue Line','#2a3f6e','epilogue',['pn',[44,94],'gq','af','ak','ix'],84,[30,60]),
 B12:LINE('Storybook Loop','#2f5fb5','bus',['gs','ob','mh','us'],84,[0,0],{s:'bus',loop:1})};
const BORO={Prologue:[64,17],Midleaf:[43,48.5],Folio:[108,58],Inkwell:[100,105],Epilogue:[12,121]};
const GN={trunk:'Hardcover lines',cross:'Crosstown Chapter',park:'Poetry Line',gold:'Goldleaf Line',ink:'Inkline',villain:'Villain Line',pencil:'Pencil Line',leather:'Leather Line',epilogue:'Epilogue Line',bus:'Bus'},DWELL=10,LEG=20,PASS=9,BLEG=17;
const DIR=[['Uptown','Downtown'],['Westbound','Eastbound']],dirName=(l,d)=>l==='B12'?'Loop':DIR[['cross','leather'].includes(LN[l].g)?1:0][d];
const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
let off=0;const now=()=>Date.now()/1000+off,dayOf=t=>Math.floor((t-new Date(t*1000).getTimezoneOffset()*60)/86400),hourOf=t=>new Date(t*1000).getHours();
/* one honest nuisance a day, sometimes none. Same for everybody, all day long */
function change(t){const d=dayOf(t),k=Math.floor(hash('svc'+d)*6);
 if(k===0)return{k:'local',l:'X',t:'X trains are running local today. They make every H stop.'};
 if(k===1)return{k:'skip',l:'P',d:1,s:'ob',t:'Downtown P trains skip Moon Observatory today. Ride to Sonnet Sq and come back uptown.'};
 if(k===2)return{k:'skip',l:'H',d:0,s:'mp',t:'Uptown H trains skip Maple Leaf Park today. Ride to Cliffhanger Heights and come back downtown.'};
 if(k===3)return{k:'slow',l:'C',t:'Longer waits on the C today. Somebody’s fixing a signal.'};
 return null}
const night=t=>{const h=hourOf(t);return h>=23||h<6},runs=(l,t)=>!(l==='X'&&night(t));
function alerts(t){const a=[],c=change(t);if(c)a.push(c);if(night(t))a.push({k:'night',l:'X',t:'No X trains overnight, 11 pm to 6 am. Take the H.'});return a}
const memo={};
/* the stops a train makes and the second it reaches each one. d 0 = toward the first name on the line, 1 = toward the last */
function pat(l,d,t){const c=change(t),L=LN[l],key=l+d+(c&&c.l===l?c.k+(c.d??''):'');if(memo[key])return memo[key];let s=L.st.slice();if(c&&c.l===l){if(c.k==='local')s=L.all.slice();if(c.k==='skip'&&c.d===d)s=s.filter(q=>q!==c.s)}
 if(!d&&!L.loop)s.reverse();if(L.loop){const o=s;s=[];for(let i=0;i<5;i++)s=s.concat(o);s.push(o[0])}
 const base=L.all||L.st,at=[0],by=[[]];for(let i=1;i<s.length;i++){const a=base.indexOf(s[i-1]),b=base.indexOf(s[i]),skip=L.loop?[]:(l==='X'||c&&c.l===l&&c.k==='skip')?base.slice(Math.min(a,b)+1,Math.max(a,b)):[];by.push(skip);at.push(at[i-1]+DWELL+(L.loop?BLEG:LEG)+PASS*skip.length)}
 return memo[key]={s,at,by,end:at[s.length-1]+DWELL}}
const headOf=(l,t)=>{const c=change(t);return LN[l].head*(c&&c.l===l&&c.k==='slow'?1.6:1)*(night(t)?1.4:1)};
/* next trains at a station: [{l,d,n,in:seconds until the doors open (0 or less: they are open),i,last}] */
function next(st,g,t,k=2){const O=[];for(const l in LN){const L=LN[l];if(L.g!==g||L.loop||!runs(l,t))continue;const hd=headOf(l,t);for(const d of[0,1]){const p=pat(l,d,t),i=p.s.indexOf(st);if(i<0||i===p.s.length-1)continue;const b=L.off[d]+p.at[i];let n=Math.ceil((t-DWELL+.6-b)/hd);for(let j=0;j<k;j++,n++)O.push({l,d,n,i,in:b+n*hd-t,to:p.s[p.s.length-1],hd})}}return O.sort((a,b)=>a.in-b.in)}
/* trains that end here still have to pull in and let people off: used for drawing a platform */
function calls(st,g,t){const O=[];for(const l in LN){const L=LN[l];if(L.g!==g||L.loop||!runs(l,t))continue;const hd=headOf(l,t);for(const d of[0,1]){const p=pat(l,d,t),i=p.s.indexOf(st),b=L.off[d];if(i>=0){const n=Math.ceil((t-DWELL-6-b-p.at[i])/hd);O.push({l,d,n,at:b+n*hd+p.at[i],i,last:i===p.s.length-1,first:i===0})}else{/* an express goes through on the way */const j=p.by.findIndex(q=>q.includes(st));if(j>0){const q=d?p.by[j].indexOf(st):p.by[j].length-1-p.by[j].indexOf(st),leg=p.at[j]-p.at[j-1]-DWELL,z=p.at[j-1]+DWELL+leg*(q+1)/(p.by[j].length+1),n=Math.ceil((t-7-b-z)/hd);O.push({l,d,n,at:b+n*hd+z,pass:1})}}}}return O}
/* where a train is: at a stop (dw) or between two (u from 0 to 1) */
function where(r,t){const p=r.p,s=t-r.t0;if(s<0)return{i:0,dw:1,left:DWELL-s,s};for(let i=0;i<p.s.length;i++){if(s<p.at[i]+DWELL)return s>=p.at[i]?{i,dw:1,left:p.at[i]+DWELL-s,in:s-p.at[i]}:{i:i-1,dw:0,u:(s-p.at[i-1]-DWELL)/(p.at[i]-p.at[i-1]-DWELL),left:p.at[i]-s}}return{i:p.s.length-1,end:1,dw:1,left:0}}
const board=(l,d,n,t)=>{const p=pat(l,d,t);return{l,d,n,p,t0:LN[l].off[d]+n*headOf(l,t)}},busBoard=(st,t,inn=2)=>{const p=pat('B12',1,t),i=p.s.indexOf(st);return{l:'B12',d:1,n:0,p,t0:t-inn-p.at[i]}};
const groups=st=>[...new Set(Object.keys(LN).filter(l=>!LN[l].loop&&(LN[l].all||LN[l].st).includes(st)).map(l=>LN[l].g))],lines=st=>Object.keys(LN).filter(l=>LN[l].st.includes(st));
/* the quickest way: fewest seconds counting an average wait and a walk for every change */
function route(a,b,t,bus=true){if(a===b)return[];const D={},Q=[],K=(s,l,d)=>s+'|'+l+'|'+d,put=(k,c,fr)=>{if(D[k]&&D[k].c<=c)return;D[k]={c,fr};Q.push([c,k])};put(K(a,'',0),0,null);
 while(Q.length){Q.sort((x,y)=>x[0]-y[0]);const[c,k]=Q.shift();if(D[k].c<c)continue;const[s,l,dd]=k.split('|'),d=+dd;if(s===b&&!l){const L=[];let q=k;while(q){const f=D[q].fr;if(!f)break;const[s0,l0,d0]=f.split('|'),[s1,l1,d1]=q.split('|');if(l1&&l1===l0&&d1===d0){const e=L[0];if(e&&e.o){e.n++;e.a=s0}else L.unshift({l:l1,d:+d1,a:s0,b:s1,n:1,o:1})}else if(L[0])L[0].o=0;q=f}return L.map(({o,...e})=>Object.assign(e,{to:LN[e.l].loop?null:pat(e.l,e.d,t).s.slice(-1)[0]}))}
  if(l){put(K(s,'',0),c+1,k);const p=pat(l,d,t),i=p.s.indexOf(s);if(i>=0&&i<p.s.length-1)put(K(p.s[i+1],l,d),c+p.at[i+1]-p.at[i],k)}
  else for(const m in LN){if(!runs(m,t)||LN[m].loop&&!bus)continue;for(const e of LN[m].loop?[1]:[0,1]){const p=pat(m,e,t),i=p.s.indexOf(s);if(i>=0&&i<p.s.length-1)put(K(s,m,e),c+headOf(m,t)/2+(c?16:0),k)}}}return null}
/* one step in plain words */
const step=(e,i)=>`${i?'Change to':'Take'} the ${e.l} ${LN[e.l].loop?'bus':dirName(e.l,e.d).toLowerCase()+' toward '+ST[e.to].n}. Ride ${e.n} stop${e.n>1?'s':''} to ${ST[e.b].n}.`;
/* ---------------- where your neighbors go ----------------
   at a stop, h hours, wd 1 for weekdays only. g lines for the way there, b lines for the way home */
const JOBS={
 d0:{n:'teaches a dance class',at:'tl',h:[15,21],g:['My six o’clock class still counts out loud. On stage.','I’m teaching the turn today. Pray for my students.'],b:['Somebody finally hit the turn! I cried a little.','My voice is gone. My knees left first.']},
 d1:{n:'runs costumes to the theaters',at:'mn',h:[11,17],g:['I’m delivering one giant lobster suit. No, I can’t explain.','They need forty wigs by noon. FORTY.'],b:['The lobster suit fit. Nobody clapped. Rude.','I left a wig on the train. It has its own seat now.']},
 c0:{n:'gives tours at the Grand Library',at:'us',h:[10,16],g:['My eleven o’clock tour asks where the bathroom is. Every time.','I know which statue has a secret. That’s why they pay me.'],b:['A man asked if the books were real, sweetheart. I kept walking.','Three tours, one proposal, two lost gloves. A normal day.']},
 c1:{n:'cooks for the ferry crew',at:'gq',h:[9,14],g:['Twenty sailors, one oven. Somebody has to feed these people.','They tried a sandwich machine out there. A MACHINE.'],b:['Every plate came back empty. That’s how you say I love you.','The captain had thirds. I’m not one to brag. He had thirds.']},
 nb:{n:'keeps the rooftop tomatoes',at:'cd',h:[8,13],g:['The tomatoes on the roof like me to come early.','There’s frost talk. I’d better go sit with the seedlings.'],b:['First red one of the week. I said thank you to it.','I’ve got soil in my sleeves. It’s the good kind.']},
 w0:{n:'runs the front desk at the hospital',at:'mh',h:[8,15],wd:1,g:['I’m on the desk today. I brought muffins, they forget to eat.','If you ever need a doctor, honey, ask for my desk.'],b:['Two babies today! Two! I’m wrecked.','I told a surgeon to put on a jacket. He did.']},
 w1:{n:'hosts the open mic',at:'vs',h:[18,24],g:['I host tonight. Eleven poets. Nine about rain.','Somebody has to hold the microphone and look sad.'],b:['A stranger read something true tonight. I’m still there, a little.','They clapped with their fingers. It sounds like rain, actually.']},
 w2:{n:'works a stall of vintage coats',at:'dj',h:[12,18],g:['I’ve got a coat rack with my name on it. The rack’s from 1961.','I’m selling jackets to people who’ll like them in two years.'],b:['I sold the green one. I’m grieving.','Someone called my stall “cute.” It’s an archive.']},
 d2:{n:'dresses windows at a boutique',at:'vv',h:[10,17],g:['The window needs me. You should see what they did to the scarves.','Six mannequins, no taste. I’m needed.'],b:['The window is perfect. Nobody breathe near it.','They asked for “fun.” I gave them navy.']},
 jg:{n:'crunches numbers downtown',at:'fz',h:[7,17],wd:1,g:['If I catch this train I’m four minutes up on yesterday.','Three meetings, two of them about meetings.'],b:['Inbox at nine. NINE. I might frame it.','My commute was 11% better today. I made a chart.']}};
/* errands across the city: [who may take it (0 for anyone), stop, what for, what comes home, the way there, the way home] */
const TRIPS=[
 [0,'ef','the night market','paper','The dumpling cart moved to the other corner. I have to find it.','I went for one thing. The market doesn’t sell one thing.'],
 [0,'cy','the book stalls','books','There’s a stall by the gate that sells them by weight.','Four dollars a pound. I bought nine pounds.'],
 [0,'cb','the tiny shops','gift','I need a birthday present, and I need it yesterday.','The door came up to my shoulder. The prices didn’t.'],
 [0,'sp','the beach','', 'I’m going to look at the water until I feel normal.','A gull took my fries. We made eye contact.'],
 [0,'cw','noodles by the canal','paper','Noodles. Canal. Don’t try to stop me.','I brought extra. You didn’t hear it from me.'],
 [0,'mp','the big park','', 'The squirrel and I have unfinished business.','The squirrel won.'],
 [0,'ry','a walk by the river','', 'Slow water fixes a fast week.','I counted boats till I forgot what I was mad about.'],
 [0,'mh','the flower carts','flowers','They’ve got peonies by the hospital. For about a minute.','Last bunch! I outran a dentist.'],
 [0,'am','the discount shops','box','Everything’s half off and I’m weak.','It was on sale. I don’t know what it is, but it was on sale.'],
 [0,'gl','the park with the labels','', 'I like a tree that introduces itself.','I met a very nice elm.'],
 [0,'wf','the airport','', 'My cousin lands at four. Which means six.','They landed! They brought one bag for them and three for me.'],
 ['nb','le','old seed catalogs','books','A man out there has seed books from before the war.','He threw in a packet nobody can name. I’m so excited.'],
 ['d0','kq','a rehearsal on a roof','', 'Rooftop rehearsal. If I fall, I fall on beat.','We danced till somebody’s aunt yelled. Best crowd all year.'],
 ['d1','eg','something hidden','box','I got a map in the mail. Unsigned. Obviously I’m going.','I found it. I can’t open it in front of you.'],
 ['d2','ty','fabric','paper','The good wool goes by noon. I’ll be polite until eleven.','Charcoal wool. Look, don’t touch.'],
 ['c1','cc','clams','paper','I know a guy with a boat. He knows a guy with clams.','Smell that! That’s the OCEAN!'],
 ['c0','tb','lunch with old friends','', 'We’ve had the same table since forever, and the same argument.','I can’t repeat any of it. Sit down, I’ll repeat it.'],
 ['w0','ob','the seabirds','', 'There’s a tern out by the observatory. A tern! In the city!','I saw it, honey. I dropped my sandwich, but I saw it.'],
 ['w1','mc','a candle shop','gift','I write better by candle. Or I look better failing.','It smells like a library that forgave you.'],
 ['w2','pn','a printer’s sale','box','They’re clearing out old type. I’ll be first in line, ironically.','I own the letter Q now. In lead.'],
 ['jg','bi','a long run home','', 'I ride out and I run back. It’s efficient.','New personal best! I also can’t feel my face.']];
/* what sends this neighbor out right now. work: is a shift due. r gives numbers from 0 to 1 */
function errand(id,t,worked,r=Math.random,home='gs'){const J=JOBS[id],d=new Date(t*1000),h=d.getHours(),wk=d.getDay()%6!==0;let q=null;
 if(J&&!worked&&h>=J.h[0]&&h<J.h[1]-1&&(wk||!J.wd))q={k:'work',at:J.at,n:J.n,bag:'',g:J.g[Math.floor(r()*J.g.length)],b:J.b[Math.floor(r()*J.b.length)]};
 else{const L=TRIPS.filter(x=>(x[0]===0||x[0]===id)&&(!J||x[1]!==J.at)&&!(h>=22||h<6?['cb','gl','mp','cy','wf','ob'].includes(x[1]):0)),own=L.filter(x=>x[0]===id),x=own.length&&r()<.3?own[Math.floor(r()*own.length)]:L[Math.floor(r()*L.length)];q={k:'trip',at:x[1],n:x[2],bag:x[3],g:x[4],b:x[5]}}
 const w=route(home,q.at,t)||[];q.how=w[0]&&LN[w[0].l].loop?'bus':'sub';q.l=w[0]?w[0].l:'H';q.sec=w.reduce((a,e)=>a+e.n*30+20,0);q.s=ST[q.at].n;return q}
root.Transit={ST,LN,JOBS,TRIPS,errand,BORO,GN,DWELL,now,shift(s){off+=s},hash,dayOf,change,alerts,night,runs,pat,next,calls,where,board,busBoard,groups,lines,route,step,dirName,headOf};
if(typeof module!=='undefined')module.exports=root.Transit})(typeof window!=='undefined'?window:globalThis);
