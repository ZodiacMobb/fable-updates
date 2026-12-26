{
/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a),ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const fmt=n=>{n=Math.floor(n);const a=Math.abs(n);if(a<1e4)return(n<0?'-$':'$')+a.toLocaleString('en-US');const u=['K','M','B','T','Qa','Qi','Sx','Sp'];let i=-1,v=a;while(v>=1000&&i<u.length-1){v/=1000;i++}return(n<0?'-$':'$')+(v<100?v.toFixed(1):Math.floor(v))+u[i]};
const GEMI='<svg viewBox="0 0 24 24" style="width:1.05em;height:1.05em;vertical-align:-.16em"><path d="M6 3h12l4.5 6L12 21 1.5 9z" fill="#3d9bff" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/><path d="M5 8.5 7.5 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
const gem=n=>n+'&nbsp;'+GEMI;
const dstr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>dstr(new Date());
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dstr(d)};
const dur=s=>{s=Math.max(0,Math.round(s));if(s<60)return s+'s';if(s<3600)return Math.floor(s/60)+'m '+(s%60)+'s';return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m'};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)/4294967295};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK='#2b1630';

/* ================= data ================= */
const F={
coffee:['Coffee',2,'<ellipse cx="11" cy="20.5" rx="9" ry="2" fill="#ddd" stroke="#2b1630"/><path d="M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" fill="#fff" stroke="#2b1630" stroke-width="1.5"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" fill="none" stroke="#2b1630" stroke-width="1.5"/><path d="M6 9.5h10" stroke="#6b4430" stroke-width="2.4"/>'],
pancakes:['Pancakes',4,'<ellipse cx="12" cy="18.5" rx="10.5" ry="3" fill="#eee" stroke="#2b1630"/><ellipse cx="12" cy="16" rx="8" ry="2.6" fill="#d38b42" stroke="#2b1630" stroke-width=".8"/><ellipse cx="12" cy="13" rx="8" ry="2.6" fill="#e5a457" stroke="#2b1630" stroke-width=".8"/><ellipse cx="12" cy="10" rx="8" ry="2.6" fill="#f0b968" stroke="#2b1630" stroke-width=".8"/><rect x="10" y="7" width="4" height="3" rx="1" fill="#ffe27a" stroke="#2b1630" stroke-width=".6"/><path d="M6 10q1 5 2 1q1 4 2 0" fill="#8a3e16"/>'],
burger:['Burger',6,'<path d="M3 11a9 7 0 0 1 18 0z" fill="#e8a045" stroke="#2b1630"/><rect x="3" y="11" width="18" height="2" fill="#6cc04a"/><rect x="3" y="13" width="18" height="3" rx="1.2" fill="#6b3a22"/><rect x="3" y="16" width="18" height="1.6" fill="#ffcf3a"/><path d="M3 17.5h18v1a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z" fill="#e09a40" stroke="#2b1630"/><circle cx="9" cy="7" r=".8" fill="#fff6d8"/><circle cx="14" cy="6" r=".8" fill="#fff6d8"/>'],
pie:['Cherry pie',7,'<path d="M3 17L21 10v7z" fill="#f2c27a" stroke="#2b1630"/><path d="M3 17L21 10" stroke="#d9984a" stroke-width="3"/><path d="M3 17h18v3H3z" fill="#e0a85e" stroke="#2b1630"/><circle cx="14" cy="14.5" r="1.6" fill="#c8202e"/><circle cx="17.5" cy="14" r="1.6" fill="#c8202e"/><circle cx="10.5" cy="16" r="1.4" fill="#c8202e"/>'],
shake:['Milkshake',5,'<path d="M6 8h12l-2 13H8z" fill="#f7a6c0" stroke="#2b1630"/><path d="M5.5 8a6.5 3.5 0 0 1 13 0" fill="#fff" stroke="#2b1630"/><path d="M14 7l3-6" stroke="#2fa89c" stroke-width="1.6"/><circle cx="12" cy="3.8" r="1.8" fill="#d4202e" stroke="#2b1630" stroke-width=".6"/>'],
steak:['Steak dinner',10,'<ellipse cx="12" cy="16" rx="11" ry="4.5" fill="#eee" stroke="#2b1630"/><path d="M5 13c0-4 5-6 9-5s6 3 5 6-5 4-9 4-5-2-5-5z" fill="#8c3d22" stroke="#2b1630"/><path d="M8 12c2-2 6-2 8 0" stroke="#b55a34" stroke-width="1.2" fill="none"/><circle cx="15" cy="13" r="1.6" fill="#f3e3c8"/><circle cx="5.5" cy="17" r="1.4" fill="#6cc04a"/>'],
lobster:['Lobster',14,'<ellipse cx="12" cy="14" rx="4" ry="6.5" fill="#e0402e" stroke="#2b1630"/><path d="M8.5 10l-4-5M15.5 10l4-5" stroke="#e0402e" stroke-width="2"/><ellipse cx="4" cy="5" rx="2.6" ry="2" fill="#e0402e" stroke="#2b1630" stroke-width=".8"/><ellipse cx="20" cy="5" rx="2.6" ry="2" fill="#e0402e" stroke="#2b1630" stroke-width=".8"/><path d="M9 20l3 2.5 3-2.5z" fill="#c8301e"/><path d="M8.5 13h7M8.5 16h7" stroke="#b5261a"/>'],
lemonade:['Lemonade',2,'<path d="M7 5h10l-1.5 16h-7z" fill="#fff59a" stroke="#2b1630"/><circle cx="16.5" cy="6" r="3.2" fill="#ffe14a" stroke="#2b1630" stroke-width=".8"/><path d="M11 1.5v7" stroke="#2fa89c" stroke-width="1.4"/>'],
taco:['Taco',4,'<path d="M4 16q2-6 4-3q2-5 4-1q2-5 4 0q2-4 4 3" fill="#6cc04a" stroke="#2b1630" stroke-width=".6"/><circle cx="9" cy="13.5" r="1.3" fill="#e0402e"/><circle cx="14" cy="13" r="1.3" fill="#e0402e"/><path d="M2 18a10 9 0 0 1 20 0z" fill="#f2c25a" stroke="#2b1630"/>'],
icecream:['Ice cream',3,'<path d="M8 12l4 10 4-10z" fill="#e8b060" stroke="#2b1630"/><circle cx="12" cy="8.5" r="4.5" fill="#f7a6c0" stroke="#2b1630" stroke-width=".8"/><circle cx="9" cy="11" r="3" fill="#b5e6c8" stroke="#2b1630" stroke-width=".8"/><circle cx="15" cy="11" r="3" fill="#fff3c4" stroke="#2b1630" stroke-width=".8"/><circle cx="12" cy="4" r="1.3" fill="#d4202e"/>'],
salad:['Garden salad',4,'<circle cx="8" cy="11" r="3" fill="#6cc04a"/><circle cx="13" cy="10" r="3.4" fill="#4fa83a"/><circle cx="17" cy="11" r="2.6" fill="#8fd65a"/><circle cx="11" cy="9" r="1.3" fill="#e0402e"/><path d="M3 12h18a9 7 0 0 1-18 0z" fill="#fff" stroke="#2b1630" stroke-width="1.2"/>'],
tea:['Bubble tea',3,'<path d="M6 7h12l-1.5 14h-9z" fill="#e8c9a0" stroke="#2b1630"/><circle cx="9.5" cy="18" r="1.2" fill="#3a2418"/><circle cx="12.5" cy="19" r="1.2" fill="#3a2418"/><circle cx="14.5" cy="17" r="1.2" fill="#3a2418"/><path d="M5.5 7h13" stroke="#fff" stroke-width="2"/><path d="M13 7l2-6" stroke="#ff5a5f" stroke-width="2"/>'],
dumpling:['Dumplings',5,'<ellipse cx="12" cy="18" rx="10.5" ry="2.8" fill="#c9e2d0" stroke="#2b1630"/><path d="M3 16q9-14 18 0z" fill="#f6ead2" stroke="#2b1630"/><path d="M7 11q1 2 2 0q1 2 2 0q1 2 2 0q1 2 2 0" stroke="#d6c09a" fill="none"/>'],
noodles:['Ramen',7,'<path d="M2 9l20-6M4 11l18-4" stroke="#8a5a30" stroke-width="1.4"/><path d="M3 12h18a9 8 0 0 1-18 0z" fill="#e0402e" stroke="#2b1630"/><path d="M5 12q2-4 3 0q2-4 3 0q2-4 3 0q2-4 3 0q1-3 2 0" stroke="#ffe08a" stroke-width="1.6" fill="none"/><circle cx="16" cy="11" r="2" fill="#fff" stroke="#f0b02a"/>'],
sushi:['Sushi',6,'<rect x="3" y="11" width="8" height="7" rx="3" fill="#fff" stroke="#2b1630" stroke-width=".8"/><rect x="2.5" y="9" width="9" height="4" rx="2" fill="#ff8a5a" stroke="#2b1630" stroke-width=".8"/><rect x="13" y="11" width="8" height="7" rx="3" fill="#fff" stroke="#2b1630" stroke-width=".8"/><rect x="12.5" y="9" width="9" height="4" rx="2" fill="#ff8a5a" stroke="#2b1630" stroke-width=".8"/><rect x="12.5" y="13" width="9" height="2" fill="#24302a"/><rect x="2.5" y="13" width="9" height="2" fill="#24302a"/>'],
donut:['Donut',3,'<circle cx="12" cy="12" r="9" fill="#e0a860" stroke="#2b1630"/><circle cx="12" cy="11.5" r="7.6" fill="#f78fb3"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="#2b1630" stroke-width=".8"/><path d="M8 7l1 1M15 7l1-1M17 12l1 1M7 14l-1 1M10 16l1 1M14 16l1-1" stroke="#fff" stroke-width="1.3"/>'],
cupcake:['Cupcake',4,'<path d="M6 13h12l-2 8H8z" fill="#5bb3e0" stroke="#2b1630"/><path d="M5 13q0-6 7-6t7 6z" fill="#fff0f5" stroke="#2b1630"/><path d="M7 11q5-3 10 0" stroke="#f7a6c0" stroke-width="1.6" fill="none"/><circle cx="12" cy="5.5" r="1.8" fill="#d4202e" stroke="#2b1630" stroke-width=".6"/>'],
cake:['Layer cake',8,'<path d="M3 10l9-5 9 5z" fill="#fff0f5" stroke="#2b1630"/><rect x="3" y="10" width="18" height="10" fill="#f7c6d6" stroke="#2b1630"/><rect x="3" y="13" width="18" height="2" fill="#8a4a2a"/><rect x="3" y="17" width="18" height="2" fill="#8a4a2a"/><circle cx="12" cy="6" r="1.5" fill="#d4202e"/>'],
pizza:['Pizza slice',6,'<path d="M12 22L3 5q9-4 18 0z" fill="#ffd36a" stroke="#2b1630"/><path d="M3 5q9-4 18 0l-1 2.4q-8-3-16 0z" fill="#d9944a"/><circle cx="10" cy="10" r="1.6" fill="#d4402e"/><circle cx="14" cy="12.5" r="1.6" fill="#d4402e"/><circle cx="12" cy="17" r="1.3" fill="#d4402e"/>']};
const food=(k,st='')=>`<svg viewBox="0 0 24 24" style="${st}">${F[k][2]}</svg>`;
const COIN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc53d" stroke="#2b1630" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#e09a1a" stroke-width="1.5"/><text x="12" y="16.3" text-anchor="middle" font-size="11" font-family="Lilita One,sans-serif" fill="#8a5a00">$</text></svg>';
const PRICE=[3,6,12,20,35,70,150],UNLOCK=[0,0,100,400,1500,5000,18000];
const THEMES=[
{n:'Diner',w:'#e23d4b',t:'#ffffff',a:'#26201f',b:'#f4efe8',bo:'#b8283a',tp:'#dff3ef',m:['coffee','pancakes','burger','pie','shake','steak','lobster']},
{n:'Beach Shack',w:'#1fa3a1',t:'#ffe08a',a:'#e3c58e',b:'#f2dcae',bo:'#f2845c',tp:'#fff6e0',m:['lemonade','taco','icecream','burger','salad','shake','lobster']},
{n:'Noodle Bar',w:'#24304f',t:'#ff6b5e',a:'#3b2a22',b:'#4f3a2e',bo:'#d94a3f',tp:'#f3e6cc',m:['tea','dumpling','salad','noodles','sushi','icecream','lobster']},
{n:'Bakery Café',w:'#f08fae',t:'#fff6ee',a:'#d7b48e',b:'#e8cba6',bo:'#5cae9c',tp:'#ffffff',m:['coffee','donut','cupcake','pancakes','pie','tea','cake']},
{n:'Pizzeria',w:'#2f7d4a',t:'#fff2d6',a:'#b23a2e',b:'#f3ead8',bo:'#b23a2e',tp:'#ffffff',m:['lemonade','salad','pizza','noodles','icecream','steak','cake']},
{n:'Rooftop Bistro',w:'#3a2c5a',t:'#ff9fb2',a:'#565064',b:'#6c6579',bo:'#e8a33d',tp:'#f6f2ea',m:['tea','salad','sushi','noodles','steak','cake','lobster']},
{n:'Garden Tea Room',w:'#7fb58a',t:'#fff6ee',a:'#e9dcc4',b:'#f6efe0',bo:'#e58fa6',tp:'#ffffff',m:['tea','coffee','cupcake','salad','pie','cake','sushi']},
{n:'Ice Cream Parlor',w:'#ff9fc0',t:'#ffffff',a:'#bff0e0',b:'#fff4f8',bo:'#4cc9b0',tp:'#ffffff',m:['icecream','shake','donut','cupcake','lemonade','pie','cake']},
{n:'Seaside Seafood',w:'#2f6f9a',t:'#ffe8b0',a:'#c7a77a',b:'#dcc39a',bo:'#e85d4a',tp:'#f6f2ea',m:['lemonade','salad','sushi','noodles','taco','steak','lobster']},
{n:'Food Truck Plaza',w:'#ffb02e',t:'#2b1630',a:'#c9c2b8',b:'#ddd6cc',bo:'#3d9bff',tp:'#fff6e0',m:['lemonade','taco','burger','pizza','shake','icecream','steak']}];
const DELUXE=['',' Deluxe',' Royale',' Galaxy',' Legend'];
const PAINTS=[['Bubblegum','#f6a9c0'],['Sky','#8fcbea'],['Mint','#a6e3b0'],['Butter','#ffd96a'],['Lilac','#c6b2f2'],['Peach','#f7aa82'],['Chalk','#f7f2ea']];
const SHAPES=['<path d="M12 21S3 15 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 6-9 12-9 12z"/>','<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>','<path d="M12 2.5s7 8 7 12.5a7 7 0 0 1-14 0C5 10.5 12 2.5 12 2.5z"/>','<path d="M12 6.5a3.4 3.4 0 1 1 5 4.2 3.4 3.4 0 1 1-1.6 5.6 3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1-1.6-5.6A3.4 3.4 0 1 1 12 6.5z"/>','<path d="M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z"/>'];
const TN=['Cottage','Bungalow','Townhouse','Farmhouse','Villa','Mansion','Lake house','Beach estate','Hilltop manor','Castle'];
const tierName=t=>t<TN.length?TN[t]:'Castle '+(t-TN.length+2);
const tierPrice=t=>Math.round(300*3.2**t);
const HOODS=['Old Mill','Cherry Hill','Bayside','Maple Grove','Sunset Ridge','Harbor View','Willow Creek','Kingsbridge','Crown Heights','Starfall'];
const STREETS=['Maple','Birch','Cherry','Willow','Sunset','Juniper','Harbor','Clover','Poppy','Hazel','Orchard','Linden','Primrose','Cedar'],SUF=['St','Ave','Ln','Ct','Rd','Way'];
const TK={pests:['Evict the raccoons',20,.03,.15],clean:['Haul trash & scrub grime',30,.03,.22],pipes:['Fix leaky pipes',30,.05,.18],roof:['Patch the roof',40,.08,.22],windows:['Fix broken windows',30,.06,.2],paint:['Paint the walls',35,.06,.22],fence:['Rebuild the fence',25,.04,.12],garden:['Revive the yard',30,.05,.18],pool:['Scrub the green pool',35,.06,.2],furnish:['Furnish & stage',50,.15,.32]};
const TORDER=Object.keys(TK);
const NEEDS=[['energy','Energy',1500,'<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#ffc53d" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/>'],['hunger','Hunger',1100,'<path d="M4 11h16a8 8 0 0 1-16 0z" fill="#ff8a3a" stroke="#2b1630" stroke-width="2"/><path d="M8 8q0-3 2-4M12 8q0-3 2-4" stroke="#2b1630" stroke-width="1.6" fill="none"/>'],['fun','Fun',1700,'<circle cx="12" cy="12" r="9" fill="#3d9bff" stroke="#2b1630" stroke-width="2"/><path d="M7.5 13.5q4.5 5 9 0" stroke="#2b1630" stroke-width="2" fill="none"/><circle cx="9" cy="9.5" r="1.3" fill="#2b1630"/><circle cx="15" cy="9.5" r="1.3" fill="#2b1630"/>'],['social','Social',2000,'<path d="M3 5h14v9H9l-4 4v-4H3z" fill="#ff6f91" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/><path d="M18 9h3v8h-2v3l-3-3h-5" fill="#fff" stroke="#2b1630" stroke-width="1.6" stroke-linejoin="round"/>']];
const ACTS=[{k:'sleep',n:'Take a nap',need:'energy',amt:100,d:20,c:0},{k:'eat',n:'Eat a meal',need:'hunger',amt:75,d:6,c:8},{k:'play',n:'Play video games',need:'fun',amt:65,d:10,c:0},{k:'call',n:'Call a friend',need:'social',amt:60,d:8,c:0},{k:'read',n:'Read a book',need:'fun',amt:55,d:12,c:0},{k:'gym',n:'Hit the gym',need:'fun',amt:30,d:12,c:5,xp:'handy'},{k:'cook',n:'Practice cooking',need:'hunger',amt:40,d:12,c:10,xp:'cook'}];
const HOMES=['Tiny studio'].concat(TN);
const SKIN=['#fde0cc','#f0bf9a','#c98d62','#8d5a3b','#5e3a26','#ffe9dc','#e8b48c','#b07448','#6e4228','#3f2618'],HAIR=['#2b1a12','#5a3420','#c4752e','#e8c66a','#1a1a1a','#b8432f','#7a5af0','#ff7fb0','#4fb6c9','#d9d4cf','#f4ead0','#8a3a22','#3b4a8a'],SHIRT=['#2f9e95','#f0a63a','#5b7be0','#e05a8a','#7cc456','#8a5ad8','#f2d24b','#e23d4b','#2b2b38'];
const EYES=['#5a3a22','#2f6b8a','#3f7a3a','#7a4a2a','#4a3a6a','#8a6a2a','#6b7f8f'];
const HAIRS=[['Short',0],['Long',0],['Bun',0],['Curly',0],['Afro puff',25],['Pigtails',25],['Mohawk',30],['Bob',25],['Buzz cut',0],['Side part',0],['Fade',0],['Long straight',0],['Braids',20],['Locs',20],['Man bun',20],['Slick back',0]]
const GENDERS=['Woman','Man','Non-binary'],BODIES=['Slim','Average','Broad','Curvy'],BEARDS=['None','Stubble','Mustache','Short beard','Full beard','Goatee'];
const OUTFITS=[['Tee',0],['Stripes',20],['Overalls',25],['Dress',30],['Jacket',35],['Apron',20],['Hoodie',0],['Suit & tie',40],['Sweater vest',25],['Varsity jacket',35],['Floral dress',35],['Tank & necklace',20]];
const ACCS=[['None',0],['Glasses',15],['Shades',20],['Bow',15],['Cap',20],['Beret',30],['Headphones',30],['Chef hat',40],['Crown',150],['Hard hat',15],['Flower crown',25],['Beanie',0],['Cowboy hat',30],['Hoop earrings',15],['Headband',0],['Gold specs',20],['Bandana',20],['Cat ears',35],['Halo',60],['Bucket hat',25]];
const STAFF=[
{id:'rosa',n:'Rosa',role:'cook',r:0,l:{skin:2,hair:0,hs:2,shirt:7,ss:5,acc:7}},
{id:'benny',n:'Benny',role:'serve',r:0,l:{skin:0,hair:3,hs:0,shirt:2,ss:0,acc:0}},
{id:'dot',n:'Dot',role:'tips',r:0,l:{skin:1,hair:5,hs:5,shirt:3,ss:3,acc:3}},
{id:'hank',n:'Hank',role:'build',r:0,l:{skin:3,hair:4,hs:0,shirt:6,ss:2,acc:4}},
{id:'mae',n:'Mae',role:'cook',r:1,l:{skin:4,hair:4,hs:4,shirt:0,ss:5,acc:0}},
{id:'juno',n:'Juno',role:'serve',r:1,l:{skin:1,hair:8,hs:7,shirt:5,ss:1,acc:1}},
{id:'ollie',n:'Ollie',role:'build',r:1,l:{skin:0,hair:2,hs:3,shirt:4,ss:2,acc:0}},
{id:'priya',n:'Priya',role:'tips',r:1,l:{skin:2,hair:0,hs:1,shirt:1,ss:3,acc:0}},
{id:'clove',n:'Captain Clove',role:'cook',r:2,l:{skin:3,hair:1,hs:3,shirt:8,ss:4,acc:7}},
{id:'sunny',n:'Sunny',role:'luck',r:2,l:{skin:0,hair:3,hs:5,shirt:6,ss:3,acc:2}},
{id:'marisol',n:'Marisol',role:'build',r:2,l:{skin:2,hair:5,hs:4,shirt:2,ss:2,acc:4}},
{id:'lou',n:'Lou the Legend',role:'tips',r:3,l:{skin:4,hair:4,hs:6,shirt:7,ss:4,acc:2}},
{id:'fig',n:'Granny Fig',role:'cook',r:3,l:{skin:1,hair:6,hs:2,shirt:5,ss:5,acc:1}}];
const RAR=['Common','Rare','Epic','Legendary'],RBON=[.05,.1,.2,.35];
const ROLE={cook:'Faster cooking',serve:'More patient customers',tips:'Bigger tips',build:'Stronger renovations',luck:'More gems from goals'};
const REGULARS=['Kiki','Marcus','Dee','Tomás','Lena','Big Jim','Noor','Ray','Bea','Sol'];
const ACH=[['served','Serve customers',10,5],['flipped','Flip houses',1,3],['owned','Keep houses you flipped',1,4],['furn','Buy furniture',5,4],['tasks','Finish renovation jobs',5,4],['earned','Earn money',1000,10],['perfect','Get big tips',10,5],['vip','Serve VIPs',3,4],['matches','Make paint matches',25,4],['acts','Take care of yourself',5,4],['rest','Own restaurants',2,2],['boxes','Open mystery boxes',3,3],['booksN','Shelve books',1,3]];
const WHEEL=[['5 gems',{g:5},20,'#3d9bff'],['Cash',{c:15},18,'#ff4d63'],['15 gems',{g:15},10,'#1bb5a5'],['Box',{box:0},8,'#a35cf0'],['Big cash',{c:40},12,'#ff8a3a'],['2x boost',{boost:300},8,'#e0a400'],['10 gems',{g:10},16,'#e05a8a'],['50 gems',{g:50},3,'#55285c']];
const DAILY=[[5,20],[5,30],[10,40],[10,60],[15,80],[20,100],[40,200]];
const GENRES=[['Fantasy','#7a4fe0','gems','More gems from goals and achievements'],['Romance','#e0507a','social','Social drops slower, tips go up'],['Mystery','#2f6b5a','tips','Bigger tips'],['Sci-fi','#2f8cff','cook','Faster cooking'],['Thriller','#b8283a','build','Stronger renovations'],['Horror','#3a2a3a','serve','More patient customers'],['Self-help','#f0a63a','xp','More XP'],['Biography','#8a5a34','crew','Faster renovation crew'],['Cookbook','#6cb84a','cook','Faster cooking'],['Classic','#55285c','all','Extra earnings'],['Other','#1bb5a5','all','Extra earnings']];
const NOOK_UNL=[[1,'Mug of tea'],[3,'Potted monstera'],[5,'Fairy lights'],[8,'Sleepy cat'],[12,'Candles'],[16,'Spinning globe'],[20,'Record player'],[30,'Hanging plants'],[38,'Second bookcase'],[50,'Telescope'],[82,'Third bookcase']];

/* ================= sound effects (generated live) ================= */
const SFX={ctx:null,last:{}};
function ac(){try{if(!SFX.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;SFX.ctx=new C();SFX.g=SFX.ctx.createGain();SFX.g.connect(SFX.ctx.destination)}if(SFX.ctx.state==='suspended')SFX.ctx.resume();SFX.g.gain.value=S&&S.set.sfx?S.set.svol:0;return SFX.ctx}catch(e){return null}}
function tone(f,d,{type='sine',v=.3,at=0,slide=0,att=.005}={}){const c=ac();if(!c||!S.set.sfx)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(SFX.g);o.start(t);o.stop(t+d+.03)}
function noise(d,{v=.2,at=0,f=2000,q=1,type='bandpass',sweep=0}={}){const c=ac();if(!c||!S.set.sfx)return;if(!SFX.nb){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;SFX.nb=b}
 const t=c.currentTime+at,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=SFX.nb;fl.type=type;fl.frequency.setValueAtTime(f,t);if(sweep)fl.frequency.exponentialRampToValueAtTime(sweep,t+d);fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(SFX.g);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const J=()=>rnd(.96,1.04);
/* city outside the restaurant (test feature): crowd chatter, traffic, honks and a far-off siren, all generated live.
   It runs through the same volume and sound-effects switch as everything else. */
const AMB={on:false,g:null,nodes:[],next:0};
function ambWant(){return !!(S&&S.set&&S.set.sfx&&S.set.city!==0&&!document.hidden&&(TW.el||S.set.labs&&tab==='diner'&&!G))}
function ambBuild(){const c=ac();if(!c)return false;if(AMB.g)return true;if(!SFX.nb)noise(.01,{v:0});AMB.g=c.createGain();AMB.g.gain.value=0;AMB.g.connect(SFX.g);
 const loop=(type,f,q,v)=>{const src=c.createBufferSource();src.buffer=SFX.nb;src.loop=true;src.playbackRate.value=rnd(.9,1.1);const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=v;src.connect(fl);fl.connect(g);g.connect(AMB.g);src.start();AMB.nodes.push(src);return g};
 loop('lowpass',140,.7,.55);// traffic rumble
 const cr=loop('bandpass',520,.9,.22),cr2=loop('bandpass',900,1.4,.1);// crowd murmur
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.23;lg.gain.value=.08;lfo.connect(lg);lg.connect(cr.gain);lfo.start();AMB.nodes.push(lfo);
 const lfo2=c.createOscillator(),lg2=c.createGain();lfo2.frequency.value=.37;lg2.gain.value=.05;lfo2.connect(lg2);lg2.connect(cr2.gain);lfo2.start();AMB.nodes.push(lfo2);return true}
function ambEvent(){const c=SFX.ctx;if(!c||!AMB.g)return;const t=c.currentTime,r=Math.random();
 const beep=(f,at,d,v=.05)=>{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type='sawtooth';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.26;fl.type='lowpass';fl.frequency.value=1800;g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(v,t+at+.02);g.gain.setValueAtTime(v,t+at+d-.04);g.gain.linearRampToValueAtTime(0,t+at+d);o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(AMB.g);o.start(t+at);o2.start(t+at);o.stop(t+at+d+.05);o2.stop(t+at+d+.05)};
 if(r<.42){const f=rnd(330,470);beep(f,0,rnd(.18,.35));if(Math.random()<.5)beep(f,rnd(.4,.6),rnd(.15,.5))}// car horn, sometimes twice
 else if(r<.52){const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025,t+1.5);g.gain.linearRampToValueAtTime(0,t+7);for(let i=0;i<7;i++){o.frequency.setValueAtTime(i%2?720:960,t+i)}o.connect(g);g.connect(AMB.g);o.start(t);o.stop(t+7.2)}// distant siren
 else if(r<.66){const src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();src.buffer=SFX.nb;fl.type='highpass';fl.frequency.setValueAtTime(2500,t);fl.frequency.linearRampToValueAtTime(5200,t+.9);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+1);src.connect(fl);fl.connect(g);g.connect(AMB.g);src.start(t,Math.random()*.4);src.stop(t+1.05)}// bus brakes hissing
 else if(r<.86){const src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();src.buffer=SFX.nb;fl.type='lowpass';fl.frequency.setValueAtTime(200,t);fl.frequency.linearRampToValueAtTime(700,t+1.2);fl.frequency.linearRampToValueAtTime(180,t+2.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+1.2);g.gain.linearRampToValueAtTime(0,t+2.6);src.connect(fl);fl.connect(g);g.connect(AMB.g);src.start(t,Math.random()*.4);src.stop(t+2.7)}// a car driving past
 else{for(let i=0;i<3;i++){const o=c.createOscillator(),g=c.createGain();o.type='sine';const f=rnd(180,320);o.frequency.setValueAtTime(f,t+i*.16);o.frequency.linearRampToValueAtTime(f*rnd(.8,1.3),t+i*.16+.14);g.gain.setValueAtTime(0,t+i*.16);g.gain.linearRampToValueAtTime(.03,t+i*.16+.03);g.gain.linearRampToValueAtTime(0,t+i*.16+.15);o.connect(g);g.connect(AMB.g);o.start(t+i*.16);o.stop(t+i*.16+.2)}}// someone calling out down the street
}
setInterval(()=>{const want=ambWant();if(!want&&!AMB.g)return;if(want&&!ambBuild())return;const c=SFX.ctx;const target=want?(WK.on?.5:.28):0;AMB.g.gain.setTargetAtTime(target,c.currentTime,.6);
 if(want&&performance.now()>AMB.next){AMB.next=performance.now()+rnd(1800,6500);ambEvent()}},500);

const SND={
 click:()=>tone(620*J(),.05,{type:'triangle',v:.1,slide:1.5}),
 tap:()=>tone(520*J(),.06,{type:'triangle',v:.13,slide:1.4}),
 order:()=>{tone(660*J(),.07,{type:'triangle',v:.13});tone(990*J(),.1,{type:'triangle',v:.12,at:.06})},
 serve:()=>{tone(1320,.35,{v:.16});tone(2640,.25,{v:.05});noise(.04,{v:.06,f:5000})},
 cash:()=>{noise(.05,{v:.18,f:3500,q:2});[1319,1760,2349].forEach((f,i)=>tone(f*J(),.16,{type:'triangle',v:.1,at:.04+i*.055}))},
 coin:()=>{tone(1480*J(),.06,{type:'square',v:.035});tone(1976*J(),.12,{type:'square',v:.035,at:.05})},
 gem:()=>{[1568,2093,2637].forEach((f,i)=>tone(f*J(),.14,{v:.07,at:i*.05}))},
 pop:k=>{const f=392*2**(Math.min(k,18)/12)*J();tone(f,.13,{v:.2,slide:1.9});noise(.04,{v:.07,f:4500})},
 combo:k=>{[0,4,7,12].forEach((s,i)=>tone(523*2**((s+Math.min(k,6)*2)/12),.13,{type:'square',v:.055,at:i*.055}))},
 bad:()=>tone(190,.16,{type:'sawtooth',v:.07,slide:.65}),
 angry:()=>{tone(320,.3,{type:'sawtooth',v:.06,slide:.55});tone(300,.3,{type:'square',v:.03,slide:.6,at:.05})},
 door:()=>{tone(1047,.3,{v:.05});tone(1319,.4,{v:.05,at:.12})},
 hammer:()=>{noise(.05,{v:.2,f:1400,q:4});tone(180*J(),.07,{type:'square',v:.05})},
 done:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,.18,{type:'triangle',v:.1,at:i*.07}))},
 level:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.2,{type:'square',v:.07,at:i*.085}));tone(1568,.7,{type:'triangle',v:.12,at:.44});tone(2093,.6,{v:.05,at:.5})},
 win:()=>{[659,784,1047].forEach((f,i)=>tone(f,.16,{type:'square',v:.07,at:i*.1}));[1047,1319,1568].forEach(f=>tone(f,.8,{type:'triangle',v:.06,at:.32}))},
 fail:()=>{[392,330,262].forEach((f,i)=>tone(f,.28,{type:'triangle',v:.1,at:i*.16}))},
 magic:()=>{for(let i=0;i<10;i++)tone((700+i*160)*J(),.3,{v:.06,at:i*.035});noise(.5,{v:.05,f:6000,q:.5})},
 open:()=>tone(380,.12,{type:'triangle',v:.09,slide:1.8}),
 rollup:()=>{tone(62,2.3,{type:'sawtooth',v:.035,att:.9,slide:.75});noise(2.2,{v:.03,f:700,sweep:220,q:.6})},honk:()=>[0,.16].forEach(a=>[440,554].forEach(f=>tone(f,.11,{type:'square',v:.035,at:a}))),cardoor:()=>{noise(.06,{v:.12,f:1400});tone(150,.08,{v:.12})},carshut:()=>{noise(.1,{v:.2,f:500,sweep:160});tone(85,.16,{v:.22,slide:.6})},vroom:()=>{tone(70,1.7,{type:'sawtooth',v:.06,att:.15,slide:2.3});tone(105,1.7,{type:'triangle',v:.05,att:.15,slide:2.3});noise(1.5,{v:.04,f:400,sweep:1400,q:.6})},
 whoosh:()=>noise(.3,{v:.12,f:500,sweep:3500,q:.8}),
 thud:()=>{tone(110,.18,{v:.3,slide:.5});noise(.07,{v:.1,f:500})},
 page:()=>{noise(.16,{v:.1,f:2500,q:.6,sweep:5000})},
 tick:()=>tone(1500,.03,{type:'square',v:.045}),
 beep:hi=>tone(hi?1047:523,hi?.4:.15,{type:'square',v:.08}),
 toast:()=>tone(880,.06,{v:.05}),
 spin:()=>{let t=0,g=.04;for(let i=0;i<34;i++){tone(1300*J(),.025,{type:'square',v:.04,at:t});t+=g;g*=1.075}}};
function sfx(k,a){if(!S||!S.set||!S.set.sfx||RM&&k==='spin')return;const n=performance.now();if(n-(SFX.last[k]||0)<35)return;SFX.last[k]=n;try{SND[k](a)}catch(e){}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!b.classList.contains('tile')&&!b.dataset.quiet)sfx('click')},true);

/* ================= decor studio ================= */
const TABLES=[{n:'House booth'},{n:'Gingham picnic',cash:30,bo:'#d8443c',tp:'#ffffff',pat:'ging'},{n:'Bubblegum pop',g:25,bo:'#ff8fb8',tp:'#fff0f6',pat:'dots'},{n:'Mint chrome',cash:80,bo:'#5fcfb0',tp:'#f2f6f8',pat:'chrome'},{n:'Garden wicker',cash:200,bo:'#7cb85a',tp:'#f6efe0',pat:'wicker'},{n:'Velvet lounge',g:45,bo:'#6b3fa0',tp:'#2b2b38',pat:'tuft'},{n:'Royal gold',g:120,bo:'#f0c040',tp:'#ffffff',pat:'gold'}];
const FLOORS=[{n:'House floor'},{n:'Classic checker',cash:20,bg:'repeating-conic-gradient(#26201f 0 25%,#f4efe8 0 50%) 0 0/44px 44px'},{n:'Mint tiles',cash:60,bg:'repeating-conic-gradient(#a6e3c8 0 25%,#f4fbf6 0 50%) 0 0/36px 36px'},{n:'Honey hardwood',cash:150,bg:'repeating-linear-gradient(90deg,#c48a52 0 46px,#9a6436 46px 48px,#cf9660 48px 94px,#9a6436 94px 96px)'},{n:'Pink terrazzo',g:30,bg:'radial-gradient(#ff8fb0 2px,transparent 3px) 0 0/23px 23px,radial-gradient(#7ad0ff 1.5px,transparent 2.5px) 11px 7px/31px 31px,radial-gradient(#ffc53d 1.5px,transparent 2.5px) 5px 15px/27px 27px,#fbe9ee'},{n:'Starry night',g:80,bg:'radial-gradient(#fff 1px,transparent 1.6px) 0 0/40px 40px,radial-gradient(#ffe08a 1.3px,transparent 2px) 17px 23px/53px 53px,linear-gradient(#1c1f4a,#3a2f6a)'},{n:'Rainbow disco',g:150,bg:'repeating-conic-gradient(#ff4d63 0 25%,#ffc53d 0 50%) 0 0/48px 48px,#000'}];
const WALLS=[{n:'House walls'},{n:'Candy stripes',cash:25,bg:'repeating-linear-gradient(90deg,#ff8fb0 0 18px,#fff0f5 18px 36px)'},{n:'Polka party',cash:70,bg:'radial-gradient(#fff9 5px,transparent 6px) 0 0/28px 28px,#5bb3e0'},{n:'Red brick',cash:160,bg:'linear-gradient(#e8d8c8 2px,transparent 2px) 0 0/100% 16px,linear-gradient(90deg,#e8d8c8 2px,transparent 2px) 0 0/34px 32px,linear-gradient(90deg,#e8d8c8 2px,transparent 2px) 17px 16px/34px 32px,#b5523a'},{n:'Mint wallpaper',g:35,bg:'radial-gradient(circle,#fff 3px,#f7a6c0 4px,transparent 5px) 0 0/30px 30px,repeating-linear-gradient(90deg,#9fd9c4 0 14px,#8fcfb8 14px 28px)'},{n:'Galaxy',g:90,bg:'radial-gradient(#fff 1px,transparent 1.5px) 0 0/30px 30px,radial-gradient(circle at 30% 40%,#b77cff,transparent 50%),radial-gradient(circle at 75% 60%,#ff6f91,transparent 45%),#1c1f4a'},{n:'Gold damask',g:140,bg:'radial-gradient(ellipse 6px 10px,#e8c25a 60%,transparent 70%) 0 0/26px 30px,#2b1630'}];
const SHOWS=[{n:'None'},{n:'Jukebox',cash:50,s:'<path d="M4 58V20Q4 3 22 3t18 17v38z" fill="#e05a8a" stroke="#2b1630" stroke-width="2.5"/><path d="M10 36V22q0-12 12-12t12 12v14z" fill="#ffd86e" stroke="#2b1630" stroke-width="2"/><path d="M14 34V23q0-8 8-8t8 8v11" fill="none" stroke="#ff8a3a" stroke-width="2"/><rect x="10" y="42" width="24" height="12" rx="3" fill="#2b1630"/><g class="eq" fill="#7ad0ff"><rect x="13" y="46" width="3" height="6"/><rect x="18" y="44" width="3" height="8"/><rect x="23" y="47" width="3" height="5"/><rect x="28" y="45" width="3" height="7"/></g>'},
 {n:'Aquarium',g:30,s:'<rect x="3" y="14" width="40" height="30" rx="4" fill="#7ad0ff" stroke="#2b1630" stroke-width="2.5"/><path d="M5 38q8-5 18 0t18 0v4H5z" fill="#e8c88a"/><path d="M12 38q-2-8 2-14M34 38q3-6 0-12" stroke="#3f9a48" stroke-width="2.5" fill="none"/><g class="fish"><path d="M18 26q5-5 10 0-5 5-10 0zM18 26l-4-3v6z" fill="#ff8a3a" stroke="#2b1630" stroke-width="1.2"/></g><circle cx="30" cy="20" r="1.6" fill="#fff" class="bub"/><rect x="7" y="44" width="32" height="14" fill="#8a5a34" stroke="#2b1630" stroke-width="2.5"/>'},
 {n:'Arcade cabinet',cash:220,s:'<path d="M8 58V6h30v52z" fill="#7a4fe0" stroke="#2b1630" stroke-width="2.5"/><rect x="12" y="12" width="22" height="18" rx="2" fill="#1b1b2e" stroke="#2b1630" stroke-width="2"/><rect x="14" y="14" width="18" height="14" fill="#3dd9ff" class="tvf"/><path d="M17 24h4v2h-4zM24 19h4v4h-4z" fill="#ffc53d"/><path d="M6 32h34v6H6z" fill="#ff4d63" stroke="#2b1630" stroke-width="2"/><circle cx="16" cy="35" r="2" fill="#ffc53d"/><circle cx="28" cy="35" r="2" fill="#7ad0ff"/><circle cx="33" cy="35" r="2" fill="#7ad0ff"/>'},
 {n:'Cake display',g:40,s:'<path d="M6 40a17 26 0 0 1 34 0z" fill="#dff3ff" fill-opacity=".55" stroke="#2b1630" stroke-width="2.5"/><circle cx="23" cy="13" r="2.5" fill="#fff" stroke="#2b1630" stroke-width="1.5"/><path d="M12 40V30h22v10z" fill="#f7c6d6" stroke="#2b1630" stroke-width="2"/><path d="M12 34h22" stroke="#8a4a2a" stroke-width="2"/><circle cx="23" cy="27" r="2" fill="#d4202e"/><rect x="4" y="40" width="38" height="5" rx="2" fill="#fff" stroke="#2b1630" stroke-width="2"/><path d="M14 45h18l-3 13H17z" fill="#c9d3da" stroke="#2b1630" stroke-width="2"/>'},
 {n:'Gumball machine',cash:120,s:'<circle cx="23" cy="20" r="15" fill="#dff3ff" fill-opacity=".7" stroke="#2b1630" stroke-width="2.5"/><g stroke="#2b1630" stroke-width=".8"><circle cx="17" cy="20" r="3.5" fill="#ff4d63"/><circle cx="25" cy="15" r="3.5" fill="#ffc53d"/><circle cx="28" cy="23" r="3.5" fill="#3d9bff"/><circle cx="20" cy="27" r="3.5" fill="#6cc04a"/><circle cx="21" cy="12" r="3" fill="#b77cff"/></g><path d="M12 34h22l3 24H9z" fill="#ff4d63" stroke="#2b1630" stroke-width="2.5"/><rect x="19" y="40" width="8" height="6" rx="1" fill="#c9d3da" stroke="#2b1630" stroke-width="1.5"/>'},
 {n:'Golden trophy',g:100,s:'<path d="M12 6h22v12a11 11 0 0 1-22 0z" fill="#ffc53d" stroke="#2b1630" stroke-width="2.5"/><path d="M12 9H5q0 9 8 10M34 9h7q0 9-8 10" fill="none" stroke="#2b1630" stroke-width="2.5"/><path d="M23 29v10M13 56h20l-3-17H16z" fill="#ffc53d" stroke="#2b1630" stroke-width="2.5"/><path d="M17 10v7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M23 11l1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.4z" fill="#fff"/>'}];
const CEILS=[{n:'None'},{n:'Party bunting',cash:15,k:'bunt'},{n:'Fairy lights',cash:90,k:'fairy'},{n:'Paper lanterns',g:30,k:'lant'},{n:'Disco ball',g:70,k:'disco'}];
const SPECS=[{k:'crepe',n:'Strawberry crêpe',m:2.2,cash:40},{k:'churros',n:'Churros',m:2.4,cash:120},{k:'sundae',n:'Mega sundae',m:2.8,g:30},{k:'macaron',n:'Macaron tower',m:3.2,g:60},{k:'wagyu',n:'Wagyu burger',m:3.8,cash:600},{k:'rainbow',n:'Rainbow cake',m:4.5,g:120}];
Object.assign(F,{
 crepe:['Strawberry crêpe',5,'<ellipse cx="12" cy="18" rx="10.5" ry="3" fill="#fff" stroke="#2b1630"/><path d="M3 16q9-12 18 0z" fill="#f2c27a" stroke="#2b1630"/><path d="M6 13q6-4 12 0" fill="#fff" stroke="#2b1630" stroke-width=".6"/><circle cx="9" cy="10.5" r="1.8" fill="#e0402e" stroke="#2b1630" stroke-width=".6"/><circle cx="14" cy="10" r="1.8" fill="#e0402e" stroke="#2b1630" stroke-width=".6"/>'],
 churros:['Churros',4,'<path d="M5 20L12 3M11 21L16 4M16 21l3-15" stroke="#2b1630" stroke-width="4.5" stroke-linecap="round"/><path d="M5 20L12 3M11 21L16 4M16 21l3-15" stroke="#e0a050" stroke-width="2.8" stroke-linecap="round"/><path d="M3 15h18l-2 7H5z" fill="#ff4d63" stroke="#2b1630"/>'],
 sundae:['Mega sundae',6,'<path d="M5 13h14l-3 6H8z" fill="#dff3ff" stroke="#2b1630"/><path d="M10 19h4v3h-4z" fill="#dff3ff" stroke="#2b1630"/><circle cx="9" cy="11" r="3.5" fill="#f7a6c0" stroke="#2b1630" stroke-width=".8"/><circle cx="15" cy="11" r="3.5" fill="#fff3c4" stroke="#2b1630" stroke-width=".8"/><circle cx="12" cy="7.5" r="3.5" fill="#8a4a2a" stroke="#2b1630" stroke-width=".8"/><circle cx="12" cy="3" r="1.6" fill="#d4202e"/>'],
 macaron:['Macaron tower',7,'<g stroke="#2b1630" stroke-width=".8"><ellipse cx="12" cy="19" rx="9" ry="3" fill="#f7a6c0"/><ellipse cx="12" cy="14" rx="7" ry="2.6" fill="#a6e3b0"/><ellipse cx="12" cy="9.5" rx="5" ry="2.3" fill="#c6b2f2"/><ellipse cx="12" cy="5.5" rx="3.2" ry="1.8" fill="#ffd96a"/></g>'],
 wagyu:['Wagyu burger',9,'<path d="M3 11a9 7 0 0 1 18 0z" fill="#2b2b38" stroke="#2b1630"/><path d="M8 6l1 1M13 5l1 1" stroke="#ffc53d"/><rect x="3" y="11" width="18" height="2" fill="#6cc04a"/><rect x="3" y="13" width="18" height="4" rx="1.5" fill="#5a2a1a"/><rect x="3" y="17" width="18" height="1.6" fill="#ff8a3a"/><path d="M3 18.5h18v1a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19.5z" fill="#2b2b38" stroke="#2b1630"/>'],
 rainbow:['Rainbow cake',10,'<path d="M3 9l9-5 9 5z" fill="#fff" stroke="#2b1630"/><g stroke="#2b1630" stroke-width=".5"><rect x="3" y="9" width="18" height="2.4" fill="#ff4d63"/><rect x="3" y="11.4" width="18" height="2.4" fill="#ff8a3a"/><rect x="3" y="13.8" width="18" height="2.4" fill="#ffc53d"/><rect x="3" y="16.2" width="18" height="2.4" fill="#6cc04a"/><rect x="3" y="18.6" width="18" height="2.4" fill="#3d9bff"/></g><rect x="3" y="9" width="18" height="12" fill="none" stroke="#2b1630"/><circle cx="12" cy="4.5" r="1.6" fill="#b77cff"/>']});
const DECO={table:TABLES,floor:FLOORS,wall:WALLS,show:SHOWS,ceil:CEILS};
const DNAME={table:'Tables',floor:'Floors',wall:'Walls',show:'Showpieces',ceil:'Ceiling',spec:'Specials'};
const decoOwnN=()=>Object.keys(S.deco.own).length;
const decoMult=()=>1+.015*decoOwnN();
const tstyle=()=>TABLES[S.deco.table]||TABLES[0];
const priceOf=x=>x.cash?Math.round(Math.max(1,scale()/6)*x.cash*6):0;
function ceilSVG(k){if(k==='bunt'){const C=['#ff4d63','#ffc53d','#3d9bff','#6cc04a','#b77cff'];let g='<path d="M0 4Q200 20 400 4" stroke="#2b1630" stroke-width="1.5" fill="none"/>';for(let i=0;i<20;i++){const x=i*20+4,y=4+Math.sin(i/19*Math.PI)*12;g+=`<path d="M${x} ${y}h14l-7 12z" fill="${C[i%5]}" stroke="#2b1630" stroke-width="1.2" stroke-linejoin="round"/>`}return `<svg class="pc-strip" viewBox="0 0 400 34" preserveAspectRatio="none">${g}</svg>`}
 if(k==='fairy'){const C=['#ffd86e','#ff8fb0','#8fd3ff','#b5f08a'];let g='<path d="M0 4Q100 22 200 6T400 4" stroke="#2b1630" stroke-width="1.2" fill="none"/>';for(let i=0;i<26;i++){const x=i*15.4+6,t=x/400,y=t<.5?4+Math.sin(t*2*Math.PI)*9+2:6+Math.sin((t-.5)*2*Math.PI)*-2+Math.sin(t*2*Math.PI)*-6;g+=`<circle class="tw" style="animation-delay:-${(i*.37)%2}s" cx="${x}" cy="${Math.abs(y)+3}" r="3.6" fill="${C[i%4]}" stroke="#2b1630" stroke-width="1"/>`}return `<svg class="pc-strip" viewBox="0 0 400 34" preserveAspectRatio="none">${g}</svg>`}
 if(k==='lant'){const L=(x,c)=>`<div class="pc-lant" style="left:${x}"><svg viewBox="0 0 30 60"><path d="M15 0v12" stroke="#2b1630" stroke-width="1.5"/><ellipse cx="15" cy="30" rx="13" ry="17" fill="${c}" stroke="#2b1630" stroke-width="2.2"/><path d="M15 13v34M4 24q11 4 22 0M4 36q11 4 22 0" stroke="#2b1630" stroke-width="1" opacity=".4" fill="none"/><rect x="9" y="11" width="12" height="4" fill="#2b1630"/><rect x="9" y="45" width="12" height="4" fill="#2b1630"/><ellipse cx="15" cy="30" rx="16" ry="20" fill="${c}" opacity=".25"/></svg></div>`;return L('2%','#ff4d63')+L('91%','#ffc53d')}
 if(k==='disco')return `<div class="pc-disco"><svg viewBox="0 0 40 60"><path d="M20 0v14" stroke="#2b1630" stroke-width="1.5"/><circle cx="20" cy="34" r="16" fill="#c9d3da" stroke="#2b1630" stroke-width="2.2"/><g class="dsp"><path d="M4 34h32M20 18v32M7 26h26M7 42h26M12 20q-5 14 0 28M28 20q5 14 0 28" stroke="#8a96a3" stroke-width="1" fill="none"/></g><rect x="11" y="25" width="5" height="5" fill="#fff" class="tw"/><rect x="24" y="36" width="5" height="5" fill="#7ad0ff" class="tw" style="animation-delay:-.6s"/><rect x="21" y="23" width="4" height="4" fill="#ff8fb0" class="tw" style="animation-delay:-1.1s"/></svg></div>`;return ''}

/* ================= Chef's Gauntlet (challenge mode) ================= */
let G=null;
const GLV=['Brunch Blitz','Lunch Stampede','Date Night Frenzy',"Critics' Convention",'Holiday Mayhem','Celebrity Gala','Midnight Madness','Wedding Banquet','Food Festival','The Grand Gauntlet'];
const GMOD=[['Regular crowd',''],['Kid stampede','kid'],['VIP night','vip'],['Critics in the house','critic'],['Regulars reunion','reg']];
const gName=l=>l<=GLV.length?GLV[l-1]:'Endless Gauntlet '+(l-GLV.length);
const gMod=l=>l<=2?GMOD[0]:GMOD[1+(l%4)];
const gTarget=l=>Math.round(1400*(1+(l-1)*.42)*(1+.06*Math.max(0,l-10)));
const gStars=(sc,l)=>{const t=gTarget(l);return sc>=t*2?3:sc>=t*1.5?2:sc>=t?1:0};
const STAR=(on,s=26)=>`<svg viewBox="0 0 24 24" style="width:${s}px;height:${s}px"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="${on?'#ffc53d':'#ffffff33'}" stroke="#2b1630" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
function gauntletMenu(){const l=S.gx.lv,m=gMod(l),t=gTarget(l);
 const done=Object.entries(S.gx.best).map(([k,v])=>+k).sort((a,b)=>a-b);
 modal(`<div class="gx-head"><svg viewBox="0 0 48 48" class="gx-flame"><path d="M24 44c-10 0-16-7-15-16 1-7 6-10 7-17 5 4 7 8 7 12 2-3 3-6 2-10 7 5 12 12 11 20-1 7-6 11-12 11z" fill="#ff8a3a" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 44c-5 0-8-3-7-8 1-4 4-5 5-9 3 3 4 5 4 8 1-1 2-3 2-5 3 3 4 6 3 9-1 3-4 5-7 5z" fill="#ffd34a"/></svg><div><small>Chef's Gauntlet · level ${l}</small><h2 style="margin:0">${gName(l)}</h2></div></div>
 <p style="text-align:left">A 75-second rush. Customers flood in and run out of patience fast, and your waiters sit this one out. Serve quickly to build a <b>combo</b>, which multiplies your points. An upset customer breaks it.</p>
 <div class="gx-rules"><div><b>Crowd</b><span>${m[0]}</span></div><div><b>Target</b><span>${t.toLocaleString()} pts</span></div><div><b>Stars</b><span>${STAR(1,16)} ${t.toLocaleString()} · ${STAR(1,16)}${STAR(1,16)} ${(t*1.5).toLocaleString()} · ${STAR(1,16)}${STAR(1,16)}${STAR(1,16)} ${(t*2).toLocaleString()}</span></div><div><b>Rewards</b><span>${gem(4+l)} per new star + cash. Clear it to unlock level ${l+1}.</span></div></div>
 <p class="mut" style="margin:8px 0 0">${S.r[S.ri].tables<4?'Tip: more tables means more customers and a higher score.':`Best score ever: ${(S.gx.hi||0).toLocaleString()} pts`}</p>
 ${done.length?`<div class="gx-lvls">${done.slice(-8).map(k=>`<button class="ghost" data-glv="${k}">Lv ${k} ${'★'.repeat(S.gx.best[k])}</button>`).join('')}</div>`:''}`,
 [{t:"Let's cook!",c:'gold',fn:()=>startGauntlet(l)},{t:'Not now',c:'ghost'}])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-glv]');if(!b)return;const l=+b.dataset.glv;closeM();startGauntlet(l)});
function startGauntlet(l){if(G)return;if(tab!=='diner')show('diner');ev=null;G={l,t:78,d:75,score:0,combo:0,served:0,lost:0,pat:Math.max(.34,.78-.035*(l-1)),mod:gMod(l),cd:3,lastS:0};
 for(const s of SEATS){s.st='empty';s.cust=null;s.t=0}spawnT=3.2;$('#actors')&&$('#actors').querySelectorAll('.actor').forEach(a=>{if(a!==ME&&!WAIT.includes(a))a.remove()});
 $('#diner').classList.add('gaunt');renderDiner();updG();scrollTo({top:0,behavior:'smooth'});sfx('whoosh')}
function updG(){const b=$('#gbar');if(!b)return;if(!G){b.hidden=true;$('#gbtn').hidden=false;return}b.hidden=false;$('#gbtn').hidden=true;
 const tl=Math.max(0,Math.min(G.d,G.t)),pre=G.t>G.d;const t=gTarget(G.l),st=gStars(G.score,G.l);
 b.innerHTML=pre?`<span class="gcd">${Math.ceil(G.t-G.d)}</span><span>${gName(G.l)}</span>`:`<span class="tm ${tl<10?'low':''}">${Math.ceil(tl)}s</span><span class="sc">${G.score.toLocaleString()}<small> / ${t.toLocaleString()}</small></span><span class="st">${[1,2,3].map(i=>STAR(i<=st,18)).join('')}</span>${G.combo>1?`<span class="cb">x${G.combo}</span>`:''}<button class="ghost" data-gquit="1" aria-label="Quit challenge">Quit</button>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-gquit]')&&G)modal('<h2>Quit the gauntlet?</h2><p>This run won\'t count.</p>',[{t:'Quit',fn:()=>{G=null;$('#diner').classList.remove('gaunt');updG();renderDiner()}},{t:'Keep going',c:'ghost'}])});
function gTick(dt){const before=Math.ceil(G.t);G.t-=dt;const now=Math.ceil(G.t);
 if(G.t>G.d){if(now!==before)sfx('beep',false);updG();return 'pre'}
 if(before>G.d&&G.t<=G.d){sfx('beep',true);toast('<b>GO!</b> Serve, serve, serve!')}
 if(G.t<10&&now!==before&&G.t>0)sfx('tick');
 if(G.t<=0){endGauntlet();return 'end'}updG()}
function gScore(s,tap){if(!G)return;const pts=Math.round((tap?100+150*s.q:30)*(1+Math.min(2.5,G.combo*.12))*(s.cust.type==='vip'?1.5:s.cust.type==='critic'?2:1));G.score+=pts;G.served++;if(tap&&s.q>.45){G.combo++;if(G.combo%5===0){sfx('combo',G.combo/5);toast(`<b>${G.combo}x combo!</b>`)}}else G.combo=0;
 if(s.el){const[x,y]=center(s.el);floatXY(x,y+24,'+'+pts+' pts','#7ad0ff')}updG()}
function endGauntlet(){const g=G;G=null;$('#diner').classList.remove('gaunt');const st=gStars(g.score,g.l),prev=S.gx.best[g.l]||0;const newS=Math.max(0,st-prev);
 const gems=newS*(4+g.l),cash=Math.round(scale()*(4+st*6)*(1+g.l*.2));if(st){earn(cash);if(gems)addGems(gems);S.gx.best[g.l]=Math.max(prev,st);if(g.l===S.gx.lv)S.gx.lv++;addXP(15+g.l*5)}
 S.gx.hi=Math.max(S.gx.hi||0,g.score);inc('gaunt',st?1:0);
 st?(sfx('win'),confetti(150)):sfx('fail');updG();renderDiner();
 modal(`<h2>${st?(st===3?'Flawless!':'Level cleared!'):'Out of time!'}</h2><div class="gx-stars">${[1,2,3].map(i=>`<span style="animation-delay:${i*.25}s">${STAR(i<=st,54)}</span>`).join('')}</div><div class="big">${g.score.toLocaleString()} pts</div><p>${g.served} served · ${g.lost} upset · best combo shown in your stats</p>${st?`<p style="font-weight:900">+${fmt(cash)}${gems?' · +'+gem(gems):''}</p>${g.l+1===S.gx.lv?`<p>Level ${g.l+1}: <b>${gName(g.l+1)}</b> unlocked.</p>`:''}`:`<p>You needed ${gTarget(g.l).toLocaleString()} pts. Upgrade tables and the kitchen, then try again.</p>`}`,
 [{t:st?'Next level':'Try again',c:'gold',fn:()=>startGauntlet(st?Math.min(S.gx.lv,g.l+1):g.l)},{t:'Done',c:'ghost'}])}


/* ================= mood color engine =================
 Research it follows:
 - Jonauskaite et al. (2020), Psychological Science 31(10): 4,598 people in 30 countries rated
   12 color terms against the 20 emotions of the Geneva Emotion Wheel. The associations below
   are the strongest cross-cultural ones it reports (red-love/anger, yellow-joy, black/grey-sadness,
   pink-love, green-contentment, blue-relief, brown-disgust, white-relief, purple-pleasure...).
 - Valdez & Mehrabian (1994), J. Exp. Psych: General 123(4): brighter colors read as more pleasant,
   more saturated colors as more arousing. Used to set lightness from valence and saturation from energy.
 - Russell (1980) circumplex of affect: every emotion sits on valence x arousal axes.
*/
const EMO={ // valence, arousal (-1..1) and color-term weights
 joy:[.9,.6,{yellow:.5,orange:.3,pink:.1,green:.1}], amusement:[.8,.7,{orange:.35,yellow:.35,pink:.2,purple:.1}],
 pride:[.7,.5,{purple:.35,red:.25,yellow:.25,blue:.15}], pleasure:[.8,.4,{pink:.35,purple:.3,red:.15,orange:.2}],
 contentment:[.7,-.4,{green:.45,blue:.3,white:.15,yellow:.1}], love:[.9,.4,{pink:.45,red:.45,purple:.1}],
 admiration:[.6,.2,{purple:.35,blue:.3,yellow:.2,white:.15}], relief:[.6,-.6,{white:.35,blue:.35,green:.3}],
 compassion:[.5,-.2,{pink:.4,white:.25,green:.2,blue:.15}], interest:[.5,.5,{orange:.3,yellow:.25,blue:.25,purple:.2}],
 sadness:[-.8,-.5,{grey:.4,black:.3,blue:.3}], guilt:[-.6,.1,{grey:.35,black:.3,brown:.2,purple:.15}],
 regret:[-.6,-.2,{grey:.45,black:.25,brown:.2,blue:.1}], shame:[-.7,.2,{red:.35,grey:.3,black:.2,brown:.15}],
 disappointment:[-.6,-.3,{grey:.5,brown:.25,black:.15,blue:.1}], fear:[-.7,.7,{black:.45,grey:.25,purple:.15,red:.15}],
 disgust:[-.7,.3,{brown:.5,green:.25,grey:.15,yellow:.1}], contempt:[-.6,.3,{brown:.3,grey:.3,black:.25,purple:.15}],
 hate:[-.9,.8,{black:.45,red:.45,brown:.1}], anger:[-.8,.9,{red:.65,black:.25,orange:.1}],
 tired:[-.2,-.9,{grey:.3,blue:.3,purple:.25,white:.15}], calm:[.5,-.8,{blue:.4,green:.3,white:.3}],
 nostalgia:[.3,-.3,{brown:.3,orange:.3,yellow:.2,pink:.2}], hope:[.6,.2,{green:.35,yellow:.3,blue:.2,white:.15}],
 anxiety:[-.6,.7,{grey:.3,purple:.25,black:.2,yellow:.25}], loneliness:[-.6,-.5,{blue:.45,grey:.35,purple:.2}],
 excitement:[.8,.95,{red:.3,orange:.35,yellow:.25,pink:.1}], focus:[.3,.3,{blue:.45,green:.2,grey:.2,white:.15}],
 cozy:[.7,-.5,{orange:.3,brown:.3,red:.15,yellow:.25}], wonder:[.6,.4,{purple:.45,blue:.35,yellow:.2}],
 confidence:[.7,.6,{red:.35,purple:.3,yellow:.2,black:.15}], playful:[.8,.75,{pink:.35,yellow:.3,blue:.2,green:.15}]};
const CTERM={red:[355,72,52],orange:[25,88,58],yellow:[47,95,62],green:[135,40,48],blue:[208,62,55],purple:[275,45,55],pink:[335,75,72],brown:[25,40,36],grey:[220,8,60],black:[250,18,16],white:[40,30,95]};
const LEX={joy:'happy joy joyful glad cheerful great good amazing awesome fantastic wonderful blessed yay delighted ecstatic elated thrilled stoked lit',amusement:'funny silly goofy lol lmao haha amused laughing playful giddy',pride:'proud accomplished achieved winning won boss powerful strong slay slayed',pleasure:'pleasure pleased satisfied yummy indulgent treat spa pampered',contentment:'content fine okay ok good chill peaceful settled grateful thankful balanced',love:'love loved loving crush romantic smitten adored affection valentine babe bae',admiration:'admire inspired impressed respect awe',relief:'relief relieved free finally weightless light breathe',compassion:'caring kind soft tender gentle sweet supportive',interest:'curious interested intrigued learning studying reading',sadness:'sad down blue depressed unhappy crying cry upset heartbroken hurt gloomy low melancholy miserable',guilt:'guilty sorry',regret:'regret wish',shame:'ashamed embarrassed cringe awkward',disappointment:'disappointed letdown meh bleh blah',fear:'scared afraid fear terrified spooked creepy',disgust:'gross disgusted ew yuck sick nauseous',contempt:'annoyed irritated over unbothered',hate:'hate hating',anger:'angry mad furious pissed rage raging livid heated',tired:'tired sleepy exhausted drained sleepy worn lazy burnt burned',calm:'calm relaxed serene still quiet zen mellow',nostalgia:'nostalgic memories missing remember childhood fall autumn',hope:'hopeful hope optimistic spring fresh new',anxiety:'anxious nervous stressed worried overwhelmed panicking overthinking',loneliness:'lonely alone isolated',excitement:'excited hyped hype pumped buzzing turnt wild party energetic',focus:'focused productive motivated determined grind locked working',cozy:'cozy comfy warm snug cuddly blanket cocoa homey',wonder:'magical dreamy wonder cosmic mystical spacey dreaming',confidence:'confident bold fierce savage unstoppable baddie fire',playful:'playful bubbly fun cute flirty sassy'};
const LEXM={};for(const k in LEX)for(const w of LEX[k].split(' '))(LEXM[w]=LEXM[w]||[]).push(k);
const EMOJ={'😊':'joy','😂':'amusement','🥰':'love','❤':'love','😍':'love','😢':'sadness','😭':'sadness','😡':'anger','😤':'anger','😴':'tired','🥱':'tired','😌':'calm','😰':'anxiety','🤩':'excitement','🔥':'confidence','✨':'wonder','☕':'cozy','🌧':'sadness','☀':'joy'};
const INTENS={very:1.6,so:1.5,super:1.6,really:1.4,extremely:1.8,mad:1.5,hella:1.6,totally:1.4,kinda:.6,kind:.6,little:.5,bit:.5,slightly:.5,somewhat:.6,lowkey:.6,sorta:.6};
const NEG=new Set(['not','no','never',"don't",'dont',"isn't","aren't","ain't",'without']);
function readMood(text){const raw=String(text||'').toLowerCase();const toks=raw.replace(/[.,;!?\n]|\bbut\b/g,' | ').split(/[^a-z'|\u00c0-\uffff]+/).filter(Boolean);const sc={};let mul=1,neg=0;
 for(const w of toks){if(w==='|'){neg=0;mul=1;continue}if(INTENS[w]){mul=INTENS[w];continue}if(NEG.has(w)){neg=3;continue}
  let hits=LEXM[w];if(!hits){const st=w.replace(/(ing|ed|ly|ness|y|s)$/,'');hits=LEXM[st]||Object.keys(LEXM).filter(k=>k.length>4&&st.length>4&&(k.startsWith(st)||st.startsWith(k))).flatMap(k=>LEXM[k])}
  if(hits&&hits.length){for(const e of hits){let t=e;if(neg>0){const[v,a]=EMO[e];t=v>0?(a>0?'disappointment':'sadness'):(a>0?'relief':'contentment')}sc[t]=(sc[t]||0)+mul/hits.length}mul=1}
  if(neg>0)neg--}
 for(const[e,k]of Object.entries(EMOJ))if(raw.includes(e))sc[k]=(sc[k]||0)+1.2;
 let tot=Object.values(sc).reduce((a,b)=>a+b,0);if(!tot)return null;
 const list=Object.entries(sc).map(([k,v])=>[k,v/tot]).sort((a,b)=>b[1]-a[1]).slice(0,4);tot=list.reduce((a,b)=>a+b[1],0);return list.map(([k,v])=>[k,v/tot])}
/* color helpers */
const hsl=(h,s,l)=>{h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));const x=v=>Math.round(v*255).toString(16).padStart(2,'0');return '#'+x(f(0))+x(f(8))+x(f(4))};
const hmix=(a,b,t)=>{let d=((b-a+540)%360)-180;return a+d*t};
const CNAMES=[[0,'Rose'],[12,'Coral'],[25,'Apricot'],[35,'Honey'],[48,'Butter'],[70,'Lime'],[100,'Fern'],[135,'Sage'],[160,'Mint'],[180,'Lagoon'],[195,'Sky'],[210,'Cornflower'],[228,'Denim'],[248,'Periwinkle'],[265,'Lavender'],[282,'Orchid'],[300,'Plum'],[320,'Peony'],[340,'Blush']];
function cname(h,s,l){if(s<14)return l>80?'Cloud':l>55?'Pebble':l>30?'Slate':'Midnight';let n=CNAMES[0][1],bd=999;for(const[ch,nm]of CNAMES){const d=Math.abs(((h-ch+540)%360)-180);if(d<bd){bd=d;n=nm}}if(l<30)n=({Apricot:'Chestnut',Honey:'Toffee',Butter:'Olive',Coral:'Brick',Rose:'Wine'}[n]||'Deep '+n);else if(l>84)n='Pale '+n;else if(s<35)n='Dusty '+n;return n}
const MPAT={joy:'flowers',amusement:'dots',pride:'plaid',pleasure:'hearts',contentment:'leaves',love:'hearts',admiration:'stars',relief:'waves',compassion:'flowers',interest:'stars',sadness:'drops',guilt:'plaid',regret:'drops',shame:'dots',disappointment:'drops',fear:'stars',disgust:'leaves',contempt:'plaid',hate:'plaid',anger:'stars',tired:'waves',calm:'waves',nostalgia:'leaves',hope:'leaves',anxiety:'waves',loneliness:'stars',excitement:'stars',focus:'plaid',cozy:'plaid',wonder:'stars',confidence:'stars',playful:'dots'};
const MWORD={joy:['Sunny','Golden','Glad'],amusement:['Giggly','Fizzy','Bubbly'],pride:['Regal','Crowned','Bold'],pleasure:['Velvet','Silken','Sweet'],contentment:['Easy','Gentle','Settled'],love:['Blushing','Tender','Heartfelt'],admiration:['Starry','Bright','Luminous'],relief:['Breezy','Airy','Exhale'],compassion:['Soft','Kind','Warm'],interest:['Curious','Wandering','Bookish'],sadness:['Rainy','Quiet','Blue-Day'],guilt:['Heavy','Hushed','Muted'],regret:['Faded','Wistful','Rainy'],shame:['Hidden','Hushed','Shy'],disappointment:['Overcast','Grey-Sky','Muted'],fear:['Midnight','Shadowed','Candlelit'],disgust:['Murky','Swampy','Moss'],contempt:['Cool','Sharp','Steely'],hate:['Stormy','Thunder','Ember'],anger:['Fiery','Molten','Blazing'],tired:['Sleepy','Drowsy','Dozy'],calm:['Still','Tranquil','Serene'],nostalgia:['Vintage','Polaroid','Old-Soul'],hope:['Dawn','Sprouting','Hopeful'],anxiety:['Restless','Racing','Static'],loneliness:['Moonlit','Solo','Distant'],excitement:['Electric','Neon','Popping'],focus:['Focused','Clear','Sharp'],cozy:['Cozy','Fireside','Snug'],wonder:['Cosmic','Dreamy','Enchanted'],confidence:['Fierce','Radiant','Boss'],playful:['Candy','Bouncy','Playful']};
const MNOUN=['Nook','Den','Retreat','Hideaway','Corner','Loft','Haven','Studio','Room'];
/* emotion mix -> full room palette (60-30-10 rule, harmony chosen by energy) */
function moodPalette(mix,seed){const r=(k)=>hash(seed+':'+k);let V=0,A=0;const terms={};
 for(const[e,w]of mix){const[v,a,c]=EMO[e];V+=v*w;A+=a*w;for(const t in c)terms[t]=(terms[t]||0)+c[t]*w}
 const tl=Object.entries(terms).sort((a,b)=>b[1]-a[1]);const chrom=tl.filter(([t])=>!['grey','black','white'].includes(t));const neutral=tl.filter(([t])=>['grey','black','white'].includes(t)).reduce((a,b)=>a+b[1],0);
 const c1=CTERM[(chrom[0]||['blue'])[0]],c2=CTERM[(chrom[1]||chrom[0]||['pink'])[0]];
 const w1=(chrom[0]||[0,1])[1],w2=(chrom[1]||[0,0])[1];const baseH=hmix(c1[0],c2[0],w2/(w1+w2+1e-6)*.35)+(r('j')-.5)*14;
 const satK=Math.max(.25,Math.min(1.25,.75+A*.45-neutral*.6)),litW=Math.max(46,Math.min(88,68+V*14-neutral*8-Math.max(0,A)*4));
 const scheme=A>.45?'split':A>0?'complementary':V<-.2?'monochrome':'analogous';
 const offs={split:[150,210],complementary:[180,30],analogous:[30,-30],monochrome:[0,12]}[scheme];
 const hA=baseH+offs[0]+(r('a')-.5)*16,hB=baseH+offs[1]+(r('b')-.5)*16;
 const S0=Math.min(85,(c1[1]*.55+20)*satK);
 const wall=hsl(baseH,S0*.8,litW),wall2=hsl(baseH,S0*.85,litW-6);
 const motifL=litW>62?litW-30:litW+24;const mo=hsl(hmix(baseH,c2[0],.6),Math.min(90,S0+10),motifL);
 const accent=hsl(hA,Math.min(92,S0*1.2+12),Math.max(38,Math.min(66,58+V*6)));
 const sec=hsl(hB,S0*.9,Math.max(30,Math.min(80,litW-14)));
 const rug=[accent,hsl(baseH,S0*.5,Math.min(92,litW+14)),sec,hsl(hA,S0*.7,Math.max(25,litW-30)),hsl(hB,S0,62)];
 const li=hsl(A<0?35:V>0?48:215,A<0?90:60,A<0?72:82);const bg=hsl(baseH,Math.min(40,S0*.5),Math.max(5,10+V*4));
 const top=mix[0][0];const pat=r('p')<.75?MPAT[top]:MPAT[(mix[1]||mix[0])[0]];
 const name=pick2(MWORD[top],r('n'))+' '+cname(baseH,S0*.8,litW)+' '+pick2(MNOUN,r('m'));
 const sw=[[wall,cname(baseH,S0*.8,litW),'60% walls'],[sec,cname(hB,S0*.9,litW-14),'30% furniture & rug'],[accent,cname(hA,S0*1.2,58),'10% accents']];
 return{w1:wall,w2:wall2,mo,mc:accent,cur:sec,li,bg,fl:'#ffffff',rug,pat,name,V,A,scheme,sw}}
const pick2=(a,x)=>a[Math.floor(x*a.length)%a.length];
const SCHEME_TXT={split:'split-complementary (high energy, so contrasting colors from opposite sides of the wheel)',complementary:'complementary (some energy, so one opposite color for a gentle pop)',analogous:'analogous (calm, so neighboring colors that blend smoothly)',monochrome:'monochrome (heavy mood, so one hue in soft shades to feel held, not loud)'};

/* ================= pets & companionship ================= */
const SPECIES={
 cat:{n:'Cat',breeds:[['Tabby','#e8a25a','#b86a2a'],['Tuxedo','#2b2b38','#ffffff'],['Calico','#ffffff','#e8a25a'],['Siamese','#f4e6cf','#6b4a3a'],['Ginger','#f08a3a','#ffd2a0'],['Grey','#9aa3b5','#e6e9f0']]},
 dog:{n:'Dog',breeds:[['Golden','#e8b45a','#fff0c8'],['Pug','#e6c79a','#3b2a22'],['Dalmatian','#ffffff','#2b2b38'],['Husky','#8f9bb0','#ffffff'],['Corgi','#e98a3a','#ffffff'],['Black lab','#2b2b38','#4a4a5a']]},
 bunny:{n:'Bunny',breeds:[['Snowball','#ffffff','#ffc1d4'],['Cocoa','#8a5a3c','#e8c6a8'],['Dutch','#ffffff','#5a4a4a'],['Lop','#d9b48a','#fff1dc']]},
 hamster:{n:'Hamster',breeds:[['Golden','#f0b060','#fff4dc'],['Panda','#ffffff','#2b2b38'],['Cream','#fff0cf','#f3c48a']]}};
const PERS=[['Playful','Gets bored fast, loves playtime','play'],['Cuddly','Bonds most from grooming and cuddles','groom'],['Smart','Learns tricks twice as fast','train'],['Foodie','Lives for snacks','feed'],['Sleepy','Needs less of everything, naps a lot','none'],['Brave','Comes to work and cheers the customers','none']];
const TRICKS=[['Sit',3],['Paw',5],['Spin',8],['Roll over',12],['High five',16],['Play dead',22],['Dance',30]];
const PACC=[['None',0],['Red collar',0],['Bandana',10],['Bow',10],['Bell collar',15],['Party hat',20],['Flower crown',25],['Tiny crown',80]];
const PFURN=[['bed','Cozy pet bed',60],['bowl','Fancy food bowl',40],['toy','Toy basket',50],['tower',"Climbing tower",150],['house','Pet house',250]];
const BONDS=[[0,'Shy'],[15,'Curious'],[35,'Friendly'],[60,'Buddy'],[90,'Best friend'],[140,'Soulmate']];
const bondName=b=>BONDS.filter(x=>b>=x[0]).pop()[1];
const petBonus=()=>S.pet?Math.min(.15,S.pet.bond/1000)+(S.pet.tricks||0)*.005:0;   // added to earnings
const petMood=()=>S.pet?Math.round((S.pet.hunger+S.pet.clean+S.pet.fun)/3):0;
function petSVG(p,o={}){if(!p)return'';const sp=SPECIES[p.sp]||SPECIES.cat,b=sp.breeds[p.br%sp.breeds.length],c1=b[1],c2=b[2],K=INK,happy=o.mood==null?petMood()>=45:o.mood;
 const eye=o.sleep?`<path d="M-9 -2q3 2 6 0M3 -2q3 2 6 0" stroke="${K}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`:`<circle cx="-6" cy="-2" r="2.6" fill="${K}"/><circle cx="6" cy="-2" r="2.6" fill="${K}"/><circle cx="-5.2" cy="-3" r=".9" fill="#fff"/><circle cx="6.8" cy="-3" r=".9" fill="#fff"/>`;
 const mouth=happy?`<path d="M-3 5q3 3 6 0" stroke="${K}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`:`<path d="M-3 6q3-2 6 0" stroke="${K}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
 const L=`stroke="${K}" stroke-width="2.2" stroke-linejoin="round"`;let body='',head='',ears='',tail='';
 if(p.sp==='cat'){tail=`<path class="ptail" d="M14 18q16-2 14-20" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path class="ptail" d="M14 18q16-2 14-20" fill="none" stroke="${c1}" stroke-width="4" stroke-linecap="round"/>`;
  body=`<ellipse cx="0" cy="18" rx="16" ry="11" fill="${c1}" ${L}/><ellipse cx="0" cy="21" rx="8" ry="6" fill="${c2}"/>`;
  ears=`<path d="M-13 -6l2-14 9 7zM13 -6l-2-14-9 7z" fill="${c1}" ${L}/><path d="M-11 -9l1-6 4 3zM11 -9l-1-6-4 3z" fill="#ff9fb8"/>`;
  head=`<ellipse cx="0" cy="0" rx="15" ry="13" fill="${c1}" ${L}/><path d="M-8 4q8 7 16 0q-2 6-8 6t-8-6z" fill="${c2}"/><path d="M-1.6 2h3.2l-1.6 2z" fill="#ff7f9a"/><path d="M-10 3h-8M-10 6l-7 2M10 3h8M10 6l7 2" stroke="${K}" stroke-width=".9"/>`}
 else if(p.sp==='dog'){tail=`<path class="ptail" d="M14 14q12-6 10-16" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path class="ptail" d="M14 14q12-6 10-16" fill="none" stroke="${c1}" stroke-width="4" stroke-linecap="round"/>`;
  body=`<ellipse cx="0" cy="18" rx="17" ry="11" fill="${c1}" ${L}/><ellipse cx="0" cy="21" rx="9" ry="6" fill="${c2}"/>${p.br===2?'<circle cx="-8" cy="15" r="2.4" fill="#2b2b38"/><circle cx="6" cy="20" r="2" fill="#2b2b38"/><circle cx="9" cy="13" r="1.6" fill="#2b2b38"/>':''}`;
  ears=p.br===3?`<path d="M-12 -6l1-13 8 7zM12 -6l-1-13-8 7z" fill="${c1}" ${L}/>`:`<path d="M-12 -8q-9 2-7 16q5 1 8-5z" fill="${p.br===1?c2:shadeHex(c1,-.15)}" ${L}/><path d="M12 -8q9 2 7 16q-5 1-8-5z" fill="${p.br===1?c2:shadeHex(c1,-.15)}" ${L}/>`;
  head=`<ellipse cx="0" cy="0" rx="14" ry="13" fill="${c1}" ${L}/><ellipse cx="0" cy="6" rx="8" ry="6" fill="${p.br===1?c2:c2}" stroke="${K}" stroke-width="1.5"/><ellipse cx="0" cy="3.2" rx="2.8" ry="2" fill="${K}"/>${happy&&!o.sleep?`<path d="M-2 9q2 6 4 0" fill="#ff7f9a" stroke="${K}" stroke-width="1.2"/>`:''}`}
 else if(p.sp==='bunny'){tail=`<circle cx="15" cy="20" r="5" fill="#fff" ${L}/>`;
  body=`<ellipse cx="0" cy="18" rx="15" ry="11" fill="${c1}" ${L}/>`;
  ears=`<g class="pear"><path d="M-8 -8q-6-22 0-24q6 2 2 24z" fill="${c1}" ${L}/><path d="M-6 -10q-3-16 0-18q2 2 1 18z" fill="${c2}"/><path d="M8 -8q${p.br===3?'14 8 14 18q-6 2-10-14':'6-22 0-24q-6 2-2 24'}z" fill="${c1}" ${L}/></g>`;
  head=`<ellipse cx="0" cy="0" rx="13" ry="12" fill="${c1}" ${L}/><path d="M-1.6 3h3.2l-1.6 2z" fill="#ff7f9a"/>${p.br===2?`<path d="M-13 -2q6 8 0 12" fill="${c2}"/>`:''}`}
 else{body=`<ellipse cx="0" cy="12" rx="17" ry="14" fill="${c1}" ${L}/><ellipse cx="0" cy="16" rx="10" ry="8" fill="${c2}"/>`;
  ears=`<circle cx="-10" cy="-8" r="5" fill="${c1}" ${L}/><circle cx="10" cy="-8" r="5" fill="${c1}" ${L}/><circle cx="-10" cy="-8" r="2.4" fill="#ff9fb8"/><circle cx="10" cy="-8" r="2.4" fill="#ff9fb8"/>`;
  head=`<ellipse cx="0" cy="0" rx="13" ry="11" fill="${c1}" ${L}/>${p.br===1?`<ellipse cx="-6" cy="-2" rx="4.5" ry="4" fill="${c2}"/><ellipse cx="6" cy="-2" rx="4.5" ry="4" fill="${c2}"/>`:''}<path d="M-1.6 3h3.2l-1.6 2z" fill="#ff7f9a"/><ellipse cx="-9" cy="4" rx="3" ry="2" fill="#ff9fb8" opacity=".6"/><ellipse cx="9" cy="4" rx="3" ry="2" fill="#ff9fb8" opacity=".6"/>`}
 const acc=[,`<path d="M-9 10q9 5 18 0" stroke="#e23d4b" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,`<path d="M-10 9q10 6 20 0l-10 9z" fill="#3d9bff" ${L}/><circle cx="-2" cy="12" r="1" fill="#fff"/><circle cx="3" cy="11" r="1" fill="#fff"/>`,`<path d="M4 -12l8-5v9zM4 -12l-8-5v9z" fill="#ff6f9f" ${L}/><circle cx="4" cy="-12" r="2.4" fill="#ff6f9f" ${L}/>`,`<path d="M-9 10q9 5 18 0" stroke="#7a5af0" stroke-width="3.5" fill="none"/><circle cx="0" cy="14" r="3" fill="#ffc53d" ${L}/>`,`<path d="M-5 -11l6-16 6 16z" fill="#3d9bff" ${L}/><circle cx="1" cy="-27" r="2.5" fill="#ffc53d"/><path d="M-3 -15l8 0" stroke="#fff" stroke-width="2"/>`,`${[-10,-4,2,8].map((x,i)=>`<circle cx="${x}" cy="${-12+Math.abs(x+1)/4}" r="3.2" fill="${['#ff6f9f','#ffc53d','#7cc456','#b9a3ff'][i]}" stroke="${K}" stroke-width="1.2"/>`).join('')}`,`<path d="M-7 -12l2-8 3 5 2-6 2 6 3-5 2 8z" fill="#ffc53d" ${L}/>`][p.acc|0]||'';
 return `<g class="pet${o.sleep?' psleep':''}">${tail}${body}<g class="phead">${ears}${head}${eye}${mouth}${acc}</g></g>`}
const shadeHex=(hex,k)=>{const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
let ADOPT=null;
function adoptList(){if(!ADOPT){const sps=Object.keys(SPECIES);ADOPT=[0,1,2,3,4,5].map(i=>{const sp=i<4?sps[i]:pick(sps);return{sp,br:ri(SPECIES[sp].breeds.length),pers:ri(PERS.length),age:pick(['Baby','Young','Grown-up'])}})}return ADOPT}
const petIcon=(p,s=70)=>`<svg viewBox="-34 -34 68 68" width="${s}" height="${s}" aria-hidden="true">${petSVG(Object.assign({hunger:80,clean:80,fun:80,bond:0},p),{mood:true})}</svg>`;
function petCard(){const p=S.pet;
 if(!p){return `<div class="card pets"><h3>Adopt a companion</h3><p class="mut" style="margin-top:-4px">Your first pet is free. Pets lift your mood and add to everything you earn as your bond grows.</p><div class="adopt">${adoptList().map((a,i)=>{const sp=SPECIES[a.sp],br=sp.breeds[a.br];return `<button class="ghost adopt-c" data-adopt="${i}">${petIcon(a,76)}<b>${br[0]} ${sp.n.toLowerCase()}</b><small>${a.age} · ${PERS[a.pers][0]}</small></button>`}).join('')}</div><div class="mctl" style="justify-content:flex-start"><button class="ghost" data-pnew="1">See other pets</button></div></div>`}
 const sp=SPECIES[p.sp],br=sp.breeds[p.br%sp.breeds.length],pe=PERS[p.pers],nb=BONDS.find(x=>x[0]>p.bond),prevB=BONDS.filter(x=>p.bond>=x[0]).pop()[0];
 const bar=(k,n,c)=>`<div class="need"><b><span>${n}</span><small>${Math.round(p[k])}%</small></b><div class="nb"><i style="width:${p[k]}%;background:${c}"></i></div></div>`;
 const tr=p.tricks|0,next=TRICKS[tr];
 return `<div class="card pets"><div class="pet-top"><div class="pet-pic">${petIcon(p,96)}</div><div><h3 style="margin:0">${esc(p.name)}</h3><small>${br[0]} ${sp.n.toLowerCase()} · ${pe[0]}: ${pe[1].toLowerCase()}</small>
 <div class="need" style="margin-top:8px"><b><span>Bond: ${bondName(p.bond)}</span><small>+${Math.round(petBonus()*100)}% earnings</small></b><div class="nb"><i style="width:${nb?Math.round((p.bond-prevB)/(nb[0]-prevB)*100):100}%;background:linear-gradient(90deg,#ff6f9f,#ffc53d)"></i></div></div></div></div>
 <div class="needs">${bar('hunger','Fed','#ffc53d')}${bar('clean','Clean','#3d9bff')}${bar('fun','Happy','#5be0a0')}</div>
 <div class="acts" style="margin-top:12px"><button class="ghost" data-pet="feed">Feed · $5</button><button class="ghost" data-pet="groom">Groom</button><button class="ghost" data-pet="play">Play fetch</button><button class="ghost" data-pet="cuddle">Cuddle</button><button class="ghost" data-pet="train" ${next?'':'disabled'}>${next?`Teach “${next[0]}” (${Math.floor(p.tp||0)}/${next[1]})`:'Knows every trick!'}</button></div>
 ${tr?`<p class="mut" style="margin:8px 0 0">Tricks: ${TRICKS.slice(0,tr).map(t=>t[0]).join(', ')}</p>`:''}
 <details class="vibe-more"><summary>Accessories and pet furniture</summary><p><b>Wear</b></p><div class="chips">${PACC.map((a,i)=>{const own=!a[1]||S.own['pa'+i];return `<button class="${own?'ghost':'lock'}${(p.acc|0)===i?' on':''}" data-pacc="${i}" ${own?'':`data-gcost="${a[1]}"`}>${a[0]}${own?'':' · '+gem(a[1])}</button>`}).join('')}</div>
 <p><b>For the room</b></p><div class="chips">${PFURN.map(([k,n,c])=>S.own['pf_'+k]?`<button class="ghost on" disabled>${n} ✓</button>`:`<button class="ghost" data-pfurn="${k}">${n} · $${fmt(c)}</button>`).join('')}</div>
 <div class="mctl" style="justify-content:flex-start;margin-top:10px"><button class="ghost" data-prename="1">Rename</button></div></details></div>`}
function petAct(k,btn){const p=S.pet;if(!p)return;const pe=PERS[p.pers][2],bon=x=>pe===k?x*1.6:x;let msg='',hearts=4;
 if(k==='feed'){if(S.cash<5){toast('You need $5 for pet food.');return}S.cash-=5;p.hunger=Math.min(100,p.hunger+40*(S.own.pf_bowl?1.25:1));p.bond+=bon(1.5);msg=`${esc(p.name)} munches happily.`;sfx('coin')}
 else if(k==='groom'){p.clean=Math.min(100,p.clean+45);p.bond+=bon(2);msg=`${esc(p.name)} is all fluffy and shiny.`;sfx('magic')}
 else if(k==='play'){if(p.hunger<10){toast(`${esc(p.name)} is too hungry to play. Feed them first.`);return}p.fun=Math.min(100,p.fun+40*(S.own.pf_toy?1.25:1));p.hunger=Math.max(0,p.hunger-6);p.bond+=bon(2.5);S.needs.fun=Math.min(100,S.needs.fun+8);msg=`Fetch! ${esc(p.name)} brings it back every time.`;sfx('pop')}
 else if(k==='cuddle'){if(p.lastCuddle&&Date.now()-p.lastCuddle<60000){toast(`${esc(p.name)} needs a minute before the next cuddle.`);return}p.lastCuddle=Date.now();p.bond+=bon(3);S.needs.social=Math.min(100,S.needs.social+10);msg=`${esc(p.name)} snuggles in. Your social need goes up too.`;hearts=8;sfx('magic')}
 else if(k==='train'){const n=TRICKS[p.tricks|0];if(!n)return;if(p.fun<15){toast(`${esc(p.name)} is too bored to learn. Play first.`);return}p.fun=Math.max(0,p.fun-8);p.tp=(p.tp||0)+(pe==='train'?2:1);p.bond+=1;if(p.tp>=n[1]){p.tricks=(p.tricks|0)+1;p.tp=0;S.gems+=3;msg=`${esc(p.name)} learned <b>${n[0]}</b>! +${gem(3)}`;confetti(50);sfx('level')}else{msg=`Good try! ${esc(p.name)} is getting the hang of “${n[0]}”.`;sfx('pop')}}
 inc('petcare');addXP(1);if(btn){const[x,y]=center(btn);sparks(x,y,hearts,['#ff6f9f','#ffc53d','#fff'])}petHearts();
 const before=p.bondLv||0,after=BONDS.filter(x=>p.bond>=x[0]).length-1;if(after>before){p.bondLv=after;modal(`<div style="text-align:center">${petIcon(p,120)}<h2>${esc(p.name)} is now your ${bondName(p.bond).toLowerCase()}!</h2><p>Your bond adds <b>+${Math.round(petBonus()*100)}%</b> to everything you earn.</p></div>`);confetti()}
 else if(msg)toast(msg);renderLife();hud(1)}
function petHearts(){const r=$('#room');if(!r||RM)return;const g=r.querySelector('.petspot');if(!g)return;const[x,y]=center(g);sparks(x,y-20,6,['#ff6f9f','#ff9fb8'])}
function petTick(dt){const p=S.pet;if(!p)return;const pe=PERS[p.pers][2],sl=PERS[p.pers][0]==='Sleepy'?.6:1,bed=S.own.pf_bed?.85:1;
 p.hunger=Math.max(0,p.hunger-dt*100/3600*sl*(pe==='feed'?1.3:1));p.clean=Math.max(0,p.clean-dt*100/7200*sl);p.fun=Math.max(0,p.fun-dt*100/2700*sl*bed*(pe==='play'?1.3:1));
 if(petMood()<20&&p.bond>0)p.bond=Math.max(0,p.bond-dt/600)}
function petRoom(){const p=S.pet;let g='';
 if(S.own.pf_house)g+=`<g transform="translate(250 176)"><path d="M-22 0v-26l22-16 22 16v26z" fill="#e8a25a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-26 -24l26-20 26 20" fill="none" stroke="#e23d4b" stroke-width="6" stroke-linecap="round"/><path d="M-9 0v-12a9 9 0 0 1 18 0v12z" fill="#3a2430"/></g>`;
 if(S.own.pf_tower)g+=`<g transform="translate(300 186)"><rect x="-6" y="-70" width="8" height="70" fill="#d9b48a" stroke="${INK}" stroke-width="2"/><rect x="-16" y="-72" width="28" height="8" rx="3" fill="#b9a3ff" stroke="${INK}" stroke-width="2"/><rect x="-16" y="-38" width="28" height="8" rx="3" fill="#b9a3ff" stroke="${INK}" stroke-width="2"/></g>`;
 if(S.own.pf_bed)g+=`<ellipse cx="210" cy="206" rx="24" ry="9" fill="#ff9fb8" stroke="${INK}" stroke-width="2.5"/><ellipse cx="210" cy="203" rx="16" ry="5" fill="#ffd6e4"/>`;
 if(S.own.pf_bowl)g+=`<path d="M262 208h20l-3 7h-14z" fill="#3d9bff" stroke="${INK}" stroke-width="2"/><ellipse cx="272" cy="208" rx="9" ry="2.5" fill="#c98d5a"/>`;
 if(S.own.pf_toy)g+=`<g transform="translate(110 206)"><path d="M-12 0l2-12h20l2 12z" fill="#f0a63a" stroke="${INK}" stroke-width="2"/><circle cx="-4" cy="-13" r="4" fill="#e23d4b" stroke="${INK}" stroke-width="1.5"/><circle cx="5" cy="-14" r="3.5" fill="#7cc456" stroke="${INK}" stroke-width="1.5"/></g>`;
 if(p){const sleeping=S.own.pf_bed&&petMood()>=30&&timeOfDay().night;const pos=sleeping?[210,192]:[196,190];g+=`<g class="petspot" transform="translate(${pos[0]} ${pos[1]}) scale(.85)">${petSVG(p,{sleep:sleeping})}</g>`}
 return g}

/* ================= renovation mini-games (one per job) ================= */
const MG_KIND={pests:'whack',clean:'rub',pipes:'pipes',roof:'timing',windows:'caulk',paint:'paint',fence:'nails',garden:'weeds',pool:'skim',furnish:'furn'};
const MG_INFO={pests:['Shoo the raccoons','Tap each raccoon as it pops up. Leave the cat alone!'],clean:['Scrub the grime','Drag to scrub every bit of dirt before time runs out.'],pipes:['Reconnect the pipes','Tap pipes to turn them until water can flow from left to right.'],roof:['Lay the shingles','Tap when the marker is in the green zone to nail each shingle.'],windows:['Caulk the windows','Hold and trace around each window frame with the caulk gun. Seal every gap so the cold stops getting in.'],paint:['Roll the paint','Drag the roller over the wall. Stay off the windows!'],fence:['Hammer the fence','Tap each nail to hammer it into the boards. Finished boards get a fresh coat of white.'],garden:['Pull the weeds','Grab a weed and drag it up to pull it out by the roots. Flowers bloom where it was. Don\'t pull the flowers!'],pool:['Skim the pool','Drag the net over the floating leaves to scoop them out.'],furnish:['Stage the room','Drag each piece of furniture onto its dotted outline. Buyers love a staged home.']};
const MG_DIFF=[['Easy',.55,'#5be0a0'],['Normal',.85,'#ffc53d'],['Hard',1.2,'#ff6f9f']];
let MG=null;
function mgOpen(k){const h=S.f.cur;if(!h||!h.paid[k]||done(h,k))return;const[ti,how]=MG_INFO[k];
 modal(`<h2>${ti}</h2><p>${how}</p><p class="mut">Harder modes pay more work, and 3 stars earn gems and buyer delight.</p>`,MG_DIFF.map((d,i)=>({t:d[0],c:i===0?'ghost':i===1?'gold':'gem',fn:()=>mgStart(k,i)})).concat([{t:'Not now',c:'ghost'}]))}
function mgStart(k,diff){const el=document.createElement('div');el.id='mg';el.innerHTML=`<div class="mg-box"><div class="mg-top"><b>${MG_INFO[k][0]}</b><span id="mg-t"></span><button class="ghost" id="mg-x" aria-label="Stop">Stop</button></div><div class="mg-wrap"><canvas id="mg-c" width="720" height="560"></canvas><div class="mg-house" id="mg-house" aria-hidden="true"></div></div><div class="mg-bar"><i id="mg-p"></i></div><p class="mut" id="mg-h" style="margin:8px 0 0;text-align:center">${MG_INFO[k][1]}</p></div>`;document.body.appendChild(el);
 const cv=$('#mg-c'),ctx=cv.getContext('2d');MG={k,diff,cv,ctx,t:0,lim:[26,20,15][diff],score:0,over:false,st:{},last:performance.now()};
 $('#mg-x').onclick=()=>mgEnd(true);
 const G=MG_GAMES[MG_KIND[k]];G.init(MG);const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);MG.down=true;const p=pt(e);G.down&&G.down(MG,...p);G.move&&G.move(MG,...p)};
 cv.onpointermove=e=>{if(MG&&MG.down&&G.move)G.move(MG,...pt(e))};cv.onpointerup=()=>{if(MG){MG.down=false;G.up&&G.up(MG)}};MG.hf=0;MG.base=(S.f.cur.prog[k]||0)/tWork(S.f.cur,k);
 MG.key=e=>{if((e.key===' '||e.key==='Enter')&&G.down){e.preventDefault();G.down(MG,-1,-1)}};addEventListener('keydown',MG.key);
 const loop=now=>{if(!MG||MG.over)return;const diff=MG.diff;const dt=Math.min(.05,(now-MG.last)/1000);MG.last=now;MG.t+=dt;G.tick(MG,dt);G.draw(MG,ctx);
  $('#mg-t').textContent=Math.max(0,Math.ceil(MG.lim-MG.t))+'s';MG.hf-=dt;if(MG.hf<=0&&S.f.cur){MG.hf=.25;const f=Math.min(1,MG.base+.5*Math.max(0,Math.min(1,MG.score))*MG_DIFF[diff][1]);const hb=$('#mg-house');if(hb){if(hb._f!==Math.round(f*40)){hb._f=Math.round(f*40);hb.innerHTML=houseSVG(S.f.cur,{live:{k,f}})+`<span>${Math.round(f*100)}%</span>`}}}$('#mg-p').style.width=Math.round(MG.score*100)+'%';
  if(MG.t>=MG.lim||MG.score>=.999||MG.doneFlag)mgEnd();else requestAnimationFrame(loop)};requestAnimationFrame(loop);sfx('open')}
function mgEnd(quit){if(!MG||MG.over)return;MG.over=true;removeEventListener('keydown',MG.key);const{k,diff}=MG,sc=Math.max(0,Math.min(1,MG.score));$('#mg')?.remove();MG=null;
 const h=S.f.cur;if(!h||quit&&sc<.05)return;const stars=sc>=.85?3:sc>=.6?2:sc>=.3?1:0;const W=tWork(h,k),left=W-(h.prog[k]||0);
 const amt=Math.min(left,W*.5*sc*MG_DIFF[diff][1]);addWork(h,k,amt);S.xp.handy+=2+stars*2;inc('minigames');
 let extra='';if(stars===3){const g=diff+1;addGems(g);h.delight=Math.min(100,h.delight+6+diff*4);extra=` · +${gem(g)} · buyers delighted`;confetti(60);sfx('level')}else sfx(stars?'done':'fail');
 renderFlip();modal(`<div style="text-align:center"><h2>${['Try again','Not bad','Great job','Perfect!'][stars]}</h2><div class="mg-stars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}">★</span>`).join('')}</div><p><b>${Math.round(sc*100)}%</b> on ${MG_DIFF[diff][0]} · +${Math.round(amt)} work${extra}</p></div>`)}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
/* floating text and sparks inside a mini-game */
const mgFx=(m,x,y,txt,col)=>{(m.fx=m.fx||[]).push({x,y,txt,col:col||'#ffc53d',t:.8,vx:(Math.random()-.5)*60})};
const mgFxDraw=(m,c,dt)=>{if(!m.fx)return;m.fx=m.fx.filter(f=>(f.t-=dt||.016)>0);for(const f of m.fx){c.globalAlpha=Math.min(1,f.t*2);c.font='900 30px Nunito,sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#2b1630';const y=f.y-(.8-f.t)*70,x=f.x+f.vx*(.8-f.t);c.strokeText(f.txt,x,y);c.fillStyle=f.col;c.fillText(f.txt,x,y)}c.globalAlpha=1};
const MGX={
 caulk:{init(m){const n=m.diff+1,wins=[];const W=n===1?260:n===2?220:180,H=W*1.15,gap=(720-n*W)/(n+1);for(let i=0;i<n;i++){const x=gap+i*(W+gap),y=(560-H)/2+10;const pts=[];const per=(W+H)*2,stp=10;for(let d=0;d<per;d+=stp){let px,py;if(d<W){px=x+d;py=y}else if(d<W+H){px=x+W;py=y+d-W}else if(d<2*W+H){px=x+W-(d-W-H);py=y+H}else{px=x;py=y+H-(d-2*W-H)}pts.push({x:px,y:py,ok:0})}wins.push({x,y,W,H,pts})}
   m.st={wins,tot:wins.reduce((a,w)=>a+w.pts.length,0),n:0,gx:-99,gy:-99,blobs:[],mess:0,wind:0}},
  move(m,x,y){const s=m.st;s.gx=x;s.gy=y;let hit=0;for(const w of s.wins)for(const p of w.pts)if(!p.ok&&Math.hypot(p.x-x,p.y-y)<24){p.ok=1;s.n++;hit=1}
   if(hit){if(Math.random()<.3)sfx('tick')}else if(m.down&&Math.random()<.08){s.blobs.push([x,y]);s.mess+=.006}
   for(const w of s.wins)if(!w.done&&w.pts.every(p=>p.ok)){w.done=1;sfx('done');mgFx(m,w.x+w.W/2,w.y+w.H/2,'Sealed!','#5be0a0')}
   m.score=Math.max(0,s.n/s.tot-s.mess);if(s.n>=s.tot&&!s.fin){s.fin=1;setTimeout(()=>{if(MG===m)m.doneFlag=1},700)}},
  tick(m,dt){m.st.wind+=dt},
  draw(m,c){const s=m.st;const sk=c.createLinearGradient(0,0,0,560);sk.addColorStop(0,'#e8dcc8');sk.addColorStop(1,'#d8c8ae');c.fillStyle=sk;c.fillRect(0,0,720,560);
   for(let y=0;y<560;y+=28){c.fillStyle='rgba(0,0,0,.04)';c.fillRect(0,y,720,3)}
   for(const w of s.wins){c.fillStyle='#ffffff';rr(c,w.x-16,w.y-16,w.W+32,w.H+32,6);c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke();
    const gl=c.createLinearGradient(w.x,w.y,w.x+w.W,w.y+w.H);gl.addColorStop(0,'#bfe6f7');gl.addColorStop(1,'#8fcbe6');c.fillStyle=gl;c.fillRect(w.x,w.y,w.W,w.H);
    c.strokeStyle='#ffffff';c.lineWidth=8;c.beginPath();c.moveTo(w.x+w.W/2,w.y);c.lineTo(w.x+w.W/2,w.y+w.H);c.moveTo(w.x,w.y+w.H/2);c.lineTo(w.x+w.W,w.y+w.H/2);c.stroke();
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=4;c.beginPath();c.moveTo(w.x+20,w.y+w.H*.4);c.lineTo(w.x+w.W*.35,w.y+20);c.stroke();
    // gaps: dark dashes with cold air puffing in; sealed: a glossy bead
    for(const p of w.pts){if(p.ok){c.fillStyle='#fffdf6';c.beginPath();c.arc(p.x,p.y,7,0,7);c.fill();c.fillStyle='rgba(0,0,0,.12)';c.beginPath();c.arc(p.x+1.5,p.y+2,5,0,7);c.fill()}else{c.fillStyle='#3a2a20';c.fillRect(p.x-3,p.y-3,6,6)}}
    if(!w.done){c.strokeStyle='rgba(140,200,255,.8)';c.lineWidth=3;for(let i=0;i<3;i++){const ph=(s.wind*1.2+i/3)%1,yy=w.y+w.H*(.25+i*.25);c.globalAlpha=1-ph;c.beginPath();c.moveTo(w.x+w.W+20+ph*60,yy);c.quadraticCurveTo(w.x+w.W+40+ph*60,yy-10,w.x+w.W+60+ph*60,yy);c.stroke()}c.globalAlpha=1}}
   for(const[x,y]of s.blobs){c.fillStyle='#fffdf6';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.strokeStyle='#cfc2ae';c.lineWidth=2;c.stroke()}
   if(s.gx>0){c.save();c.translate(s.gx,s.gy);c.rotate(-.6);c.fillStyle='#ff6f3a';rr(c,6,-12,70,24,6);c.fill();c.strokeStyle='#2b1630';c.lineWidth=3;c.stroke();c.fillStyle='#fffdf6';c.beginPath();c.moveTo(0,0);c.lineTo(10,-6);c.lineTo(10,6);c.closePath();c.fill();c.stroke();c.fillStyle='#9aa3b5';rr(c,30,10,10,26,3);c.fill();c.stroke();c.restore()}
   mgFxDraw(m,c)}},
 nails:{init(m){const nb=[5,6,7][m.diff],need=[2,3,3][m.diff];const boards=[];const bw=560/nb;for(let i=0;i<nb;i++){const x=80+i*bw+bw/2;boards.push({x,w:bw*.72,tilt:(Math.random()-.5)*.25,nails:[{y:200+Math.random()*30,d:0},{y:360+Math.random()*30,d:0}]})}
   m.st={boards,need,tot:nb*2*need,n:0,ham:null,shake:0}},
  down(m,x,y){const s=m.st;let best=null,bd=60;for(const b of s.boards)for(const n of b.nails){if(n.d>=s.need)continue;const d=Math.hypot(x-b.x,y-n.y);if(d<bd){bd=d;best=[b,n]}}
   s.ham={x,y,t:.18};if(best){const[b,n]=best;n.d++;s.n++;s.shake=.12;sfx('hammer');if(n.d>=s.need){mgFx(m,b.x,n.y-30,'Bang!','#ffc53d');if(b.nails.every(q=>q.d>=s.need)){b.tilt=0;b.done=1;mgFx(m,b.x,140,'+1 board','#5be0a0')}}}else sfx('bad');
   m.score=s.n/s.tot;if(s.n>=s.tot&&!s.fin){s.fin=1;sfx('done');setTimeout(()=>{if(MG===m)m.doneFlag=1},600)}},
  tick(m,dt){const s=m.st;if(s.ham)s.ham.t-=dt;if(s.ham&&s.ham.t<=0)s.ham=null;s.shake=Math.max(0,s.shake-dt)},
  draw(m,c){const s=m.st;c.save();if(s.shake&&!RM)c.translate((Math.random()-.5)*8,(Math.random()-.5)*6);c.fillStyle='#bfe9f5';c.fillRect(-10,-10,740,580);c.fillStyle='#8fd17a';c.fillRect(-10,440,740,130);
   c.fillStyle='#a08060';c.fillRect(40,230,640,26);c.fillRect(40,370,640,26);c.strokeStyle='#2b1630';c.lineWidth=3;c.strokeRect(40,230,640,26);c.strokeRect(40,370,640,26);
   for(const b of s.boards){c.save();c.translate(b.x,300);c.rotate(b.tilt);c.fillStyle=b.done?'#ffffff':'#c9a882';c.beginPath();c.moveTo(-b.w/2,170);c.lineTo(-b.w/2,-140);c.lineTo(0,-180);c.lineTo(b.w/2,-140);c.lineTo(b.w/2,170);c.closePath();c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke();
    if(!b.done){c.strokeStyle='rgba(90,60,30,.35)';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(-b.w/2+8+k*10,-120);c.lineTo(-b.w/2+12+k*10,150);c.stroke()}}c.restore();
    for(const n of b.nails){const out=(1-n.d/s.need)*26;c.fillStyle='#8a8f99';c.fillRect(b.x-3,n.y-out,6,out+2);c.fillStyle='#5a5f69';c.beginPath();c.ellipse(b.x,n.y-out,10,4,0,0,7);c.fill();c.strokeStyle='#2b1630';c.lineWidth=2;c.stroke();if(n.d<s.need&&!RM){c.strokeStyle=`rgba(255,197,61,${.5+.5*Math.sin(m.t*6)})`;c.lineWidth=3;c.beginPath();c.arc(b.x,n.y-out,18,0,7);c.stroke()}}}
   if(s.ham){const k=s.ham.t/.18;c.save();c.translate(s.ham.x+20,s.ham.y-10);c.rotate(-.9*k);c.fillStyle='#8a5a34';rr(c,-6,-4,12,90,4);c.fill();c.strokeStyle='#2b1630';c.lineWidth=3;c.stroke();c.fillStyle='#6a6f79';rr(c,-30,-26,60,26,5);c.fill();c.stroke();c.restore()}
   c.restore();c.fillStyle='#2b1630';c.font='bold 28px Nunito,sans-serif';c.textAlign='center';c.fillText(`${s.boards.filter(b=>b.done).length} / ${s.boards.length} boards`,360,48);mgFxDraw(m,c)}},
 weeds:{init(m){const n=[8,11,14][m.diff],it=[];for(let i=0;i<n+Math.floor(n/3);i++){it.push({x:70+(i*137)%580+Math.random()*20,y:220+((i*71)%260),fl:i>=n,pulled:0,lift:0,bloom:0,sw:Math.random()*6})}
   m.st={it,n,got:0,bad:0,grab:null}},
  down(m,x,y){const s=m.st;let best=null,bd=50;for(const w of s.it){if(w.pulled)continue;const d=Math.hypot(x-w.x,y-(w.y-20));if(d<bd){bd=d;best=w}}if(best){s.grab={w:best,y0:y};if(best.fl){best.pulled=1;s.bad++;sfx('bad');mgFx(m,best.x,best.y-50,'Oops, a flower!','#ff6f9f');s.grab=null}}},
  move(m,x,y){const s=m.st;if(!s.grab)return;const w=s.grab.w,dy=s.grab.y0-y;w.lift=Math.max(0,Math.min(1,dy/80));if(dy>80){w.pulled=1;w.fly=1;s.got++;s.grab=null;sfx('pop');mgFx(m,w.x,w.y-60,'Pulled!','#5be0a0')}
   m.score=Math.max(0,(s.got-s.bad)/s.n);if(s.got>=s.n&&!s.fin){s.fin=1;sfx('done');setTimeout(()=>{if(MG===m)m.doneFlag=1},700)}},
  up(m){const s=m.st;if(s.grab){s.grab.w.lift=0;s.grab=null}},
  tick(m,dt){for(const w of m.st.it){if(w.pulled&&!w.fl)w.bloom=Math.min(1,w.bloom+dt*2.5);if(w.fly)w.fly+=dt}},
  draw(m,c){const s=m.st;c.fillStyle='#bfe9f5';c.fillRect(0,0,720,560);c.fillStyle='#8a6a48';c.fillRect(0,170,720,390);c.fillStyle='#7a5a3a';for(let i=0;i<120;i++)c.fillRect((i*97)%720,180+(i*53)%370,8,4);
   for(const w of s.it){if(w.fl){if(w.pulled)continue;c.strokeStyle='#3f9a48';c.lineWidth=4;c.beginPath();c.moveTo(w.x,w.y);c.lineTo(w.x,w.y-40);c.stroke();c.fillStyle='#ff7fae';for(let a=0;a<5;a++){c.beginPath();c.arc(w.x+Math.cos(a*1.26)*9,w.y-46+Math.sin(a*1.26)*9,7,0,7);c.fill()}c.fillStyle='#ffd34a';c.beginPath();c.arc(w.x,w.y-46,6,0,7);c.fill();continue}
    if(w.pulled){if(w.bloom>0){const b=w.bloom;c.strokeStyle='#3f9a48';c.lineWidth=4;c.beginPath();c.moveTo(w.x,w.y);c.lineTo(w.x,w.y-30*b);c.stroke();c.fillStyle=['#ffd34a','#fff','#ff8a5a'][Math.floor(w.x)%3];for(let a=0;a<5;a++){c.beginPath();c.arc(w.x+Math.cos(a*1.26)*8*b,w.y-34*b+Math.sin(a*1.26)*8*b,6*b,0,7);c.fill()}}
     if(w.fly&&w.fly<1){c.globalAlpha=1-w.fly;c.save();c.translate(w.x+w.fly*120,w.y-80-w.fly*200);c.rotate(w.fly*6);this.weed(c,0,0,1,1);c.restore();c.globalAlpha=1}continue}
    this.weed(c,w.x,w.y-w.lift*60,1+Math.sin(m.t*2+w.sw)*.04,w.lift)}
   c.fillStyle='#2b1630';c.font='bold 28px Nunito,sans-serif';c.textAlign='center';c.fillText(`${s.got} / ${s.n} weeds`,360,48);mgFxDraw(m,c)},
  weed(c,x,y,sc,lift){c.save();c.translate(x,y);c.scale(sc,sc);if(lift>0){c.strokeStyle='#d9c3a0';c.lineWidth=3;for(const a of[-.5,0,.5]){c.beginPath();c.moveTo(0,0);c.lineTo(a*24,26*lift+6);c.stroke()}}c.fillStyle='#4a7a2a';for(const a of[-1.1,-.5,0,.5,1.1]){c.save();c.rotate(a);c.beginPath();c.ellipse(0,-26,8,24,0,0,7);c.fill();c.strokeStyle='#2b1630';c.lineWidth=2;c.stroke();c.restore()}c.restore()}},
 furn:{init(m){const all=[['sofa',190,70,'#c2456a'],['rug',220,90,'#ffc53d'],['lamp',40,110,'#ffe08a'],['plant',50,80,'#3f9a48'],['table',110,60,'#8a5a34'],['bed',170,110,'#7c5cff'],['tv',120,70,'#2b2b38']];const n=[4,5,7][m.diff];const pick=all.slice(0,n);
   const spots=[[140,170],[420,170],[600,200],[100,330],[300,330],[520,350],[620,330]];const items=pick.map((p,i)=>({k:p[0],w:p[1],h:p[2],c:p[3],tx:spots[i][0],ty:spots[i][1],x:60+i*(600/n)+p[1]/4,y:505,placed:0}));
   m.st={items,n,drag:null,ox:0,oy:0}},
  down(m,x,y){const s=m.st;for(const it of s.items.slice().reverse()){if(it.placed)continue;if(Math.abs(x-it.x)<it.w/2*.62+10&&Math.abs(y-it.y)<it.h/2*.62+10){s.drag=it;s.ox=x-it.x;s.oy=y-it.y;sfx('tick');return}}},
  move(m,x,y){const s=m.st;if(!s.drag)return;s.drag.x=x-s.ox;s.drag.y=y-s.oy},
  up(m){const s=m.st,it=s.drag;s.drag=null;if(!it)return;if(Math.hypot(it.x-it.tx,it.y-it.ty)<46){it.x=it.tx;it.y=it.ty;it.placed=1;sfx('done');mgFx(m,it.tx,it.ty-it.h/2-10,'Perfect spot!','#5be0a0')}else sfx('nope');
   const p=s.items.filter(i=>i.placed).length;m.score=p===s.n?Math.min(1,.7+.3*(1-m.t/m.lim)):p/s.n*.7;if(p===s.n&&!s.fin){s.fin=1;setTimeout(()=>{if(MG===m)m.doneFlag=1},700)}},
  tick(){},
  draw(m,c){const s=m.st;c.fillStyle='#f6e7d4';c.fillRect(0,0,720,440);c.fillStyle='#c08a5a';c.fillRect(0,240,720,200);for(let y=240;y<440;y+=22){c.fillStyle='rgba(0,0,0,.08)';c.fillRect(0,y,720,2)}c.fillStyle='#e8d4bf';c.fillRect(0,440,720,120);c.strokeStyle='#2b1630';c.lineWidth=3;c.strokeRect(0,440,720,120);
   c.fillStyle='#bfe6f7';c.fillRect(300,50,120,90);c.strokeStyle='#ffffff';c.lineWidth=8;c.strokeRect(300,50,120,90);
   for(const it of s.items){if(it.placed)continue;c.setLineDash([10,8]);c.strokeStyle='#8a6a9a';c.lineWidth=3;rr(c,it.tx-it.w/2,it.ty-it.h/2,it.w,it.h,12);c.stroke();c.setLineDash([]);c.fillStyle='rgba(138,106,154,.12)';c.fill()}
   const draw=(it,sc)=>{c.save();c.translate(it.x,it.y);c.scale(sc,sc);const w=it.w,h=it.h;c.fillStyle=it.c;c.strokeStyle='#2b1630';c.lineWidth=4;
    if(it.k==='rug'){c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,7);c.fill();c.stroke();c.fillStyle='#ff7fae';c.beginPath();c.ellipse(0,0,w/3,h/3,0,0,7);c.fill()}
    else if(it.k==='lamp'){c.fillStyle='#3b2a22';c.fillRect(-3,-h/2+20,6,h-20);c.fillStyle=it.c;c.beginPath();c.moveTo(-w/2,-h/2+28);c.lineTo(w/2,-h/2+28);c.lineTo(w/3,-h/2);c.lineTo(-w/3,-h/2);c.closePath();c.fill();c.stroke()}
    else if(it.k==='plant'){c.fillStyle='#d27a36';rr(c,-w/3,0,w*.66,h/2,6);c.fill();c.stroke();c.fillStyle=it.c;for(const a of[-.6,0,.6]){c.save();c.rotate(a);c.beginPath();c.ellipse(0,-10,10,26,0,0,7);c.fill();c.stroke();c.restore()}}
    else{rr(c,-w/2,-h/2,w,h,12);c.fill();c.stroke();if(it.k==='sofa'){c.fillStyle='rgba(255,255,255,.25)';rr(c,-w/2+12,-h/2+10,w-24,h/3,8);c.fill()}if(it.k==='bed'){c.fillStyle='#fff';rr(c,-w/2+10,-h/2+8,w/3,h/3,8);c.fill()}if(it.k==='tv'){c.fillStyle='#6fd3ff';rr(c,-w/2+8,-h/2+8,w-16,h-16,4);c.fill()}if(it.k==='table'){c.fillStyle='#fff';c.beginPath();c.arc(0,0,10,0,7);c.fill()}}
    c.restore()};
   for(const it of s.items)if(it.placed)draw(it,1);for(const it of s.items)if(!it.placed&&it!==s.drag)draw(it,.62);if(s.drag)draw(s.drag,.8);
   c.fillStyle='#2b1630';c.font='bold 22px Nunito,sans-serif';c.textAlign='left';c.fillText('Drag furniture up into the room',14,470);mgFxDraw(m,c)}}};
const MG_GAMES={
 rub:{init(m){const o=document.createElement('canvas');o.width=72;o.height=56;const g=o.getContext('2d');g.fillStyle='#6b5a3a';g.fillRect(0,0,72,56);m.st={o,g,br:[9,7,6][m.diff]};
   for(let i=0;i<60;i++){g.fillStyle=pick(['#5a4a30','#7a6a40','#4a5a2a','#6a4a3a']);g.beginPath();g.arc(Math.random()*72,Math.random()*56,2+Math.random()*7,0,7);g.fill()}},
  move(m,x,y){const g=m.st.g;g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x/10,y/10,m.st.br,0,7);g.fill();g.globalCompositeOperation='source-over';if(Math.random()<.25)sfx('tick')},
  tick(m){if((m.t*10|0)%3)return;const d=m.st.g.getImageData(0,0,72,56).data;let c=0;for(let i=3;i<d.length;i+=4)if(d[i]<40)c++;m.score=c/(72*56)},
  draw(m,c){c.fillStyle='#e9dccb';c.fillRect(0,0,720,560);c.fillStyle='#d7c7ae';for(let y=0;y<560;y+=56)for(let x=(y/56%2)*60;x<720;x+=120)c.fillRect(x,y,116,52);c.imageSmoothingEnabled=true;c.drawImage(m.st.o,0,0,720,560)}},
 paint:{init(m){const o=document.createElement('canvas');o.width=72;o.height=56;m.st={o,g:o.getContext('2d'),win:[[14,10,14,16],[44,10,14,16],[30,34,12,20]].slice(0,m.diff+1),mess:0,col:PAINTS[S.f.cur.paint>=0?S.f.cur.paint:0][1]}},
  move(m,x,y){const s=m.st,g=s.g;const gx=x/10,gy=y/10;for(const[wx,wy,ww,wh]of s.win)if(gx>wx-2&&gx<wx+ww+2&&gy>wy-2&&gy<wy+wh+2){s.mess+=.004;sfx('nope')}g.fillStyle=s.col;g.fillRect(gx-5,gy-3,10,6)},
  tick(m){if((m.t*10|0)%3)return;const s=m.st,d=s.g.getImageData(0,0,72,56).data;let c=0,tot=0;for(let y=0;y<56;y++)for(let x=0;x<72;x++){if(s.win.some(([wx,wy,ww,wh])=>x>=wx&&x<wx+ww&&y>=wy&&y<wy+wh))continue;tot++;if(d[(y*72+x)*4+3]>100)c++}m.score=Math.max(0,c/tot-s.mess)},
  draw(m,c){const s=m.st;c.fillStyle='#b9ab94';c.fillRect(0,0,720,560);for(let y=0;y<560;y+=18){c.fillStyle='rgba(0,0,0,.05)';c.fillRect(0,y,720,2)}c.drawImage(s.o,0,0,720,560);
   for(const[wx,wy,ww,wh]of s.win){c.fillStyle='#fff';c.fillRect(wx*10-8,wy*10-8,ww*10+16,wh*10+16);c.fillStyle='#a8d4e6';c.fillRect(wx*10,wy*10,ww*10,wh*10);c.strokeStyle='#2b1630';c.lineWidth=4;c.strokeRect(wx*10-8,wy*10-8,ww*10+16,wh*10+16)}}},
 timing:{init(m){m.st={n:[5,7,9][m.diff],i:0,pos:0,dir:1,sp:[.9,1.3,1.8][m.diff],zone:[.24,.16,.11][m.diff],res:[],flash:0}},
  down(m){const s=m.st;if(s.i>=s.n)return;const d=Math.abs(s.pos-.5);const q=d<s.zone/2?1-d/(s.zone/2)*.4:Math.max(0,.35-(d-s.zone/2));s.res.push(q);s.i++;s.flash=.3;sfx(q>.6?'hammer':'bad');s.sp*=1.04;m.score=s.res.reduce((a,b)=>a+b,0)/s.n;if(s.i>=s.n)setTimeout(()=>{if(MG===m)m.doneFlag=1},500)},
  tick(m,dt){const s=m.st;s.pos+=s.dir*s.sp*dt;if(s.pos>1){s.pos=1;s.dir=-1}if(s.pos<0){s.pos=0;s.dir=1}s.flash=Math.max(0,s.flash-dt)},
  draw(m,c){const s=m.st,k=m.k;c.fillStyle=k==='roof'?'#7a9fc0':'#bfe3f2';c.fillRect(0,0,720,560);
   if(k==='fence'){c.fillStyle='#8fd17a';c.fillRect(0,380,720,180);for(let i=0;i<s.n;i++){const x=60+i*(600/Math.max(1,s.n-1));c.fillStyle=i<s.i?'#fff':'#c9a882';rr(c,x-22,160,44,220,6);c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke();if(i<s.i){c.fillStyle='#555';c.beginPath();c.arc(x,200,6,0,7);c.fill()}}}
   else if(k==='roof'){for(let i=0;i<s.n;i++){const x=40+(i%5)*130,y=120+Math.floor(i/5)*110;c.fillStyle=i<s.i?['#a8473a','#b85a48'][i%2]:'rgba(255,255,255,.35)';rr(c,x,y,124,100,8);c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke()}}
   else{for(let i=0;i<s.n;i++){const x=40+(i%5)*130,y=110+Math.floor(i/5)*150;c.fillStyle='#fff';c.fillRect(x,y,110,130);c.fillStyle=i<s.i?'#a8d4e6':'#6a7a8a';c.save();c.translate(x+55,y+65);c.rotate(i<s.i?0:.2);c.fillRect(-45,-55,90,110);c.restore();c.strokeStyle='#2b1630';c.lineWidth=4;c.strokeRect(x,y,110,130)}}
   const bx=80,by=470,bw=560;c.fillStyle='#fff';rr(c,bx,by,bw,40,20);c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke();c.fillStyle='#5be0a0';c.fillRect(bx+bw*(.5-s.zone/2),by+4,bw*s.zone,32);
   c.fillStyle='#2b1630';c.fillRect(bx+bw*s.pos-5,by-10,10,60);if(s.flash){c.fillStyle=`rgba(255,201,60,${s.flash*2})`;c.fillRect(0,0,720,560)}
   c.fillStyle='#2b1630';c.font='bold 30px Nunito,sans-serif';c.textAlign='center';c.fillText(`${s.i} / ${s.n}  ·  tap, click or press space`,360,60)}},
 whack:{init(m){m.st={holes:[],sp:[1.3,.95,.7][m.diff],next:.6,tot:0,max:14,hit:0,bad:0,fx:[]};for(let i=0;i<9;i++)m.st.holes.push({x:150+(i%3)*210,y:150+Math.floor(i/3)*150,a:null,t:0})},
  down(m,x,y){const s=m.st;for(const h of s.holes){if(h.a&&Math.hypot(x-h.x,y-h.y+20)<70){if(h.a==='cat'){s.bad++;sfx('bad')}else{s.hit++;sfx(m.k==='garden'?'pop':'hammer');s.fx.push({x:h.x,y:h.y-40,t:.6})}h.a=null}}m.score=Math.max(0,(s.hit-s.bad*2)/s.max)},
  tick(m,dt){const s=m.st;s.next-=dt;for(const h of s.holes)if(h.a){h.t-=dt;if(h.t<=0)h.a=null}s.fx=s.fx.filter(f=>(f.t-=dt)>0);
   if(s.next<=0&&s.tot<s.max+(m.diff>1?3:0)){const free=s.holes.filter(h=>!h.a);if(free.length){const h=pick(free);const cat=m.k==='pests'&&m.diff>0&&Math.random()<.18;h.a=cat?'cat':'it';h.t=s.sp;if(!cat)s.tot++}s.next=s.sp*.55+Math.random()*.4}
   if(s.tot>=s.max&&!s.holes.some(h=>h.a&&h.a!=='cat'))m.doneFlag=1},
  draw(m,c){const s=m.st,gd=m.k==='garden';c.fillStyle=gd?'#8fd17a':'#c9b89a';c.fillRect(0,0,720,560);
   for(const h of s.holes){c.fillStyle=gd?'#7a5a3a':'#3a2a20';c.beginPath();c.ellipse(h.x,h.y+30,70,24,0,0,7);c.fill();
    if(h.a){const up=Math.min(1,(s.sp-h.t)*6,h.t*6);if(gd){c.fillStyle=`rgba(255,230,120,${.5+up*.5})`;c.beginPath();c.ellipse(h.x,h.y+30,60*up+10,20*up+5,0,0,7);c.fill()}
     else{const cy=h.y+30-60*up;c.fillStyle=h.a==='cat'?'#f0a63a':'#8a8a92';c.beginPath();c.arc(h.x,cy,40,0,7);c.fill();c.strokeStyle='#2b1630';c.lineWidth=4;c.stroke();if(h.a!=='cat'){c.fillStyle='#2b2b33';c.fillRect(h.x-34,cy-10,68,16)}c.fillStyle='#fff';c.beginPath();c.arc(h.x-13,cy-2,6,0,7);c.arc(h.x+13,cy-2,6,0,7);c.fill();c.fillStyle='#2b1630';c.beginPath();c.arc(h.x-13,cy-2,3,0,7);c.arc(h.x+13,cy-2,3,0,7);c.fill()}}}
   for(const f of s.fx){c.globalAlpha=f.t/.6;c.font='bold 40px sans-serif';c.textAlign='center';c.fillStyle=gd?'#ff6f9f':'#ffc53d';c.fillText(gd?'✿':'✦',f.x,f.y-(1-f.t)*40);c.globalAlpha=1}}},
 skim:{init(m){m.st={l:Array.from({length:[12,16,20][m.diff]},()=>({x:80+Math.random()*560,y:80+Math.random()*400,vx:(Math.random()-.5)*[30,50,80][m.diff],vy:(Math.random()-.5)*[30,50,80][m.diff],r:Math.random()*6,got:0})),n:0,px:-99,py:-99}},
  move(m,x,y){const s=m.st;s.px=x;s.py=y;for(const l of s.l)if(!l.got&&Math.hypot(l.x-x,l.y-y)<46){l.got=1;s.n++;sfx('pop')}m.score=s.n/s.l.length},
  tick(m,dt){for(const l of m.st.l){l.x+=l.vx*dt;l.y+=l.vy*dt;if(l.x<50||l.x>670)l.vx*=-1;if(l.y<50||l.y>510)l.vy*=-1;l.r+=dt}},
  draw(m,c){const s=m.st;c.fillStyle='#e9e2d2';c.fillRect(0,0,720,560);c.fillStyle='#4fc3e8';rr(c,30,30,660,500,60);c.fill();c.strokeStyle='#2b1630';c.lineWidth=5;c.stroke();
   c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;for(let i=0;i<6;i++){c.beginPath();c.arc(360,280,60+i*50+(m.t*20%50),0,7);c.stroke()}
   for(const l of s.l)if(!l.got){c.save();c.translate(l.x,l.y);c.rotate(l.r);c.fillStyle='#6d9a2a';c.beginPath();c.ellipse(0,0,18,10,0,0,7);c.fill();c.strokeStyle='#2b1630';c.lineWidth=3;c.stroke();c.restore()}
   if(s.px>0){c.strokeStyle='#2b1630';c.lineWidth=6;c.beginPath();c.arc(s.px,s.py,40,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.25)';c.fill()}}},
 pipes:{init(m){const N=[4,5,6][m.diff];const g=[];// pieces: 0 straight,1 corner. rot 0..3
   let y=Math.floor(N/2),path=[];for(let x=0;x<N;x++){path.push([x,y]);if(x<N-1&&Math.random()<.5){const ny=Math.max(0,Math.min(N-1,y+(Math.random()<.5?-1:1)));if(ny!==y){y=ny;path.push([x,y])}}}
   for(let i=0;i<N*N;i++)g.push({t:Math.random()<.5?0:1,r:ri(4),on:0});
   // set path tiles types: compute needed type from neighbors
   for(let i=0;i<path.length;i++){const[x,yy]=path[i];const pv=i?path[i-1]:[x-1,yy],nx=i<path.length-1?path[i+1]:[x+1,yy];const d=p=>p[0]<x?3:p[0]>x?1:p[1]<yy?0:2;const a=d(pv),b=d(nx);g[yy*N+x]={t:(a+2)%4===b?0:1,r:ri(4),on:0,path:1}}
   m.st={N,g,sy:path[0][1],ey:path[path.length-1][1],done:0}},
  conn(t){const o=t.t===0?[0,2]:[0,1];return o.map(d=>(d+t.r)%4)},
  down(m,x,y){const s=m.st,sz=480/s.N,ox=120,oy=40;const gx=Math.floor((x-ox)/sz),gy=Math.floor((y-oy)/sz);if(gx<0||gy<0||gx>=s.N||gy>=s.N)return;const t=s.g[gy*s.N+gx];t.r=(t.r+1)%4;sfx('tick');this.flow(m)},
  flow(m){const s=m.st,N=s.N;for(const t of s.g)t.on=0;let x=0,y=s.sy,from=3,steps=0,ok=false;while(steps++<N*N){if(x<0||y<0||x>=N||y>=N)break;const t=s.g[y*N+x],c=MG_GAMES.pipes.conn(t);if(!c.includes(from))break;t.on=1;const out=c.find(d=>d!==from);if(x===N-1&&y===s.ey&&out===1){ok=true;break}x+=out===1?1:out===3?-1:0;y+=out===2?1:out===0?-1:0;from=(out+2)%4}
   const lit=s.g.filter(t=>t.on).length;m.score=ok?Math.min(1,.7+.3*(1-m.t/m.lim)):Math.min(.6,lit/(N*1.6));if(ok&&!s.done){s.done=1;sfx('done');setTimeout(()=>{if(MG===m)m.doneFlag=1},600)}},
  tick(m){if(!m.st.init){m.st.init=1;this.flow(m)}},
  draw(m,c){const s=m.st,N=s.N,sz=480/N,ox=120,oy=40;c.fillStyle='#d9cdb8';c.fillRect(0,0,720,560);
   c.fillStyle='#4fc3e8';c.fillRect(0,oy+s.sy*sz+sz/2-12,ox,24);c.fillStyle=m.score>.69?'#4fc3e8':'#9aa3b5';c.fillRect(ox+480,oy+s.ey*sz+sz/2-12,120,24);
   for(let i=0;i<N*N;i++){const t=s.g[i],x=ox+(i%N)*sz,y=oy+Math.floor(i/N)*sz;c.fillStyle='#efe6d6';c.fillRect(x+2,y+2,sz-4,sz-4);c.strokeStyle='#2b1630';c.lineWidth=2;c.strokeRect(x+2,y+2,sz-4,sz-4);
    c.save();c.translate(x+sz/2,y+sz/2);c.rotate(t.r*Math.PI/2);c.strokeStyle='#2b1630';c.lineWidth=sz*.32;c.lineCap='butt';const dr=()=>{c.beginPath();if(t.t===0){c.moveTo(0,-sz/2);c.lineTo(0,sz/2)}else{c.moveTo(0,-sz/2);c.quadraticCurveTo(0,0,sz/2,0)}c.stroke()};dr();c.strokeStyle=t.on?'#4fc3e8':'#9aa3b5';c.lineWidth=sz*.22;dr();c.restore()}}},
 caulk:MGX.caulk,nails:MGX.nails,weeds:MGX.weeds,furn:MGX.furn,
 floor:{init(m){const N=[3,4,5][m.diff];const goal=Array.from({length:N*N},(_,i)=>((i%N)+Math.floor(i/N))%2?1:0);m.st={N,goal,g:goal.map(gr=>({r:ri(4),gr}))};this.chk(m)},
  chk(m){const s=m.st;const ok=s.g.filter(t=>t.r%2===t.gr).length;m.score=ok===s.g.length?Math.min(1,.7+.3*(1-m.t/m.lim)):ok/s.g.length*.6;if(ok===s.g.length&&!s.done){s.done=1;sfx('done');setTimeout(()=>{if(MG===m)m.doneFlag=1},600)}},
  down(m,x,y){const s=m.st,sz=420/s.N,ox=250,oy=90;const gx=Math.floor((x-ox)/sz),gy=Math.floor((y-oy)/sz);if(gx<0||gy<0||gx>=s.N||gy>=s.N)return;s.g[gy*s.N+gx].r=(s.g[gy*s.N+gx].r+1)%4;sfx('tick');this.chk(m)},
  tick(){},
  draw(m,c){const s=m.st,N=s.N,sz=420/N,ox=250,oy=90;c.fillStyle='#f3e6d0';c.fillRect(0,0,720,560);
   const plank=(x,y,w,r,ok)=>{c.save();c.translate(x+w/2,y+w/2);c.rotate(r*Math.PI/2);for(let k=0;k<3;k++){c.fillStyle=['#c98d5a','#b87a48','#d9a066'][k];c.fillRect(-w/2,-w/2+k*w/3,w,w/3);c.strokeStyle='#2b1630';c.lineWidth=2;c.strokeRect(-w/2,-w/2+k*w/3,w,w/3)}c.restore();if(ok!=null){c.strokeStyle=ok?'#5be0a0':'#2b1630';c.lineWidth=ok?5:3;c.strokeRect(x,y,w,w)}};
   s.g.forEach((t,i)=>plank(ox+(i%N)*sz,oy+Math.floor(i/N)*sz,sz,t.r,t.r%2===t.gr));
   c.fillStyle='#2b1630';c.font='bold 26px Nunito,sans-serif';c.textAlign='center';c.fillText('Plan',120,80);const ps=160/N;s.goal.forEach((gr,i)=>plank(40+(i%N)*ps,100+Math.floor(i/N)*ps,ps,gr,null))}}};

/* ================= room vibes + mood generator ================= */
const VIBES=[
 {n:'Cozy Cottage',w1:'#6f9c8a',w2:'#64907e',mo:'#f4d9c8',mc:'#ffc53d',pat:'flowers',rug:['#c2456a','#f3d2a8','#55285c','#ffc53d'],cur:'#e86b8f',li:'#ffb35c',bg:'#2a1830',fl:'#ffffff',noun:'Cottage',kw:'cozy comfy comfortable home warm chill content peaceful tea soft homey snug fine okay ok normal'},
 {n:'Pastel Dream',w1:'#f6c9dd',w2:'#f0bcd3',mo:'#ffffff',mc:'#b8a4f0',pat:'hearts',rug:['#b8a4f0','#fff','#a6e3c8','#f7a6c0'],cur:'#b8a4f0',li:'#ffd6f0',bg:'#3a2440',fl:'#fff0f0',noun:'Dreamscape',kw:'cute sweet dreamy girly kawaii gentle pretty pastel adorable soft princess'},
 {n:'Dark Academia',w1:'#3b2a22',w2:'#33241d',mo:'#c9a14a',mc:'#7a2a2a',pat:'plaid',rug:['#7a2a2a','#c9a14a','#2b1a12','#5a3a22'],cur:'#6b2a2a',li:'#ffb35c',bg:'#120c0a',fl:'#c8a080',noun:'Study',kw:'focused studious serious moody mysterious smart productive intellectual dark deep determined motivated grind study work'},
 {n:'Ocean Calm',w1:'#8fcbea',w2:'#7fbedf',mo:'#ffffff',mc:'#1fa3a1',pat:'waves',rug:['#1fa3a1','#f2dcae','#3d7fc0','#fff'],cur:'#1fa3a1',li:'#cfefff',bg:'#10283a',fl:'#f0e6d6',noun:'Lagoon',kw:'calm serene breezy beach ocean sea free relaxed summer chill vacation peaceful salty'},
 {n:'Sunny Citrus',w1:'#ffe08a',w2:'#ffd36a',mo:'#ff8a3a',mc:'#6cc04a',pat:'dots',rug:['#ff8a3a','#fff59a','#6cc04a','#ffc53d'],cur:'#6cc04a',li:'#fff1a8',bg:'#3a2810',fl:'#fff4e0',noun:'Sunroom',kw:'happy joyful sunny bright optimistic great good amazing cheerful awesome blessed glad positive wonderful fantastic'},
 {n:'Forest Retreat',w1:'#3f6b45',w2:'#355e3b',mo:'#9fd67a',mc:'#e8c88a',pat:'leaves',rug:['#5a3a22','#9fd67a','#2f4a2a','#e8c88a'],cur:'#8a5a34',li:'#ffcf8a',bg:'#0f1f12',fl:'#d8c0a0',noun:'Cabin',kw:'grounded earthy nature outdoorsy fresh balanced healing green quiet still rested recharged hiking'},
 {n:'Neon Night',w1:'#1c1f4a',w2:'#23275a',mo:'#ff4fd8',mc:'#3dd9ff',pat:'stars',rug:['#ff4fd8','#3dd9ff','#1c1f4a','#ffe14a'],cur:'#7a2cff',li:'#ff4fd8',bg:'#07081c',fl:'#8080c0',noun:'Arcade',kw:'hyped party wild crazy lit bold confident savage beast pumped loud fire unstoppable powerful boss lets go hype turnt'},
 {n:'Lavender Haze',w1:'#c6b2f2',w2:'#b9a3ec',mo:'#ffffff',mc:'#7a5af0',pat:'stars',rug:['#7a5af0','#fff','#e0d0ff','#b8a4f0'],cur:'#7a5af0',li:'#e0d0ff',bg:'#1e1438',fl:'#efe6ff',noun:'Haze',kw:'anxious stressed overwhelmed sleepy meh soothing worried nervous tired exhausted foggy drained hazy calm down'},
 {n:'Autumn Spice',w1:'#c46a2e',w2:'#b55f27',mo:'#ffd38a',mc:'#8a3a1e',pat:'leaves',rug:['#8a3a1e','#ffc53d','#5a2a12','#e09a40'],cur:'#8a3a1e',li:'#ffa64a',bg:'#2a1208',fl:'#e0b080',noun:'Hearth',kw:'nostalgic fall autumn thankful grateful reflective pumpkin spice cozy sweater thanksgiving harvest'},
 {n:'Cherry Blossom',w1:'#fde3ea',w2:'#f9d3de',mo:'#ff8fb0',mc:'#6cc04a',pat:'flowers',rug:['#ff6f91','#fff','#ffc0d0','#e05a8a'],cur:'#ff6f91',li:'#ffd0dc',bg:'#3a1828',fl:'#fff0f2',noun:'Garden',kw:'romantic love loved crush flirty hopeful blossom spring pretty butterflies valentine smitten adored'},
 {n:'Galaxy Dream',w1:'#2a1850',w2:'#331d60',mo:'#ffe08a',mc:'#b77cff',pat:'stars',rug:['#b77cff','#3d5fb8','#ffe08a','#2a1850'],cur:'#b77cff',li:'#9fb8ff',bg:'#08051a',fl:'#a090d0',noun:'Observatory',kw:'curious magical wonder lonely spacey weird inspired creative night dreaming thoughtful cosmic alone wondering'},
 {n:'Rainy Day',w1:'#8a9bb0',w2:'#8193a8',mo:'#cfe3f2',mc:'#3d5f88',pat:'drops',rug:['#3d5f88','#cfe3f2','#5a6a80','#ffd9a0'],cur:'#3d5f88',li:'#ffd9a0',bg:'#141c28',fl:'#c8c8d0',noun:'Window Seat',kw:'sad down blue gloomy rainy lazy low melancholy mellow cry crying upset heartbroken bad hurt grey gray'},
 {n:'Candy Pop',w1:'#ff8fb8',w2:'#ff7fae',mo:'#ffffff',mc:'#3d9bff',pat:'dots',rug:['#3d9bff','#ffc53d','#6cc04a','#fff'],cur:'#3d9bff',li:'#ffffff',bg:'#3a1030',fl:'#fff0f8',noun:'Candy Shop',kw:'silly goofy playful fun bubbly random chaotic hyper giddy excited sugar extra weird lol'}];
const VADJ=['Soft','Golden','Little','Secret','Dreamy','Midnight','Velvet','Sleepy','Glowing','Wild','Gentle','Starlit','Honey','Hidden','Misty','Sweet'];
const PATS=['flowers','hearts','stars','dots','leaves','waves','drops','plaid'];
function genVibe(text){const mix=readMood(text);if(mix){const seed=Math.floor(Math.random()*1e6);const pal=moodPalette(mix,seed);return{custom:1,pal,mix,feel:String(text).trim().slice(0,80),seed,name:pal.name,k:0,k2:0,pat:pal.pat}}
 return genVibeFallback(text)}
function genVibeFallback(text){const raw=String(text||'').toLowerCase().trim();const words=raw.split(/[^a-z']+/).filter(Boolean);const h=hash(raw+'|'+Date.now()%100000);
 const sc=VIBES.map((v,i)=>{const kws=v.kw.split(' ');let s=0;for(const w of words){if(w.length<3)continue;if(kws.includes(w))s+=3;else if(kws.some(k=>k.length>3&&(k.startsWith(w.slice(0,5))||w.startsWith(k.slice(0,5)))))s+=1}return s+hash(raw+i)*.9});
 const ord=sc.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0]);let k=ord[0][1],k2=ord[1][1];if(!words.length){k=Math.floor(h*VIBES.length);k2=(k+1+Math.floor(hash(h+'b')*5))%VIBES.length}
 const pat=hash(raw+'p'+h)<.6?VIBES[k].pat:PATS[Math.floor(hash(raw+'q'+h)*PATS.length)];
 return{k,k2,pat,name:VADJ[Math.floor(hash(raw+'a'+h)*VADJ.length)]+' '+VIBES[k].noun,feel:String(text||'').trim().slice(0,80),seed:Math.floor(h*1e6)}}
const vibe=()=>{const v=S.vibe;if(v&&v.pal)return Object.assign({},VIBES[0],v.pal,{name:v.name,seed:v.seed,pat:v.pal.pat,k:'c'+v.seed});if(!v)return Object.assign({},VIBES[0],{name:'Cozy Cottage',pat:VIBES[0].pat,seed:1,k:0});const A=VIBES[v.k],B=VIBES[v.k2??v.k];return Object.assign({},A,{pat:v.pat||A.pat,name:v.name||A.n,mc:B.mo===A.mo?A.mc:B.mc,rug:[A.rug[0],A.rug[1],B.rug[0],A.rug[2],A.rug[3]],seed:v.seed||1})};
function drawPat(g,w,h,v,sc=1){g.fillStyle=v.w1;g.fillRect(0,0,w,h);const S2=32*sc;if(v.pat!=='plaid'){g.fillStyle=v.w2;for(let x=0;x<w;x+=S2)g.fillRect(x,0,S2*.32,h)}
 const R=(a)=>{let s=v.seed+a;return()=>{s=(s*9301+49297)%233280;return s/233280}},r=R(7);
 for(let y=S2*.5,row=0;y<h+S2;y+=S2*2,row++)for(let x=(row%2?S2:0)+S2*.66;x<w+S2;x+=S2*2){const c=r()<.7?v.mo:v.mc,z=S2*.18;g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle=c;
  if(v.pat==='flowers'){for(let a=0;a<5;a++){g.beginPath();g.arc(Math.cos(a*1.26)*z,Math.sin(a*1.26)*z,z*.8,0,7);g.fill()}g.fillStyle=v.mc;g.beginPath();g.arc(0,0,z*.6,0,7);g.fill()}
  else if(v.pat==='hearts'){g.beginPath();g.moveTo(0,z*1.1);g.bezierCurveTo(-z*2,-z*.2,-z*.8,-z*1.6,0,-z*.4);g.bezierCurveTo(z*.8,-z*1.6,z*2,-z*.2,0,z*1.1);g.fill()}
  else if(v.pat==='stars'){g.beginPath();for(let i=0;i<10;i++){const rr=i%2?z*.5:z*1.3,an=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}g.fill()}
  else if(v.pat==='dots'){g.beginPath();g.arc(0,0,z*1.1,0,7);g.fill()}
  else if(v.pat==='leaves'){g.rotate(r()*6);g.beginPath();g.ellipse(0,0,z*1.5,z*.65,0,0,7);g.fill();g.strokeStyle=v.w1;g.lineWidth=1.2*sc;g.beginPath();g.moveTo(-z*1.4,0);g.lineTo(z*1.4,0);g.stroke()}
  else if(v.pat==='waves'){g.lineWidth=2.4*sc;g.beginPath();g.moveTo(-z*2,0);g.quadraticCurveTo(-z,-z,0,0);g.quadraticCurveTo(z,z,z*2,0);g.stroke()}
  else if(v.pat==='drops'){g.beginPath();g.moveTo(0,-z*1.4);g.quadraticCurveTo(z*1.1,z*.2,0,z);g.quadraticCurveTo(-z*1.1,z*.2,0,-z*1.4);g.fill()}
  g.restore()}
 if(v.pat==='plaid'){g.globalAlpha=.28;g.fillStyle=v.mo;for(let x=0;x<w;x+=S2*1.5)g.fillRect(x,0,S2*.22,h);for(let y=0;y<h;y+=S2*1.5)g.fillRect(0,y,w,S2*.22);g.fillStyle=v.mc;for(let x=S2*.7;x<w;x+=S2*1.5)g.fillRect(x,0,S2*.08,h);g.globalAlpha=1}}
const WPC={};
function wallURL(v,w=320,h=150){const key=[v.k,v.pat,v.seed,v.mc,w].join();if(WPC[key])return WPC[key];const c=document.createElement('canvas');c.width=w*2;c.height=h*2;drawPat(c.getContext('2d'),w*2,h*2,v,1.1);return WPC[key]=c.toDataURL()}
const SRC='<a href="https://doi.org/10.1177/0956797620948810" target="_blank" rel="noopener">Jonauskaite et al. 2020, 30-country color-emotion study</a> · <a href="https://doi.org/10.1037/0096-3445.123.4.394" target="_blank" rel="noopener">Valdez &amp; Mehrabian 1994, color and emotion</a> · <a href="https://doi.org/10.1037/h0077714" target="_blank" rel="noopener">Russell 1980, circumplex of affect</a>';
const ENAME=e=>e.charAt(0).toUpperCase()+e.slice(1);
function vibeCard(where){const v=vibe(),sv=S.vibe,fe=sv&&sv.feel;const P=sv&&sv.pal;
 const reading=P?`<div class="cread"><div class="cr-emo">${sv.mix.map(([e,w])=>`<div><span>${ENAME(e)}</span><i style="width:${Math.round(w*100)}%;background:${hsl(...CTERM[Object.entries(EMO[e][2]).sort((a,b)=>b[1]-a[1])[0][0]])}"></i><b>${Math.round(w*100)}%</b></div>`).join('')}</div>
 <div class="cr-sw">${P.sw.map(([c,n,role])=>`<div><i style="background:${c}"></i><b>${esc(n)}</b><small>${role}</small></div>`).join('')}</div>
 <details class="cr-why"><summary>Why these colors?</summary><p><b>Mood:</b> ${P.V>.2?'pleasant':P.V<-.2?'heavy':'mixed'} feeling with ${P.A>.3?'high':P.A<-.3?'low':'medium'} energy. Brighter colors read as more pleasant and richer colors as more energizing, so your walls are ${P.V>.2?'light':P.V<-.2?'deeper and softer':'mid-tone'} and ${P.A>.3?'vivid':P.A<-.3?'muted':'balanced'}.</p><p><b>Colors:</b> people in 30 countries link ${sv.mix.slice(0,2).map(([e])=>ENAME(e).toLowerCase()+' with '+Object.entries(EMO[e][2]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(' and ')).join(', and ')}. Your base color blends those.</p><p><b>Harmony:</b> ${SCHEME_TXT[P.scheme]}, laid out with the designer's 60-30-10 rule.</p><p class="src">${SRC}</p></details></div>`:'';
 return `<div class="card vibe" style="--v1:${v.w1};--v2:${v.mo};--v3:${v.cur}"><div class="vibe-top"><div class="vibe-sw" style="background-image:url(${wallURL(v,120,60)})"></div><div><small>Room vibe</small><h3 style="margin:0">${esc(v.name)}</h3>${fe?`<small>because you felt “${esc(fe)}”</small>`:'<small>Describe your mood in your own words and a color theory engine designs your room</small>'}</div></div>
 ${reading}
 <form class="vibe-f" data-vibe-form="${where}"><input maxlength="80" placeholder="How are you feeling? e.g. tired but kinda hopeful" aria-label="How are you feeling today?" data-vibe-in><button class="plum" type="submit">Transform</button></form>
 ${fe?'<div class="mctl" style="justify-content:flex-start;margin:8px 0 0"><button type="button" class="ghost" data-vibe-again="1">Remix this mood</button></div>':''}
 <details class="vibe-more"><summary>Or pick a ready-made theme</summary><div class="chips vibe-chips">${VIBES.map((x,i)=>`<button type="button" class="ghost" data-vibe-pick="${i}"><i style="background:${x.w1};border-color:${x.cur}"></i>${x.n}</button>`).join('')}<button type="button" class="gold" data-vibe-pick="r">Surprise me</button></div></details></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-vibe-again]')&&S.vibe&&S.vibe.feel)applyVibe(genVibe(S.vibe.feel))});
function applyVibe(nv){S.vibe=nv;sfx('magic');confetti(40);toast(`Your room is now <b>${esc(vibe().name)}</b>`);
 if(tab==='life'){renderLife();const r=$('#room');if(r){r.classList.remove('morph');void r.offsetWidth;r.classList.add('morph');const[x,y]=center(r);sparks(x,y,30,[vibe().mo,vibe().cur,'#fff'])}}
 if(tab==='books'){renderBooks();NK.restyle&&NK.restyle(true)}}
document.addEventListener('submit',e=>{const f=e.target.closest('[data-vibe-form]');if(!f)return;e.preventDefault();const t=f.querySelector('[data-vibe-in]').value.trim();if(!t){toast('Type a feeling first, like “cozy”, “hyped” or “a little sad”.');return}const nv=genVibe(t);if(!nv.custom)toast("I couldn't read a mood from that, so here's a surprise. Try words like tired, hopeful, hyped or cozy.");applyVibe(nv)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-vibe-pick]');if(!b)return;const p=b.dataset.vibePick;if(p==='r'){applyVibe(genVibe(''))}else{const k=+p;applyVibe({k,k2:k,pat:VIBES[k].pat,name:VIBES[k].n,feel:'',seed:Math.floor(Math.random()*1e6)})}});

/* ================= music player ================= */
const MU={list:[],i:-1,a:new Audio(),urls:{},ready:false,mem:false};
MU.a.preload='auto';
MU.a.addEventListener('ended',()=>muNext(true));
MU.a.addEventListener('error',()=>{if(MU.i>=0){toast("Couldn't play that track. Skipping it.");setTimeout(()=>muNext(true),400)}});
MU.a.addEventListener('play',muUI);MU.a.addEventListener('pause',muUI);
function idb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('fable-music',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function idbDo(mode,fn){const db=await idb();return new Promise((res,rej)=>{const tx=db.transaction('t',mode);const q=fn(tx.objectStore('t'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)})}
async function muLoad(){if(MU.ready)return;MU.ready=true;let b=[];try{if(window.fableDesktop&&window.fableDesktop.musicList)b=await window.fableDesktop.musicList()}catch(e){}
 const built=(b||[]).map(x=>({id:'b:'+x.src,name:String(x.name).slice(0,80),src:x.src,own:0}));
 let mine=[];try{mine=(await idbDo('readonly',s=>s.getAll()))||[];mine.sort((a,b)=>a.ord-b.ord)}catch(e){MU.mem=true}
 MU.list=built.concat(mine.map(t=>Object.assign({own:1},t)));muUI()}
const AUD=/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;
async function muAdd(files){let n=0,bad=0;for(const f of files){if(!((/^audio\//.test(f.type)||AUD.test(f.name))&&f.size>0&&f.size<=80e6)){bad++;continue}
  const t={id:'u:'+Date.now().toString(36)+ri(1e6),name:f.name.replace(/\.[^.]+$/,'').slice(0,80),blob:f,ord:Date.now()+n};try{await idbDo('readwrite',s=>s.put(t))}catch(e){MU.mem=true}MU.list.push(Object.assign({own:1},t));n++}
 if(n){toast(`Added ${n} song${n>1?'s':''} to your playlist`);sfx('gem')}if(bad)toast(`${bad} file${bad>1?'s were':' was'} skipped. Only audio files (MP3, M4A, WAV, OGG, FLAC) up to 80 MB work.`);
 if(n&&MU.a.paused&&MU.i<0)muPlay(MU.list.length-n);muUI()}
async function muDel(id){const i=MU.list.findIndex(t=>t.id===id);if(i<0)return;const t=MU.list[i];if(!t.own)return;try{await idbDo('readwrite',s=>s.delete(id))}catch(e){}if(MU.urls[id]){URL.revokeObjectURL(MU.urls[id]);delete MU.urls[id]}
 if(i===MU.i){MU.a.pause();MU.a.removeAttribute('src');MU.i=-1}else if(i<MU.i)MU.i--;MU.list.splice(i,1);muUI()}
function muPlay(i){const t=MU.list[i];if(!t)return;MU.i=i;const src=t.src||(MU.urls[t.id]||(MU.urls[t.id]=URL.createObjectURL(t.blob)));MU.a.src=src;MU.a.volume=S.set.vol;MU.a.play().catch(()=>{});muUI()}
function muToggle(){if(!MU.list.length){openSettings();return}if(MU.i<0){muPlay(S.set.shuf?ri(MU.list.length):0);return}if(MU.a.paused)MU.a.play().catch(()=>{});else MU.a.pause()}
function muNext(auto,dir=1){const n=MU.list.length;if(!n)return;let i;if(S.set.shuf&&n>1){do{i=ri(n)}while(i===MU.i)}else{i=MU.i+dir;if(i>=n){if(auto&&!S.set.rep){MU.i=-1;muUI();return}i=0}if(i<0)i=n-1}muPlay(i)}
function muUI(){const on=!MU.a.paused&&MU.i>=0;const hb=$('#setb');if(hb)hb.classList.toggle('playing',on);const t=MU.list[MU.i];
 const el=document.getElementById('mus');if(!el)return;
 el.querySelector('.np').innerHTML=t?`<b>${esc(t.name)}</b><small>${on?'Now playing':'Paused'}${t.own?' · your song':' · preloaded'}</small>`:'<b>Nothing playing</b><small>Add songs below, then press play</small>';
 el.querySelector('[data-mu=play]').innerHTML=on?'<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="#fff" stroke="#2b1630" stroke-width="1.6"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="#fff" stroke="#2b1630" stroke-width="1.6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" stroke="#2b1630" stroke-width="1.8" stroke-linejoin="round"/></svg>';
 el.querySelector('[data-mu=shuf]').classList.toggle('on',!!S.set.shuf);el.querySelector('[data-mu=rep]').classList.toggle('on',!!S.set.rep);
 el.querySelector('.tl').innerHTML=MU.list.length?MU.list.map((t,i)=>`<div class="trk${i===MU.i?' cur':''}"><button class="ghost" data-mu="pick" data-i="${i}">${i===MU.i&&on?'<span class="eqm"><i></i><i></i><i></i></span>':(i+1)}</button><span>${esc(t.name)}<small>${t.own?'Your song':'Preloaded'}</small></span>${t.own?`<button class="ghost" data-mu="del" data-id="${esc(t.id)}" aria-label="Remove ${esc(t.name)}">Remove</button>`:''}</div>`).join(''):'<p class="mut" style="margin:6px 0">No songs yet.</p>';
 const m=el.querySelector('.memnote');if(m)m.hidden=!MU.mem}
function openSettings(){muLoad();
 modal(`<h2>Settings</h2><div id="mus" class="mus"><div class="rib" style="font-size:20px;padding:7px 24px 9px">Music</div>
 <div class="np"></div>
 <div class="mctl"><button class="ghost" data-mu="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M18 5L8 12l10 7zM6 5v14" fill="#2b1630" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/></svg></button><button class="gold big-p" data-mu="play" aria-label="Play or pause"></button><button class="ghost" data-mu="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M6 5l10 7-10 7zM18 5v14" fill="#2b1630" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/></svg></button><button class="ghost tg" data-mu="shuf">Shuffle</button><button class="ghost tg" data-mu="rep">Repeat</button></div>
 <label class="rng">Music volume<input type="range" min="0" max="1" step="0.05" value="${S.set.vol}" data-mu-vol></label>
 <div class="tl"></div>
 <label class="dropz" id="drop"><input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" multiple hidden data-mu-file><svg viewBox="0 0 48 48"><path d="M18 34V10l20-5v24" fill="none" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/><ellipse cx="13" cy="35" rx="6" ry="5" fill="#ff8fb0" stroke="#2b1630" stroke-width="2.5"/><ellipse cx="33" cy="30" rx="6" ry="5" fill="#ff8fb0" stroke="#2b1630" stroke-width="2.5"/></svg><b>Drop songs here, or tap to choose files</b><small>MP3, M4A, WAV, OGG or FLAC. Your songs stay on this device. Nothing is uploaded anywhere.</small></label>
 <p class="memnote mut" hidden>This browser won't let the game store songs, so they'll be cleared when you close it. The desktop app keeps them.</p></div>
 <div class="rib" style="font-size:20px;padding:7px 24px 9px;margin-top:14px">Sound effects</div>
 <div class="mctl" style="justify-content:flex-start"><button class="ghost tg${S.set.sfx?' on':''}" data-set="sfx">${S.set.sfx?'On':'Off'}</button><label class="rng" style="flex:1">Effects volume<input type="range" min="0" max="1" step="0.05" value="${S.set.svol}" data-sfx-vol></label></div>
 <div class="rib" style="font-size:20px;padding:7px 24px 9px;margin-top:14px">Opening scene</div>
 <div class="mctl" style="justify-content:flex-start"><button class="ghost tg${S.set.intro!==0?' on':''}" data-set="intro">${S.set.intro!==0?'On':'Off'}</button><span class="mut">Plays when the game opens. Tap to skip it.</span></div>
 <div class="rib" style="font-size:20px;padding:7px 24px 9px;margin-top:14px">Opening music</div>
 <div class="mctl" style="justify-content:flex-start"><button class="ghost tg${S.set.imus!==0?' on':''}" data-set="imus">${S.set.imus!==0?'On':'Off'}</button><span class="mut">The song in the opening and on the main menu. Follows the sound volume.</span></div>
 <div class="rib" style="font-size:20px;padding:7px 24px 9px;margin-top:14px">Your save</div>
 <p class="mut" style="text-align:left;margin-top:0">The game saves by itself every few seconds and whenever you close it, and keeps backup copies too. A save code moves your progress between the web version and the PC app.</p>
 <div class="mctl" style="justify-content:flex-start"><button class="gold" data-set="savenow">Save now</button><button class="teal" data-set="exp">Copy save code</button><button class="ghost" data-set="imp">Load a save code</button></div>${window.fableDesktop?`<div class="rib" style="font-size:20px;padding:7px 24px 9px;margin-top:14px">Updates</div><p class="mut" style="text-align:left;margin-top:0" id="updtxt">The game checks for new versions each time it opens.</p><div class="mctl" style="justify-content:flex-start"><button class="teal" data-set="upd">Check for updates</button><button class="ghost" data-set="fmus">Open music folder</button><button class="ghost" data-set="fvid">Open videos folder</button></div>`:''}`,[{t:'Done',c:'gold'}]);
 setTimeout(muUI,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mu],[data-set]');if(!b)return;const m=b.dataset.mu,st=b.dataset.set;
 if(m==='play')muToggle();else if(m==='next')muNext(false,1);else if(m==='prev')muNext(false,-1);else if(m==='shuf'){S.set.shuf=S.set.shuf?0:1;muUI()}else if(m==='rep'){S.set.rep=S.set.rep?0:1;muUI()}
 else if(m==='pick'){const i=+b.dataset.i;if(i===MU.i)muToggle();else muPlay(i)}else if(m==='del')muDel(b.dataset.id);
 else if(st==='sfx'){S.set.sfx=S.set.sfx?0:1;b.classList.toggle('on',!!S.set.sfx);b.textContent=S.set.sfx?'On':'Off';sfx('done')}
 else if(st==='imus'){S.set.imus=S.set.imus===0?1:0;b.classList.toggle('on',!!S.set.imus);b.textContent=S.set.imus?'On':'Off';save();IM.sync()}
 else if(st==='intro'){S.set.intro=S.set.intro===0?1:0;b.classList.toggle('on',!!S.set.intro);b.textContent=S.set.intro?'On':'Off';save();sfx('done')}
 else if(st==='upd'){const t=$('#updtxt');t.textContent='Checking…';window.fableDesktop.checkUpdate().then(r=>{if(r.status==='ready'){t.textContent='Version '+r.version+' downloaded.';modal('<h2>Update ready!</h2><p>'+esc(r.notes||'A new version is ready.')+'</p><p>Your progress is kept.</p>',[{t:'Restart now',c:'gold',fn:()=>{save();window.fableDesktop.restart()}},{t:'Later',c:'ghost'}])}else if(r.status==='latest')t.textContent='You have the latest version ('+r.version+').';else if(r.status==='off')t.textContent='Updates are not set up for this copy yet.';else t.textContent="Couldn't check right now. Make sure you're online and try again."})}
 else if(st==='fmus'||st==='fvid'){window.fableDesktop.openFolder(st==='fvid'?'videos':'music');toast('Put files in that folder, then restart the game to see them.')}
 else if(st==='savenow'){save(true);toast('<b>Saved!</b> Your progress is safe.');sfx('done')}
 else if(st==='exp'){const code='FABLE1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));const done=()=>toast('<b>Save code copied.</b> Paste it into the other version under Settings, Load a save code.');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(done,()=>showCode(code));else showCode(code)}
 else if(st==='imp'){closeM();modal('<h2>Load a save code</h2><p>Paste the code from the other version. This replaces the progress here.</p><textarea id="impc" rows="5" style="width:100%;font:600 13px monospace;border:3px solid #2b1630;border-radius:12px;padding:8px"></textarea>',[{t:'Load it',c:'gold',fn:()=>{const v=($('#impc')||{}).value||'';try{const j=JSON.parse(decodeURIComponent(escape(atob(v.trim().replace(/^FABLE1:/,'')))));if(!j||typeof j!=='object'||!('cash' in j))throw 0;S=fix(j);SEATS=[];board=null;G=null;NK.rebuild&&NK.rebuild();NK.restyle&&NK.restyle();save();renderAll();toast('<b>Save loaded!</b>');confetti()}catch(_){toast("That code didn't work. Copy the whole thing and try again.")}}},{t:'Cancel',c:'ghost'}])}});
function showCode(code){closeM();modal(`<h2>Your save code</h2><p>Select all of it and copy it.</p><textarea rows="6" readonly style="width:100%;font:600 12px monospace;border:3px solid #2b1630;border-radius:12px;padding:8px">${esc(code)}</textarea>`,[{t:'Done',c:'gold'}])}
document.addEventListener('input',e=>{if(e.target.matches('[data-mu-vol]')){S.set.vol=+e.target.value;MU.a.volume=S.set.vol}if(e.target.matches('[data-sfx-vol]')){S.set.svol=+e.target.value;sfx('coin')}});
document.addEventListener('change',e=>{if(e.target.matches('[data-mu-file]')){muAdd([...e.target.files]);e.target.value=''}});
['dragenter','dragover'].forEach(k=>document.addEventListener(k,e=>{const d=e.target.closest&&e.target.closest('#drop');if(d){e.preventDefault();d.classList.add('over')}}));
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('#drop');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#drop');if(!d){if(e.dataTransfer&&e.dataTransfer.files.length)e.preventDefault();return}e.preventDefault();d.classList.remove('over');muAdd([...e.dataTransfer.files])});
document.addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files'))e.preventDefault()});

/* ================= richer match-3 sound design ================= */
const PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28,31];
function bell(f,d,v,at=0){tone(f,d,{v,at,att:.004});tone(f*2,d*.6,{v:v*.25,at,type:'triangle'});tone(f*3.01,d*.3,{v:v*.08,at})}
Object.assign(SND,{
 sel:k=>{tone(880*2**((k||0)/12),.07,{type:'triangle',v:.08,slide:1.2});noise(.03,{v:.04,f:6000})},
 swish:()=>{noise(.16,{v:.13,f:900,sweep:4200,q:1.2});tone(330,.12,{v:.05,slide:1.6})},
 nope:()=>{noise(.12,{v:.1,f:1200,sweep:500,q:1.4});tone(240,.1,{type:'triangle',v:.08,at:.13,slide:.8});tone(200,.12,{type:'triangle',v:.07,at:.2,slide:.8})},
 match:([n,chain,fav])=>{const base=392,st=Math.min(chain-1,6);const k=Math.min(n,6);for(let i=0;i<k;i++)bell(base*2**(PENTA[st+i]/12)*J(),.5,.09/(1+i*.15),i*.045);noise(.09,{v:.07,f:5200,q:.7});if(fav)for(let i=0;i<4;i++)tone(2093*2**(PENTA[i+2]/12),.18,{v:.035,at:.12+i*.04})},
 land:n=>{for(let i=0;i<Math.min(n,5);i++){tone(170*J(),.07,{v:.12,at:i*.035,slide:.7});noise(.03,{v:.05,f:900,at:i*.035})}},
 roller:()=>{noise(.45,{v:.16,f:300,sweep:6000,q:.9});for(let i=0;i<8;i++)tone(523*2**(PENTA[i]/12),.1,{type:'triangle',v:.05,at:i*.03})},
 shuffle:()=>{for(let i=0;i<6;i++)noise(.05,{v:.07,f:2000+i*300,at:i*.05})},
 tipjar:k=>{tone((1046+((k||0)%5)*90)*J(),.08,{type:'square',v:.04});tone(2093*J(),.07,{v:.04,at:.03});noise(.03,{v:.06,f:7000})},
 crit:()=>{noise(.06,{v:.2,f:3000,q:3});[1319,1760,2637,3520].forEach((f,i)=>tone(f,.2,{type:'triangle',v:.07,at:i*.04}))},
 frenzy:()=>{for(let i=0;i<10;i++)tone(400*2**(i/6),.08,{type:'square',v:.05,at:i*.04})}});
/* soft echo so effects sit in a room instead of sounding flat */
const _ac=ac;ac=function(){const c=_ac();if(c&&!SFX.fx){try{const d=c.createDelay(.5),fb=c.createGain(),wet=c.createGain(),lp=c.createBiquadFilter();d.delayTime.value=.13;fb.gain.value=.28;wet.gain.value=.22;lp.type='lowpass';lp.frequency.value=3200;SFX.g.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(c.destination);SFX.fx=1}catch(e){SFX.fx=1}}return c};

/* ================= Hustle: tap-for-cash ================= */
const HUP=[
 {k:'tap',n:'Quick hands',d:l=>`Each tap earns ${fmt(tapBase()*(1+l+1))} (now ${fmt(tapVal())})`,c:l=>Math.round(12*1.55**l*cashK()),max:200,ic:'tip'},
 {k:'crit',n:'Lucky taps',d:l=>`${Math.min(40,l*2+2)}% chance a tap pays 10x (now ${Math.min(40,l*2)}%)`,c:l=>Math.round(60*1.9**l*cashK()),max:19,ic:'bolt'},
 {k:'help',n:'Hire a hustler',d:l=>`${l} working · each one taps for you, even while you're away`,c:l=>Math.round(90*1.75**l*cashK()),max:30,ic:'serve'},
 {k:'spd',n:'Hustler training',d:l=>`Hustlers tap ${Math.round((1+.25*(l+1))*100)}% as fast (now ${Math.round((1+.25*l)*100)}%)`,c:l=>Math.round(250*2.1**l*cashK()),max:16,ic:'hammer'},
 {k:'fz',n:'Frenzy fuel',d:l=>`Frenzy lasts ${10+(l+1)*2}s and pays ${4+Math.floor((l+1)/3)}x (now ${10+l*2}s, ${4+Math.floor(l/3)}x)`,c:l=>Math.round(400*2.3**l*cashK()),max:15,ic:'glass'}];
const cashK=()=>Math.max(1,scale()/3);
/* hustles: each one pays more than the last and plays a little differently. Unlock once, switch any time. */
const GIGS=[
 {n:'Tip jar',m:1,cost:0,bg:'#ffe9c4',how:'Tap as fast as you can. A full frenzy meter multiplies every tap.'},
 {n:'Lemonade stand',m:4,cost:6000,bg:'#fff6a8',how:'Mix each customer\'s order: the right lemons, sugar and ice, served before they lose patience.'},
 {n:'Dog walking',m:15,cost:180000,bg:'#d8f2c8',how:'Steer the pup down the sidewalk. Dodge puddles, cones and squirrels, grab coins and treats.'},
 {n:'Car wash',m:60,cost:5e6,bg:'#cfe9ff',how:'Drag to scrub every mud spot off each car. Wash fast for a tip.'},
 {n:'Sneaker reselling',m:250,cost:1.5e8,bg:'#ffd6e6',how:'Watch three sneaker prices. Buy low, sell high, and ride the hype drops before they crash.'}];
const gig=()=>GIGS[S.hu.gig]||GIGS[0];
const gigCost=i=>Math.round(GIGS[i].cost*cashK());
const HG={n:0,last:0,str:0,foam:0};
const sneak=()=>1.35+.75*Math.sin(performance.now()/2600)+.3*Math.sin(performance.now()/970);
const tapBase=()=>Math.max(1,scale()*.12);
const tapVal=()=>tapBase()*(1+S.hu.tap)*incM()*gig().m*(HF.on?4+Math.floor(S.hu.fz/3):1);
const helpRate=()=>S.hu.help*1.2*(1+.25*S.hu.spd);
const helpIncome=()=>helpRate()*tapBase()*(1+S.hu.tap)*.45*gig().m;
const HF={on:0,t:0,m:0};
const JAR=`<svg viewBox="0 0 160 190" class="jarsvg"><ellipse cx="80" cy="182" rx="60" ry="7" fill="#000" opacity=".25"/><path d="M38 40h84v12q16 10 16 40v58q0 30-30 30H52q-30 0-30-30V92q0-30 16-40z" fill="#dff3ff" fill-opacity=".55" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/>
<g class="jarcoins"><circle cx="58" cy="160" r="14" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><circle cx="88" cy="163" r="14" fill="#ffd86e" stroke="#2b1630" stroke-width="3"/><circle cx="112" cy="156" r="13" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><circle cx="72" cy="140" r="13" fill="#ffd86e" stroke="#2b1630" stroke-width="3"/><circle cx="100" cy="136" r="13" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><path d="M42 128q8-6 14 2M92 124l20-6 6 14-18 6z" fill="#7cd35a" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="116" r="12" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/></g>
<rect x="30" y="26" width="100" height="20" rx="8" fill="#e8964a" stroke="#2b1630" stroke-width="5"/><path d="M40 33h40" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/><path d="M40 70q-6 40 0 80" stroke="#fff" stroke-width="7" opacity=".6" fill="none" stroke-linecap="round"/>
<rect x="44" y="78" width="72" height="34" rx="8" fill="#fff" stroke="#2b1630" stroke-width="4" transform="rotate(-4 80 95)"/><text x="80" y="102" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="22" fill="#e23d4b" transform="rotate(-4 80 95)">TIPS</text></svg>`;
const GIGART=[null,
 `<svg viewBox="0 0 160 190" class="jarsvg"><ellipse cx="80" cy="182" rx="62" ry="7" fill="#000" opacity=".25"/><rect x="22" y="96" width="116" height="78" rx="8" fill="#ffd23f" stroke="#2b1630" stroke-width="5"/><path d="M22 96h116" stroke="#2b1630" stroke-width="5"/><path d="M14 70l66-34 66 34z" fill="#ff6b6b" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><path d="M36 63l12-6M60 51l12-6M88 45l12 6M112 57l12 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="30" y="70" width="6" height="28" fill="#2b1630"/><rect x="124" y="70" width="6" height="28" fill="#2b1630"/><path d="M52 104h24l-3 40H55z" fill="#fff6a8" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/><path d="M84 104h26l-4 40H88z" fill="#fff6a8" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/><circle cx="64" cy="116" r="4" fill="#ffd23f"/><circle cx="97" cy="118" r="4" fill="#ffd23f"/><text x="80" y="166" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="18" fill="#2b1630">25¢</text></svg>`,
 `<svg viewBox="0 0 160 190" class="jarsvg"><ellipse cx="80" cy="182" rx="62" ry="7" fill="#000" opacity=".25"/><path d="M40 120q-10-34 26-40h34q30 2 30 34v40h-14v-24H62v24H48z" fill="#e0a86a" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><path d="M118 92q14-26 30-18-4 22-22 26" fill="#c9884a" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><circle cx="128" cy="96" r="4" fill="#2b1630"/><path d="M140 104q8 2 8 8" stroke="#2b1630" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 112q-16-8-20 6" stroke="#2b1630" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M112 100q-30 10-60-6" stroke="#ff4d8f" stroke-width="5" fill="none"/><path d="M52 94Q40 60 70 40" stroke="#ff4d8f" stroke-width="4" fill="none" stroke-dasharray="6 5"/></svg>`,
 `<svg viewBox="0 0 160 190" class="jarsvg"><ellipse cx="80" cy="182" rx="66" ry="7" fill="#000" opacity=".25"/><path d="M14 150v-24q4-16 22-18l14-24q6-8 18-8h30q12 0 20 10l16 22q18 2 20 18v24z" fill="#4fa3ff" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><path d="M58 88h40l12 20H50z" fill="#cfeeff" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/><circle cx="44" cy="152" r="16" fill="#2b1630"/><circle cx="44" cy="152" r="7" fill="#c9ccd2"/><circle cx="118" cy="152" r="16" fill="#2b1630"/><circle cx="118" cy="152" r="7" fill="#c9ccd2"/><g fill="#fff" stroke="#bfe3ff" stroke-width="2"><circle cx="30" cy="112" r="10"/><circle cx="46" cy="104" r="8"/><circle cx="128" cy="110" r="11"/><circle cx="112" cy="100" r="7"/><circle cx="80" cy="76" r="9"/></g></svg>`,
 `<svg viewBox="0 0 160 190" class="jarsvg"><ellipse cx="80" cy="182" rx="62" ry="7" fill="#000" opacity=".25"/><rect x="24" y="118" width="112" height="56" rx="6" fill="#ff8a3a" stroke="#2b1630" stroke-width="5"/><path d="M24 132h112" stroke="#2b1630" stroke-width="4"/><path d="M36 104q4-26 30-28 20 0 30 12l22 6q14 4 14 14v8H36z" fill="#fff" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><path d="M36 104h96" stroke="#2b1630" stroke-width="4"/><path d="M60 86l8 8M70 82l8 8M80 82l6 8" stroke="#ff4d8f" stroke-width="4" stroke-linecap="round"/><path d="M98 92q10 2 14 10" stroke="#3d9bff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`];
function renderHustle(){const el=$('#hustle');const vis=Math.min(8,S.hu.help);const gi=S.hu.gig||0,GG=gig();
 el.innerHTML=`<div class="stage${gi?' gsm':''}" id="stage"><div class="spot"></div>
  <div class="hlp">${Array.from({length:vis},(_,i)=>{const a=i/8*Math.PI*2-Math.PI/2,x=50+Math.cos(a)*40,y=50+Math.sin(a)*34;const lk={skin:(i*3+1)%5,hair:(i*5+2)%9,hs:i%8,shirt:(i*4+3)%9,ss:5,acc:[4,1,3,6,0,2,5,4][i]};return `<div class="hl" style="left:${x}%;top:${y}%;animation-delay:-${(i*.31).toFixed(2)}s">${person(lk,{pose:'carry',hold:'<circle cx="8" cy="9" r="6" fill="#ffc53d" stroke="#2b1630" stroke-width="1.5"/>'})}</div>`}).join('')}</div>
  ${gi?`<div class="jar gdeco" aria-hidden="true">${GIGART[gi]}</div>`:`<button class="jar" id="jar" aria-label="Tap to hustle: ${esc(GG.n)}" data-quiet="1">${JAR}</button>`}
  <div class="hstat"><b id="tapv">${fmt(tapVal())}</b><small>${gi?'pay level':'per tap'}</small></div>
  <div class="hstat r"><b id="hps">${fmt(helpIncome()*incM())}/s</b><small>from ${S.hu.help} hustler${S.hu.help===1?'':'s'}</small></div>
  <div class="fz"><div class="fzb"><i id="fzbar"></i></div><span id="fzt">Frenzy</span></div></div>
 ${gi?`<div class="band gband"><div class="rib">${esc(GG.n)}</div><div id="gplay"></div></div>`:''}
 <div class="band"><div class="rib">Your hustles</div><p class="mut" style="margin-top:-4px">Each new hustle pays more and plays differently. Unlock it once, then switch any time. Your upgrades and hustlers carry over.</p>
 <div class="gigs">${GIGS.map((g,i)=>{const own=(S.hu.gigs||[0]).includes(i),on=i===gi,c=gigCost(i);return `<div class="gig${on?' on':''}" style="--gb:${g.bg}"><div class="gart">${i?GIGART[i]:JAR}</div><div class="t"><b>${esc(g.n)}</b><small>${g.m}x pay · ${esc(g.how)}</small></div>${on?'<button disabled>Working</button>':own?`<button class="ghost" data-gig="${i}">Switch</button>`:`<button class="gold" data-gig="${i}" data-cost="${c}">Unlock ${fmt(c)}</button>`}</div>`}).join('')}</div></div>
 <div class="band"><div class="rib">Hustle upgrades</div><p class="mut" style="margin-top:-4px">${esc(GG.how)} ${gi?'Good plays fill the frenzy meter':'Taps fill the frenzy meter'}, and a full meter multiplies your pay. Hustlers keep tapping when you're on another screen and while you're away. ${gi?'':'Taps so far: '}<b id="taps"${gi?' hidden':''}>${(S.hu.taps||0).toLocaleString()}</b></p>
 <div class="ups">${HUP.map((u,i)=>{const l=S.hu[u.k],m=l>=u.max,c=u.c(l);return `<div class="up"><div class="ic">${IC[u.ic]}</div><div class="t"><b>${u.n} · Lv ${l}</b><small>${u.d(l)}</small>${pips(Math.min(l,12),Math.min(u.max,12))}</div><button data-hup="${i}" ${m?'disabled data-lock="1"':`data-cost="${c}"`}>${m?'Maxed':fmt(c)}</button></div>`}).join('')}</div></div>`;if(gi)gigMount(gi);else GM.el=null}
function hustleTap(x,y){const crit=Math.random()<Math.min(.4,S.hu.crit*.02);let v=tapVal()*(crit?10:1);const gi=S.hu.gig||0,now=performance.now();let bonus='';
 if(gi===1){HG.n=(HG.n+1)%8;if(HG.n===0){v*=4;bonus='BIG ORDER ';sfx('cash')}}
 else if(gi===2){const d=now-HG.last;HG.str=d>170&&d<520?Math.min(20,HG.str+1):Math.max(0,HG.str-3);v*=1+HG.str*.05;if(HG.str>=20&&HG.str%5===0)bonus='IN STRIDE '}
 else if(gi===3){HG.foam++;if(HG.foam>=14){HG.foam=0;v*=10;bonus='CAR DONE ';sfx('done');sparks(x,y-40,16,['#fff','#bfe3ff','#4fa3ff'])}}
 else if(gi===4){const m=sneak();v*=m;if(m>2)bonus='SOLD HIGH '}
 HG.last=now;earn(v);S.hu.taps=(S.hu.taps||0)+1;inc('taps');
 if(!HF.on){HF.m=Math.min(100,HF.m+2.2);if(HF.m>=100){HF.on=1;HF.t=10+S.hu.fz*2;sfx('frenzy');toast('<b>FRENZY!</b> Every tap pays extra');confetti(50);$('#stage')&&$('#stage').classList.add('frenzy')}}
 const j=$('#jar');if(j){j.classList.remove('squish');void j.offsetWidth;j.classList.add('squish')}
 floatXY(x+rnd(-20,20),y-30,(crit?'CRIT ':bonus||'+')+fmt(v),crit||bonus?'#ffe14a':HF.on?'#ff8fb0':'#fff');
 if(!RM){const n=crit?8:2;for(let i=0;i<n;i++)PS.push({x,y,vx:rnd(-220,220),vy:rnd(-420,-200),g:900,l:rnd(.5,.8),m:0,r:0,u:phys,d:coinD});fxRun()}
 if(crit){sfx('crit');sparks(x,y,14,['#ffe14a','#fff'])}else sfx('tipjar',S.hu.taps)}
function hustleTick(dt){if(tab==='hustle')gigTick(dt);const inc_=helpIncome()*incM()*(HF.on?2:1)*dt;if(inc_)earn(inc_);
 if(HF.on){HF.t-=dt;if(HF.t<=0){HF.on=0;HF.m=0;$('#stage')&&$('#stage').classList.remove('frenzy')}}else HF.m=Math.max(0,HF.m-dt*4);
 if(tab==='hustle'){const b=$('#fzbar');if(b){b.style.width=(HF.on?HF.t/(10+S.hu.fz*2)*100:HF.m)+'%';$('#fzt').textContent=HF.on?`FRENZY ${Math.ceil(HF.t)}s`:'Frenzy';$('#tapv').textContent=fmt(tapVal());{const gi=S.hu.gig||0,mb=$('#gmb'),mt=$('#gmt'),tk=$('#gtk');if(tk){const m=sneak();tk.textContent='x'+m.toFixed(2);tk.style.color=m>2?'#1b9a4a':m<1?'#e23d4b':''}if(mb){if(gi===2&&performance.now()-HG.last>900)HG.str=Math.max(0,HG.str-dt*6);const f=gi===1?HG.n/8:gi===2?HG.str/20:gi===3?HG.foam/14:0;mb.style.width=f*100+'%';mt.textContent=gi===1?`Cups ${HG.n}/8`:gi===2?`Streak x${(1+Math.floor(HG.str)*.05).toFixed(2)}`:`Foam ${HG.foam}/14`}}$('#hps').textContent=fmt(helpIncome()*incM()*(HF.on?2:1))+'/s';$('#taps').textContent=(S.hu.taps||0).toLocaleString()}
  if(S.hu.help&&Math.random()<dt*Math.min(6,helpRate())*.5){const hs=document.querySelectorAll('.hl');const h=hs[ri(hs.length)];if(h){h.classList.remove('tapn');void h.offsetWidth;h.classList.add('tapn')}}}}
document.addEventListener('pointerdown',e=>{const j=e.target.closest('#jar');if(!j)return;e.preventDefault();hustleTap(e.clientX,e.clientY)});
document.addEventListener('keydown',e=>{if(tab==='hustle'&&(e.key===' '||e.key==='Enter')&&document.activeElement&&document.activeElement.id==='jar'){e.preventDefault();const[x,y]=center($('#jar'));hustleTap(x,y)}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-gig]');if(!g||g.disabled)return;const i=+g.dataset.gig;S.hu.gigs=S.hu.gigs||[0];
 if(!S.hu.gigs.includes(i)){const c=gigCost(i);if(S.cash<c)return;S.cash-=c;S.hu.gigs.push(i);confetti(60);sfx('level');toast(`<b>${esc(GIGS[i].n)}</b> unlocked! It pays ${GIGS[i].m}x.`)}else sfx('click');
 S.hu.gig=i;HG.n=HG.str=HG.foam=0;save();renderHustle();scrollTo({top:0,behavior:RM?'auto':'smooth'})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-hup]');if(!b||b.disabled)return;const u=HUP[+b.dataset.hup],l=S.hu[u.k],c=u.c(l);if(S.cash<c||l>=u.max)return;S.cash-=c;S.hu[u.k]++;const[x,y]=center(b);sparks(x,y,14,['#ffc53d','#1bb5a5','#fff']);sfx('cash');renderHustle()});

/* ===== hustle mini-games: every hustle after the tip jar plays its own way ===== */
const GM={gi:-1,el:null};
const gigBase=()=>tapVal();
function gigPay(v,x,y,label,col){if(HF.on)v*=1;earn(v);S.hu.taps=(S.hu.taps||0)+1;inc('taps');
 if(!HF.on){HF.m=Math.min(100,HF.m+9);if(HF.m>=100){HF.on=1;HF.t=10+S.hu.fz*2;sfx('frenzy');toast('<b>FRENZY!</b> Everything pays extra');confetti(50);$('#stage')&&$('#stage').classList.add('frenzy')}}
 floatXY(x+rnd(-14,14),y-24,(label?label+' ':'+')+fmt(v),col||'#ffe14a')}
const ctr=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function gigMount(gi){const el=$('#gplay');GM.el=el;GM.gi=gi;if(!el)return;
 if(gi===1)lmMount(el);else if(gi===2)dgMount(el);else if(gi===3)cwMount(el);else if(gi===4)skMount(el)}
function gigTick(dt){if(!GM.el||!document.body.contains(GM.el))return;const gi=GM.gi;
 if(gi===1)lmTick(dt);else if(gi===2)dgTick(dt);else if(gi===3)cwTick(dt);else if(gi===4)skTick(dt)}

/* --- Lemonade stand: mix each customer's order --- */
const LM={o:null,c:[0,0,0],pat:1,str:0};
const LMI=[['Lemon','<svg viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="15" ry="11" fill="#ffe14a" stroke="#2b1630" stroke-width="3"/><path d="M33 17l5-3M7 25l-4 3" stroke="#2b1630" stroke-width="3" stroke-linecap="round"/><path d="M13 16q6-4 12 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></svg>'],
 ['Sugar','<svg viewBox="0 0 40 40"><rect x="9" y="11" width="22" height="22" rx="4" fill="#fff" stroke="#2b1630" stroke-width="3"/><path d="M9 18h22M20 11v22" stroke="#d9cfe0" stroke-width="2"/><circle cx="33" cy="9" r="2.5" fill="#fff" stroke="#2b1630" stroke-width="1.5"/></svg>'],
 ['Ice','<svg viewBox="0 0 40 40"><path d="M8 14l12-6 12 6v13l-12 6-12-6z" fill="#cfeeff" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/><path d="M8 14l12 6 12-6M20 20v13" stroke="#2b1630" stroke-width="2.5" fill="none"/><path d="M12 15l5 2" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>']];
function lmNew(){const hard=Math.min(4,2+Math.floor(LM.str/4));LM.o=[1+ri(hard),1+ri(hard),ri(hard+1)];LM.c=[0,0,0];LM.pat=1;LM.lk=rndLook?rndLook(pick(['f','m','n'])):{};lmDraw(true)}
function lmMount(el){el.innerHTML=`<div class="lm"><div class="lm-cust" id="lmc"></div><div class="lm-mid"><div class="lm-ord" id="lmo"></div><div class="lm-pat"><i id="lmp"></i></div></div>
 <div class="lm-pitch" id="lmpi"></div>
 <div class="lm-btns">${LMI.map((x,i)=>`<button data-lm="${i}" aria-label="Add ${x[0]}">${x[1]}<span>${x[0]}</span></button>`).join('')}<button data-lm="dump" class="ghost">Dump</button><button data-lm="serve" class="gold">Serve</button></div>
 <p class="mut lm-help">Match the order exactly for the big payout. Faster service tips more. Keys: 1 2 3, Enter to serve.</p></div>`;LM.o?lmDraw(true):lmNew()}
function lmDraw(cust){if(cust&&$('#lmc'))$('#lmc').innerHTML=person(LM.lk||{},{pose:'idle'});
 const o=$('#lmo');if(o)o.innerHTML=`<small>Order${LM.str>1?` · streak ${LM.str}`:''}</small>`+LM.o.map((n,i)=>`<span class="lm-need${LM.c[i]===n?' ok':LM.c[i]>n?' over':''}">${LMI[i][1]}<b>${LM.c[i]}/${n}</b></span>`).join('');
 const p=$('#lmpi');if(p){const t=LM.c[0]+LM.c[1]+LM.c[2],lv=Math.min(1,t/10);p.innerHTML=`<svg viewBox="0 0 90 110"><path d="M18 20h54l-6 80H24z" fill="#dff3ff" fill-opacity=".5" stroke="#2b1630" stroke-width="4" stroke-linejoin="round"/>${lv?`<path d="M${(24-6*lv*74/80).toFixed(1)} ${(100-lv*74).toFixed(1)}H${(66+6*lv*74/80).toFixed(1)}L66 100H24z" fill="#fff36a" opacity=".85"/>`:''}${Array.from({length:LM.c[2]},(_,k)=>`<rect x="${28+(k%3)*12}" y="${92-Math.floor(k/3)*12-lv*20}" width="10" height="10" rx="2" fill="#fff" fill-opacity=".8" stroke="#9cc" stroke-width="1.5"/>`).join('')}${Array.from({length:LM.c[0]},(_,k)=>`<circle cx="${34+(k%3)*12}" cy="${70-Math.floor(k/3)*10}" r="5" fill="#ffd23f" stroke="#c9a400" stroke-width="2"/>`).join('')}<path d="M72 34q16 0 14 22-2 16-16 18" stroke="#2b1630" stroke-width="4" fill="none"/></svg>`}}
function lmAct(k){if(!LM.o)return;const b=document.querySelector(`[data-lm="${k}"]`);
 if(k==='dump'){LM.c=[0,0,0];sfx('click');lmDraw();return}
 if(k==='serve'){const[x,y]=ctr($('#lmc')||b);const off=LM.o.reduce((a,n,i)=>a+Math.abs(n-LM.c[i]),0);let v=gigBase();
  if(off===0){LM.str++;v*=8*(1+LM.pat*.6)*(1+Math.min(10,LM.str)*.1);gigPay(v,x,y,LM.pat>.6?'PERFECT':'Great',"#ffe14a");sfx('cash');sparks(x,y,12,['#ffe14a','#fff'])}
  else if(off===1){LM.str=0;v*=3;gigPay(v,x,y,'Close enough','#fff')}
  else if(LM.c.some(c=>c)){LM.str=0;v*=1;gigPay(v,x,y,LM.c[0]>LM.o[0]?'Too sour!':'Hmm…','#ffb0b0');sfx('bad')}
  else return;lmNew();return}
 const i=+k;if(LM.c[i]>=6)return;LM.c[i]++;sfx('pop');if(b){b.classList.remove('squish');void b.offsetWidth;b.classList.add('squish')}lmDraw()}
function lmTick(dt){if(!LM.o)return;LM.pat=Math.max(0,LM.pat-dt/(16+Math.min(6,LM.str)));const p=$('#lmp');if(p){p.style.width=LM.pat*100+'%';p.style.background=LM.pat<.3?'#e23d4b':LM.pat<.6?'#ffb020':'#2bb673'}
 if(LM.pat<=0){LM.str=0;toast('The customer got tired of waiting.');lmNew()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lm]');if(b)lmAct(b.dataset.lm)});

/* --- Dog walking: steer the pup down the sidewalk --- */
const DG={lane:1,obj:[],t:0,spd:.32,stun:0,str:0,dist:0};
const DGO={coin:'<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><path d="M15 9v12" stroke="#b07a00" stroke-width="3" stroke-linecap="round"/></svg>',
 bone:'<svg viewBox="0 0 40 24"><path d="M9 7a4 4 0 1 1 3-4h16a4 4 0 1 1 3 4 4 4 0 1 1-3 14H12a4 4 0 1 1-3-4 4 4 0 0 1 0-10z" fill="#fff6e6" stroke="#2b1630" stroke-width="2.5"/></svg>',
 puddle:'<svg viewBox="0 0 44 26"><ellipse cx="22" cy="14" rx="20" ry="10" fill="#6fb6ff" stroke="#2b1630" stroke-width="2.5" opacity=".9"/><path d="M12 11q6-4 14-2" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
 cone:'<svg viewBox="0 0 30 36"><path d="M15 3l10 28H5z" fill="#ff8a3a" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 20h12" stroke="#fff" stroke-width="4"/><rect x="2" y="30" width="26" height="5" rx="2" fill="#ff8a3a" stroke="#2b1630" stroke-width="2.5"/></svg>',
 squirrel:'<svg viewBox="0 0 40 36"><path d="M26 30q12-4 10-18-2-10-10-8 6 6 2 14" fill="#c9884a" stroke="#2b1630" stroke-width="2.5"/><ellipse cx="17" cy="23" rx="9" ry="8" fill="#b7743a" stroke="#2b1630" stroke-width="2.5"/><circle cx="12" cy="13" r="6" fill="#b7743a" stroke="#2b1630" stroke-width="2.5"/><circle cx="10" cy="12" r="1.6" fill="#2b1630"/><path d="M13 7l2-4 2 4" fill="#b7743a" stroke="#2b1630" stroke-width="2"/></svg>'};
const DOGSVG='<svg viewBox="0 0 60 70"><ellipse cx="30" cy="64" rx="16" ry="4" fill="#000" opacity=".25"/><path d="M20 30q-2 26 10 30 12-4 10-30z" fill="#e0a86a" stroke="#2b1630" stroke-width="3"/><circle cx="30" cy="24" r="13" fill="#e0a86a" stroke="#2b1630" stroke-width="3"/><path d="M18 18q-8 4-6 16 6 0 8-8M42 18q8 4 6 16-6 0-8-8" fill="#9a6232" stroke="#2b1630" stroke-width="3"/><circle cx="25" cy="22" r="2.2" fill="#2b1630"/><circle cx="35" cy="22" r="2.2" fill="#2b1630"/><ellipse cx="30" cy="29" rx="3.5" ry="2.5" fill="#2b1630"/><path d="M22 38h16" stroke="#ff4d8f" stroke-width="4"/><path d="M30 38L30 2" stroke="#ff4d8f" stroke-width="2" stroke-dasharray="4 3"/></svg>';
function dgMount(el){DG.obj=[];DG.t=0;DG.stun=0;el.innerHTML=`<div class="dg"><div class="dg-hud"><span id="dgd">0 m</span><span id="dgs">Treat streak 0</span></div><div class="dg-road" id="dgr"><div class="dg-lines"></div><div class="dg-dog" id="dgdog">${DOGSVG}</div></div>
 <div class="dg-btns"><button data-dg="-1" aria-label="Left">◀ Left</button><button data-dg="1" aria-label="Right">Right ▶</button></div><p class="mut lm-help">Steer around puddles, cones and squirrels. Grab coins and treats. Keys: ← → or A D, or tap a side of the sidewalk.</p></div>`;
 $('#dgr').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect();dgMove(e.clientX<r.left+r.width/2?-1:1)});dgDraw()}
function dgMove(d){DG.lane=Math.max(0,Math.min(2,DG.lane+d));sfx('click');dgDraw()}
function dgDraw(){const r=$('#dgr');if(!r)return;const dog=$('#dgdog');dog.style.left=(DG.lane*33.3+16.6)+'%';dog.classList.toggle('stun',DG.stun>0)}
function dgTick(dt){const r=$('#dgr');if(!r)return;if(DG.stun>0){DG.stun-=dt;dgDraw();if(DG.stun<=0)dgDraw()}
 const sp=DG.stun>0?DG.spd*.25:DG.spd;DG.dist+=sp*dt*40;DG.spd=Math.min(.75,.32+DG.dist/4000);DG.t-=dt;
 if(DG.stun<=0){DG.acc=(DG.acc||0)+dt;if(DG.acc>=1){DG.acc=0;earn(gigBase()*.8)}}
 if(DG.t<=0){DG.t=rnd(.45,.8)/(DG.spd/.32);const k=Math.random()<.42?pick(['puddle','cone','squirrel']):Math.random()<.25?'bone':'coin';const lane=ri(3);if(!DG.obj.some(o=>o.y<.15&&o.lane===lane)){const e=document.createElement('div');e.className='dg-o dg-'+k;e.innerHTML=DGO[k];e.style.left=(lane*33.3+16.6)+'%';r.appendChild(e);DG.obj.push({k,lane,y:-.08,e,dx:k==='squirrel'?(Math.random()<.5?-1:1):0})}}
 for(const o of DG.obj){o.y+=sp*dt*1.6;if(o.k==='squirrel'&&o.y>.3&&o.y<.32&&o.dx){const nl=o.lane+o.dx;if(nl>=0&&nl<3){o.lane=nl;o.e.style.left=(nl*33.3+16.6)+'%'}o.dx=0}
  o.e.style.top=(o.y*100)+'%';
  if(!o.hit&&o.lane===DG.lane&&Math.abs(o.y-.8)<.07){o.hit=1;const[x,y]=ctr(o.e);
   if(o.k==='coin'){gigPay(gigBase()*2*(1+DG.str*.1),x,y,'','#ffe14a');sfx('tipjar',S.hu.taps);o.e.remove()}
   else if(o.k==='bone'){DG.str++;gigPay(gigBase()*6*(1+DG.str*.1),x,y,'Treat!','#ffe14a');sfx('cash');sparks(x,y,10,['#fff','#ffe14a']);o.e.remove()}
   else{DG.stun=.9;DG.str=0;floatXY(x,y-20,o.k==='puddle'?'Splash!':o.k==='squirrel'?'SQUIRREL!':'Oof!','#ffb0b0');sfx('bad');dgDraw()}}}
 DG.obj=DG.obj.filter(o=>{if(o.y>1.08||o.hit&&!o.e.isConnected){o.e.remove();return false}return true});
 const d=$('#dgd');if(d){d.textContent=Math.floor(DG.dist)+' m';$('#dgs').textContent='Treat streak '+DG.str}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dg]');if(b)dgMove(+b.dataset.dg)});

/* --- Car wash: scrub the mud off --- */
const CW={mud:[],on:false,t:0,cars:0,last:null,done:false};
const CWCOL=['#4fa3ff','#ff6b6b','#ffd23f','#7cd35a','#b48cff','#ff9fd0','#f2f2f2'];
function cwCar(col){return `<svg viewBox="0 0 320 170" class="cw-svg"><ellipse cx="160" cy="160" rx="140" ry="8" fill="#000" opacity=".22"/><path d="M20 140v-34q4-22 34-26l34-38q10-12 28-12h84q18 0 30 14l30 36q38 4 44 26v34z" fill="${col}" stroke="#2b1630" stroke-width="6" stroke-linejoin="round"/><path d="M106 48h48v34H80zM168 48h34l26 34h-60z" fill="#cfeeff" stroke="#2b1630" stroke-width="5" stroke-linejoin="round"/><path d="M60 100h40M180 100h40" stroke="#2b1630" stroke-width="4" opacity=".4" stroke-linecap="round"/><circle cx="78" cy="142" r="22" fill="#2b1630"/><circle cx="78" cy="142" r="10" fill="#c9ccd2"/><circle cx="246" cy="142" r="22" fill="#2b1630"/><circle cx="246" cy="142" r="10" fill="#c9ccd2"/><path d="M30 104h16" stroke="#fff6a8" stroke-width="8" stroke-linecap="round"/></svg>`}
function cwMount(el){el.innerHTML=`<div class="cw"><div class="dg-hud"><span id="cwn">Cars washed: 0</span><span id="cwt">Clean: 0%</span></div><div class="cw-bay" id="cwb"></div><p class="mut lm-help">Press and drag over the mud to scrub it off. Wash fast for a tip.</p></div>`;
 const b=$('#cwb');b.addEventListener('pointerdown',e=>{CW.on=true;b.setPointerCapture&&b.setPointerCapture(e.pointerId);cwScrub(e)});b.addEventListener('pointermove',e=>{if(CW.on)cwScrub(e)});
 const up=()=>CW.on=false;b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);cwNew()}
function cwNew(){const b=$('#cwb');if(!b)return;CW.done=false;CW.t=0;const n=6+Math.min(8,Math.floor(CW.cars/3));b.innerHTML=`<div class="cw-car">${cwCar(pick(CWCOL))}</div>`;const car=b.firstChild;CW.mud=[];
 for(let i=0;i<n;i++){const m=document.createElement('div');m.className='cw-mud';const x=rnd(12,86),y=rnd(30,80),s=rnd(34,62);m.style.cssText=`left:${x}%;top:${y}%;width:${s}px;height:${s*.8}px;transform:translate(-50%,-50%) rotate(${rnd(0,180)}deg)`;car.appendChild(m);CW.mud.push({e:m,hp:1})}
 car.classList.add('in');cwHud()}
function cwScrub(e){if(CW.done)return;let any=0;for(const m of CW.mud){if(m.hp<=0)continue;const r=m.e.getBoundingClientRect();const d=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2));if(d<r.width*.5+18){m.hp-=.09;any=1;m.e.style.opacity=Math.max(0,m.hp);if(m.hp<=0){sfx('pop')}}}
 if(any&&!RM&&Math.random()<.5){const bb=document.createElement('i');bb.className='cw-bub';const br=$('#cwb').getBoundingClientRect();bb.style.left=(e.clientX-br.left)+'px';bb.style.top=(e.clientY-br.top)+'px';$('#cwb').appendChild(bb);setTimeout(()=>bb.remove(),700)}
 if(any)cwHud();if(CW.mud.every(m=>m.hp<=0))cwDone()}
function cwHud(){const c=CW.mud.length?CW.mud.reduce((a,m)=>a+(1-Math.max(0,m.hp)),0)/CW.mud.length:0;const t=$('#cwt');if(t)t.textContent='Clean: '+Math.round(c*100)+'%';const n=$('#cwn');if(n)n.textContent='Cars washed: '+CW.cars}
function cwDone(){CW.done=true;CW.cars++;const car=$('#cwb .cw-car');const[x,y]=ctr(car);const fast=CW.t<4+CW.mud.length*.5;const v=gigBase()*(10+CW.mud.length*1.5)*(fast?1.6:1);
 gigPay(v,x,y,fast?'Sparkling + tip!':'Sparkling!','#ffe14a');sfx('done');sparks(x,y,18,['#fff','#bfe3ff','#4fa3ff']);car.classList.add('out');cwHud();setTimeout(cwNew,RM?200:900)}
function cwTick(dt){if(!CW.done)CW.t+=dt}

/* --- Sneaker reselling: buy low, sell high --- */
const SKN=[{n:'Cloudhop 3',c:'#ff6b9a',p:1,h:[]},{n:'Court Kings',c:'#4fa3ff',p:1,h:[]},{n:'Skyline Lows',c:'#2bb673',p:1,h:[]}];
const SK={t:0,hype:-1,ht:0,next:12};
const skUnit=()=>tapBase()*(1+S.hu.tap)*incM()*gig().m*10;
const skShoe=c=>`<svg viewBox="0 0 60 34"><path d="M4 26q0-12 8-16l10-6q6 8 16 8 12 2 18 8 2 4 0 8z" fill="${c}" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/><path d="M2 28h56" stroke="#2b1630" stroke-width="5" stroke-linecap="round"/><path d="M18 10l4 6M24 8l4 6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`;
function skInv(){S.hu.kicks=S.hu.kicks||[[0,0],[0,0],[0,0]];return S.hu.kicks}
function skMount(el){for(const s of SKN)if(!s.h.length)for(let i=0;i<40;i++)skStep(s,true);
 el.innerHTML=`<div class="sk"><div class="dg-hud"><span>Buy low, sell high</span><span id="skh">Market calm</span></div><div class="sk-list">${SKN.map((s,i)=>`<div class="sk-row" data-i="${i}"><div class="sk-shoe">${skShoe(s.c)}</div><div class="sk-mid"><b>${s.n}</b><svg class="sk-ch" viewBox="0 0 120 34" preserveAspectRatio="none"><polyline id="skl${i}" fill="none" stroke="${s.c}" stroke-width="2.5"/></svg><small id="skp${i}"></small></div><div class="sk-b"><button data-sk="b${i}">Buy</button><button data-sk="s${i}" class="gold">Sell</button></div></div>`).join('')}</div><p class="mut lm-help">Each pair costs the price shown. Sell when the price is above what you paid. Watch for hype drops, but they crash afterwards. You can hold 10 of each.</p></div>`;skDraw()}
function skStep(s,silent){const i=SKN.indexOf(s);let drift=(1-s.p)*.06+rnd(-.07,.07);if(SK.hype===i)drift+=SK.ht>0?.09:-.12;s.p=Math.max(.35,Math.min(3.2,s.p+drift));s.h.push(s.p);if(s.h.length>40)s.h.shift()}
function skDraw(){const inv=skInv(),u=skUnit();SKN.forEach((s,i)=>{const l=$('#skl'+i);if(!l)return;l.setAttribute('points',s.h.map((p,k)=>`${k*3},${34-p/3.2*32}`).join(' '));const[n,c]=inv[i],avg=n?c/n:0;
 const p=$('#skp'+i);p.innerHTML=`Price <b>${fmt(s.p*u)}</b>${n?` · you hold <b>${n}</b>, paid ${fmt(avg*u)} each <span style="color:${s.p>=avg?'#1b9a4a':'#e23d4b'}">${s.p>=avg?'▲':'▼'}</span>`:''}`;
 const bb=document.querySelector(`[data-sk="b${i}"]`),sb=document.querySelector(`[data-sk="s${i}"]`);if(bb)bb.disabled=n>=10||S.cash<s.p*u;if(sb)sb.disabled=!n})}
function skAct(k){const i=+k.slice(1),s=SKN[i],inv=skInv(),u=skUnit(),row=document.querySelector(`.sk-row[data-i="${i}"]`);const[x,y]=ctr(row);
 if(k[0]==='b'){if(inv[i][0]>=10||S.cash<s.p*u)return;S.cash-=s.p*u;inv[i][0]++;inv[i][1]+=s.p;sfx('click');floatXY(x,y-10,'-'+fmt(s.p*u),'#ffb0b0')}
 else{if(!inv[i][0])return;const avg=inv[i][1]/inv[i][0];inv[i][0]--;inv[i][1]-=avg;if(!inv[i][0])inv[i][1]=0;const v=s.p*u*(HF.on?1.5:1);const prof=v-avg*u;
  S.cash+=avg*u;gigPay(Math.max(0,prof),x,y,prof>=0?'Profit':'Sold at a loss',prof>=0?'#7cff9a':'#ffb0b0');if(prof<0)S.cash+=prof;sfx(prof>=0?'cash':'bad')}
 save();skDraw()}
function skTick(dt){SK.t+=dt;if(SK.ht>0)SK.ht-=dt;else if(SK.hype>=0&&SK.ht<-6){SK.hype=-1}else if(SK.hype>=0)SK.ht-=dt;
 SK.next-=dt;if(SK.next<=0&&SK.hype<0){SK.hype=ri(3);SK.ht=6;SK.next=rnd(18,30);toast(`<b>Hype drop!</b> ${SKN[SK.hype].n} is trending. Sell before it crashes.`);sfx('level')}
 if(SK.t>=.5){SK.t=0;SKN.forEach(s=>skStep(s));skDraw();const h=$('#skh');if(h)h.textContent=SK.hype>=0?(SK.ht>0?SKN[SK.hype].n+' is hyped!':SKN[SK.hype].n+' is crashing'):'Market calm'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(b&&!b.disabled)skAct(b.dataset.sk)});
document.addEventListener('keydown',e=>{if(tab!=='hustle'||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;const gi=GM.gi;
 if(gi===1){if('123'.includes(e.key)&&e.key){lmAct(String(+e.key-1));e.preventDefault()}else if(e.key==='Enter'){lmAct('serve');e.preventDefault()}}
 else if(gi===2){if(e.key==='ArrowLeft'||e.key==='a'){dgMove(-1);e.preventDefault()}else if(e.key==='ArrowRight'||e.key==='d'){dgMove(1);e.preventDefault()}}});

/* ================= floating TV (shows and movies) ================= */
const TV={list:[],i:-1,urls:{},ready:false,mem:false};
function vdb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('fable-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('v',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function vdo(mode,fn){const db=await vdb();return new Promise((res,rej)=>{const tx=db.transaction('v',mode);const q=fn(tx.objectStore('v'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)})}
async function tvLoad(){if(TV.ready)return;TV.ready=true;let b=[];try{if(window.fableDesktop&&window.fableDesktop.videoList)b=await window.fableDesktop.videoList()}catch(e){}
 let mine=[];try{mine=(await vdo('readonly',s=>s.getAll()))||[];mine.sort((a,b)=>a.ord-b.ord)}catch(e){TV.mem=true}
 TV.list=(b||[]).map(x=>({id:'b:'+x.src,name:String(x.name).slice(0,90),src:x.src,own:0})).concat(mine.map(t=>Object.assign({own:1},t)));tvUI()}
const VID=/\.(mp4|m4v|webm|mov|ogv|mkv)$/i;
async function tvAdd(files){let n=0,bad=0;for(const f of files){if(!((/^video\//.test(f.type)||VID.test(f.name))&&f.size>0)){bad++;continue}const t={id:'v:'+Date.now().toString(36)+ri(1e6),name:f.name.replace(/\.[^.]+$/,'').slice(0,90),blob:f,ord:Date.now()+n};
  try{await vdo('readwrite',s=>s.put(t))}catch(e){TV.mem=true}TV.list.push(Object.assign({own:1},t));n++}
 if(n){toast(`Added ${n} video${n>1?'s':''}`);tvPlay(TV.list.length-n)}if(bad)toast(`${bad} file${bad>1?'s were':' was'} skipped. Use video files like MP4 or WEBM.`);tvUI()}
async function tvDel(id){const i=TV.list.findIndex(t=>t.id===id);if(i<0||!TV.list[i].own)return;try{await vdo('readwrite',s=>s.delete(id))}catch(e){}if(TV.urls[id]){URL.revokeObjectURL(TV.urls[id]);delete TV.urls[id]}if(i===TV.i){tvClose();TV.i=-1}else if(i<TV.i)TV.i--;TV.list.splice(i,1);tvUI()}
function tvPlay(i){const t=TV.list[i];if(!t)return;TV.i=i;const w=$('#tv'),v=$('#tvv');w.hidden=false;v.src=t.src||(TV.urls[t.id]||(TV.urls[t.id]=URL.createObjectURL(t.blob)));$('#tvn').textContent=t.name;v.play().catch(()=>{});tvUI()}
function tvClose(){const v=$('#tvv');v.pause();$('#tv').hidden=true}
function tvUI(){const el=document.getElementById('tvl');if(!el)return;el.innerHTML=TV.list.length?TV.list.map((t,i)=>`<div class="trk${i===TV.i?' cur':''}"><button class="ghost" data-tv="pick" data-i="${i}">Play</button><span>${esc(t.name)}<small>${t.own?'Added by you':'Preloaded'}</small></span>${t.own?`<button class="ghost" data-tv="del" data-id="${esc(t.id)}">Remove</button>`:''}</div>`).join(''):'<p class="mut" style="margin:6px 0">No videos yet.</p>';const m=document.querySelector('.tvmem');if(m)m.hidden=!TV.mem}
function openTVMenu(){tvLoad();modal(`<h2>Shows & movies</h2><p class="mut" style="margin-top:0">Videos play in a small window in the corner while you play. Drag it by its top bar, and use the size buttons to make it bigger.</p><div id="tvl" class="tl"></div>
 <label class="dropz" id="vdrop"><input type="file" accept="video/*,.mp4,.m4v,.webm,.mov,.mkv" multiple hidden data-tv-file><svg viewBox="0 0 48 48"><rect x="5" y="10" width="38" height="26" rx="4" fill="#3d9bff" stroke="#2b1630" stroke-width="3"/><path d="M20 17l10 6-10 6z" fill="#fff" stroke="#2b1630" stroke-width="2" stroke-linejoin="round"/><path d="M16 42h16M24 36v6" stroke="#2b1630" stroke-width="3" stroke-linecap="round"/></svg><b>Drop videos here, or tap to choose files</b><small>MP4 or WEBM work best. They stay on this device and are never uploaded.</small></label>
 <p class="tvmem mut" hidden>This browser won't let the game store videos, so they'll be cleared when you close it. The desktop app keeps them.</p>`,[{t:'Done',c:'gold'}]);setTimeout(tvUI,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tv]');if(!b)return;const k=b.dataset.tv;
 if(k==='pick')tvPlay(+b.dataset.i);else if(k==='del')tvDel(b.dataset.id);else if(k==='close')tvClose();else if(k==='list')openTVMenu();
 else if(k==='size'){const w=$('#tv');const s=['s','m','l'];const c=s.indexOf(w.dataset.size||'s');w.dataset.size=s[(c+1)%3]}
 else if(k==='next'&&TV.list.length)tvPlay((TV.i+1)%TV.list.length)});
document.addEventListener('change',e=>{if(e.target.matches('[data-tv-file]')){tvAdd([...e.target.files]);e.target.value=''}});
['dragenter','dragover'].forEach(k=>document.addEventListener(k,e=>{const d=e.target.closest&&e.target.closest('#vdrop');if(d){e.preventDefault();d.classList.add('over')}}));
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#vdrop');if(!d)return;e.preventDefault();e.stopPropagation();d.classList.remove('over');tvAdd([...e.dataTransfer.files])},true);
(()=>{let dr=null;document.addEventListener('pointerdown',e=>{const h=e.target.closest('#tvbar');if(!h||e.target.closest('button'))return;const w=$('#tv'),r=w.getBoundingClientRect();dr={dx:e.clientX-r.left,dy:e.clientY-r.top};h.setPointerCapture&&h.setPointerCapture(e.pointerId)});
 document.addEventListener('pointermove',e=>{if(!dr)return;const w=$('#tv');const x=Math.max(0,Math.min(innerWidth-w.offsetWidth,e.clientX-dr.dx)),y=Math.max(0,Math.min(innerHeight-60,e.clientY-dr.dy));w.style.left=x+'px';w.style.top=y+'px';w.style.right='auto'});
 document.addEventListener('pointerup',()=>{dr=null})})();
$('#tvv').addEventListener('ended',()=>{if(TV.list.length>1)tvPlay((TV.i+1)%TV.list.length)});

/* ================= life story: love, family, school, work ================= */
const NM=[['Ava','Mia','Zoe','Luna','Nia','Ivy','Rosa','Jade','Maya','Lila','Sana','Tess'],['Leo','Kai','Omar','Eli','Theo','Jay','Milo','Andre','Ravi','Noah','Cole','Diego'],['River','Sky','Rowan','Quinn','Sage','Ash','Remy','Jules','Kit','Robin']];
const LPERS=[['Bookworm',1],['Foodie',3],['Adventurer',4],['Homebody',2],['Artist',1],['Gym fan',4],['Comedian',2],['Romantic',3]];
const DATES=[['Coffee date',0,8],['Picnic in the park',3,11],['Movie night',8,14],['Fancy dinner',20,20],['Weekend trip',60,30]];
const STAGES=['Just met','Dating','Going steady','Engaged','Married'],PBUF=[0,.03,.06,.1,.15];
const KIDST=[['Baby',0],['Toddler',30],['Kid',90],['Teen',240],['Grown up',480]];
const EDU=[['High school diploma',0,5],['Trade certificate',40,8],['College degree',200,12],["Master's degree",900,16],['PhD',4000,22]];
const CAREERS=[['Barista',0],['Line cook',0],['Shop assistant',0],['Real estate agent',1],['Interior designer',2],['Teacher',2],['Author',2],['Architect',3],['Doctor',4],['Scientist',4]];
const JT=['Trainee','Junior','','Senior','Lead','Head','Star','Legendary'];
let LTAB='love',POOL=null;
window.FABLE_SPECIES=SPECIES;const LF=()=>S.life;const tnow=()=>Date.now();
const lcost=b=>Math.round(b*Math.max(3,scale()));
const cdLeft=k=>Math.max(0,((LF().cd[k]||0)-tnow())/1000);
const cdSet=(k,s)=>{LF().cd[k]=tnow()+s*1000};
function lms(t){LF().ms.push([tnow(),t]);if(/married|wedding|baby|born|adopt|graduat|promot|engaged/i.test(t))socMoment('life',t,{});if(LF().ms.length>60)LF().ms.shift()}
function rndLook(g){const free=a=>a.map((x,i)=>[x,i]).filter(([x])=>!x[1]).map(([,i])=>i);const hs=g===1?pick([0,8,9,10,14,15,3]):g===0?pick([1,2,3,7,11,12,13,0]):pick(free(HAIRS));
 return{skin:ri(SKIN.length),hair:ri(HAIR.length),hs,shirt:ri(SHIRT.length),ss:pick(free(OUTFITS)),acc:0,g,bt:ri(BODIES.length),fh:g===1&&Math.random()<.5?1+ri(BEARDS.length-1):0,ey:ri(EYES.length)}}
function mkPerson(g){if(g==null)g=LF().pref===0?1:LF().pref===1?0:pick([0,1,2]);return{n:pick(NM[g]),g,l:rndLook(g),pers:ri(LPERS.length)}}
const jobTitle=j=>{const lv=j.lv,t=lv<JT.length?JT[lv]:'Legend ★'+(lv-JT.length+1);return(t?t+' ':'')+CAREERS[j.k][0].toLowerCase().replace(/^./,c=>c.toUpperCase())};
const shifts=lv=>3+lv*2;
const kidStage=k=>{let s=0;KIDST.forEach((x,i)=>{if(k.t/60>=x[1])s=i});return s};
function lifeMult(){const l=LF(),p=l.p?PBUF[l.p.stage]:0,k=l.kids.reduce((a,c)=>a+(kidStage(c)>=4?.05:.03),0);return(1+p)*(1+k)*(1+.04*Math.min(l.edu.lv,5)+.01*Math.max(0,l.edu.lv-5))*(1+(l.job.k>=0?.02*l.job.lv:0))}
function lifeTick2(dt){const l=LF();l.kids.forEach(k=>{const b=kidStage(k);k.t+=dt;const a=kidStage(k);if(a>b){lms(`${k.n} is now a ${KIDST[a][0].toLowerCase()}`);if(a===4)toast(`<b>${esc(k.n)} grew up!</b> Grown kids send gifts now and then.`)}});
 if(l.p&&l.p.love>0&&Math.random()<dt/600)l.p.love=Math.max(0,l.p.love-1)}
function kidGifts(){const l=LF(),g=l.kids.filter(k=>kidStage(k)>=4).length;if(!g)return;if(!l.kgift){l.kgift=tnow();return}const n=Math.min(3,Math.floor((tnow()-l.kgift)/(4*3600e3)));if(n>0){l.kgift=tnow();addGems(n*g*3);toast(`<b>Your grown kids visited!</b> +${gem(n*g*3)}`)}}
function lifeCard(){return '<div id="lcard">'+lifeCard0()+'</div>'}
function lifeCard0(){const l=LF(),t=LTAB;const tabs=[['love','Love'],['family','Family'],['school','School'],['work','Work'],['story','Story']];
 let h=`<div class="card lstory"><h2 style="margin-bottom:2px">${esc(S.name)}'s life</h2><p class="mut" style="margin-top:0">Love, family, school and work all add to what you earn: <b>+${Math.round((lifeMult()-1)*100)}%</b> right now.</p><div class="chips ltabs">${tabs.map(([k,n])=>`<button class="${t===k?'on':'ghost'}" data-ltab="${k}">${n}</button>`).join('')}</div>`;
 if(t==='love'){if(l.p){const p=l.p,st=p.stage,cd=cdLeft('date');h+=`<div class="lp-top"><div class="lp-pic">${person(p.l,{pose:'wave'})}</div><div><h3 style="margin:0">${esc(p.n)} <small class="mut">${STAGES[st]}</small></h3><p class="mut" style="margin:2px 0">${LPERS[p.pers][0]} · loves a ${DATES[LPERS[p.pers][1]][0].toLowerCase()}. Gives <b>+${Math.round(PBUF[st]*100)}%</b> earnings.</p><div class="nb"><i style="width:${p.love}%;background:linear-gradient(90deg,#ff8fb0,#ff4d63)"></i></div><small class="mut">Love ${Math.round(p.love)}/100</small></div></div>`;
   if(p.love>=100&&st<4){const nx=[['Make it official',0],['Make it official',0],['Propose',150],['Have the wedding',400]][st];h+=`<button class="gold big" data-lnext="1" ${nx[1]?`data-cost="${lcost(nx[1])}"`:''}>${nx[0]}${nx[1]?' · '+fmt(lcost(nx[1])):''}</button>`}
   h+=`<p style="margin:12px 0 6px"><b>Plan a date</b> ${cd?`<small class="mut">· ready in ${Math.ceil(cd)}s</small>`:''}</p><div class="acts">${DATES.map((d,i)=>`<button class="ghost" data-date="${i}" ${d[1]?`data-cost="${lcost(d[1])}"`:''} ${cd?'disabled':''}>${d[0]}${d[1]?' · '+fmt(lcost(d[1])):' · free'}</button>`).join('')}</div><p style="margin-top:12px"><button class="ghost" data-lbreak="1">Break up</button></p>`}
  else{if(!POOL){POOL=[];for(let i=0;i<20&&POOL.length<3;i++){const c=mkPerson();if(!POOL.some(x=>x.n===c.n))POOL.push(c)}}h+=`<p><b>Interested in</b></p><div class="chips">${['Men','Women','Everyone'].map((n,i)=>`<button class="${l.pref===i?'on':'ghost'}" data-lpref="${i}">${n}</button>`).join('')}</div><p><b>People you could meet</b></p><div class="lpool">${POOL.map((c,i)=>`<button class="lcand" data-lmeet="${i}"><div class="lp-pic sm">${person(c.l,{})}</div><b>${esc(c.n)}</b><small>${LPERS[c.pers][0]}</small></button>`).join('')}</div><button class="ghost" data-lnew="1" style="margin-top:8px">Meet new people</button>`}}
 if(t==='family'){h+=l.kids.length?`<div class="lkids">${l.kids.map((k,i)=>{const s=kidStage(k),nx=KIDST[s+1];return `<div class="lkid"><div class="lp-pic sm">${s===0?babySVG(k):person(k.l,{})}</div><b>${esc(k.n)}</b><small>${KIDST[s][0]}${nx?` · ${nx[0].toLowerCase()} in ${Math.max(1,Math.ceil(nx[1]-k.t/60))} min`:''}</small>${s<4?`<button class="ghost" data-kplay="${i}" ${cdLeft('kid'+i)?'disabled':''}>${['Cuddle','Play peekaboo','Read a story','Help with homework'][s]}</button>`:'<small class="mut">Moved out, visits with gifts</small>'}</div>`}).join('')}</div>`:'<p class="mut">No kids yet.</p>';
  if(l.kids.length<6){h+=`<div class="acts" style="margin-top:10px">${l.p&&l.p.stage>=4?`<button class="gold" data-kid="baby" data-cost="${lcost(100)}">Have a baby · ${fmt(lcost(100))}</button>`:''}<button class="ghost" data-kid="adopt" data-cost="${lcost(150)}">Adopt a child · ${fmt(lcost(150))}</button></div><p class="mut">${l.p&&l.p.stage>=4?'':'Get married to have a baby, or adopt any time. '}Kids grow up while you play. Each one adds +3% earnings, and +5% once grown.</p>`}}
 if(t==='school'){const e=l.edu,lv=e.lv,cur=lv<EDU.length?EDU[lv]:["Online course #"+(lv-EDU.length+1),Math.round(4000*1.6**(lv-EDU.length+1)),24];const cd=cdLeft('study');
  h+=`<p>${lv?`Highest: <b>${lv<=EDU.length?EDU[lv-1][0]:EDU[EDU.length-1][0]+' + '+(lv-EDU.length)+' courses'}</b>`:'No diploma yet.'} Each step adds +4% earnings and unlocks better careers.</p>`;
  if(e.on){h+=`<div class="quest"><div class="qi">${IC.book}</div><div class="t"><b>${esc(cur[0])}</b><div class="meter" style="height:12px;margin:4px 0"><i style="width:${e.prog/cur[2]*100}%"></i></div><small>${e.prog}/${cur[2]} study sessions</small></div></div><button class="gold big" data-study="1" ${cd||S.needs.energy<10?'disabled':''}>${cd?'Rest a moment · '+Math.ceil(cd)+'s':S.needs.energy<10?'Too tired, take a nap':'Study (uses some energy)'}</button>`}
  else h+=`<button class="gold big" data-enroll="1" ${cur[1]?`data-cost="${lcost(cur[1])}"`:''}>Enroll: ${esc(cur[0])}${cur[1]?' · '+fmt(lcost(cur[1])):' · free'}</button>`}
 if(t==='work'){const j=l.job;if(j.k<0){h+=`<p>Pick a career. Better schooling opens better jobs.</p><div class="lpool">${CAREERS.map((c,i)=>`<button class="lcand" data-job="${i}" ${l.edu.lv<c[1]?'disabled':''}><b>${c[0]}</b><small>${l.edu.lv<c[1]?'Needs '+EDU[c[1]-1][0].toLowerCase():'Open'}</small></button>`).join('')}</div>`}
  else{const pay=Math.round(scale()*(4+j.lv*1.5)*(1+l.edu.lv*.3)),need=shifts(j.lv),done=j.end&&tnow()>=j.end,busy=j.end&&!done;
   h+=`<div class="quest"><div class="qi">${IC.waiter}</div><div class="t"><b>${esc(jobTitle(j))}</b><div class="meter" style="height:12px;margin:4px 0"><i style="width:${j.xp/need*100}%"></i></div><small>${j.xp}/${need} shifts to a promotion · +${j.lv*2}% earnings</small></div></div>`;
   h+=done?`<button class="gold big" data-shift="collect">Collect pay · ${fmt(j.pay||pay)}</button>`:busy?`<button class="ghost big" disabled>At work · ${Math.ceil((j.end-tnow())/1000)}s</button><p class="mut">Shifts keep going while you do other things, or while you're away.</p>`:`<button class="gold big" data-shift="go">Work a shift · earns ${fmt(pay)}</button>`;
   h+=`<p style="margin-top:12px"><button class="ghost" data-jquit="1">Change career</button></p>`}}
 if(t==='story')h+=l.ms.length?`<div class="lstory-l">${l.ms.slice().reverse().slice(0,20).map(([ts,s])=>`<div><time>${new Date(ts).toLocaleDateString([],{month:'short',day:'numeric'})}</time>${esc(s)}</div>`).join('')}</div>`:'<p class="mut">Your big life moments will show up here.</p>';
 return h+'</div>'}
function babySVG(){return `<svg viewBox="0 0 60 106"><path d="M8 70h44l-4 28H12z" fill="#ffd6e4" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="60" r="13" fill="#ffd9b8" stroke="#2b1630" stroke-width="3"/><path d="M24 60q2 2 4 0M32 60q2 2 4 0" stroke="#2b1630" stroke-width="2" fill="none"/><path d="M10 74q20-10 40 0" fill="#bfe3ff" stroke="#2b1630" stroke-width="3"/></svg>`}
function lifeClick(t,d){const l=LF();
 if(d.ltab){LTAB=d.ltab;renderLife();return 1}
 if(d.lpref!=null){l.pref=+d.lpref;POOL=null;renderLife();return 1}
 if(d.lnew){POOL=null;renderLife();return 1}
 if(d.lmeet!=null){const c=POOL[+d.lmeet];l.p={n:c.n,g:c.g,l:c.l,pers:c.pers,stage:0,love:10,met:tnow()};POOL=null;lms(`Met ${c.n}`);sfx('magic');toast(`<b>You met ${esc(c.n)}!</b> Go on dates to grow closer.`);renderLife();return 1}
 if(d.date!=null){const D=DATES[+d.date],c=D[1]?lcost(D[1]):0;if(S.cash<c||cdLeft('date'))return 1;S.cash-=c;const fav=LPERS[l.p.pers][1]===+d.date;l.p.love=Math.min(100,l.p.love+D[2]*(fav?1.6:1));S.needs.social=Math.min(100,S.needs.social+25);S.needs.fun=Math.min(100,S.needs.fun+15);cdSet('date',40);inc('dates');sfx('magic');const[x,y]=center(t);sparks(x,y,fav?30:14,['#ff4d63','#ff8fb0','#fff']);toast(fav?`<b>${esc(l.p.n)} loved it!</b> That's their favorite.`:`<b>Nice date!</b>`);renderLife();hud(1);return 1}
 if(d.lnext){const st=l.p.stage,c=st>=2?lcost([0,0,150,400][st]):0;if(S.cash<c)return 1;S.cash-=c;l.p.stage++;l.p.love=st>=3?100:30;const s=l.p.stage;lms([,`Started dating ${l.p.n}`,`Going steady with ${l.p.n}`,`Engaged to ${l.p.n}!`,`Married ${l.p.n}!`][s]);confetti(s>=3?140:50);sfx('level');modal(`<div style="text-align:center"><div class="lp-pic" style="margin:0 auto">${person(l.p.l,{pose:'wave'})}</div><h2>${[,'Dating!','Going steady!','Engaged!','Just married!'][s]}</h2><p>You and ${esc(l.p.n)} now give <b>+${Math.round(PBUF[s]*100)}%</b> earnings.</p></div>`);renderLife();hud(1);return 1}
 if(d.lbreak){modal(`<h2>Break up with ${esc(l.p.n)}?</h2><p>Kids stay with you.</p>`,[{t:'Break up',fn:()=>{lms(`Broke up with ${l.p.n}`);l.p=null;renderLife()}},{t:'Stay together',c:'ghost'}]);return 1}
 if(d.kid){const c=+d.cost;if(S.cash<c)return 1;S.cash-=c;const g=pick([0,1]);const k={n:pick(NM[g]),g,l:rndLook(g),t:d.kid==='adopt'?60*ri(200):0};if(l.p&&d.kid==='baby'){k.l.skin=pick([S.look.skin,l.p.l.skin]);k.l.hair=pick([S.look.hair,l.p.l.hair])}l.kids.push(k);lms(d.kid==='baby'?`${k.n} was born!`:`Adopted ${k.n}`);confetti(90);sfx('level');toast(`<b>Welcome, ${esc(k.n)}!</b>`);renderLife();hud(1);return 1}
 if(d.kplay!=null){const i=+d.kplay;cdSet('kid'+i,45);S.needs.fun=Math.min(100,S.needs.fun+20);S.needs.social=Math.min(100,S.needs.social+15);S.xp.charm+=3;sfx('magic');const[x,y]=center(t);sparks(x,y,16,['#ffc53d','#ff8fb0','#fff']);renderLife();return 1}
 if(d.enroll){const c=+(d.cost||0);if(S.cash<c)return 1;S.cash-=c;l.edu.on=1;l.edu.prog=0;sfx('open');renderLife();return 1}
 if(d.study){if(cdLeft('study')||S.needs.energy<10)return 1;const lv=l.edu.lv,need=lv<EDU.length?EDU[lv][2]:24;S.needs.energy-=8;l.edu.prog++;cdSet('study',20);S.xp[pick(['cook','handy','charm'])]+=4;inc('study');sfx('tick');
  if(l.edu.prog>=need){l.edu.lv++;l.edu.on=0;l.edu.prog=0;const nm=lv<EDU.length?EDU[lv][0]:'an online course';lms(`Graduated: ${nm}`);confetti(120);sfx('level');addGems(5);modal(`<h2>Graduated!</h2><p>You earned your ${esc(nm)}. +4% earnings and new careers open up.</p>`)}renderLife();hud(1);return 1}
 if(d.job!=null){l.job={k:+d.job,lv:0,xp:0,end:0};lms(`Started work as a ${CAREERS[+d.job][0].toLowerCase()}`);sfx('open');renderLife();return 1}
 if(d.shift){const j=l.job;if(d.shift==='go'){j.pay=Math.round(scale()*(4+j.lv*1.5)*(1+l.edu.lv*.3));j.end=tnow()+30000;S.needs.energy=Math.max(0,S.needs.energy-6)}else{earn(j.pay||0);addXP(4);j.end=0;j.xp++;inc('shifts');const[x,y]=center(t);sparks(x,y,18,['#ffc53d','#1bb5a5','#fff']);sfx('cash');if(j.xp>=shifts(j.lv)){j.xp=0;j.lv++;lms(`Promoted to ${jobTitle(j)}`);confetti(80);sfx('level');toast(`<b>Promoted!</b> ${esc(jobTitle(j))}`)}}renderLife();hud(1);return 1}
 if(d.jquit){modal('<h2>Change career?</h2><p>You start at the bottom of the new job.</p>',[{t:'Change',fn:()=>{LF().job={k:-1,lv:0,xp:0,end:0};renderLife()}},{t:'Stay',c:'ghost'}]);return 1}
 return 0}
function lifeRoom(){const l=LF();let g='';const home=l.kids.filter(k=>kidStage(k)<4).slice(0,3);
 if(l.p&&l.p.stage>=1)g+=`<g class="lp-room">${nest(person(l.p.l,{pose:S.act&&S.act.k==='call'?'wave':''}),62,84,1.22)}</g>`;
 home.forEach((k,i)=>{const s=kidStage(k),sc=[.55,.62,.78,1][s],x=196+i*34,y=200-106*sc*1.2;g+=s===0?`<g transform="translate(${x} 176)"><path d="M0 0h30l-3 20H3z" fill="#e8d2b0" stroke="#2b1630" stroke-width="2"/>${nest(babySVG(),3,-22,.45)}</g>`:nest(person(k.l,{}),x,y,sc*1.2)});
 return g}

/* ================= chapters: text life simulation (rules live in lifesim.js) ================= */
const LS=window.LifeSim;
const CH={tab:'story',res:null,setup:null,open:false,openP:null,writing:0,panel:0,talk:null,anyBusy:0,lifeBusy:0,turn:0,typed:'',evKey:''};
const CA=window.ChaptersAI||null;
const chAI=()=>!!(CA&&CA.ready()&&S.set.chAI!==false);
if(CA)CA.listen(()=>{if(CH.open&&(CH.panel||CH.tab==='story'||!S.lsim.cur||!S.lsim.cur.alive))chRender()});
const CHFX={health:['Health','#2fb36a'],happy:['Happiness','#ff9f1c'],smarts:['Smarts','#3d7bd9'],social:['Social','#c04fd8'],money:['Money','#1b9a5a'],debt:['Debt','#c0392b']};
function chFx(fx){const k=Object.keys(fx||{}).filter(k=>fx[k]);if(!k.length)return'';return`<div class="ch-fx">${k.map(x=>{const v=fx[x],m=x==='money'||x==='debt',good=x==='debt'?v<0:v>0;return`<span class="${good?'up':'dn'}">${CHFX[x][0]} ${v>0?'+':'−'}${m?'$'+Math.abs(v).toLocaleString('en-US'):Math.abs(v)}</span>`}).join('')}</div>`}
function chNewSetup(){const r=LS.randomSetup((Math.random()*4294967295)>>>0);CH.setup=r;return r}
function chOpen(){if(!LS){toast('Chapters could not load.');return}CH.open=true;if(!S.lsim.cur&&!CH.setup)chNewSetup();let el=$('#chap');if(!el){el=document.createElement('div');el.id='chap';el.setAttribute('role','dialog');el.setAttribute('aria-label','Chapters');document.body.append(el);el.addEventListener('click',chClick);el.addEventListener('input',chInput);el.addEventListener('submit',chSubmit)}chRender();sfx('open');if(CA)CA.refresh().then(()=>{chRender();chPre()})}
function chPre(){const s=S.lsim.cur;if(chAI()&&s&&s.alive&&s.age>=3)CA.prefetch(s)}
function chClose(){CH.open=false;CH.talk=null;CH.panel=0;$('#chap')?.remove();if(CA)CA.release();save();if(tab==='life')renderLife()}
function chBar(k,v){const d=CH.res&&CH.res.fx&&CH.res.fx[k];return`<div class="ch-st${d?(d>0?' ch-up':' ch-dn'):''}">${d?`<em class="ch-d">${d>0?'+':'−'}${Math.abs(d)}</em>`:''}<span>${CHFX[k][0]}</span><div class="ch-bar"><i style="width:${v}%;background:${CHFX[k][1]}"></i></div><b>${v}</b></div>`}
function chSetupView(){const u=CH.setup;const past=S.lsim.past.slice().reverse();
 return`<div class="ch-head"><h2>Start a new life</h2><button class="ghost ch-x" data-ch="close" aria-label="Close">Close</button></div>
 <div class="ch-body"><label for="ch-name">Name</label><input id="ch-name" maxlength="28" value="${esc(u.name)}">
 <p class="ch-l">Gender</p><div class="chips">${LS.GENDERS.map((g,i)=>`<button class="${u.gender===i?'on':'ghost'}" data-chs="gender" data-v="${i}">${g}</button>`).join('')}</div>
 <p class="ch-l">Where you grow up</p><div class="ch-cards">${LS.BACKGROUNDS.map((b,i)=>`<button class="ch-card${u.bg===i?' on':''}" data-chs="bg" data-v="${i}"><b>${b.n}</b><small>${b.d}</small></button>`).join('')}</div>
 <p class="ch-l">Family money</p><div class="ch-cards three">${LS.WEALTH.map((w,i)=>`<button class="ch-card${u.wealth===i?' on':''}" data-chs="wealth" data-v="${i}"><b>${w.n}</b><small>${w.d}</small></button>`).join('')}</div>
 <p class="ch-l">Siblings</p><div class="chips">${[0,1,2,3].map(n=>`<button class="${u.siblings===n?'on':'ghost'}" data-chs="siblings" data-v="${n}">${n}</button>`).join('')}</div>
 <p class="ch-l">Two traits <small class="mut">(${u.traits.length}/2 picked)</small></p><div class="ch-cards">${Object.entries(LS.TRAITS).map(([k,t])=>`<button class="ch-card${u.traits.includes(k)?' on':''}" data-chs="trait" data-v="${k}"><b>${t.n}</b><small>${t.d}</small></button>`).join('')}</div>
 ${past.length?`<p class="ch-l">Past lives</p><div class="ch-past">${past.map(p=>`<div><b>${esc(p.name)}</b> <small>${p.age} · ${esc(p.job)} · score ${p.score}</small></div>`).join('')}</div>`:''}</div>
 <div class="ch-foot"><button class="ghost" data-ch="random">Surprise me</button><button class="gold" data-ch="begin" ${u.traits.length!==2||!u.name.trim()?'disabled':''}>Begin this life</button></div>`}
function chStoryView(s){const L=s.log.slice(-60);let out='',last=-1;for(let i=L.length-1;i>=0;i--){const l=L[i];if(l.a!==last){out+=`<h4>${l.a===0?'Birth':'Age '+l.a}</h4>`;last=l.a}out+=l.ai?`<p class="ai">${esc(l.t)}</p>`:`<p class="${l.m?'mj':''}">${esc(l.t)}</p>`}return`<div class="ch-log">${out}</div>`}
function chDoView(s){return chAnyView(s)+chDoList(s)}
function chAnyView(s){if(!chAI()||s.age<4)return'';const left=2-(s.used.ai_any|0);return`<div class="ch-any"><p class="ch-l" style="margin-top:4px">✨ Try anything</p><p class="mut" style="margin:0 0 8px">Type something you want to try this year. The storyteller decides what happens.</p><form class="ch-anyf" data-chform="any"><input id="ch-anyin" maxlength="120" placeholder="${esc(pickHint(s))}" ${left<=0||CH.anyBusy?'disabled':''} aria-label="What do you want to try?"><button class="gold" ${left<=0||CH.anyBusy?'disabled':''}>${CH.anyBusy?'Writing…':'Try it'}</button></form><small class="mut">${left>0?`${left} left this year`:'Come back next year'}</small></div>`}
function pickHint(s){const a=s.age<13?['build a treehouse','start a lemonade stand','learn magic tricks','adopt a goldfish']:s.age<18?['start a band','run for class president','learn to skateboard','write a novel']:s.age<60?['open a bakery','move to the coast','run a marathon','learn to fly a plane','start a podcast']:['take up painting','travel the world','write my memoir','volunteer at the library'];return a[s.age%a.length]}
function chDoList(s){const A=LS.actions(s);if(!A.length)return`<p class="mut">${s.age<3?'You are too little to do much yet. Turn the page to grow up.':'Nothing to do right now.'}</p>`;
 const g={};A.forEach(a=>(g[a.g]=g[a.g]||[]).push(a));return Object.entries(g).map(([n,l])=>`<p class="ch-l">${n}</p><div class="ch-acts">${l.map(a=>`<button class="${a.ok?'ghost':'ghost off'}" data-cha="${a.id}" ${a.ok?'':'aria-disabled="true"'}>${esc(a.n)}${a.cost?` <small>· ${LS.money(a.cost)}</small>`:''}${a.ok?'':`<small class="why">${esc(a.why)}</small>`}</button>`).join('')}</div>`).join('')}
const CHREL={mother:'Mother',father:'Father',sibling:'Sibling',friend:'Friend',partner:'Partner',spouse:'Spouse',child:'Child'};
function chPeopleView(s){const P=s.people.filter(p=>p.alive&&CHREL[p.k]);if(!P.length)return'<p class="mut">No one close right now. Hang out with friends or look for love.</p>';
 return P.map(p=>{const open=CH.openP===p.id,acts=open?LS.personActions(s,p.id):[];const talk=open&&chAI()&&s.age>=3?`<button class="gold" data-chtalk="${p.id}">💬 Talk</button>`:'';return`<div class="ch-pp${open?' open':''}"><button class="ch-pr" data-chp="${p.id}" aria-expanded="${open}"><span><b>${esc(p.n)}</b><small>${CHREL[p.k]} · ${p.age}</small></span><span class="ch-bond" title="Closeness"><i style="width:${p.bond}%"></i></span></button>${open?`<div class="ch-acts">${talk}${acts.map(a=>`<button class="${a.why?'ghost off':'ghost'}" data-chpa="${a.id}" data-pid="${p.id}">${esc(a.n)}${a.why?`<small class="why">${esc(a.why)}</small>`:''}</button>`).join('')||'<small class="mut">Nothing to do with them right now.</small>'}</div>`:''}</div>`}).join('')}
function chStatusView(s){const j=s.job,lc=LS.livingCost(s);return`<div class="ch-kv">
 <div><span>Education</span><b>${esc(LS.eduLabel(s))}</b></div>${['primary','middle','high'].includes(s.edu.stage)||s.edu.col||s.edu.grad?`<div><span>Grades</span><b>${s.edu.grades}/100</b></div>`:''}
 <div><span>Work</span><b>${j?esc(LS.jobTitle(j))+(j.retired?'':` · ${LS.money(j.sal)}/yr`):'None'}</b></div>${j&&!j.retired?`<div><span>Performance</span><b>${j.perf}/100</b></div>`:''}
 <div><span>Home</span><b>${s.home==='parents'?'With family':s.home==='own'?`Own house (worth ${LS.money(s.houseValue)})`:'Renting'}</b></div>${lc?`<div><span>Living costs</span><b>${LS.money(lc)}/yr</b></div>`:''}
 <div><span>Cash</span><b>${LS.money(s.money)}</b></div>${s.inv?`<div><span>Investments</span><b>${LS.money(s.inv)}</b></div>`:''}${s.debt?`<div><span>Debt</span><b class="neg">${LS.money(s.debt)}</b></div>`:''}<div><span>Net worth</span><b>${LS.money(LS.netWorth(s))}</b></div>
 <div><span>Health issues</span><b>${s.conds.length?s.conds.map(c=>esc(c.n)).join(', '):'None'}</b></div>
 <div><span>Traits</span><b>${s.traits.map(t=>LS.TRAITS[t].n).join(', ')}</b></div></div>`}
function chEndView(s){const r=LS.summary(s);return`<div class="ch-head"><h2>${esc(r.name)}</h2><button class="ghost ch-x" data-ch="close" aria-label="Close">Close</button></div>
 <div class="ch-body"><div class="ch-end"><p class="ch-age">${r.age} years</p><p>Died from ${esc(r.cause)}.</p><div class="ch-score">Life score <b>${r.score}</b></div>${s.gems?`<p class="mut">You earned ${gem(s.gems)} for this life.</p>`:''}</div>${chLifeStory(s,r)}
 <div class="ch-kv"><div><span>Education</span><b>${esc(r.edu)}</b></div><div><span>Career</span><b>${esc(r.job)}</b></div><div><span>Net worth</span><b>${LS.money(r.net)}</b></div><div><span>Family</span><b>${r.spouse?'Married to '+esc(r.spouse.split(' ')[0])+', ':''}${r.kids} kid${r.kids===1?'':'s'}</b></div><div><span>Average happiness</span><b>${r.avgHappy}/100</b></div></div>
 ${r.highlights.length?`<p class="ch-l">Highlights</p><div class="ch-tags">${r.highlights.map(h=>`<span>${esc(h)}</span>`).join('')}</div>`:''}
 <p class="ch-l">Big moments</p><div class="ch-log">${r.major.map(l=>`<p><b>${l.a}</b> · ${esc(l.t)}</p>`).join('')}</div></div>
 <div class="ch-foot"><button class="gold" data-ch="again">Start a new life</button></div>`}
function chLifeStory(s,r){if(s.aiStory)return`<div class="ch-story"><p class="ch-l">✨ Their story</p><p class="ch-lifestory"${CH.lifeNew?' data-new':''}>${esc(s.aiStory)}</p></div>`;
 if(!chAI())return'';if(!CH.lifeBusy){CH.lifeBusy=1;CA.life(s,r).then(t=>{CH.lifeBusy=0;if(t&&!s.aiStory){s.aiStory=t;CH.lifeNew=1;save()}else if(!t)s.aiStory='';if(CH.open)chRender();CH.lifeNew=0})}
 return`<div class="ch-story"><p class="ch-l">✨ Their story</p><div class="ch-quill" aria-hidden="true"><i></i><i></i><i></i></div><p class="mut">The storyteller is writing their life story…</p></div>`}
/* after a new year: maybe an AI event now, a diary line for the year just lived, and the next event written ahead */
async function chYearAI(s,r){if(!chAI()||!s.alive)return;const age=s.age;
 const pre=CA.takePre(age);
 const replace=s.pending&&s.pending.id!=='ai'&&!s.pending.menu&&Math.random()<.6;
 if(pre&&(!s.pending||replace)){LS.aiEvent(s,pre);chRender()}
 else if(!pre&&!s.pending&&age>=3&&Math.random()<.65){CH.writing=1;chRender();const ev=await CA.event(s);const live=CH.writing;CH.writing=0;
  if(live&&ev&&S.lsim.cur===s&&s.age===age&&!s.pending&&s.alive)LS.aiEvent(s,ev);else if(ev&&S.lsim.cur===s&&s.alive&&s.age===age)CA.keep(s,ev);chRender();save()}
 chPre();const lines=s.log.filter(l=>l.a===age-1&&!l.ai).map(l=>l.t).concat(r&&r.lines||[]);
 if(age-1>=5)CA.year(s,age-1,lines).then(t=>{if(t&&S.lsim.cur===s){LS.aiNote(s,age-1,t);save();if(CH.open&&CH.tab==='story')chRender()}})}
function chSubmit(e){e.preventDefault();const f=e.target.closest('form');if(!f)return;const s=S.lsim.cur;if(!s||!s.alive)return;
 if(f.dataset.chform==='any'){const v=$('#ch-anyin').value.trim();if(!v||CH.anyBusy)return;CH.anyBusy=1;sfx('pop');chRender();
  CA.any(s,v).then(o=>{CH.anyBusy=0;if(o){const i=$('#ch-anyin');if(i)i.value=''}if(!o){toast("The storyteller couldn't picture that. Try saying it another way.");chRender();return}const r=LS.aiDo(s,o);if(o.allowed)sfx(r.fx&&Object.values(r.fx).some(x=>x<0)?'tick':'win');else sfx('nope');chAfter(r)})}
 if(f.dataset.chform==='talk'&&CH.talk){const v=$('#ch-talkin').value.trim();const p=s.people.find(x=>x.id===CH.talk.pid);if(!v||!p||CH.talk.busy)return;
  p.chat=(p.chat||[]).concat({me:1,t:v.slice(0,160)}).slice(-10);const hist=p.chat.slice(0,-1);CH.talk.busy=1;sfx('pop');chRender();chScrollMsgs();
  CA.talk(s,p,hist,v).then(o=>{if(!CH.talk)return;CH.talk.busy=0;if(o){p.chat=p.chat.concat({t:o.reply}).slice(-10);LS.aiTalk(s,p.id,o.closeness);sfx(o.closeness<0?'nope':'sel')}else p.chat=p.chat.concat({t:'…'}).slice(-10);save();chRender();chScrollMsgs();const i=$('#ch-talkin');if(i)i.focus()})}}
function chScrollMsgs(){const m=$('#ch-msgs');if(m)m.scrollTop=m.scrollHeight}
function chRender(){const el=$('#chap');if(!el)return;const s=S.lsim.cur;let h;
 if(!s)h=chSetupView();else if(!s.alive)h=chEndView(s);
 else{const pe=LS.pending(s);
  h=`<div class="ch-head"><div><h2>${esc(s.name)}</h2><small>${LS.stage(s)} · ${esc(LS.BACKGROUNDS[s.bg].n)}</small></div><div class="ch-age2"><b>${s.age}</b><small>years old</small></div>${chAIBtn()}<button class="ghost ch-x" data-ch="close" aria-label="Close">Close</button></div>
  <div class="ch-stats">${['health','happy','smarts','social'].map(k=>chBar(k,s.st[k])).join('')}<div class="ch-cash"><span>Money</span><b class="${s.money<0?'neg':''}">${LS.money(s.money)}</b>${s.debt?`<small class="neg">owes ${LS.money(s.debt)}</small>`:''}</div></div>
  ${CH.res&&(CH.res.text||Object.keys(CH.res.fx||{}).length)?`<div class="ch-res">${CH.res.text?`<p>${esc(CH.res.text).replace(/\n/g,'<br>')}</p>`:''}${chFx(CH.res.fx)}</div>`:''}
  <div class="ch-tabs" role="tablist">${[['story','Story'],['do','Do'],['people','People'],['status','Status']].map(([k,n])=>`<button role="tab" aria-selected="${CH.tab===k}" class="${CH.tab===k?'on':'ghost'}" data-cht="${k}">${n}</button>`).join('')}</div>
  <div class="ch-body">${CH.tab==='story'?chStoryView(s):CH.tab==='do'?chDoView(s):CH.tab==='people'?chPeopleView(s):chStatusView(s)}</div>
  <div class="ch-foot"><button class="gold ch-next" data-ch="age" ${pe?'disabled':''}>Turn the page · age ${s.age+1}</button></div>
  ${pe?`<div class="ch-ev"><div class="ch-evc"><p class="ch-evt">${pe.menu?'':`<span class="ch-evage">Age ${s.age}${s.pending.id==='ai'?' · ✨ written for you':''}</span>`}<span class="tw">${esc(pe.text)}</span></p><div class="ch-evb">${pe.choices.map(c=>`<button class="${c.why?'ghost off':c.i===-1?'ghost':'gold'}" data-chc="${c.i}">${esc(c.t)}${c.why?`<small class="why">${esc(c.why)}</small>`:''}</button>`).join('')}</div></div></div>`:''}`}
 if(s&&s.alive&&CH.writing)h+=`<div class="ch-ev"><div class="ch-evc ch-wr"><p class="ch-evage">Age ${s.age}</p><div class="ch-quill" aria-hidden="true"><i></i><i></i><i></i></div><p><b>The storyteller is writing your year…</b></p><button class="ghost" data-ch="skipai">Skip</button></div></div>`;
 if(CH.talk&&s)h+=chTalkView(s);if(CH.panel)h+=chPanelView();if(CH.turn)h+=`<div class="ch-turn" aria-hidden="true"><div><small>${esc(LS.stage(s))}</small><b>Age ${s.age}</b></div></div>`;
 const keep=['ch-anyin','ch-talkin'].map(id=>{const n=document.getElementById(id);return n&&[id,n.value,document.activeElement===n]}).filter(Boolean);const scr=el.querySelector('.ch-body')?.scrollTop||0;
 el.innerHTML=`<div class="ch-box" data-stage="${s?(s.alive?LS.stage(s).toLowerCase().replace(/ /g,'-'):'end'):'setup'}">${h}</div>`;for(const[id,v,f]of keep){const n=document.getElementById(id);if(n&&!(id==='ch-talkin'&&CH.talk&&CH.talk.busy)){n.value=v;if(f&&!n.disabled)n.focus()}}const b=el.querySelector('.ch-body');if(b&&scr)b.scrollTop=scr;chMotion(el,s)}
function chAIBtn(){if(!CA||!CA.avail())return'';const st=CA.st,on=chAI();const lab=st==='downloading'?CA.pct+'%':on?(CA.busy?'✍️':'✨'):'✨';return`<button class="ghost ch-aib${on?' on':''}${CA.busy?' busy':''}" data-ch="ai" aria-label="AI storyteller" title="AI storyteller">${lab}</button>`}
/* typewriter for fresh text, flashes for stats, page turn on a new year */
function chMotion(el,s){if(RM)return;const ev=el.querySelector('.ch-evt .tw'),res=el.querySelector('.ch-res p');
 const key=s&&s.pending?s.age+':'+(s.pending.ctx&&s.pending.ctx.text||s.pending.id):'';if(ev&&key!==CH.evKey){CH.evKey=key;chType(ev)}
 if(res&&CH.res&&CH.typed!==CH.res){CH.typed=CH.res;chType(res)}
 const ls=el.querySelector('.ch-lifestory[data-new]');if(ls){ls.removeAttribute('data-new');chType(ls)}}
function chType(n){const full=n.textContent;if(full.length<4)return;let i=0;n.textContent='';n.classList.add('typing');const step=Math.max(1,Math.round(full.length/70));
 const t=setInterval(()=>{if(!n.isConnected){clearInterval(t);return}i+=step;n.textContent=full.slice(0,i);if(i>=full.length){clearInterval(t);n.classList.remove('typing')}},16)}
function chTalkView(s){const p=s.people.find(x=>x.id===CH.talk.pid);if(!p)return'';const first=p.n.split(' ')[0],M=p.chat||[];
 return`<div class="ch-ev"><div class="ch-evc ch-talk" role="dialog" aria-label="Talk with ${esc(first)}"><div class="ch-talkh"><div><b>${esc(p.n)}</b><small>${CHREL[p.k]||p.k} · ${p.age}</small></div><span class="ch-bond" title="Closeness"><i style="width:${p.bond}%"></i></span><button class="ghost ch-x" data-ch="talkx">Done</button></div>
 <div class="ch-msgs" id="ch-msgs">${M.length?M.map(m=>`<p class="${m.me?'me':'them'}">${esc(m.t)}</p>`).join(''):`<p class="mut" style="text-align:center">Say something to ${esc(first)}.</p>`}${CH.talk.busy?`<p class="them dots"><i></i><i></i><i></i></p>`:''}</div>
 <form class="ch-anyf" data-chform="talk"><input id="ch-talkin" maxlength="160" placeholder="Type a message…" ${CH.talk.busy?'disabled':''} aria-label="Your message"><button class="gold" ${CH.talk.busy?'disabled':''}>Send</button></form></div></div>`}
function chPanelView(){const st=CA.st,mb=(2019/1000).toFixed(1);let body;
 if(st==='downloading')body=`<p>Downloading the storyteller… <b>${CA.pct}%</b></p><div class="ch-bar big"><i style="width:${CA.pct}%;background:#c04fd8"></i></div><p class="mut">You can keep playing. Chapters uses its own writing until this finishes.</p><button class="ghost" data-ch="aicancel">Cancel</button>`;
 else if(st==='missing'||st==='off')body=`<p>The AI storyteller writes brand-new events for your life, lets you talk to the people in it, turns each year into a diary entry, lets you try anything you can type, and writes your life story at the end.</p><p class="mut">It runs entirely on this PC, with no internet needed after a one-time ${mb} GB download. Nothing you write is sent anywhere. Stories take a few seconds each, faster with a graphics card.</p>${CA.err?`<p class="bad">${esc(CA.err)}</p>`:''}<button class="gold" data-ch="aidl">Download the storyteller (${mb} GB)</button>`;
 else body=`<p><b>${st==='loaded'?'Ready':'Installed'}</b>${CA.gpu?` · running on ${CA.gpu==='cpu'||CA.gpu===false?'the processor':'the graphics card ('+esc(String(CA.gpu))+')'}`:''}</p>
  <label class="ch-tog"><input type="checkbox" data-chtog="1" ${S.set.chAI!==false?'checked':''}> Use the AI storyteller in Chapters</label>
  <p class="mut">New events, conversations, diary entries, “Try anything” and life stories are written on this PC. If it ever can't think of something, Chapters uses its built-in writing.</p><p class="mut" style="font-size:12px">Built with Llama (Llama 3.2 3B, Meta's Llama 3.2 Community License).</p>${CA.err?`<p class="bad">${esc(CA.err)}</p>`:''}<button class="ghost" data-ch="airemove">Remove the download</button>`;
 return`<div class="ch-ev"><div class="ch-evc ch-panel"><div class="ch-talkh"><div><b>✨ AI storyteller</b><small>Chapters only</small></div><button class="ghost ch-x" data-ch="panelx">Done</button></div>${body}</div></div>`}
function chAfter(r){CH.res=r;const s=S.lsim.cur;if(s&&!s.alive&&!s.gems){const sum=LS.summary(s);s.gems=Math.max(3,Math.min(15,3+Math.floor(sum.score/10)));addGems(s.gems);S.lsim.past.push({name:sum.name,age:sum.age,cause:sum.cause,job:sum.job,score:sum.score});socMoment('chap',`${sum.name} lived to ${sum.age} in Chapters (score ${sum.score})`,{});if(S.lsim.past.length>12)S.lsim.past.shift();inc('lives');sfx('win')}
 chRender();save()}
function chClick(e){const t=e.target.closest('button');if(!t)return;const d=t.dataset,s=S.lsim.cur;
 if(t.classList.contains('off')){const w=t.querySelector('.why');if(w){toast(w.textContent);sfx('nope')}return}
 if(d.ch==='close')return chClose();
 if(d.ch==='ai'){CH.panel=1;CA.refresh();return chRender()}
 if(d.ch==='panelx'){CH.panel=0;return chRender()}
 if(d.ch==='aidl'){CA.download().then(()=>{chRender();chPre()});return chRender()}
 if(d.ch==='aicancel'){CA.cancel();return}
 if(d.ch==='airemove'){if(confirm('Remove the AI storyteller download? You can download it again any time.'))CA.remove().then(chRender);return}
 if(d.ch==='talkx'){CH.talk=null;return chRender()}
 if(d.ch==='skipai'){CH.writing=0;return chRender()}
 if(d.chtalk){CH.talk={pid:d.chtalk,busy:0};chRender();chScrollMsgs();const i=$('#ch-talkin');if(i)i.focus();return}
 if(d.ch==='random'){chNewSetup();return chRender()}
 if(d.chs){const u=CH.setup;if(d.chs==='trait'){const k=d.v,i=u.traits.indexOf(k);if(i>=0)u.traits.splice(i,1);else{if(u.traits.length>=2)u.traits.shift();u.traits.push(k)}}else u[d.chs]=+d.v;sfx('sel');return chRender()}
 if(d.ch==='begin'){const u=CH.setup;if(u.traits.length!==2||!u.name.trim())return;S.lsim.cur=LS.newLife(u,(Math.random()*4294967295)>>>0);if(CA)CA.pre=null;CH.tab='story';CH.res=null;CH.setup=null;sfx('level');return chAfter(null)}
 if(d.ch==='again'){S.lsim.cur=null;CH.res=null;chNewSetup();return chRender()}
 if(!s||!s.alive)return;
 if(d.ch==='age'){const r=LS.ageUp(s);CH.openP=null;sfx(r.died?'thud':'tick');r.text=(r.lines||[]).join('\n')||r.text;if(s.alive)CH.tab='story';if(!RM&&s.alive){CH.turn=1;setTimeout(()=>{CH.turn=0;const t=$('#chap .ch-turn');if(t)t.remove()},950)}chAfter(r);chYearAI(s,r);return}
 if(d.cht){CH.tab=d.cht;return chRender()}
 if(d.cha){const r=LS.doAction(s,d.cha);sfx('pop');return chAfter(r)}
 if(d.chc!=null){const r=LS.choose(s,+d.chc);sfx('sel');return chAfter(r)}
 if(d.chp){CH.openP=CH.openP===d.chp?null:d.chp;return chRender()}
 if(d.chpa){const r=LS.doPerson(s,d.pid,d.chpa);sfx('pop');return chAfter(r)}}
addEventListener('keydown',e=>{if(e.key!=='Escape'||!CH.open)return;if(CH.talk||CH.panel){CH.talk=null;CH.panel=0;return chRender()}if(!(S.lsim.cur&&S.lsim.cur.pending))chClose()});
function chInput(e){if(e.target.dataset&&e.target.dataset.chtog){S.set.chAI=e.target.checked;save();if(chAI())chPre();return chRender()}if(e.target.id==='ch-name'&&CH.setup){CH.setup.name=e.target.value.slice(0,28);const b=$('#chap [data-ch="begin"]');if(b)b.disabled=CH.setup.traits.length!==2||!CH.setup.name.trim()}}
function chCard(){const c=S.lsim.cur;return`<div class="card chcard"><div><h3 style="margin:0">Chapters</h3><p class="mut" style="margin:4px 0 0">Live a whole other life, one year per page. Every choice gets written down, and old choices come back later.</p>${c?`<p style="margin:6px 0 0"><b>${esc(c.name)}</b>, ${c.alive?'age '+c.age:'life finished'}</p>`:''}</div><button class="gold" data-chap="1">${c&&c.alive?'Keep reading':'Start a life'}</button></div>`}

/* ================= state ================= */
const KEY='fable-project-save-v1';
function fresh(){return{v:2,tip:{used:{},n:0},t:Date.now(),cash:30,gems:10,name:'Tiff',look:{skin:1,hair:5,hs:1,shirt:3,ss:0,acc:0,g:0,bt:1,fh:0},pet:null,own:{},needs:{energy:90,hunger:80,fun:85,social:75},act:null,xp:{cook:0,handy:0,charm:0},lv:1,px:0,
 r:[{tables:2,menu:2,kitchen:0,decor:0,waiters:0}],ri:0,f:{list:[],cur:null,crew:0,sold:0},home:0,cnt:{},goals:[],ach:{},staff:{},friends:{},
 daily:{last:'',streak:0},spinDay:'',spins:0,gift:0,boost:0,seen:0,books:[],bookGemDay:'',bookGemN:0,draft:{t:'',a:'',g:0,r:5},set:{vol:.6,shuf:0,rep:1,sfx:1,svol:.7,d3:1},ideas:[],ideasIn:[],soc:{uid:'',code:'',friends:[],sent:{},moments:[],flips:[],homeH:null},deco:{table:0,floor:0,wall:0,show:0,ceil:0,own:{}},specials:[],gx:{lv:1,best:{},hi:0},chars:{},est:{list:[],stock:{},sk:{},mods:{},live:'',mig:0},hu:{tap:0,crit:0,help:0,spd:0,fz:0,taps:0,gig:0,gigs:[0]},vibe:null,life:{pref:2,p:null,kids:[],edu:{lv:0,prog:0,on:0},job:{k:-1,lv:0,xp:0,end:0},ms:[],cd:{}},lsim:{cur:null,past:[]},town:{er:null,n:0,day:'',fd:[],once:{},met:{},bag:{fl:0}}}}
function fix(d){const b=fresh();if(!d||typeof d!=='object')return b;for(const k in b)if(d[k]===undefined)d[k]=b[k];for(const k of['look','needs','xp','f','daily','draft','set','deco','gx','hu','life','lsim','soc','est','tip','town'])d[k]=Object.assign({},b[k],d[k]);{const t=d.town;if(!Array.isArray(t.fd))t.fd=[];for(const k of['once','met','bag'])if(!t[k]||typeof t[k]!=='object')t[k]={};t.bag.fl=t.bag.fl|0;t.n=t.n|0;for(const k in t.met)if(!t.met[k]||!(t.met[k].p>=0))delete t.met[k];const e=t.er;if(e&&(!(e.a>=0&&e.a<11)||e.b==null))t.er=null}if(!Array.isArray(d.est.list))d.est.list=[];if(!d.chars||typeof d.chars!=='object'||Array.isArray(d.chars))d.chars={};for(const i in d.chars)if(!d.chars[i]||typeof d.chars[i].n!=='string')delete d.chars[i];d.est.list=d.est.list.filter(p=>p&&p.id&&p.house&&p.house.tk);for(const p of d.est.list){if(!Array.isArray(p.furn))p.furn=[];for(const k of['wl','fc','wc'])if(!p[k]||typeof p[k]!=='object'||Array.isArray(p[k]))p[k]={};p.ex=Math.max(0,Math.min(5,p.ex|0))}for(const k of['stock','sk','mods'])if(!d.est[k]||typeof d.est[k]!=='object'||Array.isArray(d.est[k]))d.est[k]={};for(const i in d.est.mods){const m=d.est.mods[i];if(!m||typeof m!=='object'||!(m.w>0&&m.d>0)||typeof m.n!=='string')delete d.est.mods[i]}for(const k of['friends','moments','flips'])if(!Array.isArray(d.soc[k]))d.soc[k]=[];if(!d.soc.sent||typeof d.soc.sent!=='object')d.soc.sent={};d.soc.friends=d.soc.friends.filter(f=>f&&typeof f.uid==='string');if(!Array.isArray(d.r)||!d.r.length)d.r=b.r;if(!Array.isArray(d.books))d.books=[];if(!Array.isArray(d.specials))d.specials=[];if(!d.deco.own)d.deco.own={};if(!d.gx.best)d.gx.best={};if(!Array.isArray(d.lsim.past))d.lsim.past=[];if(d.lsim.cur&&(typeof d.lsim.cur!=='object'||!d.lsim.cur.st))d.lsim.cur=null;{const l=d.life,b0=b.life;l.edu=Object.assign({},b0.edu,l.edu);l.job=Object.assign({},b0.job,l.job);if(!Array.isArray(l.kids))l.kids=[];if(!Array.isArray(l.ms))l.ms=[];if(!l.cd||typeof l.cd!=='object')l.cd={}}d.r.forEach(r=>{if(!r.eq||typeof r.eq!=='object')r.eq={}});if(d.pet&&typeof d.pet==='object')d.pet=Object.assign({sp:'cat',br:0,pers:0,name:'Buddy',bond:0,hunger:80,clean:80,fun:80,tricks:0,tp:0,acc:0},d.pet);else d.pet=null;return d}
let S;
let SEATS=[],spawnT=1.5,wAcc=0,ev=null,evT=90,lifeT=150,dbRef=null,lastDb=0,tab='diner',board=null,sel=-1,busy=false,lastHud='',dispCash=0;

/* ================= derived ================= */
const val=x=>typeof x==='function'?x():x;
const slvl=k=>Math.floor(Math.sqrt(S.xp[k]/10));
const needXP=L=>Math.round(30*L**1.45);
const moodVal=()=>NEEDS.reduce((a,[k])=>a+S.needs[k],0)/4;
const moodMult=()=>{const m=moodVal();return m>=75?1.25:m>=45?1:m>=20?.75:.5};
const moodName=()=>{const m=moodVal();return m>=75?'Thriving':m>=45?'Doing fine':m>=20?'Stressed':'Miserable'};
const moodFace=()=>moodVal()>=45?'h':moodVal()>=20?'n':'s';
const boostOn=()=>S.boost>Date.now();
const gcount=k=>S.books.filter(b=>GENRES[b.g]&&GENRES[b.g][2]===k).length;
const gb=k=>gcount(k)*.04;
const bookMult=()=>1+.03*S.books.length+gb('all')*.5;
const incM=()=>moodMult()*(boostOn()?2:1)*bookMult()*decoMult()*(1+petBonus())*lifeMult();
const bon=role=>STAFF.reduce((a,s)=>{const o=S.staff[s.id];return a+(o&&s.role===role?RBON[s.r]*o.l:0)},0);
const R=()=>S.r[S.ri];
const theme=i=>THEMES[i%THEMES.length];
const rName=i=>theme(i).n+(DELUXE[Math.floor(i/THEMES.length)]??' '+(Math.floor(i/THEMES.length)+1));
const rMult=i=>6**i;
const menuOf=i=>theme(i).m.slice(0,S.r[i].menu).concat(S.specials);
const dishPrice=(i,j)=>{const n=S.r[i].menu,f=eqM('fridge',i);if(j<n)return PRICE[j]*rMult(i)*f;const sp=SPECS.find(x=>x.k===menuOf(i)[j]);return PRICE[n-1]*(sp?sp.m:2)*rMult(i)*f};
const scale=()=>Math.max(...S.r.map((r,i)=>dishPrice(i,r.menu-1)));
const homeF=()=>Math.max(.3,Math.max(.35,1-.07*S.home)*eHomeF());
const cookTime=(i,j)=>F[menuOf(i)[j]][1]/(1+.25*S.r[i].kitchen)/(1+.08*(S.r[i].counter||0))/eqM('grill',i)/(1+.05*slvl('cook'))/(1+bon('cook')+gb('cook'));
const patience=()=>22*eqM('juke')*(1+.15*R().decor)*(1+bon('serve')+gb('serve'))*(G?G.pat:1);
const spawnGap=()=>G?Math.max(.45,7/R().tables/(1+G.l*.07)):Math.max(.6,10/R().tables/(1+.12*R().decor)/eqM('neon'))/(ev&&ev.k==='rush'?2.5:1)/(S.buzz>Date.now()?1.7:1);
const workPow=()=>(1+.12*slvl('handy'))*(1+bon('build')+gb('build'));
const crewRate=()=>S.f.crew*.5*(1+bon('build')+gb('crew'));
function rRate(i){const r=S.r[i];if(!r.waiters)return 0;let p=0,c=0;for(let j=0;j<r.menu;j++){p+=dishPrice(i,j);c+=cookTime(i,j)}p/=r.menu;c/=r.menu;const seats=Math.min(r.tables,r.waiters*2.5);return seats/(5+c+4+5)*p*1.15*.6*eqM('till',i)}

/* ================= people (detailed, outlined) ================= */
const A_ACC=['','<g fill="none" stroke="#2b1630" stroke-width="1.1"><circle cx="16.5" cy="20" r="2.9"/><circle cx="23.5" cy="20" r="2.9"/><path d="M19.4 20h1.2"/></g>','<rect x="12.8" y="17.8" width="6.8" height="4.4" rx="1.8" fill="#1b1b22"/><rect x="20.4" y="17.8" width="6.8" height="4.4" rx="1.8" fill="#1b1b22"/><path d="M19.5 19.5h1" stroke="#1b1b22"/><path d="M14 19l2-1" stroke="#fff" stroke-width=".7"/>','<path d="M25 10l5.5-3.5v7zM25 10l-5 -3.5v7z" fill="#ff5a8a" stroke="#2b1630" stroke-width=".8" stroke-linejoin="round"/><circle cx="25" cy="10" r="1.6" fill="#e0306a" stroke="#2b1630" stroke-width=".6"/>','<path d="M9.5 16 Q10 6.5 20 6.5 Q30 6.5 30.5 16Z" fill="#e23d4b" stroke="#2b1630" stroke-width=".9"/><path d="M28 15 L37 16.5 L29 17.5Z" fill="#b82a38" stroke="#2b1630" stroke-width=".9"/>','<ellipse cx="18" cy="10" rx="11" ry="4" fill="#2b2b38" stroke="#2b1630" stroke-width=".8"/><circle cx="18" cy="6" r="1.3" fill="#2b2b38"/>','<path d="M9 20 Q9 5.5 20 5.5 Q31 5.5 31 20" stroke="#333" stroke-width="2" fill="none"/><rect x="7" y="17" width="4.5" height="7" rx="2" fill="#e23d4b" stroke="#2b1630" stroke-width=".8"/><rect x="28.5" y="17" width="4.5" height="7" rx="2" fill="#e23d4b" stroke="#2b1630" stroke-width=".8"/>','<g fill="#fff" stroke="#2b1630" stroke-width=".8"><rect x="13" y="6.5" width="14" height="5"/><circle cx="15" cy="4.5" r="4"/><circle cx="25" cy="4.5" r="4"/><circle cx="20" cy="3" r="4.5"/></g>','<path d="M12 10 L13 2.5 L16.5 6.5 L20 1.5 L23.5 6.5 L27 2.5 L28 10Z" fill="#ffc94a" stroke="#2b1630" stroke-width=".9" stroke-linejoin="round"/><circle cx="20" cy="6.5" r="1.2" fill="#e0402e"/>','<path d="M9 16 Q9 5 20 5 Q31 5 31 16Z" fill="#ffd34a" stroke="#2b1630" stroke-width="1"/><rect x="7.5" y="15" width="25" height="3" rx="1.5" fill="#f0b02a" stroke="#2b1630" stroke-width=".9"/><path d="M20 5v10" stroke="#f0b02a" stroke-width="1.4"/>',`<g><circle cx="10.5" cy="11" r="1.9" fill="#ff8fb0" stroke="#2b1630" stroke-width=".6"/><circle cx="10.5" cy="11" r=".6" fill="#ffd34a"/><circle cx="14.5" cy="8.6" r="1.9" fill="#fff" stroke="#2b1630" stroke-width=".6"/><circle cx="14.5" cy="8.6" r=".6" fill="#ffd34a"/><circle cx="20" cy="7.6" r="1.9" fill="#b77cff" stroke="#2b1630" stroke-width=".6"/><circle cx="20" cy="7.6" r=".6" fill="#ffd34a"/><circle cx="25.5" cy="8.6" r="1.9" fill="#fff" stroke="#2b1630" stroke-width=".6"/><circle cx="25.5" cy="8.6" r=".6" fill="#ffd34a"/><circle cx="29.5" cy="11" r="1.9" fill="#ff8fb0" stroke="#2b1630" stroke-width=".6"/><circle cx="29.5" cy="11" r=".6" fill="#ffd34a"/><path d="M12.5 10q2-1.4 4-1.6M23.5 8.4q2 .2 4 1.6" stroke="#3f9a48" stroke-width=".8" fill="none"/></g>`,`<path d="M9.5 14q0-9.8 10.5-9.8t10.5 9.8z" fill="#3d9bff" stroke="#2b1630" stroke-width="1.1"/><path d="M13 7v5M17 5.2v6.6M23 5.2v6.6M27 7v5" stroke="#fff" stroke-width=".6" opacity=".4"/><rect x="9" y="12.4" width="22" height="3.6" rx="1.6" fill="#2b7ad8" stroke="#2b1630" stroke-width="1.1"/><circle cx="20" cy="3.9" r="2.3" fill="#fff" stroke="#2b1630" stroke-width=".9"/>`,`<path d="M13 11.5q0-9 7-9t7 9z" fill="#b0743a" stroke="#2b1630" stroke-width="1.1"/><path d="M13.3 9.6h13.4" stroke="#6b3e1f" stroke-width="1.5"/><ellipse cx="20" cy="11.6" rx="15.5" ry="2.8" fill="#c8894a" stroke="#2b1630" stroke-width="1.1"/>`,`<circle cx="10.3" cy="24.4" r="2" fill="none" stroke="#ffc53d" stroke-width=".9"/><circle cx="29.7" cy="24.4" r="2" fill="none" stroke="#ffc53d" stroke-width=".9"/>`,`<path d="M9.6 13.4Q20 4.6 30.4 13.4" stroke="#2b1630" stroke-width="2.9" fill="none" stroke-linecap="round"/><path d="M9.6 13.4Q20 4.6 30.4 13.4" stroke="#ff4d63" stroke-width="1.9" fill="none" stroke-linecap="round"/>`,`<g fill="none" stroke="#c9a14a" stroke-width="1"><circle cx="16.2" cy="20" r="3.1"/><circle cx="23.8" cy="20" r="3.1"/><path d="M19.3 19.6q.7-.7 1.4 0M13.1 19.6l-2.6-.6M26.9 19.6l2.6-.6"/></g><g fill="#fff" opacity=".35"><circle cx="15.2" cy="19" r=".9"/><circle cx="22.8" cy="19" r=".9"/></g>`,`<path d="M13.5 27.2h13l-6.5 6.6z" fill="#e23d4b" stroke="#2b1630" stroke-width="1" stroke-linejoin="round"/><g fill="#fff"><circle cx="17" cy="28.6" r=".5"/><circle cx="20" cy="30.6" r=".5"/><circle cx="23" cy="28.6" r=".5"/></g>`,`<path d="M9.8 11.4 L11 2.8 L16.4 7.6z M30.2 11.4 L29 2.8 L23.6 7.6z" fill="#2b1630" stroke="#2b1630" stroke-width="1" stroke-linejoin="round"/><path d="M11.3 9 L11.9 5 L14.4 7.3z M28.7 9 L28.1 5 L25.6 7.3z" fill="#ff8fb0"/>`,`<ellipse cx="20" cy="2.6" rx="7.4" ry="1.9" fill="none" stroke="#fff6b0" stroke-width="2.6" opacity=".6"/><ellipse cx="20" cy="2.6" rx="7.4" ry="1.9" fill="none" stroke="#ffc53d" stroke-width="1.2"/>`,`<path d="M11 10.6q1-6.6 9-6.6t9 6.6z" fill="#e8d39a" stroke="#2b1630" stroke-width="1.1"/><path d="M7.4 12.6q12.6-4.4 25.2 0l-2.4-2.6q-10.2-2.6-20.4 0z" fill="#d8bf7c" stroke="#2b1630" stroke-width="1.1" stroke-linejoin="round"/><path d="M11.4 9.4q8.6-1.6 17.2 0" stroke="#7a5a2b" stroke-width="1"/>`];
const FACEHAIR=[null,
c=>`<path d="M18 38 Q19 46.5 30 47 Q41 46.5 42 38 Q40 44 30 44.5 Q20 44 18 38Z" fill="${c}" opacity=".28"/>`,
c=>`<path d="M24.5 40.6 Q27 38.4 30 39.8 Q33 38.4 35.5 40.6 Q33 41.6 30 41 Q27 41.6 24.5 40.6Z" fill="${c}" stroke="${INK}" stroke-width="1"/>`,
c=>`<path d="M17.5 36 Q18 47.5 30 48.5 Q42 47.5 42.5 36 Q40 43 34.5 42 Q30 40.5 25.5 42 Q20 43 17.5 36Z" fill="${c}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
c=>`<path d="M16.8 33 Q16.5 51.5 30 52 Q43.5 51.5 43.2 33 Q41 42 35 41.6 Q30 39.8 25 41.6 Q19 42 16.8 33Z" fill="${c}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M24 46q6 2.5 12 0" stroke="#fff" stroke-width="1" opacity=".25" fill="none"/>`,
c=>`<path d="M25 40.4 Q30 38.6 35 40.4 L34 41.4 Q30 40.4 26 41.4Z M26.5 44.5 Q30 50.5 33.5 44.5 Q30 46.5 26.5 44.5Z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`];
function person(l,o={}){
 const cl=(a,v)=>a[v]||(/^#[0-9a-f]{6}$/i.test(v)?v:a[0]),sk=cl(SKIN,l.skin),hc=cl(HAIR,l.hair),sc=cl(SHIRT,l.shirt),hs=l.hs|0,ss=l.ss|0,acc=l.acc|0,ey=typeof l.ey==='string'?cl(EYES,l.ey):l.ey>=0&&l.ey!=null?EYES[l.ey%EYES.length]:EYES[((l.skin|0)+(l.hair|0))%EYES.length],gd=l.g|0,bt=l.bt==null?1:l.bt|0,fh=l.fh|0;
 const pants=ss===2?'#3f63b8':ss===4||ss===7?'#2b2b38':ss===9?'#3a3a4a':'#45507a',lash=gd===1?!!l.lash:gd===0?true:hash(JSON.stringify(l)+'l')<.55||[1,2,5,7,11].includes(hs),shc=['#3a2430','#e05a8a','#ffffff','#3d9bff','#2b2b38','#ffc53d'][Math.floor(hash(JSON.stringify(l)+'s')*6)];
 const shoe=cx=>`<path d="M${cx-6.8} 103q0-7 6.8-7t6.8 7z" fill="${shc}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${cx-6.6} 102.6h13.2" stroke="#fff" stroke-width="1.6" opacity=".85"/><path d="M${cx-2.5} 98.6h4" stroke="${shc==='#ffffff'?INK:'#fff'}" stroke-width="1" opacity=".6"/>`;
 let back='',front='';
 const cap='<path d="M9.5 19 Q9 8 20 8 Q31 8 30.5 19 Q28 13 20 13 Q12 13 9.5 19Z"/>';
 if(hs===0)front=cap;
 if(hs===1){back='<path d="M9 18 Q7 34 12 36 L28 36 Q33 34 31 18Z"/>';front=cap}
 if(hs===2)front=cap+'<circle cx="20" cy="6" r="5"/>';
 if(hs===3)front='<circle cx="11" cy="14" r="4"/><circle cx="15" cy="9.5" r="4.5"/><circle cx="20" cy="8" r="5"/><circle cx="25" cy="9.5" r="4.5"/><circle cx="29" cy="14" r="4"/>';
 if(hs===4){back='<circle cx="20" cy="15" r="13"/>';front='<path d="M10 17 Q12 10 20 10 Q28 10 30 17 Q26 13 20 13 Q14 13 10 17Z"/>'}
 if(hs===5){back='<circle cx="7" cy="23" r="4.5"/><circle cx="33" cy="23" r="4.5"/>';front=cap}
 if(hs===6)front='<path d="M16.5 12 Q20 -2 23.5 12Z"/>';
 if(hs===7){back='<path d="M8.5 19 Q8 31 13 31 L27 31 Q32 31 31.5 19Z"/>';front='<path d="M9.5 20 Q9 8 20 8 Q31 8 30.5 20 L29 16 Q20 17 11 16Z"/>'}
 if(hs===8)front='<path d="M10.5 18 Q10 9.5 20 9.5 Q30 9.5 29.5 18 Q26 14 20 14 Q14 14 10.5 18Z" opacity=".85"/>';
 if(hs===9)front='<path d="M9.5 19 Q9 8 20 8 Q31 8 30.5 19 Q30 13 24 12.5 Q19 14 13 13 Q11 15 9.5 19Z"/><path d="M14 9.5 Q12 12 12.5 15" stroke-width=".8" fill="none"/>';
 if(hs===10)front='<path d="M10 18 Q9.5 9 20 8.5 Q30.5 9 30 18 Q28 12.5 20 12.5 Q12 12.5 10 18Z"/><path d="M10 18 Q10 14 11 13" stroke-width="0" />';
 if(hs===11){back='<path d="M8.5 18 Q7 40 10 44 L30 44 Q33 40 31.5 18Z"/>';front='<path d="M9.5 20 Q9 8 20 8 Q31 8 30.5 20 Q28 13 20 12.5 Q12 13 9.5 20Z"/>'}
 if(hs===12){back='<path d="M10 20 Q8 30 9 42M13 22 Q12 32 13 44M27 22 Q28 32 27 44M30 20 Q32 30 31 42" fill="none" stroke-width="2.6" stroke-linecap="round"/>';front=cap}
 if(hs===13){back='<path d="M9 18 Q6 30 8 40M12 20 Q11 32 12 42M28 20 Q29 32 28 42M31 18 Q34 30 32 40" fill="none" stroke-width="3.4" stroke-linecap="round"/>';front='<path d="M9.5 19 Q9 8 20 8 Q31 8 30.5 19 Q26 12 20 12 Q14 12 9.5 19Z"/>'}
 if(hs===14)front=cap+'<ellipse cx="20" cy="5.5" rx="4" ry="3"/>';
 if(hs===15)front='<path d="M9.5 19 Q8.5 7 20 7 Q31.5 7 30.5 19 Q29 11 20 10.5 Q11 11 9.5 19Z"/><path d="M13 10.5q6-2.5 14 0" stroke-width=".8" fill="none"/>';
 const hl=(hs===0||hs===1||hs===2||hs===5)?'<path d="M13.5 11.5 Q18 9 23 10" stroke="#fff" stroke-width="1.3" fill="none" opacity=".45" stroke-linecap="round"/><path d="M16.5 10q-3 3-4 7.5M22 9.2q-1.2 3-.6 5.5M26.5 9.6q1.6 2.6 1.6 5" stroke="#000" stroke-opacity=".2" stroke-width=".7" fill="none" stroke-linecap="round"/>':'';
 const limb=(d,c,w)=>`<path d="${d}" stroke="${INK}" stroke-width="${w+3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const legs=(ss===3||ss===10)?`<g class="lg1">${limb('M25 86v13',sk,6)}<ellipse cx="24" cy="101" rx="5.5" ry="3.4" fill="#e05a8a" stroke="${INK}" stroke-width="1.8"/></g><g class="lg2">${limb('M35 86v13',sk,6)}<ellipse cx="36" cy="101" rx="5.5" ry="3.4" fill="#e05a8a" stroke="${INK}" stroke-width="1.8"/></g>`
  :`<g class="lg1">${limb('M24.5 76v23',pants,7.5)}${shoe(23.5)}</g><g class="lg2">${limb('M35.5 76v23',pants,7.5)}${shoe(36.5)}</g>`;
 const pose=o.pose||'';
 const a1=pose==='cheer'?'M18 55 Q12 46 12 38':pose==='carry'?'M18 55 Q20 66 27 64':'M18 55 Q14 64 15 74';
 const a2=pose==='cheer'?'M42 55 Q48 46 48 38':pose==='carry'?'M42 55 Q40 66 33 64':pose==='wave'?'M42 55 Q50 48 50 38':'M42 55 Q46 64 45 74';
 const h1=pose==='cheer'?[12,37]:pose==='carry'?[27,64]:[15,75],h2=pose==='cheer'?[48,37]:pose==='carry'?[33,64]:pose==='wave'?[50,37]:[45,75];
 const ao=(([.9,1,1.14,1.08][bt]||1)-1)*13;const arms=`<g transform="translate(${-ao} 0)"><g class="arm1">${limb(a1,sc,6.5)}<circle cx="${h1[0]}" cy="${h1[1]}" r="3.6" fill="${sk}" stroke="${INK}" stroke-width="1.6"/></g></g><g transform="translate(${ao} 0)"><g class="arm2">${limb(a2,sc,6.5)}<circle cx="${h2[0]}" cy="${h2[1]}" r="3.6" fill="${sk}" stroke="${INK}" stroke-width="1.6"/></g></g>`;
 let torso=(ss===3||ss===10)?`<path d="M18.5 50 Q30 45.5 41.5 50 L47 88 Q30 93 13 88 Z" fill="${sc}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M15 84 Q30 89 45 84" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5"/>`
  :`<path d="M18.5 50 Q30 45.5 41.5 50 L43 79 Q30 83 17 79 Z" fill="${sc}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
 if(ss<=1||ss===6)torso+=`<path d="M25 48.6q5 4.6 10 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><path d="M20 52q-1 6 0 10" stroke="#fff" stroke-width="1.6" opacity=".3" fill="none" stroke-linecap="round"/>`;
 if(ss===1)torso+='<path d="M19 57h22M18.6 63h22.8M18.3 69h23.4M18 75h24" stroke="#fff" stroke-width="2.3" opacity=".7"/>';
 if(ss===2)torso+=`<path d="M22.5 60h15v19.5Q30 81 22.5 79.5z" fill="#3f63b8" stroke="${INK}" stroke-width="1.6"/><path d="M23.5 60 L21 50.5M36.5 60 L39 50.5" stroke="#3f63b8" stroke-width="3"/><circle cx="25" cy="62.5" r="1.3" fill="#ffd34a"/><circle cx="35" cy="62.5" r="1.3" fill="#ffd34a"/>`;
 if(ss===4)torso+=`<path d="M18.5 50 Q23 47.5 27 48 L26 82 Q20 81.5 17 79Z M41.5 50 Q37 47.5 33 48 L34 82 Q40 81.5 43 79Z" fill="#2b2b38" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 48l3 7 3-7" stroke="#fff" stroke-width="1.6" fill="none"/>`;
 if(ss===5)torso+=`<path d="M23 55h14v25H23z" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M24.5 55 Q30 49 35.5 55" stroke="#fff" stroke-width="2" fill="none"/><path d="M26 66h8" stroke="#e8d8e0" stroke-width="1.5"/>`;
 if(ss===6)torso+=`<path d="M20.5 49.5q9.5 8 19 0" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M27 54v7M33 54v7" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><circle cx="27" cy="61.5" r=".9" fill="#fff"/><circle cx="33" cy="61.5" r=".9" fill="#fff"/><path d="M22.5 68h15v7.5q-7.5 2.6-15 0z" fill="#000" opacity=".13" stroke="${INK}" stroke-width="1.1"/>`;
 if(ss===7)torso+=`<path d="M26 48 L30 60 L34 48 Z" fill="#fff" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 52.5l-2 3.3 2 13 2-13z" fill="#e23d4b" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M26 48 L24.5 56 L28 58M34 48 L35.5 56 L32 58" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="31.5" cy="71" r=".9" fill="${INK}"/><circle cx="31.5" cy="75.5" r=".9" fill="${INK}"/>`;
 if(ss===8)torso+=`<path d="M26 48.5 L30 55 L34 48.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M24 63l6-6 6 6-6 6z M24 75l6-6 6 6-6 6z" fill="#fff" opacity=".3"/><path d="M24 57l12 12M36 57l-12 12M24 69l12 12M36 69l-12 12" stroke="#fff" stroke-width=".7" opacity=".5"/>`;
 if(ss===9)torso+=`<path d="M18 76 Q30 80 42 76" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M25 49 Q30 53 35 49" stroke="#fff" stroke-width="2.4" fill="none"/><circle cx="24.5" cy="60" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.2"/><text x="24.5" y="62.6" font-size="7" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Lilita One,sans-serif">F</text><path d="M30 52v26" stroke="${INK}" stroke-width="1" stroke-dasharray="1.6 1.6" opacity=".6"/>`;
 if(ss===10)torso+=`<g fill="#fff" opacity=".75">${[[22,58],[35,61],[27,70],[39,74],[20,80],[31,84]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6"/><circle cx="${x}" cy="${y}" r=".7" fill="#ffd34a"/>`).join("")}</g>`;
 if(ss===11)torso+=`<path d="M22.5 49 Q30 58 37.5 49" fill="${sk}" stroke="${INK}" stroke-width="1.4"/><path d="M24.5 50 Q30 57.5 35.5 50" stroke="#ffc53d" stroke-width="1" fill="none"/><circle cx="30" cy="56.6" r="1.5" fill="#ff7ad9" stroke="${INK}" stroke-width=".8"/>`;
 torso+=`<path d="M36 48.6 Q40 49 41.5 50 L43 79 Q40 80.5 37 81 Z" fill="#000" opacity=".12"/>`;
 const bk=[.9,1,1.14,1.08][bt]||1;if(bk!==1){torso=`<g transform="translate(30 0) scale(${bk} 1) translate(-30 0)">${torso}</g>`}
 const m=o.mood||'h',sleep=o.sleep;
 const eyes=sleep?`<path d="M21 35q3.5 2.5 7 0M32 35q3.5 2.5 7 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`:
  `<g class="eye" style="animation-delay:-${(hash(JSON.stringify(l))*5).toFixed(2)}s"><ellipse cx="24.5" cy="34" rx="3.4" ry="4" fill="#fff" stroke="${INK}" stroke-width="1.3"/><circle cx="25" cy="34.6" r="2.4" fill="${ey}"/><circle cx="25" cy="34.6" r="1.1" fill="${INK}"/><circle cx="25.9" cy="33.3" r=".95" fill="#fff"/><ellipse cx="35.5" cy="34" rx="3.4" ry="4" fill="#fff" stroke="${INK}" stroke-width="1.3"/><circle cx="35" cy="34.6" r="2.4" fill="${ey}"/><circle cx="35" cy="34.6" r="1.1" fill="${INK}"/><circle cx="35.9" cy="33.3" r=".95" fill="#fff"/><path d="M20.9 31.6q3.6-3.2 7.3-.3M31.8 31.3q3.7-2.9 7.3.3" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>${lash?`<path d="M21.2 31.4l-1.9-1.3M22.6 30.3l-1.1-1.6M38.8 31.4l1.9-1.3M37.4 30.3l1.1-1.6" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`:''}</g>`;
 const brows=m==='s'?`<path d="M21 28.5l6 1.8M39 28.5l-6 1.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`:`<path d="M21.5 28.6q3-1.6 6 0M32.5 28.6q3-1.6 6 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
 const mouth=m==='h'?`<path d="M25.5 41.2 Q30 47.2 34.5 41.2 Z" fill="#8a2a3a" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M27.5 44.3q2.5 1.4 5 0" stroke="#ff8a9a" stroke-width="1.3" fill="none"/>`:m==='s'?`<path d="M26 44.5 Q30 40.5 34 44.5" stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`:m==='o'?`<ellipse cx="30" cy="43" rx="2.2" ry="2.6" fill="#8a2a3a" stroke="${INK}" stroke-width="1.4"/>`:`<path d="M26.5 43h7" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
 const held=o.hold?`<g transform="translate(22 52)">${o.hold}</g>`:'';
 const up=pose==='cheer'||pose==='wave';
 return `<svg viewBox="0 0 60 106" overflow="visible"><g class="bodyg">${legs}<g transform="translate(2 5.4) scale(1.4)" fill="${hc}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">${back}</g>${up?'':arms}<rect x="26" y="42" width="8" height="9" fill="${sk}"/><path d="M26 45h8v3h-8z" fill="#000" opacity=".12"/>${torso}${up?arms:''}<circle cx="16.4" cy="34.5" r="3.2" fill="${sk}" stroke="${INK}" stroke-width="1.6"/><path d="M15.6 33.4q1.4-.6 1.6 1.6" stroke="${INK}" stroke-width=".9" fill="none" opacity=".5"/><circle cx="43.6" cy="34.5" r="3.2" fill="${sk}" stroke="${INK}" stroke-width="1.6"/><path d="M44.4 33.4q-1.4-.6-1.6 1.6" stroke="${INK}" stroke-width=".9" fill="none" opacity=".5"/><ellipse cx="30" cy="32" rx="14" ry="14.6" fill="${sk}" stroke="${INK}" stroke-width="2"/><path d="M37 21.5 Q43 25 43.5 33" stroke="#000" stroke-width="2.5" fill="none" opacity=".07"/><g transform="translate(2 5.4) scale(1.4)" fill="${hc}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">${front}${hl}</g>${brows}${eyes}<path d="M29.4 37.2q1.8 1.9.1 3.1" stroke="${INK}" stroke-width="1.3" fill="none" opacity=".55" stroke-linecap="round"/><circle cx="29.2" cy="37.6" r=".7" fill="#fff" opacity=".6"/><ellipse cx="20.5" cy="40" rx="3" ry="1.7" fill="#ff7f9a" opacity=".45"/><ellipse cx="39.5" cy="40" rx="3" ry="1.7" fill="#ff7f9a" opacity=".45"/>${l.fr?`<g fill="#a5603a" opacity=".55"><circle cx="21" cy="38" r=".7"/><circle cx="23.5" cy="39.4" r=".6"/><circle cx="19.4" cy="39.8" r=".6"/><circle cx="39" cy="38" r=".7"/><circle cx="36.5" cy="39.4" r=".6"/><circle cx="40.6" cy="39.8" r=".6"/></g>`:''}${FACEHAIR[fh]?FACEHAIR[fh](hc):''}${mouth}<g transform="translate(2 5.4) scale(1.4)">${A_ACC[acc]||''}</g>${held}</g></svg>`;
}
const nest=(svg,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${svg.replace('<svg viewBox="0 0 60 106" overflow="visible">','<svg viewBox="0 0 60 106" width="60" height="106" overflow="visible">')}</g>`;

/* ================= particles ================= */
const FX=$('#fx'),fc=FX.getContext('2d');let PS=[],fxOn=false;
function fxSize(){const d=Math.min(2,devicePixelRatio||1);FX.width=innerWidth*d;FX.height=innerHeight*d;fc.setTransform(d,0,0,d,0,0)}
fxSize();addEventListener('resize',fxSize);
function fxRun(){if(fxOn)return;fxOn=true;let lt=performance.now();const f=now=>{const dt=Math.min(.05,(now-lt)/1000);lt=now;fc.clearRect(0,0,innerWidth,innerHeight);PS=PS.filter(p=>p.u(p,dt));for(const p of PS)p.d(p);if(PS.length)requestAnimationFrame(f);else{fxOn=false;fc.clearRect(0,0,innerWidth,innerHeight)}};requestAnimationFrame(f)}
const phys=(p,dt)=>{p.m+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g??600)*dt;p.vx*=.985;p.r+=dt*(p.vr??6);return p.m<p.l};
function star(p){const a=Math.max(0,1-p.m/p.l);fc.save();fc.globalAlpha=a;fc.translate(p.x,p.y);fc.rotate(p.r);fc.fillStyle=p.c;fc.strokeStyle=INK;fc.lineWidth=1.5;const s=p.s;fc.beginPath();for(let i=0;i<8;i++){const rr=i%2?s*.4:s;const an=i*Math.PI/4;fc.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}fc.closePath();fc.fill();fc.stroke();fc.restore()}
function conf(p){fc.save();fc.globalAlpha=Math.max(0,Math.min(1,(p.l-p.m)*2));fc.translate(p.x,p.y);fc.rotate(p.r);fc.scale(Math.cos(p.m*8),1);fc.fillStyle=p.c;fc.fillRect(-5,-3,10,6);fc.restore()}
function coinD(p){fc.save();fc.translate(p.x,p.y);fc.scale(Math.abs(Math.cos(p.m*10))*.6+.4,1);fc.beginPath();fc.arc(0,0,8,0,7);fc.fillStyle='#ffc53d';fc.fill();fc.lineWidth=2;fc.strokeStyle=INK;fc.stroke();fc.beginPath();fc.arc(0,0,4.5,0,7);fc.strokeStyle='#e09a1a';fc.lineWidth=1.5;fc.stroke();fc.restore()}
function dustD(p){const a=Math.max(0,1-p.m/p.l);fc.globalAlpha=a*.7;fc.beginPath();fc.arc(p.x,p.y,p.s*(1+p.m*2),0,7);fc.fillStyle=p.c;fc.fill();fc.globalAlpha=1}
function sparks(x,y,n,cols){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rnd(90,280);PS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,l:rnd(.5,.9),m:0,c:pick(cols),s:rnd(4,8),r:Math.random()*6,u:phys,d:star})}fxRun()}
function dust(x,y,n){if(RM)return;for(let i=0;i<n;i++)PS.push({x:x+rnd(-20,20),y:y+rnd(-6,6),vx:rnd(-50,50),vy:rnd(-60,-10),g:20,l:rnd(.5,.9),m:0,c:pick(['#fff','#e8dcc8','#d8c8b0']),s:rnd(4,9),r:0,u:phys,d:dustD});fxRun()}
function confetti(n=90){if(RM)return;const C=['#ff4d63','#ffc53d','#3d9bff','#1bb5a5','#b77cff','#ff8fb0'];for(let i=0;i<n;i++)PS.push({x:rnd(0,innerWidth),y:rnd(-80,-10),vx:rnd(-60,60),vy:rnd(60,220),g:120,l:rnd(2,3.4),m:0,c:pick(C),r:Math.random()*6,vr:rnd(-8,8),u:phys,d:conf});fxRun()}
function bumpEl(id){const c=$(id);c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}
function coinsTo(x,y,n){const t=$('#cashp').getBoundingClientRect(),tx=t.left+18,ty=t.top+t.height/2;if(RM){bumpEl('#cashp');return}
 for(let i=0;i<n;i++){const cx=x+rnd(-70,70),cy=y-rnd(60,160),sx=x+rnd(-10,10),sy=y+rnd(-10,10),L=rnd(.55,.85),dl=i*.05;
  PS.push({x:sx,y:sy,m:-dl,l:L,u:(p,dt)=>{p.m+=dt;if(p.m<0)return true;const k=Math.min(1,p.m/p.l),e=k*k;p.x=(1-e)**2*sx+2*(1-e)*e*cx+e*e*tx;p.y=(1-e)**2*sy+2*(1-e)*e*cy+e*e*ty;if(k>=1){bumpEl('#cashp');sfx('coin');return false}return true},d:p=>{if(p.m>=0)coinD(p)}})}fxRun()}
const center=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* ================= save ================= */
let lastBak=0,lastFile=0;
function save(force){S.t=Date.now();const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch(e){}
 if(force||Date.now()-lastBak>120000){lastBak=Date.now();try{const n=((+localStorage.getItem(KEY+'-bn')||0)+1)%3;localStorage.setItem(KEY+'-b'+n,j);localStorage.setItem(KEY+'-bn',n)}catch(e){}}
 if(window.fableDesktop&&window.fableDesktop.writeSave&&(force||Date.now()-lastFile>8000)){lastFile=Date.now();try{window.fableDesktop.writeSave(j)}catch(e){}}
 if(dbRef&&(force||Date.now()-lastDb>20000)){lastDb=Date.now();try{dbRef.set({state:j,t:S.t}).catch(()=>{})}catch(e){}}}
function loadLocal(){const c=[];const tryP=j=>{try{const d=j&&JSON.parse(j);if(d&&typeof d==='object'&&'cash' in d&&d.t)c.push(d)}catch(e){}};
 try{tryP(localStorage.getItem(KEY));for(let i=0;i<3;i++)tryP(localStorage.getItem(KEY+'-b'+i))}catch(e){}
 try{if(window.fableDesktop&&window.fableDesktop.readSave)tryP(window.fableDesktop.readSave())}catch(e){}
 c.sort((a,b)=>b.t-a.t);return c[0]||null}
/* ================= UI helpers ================= */
function toast(t){const d=document.createElement('div');d.innerHTML=t;$('#toast').append(d);setTimeout(()=>d.remove(),2800);while($('#toast').children.length>3)$('#toast').firstChild.remove()}
function floatAt(el,t,col){if(!el)return;const r=el.getBoundingClientRect();floatXY(r.left+r.width/2,r.top+r.height/3,t,col)}
function floatXY(x,y,t,col){const d=document.createElement('div');d.className='float';d.textContent=t;if(col)d.style.color=col;document.body.append(d);d.style.left=(x-d.offsetWidth/2)+'px';d.style.top=y+'px';setTimeout(()=>d.remove(),1100)}
let mq=[];
const INTRO={on:false,hold:false,menu:false,run:false,q:[],el:null};
function modal(html,btns=[{t:'Nice!'}]){if(INTRO.hold){INTRO.q.push([html,btns]);return}mq.push([html,btns]);if(mq.length===1)showM()}
function showM(){const[html,btns]=mq[0];sfx('open');$('#mbox').innerHTML=html+(btns.length?'<div class="mbtns">'+btns.map((b,i)=>`<button data-mb="${i}" class="${b.c||''}" ${b.dis?'disabled':''}>${b.t}</button>`).join('')+'</div>':'');$('#modal').hidden=false;
 $('#mbox').onclick=e=>{const b=e.target.closest('[data-mb]');if(!b)return;const f=btns[+b.dataset.mb].fn;closeM();if(f)f()}}
function closeM(){mq.shift();$('#modal').hidden=true;if(mq.length)showM()}

/* ================= economy ================= */
function earn(n){S.cash+=n;if(n>0)inc('earned',n)}
function addGems(n){S.gems+=n;bumpEl('#gemp');sfx('gem')}
function inc(k,a=1){S.cnt[k]=(S.cnt[k]||0)+a}
function addXP(a){S.px+=a*(1+gb('xp'));while(S.px>=needXP(S.lv)){S.px-=needXP(S.lv);S.lv++;sfx('level');const c=Math.round(scale()*6*Math.sqrt(S.lv)),g=5+Math.floor(S.lv/5)*5;earn(c);addGems(g);confetti();
 const un=S.lv===2?'<p>Random events now hit your restaurant.</p>':S.lv===3?'<p>VIP customers start showing up.</p>':S.lv===5?'<p>Food critics are in town.</p>':'';
 modal(`<div style="width:110px;margin:-6px auto 0">${person(S.look,{pose:'cheer'})}</div><h2>Level ${S.lv}!</h2><div class="big">+${fmt(c)}</div><p style="font-size:20px;font-weight:900">+${gem(g)}</p>${un}`)}}

/* ================= icons ================= */
const IC={
table:'<svg viewBox="0 0 48 48"><path d="M8 34l4-14M40 34l-4-14M24 28v14" stroke="#2b1630" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="24" cy="20" rx="19" ry="7" fill="#dff3ef" stroke="#2b1630" stroke-width="2.5"/><path d="M14 18q4-2 9-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="20" y="9" width="8" height="10" rx="2" fill="#ff4d63" stroke="#2b1630" stroke-width="2"/></svg>',
menu:'<svg viewBox="0 0 48 48"><rect x="8" y="6" width="32" height="38" rx="4" fill="#2f3b36" stroke="#8a5a34" stroke-width="4"/><path d="M15 16h18M15 23h12M15 30h16M15 37h9" stroke="#f4f1e6" stroke-width="2.5" stroke-linecap="round"/><circle cx="36" cy="10" r="6" fill="#ffc53d" stroke="#2b1630" stroke-width="2"/></svg>',
kitchen:'<svg viewBox="0 0 48 48"><path d="M16 12q3-4 0-8M24 12q3-4 0-8M32 12q3-4 0-8" stroke="#c9b8c4" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M7 20h34v12a10 10 0 0 1-10 10H17A10 10 0 0 1 7 32z" fill="#c9d3da" stroke="#2b1630" stroke-width="2.5"/><path d="M3 22h6M39 22h6" stroke="#2b1630" stroke-width="3.5" stroke-linecap="round"/><rect x="6" y="16" width="36" height="6" rx="3" fill="#ff4d63" stroke="#2b1630" stroke-width="2.5"/></svg>',
decor:'<svg viewBox="0 0 48 48"><path d="M24 30q-12-6-10-20 8 4 10 12 2-8 10-12 2 14-10 20z" fill="#6fcf4f" stroke="#2b1630" stroke-width="2.3" stroke-linejoin="round"/><path d="M13 30h22l-3 14H16z" fill="#e8964a" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><rect x="11" y="28" width="26" height="5" rx="2" fill="#d27a36" stroke="#2b1630" stroke-width="2"/></svg>',
waiter:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="38" rx="18" ry="5" fill="#c9d3da" stroke="#2b1630" stroke-width="2.5"/><path d="M10 37a14 14 0 0 1 28 0z" fill="#e8eef2" stroke="#2b1630" stroke-width="2.5"/><circle cx="24" cy="21" r="2.5" fill="#2b1630"/><path d="M14 8l10 5 10-5v10l-10-5-10 5z" fill="#ff4d63" stroke="#2b1630" stroke-width="2.2" stroke-linejoin="round"/></svg>',
crew:'<svg viewBox="0 0 48 48"><path d="M8 30q0-20 16-20t16 20z" fill="#ffd34a" stroke="#2b1630" stroke-width="2.5"/><rect x="5" y="29" width="38" height="6" rx="3" fill="#f0b02a" stroke="#2b1630" stroke-width="2.5"/><path d="M24 10v19M18 12l2 17M30 12l-2 17" stroke="#f0b02a" stroke-width="2.5"/></svg>',
bolt:'<svg viewBox="0 0 48 48"><path d="M27 3 9 27h13l-3 18 20-26H26z" fill="#ffc53d" stroke="#2b1630" stroke-width="2.8" stroke-linejoin="round"/></svg>',
glass:'<svg viewBox="0 0 48 48"><path d="M12 4h24M12 44h24" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><path d="M14 6q0 12 10 18Q14 30 14 42h20q0-12-10-18 10-6 10-18z" fill="#dff3ff" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 40q6-8 12 0z" fill="#ffc53d"/><path d="M19 12h10l-5 6z" fill="#ffc53d"/></svg>',
gemb:'<svg viewBox="0 0 48 48"><path d="M12 8h24l9 12-21 24L3 20z" fill="#3d9bff" stroke="#2b1630" stroke-width="2.8" stroke-linejoin="round"/><path d="M3 20h42M16 8l8 12 8-12M24 20v24" stroke="#2b1630" stroke-width="1.6" fill="none" opacity=".5"/><path d="M10 17l4-5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
serve:'<svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="9" fill="#fde0cc" stroke="#2b1630" stroke-width="2.5"/><path d="M8 44q0-14 16-14t16 14z" fill="#ff4d63" stroke="#2b1630" stroke-width="2.5"/></svg>',
dish:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="34" rx="20" ry="7" fill="#fff" stroke="#2b1630" stroke-width="2.5"/><path d="M10 31a14 12 0 0 1 28 0z" fill="#e8a045" stroke="#2b1630" stroke-width="2.5"/></svg>',
tip:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><circle cx="24" cy="24" r="12" fill="none" stroke="#e09a1a" stroke-width="2.5"/></svg>',
hammer:'<svg viewBox="0 0 48 48"><path d="M22 20 8 40" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/><path d="M14 10l14-4 10 10-8 6z" fill="#9aa4ad" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/></svg>',
house:'<svg viewBox="0 0 48 48"><path d="M8 22v20h32V22" fill="#ffd86e" stroke="#2b1630" stroke-width="2.5"/><path d="M3 24 24 6l21 18z" fill="#ff4d63" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><rect x="20" y="30" width="9" height="12" fill="#8a5a34" stroke="#2b1630" stroke-width="2"/></svg>',
heart:'<svg viewBox="0 0 48 48"><path d="M24 42S5 30 5 17a9.5 9.5 0 0 1 19-2 9.5 9.5 0 0 1 19 2c0 13-19 25-19 25z" fill="#ff6f91" stroke="#2b1630" stroke-width="2.8"/></svg>',
book:'<svg viewBox="0 0 48 48"><path d="M24 12Q14 6 4 9v30q10-3 20 3 10-6 20-3V9q-10-3-20 3z" fill="#fff" stroke="#2b1630" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 12v30" stroke="#2b1630" stroke-width="2"/><path d="M9 16q6-1 10 1M9 22q6-1 10 1M29 17q4-2 10-1M29 23q4-2 10-1" stroke="#c9b8c4" stroke-width="2"/></svg>',
paint:'<svg viewBox="0 0 48 48"><rect x="6" y="6" width="28" height="12" rx="4" fill="#ff8fb0" stroke="#2b1630" stroke-width="2.5"/><path d="M34 12h6v12H22v8" fill="none" stroke="#2b1630" stroke-width="2.5"/><rect x="18" y="32" width="8" height="12" rx="2" fill="#8a5a34" stroke="#2b1630" stroke-width="2.5"/></svg>'};

/* ================= diner ================= */
function ensureSeats(){SEATS.length=Math.min(SEATS.length,R().tables);while(SEATS.length<R().tables)SEATS.push({st:'empty',t:0})}
function buildSeats(){ensureSeats();$('#seats').innerHTML=SEATS.map((s,i)=>`<div class="seat" data-i="${i}" role="button" tabindex="0"><svg class="tb" viewBox="0 0 150 128"></svg><div class="who"></div><svg class="tb front" viewBox="0 0 150 128"></svg><div class="steam" hidden><i></i><i></i><i></i></div><div class="bub"></div><div class="pbar"><i></i></div><div class="lab"></div></div>`).join('');SEATS.forEach((s,i)=>{s.el=$('#seats').children[i];s.key=''});requestAnimationFrame(resetActors)}
function tPat(ts){const p=ts.pat;if(p==='ging')return '<path d="M38 20h74M38 36h74M38 52h74M38 68h74M44 14v76M62 14v76M80 14v76M98 14v76" stroke="#fff" stroke-width="7" opacity=".35"/>';if(p==='dots')return [[48,30],[70,24],[92,32],[58,50],[82,52],[104,48],[48,70],[72,72],[96,70]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".7"/>`).join('');if(p==='chrome')return '<path d="M30 28h90" stroke="#fff" stroke-width="5" opacity=".55"/><path d="M27 90V26q0-17 17-17h62q17 0 17 17v64" stroke="#c9d3da" stroke-width="5" fill="none"/>';if(p==='wicker')return '<path d="M36 22l80 60M36 42l56 42M60 16l56 42M36 62l26 20M86 16l30 22M116 22L36 82M116 42L60 84M92 16L36 58M116 62L88 84M62 16L36 36" stroke="#3f7a2a" stroke-width="2" opacity=".5"/>';if(p==='tuft')return '<path d="M50 20l24 18 24-18M50 56l24-18 24 18M50 56l24 18 24-18" stroke="#000" stroke-width="1.5" fill="none" opacity=".3"/>';if(p==='gold')return '<path d="M27 90V26q0-17 17-17h62q17 0 17 17v64" stroke="#fff6c8" stroke-width="4" fill="none"/><path d="M63 40l6-10 6 7 6-7 6 10z" fill="#fff" stroke="#2b1630" stroke-width="1.5"/>';return ''}
function boothBack(ts=tstyle()){const th=theme(S.ri);return `<path d="M26 92V26q0-18 18-18h62q18 0 18 18v66z" fill="${ts.bo||th.bo}" stroke="${INK}" stroke-width="3"/><path d="M36 86V30q0-12 12-12h54q12 0 12 12v56z" fill="#000" opacity=".1"/>${[[52,34],[75,34],[98,34],[63,54],[87,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#000" opacity=".22"/>`).join('')}<path d="M34 22q10-8 30-8" stroke="#fff" stroke-width="3" fill="none" opacity=".3" stroke-linecap="round"/>${tPat(ts)}`}
function boothFront(s,ts=tstyle()){const th=Object.assign({},theme(S.ri),ts.tp?{tp:ts.tp}:{}),dec=R().decor;const plate=s.st==='eat'?`<g transform="translate(56 56) scale(1.6)">${F[menuOf(S.ri)[s.item]][2]}</g>`:'';
 return `<ellipse cx="75" cy="118" rx="52" ry="7" fill="#000" opacity=".22"/><path d="M70 90h10v28H70z" fill="#9aa4ad" stroke="${INK}" stroke-width="2.5"/><ellipse cx="75" cy="118" rx="18" ry="4" fill="#9aa4ad" stroke="${INK}" stroke-width="2.5"/><rect x="12" y="76" width="126" height="20" rx="10" fill="${th.tp}" stroke="${INK}" stroke-width="3"/><rect x="12" y="88" width="126" height="8" rx="4" fill="#b8c3cb" stroke="${INK}" stroke-width="2.5"/><path d="M22 81h40" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
 <g transform="translate(18 60)"><rect width="9" height="17" rx="3" fill="#e23d4b" stroke="${INK}" stroke-width="1.8"/><rect x="2.5" y="-4" width="4" height="5" fill="#fff" stroke="${INK}" stroke-width="1.4"/></g><g transform="translate(30 66)"><rect width="10" height="11" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.8" opacity=".9"/><path d="M0 4h10" stroke="#c9b8c4" stroke-width="1.5"/></g>
 ${dec>=3?`<g transform="translate(116 52)"><path d="M4 24h10l-1.5-12h-7z" fill="#bfe6f7" stroke="${INK}" stroke-width="1.6"/><path d="M9 12q-4-8 0-14M9 12q5-6 2-12" stroke="#3f9a48" stroke-width="1.8" fill="none"/><circle cx="9" cy="-3" r="3.5" fill="#ff7fae" stroke="${INK}" stroke-width="1.3"/><circle cx="12" cy="0" r="2.6" fill="#ffd34a" stroke="${INK}" stroke-width="1.2"/></g>`:''}${plate}`}
function newCust(){const L=S.lv;let type='norm';const x=Math.random();
 if(L>=5&&x<.04)type='critic';else if(L>=3&&x<.12)type='vip';else if(x<.25)type='kid';else if(x<.35)type='reg';
 if(G&&G.mod[1]&&Math.random()<.45)type=G.mod[1];if(ev&&ev.k==='celeb'&&ev.n>0){type='vip';ev.n--}
 const l={skin:ri(5),hair:ri(HAIR.length),hs:ri(8),shirt:ri(SHIRT.length),ss:pick([0,0,0,1,3,4]),acc:0};
 if(type==='vip'){l.acc=8;l.ss=4}if(type==='critic'){l.acc=5;l.shirt=8}if(type==='kid')l.acc=4;if(type==='norm'&&Math.random()<.3)l.acc=pick([1,2,3,6]);
 return{type,l,name:type==='reg'?pick(REGULARS):'',id:Math.random()}}
function seatCust(s){const c=newCust();s.cust=c;s.st='arrive';s.t=0;s.q=1;s.at=1.2;const n=R().menu,spn=S.specials.length;s.item=spn&&Math.random()<.2?n+ri(spn):Math.min(n-1,Math.floor(n*Math.random()**.75));
 const pf=c.type==='kid'?.7:c.type==='vip'?.75:c.type==='critic'?.9:1;s.pf=pf;s.pm=s.pl=patience()*pf;
 if(tab==='diner')custWalkIn(s)}
function seatAct(s,who){let r=0;
 if(s.st==='wait'){s.q=Math.min(s.q,s.pl/s.pm);s.st='cook';s.hp=0;s.hand=0;s.t=0;s.dur=cookTime(S.ri,s.item);r=1}
 else if(s.st==='ready'){s.q=Math.min(s.q,s.pl/s.pm);s.st='eat';s.t=0;s.dur=4;r=1}
 else if(s.st==='pay'){if(tab==='diner')walkTo(who||ME,s);collect(s,true);return 1}
 if(r&&tab==='diner')walkTo(who||ME,s);return r}
function collect(s,tap){const c=s.cust;let p=dishPrice(S.ri,s.item)*incM()*(c.type==='kid'?.6:c.type==='vip'?1.5:1)*(ev&&ev.k==='happy'?2:1);
 let tip=tap?p*(.1+.4*s.q)*eqM('coffee')*(1+.06*slvl('charm')+bon('tips')+gb('tips')+gb('social')*.5)*(c.type==='vip'?3:1)*(ev&&ev.k==='tipjar'?3:1):0;
 earn(p+tip);if(G)gScore(s,tap);if(tap&&tab==='diner')sfx('cash');inc('served');inc('dish:'+menuOf(S.ri)[s.item]);S.xp.cook++;addXP(1);
 if(s.q>.7&&tap){inc('perfect');S.xp.charm+=.5}
 if(c.type==='vip'){inc('vip');if(Math.random()<.3){addGems(1);floatAt(s.el,'+1 gem','#9fd0ff')}}
 if(c.type==='critic'){if(s.q>.6){S.buzz=Date.now()+60000;toast('<b>Rave review!</b> Guests are pouring in for a minute.')}else toast('The critic was not impressed.')}
 if(c.type==='reg'){S.friends[c.name]=(S.friends[c.name]||0)+1;S.needs.social=Math.min(100,S.needs.social+8);if(S.friends[c.name]===1)toast(`<b>${esc(c.name)}</b> is now a regular. New friend!`)}
 if(tab==='diner'&&s.el){const[x,y]=center(s.el);coinsTo(x,y-20,tip>p*.3?6:3);if(s.q>.7&&tap)sparks(x,y-30,10,['#ffc53d','#fff','#ff8fb0']);floatAt(s.el,'+'+fmt(p+tip));custWalkOut(s,'h')}
 s.st='empty';s.cust=null;s.t=0}
function dinerTick(dt){if(ARR.on){if(G||tab!=='diner')arrStop();else{S.r.forEach((r,i)=>{const v=rRate(i)*incM()*dt;if(v)earn(v)});return}}if(G){if(tab!=='diner')return;if(gTick(dt))return}
 if(!SEATS.length)ensureSeats();
 spawnT-=dt;if(spawnT<=0){const e=SEATS.filter(s=>s.st==='empty');if(e.length)seatCust(pick(e));spawnT=spawnGap()*rnd(.6,1.4)}
 for(const s of SEATS){if(s.st==='empty')continue;s.t+=dt;
  if(s.st==='arrive'){if(s.t>=s.at||s.t>9){s.st='wait';s.t=0}continue}
  if(s.st==='angry'){if(s.t>1.4){if(tab==='diner')custWalkOut(s,'s');s.st='empty';s.cust=null}continue}
  if(s.st==='wait'||s.st==='ready'){s.pl-=dt*(WK.on?.4:1);if(s.pl<=0){s.st='angry';s.t=0;inc('lost');if(tab==='diner')sfx('angry');if(G){G.combo=0;G.lost++;G.score=Math.max(0,G.score-50);updG()}}}
  else if(s.st==='cook'&&s.t>=s.dur&&(!s.hand||s.t>=90&&CK.s!==s)){s.st='ready';s.hand=0;s.pm=s.pl=patience()*s.pf;s.t=0}
  else if(s.st==='eat'&&s.t>=s.dur){s.st='pay';s.t=0}
  else if(s.st==='pay'&&s.t>=12)collect(s,false)}
 const w=G?0:R().waiters;if(w){wAcc+=dt*w/1.6;while(wAcc>=1){wAcc--;const c=SEATS.filter(s=>s.st==='wait'||(s.st==='ready'&&!s.hand)||(s.st==='pay'&&s.t>1.2));if(!c.length){wAcc=0;break}c.sort((a,b)=>(a.st==='pay'?50:a.pl)-(b.st==='pay'?50:b.pl));seatAct(c[0],WAIT.length?WAIT[ri(WAIT.length)]:null)}}
 S.r.forEach((r,i)=>{if(i!==S.ri){const v=rRate(i)*incM()*dt;if(v)earn(v)}});
 if(ev){ev.t-=dt;if(ev.t<=0)ev=null}else if(S.lv>=2&&!G){evT-=dt;if(evT<=0){evT=rnd(80,170);startEvent()}}}
const EVS=[['rush','Rush hour! Customers are flooding in',35],['happy','Happy hour! Every dish sells for double',30],['tipjar','Generous crowd! Tips are tripled',35],['celeb','Celebrity sighting! VIPs are on their way',40]];
function startEvent(){const e=pick(EVS);ev={k:e[0],txt:e[1],t:e[2],d:e[2],n:4};toast('<b>'+e[1]+'</b>');if(tab==='diner')confetti(40)}
function updSeats(){for(const s of SEATS){if(!s.el)continue;const low=(s.st==='wait'||s.st==='ready')&&s.pl/s.pm<.35;const vis=s.cust&&s.st!=='arrive';const key=s.st+(s.cust?s.cust.id+'-'+s.item:'')+low;
  if(key!==s.key){const was=s.key||'';s.key=key;const tbs=s.el.querySelectorAll('svg.tb');if(!tbs[0].innerHTML)tbs[0].innerHTML=boothBack();tbs[1].innerHTML=boothFront(s);
   const who=s.el.querySelector('.who');if(vis){const m=s.st==='angry'?'s':s.st==='pay'?'h':low?'s':s.st==='eat'?'o':'h';who.innerHTML=person(s.cust.l,{mood:m});who.style.transform=`scale(${s.cust.type==='kid'?.82:1})`;if(s.st==='wait'&&!was.startsWith('wait')){who.classList.remove('sitin');void who.offsetWidth;who.classList.add('sitin')}}else who.innerHTML='';
   const ds=s.cust?menuOf(S.ri)[s.item]:'';
   s.el.querySelector('.bub').innerHTML=s.st==='wait'||s.st==='ready'?food(ds):s.st==='cook'?food(ds,'opacity:.35'):s.st==='pay'?COIN:'';
   s.el.querySelector('.steam').hidden=!(s.st==='eat'||s.st==='ready');
   const L={empty:'Open table',arrive:'Seating…',wait:'Take order',cook:'Cooking…',ready:'Serve!',eat:'Eating…',pay:'Collect!',angry:'Left upset'};
   s.el.querySelector('.lab').textContent=L[s.st]+(s.st==='wait'&&ds?' · '+F[ds][0]:'');
   s.el.className='seat'+(s.st==='empty'||s.st==='arrive'?' emp':'')+(['wait','ready','pay'].includes(s.st)?' go':'')+(s.st==='angry'?' angry':'');
   let tg=s.el.querySelector('.tag');const tt=vis?{vip:'VIP',critic:'Critic',kid:'Kid',reg:s.cust.name}[s.cust.type]:'';
   if(tt){if(!tg){tg=document.createElement('span');s.el.append(tg)}tg.className='tag '+s.cust.type;tg.textContent=tt}else if(tg)tg.remove()}
  const b=s.el.querySelector('.pbar');const f=s.st==='wait'||s.st==='ready'?s.pl/s.pm:s.st==='cook'||s.st==='eat'?s.t/s.dur:0;
  b.firstChild.style.width=Math.max(0,Math.min(1,f))*100+'%';b.className='pbar'+(low?' low':'');b.style.visibility=f?'':'hidden'}
 const ready=SEATS.filter(s=>s.st==='ready').slice(0,3).map(s=>menuOf(S.ri)[s.item]).join();const pl=$('#plates');if(pl.dataset.k!==ready){pl.dataset.k=ready;pl.innerHTML=ready?ready.split(',').map(k=>food(k)).join(''):''}}
/* actors */
let ME=null,WAIT=[];
function mkActor(look,o={}){const a=document.createElement('div');a.className='actor';a.innerHTML=`<div class="shadow"></div><div class="fl">${person(look,o)}</div>`;$('#actors').append(a);a._x=0;a._y=0;return a}
function place(a,x,y){a.style.transition='none';a.style.transform=`translate(${x}px,${y}px)`;a._x=x;a._y=y;void a.offsetWidth}
function move(a,x,y,speed=260){return new Promise(res=>{const d=Math.hypot(x-a._x,y-a._y);if(d<2||RM){place(a,x,y);res();return}const t=d/speed;a.classList.toggle('left',x<a._x-1);a.classList.add('walk');a.style.transition=`transform ${t}s linear`;a.style.transform=`translate(${x}px,${y}px)`;a._x=x;a._y=y;clearTimeout(a._tm);a._tm=setTimeout(()=>{a.classList.remove('walk');res()},t*1000)})}
const aisleY=-8,doorX=22;
function seatXY(s){const fl=$('.floor'),sr=s.el.getBoundingClientRect(),fr=fl.getBoundingClientRect();return[sr.left-fr.left+sr.width/2-25,sr.top-fr.top+8]}
function resetActors(){const A=$('#actors');if(!A||tab!=='diner')return;A.innerHTML='';const W=$('.floor').clientWidth;
 ME=mkActor(S.look);place(ME,W-70,aisleY);ME.home=[W-70,aisleY];
 WAIT=[];const n=Math.min(3,R().waiters);const st=STAFF.filter(x=>S.staff[x.id]&&x.role==='serve');for(let i=0;i<n;i++){const lk=st[i]?st[i].l:{skin:(i*2+1)%5,hair:(i*3)%9,hs:i%4,shirt:8,ss:5,acc:0};const a=mkActor(Object.assign({},lk,{ss:5}));const hx=W-130-i*56;place(a,hx,aisleY);a.home=[hx,aisleY];WAIT.push(a)}}
async function walkTo(a,s){if(D3.ok){const i=SEATS.indexOf(s);Diner3D.task(a&&WAIT.includes(a)?WAIT.indexOf(a):'me',i,s.st==='cook'?'order':s.st==='eat'?'serve':'pay');return}if(!a||!s.el||!a.isConnected)return;const[x,y]=seatXY(s);clearTimeout(a._back);a.classList.remove('hop');await move(a,x+(a===ME?-36:36),y+16,560);a.classList.add('hop');a._back=setTimeout(async()=>{a.classList.remove('hop');await move(a,a.home[0],a.home[1],300)},1700)}
async function custWalkIn(s){if(D3.ok){s.at=99;sfx('door');Diner3D.arrive(SEATS.indexOf(s),s.cust,()=>{if(s.st==='arrive')s.at=0});return}if(!s.el||!$('#actors'))return;const a=mkActor(s.cust.l,{mood:'h'});if(s.cust.type==='kid')a.querySelector('.fl').style.scale='.82';place(a,doorX,-90);const[x,y]=seatXY(s);s.at=99;sfx('door');
 await move(a,doorX,aisleY,220);await move(a,x,aisleY,300);await move(a,x,y,260);a.remove();if(s.st==='arrive')s.at=0}
async function custWalkOut(s,m){if(D3.ok){Diner3D.leave(SEATS.indexOf(s),s.cust,m);return}if(!s.el||!$('#actors')||!s.cust)return;const[x,y]=seatXY(s);const a=mkActor(s.cust.l,{mood:m});if(s.cust.type==='kid')a.querySelector('.fl').style.scale='.82';place(a,x,y);
 await move(a,x,aisleY,260);await move(a,doorX,aisleY,300);await move(a,doorX,-90,220);a.remove()}

/* ================= diner 3D view ================= */
/* The 2.5D restaurant (web/diner3d.js) draws the room; the seat buttons stay as DOM overlays
   pinned above each table, so tapping, bubbles and labels work exactly as before. */
const D3={ok:false,fail:false,raf:0,lt:0,want:()=>S.set.d3!==0&&!D3.fail&&!!window.WebGLRenderingContext&&!!window.Diner3D};
function needThree(cb){if(window.THREE)return cb();const prev=NK.cb;loadThree(()=>{if(prev)try{prev()}catch(e){}cb()})}
function d3Staff(){const n=Math.min(3,R().waiters);const st=STAFF.filter(x=>S.staff[x.id]&&x.role==='serve');return Array.from({length:n},(_,i)=>st[i]?Object.assign({},st[i].l,{ss:5,acc:0}):{skin:(i*2+1)%5,hair:(i*3)%9,hs:i%4,shirt:8,ss:5,acc:0})}
function d3Start(){if(D3.ok||INTRO.on||!D3.want())return;if(!window.THREE){needThree(d3Start);return}const host=$('#diner');
 try{Diner3D.init(host,{pal:()=>({skin:SKIN,hair:HAIR,shirt:SHIRT,eyes:EYES}),seats:()=>SEATS,dish:i=>{const s=SEATS[i];return s&&s.cust?menuOf(S.ri)[s.item]:null},reduced:()=>RM,night:()=>timeOfDay().night,
  staffLooks:d3Staff,playerLook:()=>S.look,accent:()=>theme(S.ri).w,layout:()=>R().lay,tableStyle:()=>tstyle(),decoKey:()=>[S.deco.table,R().waiters,JSON.stringify(S.look),meMi(),meReady()].join('|'),playerModel:()=>meReady()?meMi():-1,charShadows:true})}
 catch(e){console.warn('3D view off:',e);D3.fail=true;return}
 D3.ok=true;mcLoad();host.classList.add('d3on');d3Sync();if(window.FABLE_MODELS&&FABLE_MODELS.people&&FABLE_MODELS.people.length)Diner3D.loadModels(FABLE_MODELS.people,ok=>{if(ok&&D3.ok){Diner3D.rebuild();d3Sync()}});D3.lt=performance.now();cancelAnimationFrame(D3.raf);D3.raf=requestAnimationFrame(d3Frame)}
function d3Stop(){if(!D3.ok)return;arrStop();if(WK.on)wkStop();D3.ok=false;cancelAnimationFrame(D3.raf);Diner3D.dispose();$('#diner').classList.remove('d3on');$('#seats').querySelectorAll('.seat').forEach(e=>{e.style.cssText=''});buildSeats();updSeats()}
function d3Sync(){if(!D3.ok||ARR.on)return;const th=Object.assign({},theme(S.ri),{n:theme(S.ri).n});Diner3D.setVenue(S.ri,th,R().tables);Diner3D.S.resize();d3Pin(true)}
function d3Pin(force){const D=Diner3D.S;if(!D)return;const w=$('#diner').clientWidth,ppu=w/(D.cam.right-D.cam.left);const bw=Math.round(Math.max(64,Math.min(130,ppu*1.75))),bh=Math.round(bw*1.3);
 $('#diner').classList.toggle('d3sm',bw<92);SEATS.forEach((s,i)=>{if(!s.el)return;const a=Diner3D.anchor(i,.8);if(!a){s.el.style.display='none';return}const x=Math.round(a[0]-bw/2),y=Math.round(a[1]-bh+bw*.32);
  if(force||s.el._x!==x||s.el._y!==y){s.el._x=x;s.el._y=y;s.el.style.cssText=`display:block;left:${x}px;top:${y}px;width:${bw}px;height:${bh}px;z-index:${10+Math.round(a[1])}`}})}
function d3Frame(now){D3.raf=requestAnimationFrame(d3Frame);const dt=Math.min(.05,(now-D3.lt)/1000);D3.lt=now;if(!D3.ok)return;
 if(WK.on)wkTick(dt);const D=Diner3D.S;if(!D)return;SEATS.forEach((s,i)=>{if(s.cust&&s.st!=='arrive'&&s.st!=='angry'&&s.st!=='empty'&&!D.seated[i])Diner3D.seatNow(i,s.cust)});
 if(tab!=='diner'||document.hidden||TW.el){Diner3D.frame(dt,true);return}
 const w=$('#diner').clientWidth;if(w!==D3.w){D3.w=w;D.resize();d3Pin(true)}Diner3D.frame(dt);d3Pin(false)}
/* ---- arrange a maxed-out restaurant: drag tables and decorations (3D view). Saved per restaurant in S.r[i].lay ---- */
const ARR={on:false,a:null,undo:[],msg:'',i:0};
const arrMax=r=>r.tables>=8&&r.menu>=7;
function arrBar(){let c=$('#arrbar');if(!c){c=document.createElement('div');c.id='arrbar';c.className='arrbar';$('#diner').after(c);
  c.addEventListener('click',e=>{const b=e.target.closest('[data-arr]');if(!b)return;const k=b.dataset.arr,A=ARR.a;
   if(k==='go')arrGo();else if(!A)return;else if(k==='done'){arrStop();sfx('done');renderDiner()}else if(k==='next'){ARR.msg='';A.next();sfx('tap')}
   else if(k==='undo'){const l=ARR.undo.pop();if(l){ARR.msg='';A.load(l);arrSave();sfx('swish')}}
   else if(k==='reset'){if(!Object.keys(A.lay()).length)return;ARR.undo.push(A.lay());ARR.msg='Back to the original layout.';A.load({});arrSave();sfx('swish')}
   else if(ARRD[k]&&A.sel)arrNudge(...ARRD[k])})}
 const r=R();c.hidden=!D3.want()||!!G||WK.on;if(c.hidden)return;c.classList.toggle('on',ARR.on);
 let h;if(ARR.on){const A=ARR.a,m=A&&A.sel;h=`<div class="arr-t" aria-live="polite"><b>${m?esc(m.n):'Move your furniture'}</b><small class="${A&&A.why||ARR.bad?'bad':''}">${esc(A&&A.why||ARR.msg||(m?'Drag it, or use the arrows.':'Drag any table or decoration. Counters stay put.'))}</small></div>
  <div class="arr-p"${m?'':' hidden'}>${[['l','Left','M15 5l-7 7 7 7'],['u','Back','M5 15l7-7 7 7'],['d','Forward','M5 9l7 7 7-7'],['r','Right','M9 5l7 7-7 7']].map(q=>`<button class="ghost" data-arr="${q[0]}" aria-label="Move ${q[1].toLowerCase()}"><svg viewBox="0 0 24 24" width="22" height="22"><path d="${q[2]}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>
  <div class="arr-b"><button class="ghost" data-arr="next">Next piece</button><button class="ghost" data-arr="undo"${ARR.undo.length?'':' disabled'}>Undo</button><button class="ghost" data-arr="reset">Reset</button><button class="gold" data-arr="done">Done</button></div>`}
 else if(arrMax(r))h=`<div class="arr-t"><b>Your room, your layout</b><small>Move the tables and decorations wherever you like.</small></div><button class="gold" data-arr="go">Move furniture</button>`;
 else h=`<div class="arr-t"><b>Move furniture</b><small>Unlocks with every table and dish: ${Math.min(8,r.tables)} of 8 tables, ${Math.min(7,r.menu)} of 7 dishes.</small><div class="mg-bar"><i style="width:${Math.round((Math.min(8,r.tables)+Math.min(7,r.menu))/15*100)}%"></i></div></div>`;
 if(c._h!==h){const f=c.contains(document.activeElement)&&document.activeElement.dataset.arr;c._h=h;c.innerHTML=h;if(f){const b=c.querySelector(`[data-arr="${f}"]`);if(b)b.focus({preventScroll:true})}}}
const ARRD={l:[-.25,0],r:[.25,0],u:[0,-.25],d:[0,.25]};
function arrSave(){R().lay=ARR.a.lay();save();arrBar()}
function arrNudge(dx,dz){const A=ARR.a,m=A&&A.sel;if(!m||A.drag)return;const b=A.lay(),w=A.move(m,m.x+dx,m.z+dz);ARR.bad=!!w;ARR.msg=w||'';if(w)sfx('bad');else{ARR.undo.push(b);sfx('tap')}arrSave()}
function arrGo(){if(ARR.on||!D3.ok||G||WK.on||!arrMax(R()))return;d3Sync();ARR.undo=[];ARR.msg='';ARR.bad=false;let b0=null;
 const a=Diner3D.arrange.start((A,ev)=>{ARR.a=A;if(ev&&ev.bad){ARR.msg=ev.bad+', so it went back.';ARR.bad=true;sfx('bad')}else if(ev){ARR.msg='';ARR.bad=false;ARR.undo.push(b0);arrSave();sfx('thud')}else if(A.drag){if(!A.drag.s){A.drag.s=1;b0=A.lay()}ARR.msg='';ARR.bad=false}arrBar()});
 if(!a)return;ARR.a=a;ARR.on=true;$('#diner').classList.add('d3arr');arrBar();Diner3D.S.resize();sfx('open')}
function arrStop(){if(!ARR.on)return;ARR.on=false;ARR.a=null;$('#diner').classList.remove('d3arr');if(Diner3D.S)Diner3D.arrange.stop();for(const s of SEATS)if(s.st==='arrive')s.at=0;arrBar();if(D3.ok)d3Sync()}
addEventListener('keydown',e=>{if(!ARR.on||tab!=='diner'||$('#modal')&&!$('#modal').hidden)return;const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(k&&ARR.a&&ARR.a.sel){e.preventDefault();arrNudge(...ARRD[k])}else if(e.key==='Escape'){arrStop();renderDiner()}});
addEventListener('resize',()=>{if(D3.ok){Diner3D.S.resize();d3Pin(true)}});
$('#seats').addEventListener('pointerdown',e=>{const el=e.target.closest('.seat');if(!el)return;const s=SEATS[+el.dataset.i];const was=s&&s.st;if(s&&seatAct(s)){if(was==='wait'&&ck2dWant(s))setTimeout(()=>ckOpen(s),120);if(was==='wait')sfx('order');else if(was==='ready')sfx('serve');S.xp.charm+=.05;const[x,y]=center(el);sparks(x,y-30,5,['#fff','#ffc53d']);updSeats()}});

/* tap your name in the top bar to rename */
function renameMe(){modal(`<h2>What should we call you?</h2><p class="mut">This name shows on your restaurants, your life story and everywhere else.</p><input id="rnm" class="rnm" maxlength="18" autocomplete="off" value="${esc(S.name)}" aria-label="Your name">`,[{t:'Cancel'},{t:'Save name',c:'gold',fn:()=>{}}]);
 setTimeout(()=>{const i=$('#rnm');if(!i)return;i.focus();i.select();const b=$('#mbox [data-mb="1"]');const go=()=>{const v=i.value.trim().replace(/\s+/g,' ').slice(0,18);if(v){S.name=v;save();hud();if(tab==='diner')renderDiner();toast(`Hi, <b>${esc(v)}</b>!`)}};b.addEventListener('click',go,{capture:true});i.addEventListener('keydown',e=>{if(e.key==='Enter'){go();closeM()}})},30)}
$('#hname').setAttribute('role','button');$('#hname').tabIndex=0;$('#hname').title='Tap to change your name';$('#hname').addEventListener('click',renameMe);$('#hname').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();renameMe()}});
$('#seats').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('.seat');if(!el)return;e.preventDefault();const s=SEATS[+el.dataset.i];const was=s&&s.st;if(s&&seatAct(s)){updSeats();if(was==='wait'&&ck2dWant(s))ckOpen(s)}});
function timeOfDay(){const hr=new Date().getHours()+new Date().getMinutes()/60;const night=hr<6.5||hr>=20,dusk=!night&&(hr>=17.5||hr<8);return{night,dusk}}
function skySVG(w=400,h=60){const{night,dusk}=timeOfDay();
 const top=night?'#1a1f4a':dusk?'#ff9a76':'#6cc4f0',bot=night?'#3a2f6a':dusk?'#ffd27a':'#d8f1ff';
 let g=`<defs><linearGradient id="skg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#skg)"/>`;
 if(night)for(let i=0;i<24;i++)g+=`<circle cx="${(hash('s'+i)*w).toFixed(1)}" cy="${(hash('y'+i)*h*.6).toFixed(1)}" r="${hash('r'+i)>.8?1.6:.9}" fill="#fff" opacity=".85"/>`;
 g+=night?`<circle cx="${w*.62}" cy="16" r="9" fill="#fff6d0"/><circle cx="${w*.62+4}" cy="13" r="8" fill="${top}"/>`:`<circle cx="${w*.62}" cy="${dusk?40:16}" r="11" fill="#fff6b0" stroke="#ffd34a" stroke-width="3"/>`;
 let x=0,i=0;while(x<w){const bw=20+hash('b'+i)*34,bh=14+hash('h'+i)*30;g+=`<rect x="${x.toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${night?'#2a2550':dusk?'#c9707a':'#9db3c4'}"/>`;if(night)for(let k=0;k<3;k++)if(hash(i+'w'+k)>.5)g+=`<rect x="${(x+4+k*6).toFixed(1)}" y="${(h-bh+5).toFixed(1)}" width="3" height="4" fill="#ffe08a"/>`;x+=bw+3;i++}
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${g}</svg>`}
/* ================= diner equipment ================= */
const EQ=[
 {k:'grill',n:'Grill',ic:'kitchen',b:80,per:.1,fx:'cooks dishes faster',t:['Hot plate','Flat-top grill','Twin griddle','Chef\'s range','Dragonfire station']},
 {k:'coffee',n:'Coffee machine',ic:'tip',b:120,per:.06,fx:'bigger tips',t:['Drip pot','Espresso maker','Copper barista','Chrome twin-group','Golden siphon bar']},
 {k:'fridge',n:'Fridge & pantry',ic:'menu',b:150,per:.05,fx:'every dish sells for more',t:['Cooler box','Steel fridge','Walk-in pantry','Farm-fresh larder','Gourmet vault']},
 {k:'juke',n:'Jukebox',ic:'decor',b:200,per:.06,fx:'customers wait longer',t:['Old radio','Record player','Neon jukebox','Live-band stage','Starlight lounge']},
 {k:'neon',n:'Street sign',ic:'serve',b:250,per:.05,fx:'more customers walk in',t:['Painted board','Light box','Neon sign','Animated marquee','Skyline billboard']},
 {k:'till',n:'Register',ic:'waiter',b:300,per:.08,fx:'waiters earn more, even while you\'re away',t:['Cash tin','Brass till','Touchscreen POS','Smart counter','Self-serve kiosks']}];
const TIERN=['Basic','Sturdy','Pro','Deluxe','Legendary'],TIERC=['#9aa7b0','#c98a4b','#dfe7ec','#ffc53d','#ff7ad9'];
const eqL=(k,i=S.ri)=>(S.r[i].eq&&S.r[i].eq[k])||0;
const eqT=l=>Math.min(4,Math.floor(l/5));
const eqM=(k,i=S.ri)=>{const e=EQ.find(x=>x.k===k);return 1+e.per*eqL(k,i)};
const eqCost=(e,l)=>Math.round(e.b*1.55**l*rMult(S.ri));
const eqName=(e,l)=>l?e.t[eqT(l)]+(l>=25?' ★'+(Math.floor((l-25)/5)+1):''):'Not bought yet';
function eqSprite(k,l){const t=eqT(l),c=TIERC[t],o='#2b1630';const g={
 coffee:`<rect x="4" y="8" width="20" height="22" rx="3" fill="${c}" stroke="${o}" stroke-width="2"/><rect x="8" y="12" width="12" height="7" rx="2" fill="#2b1630"/><rect x="10" y="22" width="8" height="6" rx="1" fill="#fff" stroke="${o}" stroke-width="1.5"/><path class="steam" d="M14 6q-3-3 0-6" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>`,
 till:`<rect x="3" y="14" width="24" height="16" rx="3" fill="${c}" stroke="${o}" stroke-width="2"/><rect x="7" y="4" width="16" height="10" rx="2" fill="#1bb5a5" stroke="${o}" stroke-width="2"/><rect x="7" y="19" width="16" height="3" rx="1" fill="${o}" opacity=".5"/>`,
 fridge:`<rect x="5" y="0" width="20" height="30" rx="3" fill="${c}" stroke="${o}" stroke-width="2"/><path d="M5 11h20" stroke="${o}" stroke-width="2"/><rect x="20" y="4" width="2" height="5" rx="1" fill="${o}"/><rect x="20" y="15" width="2" height="8" rx="1" fill="${o}"/>`,
 juke:`<path d="M4 30V12a11 11 0 0 1 22 0v18z" fill="${c}" stroke="${o}" stroke-width="2"/><path d="M8 28V13a7 7 0 0 1 14 0v15" fill="#ff4d63" stroke="${o}" stroke-width="1.5"/><circle cx="15" cy="19" r="3" fill="#ffd34a" stroke="${o}" stroke-width="1.5"/>`};
 return g[k]?`<svg viewBox="0 0 30 31" class="eqs t${t}">${g[k]}</svg>`:''}
function eqScene(){const on=['coffee','till','fridge','juke'].filter(k=>eqL(k));const nt=eqT(eqL('neon')),gt=eqT(eqL('grill'));
 const d=$('#diner');d.dataset.neon=eqL('neon')?nt+1:0;d.dataset.grill=eqL('grill')?gt+1:0;
 return on.length?`<div class="eqc">${on.map(k=>eqSprite(k,eqL(k))).join('')}</div>`:''}
function eqList(){return `<div class="rib" style="margin-top:18px">Equipment</div><p class="mut" style="margin:-4px 0 10px">Every 5 levels the item turns into a fancier model you can see in the diner. There is no top level.</p>`+EQ.map((e,i)=>{const l=eqL(e.k),c=eqCost(e,l),t=eqT(l);return `<div class="up"><div class="ic">${IC[e.ic]}</div><div class="t"><b>${esc(e.n)} · Lv ${l}</b><small><span style="color:${TIERC[t]};font-weight:800">${l?TIERN[t]:''}</span> ${esc(eqName(e,l))} · +${Math.round(e.per*l*100)}% ${e.fx}</small>${pips(l%5||(l?5:0),5)}</div><button data-eq="${i}" data-cost="${c}">${fmt(c)}</button></div>`}).join('')}
/* next-up helper: one clear thing to aim for */
function nextUp(){const opts=[];UPS.forEach((u,i)=>{if(!u.max())opts.push({n:val(u.n),c:u.cost(),a:`data-up="${i}"`})});EQ.forEach((e,i)=>opts.push({n:e.n+' Lv '+(eqL(e.k)+1),c:eqCost(e,eqL(e.k)),a:`data-eq="${i}"`}));
 opts.push({n:'Open '+rName(S.r.length),c:openCost(),a:`data-open="1"`});opts.sort((a,b)=>a.c-b.c);const o=opts[0];
 const rate=S.r.reduce((a,r,i)=>a+rRate(i),0)*incM();const need=o.c-S.cash;
 const when=need<=0?'You can afford it now!':rate>0?`About ${need/rate<90?Math.ceil(need/rate)+' sec':Math.ceil(need/rate/60)+' min'} away (or serve customers to get there faster)`:'Serve customers to save up for it';
 const g=S.goals.map(g=>[g,gProg(g)/g.n]).sort((a,b)=>b[1]-a[1])[0];
 return `<div class="nextup"><div class="nu-h">Next up</div><div class="nu-r"><div><b>${esc(o.n)}</b><small>${when}</small></div><button ${o.a} data-cost="${o.c}" ${need>0?'class="ghost"':''}>${fmt(o.c)}</button></div>${g?`<div class="nu-g"><small>Closest goal: ${esc(g[0].txt)} · ${gProg(g[0])}/${g[0].n}</small><div class="mg-bar"><i style="width:${Math.round(g[1]*100)}%"></i></div></div>`:''}</div>`}
const UPS=[
 {n:'Add a table',ic:'table',d:()=>`${R().tables} of 8 tables`,lv:()=>[R().tables-2,6],cost:()=>Math.round(40*1.75**(R().tables-2)*rMult(S.ri)),max:()=>R().tables>=8,buy:()=>{R().tables++;buildSeats()}},
 {n:()=>R().menu<7?`New dish: ${F[theme(S.ri).m[R().menu]][0]}`:'Full menu',ic:'menu',d:()=>R().menu<7?`Sells for ${fmt(PRICE[R().menu]*rMult(S.ri))}`:'Every dish unlocked',lv:()=>[R().menu-2,5],cost:()=>R().menu<7?UNLOCK[R().menu]*rMult(S.ri):0,max:()=>R().menu>=7,buy:()=>R().menu++},
 {n:'Upgrade the kitchen',ic:'kitchen',d:()=>`Level ${R().kitchen} · dishes cook faster`,lv:()=>[R().kitchen%12||(R().kitchen?12:0),12],cost:()=>Math.round(60*2**Math.min(R().kitchen,12)*1.45**Math.max(0,R().kitchen-12)*rMult(S.ri)),max:()=>false,buy:()=>R().kitchen++},
 {n:'Redecorate',ic:'decor',d:()=>`Level ${R().decor} · more guests, patience and tips`,lv:()=>[R().decor%12||(R().decor?12:0),12],cost:()=>Math.round(100*2.1**Math.min(R().decor,12)*1.45**Math.max(0,R().decor-12)*rMult(S.ri)),max:()=>false,buy:()=>{R().decor++;buildSeats()}},
 {n:'Expand counter space',ic:'kitchen',d:()=>`${R().counter||0} of 6 · more kitchen stations, everything cooks faster`,lv:()=>[R().counter||0,6],cost:()=>Math.round(220*2.4**(R().counter||0)*rMult(S.ri)),max:()=>(R().counter||0)>=6,buy:()=>{R().counter=(R().counter||0)+1;if(WK.on){wkStop(true);setTimeout(wkStart,60)}}},
 {n:'Hire a waiter',ic:'waiter',d:()=>`${R().waiters} hired · serves tables for you, even while you're away`,lv:()=>[R().waiters,8],cost:()=>Math.round(150*2.3**R().waiters*rMult(S.ri)),max:()=>R().waiters>=R().tables,buy:()=>{R().waiters++;resetActors()}}];
const openCost=()=>Math.round(2500*7**(S.r.length-1));
const pips=(a,b)=>`<div class="pips">${Array.from({length:Math.min(b,12)},(_,i)=>`<i class="${i<a?'on':''}"></i>`).join('')}</div>`;
/* ================= test features: walk & cook (3D) and cook-it-yourself (2D) ================= */
/* which kitchen station each dish is cooked at, and how long it takes there */
const STN={grill:['pancakes','burger','steak','taco'],coffee:['coffee','shake','lemonade','tea'],oven:['pie','cupcake','cake','pizza','donut'],stove:['noodles','dumpling','lobster'],cold:['salad','sushi','icecream']};
const STD={grill:{n:'Grill',on:'Put it on the grill',off:'Take it off the grill',d:3.2,ic:'🔥'},coffee:{n:'Coffee bar',on:'Start brewing',off:'Pour it',d:2.4,ic:'☕'},oven:{n:'Oven',on:'Put it in the oven',off:'Take it out of the oven',d:4,ic:'🥧'},stove:{n:'Stove',on:'Drop it in the pot',off:'Scoop it out',d:3.2,ic:'🍜'},cold:{n:'Cold prep',on:'Prep it',off:'',d:0,ic:'🥗'}};
const stnOf=k=>{for(const t in STN)if(STN[t].includes(k))return t;return 'grill'};
function wkStations(){const need=[];menuOf(S.ri).slice(0,R().menu).forEach(k=>{const t=stnOf(k);if(!need.includes(t))need.push(t)});const cook=need.filter(t=>t!=='cold');const L=['pantry',...need,'plate'];
 for(let i=0;i<(R().counter||0)&&cook.length;i++)L.push(cook[i%cook.length]);return L}
const WK={on:false,hold:null,ord:-1,cust:null,ck:{},cq:1,hud:null,tt:0,act:null,lk:null};
const labs=()=>!!S.set.labs;
const wkCan=()=>labs()&&D3.ok&&!!(window.Diner3D&&Diner3D.walk)&&!G;
const dishN=s=>s&&s.cust?F[menuOf(S.ri)[s.item]][0]:'';
function wkStart(){arrStop();if(WK.on||PH.busy||!wkCan())return;if(!Diner3D.walk.start({reduced:RM,stations:wkStations()}))return;WK.on=true;labsCard();WK.hold=null;WK.ord=-1;WK.ck={};
 const d=$('#diner');d.classList.add('d3walk');wkHud();d.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});requestAnimationFrame(()=>{if(D3.ok)Diner3D.S.resize()});sfx('whoosh');
 if(!S.set.wkTip){S.set.wkTip=1;toast('<b>Walk & cook!</b> Take orders at tables, grab ingredients at the pantry, grill them, plate them and serve.')}}
function wkStop(now){if(!WK.on)return;if(PH.el){PH.el.remove();PH.el=null;PH.set=false}WK.on=false;SEATS.forEach(s=>{s.hand=0});WK.ck={};WK.hold=null;WK.ord=-1;
 try{Diner3D.walk.hold(null)}catch(e){}
 if(document.pointerLockElement)document.exitPointerLock();Diner3D.walk.stop(()=>{},!!now);
 $('#diner').classList.remove('d3walk');if(WK.hud)WK.hud.remove();WK.hud=null;requestAnimationFrame(()=>{if(D3.ok){Diner3D.S.resize();d3Pin(true)}});renderDiner()}
function wkHud(){const h=document.createElement('div');h.id='wkhud';
 h.innerHTML=`<button class="wk-exit" data-wk="exit">✕ Exit <small>Esc</small></button><div class="wk-tix"></div>
 <div class="wk-grill" hidden></div>
 <div class="wk-carry" hidden></div><button class="wk-act" data-wk="act" hidden></button>
 <button class="wk-phb" data-wk="phone" aria-label="Phone">📱</button><div class="wk-help">${wkHelp()}</div><div class="wk-joy"><i></i></div>`;
 $('#diner').append(h);WK.hud=h;
 h.addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b)return;e.stopPropagation();if(b.dataset.wk==='exit')wkStop();else if(b.dataset.wk==='phone')phOpen();else wkAct()});
 const j=h.querySelector('.wk-joy'),k=j.firstChild;let jp=null;
 j.addEventListener('pointerdown',e=>{e.stopPropagation();jp=e.pointerId;j.setPointerCapture(jp);jm(e)});
 const jm=e=>{if(e.pointerId!==jp)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  k.style.transform=`translate(${x*30}px,${y*30}px)`;Diner3D.walk.input('jx',x);Diner3D.walk.input('jy',y);Diner3D.walk.input('run',m>.92)};
 j.addEventListener('pointermove',jm);const ju=()=>{jp=null;k.style.transform='';Diner3D.walk.input('jx',null);Diner3D.walk.input('jy',null);Diner3D.walk.input('run',false)};j.addEventListener('pointerup',ju);j.addEventListener('pointercancel',ju)}
const WKEY={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r',shift:'run'};
addEventListener('keydown',e=>{if(!WK.on||e.target.closest&&e.target.closest('input,textarea,select')||!$('#modal').hidden)return;const k=e.key.toLowerCase();
 if(PH.el){phKeyDown(e,k);return}if(PH.busy)return;
 if(k===phKey()){e.preventDefault();phOpen();return}
 if(k==='escape'){e.preventDefault();wkStop();return}
 if(k==='e'||k===' '||k==='enter'){e.preventDefault();if(!e.repeat)wkAct();return}
 if(WKEY[k]){e.preventDefault();Diner3D.walk.input(WKEY[k],true)}});
addEventListener('keyup',e=>{if(!WK.on)return;const k=e.key.toLowerCase();if(WKEY[k])Diner3D.walk.input(WKEY[k],false)});
addEventListener('blur',()=>{if(WK.on)for(const v of Object.values(WKEY))Diner3D.walk.input(v,false)});
{const d=$('#diner');let dr=null;
 d.addEventListener('pointerdown',e=>{if(!WK.on||PH.el||e.target.closest('#wkhud button,.wk-joy,#wkphone'))return;
  if(e.pointerType==='mouse'&&d.requestPointerLock&&!document.pointerLockElement){try{const r=d.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(x){}}
  dr={id:e.pointerId,x:e.clientX,y:e.clientY}});
 addEventListener('pointermove',e=>{if(!WK.on||PH.el)return;if(document.pointerLockElement===d){Diner3D.walk.look(e.movementX,e.movementY);return}
  if(dr&&e.pointerId===dr.id){Diner3D.walk.look(e.clientX-dr.x,e.clientY-dr.y);dr.x=e.clientX;dr.y=e.clientY}});
 addEventListener('pointerup',e=>{if(dr&&e.pointerId===dr.id)dr=null});
 d.addEventListener('wheel',e=>{if(!WK.on)return;e.preventDefault();Diner3D.walk.zoom(e.deltaY*.003)},{passive:false})}
function wkDrop(msg){if(msg)toast(msg);const s=SEATS[WK.ord];if(s&&s.hand===1)s.hand=0;WK.hold=null;WK.ord=-1;WK.cust=null;Diner3D.walk.hold(null)}
function wkMine(){const s=SEATS[WK.ord];return s&&s.cust===WK.cust?s:null}
/* what pressing E does right now */
const dkOf=s=>menuOf(S.ri)[s.item];
function wkWhat(){const n=Diner3D.walk.near();if(!n)return null;
 if(n.i>=0){const s=SEATS[n.i];if(!s||!s.cust)return null;const nm=dishN(s);
  if(WK.hold&&WK.hold!=='raw'&&WK.hold!=='cooked'&&s===wkMine()&&s.st==='ready')return{t:`Serve ${nm}`,f:()=>{const cq=WK.cq;seatAct(s,'me');s.q=Math.min(1,s.q*.5+cq*.5+.12);s.hand=0;WK.hold=null;WK.ord=-1;Diner3D.walk.hold(null);Diner3D.walk.cheer();sfx('serve');
   const[x,y]=center($('#diner'));sparks(x,y,cq>.9?24:10,['#ffc53d','#fff','#ff8fb0']);toast(cq>.9?`<b>Perfect ${esc(nm)}!</b> Big tip coming.`:`Served ${esc(nm)}.`)}};
  if(s.st==='wait')return{t:`Take order · ${nm}`,f:()=>{seatAct(s,'me');s.hand=1;sfx('order');toast(`Order up: <b>${esc(nm)}</b>. Grab ingredients at the pantry.`)}};
  if(s.st==='ready'&&!s.hand&&!WK.hold)return{t:`Serve ${nm}`,f:()=>{seatAct(s,'me');sfx('serve')}};
  if(s.st==='pay')return{t:'Collect payment',f:()=>{seatAct(s,'me')}};
  if(s.st==='cook')return{t:s.hand?`Waiting for ${nm}`:'The chef is cooking this',f:null};
  if(s.st==='eat')return{t:'Enjoying their meal',f:null};return null}
 const key=n.st,si=n.si,ck=WK.ck[si];
 if(key==='pantry'){if(WK.hold)return{t:'Your hands are full',f:null};
  const busy=new Set(Object.values(WK.ck).map(c=>c.i));
  let s=SEATS.find(x=>x.st==='cook'&&x.hand===1&&!x.hp)||SEATS.find(x=>x.st==='cook'&&!x.hand&&!busy.has(SEATS.indexOf(x)));if(!s)return{t:'No orders to cook',f:null};
  const st=STD[stnOf(dkOf(s))];return{t:`Grab ${dishN(s)} → ${st.n}`,f:()=>{s.hand=1;s.hp=1;WK.ord=SEATS.indexOf(s);WK.cust=s.cust;WK.hold='raw';Diner3D.walk.hold('raw');sfx('pop')}}}
 if(key==='plate'){if(WK.hold!=='cooked')return{t:'Plating station',f:null};
  return{t:'Plate it',f:()=>{const s=wkMine();if(!s||s.st!=='cook'){wkDrop(s?'The chef already finished that order.':'That customer left.');return}
   s.st='ready';s.pm=s.pl=patience()*s.pf;s.t=0;s.hand=2;WK.hold=dkOf(s);Diner3D.walk.hold(WK.hold);sfx('done')}}}
 const D=STD[key];if(!D)return null;
 if(ck){const f=ck.t/ck.d;if(WK.hold)return{t:`${D.n}: ${f<.55?'cooking…':'ready, free your hands'}`,f:null};
  return{t:f<.55?`${D.n}: still cooking…`:f>1.5?`${D.off} (burnt!)`:D.off,f:f<.55?null:()=>{const q=f>=.85&&f<=1.25?1:f<.85?.65:f<=1.5?.7:.35;WK.cq=q;WK.ord=ck.i;WK.cust=ck.c;delete WK.ck[si];Diner3D.walk.cook(si,null);WK.hold='cooked';Diner3D.walk.hold('cooked');sfx(q>.9?'combo':q<.5?'bad':'pop');if(q>.9)toast('<b>Cooked perfectly!</b>');else if(q<.5)toast('A bit burnt. The tip will be smaller.')}}}
 if(WK.hold==='raw'){const s=wkMine(),need=s?stnOf(dkOf(s)):null;
  if(need!==key)return{t:`${dishN(s)} goes to the ${STD[need].n}`,f:null};
  if(key==='cold')return{t:D.on,f:()=>{WK.cq=1;WK.hold='cooked';Diner3D.walk.hold('cooked');sfx('tap');Diner3D.walk.cheer()}};
  return{t:D.on,f:()=>{WK.ck[si]={t:0,d:D.d,i:WK.ord,c:WK.cust,k:key};WK.hold=null;WK.ord=-1;Diner3D.walk.hold(null);sfx('thud')}}}
 return{t:D.n,f:null}}
function wkAct(){if(!WK.on)return;const a=wkWhat();if(a&&a.f){a.f();updSeats();WK.tt=0}}
function wkTick(dt){if(!WK.on)return;if(tab!=='diner'||G||!D3.ok||!labs()){wkStop();return}
 for(const si in WK.ck){const c=WK.ck[si];c.t+=dt;Diner3D.walk.cook(+si,c.t/c.d);const s=SEATS[c.i];if(!s||s.cust!==c.c){delete WK.ck[si];Diner3D.walk.cook(+si,null)}}
 if(WK.hold&&WK.hold!=='cooked'&&WK.ord>=0&&!wkMine())wkDrop('That customer left before their food was done.');
 if(WK.hold==='cooked'&&WK.ord>=0&&!wkMine())wkDrop('That customer left before their food was done.');
 WK.tt-=dt;if(WK.tt>0)return;WK.tt=.12;const h=WK.hud;if(!h)return;
 const a=wkWhat(),b=h.querySelector('.wk-act');b.hidden=!a;if(a){b.textContent=(a.f?'E · ':'')+a.t;b.classList.toggle('off',!a.f)}
 const c=h.querySelector('.wk-carry');const ms=wkMine();const hl=WK.hold==='raw'?`🧺 ${dishN(ms)} → ${STD[stnOf(dkOf(ms))].n}`:WK.hold==='cooked'?'🍳 Cooked, take it to Plating':WK.hold?'🍽️ '+F[WK.hold][0]+' for table '+(WK.ord+1):'';c.hidden=!hl;c.textContent=hl;
 const g=h.querySelector('.wk-grill'),ks=Object.values(WK.ck);g.hidden=!ks.length;
 if(ks.length){const rows=ks.map(k=>{const f=k.t/k.d;return `<div class="wk-ck"><b>${STD[k.k].ic} ${STD[k.k].n} · T${k.i+1}</b><div class="wk-gm"><i class="wk-n" style="left:${Math.min(100,f/1.6*100)}%"></i></div><small>${f<.55?'Cooking':f<.85?'Almost…':f<=1.25?'Perfect! Take it now':f<=1.5?'Overdone':'Burnt!'}</small></div>`}).join('');if(g._h!==rows){g._h=rows;g.innerHTML=rows}}
 const tix=SEATS.map((s,i)=>s.cust&&['wait','cook','ready','eat','pay'].includes(s.st)?`<div class="wk-t${i===WK.ord||ks.some(k=>k.i===i)?' me':''}${s.st==='wait'||s.st==='ready'?' hot':''}">${food(dkOf(s))}<span><b>T${i+1}</b> ${s.st==='wait'?'Wants to order':s.st==='cook'?(s.hand?'Cook at '+STD[stnOf(dkOf(s))].n:'Chef cooking'):s.st==='ready'?'Ready to serve':s.st==='eat'?'Eating':'Paying'}</span></div>`:'').join('');
 const tx=h.querySelector('.wk-tix');if(tx._h!==tix){tx._h=tix;tx.innerHTML=tix||'<div class="wk-t"><span>No customers yet</span></div>'}}
/* the bold test-features card at the top of the restaurant */
function labsCard(){let c=$('#labs');if(!c){c=document.createElement('div');c.id='labs';c.className='labs';$('#diner').before(c);
  c.addEventListener('click',e=>{const b=e.target.closest('[data-lab]');if(!b)return;const k=b.dataset.lab;
   if(k==='on'){S.set.labs=S.set.labs?0:1;if(!S.set.labs)wkStop();sfx('click');save();renderDiner()}
   else if(k==='walk')wkStart();else if(k==='3d'){S.set.d3=1;D3.fail=false;d3Start();save();renderDiner()}
   else if(k==='c2'){S.set.cook2d=S.set.cook2d===0?1:0;save();renderDiner()}
   else if(k==='city'){S.set.city=S.set.city===0?1:0;save();renderDiner()}})}
 const on=labs(),d3=D3.want();
 c.innerHTML=`<div class="labs-h"><span>🧪 TEST NEW FEATURES</span><button data-lab="on" class="${on?'gold':'ghost'}" aria-pressed="${on}">${on?'ON':'OFF'}</button></div>
 <p>${on?'Test features are on. These are still being built, so they may change or feel a little rough.':'Turn this on to try features that are still being built.'}</p>
 ${on?`<div class="labs-l"><div><b><span class="tpi">${TP_ICON}</span> Walk & cook</b><small>3D view: walk around your restaurant in third person and cook every order yourself: pantry, grill, plate, serve. Press ${esc(keyName(phKey()))} for your phone.${meMi()==null?' <i>Tip: pick a 3D model in Life → Create your look to play as them.</i>':''}</small></div>${d3?`<button data-lab="walk" ${WK.on||G?'disabled':''}>${WK.on?'Walking…':'Start'}</button>`:`<button data-lab="3d" class="ghost">Use 3D view</button>`}</div>
 <div class="labs-l"><div><b>🏙️ City sounds</b><small>Hear the busy street outside your restaurant: crowds, traffic and car horns.</small></div><button data-lab="city" class="${S.set.city!==0?'gold':'ghost'}">${S.set.city!==0?'On':'Off'}</button></div>
 <div class="labs-l"><div><b>🍳 Cook it yourself</b><small>2D view: after you take an order, cook it in quick tap mini-games. Better cooking, bigger tips.</small></div><button data-lab="c2" class="${S.set.cook2d!==0?'gold':'ghost'}">${S.set.cook2d!==0?'On':'Off'}</button></div>`:''}`;
 let wb=$('#wkbtn');const wl=$('#diner .wall');if(on&&D3.ok&&!G){if(!wb){wb=document.createElement('button');wb.id='wkbtn';wb.className='wkbtn';wb.title='Third person: walk & cook';wb.setAttribute('aria-label','Third person: walk and cook');wb.innerHTML=TP_ICON;wb.onclick=e=>{e.stopPropagation();wkStart()}}if(wl&&wb.parentNode!==wl)wl.append(wb)}else if(wb)wb.remove()}
/* 2D: cook-it-yourself mini-games */
const CK={el:null,s:null};
const ING=['🍅','🧅','🥬','🧀','🥕','🍄','🫑','🥚','🧄','🌽','🥔','🍋'];
function ck2dWant(s){return labs()&&S.set.cook2d!==0&&!D3.ok&&!G&&s&&s.st==='cook'&&!CK.el}
function ckOpen(s){const i=SEATS.indexOf(s),dk=menuOf(S.ri)[s.item];s.hand=1;let h=0;for(const ch of dk)h=h*31+ch.charCodeAt(0)>>>0;
 const ing=[0,1,2].map(j=>ING[(h>>(j*4))%ING.length]).filter((v,j,a)=>a.indexOf(v)===j);while(ing.length<3)ing.push(ING[(h+ing.length*5)%ING.length]);
 const o=document.createElement('div');o.id='ckov';o.innerHTML=`<div class="ck"><div class="ck-top"><b>Table ${i+1} · ${esc(F[dk][0])}</b><button class="ghost" data-ck="skip">Let the chef do it</button></div><div class="ck-steps"><i class="on">1 Chop</i><i>2 Sizzle</i><i>3 Plate</i></div><div class="ck-body"></div></div>`;
 document.body.append(o);CK.el=o;CK.s=s;CK.cust=s.cust;CK.dk=dk;CK.ing=ing;CK.sc=[];o.addEventListener('click',e=>{if(e.target.closest('[data-ck="skip"]'))ckEnd(false)});ckChop(0)}
function ckStep(n){CK.el.querySelectorAll('.ck-steps i').forEach((e,j)=>{e.classList.toggle('on',j===n);e.classList.toggle('dn',j<n)})}
function ckGone(){return!CK.el||CK.s.cust!==CK.cust||CK.s.st!=='cook'}
/* step 1: tap when the knife is over the marked spot, three cuts */
function ckChop(){ckStep(0);const b=CK.el.querySelector('.ck-body');let cut=0,hit=0,x=0,v=1,z=rnd(.2,.65);
 b.innerHTML=`<p>Tap <b>Chop!</b> when the knife is over the green mark.</p><div class="ck-board"><span class="ck-food">${CK.ing[0]}</span><i class="ck-zone"></i><i class="ck-knife">🔪</i><div class="ck-cuts"></div></div><button class="ck-big" data-c="1">Chop!</button>`;
 const zn=b.querySelector('.ck-zone'),kn=b.querySelector('.ck-knife'),place=()=>{zn.style.left=z*100+'%'};place();let lt=performance.now();
 const loop=t=>{if(!CK.el||CK.st!==1)return;const dt=Math.min(.05,(t-lt)/1000);lt=t;x+=v*dt*(RM?.45:.75)*(1+cut*.25);if(x>1){x=1;v=-1}if(x<0){x=0;v=1}kn.style.left=x*100+'%';requestAnimationFrame(loop)};CK.st=1;requestAnimationFrame(loop);
 b.querySelector('[data-c]').onclick=()=>{if(ckGone())return ckEnd(false);const d=Math.abs(x-(z+.075));const ok=d<.1;hit+=ok?1:d<.18?.5:0;cut++;sfx(ok?'tap':'bad');
  b.querySelector('.ck-cuts').insertAdjacentHTML('beforeend',`<i class="${ok?'g':''}">${ok?'✓':'·'}</i>`);if(!RM)b.querySelector('.ck-food').animate([{transform:'scale(1.15)'},{transform:'scale(1)'}],160);
  if(cut>=3){CK.sc.push(hit/3);CK.st=0;setTimeout(ckSizzle,350)}else{z=rnd(.1,.75);place()}}}
/* step 2: hold to heat the pan, let go in the golden zone */
function ckSizzle(){if(ckGone())return ckEnd(false);ckStep(1);const b=CK.el.querySelector('.ck-body');let f=0,held=false,done=false;
 b.innerHTML=`<p>Hold <b>Sizzle</b> to cook. Let go when the meter is in the gold zone.</p><div class="ck-pan"><span class="ck-food">${CK.ing[1]}</span><span class="ck-steam"></span></div><div class="ck-meter"><i class="ck-gold"></i><i class="ck-fill"></i></div><button class="ck-big" data-h="1">Hold to sizzle</button>`;
 const fill=b.querySelector('.ck-fill'),pan=b.querySelector('.ck-pan'),btn=b.querySelector('[data-h]');let lt=performance.now();CK.st=2;
 const loop=t=>{if(!CK.el||CK.st!==2)return;const dt=Math.min(.05,(t-lt)/1000);lt=t;if(held&&!done){f+=dt*(RM?.28:.42);if(f>=1.1)finish()}fill.style.width=Math.min(100,f/1.1*100)+'%';pan.classList.toggle('hot',held);pan.style.setProperty('--c',f);requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const finish=()=>{if(done)return;done=true;held=false;const sc=f>=.72&&f<=.9?1:f>=.6&&f<=1?.6:.25;CK.sc.push(sc);sfx(sc>.9?'combo':sc>.5?'pop':'bad');b.querySelector('p').innerHTML=sc>.9?'<b>Perfect sizzle!</b>':sc>.5?'Not bad!':f<.6?'A little undercooked.':'Oops, a bit burnt.';CK.st=0;setTimeout(ckPlate,650)};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();if(ckGone())return ckEnd(false);held=true;sfx('tick')});
 const up=()=>{if(held&&f>.05)finish();held=false};btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
 btn.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!held)held=true}});btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()})}
/* step 3: add the toppings in the order shown */
function ckPlate(){if(ckGone())return ckEnd(false);ckStep(2);const b=CK.el.querySelector('.ck-body');const want=CK.ing.slice().sort(()=>Math.random()-.5);let n=0,miss=0;
 b.innerHTML=`<p>Add them in this order:</p><div class="ck-order">${want.map(x=>`<i>${x}</i>`).join('')}</div><div class="ck-plate"><span class="ck-dish">${food(CK.dk)}</span><div class="ck-on"></div></div><div class="ck-pick">${CK.ing.map(x=>`<button data-p="${x}">${x}</button>`).join('')}</div>`;
 b.querySelector('.ck-pick').onclick=e=>{const p=e.target.closest('[data-p]');if(!p||n>=want.length)return;if(ckGone())return ckEnd(false);
  if(p.dataset.p===want[n]){b.querySelectorAll('.ck-order i')[n].classList.add('g');b.querySelector('.ck-on').insertAdjacentHTML('beforeend',`<i>${want[n]}</i>`);p.disabled=true;n++;sfx('tap');if(n>=want.length){CK.sc.push(Math.max(.3,1-miss*.25));setTimeout(()=>ckEnd(true),450)}}
  else{miss++;sfx('bad');if(!RM)p.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],200)}}}
function ckEnd(ok){const o=CK.el,s=CK.s;CK.el=null;CK.st=0;if(o)o.remove();if(!s)return;
 if(ok&&s.cust===CK.cust&&s.st==='cook'){const sc=CK.sc.reduce((a,b)=>a+b,0)/CK.sc.length;s.st='ready';s.pm=s.pl=patience()*s.pf;s.t=0;s.hand=0;s.q=Math.min(1,Math.max(s.q,.4)*.4+sc*.6+.1);
  sfx(sc>.85?'win':'done');toast(sc>.85?`<b>Chef's kiss!</b> ${esc(F[CK.dk][0])} is ready. Tap the table to serve it.`:`${esc(F[CK.dk][0])} is ready. Tap the table to serve it.`);if(sc>.85)inc('perfectCook');updSeats()}
 else if(s.hand===1)s.hand=0;CK.s=null}

/* ---- the Figgy phone: press the phone key while walking ---- */
const TP_ICON='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="#ffd34d" stroke="#2b1630" stroke-width="2"/><path d="M6.5 19.5a10 10 0 0 1 19 0" fill="none" stroke="#2b1630" stroke-width="2" stroke-dasharray="2.6 2.2" stroke-linecap="round"/><path d="m24.2 16.6 1.6 3.1-3.4.4" fill="none" stroke="#2b1630" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="11" r="3.4" fill="#ff8fb0" stroke="#2b1630" stroke-width="1.8"/><path d="M11 25.5c0-4 2.3-7.3 5-7.3s5 3.3 5 7.3z" fill="#7fd4ff" stroke="#2b1630" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const PAPPS=[['snaps','📷','Snaps','#ff7ad9'],['notes','💡','Ideas','#ffd34d'],['settings','⚙️','Settings','#9aa3b5'],['diner','🍔','Restaurant','#ff8a5c'],['flip','🏡','Flip','#7cc242'],['life','💗','Life','#ff6b8b'],['books','📚','Books','#8f7aff'],['social','👋','Friends','#3db7ff'],['shop','<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="7" fill="#f3d9a0"/><path d="M19 3c-3 5 4 7 0 12s-9 4-6 9 1 5 0 5" fill="none" stroke="#2f8fd8" stroke-width="5" stroke-linecap="round"/><path d="M19 3c-3 5 4 7 0 12s-9 4-6 9 1 5 0 5" fill="none" stroke="#7fd4ff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 4"/><path d="M8 9c1.5-1 3-1 4 0M23 22c1.4-1 2.8-1 3.8 0" stroke="#4f9a3a" stroke-width="2" stroke-linecap="round" fill="none"/></svg>','Nile','#e8c27a']];
const PH={el:null,sel:3,set:false,busy:false};
const phKey=()=>(S.set.phoneKey||'p');
const keyName=k=>k===' '?'Space':k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1);
function phOpen(){if(!WK.on||PH.el||PH.busy)return;if(document.pointerLockElement)document.exitPointerLock();Diner3D.walk.phone(true);sfx('pop');
 const el=document.createElement('div');el.id='wkphone';el.innerHTML=`<div class="ph-body"><div class="ph-scr"><div class="ph-bar"><b class="ph-time"></b><span>Figgy</span><span>▮▮▮ 🔋</span></div><div class="ph-main"></div><div class="ph-hint">Arrows to pick · Enter to open · ${esc(keyName(phKey()))} or Esc to put away</div></div></div>`;
 $('#diner').append(el);PH.el=el;PH.view='home';phDraw();requestAnimationFrame(()=>el.classList.add('up'));
 el.addEventListener('click',e=>{e.stopPropagation();const a=e.target.closest('[data-app]');if(a){PH.sel=+a.dataset.i;phRun(a.dataset.app);return}const b=e.target.closest('[data-ph]');if(!b)return;
  if(b.dataset.ph==='back'){PH.view='home';PH.set=false;phDraw()}else if(b.dataset.ph==='key'){PH.set=true;phDraw()}});
 el.addEventListener('pointerdown',e=>e.stopPropagation())}
function phDraw(){const el=PH.el;if(!el)return;const d=new Date();el.querySelector('.ph-time').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});const m=el.querySelector('.ph-main');
 if(PH.view==='settings'){m.innerHTML=`<div class="ph-app-h"><button class="ph-back" data-ph="back">‹ Back</button><b>Settings</b></div><div class="ph-row"><span>Phone key</span><button data-ph="key">${PH.set?'Press a key…':esc(keyName(phKey()))}</button></div><p class="ph-sm">Pick the key that brings up your phone while you walk around.</p>`;return}
 m.innerHTML=`<div class="ph-grid">${PAPPS.map(([k,ic,n,c],i)=>`<button data-app="${k}" data-i="${i}" class="${i===PH.sel?'sel':''}"><i style="background:${c}">${ic}</i><span>${n}</span></button>`).join('')}</div>`}
function phClose(){if(!PH.el)return;const el=PH.el;PH.el=null;PH.set=false;el.classList.remove('up');setTimeout(()=>el.remove(),RM?0:260);if(WK.on)Diner3D.walk.phone(false);sfx('tap')}
function phRun(k){if(PH.busy)return;sfx('click');
 if(k==='settings'){PH.view='settings';phDraw();return}
 if(k==='snaps'){phClose();setTimeout(()=>snapCam('diner'),RM?0:300);return}
 if(k==='notes'){phClose();ideasOpen();return}
 /* any other app: the phone screen grows to fill the screen and you land there */
 PH.busy=true;const scr=PH.el.querySelector('.ph-scr'),r=scr.getBoundingClientRect(),c=PAPPS.find(a=>a[0]===k)[3];
 const z=document.createElement('div');z.className='ph-zoom';z.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${c}`;z.innerHTML=`<i>${PAPPS.find(a=>a[0]===k)[1]}</i>`;document.body.append(z);
 requestAnimationFrame(()=>{z.classList.add('go')});setTimeout(()=>{const el=PH.el;PH.el=null;if(el)el.remove();wkStop(true);show(k);scrollTo(0,0);z.classList.add('out');setTimeout(()=>{z.remove();PH.busy=false},RM?0:380)},RM?60:520)}
function phKeyDown(e,k){if(PH.set){e.preventDefault();if(k!=='escape'){S.set.phoneKey=k;save();toast(`Phone key set to <b>${esc(keyName(k))}</b>`);const h=WK.hud&&WK.hud.querySelector('.wk-help');if(h)h.innerHTML=wkHelp()}PH.set=false;phDraw();return true}
 if(k==='escape'||k==='backspace'||k===phKey()){e.preventDefault();if(PH.view!=='home'&&k!==phKey()){PH.view='home';phDraw()}else phClose();return true}
 if(PH.view!=='home')return true;const cols=3,n=PAPPS.length;
 const mv={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-cols,w:-cols,arrowdown:cols,s:cols}[k];if(mv){e.preventDefault();PH.sel=(PH.sel+mv+n)%n;sfx('tick');phDraw();return true}
 if(k==='enter'||k===' '||k==='e'){e.preventDefault();phRun(PAPPS[PH.sel][0]);return true}return true}
const wkHelp=()=>`WASD or arrows to move · Shift to run · drag or click to look · E or Space to use · <b>${esc(keyName(phKey()))}</b> phone`;
/* ---- Ideas notepad: always in the top bar, notes can be sent to a friend through Friends ---- */
function ideasOpen(){const f=(S.soc.friends||[]);const on=typeof socOn==='function'&&socOn();
 const list=S.ideas.slice().reverse().map(n=>`<div class="idea${n.sent?' sent':''}"><p>${esc(n.t)}</p><small>${new Date(n.at).toLocaleDateString()} ${n.sent?'· sent':''}</small><button class="ghost" data-idel="${n.at}" aria-label="Delete note">✕</button></div>`).join('');
 modal(`<h2>💡 Ideas & notes</h2><p class="mut">Write down anything you want changed or added to the game.</p><textarea id="idtx" maxlength="1200" rows="4" placeholder="My idea…" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:2px solid #2b163033"></textarea>
 <div class="srow" style="margin:8px 0"><button data-ida="save">Save note</button><button class="ghost" data-ida="copy" ${S.ideas.length?'':'disabled'}>Copy all</button></div>
 ${on&&f.length?`<div class="srow" style="margin-bottom:8px"><select id="idto" style="flex:1;min-height:44px;border-radius:12px">${f.map(x=>`<option value="${esc(x.uid)}" ${x.uid===S.set.ideaTo?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button class="gold" data-ida="send" ${S.ideas.some(n=>!n.sent)?'':'disabled'}>Send new notes</button></div>`:`<p class="mut" style="font-size:13px">${on?'Add the game maker as a friend in the Friends tab to send your notes to them.':'Go online in the Friends tab (PC app) to send notes to the game maker. You can also use Copy all and paste them in a message.'}</p>`}
 <div class="ideas">${list||'<p class="mut">No notes yet.</p>'}</div>`,[{t:'Done'}]);
 const m=$('#modal');m.onclick=async e=>{const d=e.target.closest('[data-idel]');if(d){S.ideas=S.ideas.filter(n=>String(n.at)!==d.dataset.idel);save();closeM();ideasOpen();return}
  const b=e.target.closest('[data-ida]');if(!b)return;const k=b.dataset.ida;
  if(k==='save'){const t=$('#idtx').value.trim();if(!t)return;S.ideas.push({t,at:Date.now()});if(S.ideas.length>300)S.ideas.shift();save();sfx('pop');toast('Note saved');closeM();ideasOpen()}
  else if(k==='copy'){const txt=S.ideas.map(n=>'- '+n.t).join('\n');try{await navigator.clipboard.writeText(txt);toast('All notes copied')}catch(x){toast('Could not copy. Select the notes and copy them by hand.')}}
  else if(k==='send'){const to=$('#idto').value;S.set.ideaTo=to;const un=S.ideas.filter(n=>!n.sent);b.disabled=true;let ok=0;
   for(const n of un){try{await SO.send(to,'idea',{t:n.t.slice(0,1200),at:n.at},S.name);n.sent=1;ok++}catch(x){}}save();toast(ok?`Sent ${ok} note${ok>1?'s':''}!`:'Could not send right now. Try again later.');closeM();ideasOpen()}}}

function renderDiner(){setTimeout(arrBar,0);const th=theme(S.ri),d=$('#diner');if(D3.want()){if(D3.ok)d3Sync();else d3Start()}let vt=$('#d3tog');if(!vt&&window.Diner3D){vt=document.createElement('button');vt.id='d3tog';vt.className='d3tog';vt.onclick=()=>{S.set.d3=S.set.d3===0?1:0;D3.fail=false;if(S.set.d3)d3Start();else d3Stop();vt.textContent=S.set.d3?'2D view':'3D view';save()}}if(vt){const wl=d.querySelector('.wall');if(wl&&vt.parentNode!==wl)wl.append(vt);if(wl)snapBtn(wl,'diner')}if(vt)vt.textContent=S.set.d3===0?'3D view':'2D view';const fl=FLOORS[S.deco.floor]||{},wl=WALLS[S.deco.wall]||{};d.querySelector('.floor').style.background=fl.bg||'';d.querySelector('.wall').style.background=wl.bg||'';
 $('#props').innerHTML=eqScene()+(CEILS[S.deco.ceil]&&CEILS[S.deco.ceil].k?ceilSVG(CEILS[S.deco.ceil].k):'')+(SHOWS[S.deco.show]&&SHOWS[S.deco.show].s?`<div class="pc-show"><svg viewBox="0 0 46 60">${SHOWS[S.deco.show].s}</svg></div>`:'');$('#glv').textContent=S.gx.lv;d.classList.toggle('gaunt',!!G);updG();
 for(const[k,v]of[['wall',th.w],['trim',th.t],['fa',th.a],['fb',th.b],['booth',th.bo],['top',th.tp]])d.style.setProperty('--'+k,v);
 $('#dsign').textContent=`${S.name||'My'}'s ${rName(S.ri)}`;$('#dsky').innerHTML=skySVG();
 const mn=menuOf(S.ri).slice(0,R().menu),st=Math.max(0,mn.length-4);
 $('#dmenu').innerHTML='<b>Menu</b>'+mn.slice(st).map((k,j)=>`<div><span>${F[k][0]}</span><span>${fmt(dishPrice(S.ri,st+j))}</span></div>`).join('');
 const cook=STAFF.find(x=>S.staff[x.id]&&x.role==='cook');$('#chef').innerHTML=person(cook?cook.l:{skin:2,hair:0,hs:2,shirt:7,ss:5,acc:7});
 $('#locs').innerHTML=G?'<p class="mut" style="margin:0">Chef\'s Gauntlet in progress. Serve fast!</p>':S.r.map((r,i)=>`<button class="${i===S.ri?'on':'ghost'}" data-loc="${i}">${esc(rName(i))}</button>`).join('')+`<button class="gold" data-open="1" data-cost="${openCost()}">Open ${esc(rName(S.r.length))} · ${fmt(openCost())}</button>`;
 $('#dup').innerHTML=UPS.map((u,i)=>{const m=u.max(),c=u.cost(),[a,b]=u.lv();return `<div class="up"><div class="ic">${IC[u.ic]}</div><div class="t"><b>${esc(val(u.n))}</b><small>${esc(u.d())}</small>${pips(a,b)}</div><button data-up="${i}" ${m?'disabled data-lock="1"':`data-cost="${c}"`}>${m?'Maxed':fmt(c)}</button></div>`}).join('')+eqList();$('#dup').insertAdjacentHTML('afterbegin',nextUp());
 updDinfo();buildSeats();labsCard()}
function updDinfo(){const o=S.r.reduce((a,r,i)=>a+(i!==S.ri?rRate(i):0),0)*incM();const w=rRate(S.ri)*incM();
 $('#dinfo').textContent=`Tap customers to take orders, serve and collect.${w?` Your waiters earn about ${fmt(w*60)}/min while you're away.`:' Hire a waiter so this place earns while you\'re away.'}${o?` Other locations: ${fmt(o*60)}/min.`:''}`}
$('#p-diner').addEventListener('click',e=>{const q=e.target.closest('[data-eq]');if(q){const E=EQ[+q.dataset.eq],l=eqL(E.k),c=eqCost(E,l);if(S.cash<c)return;S.cash-=c;const r=R();r.eq=r.eq||{};r.eq[E.k]=l+1;inc('equip');sfx('cash');const[x,y]=center(q);sparks(x,y,(l+1)%5?14:40,['#ffc53d','#ff7ad9','#fff']);renderDiner();toast((l+1)%5?`<b>${esc(E.n)} upgraded!</b>`:`<b>New model!</b> ${esc(eqName(E,l+1))}`);return}const u=e.target.closest('[data-up]');if(u){const U=UPS[+u.dataset.up];const c=U.cost();if(S.cash<c||U.max())return;S.cash-=c;U.buy();sfx('cash');const[x,y]=center(u);sparks(x,y,14,['#ffc53d','#1bb5a5','#fff']);renderDiner();toast('<b>Upgraded!</b>');return}
 const l=e.target.closest('[data-loc]');if(l){arrStop();S.ri=+l.dataset.loc;SEATS=[];renderDiner();return}
 if(e.target.closest('[data-open]')){const c=openCost();if(S.cash<c)return;arrStop();S.cash-=c;S.r.push({tables:2,menu:2,kitchen:0,decor:0,waiters:0});S.ri=S.r.length-1;inc('rest');socMoment('rest',`Opened ${rName(S.ri)}!`,{});SEATS=[];addXP(30);renderDiner();confetti(120);modal(`<h2>Grand opening!</h2><p>Welcome to ${esc(S.name)}'s ${esc(rName(S.ri))}. Prices here are ${rMult(S.ri).toLocaleString('en-US')}x the first diner.</p>`)}});

/* ================= flipping ================= */
const maxTier=()=>Math.floor(S.f.sold/2);
function genHouse(t){const tk=[];for(const k of TORDER){const p={pests:.45,pipes:.4,roof:.6,fence:.45,pool:t>=3?.55:0}[k];if(p===undefined||Math.random()<p)tk.push(k)}
 return{tier:t,addr:`${2+ri(96)} ${pick(STREETS)} ${pick(SUF)}`,hood:HOODS[Math.min(t,HOODS.length-1)],price:Math.round(tierPrice(t)*rnd(.85,1.15)),want:ri(PAINTS.length),paint:-1,tk,prog:{},paid:{},delight:0,spent:0,style:{roof:ri(5),door:ri(4),base:ri(3),chim:Math.random()<.6}}}
function fillList(){const m=maxTier();S.f.list=[m,m,Math.max(0,m-1)].map(genHouse)}
const tWork=(h,k)=>Math.round(TK[k][1]*(1+h.tier*.5)*1.45**h.tier);
const listDur=h=>Math.min(300,45+25*h.tier)*1000;
const tCost=(h,k)=>Math.round(h.price*TK[k][2]);
const done=(h,k)=>(h.prog[k]||0)>=tWork(h,k);
function hValue(h){let m=.85;for(const k of h.tk){const f=(h.prog[k]||0)/tWork(h,k);m+=f>=1?TK[k][3]:f*TK[k][3]*.5}m+=h.delight*.002;if(h.tk.includes('paint')&&done(h,'paint')&&h.paint===h.want)m+=.12;return Math.round(h.price*m)}
function payTask(h,k,pi){const c=tCost(h,k);if(S.cash<c)return false;S.cash-=c;h.spent+=c;h.paid[k]=1;if(k==='paint')h.paint=pi??h.want;return true}
function nextTask(h,auto){let k=h.tk.find(k=>h.paid[k]&&!done(h,k));if(k||!auto)return k;k=h.tk.find(k=>!h.paid[k]);if(k&&payTask(h,k)){if(tab==='flip')renderFlip();return k}return null}
function addWork(h,k,a){const W=tWork(h,k),b=h.prog[k]||0;h.prog[k]=Math.min(W,b+a);if(h.prog[k]>=W&&b<W){inc('tasks');addXP(5);sfx('done');toast(`<b>${TK[k][0]}</b> · done!`);if(tab==='flip'){renderFlip();const l=$('#lot');if(l){const[x,y]=center(l);sparks(x,y,30,['#ffc53d','#fff','#1bb5a5','#ff8fb0'])}}}return a-(h.prog[k]-b)}
function crewWork(a){const h=S.f.cur;if(h&&h.list)return;let n=0;while(h&&a>1e-6&&n++<20){const k=nextTask(h,true);if(!k)break;a=addWork(h,k,a)}}
function lotSky(){const{night,dusk}=timeOfDay();return{night,bg:night?'linear-gradient(#141a44,#4a3a7a 80%)':dusk?'linear-gradient(#ff8a7a,#ffd38a 80%)':'linear-gradient(#5ab8ec,#d8f1ff 80%)'}}
const CLOUD='<svg viewBox="0 0 140 50"><path d="M20 44q-16 0-16-12t16-12q2-14 18-14 12 0 17 10 6-6 15-4 13 2 13 14 18-2 20 9t-14 9z" fill="#fff" stroke="#2b1630" stroke-width="2.5" opacity=".95"/></svg>';
function mixC(a,b,f){const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,f))).toString(16).padStart(2,'0')).join('')}
function houseSVG(h,o={}){
 const t=h.tier,D=k=>!h.tk.includes(k)||done(h,k)||FP(k)>=1,st=h.style,night=o.night;
 const FP=k=>h.tk.includes(k)?Math.min(1,o.live&&o.live.k===k?o.live.f:(h.prog[k]||0)/tWork(h,k)):1,fd=(k,x)=>`<g opacity="${(1-FP(k)*.9).toFixed(2)}">${x}</g>`;
 const wall=D('paint')&&h.paint>=0&&h.tk.includes('paint')?PAINTS[h.paint][1]:['#b9ab94','#a9a39a','#c0ad8e'][st.base];
 const floors=t>=2?2:1,wide=t>=3,x0=wide?60:86,x1=wide?260:234,top=190-floors*58,mid=(x0+x1)/2;
 const roofC=['#a8473a','#3d4a5c','#5b6b3a','#6b4a7a','#2f5f6b'][st.roof],doorC=['#c43b4b','#2f7d6b','#3d5fb8','#f0a63a'][st.door];
 const fur=D('furnish'),gar=D('garden'),glass=night||fur?'#ffe7a3':'#a8d4e6';
 const S2=`stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;
 let g='';
 g+=`<path d="M0 188q80-10 160-4t160-2v46H0z" fill="${gar?'#6fcf4f':mixC('#b39a6a','#6fcf4f',h.tk.includes('garden')?FP('garden')*.9:0)}" ${S2}/>`;
 g+=gar?`<path d="M18 204l3-5 3 5M64 214l3-5 3 5M262 208l3-5 3 5M296 216l3-5 3 5" stroke="#3f9a48" stroke-width="2" fill="none"/>`:`<path d="M20 202l8-3M60 212l10 2M250 206l9-4M290 214l8 1" stroke="#8a7448" stroke-width="2"/>`;
 g+=`<path d="M${mid-14} 190 L${mid-26} 228 L${mid+26} 228 L${mid+14} 190Z" fill="#e2d6bb" ${S2}/>`;
 if(t>=6)g+=`<rect x="${x0-34}" y="${top-30}" width="36" height="${190-top+30}" fill="${wall}" ${S2}/><path d="M${x0-40} ${top-28} L${x0-16} ${top-70} L${x0+8} ${top-28}Z" fill="${roofC}" ${S2}/><rect x="${x0-26}" y="${top}" width="16" height="22" rx="8" fill="${glass}" ${S2}/>`;
 if(t>=4)g+=`<rect x="${x1-6}" y="132" width="44" height="58" fill="${wall}" ${S2}/><path d="M${x1-10} 134 L${x1+16} 108 L${x1+42} 134Z" fill="${roofC}" ${S2}/><rect x="${x1+6}" y="148" width="20" height="20" fill="${glass}" ${S2}/>`;
 if(st.chim)g+=`<rect x="${x1-52}" y="${top-46}" width="16" height="40" fill="#9a5040" ${S2}/><rect x="${x1-55}" y="${top-50}" width="22" height="7" fill="#7a3a2c" ${S2}/>${fur?`<circle cx="${x1-44}" cy="${top-60}" r="5" fill="#fff" opacity=".7"/><circle cx="${x1-38}" cy="${top-72}" r="7" fill="#fff" opacity=".5"/>`:''}`;
 const pf=h.tk.includes('paint')&&!D('paint')?FP('paint'):0,pc=PAINTS[h.paint>=0?h.paint:h.want][1];g+=`<rect x="${x0}" y="${top}" width="${x1-x0}" height="${190-top}" fill="${wall}" ${S2}/>${pf>0?`<rect x="${x0+1.5}" y="${top+1.5}" width="${((x1-x0-3)*pf).toFixed(1)}" height="${190-top-3}" fill="${pc}"/>`:''}<rect x="${x1-16}" y="${top+2}" width="14" height="${188-top}" fill="#000" opacity=".1"/>`;
 g+=Array.from({length:Math.floor((190-top)/9)},(_,i)=>`<path d="M${x0+2} ${top+8+i*9}h${x1-x0-4}" stroke="#000" stroke-width="1" opacity=".05"/>`).join('');
 if(floors===2)g+=`<rect x="${x0-3}" y="${top+55}" width="${x1-x0+6}" height="6" fill="#fff" ${S2}/>`;
 if(t>=9)g+=`<path d="M${x0-6} ${top} ${Array.from({length:Math.floor((x1-x0+12)/16)},()=>`h8v-10h8v10`).join('')}V${top}Z" fill="${wall}" ${S2}/>`;
 else g+=`<polygon points="${x0-16},${top+4} ${mid},${top-50} ${x1+16},${top+4}" fill="${roofC}" ${S2}/><polygon points="${mid},${top-48} ${x1+13},${top+2} ${mid},${top+2}" fill="#000" opacity=".15"/>${Array.from({length:4},(_,i)=>`<path d="M${mid-(i+1)*20} ${top-38+i*11}h${(i+1)*40}" stroke="#000" opacity=".12" stroke-width="2"/>`).join('')}`;
 if(!D('roof')){const rf=FP('roof');g+=fd('roof',`<polygon points="${mid-34},${top-14} ${mid-14},${top-28} ${mid-4},${top-12} ${mid-24},${top-4}" fill="#2a1712" ${S2}/><path d="M${mid+16} ${top-26}l14 8M${mid+22} ${top-14}l12 6" stroke="#2a1712" stroke-width="3"/>`);for(let i=0;i<Math.floor(rf*6);i++)g+=`<rect x="${mid-36+(i%3)*12}" y="${top-26+Math.floor(i/3)*10}" width="12" height="9" rx="1.5" fill="${roofC}" stroke="${INK}" stroke-width="1.2"/>`}
 if(!D('pests'))g+=`<g opacity="${(1-FP('pests')*.8).toFixed(2)}" transform="translate(${mid-12+FP('pests')*60} ${top-36-FP('pests')*14})"><circle cx="12" cy="12" r="10" fill="#8a8a92" ${S2}/><path d="M4 5l4 4M20 5l-4 4" stroke="#6a6a72" stroke-width="4"/><path d="M4 11q8-5 16 0q-2 5-8 3q-6 2-8-3z" fill="#2b2b33"/><circle cx="8.5" cy="11.5" r="1.8" fill="#fff"/><circle cx="15.5" cy="11.5" r="1.8" fill="#fff"/><circle cx="12" cy="17" r="1.8" fill="#222"/></g>`;
 const wx=wide?[x0+18,x0+60,x1-96,x1-54]:[x0+16,x1-50];let wi=0;
 for(let f=0;f<floors;f++){const y=190-f*58-46;for(const x of wx){const broken=!D('windows')&&(wi===0&&FP('windows')<.5||wi===wx.length+1&&FP('windows')<.9);g+=`<rect x="${x}" y="${y}" width="34" height="28" fill="#fff" ${S2}/><rect x="${x+4}" y="${y+4}" width="26" height="20" fill="${glass}"/><path d="M${x+17} ${y+4}v20M${x+4} ${y+14}h26" stroke="#fff" stroke-width="2.5"/><path d="M${x+7} ${y+20}l8-12" stroke="#fff" stroke-width="2" opacity=".6"/>${fur||h.tk.includes('furnish')&&wi<Math.floor(FP('furnish')*wx.length*floors)?`<path d="M${x+4} ${y+4}h10q-4 8-10 16z M${x+30} ${y+4}h-10q4 8 10 16z" fill="#f28aa5" stroke="${INK}" stroke-width="1.2"/>`:''}<rect x="${x-3}" y="${y+28}" width="40" height="5" fill="#fff" ${S2}/>${gar&&f===0?[6,14,22,30].map(k=>`<circle cx="${x+k}" cy="${y+26}" r="3.5" fill="${['#ff7fae','#ffd34a','#ff8a5a','#fff'][k%4]}" stroke="${INK}" stroke-width="1"/>`).join(''):''}`;
  if(broken)g+=wi===0?`<path d="M${x-3} ${y+8}l40 6M${x-3} ${y+20}l40 -6" stroke="#8a5a34" stroke-width="7"/>`:`<path d="M${x+8} ${y+5}l6 8-4 5 8 6M${x+20} ${y+4}l-3 9 7 3" stroke="#2a3a4a" stroke-width="1.6" fill="none"/>`;
  wi++}}
 g+=`<rect x="${mid-16}" y="140" width="32" height="50" rx="4" fill="${fur?doorC:'#6b4a33'}" ${S2}/><rect x="${mid-11}" y="146" width="22" height="16" rx="2" fill="#000" opacity=".12"/><circle cx="${mid+9}" cy="168" r="2.6" fill="#f3c34a" stroke="${INK}"/><rect x="${mid-24}" y="188" width="48" height="6" fill="#a8977c" ${S2}/>`;
 if(fur)g+=`<circle cx="${mid}" cy="154" r="7" fill="none" stroke="#3a9a4a" stroke-width="4"/><circle cx="${mid}" cy="147.5" r="2" fill="#e23d4b"/><circle cx="${mid-26}" cy="150" r="9" fill="#ffe7a3" opacity="${night?.7:.4}"/><rect x="${mid-29}" y="146" width="6" height="9" rx="2" fill="#ffe7a3" stroke="${INK}" stroke-width="1.5"/>`;
 if(t>=5)g+=`<rect x="${mid-36}" y="132" width="7" height="58" fill="#fff" ${S2}/><rect x="${mid+29}" y="132" width="7" height="58" fill="#fff" ${S2}/><rect x="${mid-40}" y="126" width="80" height="7" fill="#fff" ${S2}/>`;
 if(!D('clean'))g+=fd('clean',`<ellipse cx="${x0+40}" cy="${top+26}" rx="16" ry="9" fill="#5a4a30" opacity=".35"/><ellipse cx="${x1-30}" cy="170" rx="12" ry="14" fill="#5a4a30" opacity=".3"/><path d="M${x0+18} 176q8-12 14 0t14 0" stroke="#7a3fa0" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="${x0-18}" cy="192" rx="12" ry="9" fill="#2e3a2c" ${S2}/><path d="M${x0-20} 184l2-4 3 4" stroke="${INK}" stroke-width="2" fill="none"/><ellipse cx="${x0-36}" cy="196" rx="9" ry="7" fill="#26302a" ${S2}/><circle cx="${x1+24}" cy="198" r="8" fill="none" stroke="#222" stroke-width="5"/>`);
 if(!D('pipes')){const qf=FP('pipes');g+=`<path d="M${x1-24} ${top+10}v${190-top-12}" stroke="${INK}" stroke-width="7"/><path d="M${x1-24} ${top+10}v${190-top-12}" stroke="${qf>.5?'#c9d3dc':'#8a929a'}" stroke-width="4"/>`+fd('pipes',`<ellipse cx="${x1-20}" cy="195" rx="20" ry="4.5" fill="#5ab0e6" ${S2}/><path d="M${x1-24} ${top+60}q-3 5 0 7q3-2 0-7z" fill="#5ab0e6" stroke="${INK}"/>`)}
 if(h.tk.includes('fence'))g+=D('fence')?`<g fill="#fff" ${S2}>${Array.from({length:9},(_,i)=>`<path d="M${8+i*9} 216v-18l3.5-4 3.5 4v18z"/>`).join('')}<rect x="6" y="202" width="84" height="5"/></g>`:fd('fence',`<g fill="#a08060" ${S2}><path d="M8 216v-18l3-4 3 4v18zM26 216l-4-17 3-4 3 3 3 18zM44 216v-12l3-4 3 4v12zM70 216v-18l3-4 3 4v18z"/></g>`)+`<g fill="#fff" ${S2}>${Array.from({length:Math.floor(FP('fence')*9)},(_,i)=>`<path d="M${8+i*9} 216v-18l3.5-4 3.5 4v18z"/>`).join('')}</g>`;
 if(h.tk.includes('pool'))g+=`<ellipse cx="282" cy="212" rx="31" ry="10" fill="#e9e2d2" ${S2}/><ellipse cx="282" cy="212" rx="25" ry="6.5" fill="${D('pool')?'#4fc3e8':mixC('#6d7a2a','#4fc3e8',FP('pool'))}"/>${D('pool')?'<path d="M266 211q4-2 8 0t8 0" stroke="#fff" stroke-width="1.5" fill="none"/>':'<circle cx="276" cy="211" r="2" fill="#4a5a1a"/><circle cx="290" cy="213" r="1.5" fill="#4a5a1a"/>'}`;
 if(gar)g+=`<circle cx="${x0-22}" cy="178" r="14" fill="#3f9a48" ${S2}/><circle cx="${x0-32}" cy="184" r="11" fill="#55b85c" ${S2}/><circle cx="${x1+22}" cy="180" r="12" fill="#3f9a48" ${S2}/>${[[x0-26,174,'#ff7fae'],[x0-16,182,'#ffd34a'],[x0-34,182,'#fff'],[x1+18,176,'#ff7fae'],[x1+26,184,'#fff']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.8" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('')}`;
 else{const gf=h.tk.includes('garden')?FP('garden'):0;g+=fd('garden',`<path d="M${x0-24} 190l-6-16M${x0-24} 190l2-18M${x0-24} 190l9-14M${x1+22} 190l-5-12M${x1+22} 190l6-14" stroke="#6a5238" stroke-width="2.5" stroke-linecap="round"/>`);if(gf>0)g+=[[x0-26,184],[x0-12,186],[x0-38,188],[x1+14,186],[x1+28,188],[40,200],[120,214],[200,212],[250,200]].slice(0,Math.floor(gf*9)).map(([x,y],i)=>`<path d="M${x} ${y+6}v-7" stroke="#3f9a48" stroke-width="2"/><circle cx="${x}" cy="${y-2}" r="3.4" fill="${['#ff7fae','#ffd34a','#fff','#ff8a5a'][i%4]}" stroke="${INK}" stroke-width="1"/>`).join('')}
 if(o.live&&o.live.k==='paint'&&pf>0&&pf<1){const rx=x0+(x1-x0)*pf;g+=`<g transform="translate(${rx.toFixed(1)} ${top+30+Math.sin(pf*40)*20})"><rect x="-5" y="-14" width="10" height="28" rx="4" fill="${pc}" stroke="${INK}" stroke-width="2"/><path d="M5 0h8v40" stroke="${INK}" stroke-width="2.5" fill="none"/></g>`}
 if(o.sign)g+=`<rect x="${x1+30}" y="150" width="5" height="40" fill="#6b4a33" ${S2}/><rect x="${x1+10}" y="136" width="46" height="24" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/><text x="${x1+33}" y="153" text-anchor="middle" font-size="12" fill="#e23d4b" font-family="Lilita One,sans-serif">FLIP</text>`;
 return `<svg class="house" viewBox="0 0 320 228">${night?Array.from({length:20},(_,i)=>`<circle cx="${(hash('hs'+i)*320).toFixed(0)}" cy="${(hash('hy'+i)*90).toFixed(0)}" r="${hash('hr'+i)>.7?1.8:1}" fill="#fff"/>`).join(''):''}${g}</svg>`}
function lotHTML(h,o={}){const sk=lotSky();return `<div class="skyb" style="background:${sk.bg}"></div>${RM?'':`<div class="cloud" style="--y:6%;--s:70s;--dl:-20s">${CLOUD}</div><div class="cloud" style="--y:22%;--s:95s;--dl:-60s;width:100px">${CLOUD}</div>`}${houseSVG(h,Object.assign({night:sk.night},o))}`}
function renderFlip(){const h=S.f.cur,el=$('#flip');
 if(!h){if(!S.f.list.length)fillList();
  el.innerHTML=`${estBand()}<div class="band"><div class="rib">Houses for sale</div><p class="mut" style="margin-top:0">Buy a fixer-upper, renovate it with Paint Match, then sell it or keep it. Flip 2 houses to unlock fancier ones. Flipped so far: <b>${S.f.sold}</b>.</p>
  <div class="grid">${S.f.list.map((h,i)=>`<div class="listing"><div class="pic">${lotHTML(h)}</div><div class="info"><div><b>${esc(h.addr)}</b><br><small>${tierName(h.tier)} · ${h.hood} · ${h.tk.length} jobs</small><br><small>Buyers want <span class="sw" style="background:${PAINTS[h.want][1]}"></span> ${PAINTS[h.want][0]}</small></div><button data-buy="${i}" data-cost="${h.price}">Buy ${fmt(h.price)}</button></div></div>`).join('')}</div>
  <p style="margin-top:16px"><button class="ghost" data-refresh="1" data-cost="${Math.round(tierPrice(maxTier())*.03)}">New listings · ${fmt(tierPrice(maxTier())*.03)}</button></p>${crewHTML()}</div>`;return}
 const cur=nextTask(h,false);const crewN=Math.min(3,S.f.crew);
 el.innerHTML=`<div class="lot" id="lot">${lotHTML(h,{sign:1})}<span class="addr">${esc(h.addr)} · ${tierName(h.tier)}</span><span class="val" id="hval">${fmt(hValue(h))}</span>
 ${Array.from({length:crewN},(_,i)=>`<div class="npc work" style="left:${[3,14,76][i]}%;animation-delay:-${i*.2}s">${person({skin:(i*2+2)%5,hair:i,hs:i%4,shirt:1,ss:2,acc:9},{pose:'carry',hold:'<rect x="-2" y="6" width="20" height="5" rx="2" fill="#8a5a34" stroke="#2b1630" stroke-width="1.5"/>'})}</div>`).join('')}
 <div class="npc" id="menpc" style="right:3%">${person(S.look,{pose:'wave'})}</div></div>
 <div class="band flipwrap"><div><div class="rib">Paint Match</div><p class="mut" style="margin-top:-4px">Swap neighboring tiles to match 3 or more. Every match works on the current job. Buyers love <span class="sw" style="background:${PAINTS[h.want][1]}"></span> <b>${PAINTS[h.want][0]}</b>: those tiles count double and raise the price. Match 4+ to make a roller that clears a whole row.</p>
  <div class="boardw"><div class="board" id="board"></div></div>
  <p style="margin:14px 0 6px;font-weight:900">Buyer delight <small>(up to +20% sale price)</small></p><div class="meter"><i id="delight"></i></div></div>
 <div><div class="rib">Jobs</div><div class="tasks">${h.tk.map(k=>{const d=done(h,k),p=h.paid[k];
  return `<div class="task ${d?'done':''} ${k===cur?'cur':''} ${k==='paint'&&!p&&!d?'wide':''}"><div><b>${TK[k][0]}</b><br><small id="tp-${k}">${Math.floor(h.prog[k]||0)} / ${tWork(h,k)} work</small></div>
  <div>${d?'<b style="color:var(--teal)">Done</b>':p?`${k===cur?'<small><b>Working…</b></small>':'<small>Queued</small>'}<button class="gold mgb" data-mg="${k}">Do it yourself</button>`:k==='paint'?`<div class="swatches">${PAINTS.map((c,i)=>`<button aria-label="${c[0]}" title="${c[0]}" data-paint="${i}" data-cost="${tCost(h,k)}" style="--sw:${c[1]}"></button>`).join('')}</div><small>${fmt(tCost(h,k))} · pick a color</small>`:`<button data-start="${k}" data-cost="${tCost(h,k)}">Start ${fmt(tCost(h,k))}</button>`}</div>
  <div class="tb2"><i id="tb-${k}" style="width:${Math.min(100,(h.prog[k]||0)/tWork(h,k)*100)}%"></i></div></div>`}).join('')}</div>
  ${h.list?`<div class="listing"><b>Listed for sale</b> <small id="listt">${Date.now()<h.list?'Buyers are touring the house':'You have an offer!'}</small><div class="mbtns" style="justify-content:flex-start"><button class="gold" data-accept="1" id="acceptb" ${Date.now()<h.list?'disabled':''}>Accept offer · <span id="sellv">${fmt(hValue(h))}</span></button><button class="ghost" data-unlist="1">Take it off the market</button></div></div>`:`<div class="mbtns" style="justify-content:flex-start"><button class="gold" data-sell="1">List for sale · about <span id="sellv">${fmt(hValue(h))}</span></button><button class="teal" data-est="keep">Keep it</button><button class="gem" data-instant="1" data-gcost="15">Finish job · ${gem(15)}</button></div>`}
  <p class="mut">You paid ${fmt(h.spent)} so far. Selling now earns <b id="profit">${fmt(hValue(h)-h.spent)}</b> profit.</p>${crewHTML()}</div></div>
 ${estBand()}<div class="band olist"><div class="rib" style="font-size:22px">Other listings</div><p class="mut" style="margin-top:-4px">Window shopping. Sell or keep this house to buy your next one.</p><div class="grid">${(S.f.list.length?S.f.list:(fillList(),S.f.list)).map(x=>`<div class="listing"><div class="pic">${lotHTML(x)}</div><div class="info"><div><b>${esc(x.addr)}</b><br><small>${tierName(x.tier)} · ${x.hood} · ${x.tk.length} jobs</small></div><b>${fmt(x.price)}</b></div></div>`).join('')}</div></div>`;
 if(!board||board.h!==h)newBoard(h);drawBoard()}
const crewCost=()=>Math.round(200*2.4**S.f.crew);
function crewHTML(){return `<div class="up" style="margin-top:14px"><div class="ic">${IC.crew}</div><div class="t"><b>Renovation crew</b><small>${S.f.crew} hired · they start and work jobs automatically, even while you're away</small></div><button data-crew="1" data-cost="${crewCost()}">${fmt(crewCost())}</button></div>`}
function updFlip(){estUpd();const h=S.f.cur;if(!h)return;if(h.list){const l=$('#listt'),b=$('#acceptb'),r=Math.ceil((h.list-Date.now())/1000);if(l)l.textContent=r>0?`Buyers are touring the house · offer in ${r}s`:'You have an offer!';if(b)b.disabled=r>0}for(const k of h.tk){const b=document.getElementById('tb-'+k);if(b){b.style.width=Math.min(100,(h.prog[k]||0)/tWork(h,k)*100)+'%';document.getElementById('tp-'+k).textContent=`${Math.floor(h.prog[k]||0)} / ${tWork(h,k)} work`}}
 const v=hValue(h);const q=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};q('hval',fmt(v));q('sellv',fmt(v));q('profit',fmt(v-h.spent));const dl=$('#delight');if(dl)dl.style.width=Math.min(100,h.delight)+'%'}
$('#flip').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled||t.classList.contains('tile'))return;const h=S.f.cur,d=t.dataset;
 if(d.buy!==undefined){const x=S.f.list[+d.buy];if(S.cash<x.price)return;S.cash-=x.price;x.spent=x.price;S.f.cur=x;S.f.list.splice(+d.buy,1);board=null;sfx('cash');renderFlip();confetti(50);toast('You bought <b>'+esc(x.addr)+'</b>!')}
 else if(d.refresh){const c=+d.cost;if(S.cash<c)return;S.cash-=c;fillList();renderFlip()}
 else if(d.mg){mgOpen(d.mg)}
 else if(d.crew){const c=crewCost();if(S.cash<c)return;S.cash-=c;S.f.crew++;renderFlip()}
 else if(d.start){if(payTask(h,d.start))renderFlip()}
 else if(d.paint!==undefined){if(payTask(h,'paint',+d.paint)){renderFlip();if(+d.paint===h.want)toast('Buyers will love that color!')}}
 else if(d.instant){const k=nextTask(h,true);if(!k){toast('Start a job first.');return}if(S.gems<15)return;S.gems-=15;addWork(h,k,1e9);renderFlip()}
 else if(d.sell){if(!h.list){h.list=Date.now()+listDur(h);sfx('open');toast(`<b>Listed!</b> Buyers will tour it over the next ${Math.round(listDur(h)/1000)} seconds.`);renderFlip()}}
 else if(d.unlist){h.list=0;renderFlip()}
 else if(d.accept){if(!h.list||Date.now()<h.list)return;h.list=0;const v=hValue(h),p=v-h.spent;earn(v);S.f.sold++;inc('flipped');S.soc.flips.unshift(socHouse(h));if(S.soc.flips.length>8)S.soc.flips.pop();socMoment('flip',`Flipped a ${tierName(h.tier)} on ${h.addr} for ${fmt(v)}!`,{h:socHouse(h)});if(h.paint>=0&&done(h,'paint'))inc('paint:'+h.paint);const g=1+Math.floor(h.tier/2)+(h.delight>=100?2:0);addGems(g);addXP(20*(h.tier+1));S.f.cur=null;board=null;fillList();renderFlip();confetti(140);sfx('win');
  modal(`<h2>Sold!</h2><div class="hpic">${lotHTML(h)}</div><div class="big">${fmt(v)}</div><p style="font-weight:900">${p>=0?'Profit':'Loss'}: ${fmt(p)} · +${gem(g)}</p>${S.f.sold%2===0?`<p>${tierName(maxTier())} listings unlocked.</p>`:''}`)}});
/* paint match */
const BW=7,NC=5;
function newBoard(h){const cols=[h.want];while(cols.length<NC){const c=ri(PAINTS.length);if(!cols.includes(c))cols.push(c)}
 board={h,cols,t:[]};for(let i=0;i<BW*BW;i++){let c;do{c=ri(NC)}while((i%BW>=2&&board.t[i-1].c===c&&board.t[i-2].c===c)||(i>=BW*2&&board.t[i-BW].c===c&&board.t[i-BW*2].c===c));board.t.push({c,r:0,d:BW})}
 if(!hasMove())newBoard(h)}
function drawBoard(pop){const el=$('#board');if(!el||!board)return;el.innerHTML=board.t.map((t,i)=>{const c=PAINTS[board.cols[t.c]];return `<button class="tile${i===sel?' sel':''}${t.r?' roll':''}${pop&&pop.has(i)?' pop':''}${t.d&&!pop?' drop':''}" data-t="${i}" aria-label="${c[0]}" style="--c:${c[1]};--d:${t.d||0};--fd:${(.22+(t.d||0)*.05).toFixed(2)}s"><svg viewBox="0 0 24 24" fill="#fff" fill-opacity=".85" stroke="#2b1630" stroke-width="1.6" stroke-linejoin="round">${SHAPES[t.c]}</svg></button>`}).join('');if(!pop)board.t.forEach(t=>t.d=0)}
function findM(){const m=new Set(),runs=[];const T=board.t;
 for(let y=0;y<BW;y++){let x=0;while(x<BW){let e=x;while(e+1<BW&&T[y*BW+e+1].c===T[y*BW+x].c)e++;if(e-x>=2){const r=[];for(let k=x;k<=e;k++){m.add(y*BW+k);r.push(y*BW+k)}runs.push(r)}x=e+1}}
 for(let x=0;x<BW;x++){let y=0;while(y<BW){let e=y;while(e+1<BW&&T[(e+1)*BW+x].c===T[y*BW+x].c)e++;if(e-y>=2){const r=[];for(let k=y;k<=e;k++){m.add(k*BW+x);r.push(k*BW+x)}runs.push(r)}y=e+1}}
 return{m,runs}}
function hasMove(){const T=board.t;for(let i=0;i<T.length;i++)for(const j of[i+1,i+BW]){if((j===i+1&&i%BW===BW-1)||j>=T.length)continue;[T[i].c,T[j].c]=[T[j].c,T[i].c];const ok=findM().m.size>0;[T[i].c,T[j].c]=[T[j].c,T[i].c];if(ok)return true}return false}
function slideTiles(a,b,cb){const bd=$('#board');const ea=bd&&bd.children[a],eb=bd&&bd.children[b];if(!ea||!eb||RM){cb();return}ea.classList.remove('sel');eb.classList.remove('sel');const dx=eb.offsetLeft-ea.offsetLeft,dy=eb.offsetTop-ea.offsetTop;
 for(const[e,x,y]of[[ea,dx,dy],[eb,-dx,-dy]]){e.classList.remove('drop','pop');e.classList.add('slide');e.style.transform=`translate(${x}px,${y}px)`}setTimeout(cb,170)}
function trySwap(a,b){if(busy||!S.f.cur)return;if(Math.abs(a-b)!==BW&&!(Math.abs(a-b)===1&&Math.floor(a/BW)===Math.floor(b/BW)))return;
 const T=board.t;busy=true;sel=-1;[T[a],T[b]]=[T[b],T[a]];const ok=findM().m.size>0;[T[a],T[b]]=[T[b],T[a]];sfx('swish');
 slideTiles(a,b,()=>{if(!ok){sfx('nope');const bd=$('#board');const ea=bd.children[a],eb=bd.children[b];ea.style.transform='';eb.style.transform='';setTimeout(()=>{busy=false;drawBoard()},170);return}
  [T[a],T[b]]=[T[b],T[a]];resolve(findM(),b,1)})}
function resolve(f,at,chain){const T=board.t,h=board.h;const clear=new Set(f.m);
 let rolled=false;for(const i of f.m)if(T[i].r){rolled=true;const y=Math.floor(i/BW);for(let x=0;x<BW;x++)clear.add(y*BW+x)}
 let make=-1;for(const r of f.runs)if(r.length>=4){make=r.includes(at)?at:r[1];break}
 let fav=0,n=0;for(const i of clear){if(i===make)continue;n++;if(T[i].c===0)fav++}
 const amt=(n+fav)*workPow()*(1+(chain-1)*.25);inc('matches');h.delight=Math.min(100,h.delight+fav*1.2);
 const k=nextTask(h,true);if(k){const left=addWork(h,k,amt);if(left>0)crewWork(left)}else toast('Start a job to put your matches to work.');
 S.xp.handy+=n*.15;
 const bel=$('#board');if(bel){const tiles=bel.children;const cols=[...clear].map(i=>PAINTS[board.cols[T[i].c]][1]);const[cx,cy]=center(tiles[at]||bel);sparks(cx,cy,Math.min(24,6+n*2),cols.concat(['#fff']));
  if(chain>1||n>=5){const c=document.createElement('div');c.className='combo';c.textContent=chain>1?chain+'x combo!':n>=7?'Roller!':'Nice!';bel.parentNode.append(c);setTimeout(()=>c.remove(),800);bel.classList.remove('shake');void bel.offsetWidth;bel.classList.add('shake')}
  floatAt(tiles[at],'+'+Math.round(amt)+' work',fav?'#ffe08a':'#fff');
  const lot=$('#lot');if(lot){const r=lot.getBoundingClientRect();dust(r.left+r.width/2,r.top+r.height*.78,6);const me=$('#menpc');if(me){me.classList.remove('hop');void me.offsetWidth;me.classList.add('hop')}}}
 sfx('match',[n,chain,fav>0]);if(rolled)sfx('roller');if(make>=0)setTimeout(()=>sfx('gem'),150);
 drawBoard(clear);
 setTimeout(()=>{for(const i of clear){if(i===make){T[i].r=1;continue}T[i]=null}
  for(let x=0;x<BW;x++){const col=[];for(let y=BW-1;y>=0;y--)if(T[y*BW+x])col.push([T[y*BW+x],y]);let y=BW-1;for(const[t,oy]of col){t.d=y-oy;T[y*BW+x]=t;y--}const miss=y+1;for(;y>=0;y--)T[y*BW+x]={c:ri(NC),r:0,d:miss}}
  drawBoard();setTimeout(()=>sfx('land',BW),120);const f2=findM();if(f2.m.size){setTimeout(()=>resolve(f2,at,chain+1),280)}else{busy=false;if(!hasMove()){newBoard(h);sfx('shuffle');toast('No moves left. Fresh board!');drawBoard()}updFlip()}},230)}
let ps=null;
$('#flip').addEventListener('pointerdown',e=>{const t=e.target.closest('.tile');if(!t)return;ps={i:+t.dataset.t,x:e.clientX,y:e.clientY}});
$('#flip').addEventListener('pointerup',e=>{if(!ps)return;const dx=e.clientX-ps.x,dy=e.clientY-ps.y,i=ps.i;ps=null;
 if(Math.hypot(dx,dy)>18){const j=Math.abs(dx)>Math.abs(dy)?(dx>0&&i%BW<BW-1?i+1:dx<0&&i%BW>0?i-1:-1):(dy>0?i+BW:i-BW);if(j>=0&&j<BW*BW)trySwap(i,j);return}
 if(sel<0){sel=i;sfx('sel',board.t[i].c*2);drawBoard()}else if(sel===i){sel=-1;drawBoard()}else{const a=sel;if([1,BW].includes(Math.abs(a-i))&&!(Math.abs(a-i)===1&&Math.floor(a/BW)!==Math.floor(i/BW)))trySwap(a,i);else{sel=i;drawBoard()}}});

/* ================= your properties: keep a flip, collect rent, decorate it in 3D =================
   Save data lives in S.est: list = homes you own, stock = furniture in storage, sk = wallpaper and
   floors you bought, live = the home you live in. The 3D room itself is Estate3D in home3d.js. */
const EPAL=['#e8d2b0','#8a5a34','#ffffff','#2f3140','#ff6b8b','#ffc53d','#7cc27a','#3d9bff','#b48cff','#f08a3a','#1bb5a5','#c2456a'];
const ECAT=[['living','Living'],['bedroom','Bedroom'],['kitchen','Kitchen'],['bath','Bath'],['fun','Fun'],['wall','Wall'],['green','Plants & rugs']];
/* key: [name, category, width, depth, base price, comfort, default color, extras] */
const FURN0={
 sofa:['Cloud sofa','living',2.25,.9,120,9,'#c2456a',{seat:.48,sf:.08}],armchair:['Snug armchair','living',1.05,.85,70,6,'#3d9bff',{seat:.48,sf:.06}],bean:['Beanbag','living',.85,.85,35,4,'#ffc53d',{seat:.34}],coffee:['Coffee table','living',1.1,.6,45,4,'#8a5a34'],tv:['Big TV','living',1.4,.5,150,9,'#2f3140'],shelf:['Bookcase','living',1.15,.4,90,7,'#ff6b8b'],lamp:['Floor lamp','living',.45,.45,40,4,'#ffc53d'],fire:['Fireplace','living',1.8,.6,420,16,'#c2456a'],desk:['Computer desk','living',1.45,.7,160,8,'#e8d2b0'],
 bed:['Dream bed','bedroom',1.5,2.15,140,10,'#3d9bff'],bunk:['Bunk bed','bedroom',1.15,2.1,170,9,'#7cc27a'],dresser:['Dresser','bedroom',1.25,.55,80,6,'#e8d2b0'],wardrobe:['Wardrobe','bedroom',1.3,.65,130,8,'#b48cff'],
 counter:['Counter','kitchen',1.24,.7,75,5,'#1bb5a5'],sink:['Kitchen sink','kitchen',1.24,.7,95,6,'#1bb5a5'],stove:['Stove','kitchen',.82,.7,140,8,'#ffffff'],fridge:['Fridge','kitchen',.9,.75,180,9,'#ffffff'],dining:['Dining set','kitchen',1.75,1.9,200,12,'#e8d2b0'],chair:['Chair','kitchen',.5,.5,20,2,'#f08a3a',{seat:.48}],
 bath:['Bubble bath','bath',1.85,.95,240,12,'#ffffff'],toilet:['Toilet','bath',.5,.75,60,4,'#ffffff'],vanity:['Mirror vanity','bath',.95,.6,130,8,'#b48cff'],
 arcade:['Arcade machine','fun',.8,.95,380,14,'#b48cff'],piano:['Piano','fun',1.55,1.4,520,17,'#2f3140'],pool:['Pool table','fun',2.4,1.4,650,19,'#1bb5a5'],fish:['Fish tank','fun',1.25,.5,300,13,'#3d9bff'],player:['Record player','fun',.75,.55,190,9,'#8a5a34'],hottub:['Hot tub','fun',2,2,1200,26,'#8a5a34'],statue:['Twist sculpture','fun',.65,.65,900,18,'#ffc53d'],
 window:['Window','wall',2.2,.1,90,6,'#ff6b8b',{wall:1}],art:['Landscape painting','wall',1.05,.1,60,5,'#ffc53d',{wall:1}],abstract:['Bubble print','wall',.95,.1,85,6,'#ff6b8b',{wall:1}],mirror:['Round mirror','wall',1.05,.1,70,5,'#ffc53d',{wall:1}],clock:['Wall clock','wall',.7,.1,45,4,'#1bb5a5',{wall:1}],neon:['Neon heart','wall',1,.1,260,11,'#ff6b8b',{wall:1}],wshelf:['Wall shelf','wall',1.15,.1,55,5,'#8a5a34',{wall:1}],
 plant:['Leafy plant','green',.5,.5,30,4,'#7cc27a'],palm:['Indoor palm','green',.8,.8,75,7,'#ffffff'],rug:['Round rug','green',2.5,2,65,5,'#c2456a',{flat:1}],runner:['Striped runner','green',2.4,.9,50,4,'#3d9bff',{flat:1}]};
/* any key: the classics above, made-to-order pieces (g.type.style.number) or the player's own files (m.id) */
const FURN=new Proxy(FURN0,{get:(o,k)=>{if(o[k]||typeof k!=='string'||k[1]!=='.')return o[k];if(k[0]==='g'){const d=window.FurnGen&&FurnGen.def(k);return d?d.f:undefined}return k[0]==='m'?modDef(k.slice(2)):undefined}});
const EWALL=[['Cream','plain','#f6e7d2','#f6e7d2',0],['Blush stripe','stripe','#ffd3dd','#ffc0cf',40],['Sky dots','dots','#cfeaf8','#ffffff',45],['Sage leaves','leaf','#dcebd3','#a9cc9d',70],['Red brick','brick','#8f4f42','#c0705c',80],['Midnight stars','star','#2f3566','#ffd97a',120],['Lemon','plain','#ffe9a0','#ffe9a0',25],['Lilac stripe','stripe','#e4d8fa','#d2c0f5',45],['Mint tile','tile','#c9f0e2','#ffffff',60],['Peach leaves','leaf','#ffe0c8','#f5a878',75],['Charcoal','plain','#4a4d5e','#4a4d5e',55],['Checker pop','check','#fff6ea','#ffb7c8',90]];
const EFLOOR=[['Oak planks','planks','#c08a5a','#b07a4c',0],['White tile','tile','#f3f0ea','#cfc8bd',35],['Checkerboard','check','#fbf6ee','#3a3444',70],['Dark walnut','planks','#6b4630','#5d3b28',55],['Rose carpet','carpet','#e9a3b4','#ffffff',45],['Blue carpet','carpet','#7fa8d8','#ffffff',45],['Pale birch','planks','#e8d3ae','#dcc49a',50],['Mint check','check','#dff5ea','#9fdcc0',65],['Terracotta','tile','#d98a5f','#f0c09c',60],['Royal check','check','#efe4ff','#8f7ad0',110]];
/* room sets: finish one for bonus comfort, so there's always a small goal in every home */
const ESETS=[['Cozy living room',[['sofa','armchair'],['tv','fire'],['rug','runner'],['coffee']]],['Dreamy bedroom',[['bed','bunk'],['dresser','wardrobe'],['lamp']]],['Working kitchen',[['counter','sink'],['stove'],['fridge']]],['Dinner party',[['dining'],['plant','palm'],['art','abstract']]],['Spa bathroom',[['bath','hottub'],['toilet'],['vanity']]],['Study nook',[['desk'],['shelf'],['chair','armchair']]],['Game room',[['arcade'],['pool'],['bean']]],['Music lounge',[['piano'],['player'],['neon']]]];
const EMAX=12,ECAP=12*3600;
const estK=()=>cashK();
const eCost=k=>Math.round(FURN[k][4]*estK());
const eProp=id=>S.est.list.find(p=>p.id===id);
const eSize=p=>eRoom(p.tier).map(v=>v+(p.ex|0));
const eRoom=t=>[Math.min(11,6+t*.5),Math.min(9,5+t*.5)];
/* furnished rooms (split off by walls, 2 pieces or more) are named after what stands in them */
const EROOM={living:'Living room',bedroom:'Bedroom',kitchen:'Kitchen',bath:'Bathroom',fun:'Game room'};
function eRooms(p){if(!p.wl||!Object.keys(p.wl).length||!window.Estate3D)return[];const[w,d]=eSize(p),P=Estate3D.plan.rooms({w,d,wl:p.wl});if(P.list.length<2)return[];
 const c=P.list.map(()=>({}));for(const i of p.furn){const f=FURN[i.k];if(!f||i.x==null||f[7]&&(f[7].wall||f[7].flat))continue;const q=c[P.at(i.x,i.z)];if(q)q[f[1]]=(q[f[1]]||0)+1}
 return c.filter(q=>Object.values(q).reduce((a,b)=>a+b,0)>=2).map(q=>{const k=Object.keys(q).filter(x=>EROOM[x]).sort((a,b)=>q[b]-q[a])[0];return EROOM[k]||'Garden room'}).slice(0,8)}
/* worked out once per change, because rent and needs ask for it all the time */
const eMemo=new WeakMap(),eTouch=p=>eMemo.delete(p);
function eComfort(p){let r=eMemo.get(p);if(r)return r;const n={};let c=0;for(const i of p.furn){const f=FURN[i.k];if(!f)continue;const b=fBase(i.k);n[b]=(n[b]||0)+1;c+=f[5]*([1,.6,.3][n[b]-1]||.1)}
 const sets=ESETS.map(([t,q])=>[t,q.filter(a=>a.some(k=>n[k])).length,q.length,q.find(a=>!a.some(k=>n[k]))]);for(const s of sets)if(s[1]===s[2])c+=20;if(p.wall||Object.keys(p.wc||{}).length)c+=3;if(p.floor||Object.keys(p.fc||{}).length)c+=3;
 const rooms=eRooms(p);c+=rooms.length*6;r={c:Math.round(c),sets,rooms,stars:Math.min(5,Math.floor(c/60))};eMemo.set(p,r);return r}
const eRent=p=>p.val*.006*(1+Math.min(5,eComfort(p).c/60));/* per minute */
const eDue=p=>S.est.live===p.id?0:Math.floor(eRent(p)/60*Math.max(0,Math.min(ECAP,(Date.now()-p.at)/1000)));
const eStars=n=>`<span class="estars" role="img" aria-label="${n} of 5 stars">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;
function estInit(){const e=S.est;if(!e.mig){e.mig=1;const h=S.soc&&S.soc.homeH;if(h&&h.tk&&h.price&&!e.list.length){const p=eNew(h);e.live=p.id}}}
function eNew(h){const p={id:Date.now().toString(36)+ri(1e4).toString(36),tier:h.tier|0,addr:h.addr,hood:h.hood,name:'',house:socHouse(h),val:hValue(h),wall:0,floor:0,at:Date.now(),furn:[]};S.est.list.push(p);return p}
function eCollect(ps){let t=0;for(const p of ps){const d=eDue(p);if(d>0){t+=d;p.at=Date.now()}}if(t){earn(t);inc('rent',t);sfx('cash')}return t}
function eLive(p){eCollect(S.est.list);const old=eProp(S.est.live);if(old)old.at=Date.now();S.est.live=p.id;S.home=Math.max(S.home,p.tier+1);S.soc.homeH=p.house}
/* a well decorated home of your own also slows how fast your needs drop */
const eHomeF=()=>{const p=S.est&&eProp(S.est.live);return p?1-Math.min(.25,eComfort(p).c/900):1};

function estBand(){const L=S.est.list;if(!L.length)return `<div class="band estb"><div class="rib">Your properties</div><p class="mut" style="margin-top:-4px">Finish every job on a house, then <b>keep it</b> instead of selling. Homes you own pay rent, even while you're away, and you can decorate them in 3D.</p></div>`;
 const due=L.reduce((a,p)=>a+eDue(p),0);
 return `<div class="band estb"><div class="rib">Your properties</div><div class="esum"><span><b>${L.length}</b> of ${EMAX} homes</span><span><b id="etot">${fmt(L.reduce((a,p)=>a+(S.est.live===p.id?0:eRent(p)),0))}</b> rent a minute</span><button class="gold" data-est="collect" id="ecol" ${due?'':'disabled'}>Collect <span id="edue">${fmt(due)}</span></button></div>
 <div class="grid">${L.map(p=>{const c=eComfort(p),live=S.est.live===p.id;return `<div class="eprop"><div class="pic">${lotHTML(p.house)}${live?'<span class="ebadge">You live here</span>':''}</div><div class="einfo"><b>${esc(p.name||p.addr)}</b><small>${tierName(p.tier)} · ${esc(p.hood||'')}</small><div class="erow">${eStars(c.stars)}<small>Comfort ${c.c}</small><small>${live?'No rent while you live here':fmt(eRent(p))+' a minute'}</small></div><div class="ebtn"><button data-est="open" data-id="${p.id}">Decorate</button>${live?'':`<button class="ghost" data-est="live" data-id="${p.id}">Live here</button>`}<button class="ghost" data-est="sell" data-id="${p.id}">Sell</button></div></div></div>`}).join('')}</div></div>`}
function estUpd(){if(!$('#ecol'))return;const due=S.est.list.reduce((a,p)=>a+eDue(p),0);$('#edue').textContent=fmt(due);$('#ecol').disabled=!due}
function estKeep(h){if(S.est.list.length>=EMAX){toast(`You own ${EMAX} homes, the most you can hold. Sell one to make room.`);return}
 if(!h.tk.every(k=>done(h,k))){toast('Finish every job first, then you can keep it.');return}
 const go=live=>{h.list=0;const p=eNew(h);S.f.sold++;inc('flipped');inc('owned');addXP(20*(h.tier+1));S.soc.flips.unshift(p.house);if(S.soc.flips.length>8)S.soc.flips.pop();socMoment('home',`${live?'Moved into':'Bought to keep:'} a ${tierName(h.tier)} on ${h.addr}!`,{h:p.house});if(live)eLive(p);
  if(!S.est.gift){S.est.gift=1;for(const k of['sofa','lamp','rug','plant'])S.est.stock[k]=(S.est.stock[k]||0)+1}
  S.f.cur=null;board=null;fillList();save();renderFlip();confetti(120);sfx('win');estOpen(p.id)};
 modal(`<h2>Keep this house?</h2><div class="hpic">${lotHTML(h)}</div><p>Rent starts at about <b>${fmt(hValue(h)*.006)} a minute</b> and grows up to 6 times as you decorate. You can sell it later for ${fmt(hValue(h))}.</p>`,[{t:'Keep and rent it out',c:'gold',fn:()=>go(false)},{t:'Keep and live here',fn:()=>go(true)},{t:'Not yet',c:'ghost'}])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-est]');if(!b||b.disabled)return;const a=b.dataset.est,p=b.dataset.id&&eProp(b.dataset.id);
 if(a==='collect'){const t=eCollect(S.est.list);if(t){const[x,y]=center(b);floatXY(x,y-20,'+'+fmt(t),'#ffe14a');sparks(x,y,16,['#ffc53d','#fff'])}estUpd()}
 else if(a==='keep')estKeep(S.f.cur)
 else if(a==='open'&&p)estOpen(p.id)
 else if(a==='nile'){if(S.est.list.length)estOpen((eProp(S.est.live)||S.est.list[0]).id,'shop');else toast('Keep a house you flipped first, then you can furnish it here.')}
 else if(a==='live'&&p){eLive(p);save();renderFlip();toast(`<b>Welcome home!</b> You live at ${esc(p.name||p.addr)} now.`)}
 else if(a==='sell'&&p)modal(`<h2>Sell ${esc(p.name||p.addr)}?</h2><p>You get <b>${fmt(p.val+eDue(p))}</b>${eDue(p)?' including unpaid rent':''}. Its furniture goes back to your storage.</p>`,[{t:'Sell it',fn:()=>{eCollect([p]);earn(p.val);for(const i of p.furn)S.est.stock[i.k]=(S.est.stock[i.k]||0)+1;S.est.list=S.est.list.filter(x=>x!==p);if(S.est.live===p.id)S.est.live='';save();renderFlip();sfx('win');confetti(60)}},{t:'Keep it',c:'ghost'}])});

/* ================= Homebody: the furniture store =================
   Its own full-screen shop inside the home editor. Pieces come from FurnGen (home3d.js), the original
   collection in FURN0, and furniture files the player brought along. SH.keys is what the shelf shows now. */
const HBI='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 23 24 7l19 16v20H5z" fill="#f7ecd9" stroke="#1f2b26" stroke-width="3" stroke-linejoin="round"/><path d="M14 38v-8a3 3 0 0 1 6 0v2h8v-2a3 3 0 0 1 6 0v8z" fill="#d6593b" stroke="#1f2b26" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 31v-6a4 4 0 0 1 8 0v6" fill="#e9a23b" stroke="#1f2b26" stroke-width="2.5"/></svg>';
const hi=d=>`<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const AISLE=[['today','New today',hi('<path d="m16 4 3.4 7.6 8.1.9-6 5.5 1.7 8.1L16 22l-7.200 4.100 1.700-8.100-6-5.500 8.100-.9z"/>')],['living','Living room',hi('<path d="M7 15v-3a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3M4 17a3 3 0 0 1 6 0v3h12v-3a3 3 0 0 1 6 0v7H4z"/>')],['bedroom','Bedroom',hi('<path d="M4 25V9M4 21h24v4M28 21v-4a4 4 0 0 0-4-4H12v8"/><circle cx="8" cy="16" r="2"/>')],['kitchen','Kitchen',hi('<path d="M9 5v8a3 3 0 0 0 3 0V5M10.500 13v14M22 27V5c-4 2-5 7-4 12h4"/>')],['bath','Bathroom',hi('<path d="M4 17h24v2a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7zM8 17V8a3 3 0 0 1 6 0"/>')],['fun','Fun & hobbies',hi('<path d="M9 11h14a5 5 0 0 1 5 5v3a4 4 0 0 1-7 2.500L20 20h-8l-1 1.500A4 4 0 0 1 4 19v-3a5 5 0 0 1 5-5zM10 14v4M8 16h4M21 16h.1"/>')],['decor','Lamps & decor',hi('<path d="M11 5h10l4 11H7zM16 16v9M11 27h10"/>')],['wall','Walls & windows',hi('<path d="M5 6h22v20H5zM9 22l5-7 4 4 3-3 3 6"/>')],['green','Plants',hi('<path d="M10 19h12l-1.500 8h-9zM16 19v-6M16 13c0-5 4-7 8-7 0 5-3 7-8 7zM16 15c0-4-3-6-7-6 0 4 3 6 7 6z"/>')],['rugs','Rugs',hi('<path d="M6 8h20v16H6zM10 12h12v8H10zM6 8l-2-2M26 8l2-2M6 24l-2 2M26 24l2 2"/>')],['classic','Classics',hi('<path d="M8 5h16v22l-8-6-8 6z"/>')],['mine','My mods',hi('<path d="M5 9h9l3 3h10v14H5zM16 15v7M12.500 18.500h7"/>')]];
const SH={el:null,a:'today',st:'any',q:'',n:0,keys:[],end:false,pk:null,pc:null,sp:0,seed:''};
const shSeed=()=>new Date().toLocaleDateString('en-CA');
const shDeal=k=>SH.deal&&SH.deal.has(k)?.7:1,shCost=k=>Math.round(eCost(k)*shDeal(k));
const shWords={sofa:'couch seat',loveseat:'couch sofa',armchair:'seat',bean:'beanbag cushion',tv:'television media',shelf:'bookshelf books',sideboard:'storage',fire:'fireplace',nightstand:'bedside',dresser:'drawers storage',wardrobe:'closet clothes',dressing:'makeup vanity mirror',counter:'cabinet',stove:'oven cooker',fridge:'refrigerator',table:'dining',round:'dining bistro',stool:'bar',bath:'tub bathtub',vanity:'sink mirror',washer:'laundry dryer',arcade:'game',fish:'aquarium',toys:'kids toy',floorlamp:'light',tablelamp:'light',screen:'divider',clockcase:'clock',paint:'art picture',gallery:'art pictures',curtain:'window',sconce:'light',hanging:'tapestry',pot:'plant cactus',tree:'plant',planter:'flowers plant',carpet:'rug',circle:'rug',fluffy:'rug shag',desk:'computer office'};
function shopOpen(a){if(!ED.el||SH.el)return;const seed=shSeed();SH.seed=seed;SH.deal=new Set(FurnGen.shelf('all','any',seed,0,6));if(a)SH.a=a;SH.q='';SH.pk=null;edArm(null);
 const el=SH.el=document.createElement('div');el.id='hbs';el.setAttribute('role','dialog');el.setAttribute('aria-label','Homebody furniture store');
 el.innerHTML=`<header class="hbh"><button class="hbk" data-sh="close" aria-label="Back to your home">${hi('<path d="M20 6 10 16l10 10"/>')}<span>Your home</span></button><div class="hbl">${HBI}<b>Homebody</b></div><div class="hbc" aria-label="Your money"></div></header><div class="hbaw" aria-hidden="true"></div>
 <div class="hbm"><nav class="hba" aria-label="Departments">${AISLE.map(([k,t,i])=>`<button data-sha="${k}">${i}<span>${t}</span></button>`).join('')}</nav>
 <main class="hbv" tabindex="-1"><div class="hbf"><label class="hbq">${hi('<circle cx="14" cy="14" r="8"/><path d="m20 20 7 7"/>')}<input type="search" placeholder="Search sofas, lamps, retro…" aria-label="Search the store" autocomplete="off"></label><div class="hbst" role="group" aria-label="Style"><button data-shs="any">All styles</button>${FurnGen.styles.map(([k,n])=>`<button data-shs="${k}">${n}</button>`).join('')}</div></div><div class="hbo"></div><div class="hbg"></div></main></div><div class="hbp" hidden></div>`;
 ED.el.append(el);const v=el.querySelector('.hbv'),q=el.querySelector('.hbq input');v.addEventListener('scroll',()=>{if(v.scrollTop+v.clientHeight>v.scrollHeight-500)shMore()},{passive:true});let to;q.addEventListener('input',()=>{clearTimeout(to);to=setTimeout(()=>{SH.q=q.value.trim().toLowerCase();shList()},220)});
 for(const t of['dragover','drop'])el.addEventListener(t,e=>{if(![...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files'))return;e.preventDefault();el.classList.toggle('over',t==='dragover');if(t==='drop')modFiles(e.dataTransfer.files)});el.addEventListener('dragleave',e=>{if(e.target===el||!el.contains(e.relatedTarget))el.classList.remove('over')});
 sfx('door');shList();el.querySelector('.hbk').focus({preventScroll:true})}
function shopClose(){if(!SH.el)return;SH.el.remove();SH.el=null;SH.pk=null;edHead();edTool();edDraw()}
function shList(){const el=SH.el,v=el.querySelector('.hbv');SH.keys=[];SH.n=0;SH.end=false;el.querySelector('.hbc').textContent=fmt(S.cash);
 el.querySelectorAll('[data-sha]').forEach(b=>{const on=!SH.q&&b.dataset.sha===SH.a;b.classList.toggle('on',on);if(on){b.setAttribute('aria-current','page');b.scrollIntoView({block:'nearest',inline:'center'})}else b.removeAttribute('aria-current')});
 el.querySelectorAll('[data-shs]').forEach(b=>{const on=b.dataset.shs===SH.st;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});el.querySelector('.hbst').hidden=!SH.q&&(SH.a==='classic'||SH.a==='mine');
 const o=el.querySelector('.hbo'),A=AISLE.find(a=>a[0]===SH.a);if(SH.q)o.innerHTML=`<h2>Results for “${esc(SH.q)}”</h2>`;
 else if(SH.a==='today')o.innerHTML=`<div class="hbd"><h2>Today’s markdowns</h2><p>30% off these six until midnight. Everything below is new today too.</p><div class="hbdr">${[...SH.deal].map(shCard).join('')}</div></div><h2>Just arrived</h2>`;
 else if(SH.a==='mine')o.innerHTML=modIntro();else o.innerHTML=`<h2>${A[1]}</h2>`;
 el.querySelector('.hbg').innerHTML='';v.scrollTop=0;shMore()}
/* what a search or a department holds, a page at a time; made-to-order pieces never run out */
function shFind(){const w=SH.q.split(/\s+/).filter(Boolean),st=FurnGen.styles.find(([k,n])=>w.includes(k)||w.includes(n.toLowerCase())),rest=w.filter(x=>!st||x!==st[0]&&x!==st[1].toLowerCase()),hit=t=>rest.every(x=>{const y=x.replace(/s$/,'');return(t+' '+FurnGen.TY[t][0].join(' ')+' '+FurnGen.TY[t][1]+' '+(shWords[t]||'')).toLowerCase().includes(y)});
 const only=Object.keys(FurnGen.TY).filter(hit),own=[...Object.keys(FURN0),...modKeys()].filter(k=>!st&&rest.every(x=>FURN[k][0].toLowerCase().includes(x.replace(/s$/,''))));return{only,own,st:st?st[0]:SH.st}}
function shMore(){if(!SH.el||SH.end)return;const g=SH.el.querySelector('.hbg'),N=24;let ks=[];
 if(SH.q){const f=shFind();if(!SH.n)ks=f.own;ks=ks.concat(f.only.length?FurnGen.shelf('all',f.st,'s'+SH.seed,SH.n,N,f.only):[]);if(!f.only.length){SH.end=true;if(!ks.length)g.innerHTML='<p class="hbe">Nothing matches that. Try a piece like “lamp”, or a style like “retro”.</p>'}}
 else if(SH.a==='classic'){ks=Object.keys(FURN0);SH.end=true}else if(SH.a==='mine'){ks=modKeys();SH.end=true}
 else ks=FurnGen.shelf(SH.a==='today'?'all':SH.a,SH.st,SH.seed,SH.n+(SH.a==='today'?6:0),N);
 SH.n+=N;const seen=new Set(SH.keys);ks=ks.filter(k=>!seen.has(k));SH.keys.push(...ks);g.insertAdjacentHTML('beforeend',ks.map(shCard).join(''))}
function shCard(k){const f=FURN[k],c=shCost(k),d=shDeal(k)<1;return `<button class="hbi${S.cash<c?' far':''}" data-shk="${k}"><span class="hbt">${thumb(k)}</span><b>${esc(f[0])}</b><span class="hbpr">${d?`<s>${fmt(eCost(k))}</s> `:''}${c?fmt(c):'Free'}</span></button>`}
/* one piece up close, turning slowly */
function shItem(k,keep){const f=FURN[k];if(!f)return;SH.pk=k;if(!keep){SH.pc=f[6];SH.sp=.5}const g=k.startsWith('g.')&&FurnGen.def(k),c=shCost(k),own=S.est.stock[k]|0,p=SH.el.querySelector('.hbp'),mod=k.startsWith('m.')&&S.est.mods[k.slice(2)],sim=g?FurnGen.shelf(f[1],g.st,k,0,6).filter(x=>x!==k):[];
 const cols=mod?null:[...new Set([...(g?g.cols:[f[6]]),...EPAL])].slice(0,14);
 p.hidden=false;p.innerHTML=`<div class="hbx" role="group" aria-label="${esc(f[0])}"><button class="hbz" data-sh="back" aria-label="Back to the shelves">${hi('<path d="m8 8 16 16M24 8 8 24"/>')}</button><div class="hbstg"><canvas width="560" height="420"></canvas></div><div class="hbin"><h2>${esc(f[0])}</h2><p class="hbmeta">${g?`${ST0(g.st)} style. `:mod?'From your files. ':''}${f[7]&&f[7].wall?`Hangs on a wall, ${f[2]} wide.`:`${f[2]} by ${f[3]} squares.`} <b>+${f[5]} comfort</b></p>
 ${mod?(mod.sw>1?`<div class="hbcol">${modSw(k,SH.pc)}</div>`:''):`<div class="hbcol">${cols.map((x,i)=>`<button data-shc="${x}" aria-label="Color ${i+1}" class="${x===SH.pc?'on':''}" style="--sw:${x}"></button>`).join('')}</div>`}
 <div class="hbbuy"><b>${c?fmt(c):'Free'}</b><button data-sh="place" ${S.cash<c&&!own?'disabled':''}>${own?'Place the one I own':'Buy and place'}</button><button class="ghost" data-sh="keep" ${S.cash<c?'disabled':''}>Send to storage</button></div>${S.cash<c&&!own?`<p class="hbneed">You need ${fmt(c-S.cash)} more.</p>`:''}
 ${mod?`<div class="hbmod"><label>Works like <select data-modk="${k}">${MKIND.map(([x,n])=>`<option value="${x}" ${x===mod.k?'selected':''}>${n}</option>`).join('')}</select></label><button class="ghost" data-sh="forget">Remove this file</button></div>`:''}
 ${sim.length?`<h3>Goes well with it</h3><div class="hbsim">${sim.map(shCard).join('')}</div>`:''}</div></div>`;p.scrollTop=0;if(!keep){sfx('open');p.querySelector('.hbz').focus({preventScroll:true})}shSpin(0)}
const ST0=k=>(FurnGen.styles.find(s=>s[0]===k)||[])[1]||'';
let shT=0;function shSpin(dt){if(!SH.pk||!SH.el)return;if(!RM)SH.sp+=dt*.6;shT-=dt;if(dt&&shT>0)return;shT=.045;const c=SH.el.querySelector('.hbstg canvas');if(!c)return;const f=FURN[SH.pk],wall=f[7]&&f[7].wall;try{Estate3D.thumb(SH.pk,SH.pc,f,560,420,wall?Math.sin(SH.sp)*.5:SH.sp,c)}catch(e){SH.pk=null}}
function shBuy(place){const k=SH.pk,c=shCost(k),own=S.est.stock[k]|0,use=place&&own;if(!use){if(S.cash<c)return;S.cash-=c;S.est.stock[k]=own+1;inc('furn');sfx('cash')}
 if(!place){save();toast(`${esc(FURN[k][0])} is in storage.`);SH.el.querySelector('.hbc').textContent=fmt(S.cash);shItem(k,true);return}const col=SH.pc;shopClose();if(ED.mode!=='furn')edMode('furn',true);edPut(k,null,col)}
document.addEventListener('click',e=>{if(!SH.el||!SH.el.contains(e.target))return;const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.shk)shItem(d.shk);else if(d.sha){SH.a=d.sha;SH.q='';SH.el.querySelector('.hbq input').value='';sfx('click');shList()}else if(d.shs){SH.st=d.shs;sfx('click');shList()}else if(d.shc){SH.pc=d.shc;sfx('pop');shItem(SH.pk,true)}
 else if(d.sh==='close'){sfx('click');shopClose()}else if(d.sh==='back'){SH.pk=null;SH.el.querySelector('.hbp').hidden=true;SH.el.querySelector('.hbp').innerHTML='';sfx('click')}else if(d.sh==='place')shBuy(true);else if(d.sh==='keep')shBuy(false);else if(d.sh==='pickf')SH.el.querySelector('#modf').click();else if(d.sh==='forget')modForget(SH.pk)});
document.addEventListener('keydown',e=>{if(!SH.el||mq.length)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(SH.pk)SH.el.querySelector('[data-sh="back"]').click();else shopClose()}else if(!/^(Tab|Enter| |Arrow)/.test(e.key))e.stopImmediatePropagation()},true);

/* ---- bring your own furniture ----
   Files are read on this computer by SimsPack (home3d.js) and kept in this browser's own database. The save only
   holds a small card per piece (S.est.mods), so a home still loads on a device that doesn't have the files. */
const MKIND=[['decor','Decoration'],['sofa','Sofa'],['armchair','Chair to sit in'],['bed','Bed'],['coffee','Table'],['desk','Desk'],['shelf','Shelf'],['dresser','Drawers or cabinet'],['wardrobe','Wardrobe'],['tv','TV'],['lamp','Lamp'],['fire','Fireplace'],['fridge','Fridge'],['stove','Stove'],['counter','Counter'],['bath','Bath or shower'],['toilet','Toilet'],['vanity','Mirror vanity'],['arcade','Game or toy'],['piano','Instrument'],['plant','Plant'],['art','Wall picture'],['mirror','Wall mirror'],['window','Window'],['rug','Rug']];
const MWALL={art:1,mirror:1,window:1},modKeys=()=>Object.keys(S.est.mods||{}).map(i=>'m.'+i).reverse();
const fBase=k=>k[1]!=='.'?k:k[0]==='g'?(FurnGen.def(k)||{}).base:((S.est.mods||{})[k.slice(2)]||{}).k;
function modDef(id){const m=(S.est.mods||{})[id];if(!m)return;const seat=m.k==='sofa'||m.k==='armchair'?{seat:.48,sf:.06}:null,ex=m.wall?{wall:1}:m.k==='rug'?{flat:1}:seat||undefined,cat={sofa:'living',armchair:'living',coffee:'living',desk:'living',shelf:'living',tv:'living',fire:'living',lamp:'decor',bed:'bedroom',dresser:'bedroom',wardrobe:'bedroom',fridge:'kitchen',stove:'kitchen',counter:'kitchen',bath:'bath',toilet:'bath',vanity:'bath',arcade:'fun',piano:'fun',plant:'green',rug:'rugs',art:'wall',mirror:'wall',window:'wall'}[m.k]||'decor';return[m.n,cat,m.w,m.d,m.p,m.cf,'s0',ex]}
const mdb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('fable-mods',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const mtx=async(mode,f)=>{const d=await mdb();try{return await new Promise((res,rej)=>{const t=d.transaction('m',mode),q=f(t.objectStore('m'));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})}finally{d.close()}};
const blobCanvas=async b=>{const i=await createImageBitmap(b,{premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c};
async function modLive(r){Estate3D.mods.set(r.id,{meshes:r.meshes,sw:r.sw,tex:await Promise.all(r.tex.map(blobCanvas))})}
let modsIn=null;const modsLoad=()=>modsIn||(modsIn=(async()=>{if(!Object.keys(S.est.mods||{}).length)return 0;let n=0;try{for(const r of await mtx('readonly',s=>s.getAll())||[])if(S.est.mods[r.id]&&!Estate3D.mods.has(r.id)){await modLive(r);n++}}catch(e){console.warn('mods:',e)}return n})());
/* a small synchronous inflate: a mod file holds dozens of tiny compressed parts, and the browser's own stream waits a frame for each */
const inflate=(()=>{const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
 const tree=ls=>{const c=new Uint16Array(16),n=new Uint16Array(16);for(const l of ls)c[l]++;c[0]=0;let v=0;for(let i=1;i<16;i++){v=v+c[i-1]<<1;n[i]=v}/* lookup by 15 bits, low bit first: symbol<<4 | length */const t=new Uint16Array(32768);for(let i=0;i<ls.length;i++){const l=ls[i];if(!l)continue;let q=n[l]++,r=0;for(let k=0;k<l;k++){r=r<<1|q&1;q>>=1}for(let k=r;k<32768;k+=1<<l)t[k]=i<<4|l}return t};
 let fl,fd;return(d,kind='deflate',size=0)=>{let p=kind==='deflate'?2:0,b=0,n=0,o=new Uint8Array(size||Math.max(1024,d.length*4)),w=0;const need=k=>{while(n<k){b|=(p<d.length?d[p]:0)<<n;p++;n+=8}if(p>d.length+8)throw Error('inflate: cut short')},bits=k=>{if(!k)return 0;need(k);const v=b&(1<<k)-1;b>>>=k;n-=k;return v},sym=t=>{need(15);const e=t[b&32767],l=e&15;if(!l)throw Error('inflate: bad code');b>>>=l;n-=l;return e>>4},room=k=>{if(w+k>o.length){if(w+k>4e8)throw Error('inflate: too large');const q=new Uint8Array(Math.max(o.length*2,w+k));q.set(o);o=q}};
 for(let last=0;!last;){last=bits(1);const t=bits(2);if(t===0){p-=n>>3;b=n=0;const l=d[p]|d[p+1]<<8;p+=4;if(p+l>d.length)throw Error('inflate: cut short');room(l);o.set(d.subarray(p,p+l),w);w+=l;p+=l;continue}if(t===3)throw Error('inflate: bad block');let L,D;if(t===1){if(!fl){const q=new Uint8Array(288);q.fill(8,0,144);q.fill(9,144,256);q.fill(7,256,280);q.fill(8,280);fl=tree(q);fd=tree(new Uint8Array(30).fill(5))}L=fl;D=fd}else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=new Uint8Array(19);for(let i=0;i<hc;i++)cl[OR[i]]=bits(3);const ct=tree(cl),ls=new Uint8Array(hl+hd);for(let i=0;i<hl+hd;){const s=sym(ct);if(s<16)ls[i++]=s;else{const v=s===16?ls[i-1]:0;let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(r--&&i<hl+hd)ls[i++]=v}}L=tree(ls.subarray(0,hl));D=tree(ls.subarray(hl))}
  for(;;){const s=sym(L);if(s<256){if(w===o.length)room(1);o[w++]=s}else if(s===256)break;else{const l=LB[s-257]+bits(LX[s-257]),q=sym(D),g=DB[q]+bits(DX[q]);if(g>w)throw Error('inflate: bad distance');room(l);for(let i=0;i<l;i++,w++)o[w]=o[w-g]}}}return o.slice(0,w)}})();
/* zip files: most custom content is shared zipped */
function unzip(buf){const v=new DataView(buf),b=new Uint8Array(buf),out=[];let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)return out;let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);for(let i=0;i<n&&p+46<=b.length&&v.getUint32(p,true)===0x02014b50;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),us=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),o=v.getUint32(p+42,true),name=new TextDecoder().decode(b.subarray(p+46,p+46+nl));p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);if(!/\.(package|glb)$/i.test(name)||us>2e8)continue;const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=b.subarray(s,s+cs);out.push({name:name.split('/').pop(),buf:(m===8?inflate(d,'raw',us):d.slice()).buffer})}return out}
const modGuess=(n,w,d,h,wall)=>{if(wall)return/mirror/i.test(n)?'mirror':/window|curtain/i.test(n)?'window':'art';const t=[[/sofa|couch|loveseat|settee/i,'sofa'],[/bed(?!side)|crib|mattress/i,'bed'],[/chair|stool|seat|pouf|bench/i,'armchair'],[/rug|carpet/i,'rug'],[/desk/i,'desk'],[/shel|book|case|rack/i,'shelf'],[/table/i,'coffee'],[/dresser|drawer|cabinet|nightstand|sideboard|bedside/i,'dresser'],[/wardrobe|closet|armoire/i,'wardrobe'],[/\btv\b|televis/i,'tv'],[/lamp|light/i,'lamp'],[/fireplace/i,'fire'],[/fridge|refrig/i,'fridge'],[/stove|oven/i,'stove'],[/counter|island/i,'counter'],[/bath|tub|shower/i,'bath'],[/toilet/i,'toilet'],[/sink|vanity/i,'vanity'],[/plant|flower|tree|cactus/i,'plant'],[/piano|guitar|drum/i,'piano'],[/arcade|console|toy|game/i,'arcade']].find(x=>x[0].test(n));return t?t[1]:h<.06&&w*d>.8?'rug':'decor'};
const modWhy={old:'was made for an older game in the series. Only The Sims 4 files work.',clothes:'is clothing, hair or makeup, not furniture.',recolor:'only holds new colors or pictures for something built into the game it was made for, so there is no furniture shape inside.',broken:'holds furniture in a layout this game can’t read.',other:'has no furniture in it.',big:'is too large.',rar:'is a compressed folder type this game can’t open. Extract it first, then add the .package files.',type:'is not a furniture file. Add .package, .zip or .glb files.',no3d:'needs the 3D model reader, which could not load.'};
const pxBlob=(p)=>new Promise(res=>{const c=document.createElement('canvas');c.width=p.w;c.height=p.h;c.getContext('2d').putImageData(new ImageData(p.d,p.w,p.h),0,0);c.toBlob(res,'image/webp',.9)});
async function modPack(it,id){/* reader output -> what we store */const w=it.hi[0]-it.lo[0],h=it.hi[1]-it.lo[1],d=it.hi[2]-it.lo[2],wall=d<.32&&it.lo[2]>-.06&&h>.15&&w>.1&&!/shelf tall|curtain rod/i.test(it.name);const cx=(it.hi[0]+it.lo[0])/2,cz=(it.hi[2]+it.lo[2])/2,cy=(it.hi[1]+it.lo[1])/2;
 for(const m of it.meshes)for(let i=0;i<m.pos.length;i+=3){m.pos[i]-=cx;if(wall){m.pos[i+1]-=cy;m.pos[i+2]-=it.lo[2]-.005}else{m.pos[i+2]-=cz;m.pos[i+1]-=Math.min(0,it.lo[1])}}
 const tex=[],ix=new Map(),sw=[];for(const s of it.swatches)sw.push(await Promise.all(s.map(async q=>{if(!q.pic)return{c:q.col?'#'+q.col.map(v=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0')).join(''):'#cfc6bd'};if(!ix.has(q.pic)){ix.set(q.pic,tex.length);tex.push(pxBlob(q.pic))}return{t:ix.get(q.pic)}})));
 const r2=v=>Math.max(.15,Math.round(v*20)/20),kind=modGuess(it.name,w,d,h,wall),p=Math.max(10,Math.min(600,Math.round((it.price||80)*.3)));
 return{rec:{id,meshes:it.meshes,sw,tex:await Promise.all(tex)},card:{n:(it.name||'Custom piece').slice(0,36),k:kind,w:r2(w),d:wall?.1:r2(d),h:+h.toFixed(2),wall:wall?1:0,p,cf:Math.max(2,Math.min(16,Math.round(p/14)+2)),sw:sw.length}}}
/* a .glb scene: every mesh flattened into plain arrays, first picture of each material */
async function glbItem(buf,name){const T=window.THREE;if(!T.GLTFLoader)await new Promise((a,b)=>{const s=document.createElement('script');s.src='vendor/GLTFLoader.js';s.onload=a;s.onerror=b;document.head.append(s)});const gl=await new Promise((a,b)=>new T.GLTFLoader().parse(buf,'',a,b));const meshes=[],sw=[],B=new T.Box3();gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(!o.isMesh||meshes.length>40)return;const g=o.geometry.clone();if(g.attributes.position.isInterleavedBufferAttribute)for(const k of['position','normal','uv'])if(g.attributes[k]&&g.attributes[k].isInterleavedBufferAttribute)g.setAttribute(k,g.attributes[k].clone());g.applyMatrix4(o.matrixWorld);g.computeBoundingBox();B.union(g.boundingBox);const m=Array.isArray(o.material)?o.material[0]:o.material,P=g.attributes.position,n=P.count,ix=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i);let pic=null;const im=m&&m.map&&m.map.image;if(im){const k=Math.min(1,512/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k|0);c.height=Math.max(1,im.height*k|0);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height);pic={w:c.width,h:c.height,d:d.data}}const col=m&&m.color?m.color.clone().convertLinearToSRGB().toArray():null;meshes.push({pos:Float32Array.from(P.array),nor:g.attributes.normal?Float32Array.from(g.attributes.normal.array):null,uv:g.attributes.uv?Float32Array.from(g.attributes.uv.array):null,ix});sw.push({pic,col})});if(!meshes.length)return null;
 /* models come in every size: fit odd ones into a room */const z=B.getSize(new T.Vector3()),mx=Math.max(z.x,z.y,z.z),k=mx>3.2||mx<.2?1.2/mx:1;for(const m of meshes)for(let i=0;i<m.pos.length;i++)m.pos[i]*=k;const lo=B.min.multiplyScalar(k),hi2=B.max.multiplyScalar(k);for(const m of meshes)for(let i=1;i<m.pos.length;i+=3)m.pos[i]-=lo.y;
 return{name:name.replace(/\.glb$/i,'').replace(/[_-]+/g,' '),price:120,lo:[lo.x,0,lo.z],hi:[hi2.x,hi2.y-lo.y,hi2.z],meshes,swatches:[sw]}}
let modBusy=false;
async function modFiles(list){if(modBusy)return;const files=[...list];if(!files.length)return;modBusy=true;const bad=[],add=[];const box=SH.el&&SH.el.querySelector('.hbo');const say=t=>{const m=SH.el&&SH.el.querySelector('.hbdrop b');if(m)m.textContent=t};
 try{for(let i=0;i<files.length;i++){const f=files[i];say(`Reading ${i+1} of ${files.length}…`);await new Promise(r=>setTimeout(r));let parts;try{if(f.size>3e8){bad.push([f.name,'big']);continue}if(/\.(rar|7z)$/i.test(f.name)){bad.push([f.name,'rar']);continue}const buf=await f.arrayBuffer();if(/\.zip$/i.test(f.name)){parts=unzip(buf);if(!parts.length)bad.push([f.name,'other'])}else if(/\.(package|glb)$/i.test(f.name))parts=[{name:f.name,buf}];else{bad.push([f.name,/\.sims3pack|\.sims2pack/i.test(f.name)?'old':'type']);continue}}catch(e){bad.push([f.name,'broken']);continue}
   for(const q of parts)try{let r;if(/\.glb$/i.test(q.name)){let g;try{g=await glbItem(q.buf,q.name)}catch(e){bad.push([q.name,window.THREE.GLTFLoader?'broken':'no3d']);continue}r={items:g?[g]:[],why:g?'':'other'}}else r=await SimsPack.read(q.buf,d=>inflate(d));if(!r.items.length){bad.push([q.name,r.why]);continue}
    for(let j=0;j<r.items.length;j++){const id=(FurnGen.hash(q.name+q.buf.byteLength+'.'+j).toString(36)+FurnGen.hash(j+'x'+q.name).toString(36)).slice(0,11),x=await modPack(r.items[j],id);if(!x.rec.meshes.length)continue;const old=S.est.mods[id];await mtx('readwrite',s=>s.put(x.rec));await modLive(x.rec);S.est.mods[id]=old?Object.assign(x.card,{k:old.k,wall:old.wall}):x.card;delete ED.thumbs['m.'+id];add.push('m.'+id)}}catch(e){console.warn('mod file',q.name,e);bad.push([q.name,e&&e.name==='QuotaExceededError'?'big':'broken'])}}}
 finally{modBusy=false}
 save();if(add.length){sfx('win');if(ED.p&&Estate3D.S)Estate3D.load(edState(ED.p),true)}else sfx('nope');if(SH.el){SH.a='mine';SH.q='';shList()}
 const n=add.length;if(bad.length)modal(`<h2>${n?`Added ${n} piece${n>1?'s':''}`:'Nothing added'}</h2><p>${bad.length===1?'One file didn’t work:':`${bad.length} files didn’t work:`}</p><ul class="hbbad">${bad.slice(0,12).map(([f,w])=>`<li><b>${esc(f)}</b> ${modWhy[w]||modWhy.broken}</li>`).join('')}</ul>${bad.length>12?`<p class="mut">and ${bad.length-12} more</p>`:''}`,[{t:'OK'}]);else toast(`Added <b>${n}</b> piece${n>1?'s':''} to My mods.`)}
function modIntro(){return `<div class="hbmine"><label class="dropz hbdrop"><input id="modf" type="file" multiple hidden accept=".package,.zip,.glb">${hi('<path d="M16 21V6M10 12l6-6 6 6M5 20v6h22v-6"/>')}<b>Drop furniture files here</b><small>or tap to choose them</small></label><div><h2>Bring your own furniture</h2><p>Already have custom content for The Sims 4? Add the <b>.package</b> files, or a <b>.zip</b> of them, and use the pieces here with all their color choices. 3D models in <b>.glb</b> work too.</p><p class="mut">Files stay on this device. Recolors of built-in items have no shape inside, so those can’t be added.</p></div></div>`}
document.addEventListener('change',e=>{if(e.target.id==='modf'){modFiles(e.target.files);e.target.value=''}else if(e.target.dataset&&e.target.dataset.modk){const k=e.target.dataset.modk,m=S.est.mods[k.slice(2)];if(!m)return;m.k=e.target.value;for(const p of S.est.list)eTouch(p);save();if(ED.p)Estate3D.load(edState(ED.p),true);shItem(k,true)}});
const modSw=(k,c)=>{const m=S.est.mods[k.slice(2)];return Array.from({length:Math.min(24,m?m.sw:0)},(_,i)=>`<button class="msw${c==='s'+i?' on':''}" data-${SH.pk?'shc':'edcol'}="s${i}" aria-label="Color ${i+1}">${thumb(k,'s'+i)}</button>`).join('')};
function modForget(k){const id=k.slice(2),used=S.est.list.reduce((a,p)=>a+p.furn.filter(i=>i.k===k).length,0)+(S.est.stock[k]|0);modal(`<h2>Remove ${esc(FURN[k][0])}?</h2><p>${used?`It also leaves your homes and storage (${used} placed or stored). `:''}Your original file is not touched.</p>`,[{t:'Remove',fn:()=>{for(const p of S.est.list){p.furn=p.furn.filter(i=>i.k!==k);eTouch(p)}delete S.est.stock[k];delete S.est.mods[id];Estate3D.mods.delete(id);mtx('readwrite',s=>s.delete(id)).catch(()=>{});ED.un=[];ED.re=[];ED.snap=edSnap();ED.sel=null;Estate3D.load(edState(ED.p),true);edUndoUI();SH.pk=null;const p=SH.el.querySelector('.hbp');p.hidden=true;p.innerHTML='';shList();save()}},{t:'Keep it',c:'ghost'}])}

/* --- the home screen: Live (use your furniture), Furnish, Build (rooms, walls, paint) ---
   Extra save fields on a home, all optional: wl = inside walls, fc / wc = painted floor squares and wall
   faces, ex = times expanded. The floor plan format is described at PL in home3d.js. */
const EDV='<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">';
const ETOOL=[['room','Room','Drag from corner to corner to make a room.',EDV+'<path d="M5 8h22v17H5z"/><path d="M13 25h6" stroke="var(--paper)" stroke-width="5"/></svg>'],
 ['wall','Wall','Drag along the grid to put up a wall.',EDV+'<path d="M4 9h24v14H4zM4 16h24M12 9v7M20 9v7M8 16v7M16 16v7M24 16v7"/></svg>'],
 ['door','Doorway','Tap a wall to open a doorway. Tap again to close it.',EDV+'<path d="M4 27V6h24v21M10 27V14a6 6 0 0 1 12 0v13"/></svg>'],
 ['low','Low wall','Drag to add a waist-high wall. Rooms stay connected over it.',EDV+'<path d="M4 17h24v9H4zM3 17h26" /></svg>'],
 ['glass','Glass wall','Drag to put up a wall you can see through.',EDV+'<path d="M5 6h22v20H5zM16 6v20M9 14l4-4M20 22l4-4"/></svg>'],
 ['erase','Take down','Tap or drag across a wall to remove it.',EDV+'<path d="M6 21 18 8l7 7-11 11H9z M4 27h24M12 15l7 7"/></svg>']];
const EUSE={bed:[['sleep','Take a nap',{pose:'lie',lie:.66}]],bunk:[['sleep','Nap on the bottom bunk',{pose:'lie',lie:.62}]],
 sofa:[['read','Read a book',{pose:'sit_menu',sit:.48}],['call','Call a friend',{pose:'sit_chat',sit:.48}]],armchair:[['read','Read a book',{pose:'sit_menu',sit:.48}],['call','Call a friend',{pose:'sit_chat',sit:.48}]],bean:[['play','Play video games',{pose:'sit_game',sit:.34}]],chair:[['call','Call a friend',{pose:'sit_chat',sit:.48}]],
 tv:[['play','Play video games',{pose:'idle'}]],shelf:[['read','Read a book',{pose:'texting'}]],fire:[['read','Read by the fire',{pose:'texting'}]],desk:[['call','Video chat with a friend',{pose:'place'}],['play','Play a computer game',{pose:'place'}]],
 fridge:[['eat','Grab a meal',{pose:'place'}]],dining:[['eat','Have a meal',{pose:'place'}]],counter:[['cook','Practice cooking',{pose:'cook'}]],stove:[['cook','Practice cooking',{pose:'cook'}]],sink:[['cook','Prep some food',{pose:'cook'}]],
 bath:[['play','Soak in bubbles',{pose:'sit_chat',sit:.4}]],hottub:[['play','Relax in the hot tub',{pose:'sit_chat',sit:.4}]],arcade:[['play','Play the arcade',{pose:'place'}]],piano:[['play','Play the piano',{pose:'place'}]],pool:[['play','Shoot some pool',{pose:'place'}]],player:[['gym','Dance to a record',{pose:'jacks'}]],easel:[['play','Paint a picture',{pose:'place'}]],telescope:[['play','Look at the stars',{pose:'place'}]],treadmill:[['gym','Go for a run',{pose:'jacks'}]],drums:[['play','Play the drums',{pose:'place'}]]};
const EVIEW={cut:['Short walls','up'],up:['Full walls','down'],down:['No walls','cut']};
const EXMAX=5,exCost=p=>Math.round(p.val*.12*1.6**(p.ex|0));
const ED={el:null,p:null,mode:'furn',tab:'store',cat:'living',sel:null,raf:0,lt:0,thumbs:{},q:[],tool:null,brush:{wall:0,floor:0},one:false,un:[],re:[],use:null,nt:0};
function estOpen(id,t){const p=eProp(id);if(!p||ED.el)return;
 if(!window.THREE){needThree(()=>estOpen(id,t));return}
 if(!window.Diner3D||!window.Estate3D){toast('3D could not load, so decorating is not available right now.');return}
 if(WK.on)wkStop(true);Object.assign(ED,{p,sel:null,mode:'furn',tool:null,un:[],re:[],use:null,view:'cut',brush:{wall:p.wall|0,floor:p.floor|0},one:false});ED.tab='store';ED.snap=edSnap();
 const el=ED.el=document.createElement('div');el.id='est';el.setAttribute('role','dialog');el.setAttribute('aria-label','Your home');
 el.innerHTML=`<header><button class="ghost ex" data-ed="close">Done</button><button class="ename" data-ed="name" aria-label="Rename this home"></button><div class="estat"></div><div class="emode" role="group" aria-label="Mode">${[['live','Live'],['furn','Furnish'],['build','Build']].map(([k,n])=>`<button data-edm="${k}">${n}</button>`).join('')}</div></header>
 <div class="estage"><div class="ehost"></div><div class="eundo"><button class="ghost" data-ed="undo" aria-label="Undo">↶</button><button class="ghost" data-ed="redo" aria-label="Redo">↷</button><button class="ghost evw" data-ed="view"></button></div><div class="eview"><button class="ghost" data-ed="tl" aria-label="Turn the view left">⟲</button><button class="ghost" data-ed="tr" aria-label="Turn the view right">⟳</button><button class="ghost" data-ed="zi" aria-label="Zoom in">+</button><button class="ghost" data-ed="zo" aria-label="Zoom out">−</button></div><p class="ehint" role="status"></p></div>
 <div class="etool" hidden></div><div class="edraw"><nav></nav><div class="ebody"></div></div>`;document.body.append(el);document.body.classList.add('noscroll');
 try{Estate3D.mount(el.querySelector('.ehost'),{pal:()=>({skin:SKIN,hair:HAIR,shirt:SHIRT,eyes:EYES}),reduced:()=>RM,skin:(k,i)=>edSkin(k==='wall'?EWALL:EFLOOR,i),onTick:()=>sfx('tick'),onSelect:i=>{ED.sel=i;edTool()},onMove:(i,ok)=>{if(ok){edStore();sfx('land')}else{sfx('nope');toast('That spot is taken.')}},onBuild:edBuilt,onUse:edUseMenu});Estate3D.load(edState(p))}
 catch(e){console.warn('Decorating off:',e);estClose();toast('3D is not available on this device, so decorating is off.');return}
 if(window.FABLE_MODELS&&FABLE_MODELS.people&&FABLE_MODELS.people.length&&!Diner3D.modelsReady)Diner3D.loadModels(FABLE_MODELS.people,ok=>{if(ok&&ED.p===p&&Estate3D.S)Estate3D.load(edState(p))});
 sfx('door');edMode('furn',true);if(t==='shop')shopOpen();modsLoad().then(n=>{if(n&&ED.p===p&&Estate3D.S)Estate3D.load(edState(p),true)});ED.lt=performance.now();cancelAnimationFrame(ED.raf);ED.raf=requestAnimationFrame(edFrame);el.querySelector('.ex').focus({preventScroll:true})}
function estClose(){if(!ED.el)return;cancelAnimationFrame(ED.raf);if(SH.el){SH.el.remove();SH.el=null;SH.pk=null}if(window.Estate3D)Estate3D.dispose();ED.el.remove();ED.el=null;ED.p=null;ED.un=[];ED.re=[];document.body.classList.remove('noscroll');save();if(tab==='flip')renderFlip()}
const edSkin=(a,i)=>{const x=a[i]||a[0];return{k:x[1],a:x[2],b:x[3]}};
const modY=k=>{const h=((S.est.mods||{})[k.slice(2)]||{}).h||1;return Math.max(h/2+.05,Math.min(1.55,2.62-h/2))};
const edItem=i=>{const f=FURN[i.k],o=f[7]||{};const q={id:i.id,k:i.k,x:i.x,z:i.z,r:i.r,u:i.u,c:i.c||f[6],w:f[2],d:f[3],wall:o.wall,flat:o.flat,seat:o.seat,sf:o.sf,y:i.k==='clock'?1.9:i.k[0]==='m'&&i.k[1]==='.'?modY(i.k):1.6};if(i.l!=null)q.l=i.l;return q};
function edState(p){const[w,d]=eSize(p),t=timeOfDay(),h=h3State();return{w,d,wallI:p.wall|0,floorI:p.floor|0,wl:p.wl||(p.wl={}),fc:p.fc||(p.fc={}),wc:p.wc||(p.wc={}),night:t.night,dusk:t.dusk,items:p.furn.filter(i=>FURN[i.k]).map(edItem),me:h.me,partner:h.partner,kids:h.kids,pet:h.pet}}
/* undo works on whole-home snapshots; furniture that leaves the home goes to storage and back */
const edSnap=()=>{const p=ED.p;return JSON.stringify([p.furn,p.wl||{},p.fc||{},p.wc||{},p.wall|0,p.floor|0])};
function edCommit(){eTouch(ED.p);const n=edSnap();if(n!==ED.snap){ED.un.push(ED.snap);if(ED.un.length>40)ED.un.shift();ED.re=[];ED.snap=n}edHead();edUndoUI();save()}
function edUndoUI(){if(!ED.el)return;ED.el.querySelector('[data-ed="undo"]').disabled=!ED.un.length;ED.el.querySelector('[data-ed="redo"]').disabled=!ED.re.length;ED.el.querySelector('.evw').textContent=EVIEW[ED.view][0]}
function edStep(a,b){if(!a.length)return;const p=ED.p,to=JSON.parse(a[a.length-1]),n={};for(const i of p.furn)n[i.k]=(n[i.k]||0)+1;for(const i of to[0])n[i.k]=(n[i.k]||0)-1;
 for(const k in n)if((S.est.stock[k]||0)+n[k]<0){toast('That furniture is not in storage any more.');return}
 for(const k in n){const v=(S.est.stock[k]||0)+n[k];if(v)S.est.stock[k]=v;else delete S.est.stock[k]}
 b.push(ED.snap);ED.snap=a.pop();[p.furn,p.wl,p.fc,p.wc,p.wall,p.floor]=to;eTouch(p);ED.sel=null;Estate3D.load(edState(p),true);edTool();edHead();edUndoUI();edDraw();save();sfx('swish')}
function edStore(){ED.p.furn=Estate3D.S.st.items.map(({id,k,x,z,r,u,c,l})=>{const o={id,k,r,c};if(u!=null)o.u=+u.toFixed(3);if(l!=null)o.l=l;if(x!=null){o.x=+x.toFixed(3);o.z=+z.toFixed(3)}return o});edCommit()}
function edBuilt(r){if(r.pruned.length){for(const k of r.pruned)S.est.stock[k]=(S.est.stock[k]||0)+1;toast('What hung on that wall went back to storage.')}
 if(r.bad)toast(r.n?'Some walls were skipped because furniture is in the way.':'Furniture is in the way. Move it first.');else if(r.miss)toast('Tap one of your inside walls to open a doorway.');else if(r.tap)toast('Press and drag to draw it.');
 if(r.n){sfx({floor:'pop',paint:'pop',erase:'thud',door:'door'}[r.k]||'hammer');edStore()}else if(r.bad||r.miss)sfx('nope')}
function edFrame(now){ED.raf=requestAnimationFrame(edFrame);const dt=Math.min(.05,(now-ED.lt)/1000);ED.lt=now;if(!ED.el||document.hidden)return;if(!SH.el)Estate3D.frame(dt);
 if(ED.use&&ED.use.on&&!S.act){ED.use=null;Estate3D.release();sfx('done');edTool()}
 if(ED.mode==='live'&&(ED.nt-=dt)<=0){ED.nt=.4;edNeeds()}
 if(SH.pk)shSpin(dt);
 for(let n=0;n<3&&ED.q.length;n++){const t=ED.q.shift(),[k,c]=t.split('|'),im=ED.el.querySelectorAll(`img[data-th="${t}"]`);if(!im.length)continue;if(!ED.thumbs[t])try{const f=FURN[k];ED.thumbs[t]=Estate3D.thumb(k,c||f[6],f);const a=Object.keys(ED.thumbs);if(a.length>420)for(const x of a.slice(0,120))delete ED.thumbs[x]}catch(e){continue}im.forEach(i=>{i.src=ED.thumbs[t]})}}
function edHead(){const p=ED.p,c=eComfort(p),live=S.est.live===p.id;ED.el.querySelector('.ename').innerHTML=`${esc(p.name||p.addr)} <span aria-hidden="true">✎</span>`;ED.el.querySelector('.estat').innerHTML=`${eStars(c.stars)}<span>Comfort <b>${c.c}</b></span><span>${live?'Your home':`<b>${fmt(eRent(p))}</b> a minute`}</span><span class="ecash">${fmt(S.cash)}</span>`;
 const dn=c.sets.filter(s=>s[1]===s[2]).map(s=>s[0]);if(ED.pid===p.id&&ED.dn)for(const s of dn)if(!ED.dn.includes(s)){toast(`<b>${s}</b> complete! +20 comfort`);sfx('win');confetti(60)}ED.dn=dn;ED.pid=p.id;if(ED.tab==='sets')edDraw()}
/* --- modes --- */
function edMode(m,first){const E=Estate3D;ED.mode=m;ED.sel=null;E.select(null);if(!first){sfx('click');ED.tab={live:'live',furn:'store',build:'tools'}[m]}
 ED.tool=null;E.tool(null);E.live(m==='live');if(m!=='live'&&ED.use){E.release();ED.use=null}
 ED.el.querySelectorAll('[data-edm]').forEach(b=>{const on=b.dataset.edm===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});ED.el.dataset.mode=m;edHead();edUndoUI();edTool();edDraw()}
function edArm(k){ED.tool=k;const sk=k==='paint'?ED.brush.wall:k==='floor'?ED.brush.floor:0;if(k==='paint'&&ED.view==='down')edView('up');Estate3D.tool(k?{k,skin:sk,one:ED.one}:null);edTool()}
function edView(v){ED.view=v;Estate3D.wallView(v);edUndoUI()}
const thumb=(k,c)=>{const t=c&&c!=='s0'?k+'|'+c:k;if(!ED.thumbs[t]&&!ED.q.includes(t))ED.q.push(t);return `<img data-th="${t}" alt="" ${ED.thumbs[t]?`src="${ED.thumbs[t]}"`:''}>`};
function edNeeds(){for(const[k]of NEEDS){const b=ED.el.querySelector('#en-'+k);if(!b)return;const v=S.needs[k];b.firstChild.style.width=v+'%';b.className='nb'+(v<25?' low':v<50?' mid':'');ED.el.querySelector('#ev-'+k).textContent=Math.round(v)}
 const a=ED.el.querySelector('.eabar i');if(a)a.style.width=S.act?Math.min(100,S.act.t/S.act.d*100)+'%':'0%'}
function edDraw(){const el=ED.el;if(!el)return;const n=Object.values(S.est.stock).reduce((a,b)=>a+b,0);
 const T={live:[['live','How you feel']],furn:[['store',`Storage${n?` (${n})`:''}`],['sets','Room goals']],build:[['tools','Walls'],['wall','Wallpaper'],['floor','Flooring'],['size','Expand']]}[ED.mode];
 el.querySelector('nav').innerHTML=T.length>1?T.map(([k,t])=>`<button class="${ED.tab===k?'on':''}" data-edt="${k}">${t}</button>`).join(''):'';
 const b=el.querySelector('.ebody'),same=ED.dk===ED.tab+ED.cat,sc=b.scrollLeft,sy=b.scrollTop;ED.dk=ED.tab+ED.cat;let h='';
 if(ED.tab==='live')h=`<div class="eneeds">${NEEDS.map(([k,n,,ic])=>`<div class="need"><b><span><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</span><small id="ev-${k}"></small></b><div class="nb" id="en-${k}"><i></i></div></div>`).join('')}</div>`;
 else if(ED.tab==='store'){const ks=Object.keys(S.est.stock).filter(k=>S.est.stock[k]>0&&FURN[k]);h=`<div class="eitems"><button class="eshop" data-ed="shop">${HBI}<b>Homebody</b><span>Shop furniture</span></button>${ks.map(k=>`<button class="eit" data-edput="${k}">${thumb(k)}<b>${FURN[k][0]}</b><small>${S.est.stock[k]} in storage</small><span>Place</span></button>`).join('')}</div>${ks.length?'':'<p class="mut">Furniture you put away lands here, ready for any of your homes.</p>'}<div class="epick"><b>New at Homebody today</b><div class="eitems">${FurnGen.shelf('all','any',shSeed(),0,9).map(k=>`<button class="eit" data-edpick="${k}">${thumb(k)}<b>${FURN[k][0]}</b><span>${fmt(eCost(k))}</span></button>`).join('')}</div></div>`}
 else if(ED.tab==='sets'){const c=eComfort(ED.p);h=`<p class="erooms">${c.rooms.length?`<b>Your rooms:</b> ${c.rooms.join(', ')}. Each one adds 6 comfort.`:'Split your home into rooms in Build. Each furnished room adds 6 comfort.'}</p><div class="esets">${c.sets.map(([t,a,m,x])=>`<div class="${a===m?'ok':''}"><b>${t}</b><small>${a===m?'Complete, +20 comfort':`${a} of ${m} · next: ${x.map(k=>FURN[k][0].toLowerCase()).join(' or ')}`}</small></div>`).join('')}</div>`}
 else if(ED.tab==='tools')h=`<div class="etools">${ETOOL.map(([k,t,,ic])=>`<button data-edtool="${k}" class="${ED.tool===k?'on':''}" aria-pressed="${ED.tool===k}">${ic}<b>${t}</b></button>`).join('')}</div>`;
 else if(ED.tab==='size'){const p=ED.p,[w,d]=eSize(p),x=p.ex|0,c=exCost(p);h=`<div class="esize"><p><b>${w} by ${d}</b> squares now.${x<EXMAX?` The next extension makes it ${w+1} by ${d+1} and raises the home's value.`:' This home is as big as it gets.'}</p>${x<EXMAX?`<button class="gold" data-ed="grow" ${S.cash<c?'disabled':''}>Extend for ${fmt(c)}</button>`:''}</div>`}
 else{const wl=ED.tab==='wall',A=wl?EWALL:EFLOOR,cur=ED.brush[ED.tab]|0,armed=ED.tool===(wl?'paint':'floor');h=`<div class="ebrush"><button data-ed="b0" class="${ED.one?'':'on'}">Whole room</button><button data-ed="b1" class="${ED.one?'on':''}">${wl?'One wall piece':'One square'}</button><button data-ed="all">Entire home</button></div><div class="eitems">${A.map((x,i)=>{const own=!x[4]||S.est.sk[ED.tab+i],c=Math.round(x[4]*estK());return `<button class="eit esw${armed&&cur===i?' on':''}" data-edsk="${i}" ${!own&&S.cash<c?'disabled':''}><i style="${edCss(x)}"></i><b>${x[0]}</b><span>${armed&&cur===i?'Painting':own?'Use':fmt(c)}</span></button>`}).join('')}</div>`}
 b.innerHTML=h;if(same){b.scrollLeft=sc;b.scrollTop=sy}else b.scrollLeft=b.scrollTop=0;if(ED.tab==='live')edNeeds()}
const edCss=([,k,a,b])=>k==='stripe'||k==='planks'?`background:repeating-linear-gradient(${k==='stripe'?90:0}deg,${a} 0 10px,${b} 10px 20px)`:k==='check'?`background:repeating-conic-gradient(${b} 0 25%,${a} 0 50%) 0 0/24px 24px`:k==='tile'?`background:linear-gradient(${b} 2px,transparent 2px) 0 0/20px 20px,linear-gradient(90deg,${b} 2px,transparent 2px) 0 0/20px 20px,${a}`:k==='brick'?`background:repeating-linear-gradient(0deg,${a} 0 2px,${b} 2px 12px)`:k==='plain'||k==='carpet'?`background:${a}`:`background:radial-gradient(circle,${b} 4px,transparent 5px) 0 0/18px 18px,${a}`;
/* the panel over the room: colors for a selected piece, or what your character can do with it */
function edTool(){const t=ED.el.querySelector('.etool'),hint=ED.el.querySelector('.ehint'),say=x=>{hint.hidden=!x;hint.textContent=x||''};const it=ED.sel!=null&&Estate3D.S.st.items.find(i=>i.id===ED.sel);
 if(ED.mode==='live'){const u=ED.use;if(u){t.hidden=false;say('');t.innerHTML=`<b class="elb">${u.name}</b>${u.on?'<div class="eabar"><i></i></div>':'<span>On the way…</span>'}`;edNeeds();return}t.hidden=true;say('Tap furniture to use it. Drag to look around.');return}
 if(ED.mode==='build'){t.hidden=true;const q=ETOOL.find(x=>x[0]===ED.tool);say(q?q[2]:ED.tool==='paint'?(ED.one?'Tap a wall piece to paint it. Drag to paint more.':'Tap a room to paint its walls.'):ED.tool==='floor'?(ED.one?'Tap or drag to lay squares.':'Tap a room to lay the floor.'):ED.tab==='tools'?'Pick a tool below. Two fingers zoom.':ED.tab==='size'?'':'Pick a pattern, then tap a room.');return}
 say(it?'':'Drag furniture to move it. Drag the floor to look around.');t.hidden=!it;if(!it)return;const c=eCost(it.k),st=S.est.stock[it.k]>0;
 t.innerHTML=`<div class="etop"><b>${esc(FURN[it.k][0])}</b><button class="gold" data-ed="ok">OK</button></div><div class="ecol">${it.k.startsWith('m.')?(FURN[it.k]?modSw(it.k,it.c):''):[...new Set([...(it.k.startsWith('g.')?FurnGen.def(it.k).cols:[]),...EPAL])].map((c,i)=>`<button aria-label="Color ${i+1}" class="${it.c===c?'on':''}" data-edcol="${c}" style="--sw:${c}"></button>`).join('')}</div><div class="eact"><button data-ed="rot">${it.wall?'Next wall':'Turn'}</button><button class="ghost" data-ed="copy" ${st||S.cash>=c?'':'disabled'}>Copy ${st?'(stored)':fmt(c)}</button><button class="ghost" data-ed="away">Put away</button></div>`}
/* --- Live: your character uses the furniture --- */
function edUseMenu(id,e){const it=id&&Estate3D.S.st.items.find(i=>i.id===id);if(ED.use){if(it)toast('Your character is busy. Wait a moment.');return}
 if(!it){edTool();return}const A=EUSE[fBase(it.k)];if(!A){toast(`${FURN[it.k][0]}: nice to look at, +${FURN[it.k][5]} comfort.`);return}if(S.act){toast('Your character is already doing something.');return}
 sfx('click');const t=ED.el.querySelector('.etool');ED.el.querySelector('.ehint').hidden=true;t.hidden=false;
 t.innerHTML=`<b class="elb">${FURN[it.k][0]}</b><div class="eact">${A.map(([k,n],i)=>{const a=ACTS.find(x=>x.k===k),no=S.cash<a.c||(k==='read'&&!S.books.length);return `<button data-eduse="${i}" data-id="${it.id}" ${no?'disabled':''}>${n}${a.c?' · $'+a.c:''}${k==='read'&&!S.books.length?' (shelve a book first)':''}</button>`}).join('')}<button class="ghost" data-ed="nouse">Not now</button></div>`}
function edUse(id,i){const it=Estate3D.S.st.items.find(x=>x.id===id);if(!it||S.act||ED.use)return;const[k,n,o]=EUSE[fBase(it.k)][i],a=ACTS.find(x=>x.k===k);if(S.cash<a.c)return;const u=ED.use={k,name:n,on:false};
 Estate3D.use(id,o,ok=>{if(ED.use!==u)return;if(!ok||S.act||S.cash<a.c){ED.use=null;Estate3D.release();sfx('nope');toast(ok?'Something else came up.':'There is no clear path to it. Make some room or add a doorway.');edTool();return}
  S.cash-=a.c;S.act={k,t:0,d:actDur(a)};u.on=true;edHead();edTool()});if(ED.use===u)edTool()}
function edPut(k,like,col){const o={id:Date.now().toString(36)+ri(1e4).toString(36),k,x:0,z:0,r:0,u:0};if(like)Object.assign(o,{x:like.x,z:like.z,r:like.r,c:like.c});if(col)o.c=col;const it=edItem(o);if(!Estate3D.add(it)){toast('No room for that here. Move or put something away first.');sfx('nope');return false}
 S.est.stock[k]--;if(!S.est.stock[k])delete S.est.stock[k];ED.sel=it.id;edTool();edStore();sfx('thud');edDraw();return true}
function edBuy(k,like){const c=eCost(k);if(S.cash<c)return;S.cash-=c;S.est.stock[k]=(S.est.stock[k]||0)+1;inc('furn');sfx('cash');if(!edPut(k,like)){save();edHead();edDraw()}}
/* one more row and column: everything keeps its place against the first corner */
function edGrow(){const p=ED.p,c=exCost(p);if((p.ex|0)>=EXMAX||S.cash<c)return;S.cash-=c;const[w,d]=eSize(p),nc=Math.floor(w+.01),nr=Math.floor(d+.01),wc={};
 for(const f in p.wc||{}){const[k,q]=f.split('|'),[i,j]=k.slice(1).split(',').map(Number);wc[k[0]==='v'&&i===nc?`v${nc+1},${j}|${q}`:k[0]==='h'&&j===nr?`h${i},${nr+1}|${q}`:f]=p.wc[f]}
 for(const i of p.furn){if(i.x!=null&&!(FURN[i.k]&&FURN[i.k][7]&&FURN[i.k][7].wall)){i.x-=.5;i.z-=.5}if(i.u!=null)i.u-=.5;if(i.l!=null)i.l-=.5}
 p.wc=wc;p.ex=(p.ex|0)+1;p.val=Math.round(p.val*1.05);ED.un=[];ED.re=[];eTouch(p);ED.snap=edSnap();Estate3D.load(edState(p),true);sfx('hammer');confetti(50);toast('<b>More space!</b> Your home just got bigger.');edHead();edUndoUI();edDraw();save()}
function edAct(a){const E=Estate3D;if(a==='close')estClose();else if(a==='tl')E.turn(-1);else if(a==='tr')E.turn(1);else if(a==='zi')E.zoom(1.2);else if(a==='zo')E.zoom(.83);
 else if(a==='undo')edStep(ED.un,ED.re);else if(a==='redo')edStep(ED.re,ED.un);else if(a==='view'){edView(EVIEW[ED.view][1]);sfx('click')}else if(a==='grow')edGrow();else if(a==='nouse')edTool();else if(a==='ok'){ED.sel=null;E.select(null);edTool();sfx('click')}else if(a==='shop')shopOpen();
 else if(a==='b0'||a==='b1'){ED.one=a==='b1';sfx('click');edArm(ED.tab==='wall'?'paint':'floor');edDraw()}
 else if(a==='all'){const w=ED.tab;ED.p[w]=ED.brush[w];if(w==='wall')ED.p.wc={};else ED.p.fc={};const st=E.S.st;st.wc=ED.p.wc;st.fc=ED.p.fc;st.wallI=ED.p.wall|0;st.floorI=ED.p.floor|0;E.shell();sfx('pop');edCommit()}
 else if(a==='rot'){if(E.rotate(ED.sel)){sfx('swish');edStore()}else{sfx('nope');toast('Not enough room to turn it here.')}}
 else if(a==='copy'){const it=E.S.st.items.find(i=>i.id===ED.sel);if(!it)return;const like={x:it.x,z:it.z,r:it.r,c:it.c};if(S.est.stock[it.k]>0)edPut(it.k,like);else edBuy(it.k,like)}
 else if(a==='away'){const it=E.S.st.items.find(i=>i.id===ED.sel);if(!it)return;E.remove(it.id);S.est.stock[it.k]=(S.est.stock[it.k]||0)+1;ED.sel=null;edTool();edStore();edDraw();sfx('pop')}
 else if(a==='name'){const p=ED.p;modal(`<h2>Name this home</h2><input id="enm" maxlength="24" value="${esc(p.name||p.addr)}" aria-label="Home name">`,[{t:'Save',fn:()=>{}},{t:'Cancel',c:'ghost'}]);const i=$('#enm');const sv=()=>{p.name=i.value.trim().slice(0,24);save();if(ED.el)edHead()};$('#mbox [data-mb="0"]').addEventListener('click',sv,true);i.onkeydown=e=>{if(e.key==='Enter'){sv();closeM()}};i.focus();i.select()}}
document.addEventListener('click',e=>{if(!ED.el||!ED.el.contains(e.target))return;const b=e.target.closest('button');if(!b||b.disabled||SH.el&&SH.el.contains(b))return;const d=b.dataset;
 if(d.edpick){shopOpen();shItem(d.edpick);return}
 if(d.ed)edAct(d.ed);else if(d.edm){if(d.edm!==ED.mode)edMode(d.edm)}else if(d.edt){ED.tab=d.edt;sfx('click');if(ED.mode==='build')edArm(null);edDraw()}
 else if(d.edtool){sfx('click');edArm(ED.tool===d.edtool?null:d.edtool);edDraw()}
 else if(d.eduse)edUse(d.id,+d.eduse)
 
 else if(d.edput)edPut(d.edput)
 else if(d.edsk){const i=+d.edsk,w=ED.tab,A=w==='wall'?EWALL:EFLOOR,id=w+i,c=Math.round(A[i][4]*estK());if(A[i][4]&&!S.est.sk[id]){if(S.cash<c)return;S.cash-=c;S.est.sk[id]=1;sfx('cash');edHead();save()}else sfx('click');ED.brush[w]=i;edArm(w==='wall'?'paint':'floor');edDraw()}
 else if(d.edcol){const it=Estate3D.S.st.items.find(i=>i.id===ED.sel);if(it){it.c=d.edcol;Estate3D.recolor(it.id);edStore();edTool();sfx('pop')}}});
document.addEventListener('keydown',e=>{if(!ED.el||SH.el||mq.length||/INPUT|TEXTAREA/.test((e.target.tagName||'')))return;const k=e.key.toLowerCase();
 if(k==='escape'){e.preventDefault();if(ED.tool){edArm(null);edDraw()}else if(ED.sel!=null){ED.sel=null;Estate3D.select(null);edTool()}else estClose();return}
 if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();edAct(k==='y'||e.shiftKey?'redo':'undo');return}
 if(k==='q'||k==='e'){Estate3D.turn(k==='q'?-1:1);return}if(ED.sel==null)return;const m={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
 if(m){e.preventDefault();if(Estate3D.nudge(ED.sel,...m))edStore()}else if(k==='r')edAct('rot');else if(k==='c'&&!e.ctrlKey&&!e.metaKey)edAct('copy');else if(k==='delete'||k==='backspace'){e.preventDefault();edAct('away')}},true);

/* ================= life ================= */
const actDur=a=>a.d*homeF();
function roomSVG(){const t=S.home,V=vibe();const W=['#c9b8a6','#f3c7cf','#bfe0e8','#f6dfa0','#cde8c4','#e9d3f5','#f7f0e6','#cfe3f2','#f9d6c4','#dfe8c6','#e8dccb'];const wall=W[t%W.length];const a=S.act?ACTS.find(x=>x.k===S.act.k):null;const night=timeOfDay().night;
 const L=`stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;
 let g=`<image href="${wallURL(V)}" width="320" height="150" preserveAspectRatio="none"/><rect y="138" width="320" height="12" fill="#fff" ${L}/><rect y="150" width="320" height="70" fill="#b7865a" ${L}/>${[0,1,2,3].map(i=>`<path d="M0 ${163+i*15}h320" stroke="#8a5a34" stroke-width="1.5" opacity=".6"/>`).join('')}${[30,110,190,270].map((x,i)=>`<path d="M${x+i*7} ${150+i*15}v15" stroke="#8a5a34" stroke-width="1.5" opacity=".6"/>`).join('')}
 <rect x="126" y="22" width="68" height="58" rx="3" fill="#fff" ${L}/><rect x="131" y="27" width="58" height="48" fill="${night?'#22265a':'#9fd3ea'}"/>${night?'<circle cx="172" cy="40" r="6" fill="#fff6d0"/><circle cx="145" cy="36" r="1" fill="#fff"/><circle cx="156" cy="58" r="1" fill="#fff"/>':'<circle cx="172" cy="40" r="7" fill="#fff6b0" stroke="#ffd34a" stroke-width="2"/><path d="M131 68q10-8 20 0t20-2 18 4v5h-58z" fill="#7cd35a"/>'}<path d="M160 27v48M131 51h58" stroke="#fff" stroke-width="4"/><path d="M118 18h84" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><path d="M120 20q6 30 2 64h10q-2-34-4-64z M200 20q-6 30-2 64h-10q2-34 4-64z" fill="${V.cur}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
 <rect x="10" y="112" width="10" height="66" rx="3" fill="#8a5a34" ${L}/><rect x="14" y="132" width="104" height="38" rx="8" fill="#fff" ${L}/><rect x="14" y="144" width="104" height="28" rx="6" fill="${SHIRT[S.look.shirt]??S.look.shirt}" ${L}/><path d="M24 152q20 6 40 0t40 2" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/><rect x="22" y="128" width="30" height="16" rx="7" fill="#fff" ${L}/><rect x="12" y="168" width="108" height="9" rx="3" fill="#8a5a34" ${L}/>
 <rect x="226" y="148" width="84" height="26" rx="4" fill="#8a5a34" ${L}/><rect x="232" y="100" width="72" height="48" rx="5" fill="#2b2b38" ${L}/><rect x="238" y="106" width="60" height="36" rx="2" fill="${a&&a.k==='play'?'#6fd3ff':'#3a3a4a'}" class="${a&&a.k==='play'?'tvf':''}"/>${a&&a.k==='play'?'<path d="M250 128l8-10 6 6 8-12 10 16z" fill="#7cd35a"/><circle cx="286" cy="114" r="4" fill="#ffd34a"/>':'<path d="M242 110l10 10" stroke="#fff" stroke-width="2" opacity=".25"/>'}
 <g transform="translate(286 134)"><rect x="0" y="0" width="12" height="13" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M12 3h3a3 3 0 0 1 0 6h-3" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M3-3q2-4 0-7M8-3q2-4 0-7" stroke="#fff" stroke-width="2" fill="none" class="anim-steam" stroke-linecap="round"/></g>`;
 if(t>=1)g+=`<g class="sway"><path d="M214 140q-14-14-6-30 6 8 6 16 2-12 12-18 4 18-8 32z" fill="#3f9a48" stroke="${INK}" stroke-width="1.8"/></g><path d="M204 136h20l-3 16h-14z" fill="#d27a36" stroke="${INK}" stroke-width="2"/>`;
 g+=`<ellipse cx="160" cy="198" rx="86" ry="16" fill="${V.rug[0]}" ${L}/><ellipse cx="160" cy="198" rx="64" ry="11" fill="${V.rug[1]}"/><ellipse cx="160" cy="198" rx="40" ry="7" fill="${V.rug[2]}"/>`;
 if(t>=3)g+=`<rect x="36" y="30" width="62" height="46" fill="#fff" stroke="#c9a14a" stroke-width="5"/><circle cx="56" cy="46" r="8" fill="#ffc94a"/><path d="M40 72l18-16 12 8 10-8 14 16z" fill="#6cc05a"/>`;
 if(t>=4)g+=`<rect x="274" y="40" width="4" height="60" fill="#444"/><path d="M262 40h28l-6-18h-16z" fill="#ffe08a" stroke="${INK}" stroke-width="2"/>`;
 if(t>=5)g+=`<path d="M160 0v12" stroke="#c9a14a" stroke-width="2"/><path d="M136 12h48l-8 12h-32z" fill="#ffd34a" stroke="${INK}" stroke-width="2"/>`;
 if(S.books.length)g+=`<g transform="translate(236 92)">${S.books.slice(-6).map((b,i)=>`<rect x="${i*10}" y="${-(i%3)*3}" width="9" height="${8+(i%3)*3}" fill="${GENRES[b.g]?GENRES[b.g][1]:'#888'}" stroke="${INK}" stroke-width="1.3"/>`).join('')}</g>`;
 g+=petRoom();g+=lifeRoom();
 const sleep=a&&a.k==='sleep';const mood=moodFace();
 if(sleep)g+=`<g transform="translate(16 160) rotate(-90)">${nest(person(S.look,{sleep:1}),0,0,.78)}</g><rect x="46" y="134" width="74" height="38" rx="7" fill="${SHIRT[S.look.shirt]??S.look.shirt}" stroke="${INK}" stroke-width="2.5"/><path d="M58 148q18 6 36 0t22 2" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/><text x="54" y="96" class="zz" font-size="20" fill="#2b1630" font-family="Lilita One,sans-serif">z</text><text x="68" y="80" class="zz" style="animation-delay:.6s" font-size="14" fill="#2b1630" font-family="Lilita One,sans-serif">z</text>`;
 else g+=nest(person(S.look,{mood,pose:a&&a.k==='read'?'carry':a&&a.k==='call'?'wave':'',hold:a&&a.k==='read'?'<path d="M0 8l8-3 8 3v10l-8-3-8 3z" fill="#fff" stroke="#2b1630" stroke-width="1.5"/>':''}),128,72,1.38);
 if(a&&!sleep)g+=`<g transform="translate(176 62)"><path d="M0 0h${a.n.length*7.6+24}v28h-${a.n.length*7.6+4}l-10 8v-8H0z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><text x="12" y="19" font-size="13" font-weight="900" fill="#2b1630" font-family="Nunito,sans-serif">${esc(a.n)}…</text></g>`;
 return `<svg viewBox="0 0 320 220">${g}<rect width="320" height="220" fill="${V.li}" opacity=".07"/></svg>`}
function renderLife(){const own=k=>S.own[k];
 const chip=(arr,key,cur,pre)=>arr.map((x,i)=>{const locked=x[1]&&!own(pre+i);return `<button class="${locked?'lock':'ghost'}${cur===i?' on':''}" data-look="${key}" data-v="${i}" ${locked?`data-gcost="${x[1]}"`:''}>${x[0]}${locked?' · '+gem(x[1]):''}</button>`}).join('');
 const colors=(arr,key)=>arr.map((c,i)=>`<button aria-label="${key} color ${i+1}" class="${S.look[key]===i?'on':''}" data-look="${key}" data-v="${i}" style="--c:${c};width:46px"></button>`).join('')+(v=>`<label class="anyc${typeof v==='string'?' on':''}" title="Any color"><input type="color" data-lookc="${key}" aria-label="Any ${key==='ey'?'eye':key==='shirt'?'outfit':key} color" value="${typeof v==='string'?v:arr[v]||arr[0]}"></label>`)(S.look[key]);
 const sx=k=>{const l=slvl(k),a=10*l*l,b=10*(l+1)**2;return Math.min(100,(S.xp[k]-a)/(b-a)*100)};
 $('#life').innerHTML=`<div class="room" id="room">${H3.ok?'':roomSVG()}</div>
 <div class="band">${D3.want()?`<button class="gold towngo" data-town="1"><b>Go outside</b><span>Walk around town, visit the shops, meet the neighbors</span></button>`:''}${vibeCard('life')}<div style="height:14px"></div>${petCard()}<div style="height:14px"></div>${lifeCard()}<div style="height:14px"></div>${chCard()}<div style="height:14px"></div><div class="grid"><div class="card"><h2>${esc(S.name)} is ${moodName().toLowerCase()}</h2><p class="mut" style="margin-top:-4px">Mood multiplies everything you earn: <b>${moodMult()}x</b> right now. Home: <b>${HOMES[Math.min(S.home,HOMES.length-1)]}</b>.</p>
 <div class="needs">${NEEDS.map(([k,n,,ic])=>`<div class="need"><b><span><svg viewBox="0 0 24 24">${ic}</svg>${n}</span><small id="nv-${k}"></small></b><div class="nb" id="nb-${k}"><i></i></div></div>`).join('')}</div>
 <div class="meter" style="margin-top:14px;display:${S.act?'block':'none'}" id="actm"><i id="actb" style="background:linear-gradient(#5be0a0,#1bb5a5)"></i></div></div>
 <div class="card"><h3>Do something</h3><div class="acts">${ACTS.map(a=>`<button class="ghost" data-act="${a.k}" ${a.c?`data-cost="${a.c}"`:''}>${a.n}${a.c?' · $'+a.c:''}</button>`).join('')}<button class="gem" data-refill="1" data-gcost="10">Refill needs · ${gem(10)}</button></div></div></div>
 <div class="grid" style="margin-top:14px"><div class="card"><h3>Skills</h3>${[['cook','Cooking','Dishes cook faster','dish'],['handy','Handy','Matches do more work','hammer'],['charm','Charisma','Bigger tips','tip']].map(([k,n,d,ic])=>`<div class="quest" style="margin:8px 0"><div class="qi">${IC[ic]}</div><div class="t"><b class="disp" style="font-size:17px;font-weight:400">${n} · level ${slvl(k)}</b><div class="meter" style="height:12px;margin:3px 0"><i style="width:${sx(k)}%"></i></div><small>${d}</small></div></div>`).join('')}</div>
 <div class="card"><h3>Friends</h3>${Object.keys(S.friends).length?Object.entries(S.friends).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,v])=>`<p style="margin:5px 0"><b>${esc(n)}</b> <small>${v<5?'Acquaintance':v<15?'Friend':v<40?'Good friend':'Best friend'} · ${v} visits</small></p>`).join(''):'<p class="mut">Regulars at your restaurants become friends. Serve the customers wearing a name tag.</p>'}</div></div>
 <div class="card" id="chcard" style="margin-top:14px"></div>
 <div class="card" style="margin-top:14px"><div class="grid" style="align-items:center"><div style="max-width:190px;margin:0 auto;width:100%"><div style="background:radial-gradient(#ffd6e4,#ff9fc0);border:3px solid #2b1630;border-radius:20px;padding:10px 30px">${person(S.look,{pose:'wave'})}</div></div><div><h3>Design your look</h3><label for="nm">Name</label><input id="nm" maxlength="18" value="${esc(S.name)}"></div></div>
 <p><b>Gender</b></p><div class="chips">${GENDERS.map((n,i)=>`<button class="ghost${(S.look.g|0)===i?' on':''}" data-gender="${i}">${n}</button>`).join('')}</div><p><b>Body type</b></p><div class="chips">${BODIES.map((n,i)=>`<button class="ghost${(S.look.bt==null?1:S.look.bt)===i?' on':''}" data-look="bt" data-v="${i}">${n}</button>`).join('')}</div><p><b>Skin</b></p><div class="chips">${colors(SKIN,'skin')}</div><p><b>Eye color</b></p><div class="chips">${colors(EYES,'ey')}</div><p><b>Hair color</b></p><div class="chips">${colors(HAIR,'hair')}</div><p><b>Hairstyle</b></p><div class="chips">${chip(HAIRS,'hs',S.look.hs,'h')}</div><p><b>Facial hair</b></p><div class="chips">${BEARDS.map((n,i)=>`<button class="ghost${(S.look.fh|0)===i?' on':''}" data-look="fh" data-v="${i}">${n}</button>`).join('')}</div><p><b>Face details</b></p><div class="chips"><button class="ghost${S.look.fr?' on':''}" data-look="fr" data-v="${S.look.fr?0:1}">Freckles</button><button class="ghost${(S.look.g|0)===1?(S.look.lash?' on':''):' on'}" data-look="lash" data-v="${(S.look.g|0)===1?(S.look.lash?0:1):1}" ${(S.look.g|0)===1?'':'disabled'}>Lashes</button></div>
 <p><b>Outfit color</b></p><div class="chips">${colors(SHIRT,'shirt')}</div><p><b>Outfit</b></p><div class="chips">${chip(OUTFITS,'ss',S.look.ss,'o')}</div><p><b>Accessory</b></p><div class="chips">${chip(ACCS,'acc',S.look.acc,'a')}</div></div>
 <p class="mut" style="margin-top:18px">Your game saves automatically. <button class="ghost" data-reset="1">Start over</button></p></div>`;updLife();h3Mount();mcCard()}
function updLife(){const lc=document.getElementById('lcard');if(lc&&(LTAB==='work'||LTAB==='love'||LTAB==='school'||LTAB==='family')&&(S.life.job.end||Object.values(S.life.cd).some(v=>v>Date.now()-1500))){const h=lifeCard0();if(lc._h!==h){lc.innerHTML=h;lc._h=h}}
for(const[k]of NEEDS){const v=S.needs[k],b=document.getElementById('nb-'+k);if(!b)continue;b.firstChild.style.width=v+'%';b.className='nb'+(v<25?' low':v<50?' mid':'');document.getElementById('nv-'+k).textContent=Math.round(v)}
 const m=$('#actm');if(m){m.style.display=S.act?'block':'none';if(S.act)$('#actb').style.width=Math.min(100,S.act.t/S.act.d*100)+'%'}
 document.querySelectorAll('[data-act]').forEach(b=>{b.disabled=!!S.act||S.cash<(+b.dataset.cost||0)||(b.dataset.act==='read'&&!S.books.length)})}
$('#life').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;if(d.chap){chOpen();return}if(d.me3d!=null){S.set.me3d=+d.me3d;S.set.meC='';save();mcShow();mcCard();toast(S.set.me3d<0?'You\'ll show up as your own look.':`You'll show up as <b>${esc(FABLE_MODELS.people[S.set.me3d].name)}</b> in the restaurant.`);return}if(lifeClick(t,d)){save&&save();return}
 if(d.act){const a=ACTS.find(x=>x.k===d.act);if(S.act||S.cash<a.c)return;S.cash-=a.c;S.act={k:a.k,t:0,d:actDur(a)};roomPaint();updLife()}
 else if(d.refill){if(S.gems<10)return;S.gems-=10;for(const[k]of NEEDS)S.needs[k]=100;renderLife();const[x,y]=center(t);sparks(x,y,16,['#5be0a0','#fff','#ffc53d'])}
 else if(d.adopt!=null){const a=adoptList()[+d.adopt];const sp=SPECIES[a.sp],br=sp.breeds[a.br];modal(`<div style="text-align:center">${petIcon(a,120)}<h2>Adopt this ${br[0].toLowerCase()} ${sp.n.toLowerCase()}?</h2><p>${PERS[a.pers][0]}: ${PERS[a.pers][1].toLowerCase()}.</p><label for="pname">Name</label><input id="pname" maxlength="16" placeholder="Give them a name"></div>`,[{t:'Adopt',c:'gold',fn:()=>{}},{t:'Not yet',c:'ghost'}]);const nm=$('#pname');nm&&setTimeout(()=>nm.focus(),50);const ok=$('#mbox [data-mb="0"]');if(ok)ok.onclick=ev=>{ev.stopPropagation();const n=($('#pname').value||'').trim().slice(0,16)||pick(['Biscuit','Mochi','Pepper','Luna','Waffles','Nugget','Pickles','Olive','Bean','Cookie']);S.pet={sp:a.sp,br:a.br,pers:a.pers,name:n,bond:0,hunger:90,clean:90,fun:90,tricks:0,tp:0,acc:1,t:Date.now(),bondLv:0};ADOPT=null;closeM();inc('pets');socMoment('pet',`Adopted ${n}!`,{pet:{sp:S.pet.sp,br:S.pet.br,name:n,acc:S.pet.acc}});confetti();sfx('level');toast(`Welcome home, <b>${esc(n)}</b>!`);renderLife();save()}}
 else if(d.pnew){ADOPT=null;renderLife()}
 else if(d.pet){petAct(d.pet,t)}
 else if(d.pacc!=null){const i=+d.pacc,c=+(d.gcost||0);if(c){if(S.gems<c){toast(`You need ${gem(c)}.`);return}S.gems-=c;S.own['pa'+i]=1}S.pet.acc=i;S.pet.bond+=.5;sfx('magic');renderLife();hud(1)}
 else if(d.pfurn){const f=PFURN.find(x=>x[0]===d.pfurn);if(!f||S.own['pf_'+f[0]])return;if(S.cash<f[2]){toast(`You need $${fmt(f[2])}.`);return}S.cash-=f[2];S.own['pf_'+f[0]]=1;S.pet.bond+=2;sfx('cash');confetti(30);renderLife();hud(1)}
 else if(d.prename){modal('<h2>Rename your pet</h2><label for="pname">Name</label><input id="pname" maxlength="16">',[{t:'Save',c:'gold'},{t:'Cancel',c:'ghost'}]);const nm=$('#pname');nm.value=S.pet.name;const ok=$('#mbox [data-mb="0"]');ok.onclick=ev=>{ev.stopPropagation();const n=nm.value.trim().slice(0,16);if(n)S.pet.name=n;closeM();renderLife();save()}}
 else if(d.gender!=null){const g=+d.gender,L=S.look;if((L.g|0)!==g){L.g=g;if(g===1){if([1,2,5,7,11].includes(L.hs))L.hs=9;if(L.bt==null)L.bt=1}else if(g===0){L.fh=0}}renderLife();hud(1);NK.relook&&NK.relook()}
 else if(d.look){const v=+d.v,pre={hs:'h',ss:'o',acc:'a'}[d.look];if(d.gcost){const c=+d.gcost;if(S.gems<c){toast(`You need ${gem(c)}. Earn them from goals, spins, books and daily rewards.`);return}
  modal(`<h2>Unlock this look?</h2><p>Costs ${gem(c)}. You have ${gem(Math.floor(S.gems))}.</p>`,[{t:'Unlock',c:'gem',fn:()=>{S.gems-=c;S.own[pre+v]=1;S.look[d.look]=v;renderLife();hud(1);confetti(40)}},{t:'Cancel',c:'ghost'}]);return}
  S.look[d.look]=v;renderLife();hud(1);NK.relook&&NK.relook()}
 else if(d.reset)modal('<h2>Start over?</h2><p>This wipes your money, houses, restaurants, books and everything else.</p>',[{t:'Wipe it',fn:()=>{S=fresh();fillList();board=null;SEATS=[];save();NK.rebuild&&NK.rebuild();renderAll()}},{t:'Keep playing',c:'ghost'}])});
$('#life').addEventListener('input',e=>{if(e.target.id==='nm'){S.name=e.target.value.trim()||'Me';hud(1)}});
function lifeTick(dt,off){petTick(dt);lifeTick2(dt);if(Math.random()<dt/20)kidGifts();const f=homeF();for(const[k,,secs]of NEEDS){const rf=k==='social'?Math.max(.4,1-gb('social')):1;S.needs[k]=Math.max(off?25:0,S.needs[k]-dt*100/secs*f*rf)}
 if(S.act){const a=ACTS.find(x=>x.k===S.act.k);const step=Math.min(dt,S.act.d-S.act.t);S.act.t+=step;S.needs[a.need]=Math.min(100,S.needs[a.need]+a.amt*step/S.act.d);
  if(a.xp)S.xp[a.xp]+=step*.6;if(a.k==='call')S.xp.charm+=step*.3;
  if(S.act.t>=S.act.d){S.act=null;inc('acts');addXP(3);if(tab==='life')renderLife()}}
 if(!off&&S.lv>=2){lifeT-=dt;if(lifeT<=0){lifeT=rnd(140,300);lifeEvent()}}}
function lifeEvent(){const E=[['A neighbor dropped off cookies.','hunger',25],['Your friend stopped by to gossip.','social',25],['You found a great new show.','fun',20],['Stubbed your toe on the couch. Ouch.','fun',-12],['Power nap on the couch.','energy',20],['Bad dream last night.','energy',-12],['Found cash in an old jacket!','cash'],['A fan recognized you from the restaurant!','gem']];const e=pick(E);
 if(e[1]==='cash'){const c=Math.round(scale()*3);earn(c);toast(e[0]+' <b>+'+fmt(c)+'</b>')}else if(e[1]==='gem'){addGems(2);toast(e[0]+' <b>+'+gem(2)+'</b>')}else{S.needs[e[1]]=Math.max(0,Math.min(100,S.needs[e[1]]+e[2]));toast(e[0])}}

/* ================= BOOKS + 3D NOOK ================= */
const NK={ready:false,loading:false};
function bookColor(b){const g=GENRES[b.g]||GENRES[10];const v=hash(b.t+b.a);const c=g[1];return v<.33?`color-mix(in srgb,${c} 75%,#fff)`:v>.66?`color-mix(in srgb,${c} 75%,#000)`:c}
function bookBuffHTML(){const n=S.books.length;const per=GENRES.map((g,i)=>[g,S.books.filter(b=>b.g===i).length]).filter(x=>x[1]);
 return `<div class="quest"><div class="qi">${IC.book}</div><div class="t"><b class="disp" style="font-size:22px;font-weight:400">+${Math.round((bookMult()-1)*100)}% all earnings</b><br><small>${n} book${n===1?'':'s'} on your shelves. Each one adds 3%.</small></div></div>${per.length?`<div style="display:grid;gap:6px;margin-top:10px">${per.map(([g,c])=>`<div><span class="gchip" style="background:${g[1]}">${g[0]} × ${c}</span> <small>${g[3]}${g[2]!=='all'?' +'+c*4+'%':''}</small></div>`).join('')}</div>`:'<p class="mut">Each genre also gives its own perk. Try a mix.</p>'}`}
function renderBooks(){const d=S.draft;const n=S.books.length;const nextU=NOOK_UNL.find(u=>u[0]>n);
 $('#books').innerHTML=`${vibeCard('books')}<div style="height:14px"></div><div class="grid"><div class="card"><div class="rib" style="font-size:22px">Add a book you read</div>
 <form id="bform" style="display:grid;gap:10px"><div><label for="bt">Title</label><input id="bt" maxlength="80" value="${esc(d.t)}" placeholder="What did you finish?"></div>
 <div><label for="ba">Author</label><input id="ba" maxlength="60" value="${esc(d.a)}"></div>
 <div><label for="bg">Genre</label><select id="bg">${GENRES.map((g,i)=>`<option value="${i}" ${d.g===i?'selected':''}>${g[0]} · ${g[3]}</option>`).join('')}</select></div>
 <div><label>Your rating</label><div class="stars" id="bstars">${[1,2,3,4,5].map(i=>`<button type="button" data-star="${i}" class="${i<=d.r?'on':''}" aria-label="${i} stars">★</button>`).join('')}</div></div>
 <button class="teal" type="submit" style="font-size:18px">Put it on the shelf</button><small>Your character carries it to the shelf. The first 3 books each day also give ${gem(10)}.</small></form></div>
 <div class="card"><h3>Reading buffs</h3>${bookBuffHTML()}<h3 style="margin-top:16px">Nook unlocks</h3><div class="unl">${NOOK_UNL.map(u=>`<div class="${n>=u[0]?'got':''}">${u[1]}<br><small>${n>=u[0]?'Unlocked':u[0]+' books'}</small></div>`).join('')}</div>${nextU?`<p class="mut">${nextU[0]-n} more book${nextU[0]-n===1?'':'s'} until: ${nextU[1]}.</p>`:''}</div></div>
 <div class="card" style="margin-top:14px"><h3>Your shelf · ${n}</h3>${n?`<div class="blist">${S.books.slice().reverse().map(b=>`<div class="bk"><div class="spine" style="background:${bookColor(b)}"></div><div><b>${esc(b.t)}</b><small>${b.a?esc(b.a)+' · ':''}<span class="gchip" style="background:${GENRES[b.g][1]}">${GENRES[b.g][0]}</span>${'★'.repeat(b.r||0)} · ${esc(b.d||'')}</small></div><button class="ghost" data-delbook="${esc(b.id)}">Remove</button></div>`).join('')}</div>`:'<p class="mut">Nothing yet. Add the last book you finished and watch it go on the shelf.</p>'}</div>`;
 $('#bform').onsubmit=e=>{e.preventDefault();addBook()}}
$('#books').addEventListener('input',e=>{const id=e.target.id;if(id==='bt')S.draft.t=e.target.value;if(id==='ba')S.draft.a=e.target.value});
$('#books').addEventListener('change',e=>{if(e.target.id==='bg')S.draft.g=+e.target.value});
$('#books').addEventListener('click',e=>{const s=e.target.closest('[data-star]');if(s){S.draft.r=+s.dataset.star;document.querySelectorAll('#bstars button').forEach((b,i)=>b.classList.toggle('on',i<S.draft.r));return}
 const del=e.target.closest('[data-delbook]');if(del){const b=S.books.find(x=>x.id===del.dataset.delbook);if(!b)return;modal(`<h2>Remove this book?</h2><p>${esc(b.t)} comes off the shelf and its buff goes away.</p>`,[{t:'Remove',fn:()=>{S.books=S.books.filter(x=>x!==b);renderBooks();NK.rebuild&&NK.rebuild()}},{t:'Keep it',c:'ghost'}])}});
function addBook(){const t=S.draft.t.trim();if(!t){toast('Give the book a title first.');$('#bt')&&$('#bt').focus();return}
 const b={id:Date.now().toString(36)+ri(1e4),t:t.slice(0,80),a:S.draft.a.trim().slice(0,60),g:S.draft.g|0,r:S.draft.r|0,d:new Date().toLocaleDateString()};S.books.push(b);inc('booksN');
 if(S.bookGemDay!==today()){S.bookGemDay=today();S.bookGemN=0}let gm=0;if(S.bookGemN<3){S.bookGemN++;gm=10;addGems(gm)}
 sfx('page');addXP(25);S.needs.fun=Math.min(100,S.needs.fun+15);S.draft={t:'',a:'',g:S.draft.g,r:5};
 const unl=NOOK_UNL.find(u=>u[0]===S.books.length);
 renderBooks();scrollTo({top:0,behavior:RM?'auto':'smooth'});
 if(NK.ready)NK.add(b);
 socMoment('book',`Finished reading ${b.t}${b.a?' by '+b.a:''}${b.r?' · '+'★'.repeat(b.r):''}`,{});
 toast(`<b>${esc(b.t)}</b> is going on the shelf! +3% earnings${gm?' · +'+gem(gm):''}`);
 if(unl)setTimeout(()=>{confetti();toast(`<b>Nook unlock:</b> ${unl[1]}!`)},NK.ready?5200:300)}
function loadThree(cb){if(window.THREE)return cb();if(NK.loading){NK.cb=cb;return}NK.loading=true;NK.cb=cb;const s=document.createElement('script');s.src='three.min.js';s.onload=()=>NK.cb&&NK.cb();s.onerror=()=>{const m=$('#nookmsg');if(m)m.textContent='Could not load the 3D nook. Check your connection and reopen this tab.';NK.loading=false};document.head.append(s)}
function nookInit(){if(NK.ready)return;const T=THREE,host=$('#nook');
 let W=host.clientWidth,H=host.clientHeight;
 const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
 const msg=$('#nookmsg');if(msg)msg.remove();host.append(r.domElement);host.insertAdjacentHTML('beforeend','<div class="nookhint">Drag to look around · pinch or scroll to zoom · tap a book</div><div class="nookcap" id="nookcap"></div>');
 const sc=new T.Scene();sc.background=new T.Color(vibe().bg);sc.fog=new T.Fog(vibe().bg,22,40);
 const cam=new T.PerspectiveCamera(38,W/H,.1,100);
 const orb={th:.5,ph:1.13,rad:W<500?17.5:14.5,gt:null};
 const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
 const add=(geo,mat,x,y,z,p=sc,sh=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;p.add(m);return m};
 const box=(w,h,d,mat,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z,p);
 const ctex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
 sc.add(new T.HemisphereLight('#ffe9d6','#3a2440',.6));
 const lamp=new T.PointLight(vibe().li,2.1,14,1.6);lamp.position.set(3.55,2.85,.35);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.003;sc.add(lamp);
 const moon=new T.DirectionalLight('#9fb8ff',.45);moon.position.set(-9,7,3);sc.add(moon);
 const fill=new T.PointLight(vibe().mc,.6,16,2);fill.position.set(1,5,5);sc.add(fill);
 const wood=ctex(512,512,(g,w)=>{for(let i=0;i<8;i++){const y=i*64;g.fillStyle=['#8a5a34','#94633a','#7f5230','#9a6a40'][i%4];g.fillRect(0,y,w,64);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,y,w,3);g.fillRect((i*137)%512,y,3,64);for(let k=0;k<30;k++){g.fillStyle='rgba(60,30,10,.12)';g.fillRect(Math.random()*w,y+Math.random()*64,40+Math.random()*60,1.5)}}},[2,2]);
 box(10,.3,8,M('#fff',{map:wood,roughness:.7}),0,-.15,0);
 const mkPaper=()=>ctex(256,256,(g,w,h)=>drawPat(g,w,h,vibe(),.7),[3,2]);const paper=mkPaper();
 const wallM=M('#fff',{map:paper});
 box(10,7,.25,wallM,0,3.5,-4.1);box(.25,7,8,wallM,-5.1,3.5,0);
 const trimM=M('#f3e6d8');box(10,.35,.12,trimM,0,.18,-3.93);box(.12,.35,8,trimM,-4.93,.18,0);box(10,.16,.14,trimM,0,5.3,-3.93);box(.14,.16,8,trimM,-4.93,5.3,0);
 const mkRug=()=>ctex(256,256,g=>{const c=vibe().rug;for(let i=0;i<6;i++){g.fillStyle=c[i%c.length];g.beginPath();g.arc(128,128,128-i*20,0,7);g.fill()}});const rugT=mkRug();
 const rugM=M('#fff',{map:rugT});add(new T.CylinderGeometry(2.4,2.4,.05,48),rugM,.6,.03,1.1,sc,false);
 const night=timeOfDay().night;
 const skyT=ctex(128,160,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,night?'#151a48':'#5ab8ec');gr.addColorStop(1,night?'#4a3a7a':'#d8f1ff');g.fillStyle=gr;g.fillRect(0,0,w,h);if(night){g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect(Math.random()*w,Math.random()*h*.8,1.5,1.5);g.fillStyle='#fff6d0';g.beginPath();g.arc(90,40,14,0,7);g.fill()}else{g.fillStyle='#fff';g.beginPath();g.arc(40,50,14,0,7);g.arc(56,46,18,0,7);g.arc(72,52,12,0,7);g.fill()}g.fillStyle=night?'#2a2550':'#7cc456';g.fillRect(0,h-24,w,24)});
 const win=add(new T.PlaneGeometry(1.9,2.3),new T.MeshBasicMaterial({map:skyT}),-4.96,3.1,.7,sc,false);win.rotation.y=Math.PI/2;
 const frM=M('#fff6ee');for(const[w,h,d,y,z]of[[.14,2.5,.14,3.1,-.32],[.14,2.5,.14,3.1,1.72],[.14,.14,2.2,4.3,.7],[.14,.14,2.2,1.92,.7],[.1,2.3,.08,3.1,.7],[.1,.08,2,3.1,.7]])box(w,h,d,frM,-4.92,y,z);
 box(.4,.12,2.4,frM,-4.8,1.84,.7);
 const curM=M(vibe().cur,{roughness:.95});for(let i=0;i<4;i++){box(.12,2.9,.18,curM,-4.82,2.95,-.55+i*.12);box(.12,2.9,.18,curM,-4.82,2.95,1.95-i*.12)}box(.1,.08,3,M('#8a5a34'),-4.85,4.5,.7);
 const woodM=M('#7a4a2a',{roughness:.7}),woodD=M('#5a321c');
 const CASES=[{x:-2.75},{x:.15},{x:3.05}],CW=2.6,SH=[.38,1.3,2.22,3.14],CAP=11;
 NK.cases=[];
 function makeCase(i){const g=new T.Group();g.position.set(CASES[i].x,0,-3.55);sc.add(g);
  box(.14,4.1,.8,woodM,-CW/2,2.05,0,g);box(.14,4.1,.8,woodM,CW/2,2.05,0,g);box(CW+.3,.16,.9,woodM,0,4.15,0,g);box(CW,4,.06,woodD,0,2,-.37,g);
  for(const y of SH)box(CW,.1,.78,woodM,0,y-.05,0,g);box(CW+.1,.28,.82,woodM,0,.14,0,g);NK.cases[i]=g;return g}
 makeCase(0);
 const chair=new T.Group();chair.position.set(2.55,0,1.55);chair.rotation.y=-.75;sc.add(chair);
 const vel=M('#c2456a',{roughness:.95}),velD=M('#a83558',{roughness:.95});
 box(1.7,.55,1.5,vel,0,.42,0,chair);box(1.7,1.35,.35,vel,0,1.15,-.6,chair);box(.32,.8,1.5,velD,-.85,.72,0,chair);box(.32,.8,1.5,velD,.85,.72,0,chair);box(1.25,.22,1.1,M('#e86b8f',{roughness:.95}),0,.8,.12,chair);
 for(const[x,z]of[[-.7,-.6],[.7,-.6],[-.7,.6],[.7,.6]])add(new T.CylinderGeometry(.06,.04,.18,8),woodD,x,.09,z,chair);
 add(new T.CylinderGeometry(.5,.5,.06,24),woodM,3.6,1.15,.3);add(new T.CylinderGeometry(.06,.06,1.15,10),woodD,3.6,.58,.3);add(new T.CylinderGeometry(.35,.4,.05,20),woodD,3.6,.03,.3);
 add(new T.CylinderGeometry(.05,.05,1.3,8),M('#c9a14a',{metalness:.5,roughness:.4}),3.55,1.8,.35);
 add(new T.CylinderGeometry(.28,.5,.55,24,1,true),M('#ffe7c2',{emissive:'#ffb35c',emissiveIntensity:.6,side:T.DoubleSide}),3.55,2.75,.35,sc,false);
 add(new T.SphereGeometry(.12,12,8),new T.MeshBasicMaterial({color:'#fff1c2'}),3.55,2.6,.35,sc,false);
 const mug=new T.Group();mug.position.set(3.45,1.18,.05);sc.add(mug);add(new T.CylinderGeometry(.11,.1,.22,16),M('#fff'),0,.11,0,mug);add(new T.TorusGeometry(.07,.02,6,12),M('#fff'),.12,.11,0,mug);add(new T.CylinderGeometry(.1,.1,.01,16),M('#8a4a2a'),0,.21,0,mug,false);
 const stM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.4,depthWrite:false});NK.steam=[0,1,2].map(i=>add(new T.SphereGeometry(.05,8,6),stM.clone(),3.45,1.45+i*.18,.05,sc,false));
 chair.updateMatrixWorld(true);const seat=new T.Vector3(0,.02,.05),front=new T.Vector3(0,0,1.35);chair.localToWorld(seat);chair.localToWorld(front);const chairRY=chair.rotation.y;
 function buildChar(){if(NK.ch)sc.remove(NK.ch.g);const L=S.look;const skinC=SKIN[L.skin],hairC=HAIR[L.hair],shirtC=SHIRT[L.shirt];
  const ch=new T.Group();sc.add(ch);const pantsC=L.ss===2?'#3f63b8':'#45507a';
  const skM=M(skinC),haM=M(hairC,{roughness:.6}),shM=M(shirtC),paM=M(pantsC),boM=M('#3a2430');
  const hipL=new T.Group(),hipR=new T.Group();hipL.position.set(-.17,.95,0);hipR.position.set(.17,.95,0);ch.add(hipL,hipR);
  for(const hp of[hipL,hipR]){add(new T.CylinderGeometry(.13,.12,.85,10),paM,0,-.42,0,hp);add(new T.BoxGeometry(.26,.16,.4),boM,0,-.88,.06,hp)}
  if(L.ss===3)add(new T.CylinderGeometry(.32,.62,1.05,16),shM,0,1.35,0,ch);else add(new T.CylinderGeometry(.33,.42,.9,16),shM,0,1.38,0,ch);
  const shL=new T.Group(),shR=new T.Group();shL.position.set(-.45,1.72,0);shR.position.set(.45,1.72,0);ch.add(shL,shR);
  for(const s of[shL,shR]){add(new T.CylinderGeometry(.1,.09,.72,8),shM,0,-.35,0,s);add(new T.SphereGeometry(.11,10,8),skM,0,-.74,0,s)}
  const hand=new T.Group();hand.position.set(0,-.8,.05);shR.add(hand);
  const head=new T.Group();head.position.y=2.32;ch.add(head);add(new T.CylinderGeometry(.11,.12,.2,8),skM,0,-.55,0,head);
  add(new T.SphereGeometry(.52,24,18),skM,0,0,0,head);
  const hairCap=add(new T.SphereGeometry(.56,24,16,0,Math.PI*2,0,Math.PI*.55),haM,0,.04,-.03,head);hairCap.rotation.x=-.25;
  if([1,7].includes(L.hs))box(.95,.8,.35,haM,0,-.25,-.32,head);if(L.hs===2)add(new T.SphereGeometry(.22,12,10),haM,0,.55,-.2,head);if(L.hs===4)add(new T.SphereGeometry(.68,18,14),haM,0,.1,-.12,head);if(L.hs===5){add(new T.SphereGeometry(.18,10,8),haM,-.55,-.1,-.1,head);add(new T.SphereGeometry(.18,10,8),haM,.55,-.1,-.1,head)}if(L.hs===3)for(let i=0;i<7;i++)add(new T.SphereGeometry(.17,8,6),haM,Math.cos(i*.52+.4)*.45,.3+Math.sin(i*.52+.4)*.2,-.05,head);
  const eyeM=M('#2b1630',{roughness:.3});for(const x of[-.18,.18]){add(new T.SphereGeometry(.07,10,8),eyeM,x,.02,.48,head,false);add(new T.SphereGeometry(.025,6,6),new T.MeshBasicMaterial({color:'#fff'}),x+.025,.05,.545,head,false);add(new T.CircleGeometry(.08,12),new T.MeshBasicMaterial({color:'#ff8fa8',transparent:true,opacity:.6}),x*1.45,-.12,.47,head,false)}
  const smile=add(new T.TorusGeometry(.09,.018,6,12,Math.PI),eyeM,0,-.13,.49,head,false);smile.rotation.z=Math.PI;
  const readBook=new T.Group();const pm=M('#55285c'),pg=M('#fff7e8');box(.34,.42,.04,pm,-.17,0,0,readBook).rotation.y=.35;box(.34,.42,.04,pm,.17,0,0,readBook).rotation.y=-.35;box(.3,.38,.03,pg,-.16,0,.03,readBook).rotation.y=.35;box(.3,.38,.03,pg,.16,0,.03,readBook).rotation.y=-.35;
  readBook.position.set(0,1.42,.62);readBook.rotation.x=-.45;ch.add(readBook);
  ch.scale.setScalar(.95);NK.ch={g:ch,hipL,hipR,shL,shR,hand,head,readBook};pose('sit')}
 function pose(p){const c=NK.ch;if(p==='sit'){c.g.position.copy(seat);c.g.rotation.y=chairRY;c.hipL.rotation.x=c.hipR.rotation.x=-1.45;c.shL.rotation.set(-.95,0,.25);c.shR.rotation.set(-.95,0,-.25);c.readBook.visible=true}
  else{c.hipL.rotation.x=c.hipR.rotation.x=0;c.shL.rotation.set(0,0,0);c.shR.rotation.set(0,0,0);c.readBook.visible=false}}
 buildChar();
 NK.relook=()=>{if(!NK.cur)buildChar()};
 NK.books=[];const pageM=M('#f4ead6');
 function spineTex(b,col){return ctex(64,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(w-10,0,10,h);g.fillStyle='#ffd86e';g.fillRect(0,18,w,6);g.fillRect(0,h-26,w,6);g.save();g.translate(w/2+2,h/2);g.rotate(-Math.PI/2);g.fillStyle='#fff';g.font='900 26px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';let t=b.t;while(g.measureText(t).width>196&&t.length>3)t=t.slice(0,-2);if(t!==b.t)t=t.trim()+'…';g.fillText(t,0,0);g.restore()})}
 function colOf(b){const base=new T.Color(GENRES[b.g]?GENRES[b.g][1]:'#1bb5a5');const v=hash(b.t+b.a);if(v<.33)base.lerp(new T.Color('#fff'),.25);else if(v>.66)base.lerp(new T.Color('#000'),.25);return '#'+base.getHexString()}
 function bookMesh(b){const th=.15+hash(b.id+'w')*.1,h=.66+hash(b.id+'h')*.2,col=colOf(b),cm=M(col,{roughness:.6});const mats=[cm,cm,pageM,pageM,M('#fff',{map:spineTex(b,col),roughness:.6}),pageM];const m=new T.Mesh(new T.BoxGeometry(th,h,.6),mats);m.castShadow=true;m.receiveShadow=true;m.userData={b,th,h};return m}
 function slot(i,th,h){const per=CAP*4,ci=Math.floor(i/per);
  if(ci>=CASES.length){const j=i-CASES.length*per;return{pos:new T.Vector3(-4.2+(j%3)*.75,.1+Math.floor(j/9)*.17,-2.3+(Math.floor(j/3)%3)*.7),rot:new T.Euler(0,(j%5)*.3,Math.PI/2),ci:-1}}
  const within=i%per,sh=Math.floor(within/CAP),k=within%CAP,step=(CW-.24)/CAP;
  return{pos:new T.Vector3(CASES[ci].x-CW/2+.12+k*step+step/2,SH[3-sh]+h/2,-3.5),rot:new T.Euler(0,0,(hash(i+'l')-.5)*.06),ci}}
 function needCase(i){return i===0||S.books.length>=i*CAP*4-6}
 function ensureCases(anim){CASES.forEach((c,i)=>{if(needCase(i)&&!NK.cases[i]){const g=makeCase(i);if(anim){g.scale.setScalar(.01);NK.pops.push({o:g,t:0})}}})}
 function cap(){const e=$('#nookcap');if(e)e.textContent=S.books.length+' book'+(S.books.length===1?'':'s')}
 NK.pops=[];NK.dec={};NK.anim=[];NK.parts=[];NK.q=[];NK.cur=null;
 function layout(){for(const m of NK.books)sc.remove(m);NK.books=[];NK.q=[];if(NK.cur){NK.cur.m.parent&&NK.cur.m.parent.remove(NK.cur.m);NK.cur=null;pose('sit')}
  NK.cases.forEach((g,i)=>{if(g&&!needCase(i)){sc.remove(g);NK.cases[i]=null}});ensureCases(false);
  S.books.forEach((b,i)=>{const m=bookMesh(b);const s=slot(i,m.userData.th,m.userData.h);m.position.copy(s.pos);m.rotation.copy(s.rot);sc.add(m);NK.books.push(m)});
  for(const k in NK.dec){sc.remove(NK.dec[k]);delete NK.dec[k]}NK.anim=[];decor(S.books.length,true);cap()}
 function decor(n,instant){const D=(k,need,fn)=>{if(n>=need&&!NK.dec[k]){const g=new T.Group();fn(g);sc.add(g);NK.dec[k]=g;if(!instant){g.scale.setScalar(.01);NK.pops.push({o:g,t:0})}}};
  D('plant',3,g=>{g.position.set(-4.3,0,-3.2);add(new T.CylinderGeometry(.32,.25,.6,14),M('#d27a36'),0,.3,0,g);for(let i=0;i<7;i++){const l=add(new T.SphereGeometry(.38,10,8),M('#3f9a48'),Math.cos(i)*.3,1+i*.12,Math.sin(i*1.7)*.3,g);l.scale.set(1,.3,.6);l.rotation.set(rnd(-.6,.6),i,rnd(-.6,.6))}NK.anim.push(t=>{g.rotation.y=Math.sin(t*.6)*.05})});
  D('lights',5,g=>{const pts=[];for(let i=0;i<=40;i++){const x=-4.8+i*.24;pts.push([x,4.9-Math.abs(Math.sin(i/40*Math.PI*3))*.35])}const cols=['#ffd86e','#ff8fb0','#8fd3ff','#b5f08a'];const bulbs=pts.filter((p,i)=>i%2===0).map(([x,y],i)=>add(new T.SphereGeometry(.055,8,6),new T.MeshBasicMaterial({color:cols[i%4]}),x,y,-3.9,g,false));NK.anim.push(t=>bulbs.forEach((b,i)=>b.material.color.setStyle(cols[i%4]).multiplyScalar(.55+.45*Math.max(0,Math.sin(t*2+i)))));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts.map(([x,y])=>new T.Vector3(x,y+.04,-3.92))),new T.LineBasicMaterial({color:'#2b1630'})))});
  D('cat',8,g=>{g.position.set(.9,0,1.9);g.rotation.y=.6;const fur=M('#e8964a'),furD=M('#c9762e');const body=add(new T.SphereGeometry(.42,16,12),fur,0,.28,0,g);body.scale.set(1.2,.62,.82);add(new T.SphereGeometry(.24,14,10),fur,.42,.3,.12,g);for(const z of[.04,.22]){const e=add(new T.ConeGeometry(.08,.16,4),furD,.46,.52,z,g);e.rotation.z=-.2}const tail=add(new T.TorusGeometry(.32,.06,6,16,Math.PI*1.2),furD,-.2,.12,.22,g);tail.rotation.x=Math.PI/2;NK.anim.push(t=>{body.scale.y=.62+Math.sin(t*1.6)*.025})});
  D('candles',12,g=>{g.position.set(-4.55,1.92,1.5);[0,.18,.34].forEach((x,i)=>{const h=.22+i*.08;add(new T.CylinderGeometry(.05,.05,h,10),M('#fff6ee'),x*.3,h/2,x,g);const f=add(new T.ConeGeometry(.03,.09,8),new T.MeshBasicMaterial({color:'#ffb33a'}),x*.3,h+.05,x,g,false);NK.anim.push(t=>{f.scale.y=1+Math.sin(t*14+i*3)*.2})})});
  D('globe',16,g=>{g.position.set(-4.2,0,-1.7);add(new T.CylinderGeometry(.04,.2,1.1,8),woodD,0,.55,0,g);const gt=ctex(128,64,(c,w,h)=>{c.fillStyle='#3d8bd8';c.fillRect(0,0,w,h);c.fillStyle='#7cc456';for(let i=0;i<9;i++){c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,8+Math.random()*14,5+Math.random()*9,Math.random(),0,7);c.fill()}});const s=add(new T.SphereGeometry(.34,20,14),M('#fff',{map:gt}),0,1.4,0,g);NK.anim.push(t=>{s.rotation.y=t*.4})});
  D('record',20,g=>{g.position.set(-3.9,0,2.6);box(.9,.7,.7,woodM,0,.35,0,g);box(.8,.1,.6,M('#2b2b38'),0,.75,0,g);const d=add(new T.CylinderGeometry(.24,.24,.02,24),M('#111',{roughness:.3}),0,.82,0,g);add(new T.CylinderGeometry(.07,.07,.025,12),M('#ff4d63'),0,.83,0,g);NK.anim.push(t=>{d.rotation.y=t*3})});
  D('hang',30,g=>{for(const[x,z]of[[-4.5,-.9],[-1.3,-3.6]]){add(new T.CylinderGeometry(.008,.008,1,4),M('#2b1630'),x,4.9,z,g);add(new T.CylinderGeometry(.2,.15,.3,12),M('#fff6ee'),x,4.3,z,g);for(let i=0;i<5;i++){const v=add(new T.CylinderGeometry(.02,.02,.6+i*.1,5),M('#3f9a48'),x+Math.cos(i*1.3)*.16,3.9-i*.04,z+Math.sin(i*1.3)*.16,g);v.rotation.z=(i-2)*.1}}});
  D('scope',50,g=>{g.position.set(-3.9,0,-.2);for(let i=0;i<3;i++){const l=add(new T.CylinderGeometry(.03,.03,1.3,6),woodD,Math.cos(i*2.1)*.22,.6,Math.sin(i*2.1)*.22,g);l.rotation.set(Math.sin(i*2.1)*.3,0,-Math.cos(i*2.1)*.3)}const tb=add(new T.CylinderGeometry(.09,.13,1.1,14),M('#c9a14a',{metalness:.6,roughness:.35}),0,1.35,0,g);tb.rotation.set(0,0,1.1)});
 }
 function burst(p){const n=40,geo=new T.BufferGeometry(),pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([p.x,p.y,p.z],i*3);vel.push(new T.Vector3(rnd(-1.5,1.5),rnd(.5,3),rnd(-.5,1.8)))}geo.setAttribute('position',new T.BufferAttribute(pos,3));const pts=new T.Points(geo,new T.PointsMaterial({color:'#ffd86e',size:.12,transparent:true,depthWrite:false}));sc.add(pts);NK.parts.push({pts,vel,t:0})}
 NK.add=b=>{NK.q.push(b)};
 function startPlace(b){const c=NK.ch;const i=S.books.indexOf(b);if(i<0)return;const m=bookMesh(b);const s=slot(i,m.userData.th,m.userData.h);ensureCases(true);
  const standAt=new T.Vector3(s.ci===-1?s.pos.x+.9:s.pos.x,0,s.ci===-1?s.pos.z+.9:-2.25);
  m.scale.setScalar(.8);m.position.set(0,-.05,.15);c.hand.add(m);
  NK.cur={b,m,target:s.pos.clone(),rot:s.rot,standAt,ph:0,t:0,from:new T.Vector3(),r0:0};pose('stand');c.g.position.copy(seat);c.g.rotation.y=chairRY;c.shR.rotation.x=-.9;orb.gt=true}
 const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-(-2*k+2)**2/2;
 const P=['stand','walk','turn','reach','put','cheer','walkback','turnback','sit'];
 function stepPlace(dt,T0){const A=NK.cur,c=NK.ch;A.t+=dt;const ph=P[A.ph];const next=()=>{A.ph++;A.t=0;A.from.copy(c.g.position);A.from.y=0;A.r0=c.g.rotation.y};
  if(ph==='stand'){const k=Math.min(1,A.t/.6);c.g.position.lerpVectors(seat,front,ease(k));c.hipL.rotation.x=c.hipR.rotation.x=lerp(-1.45,0,k);if(k>=1)next()}
  else if(ph==='walk'||ph==='walkback'){const to=ph==='walk'?A.standAt:front;const d=A.from.distanceTo(to),du=Math.max(.3,d/2.4),k=Math.min(1,A.t/du);const dir=to.clone().sub(A.from);if(dir.lengthSq()>1e-4)c.g.rotation.y=Math.atan2(dir.x,dir.z);c.g.position.lerpVectors(A.from,to,k);const s=Math.sin(T0*10);c.hipL.rotation.x=s*.6;c.hipR.rotation.x=-s*.6;c.shL.rotation.x=-s*.5;if(ph==='walkback')c.shR.rotation.x=s*.5;c.g.position.y=Math.abs(s)*.06;if(k>=1){c.hipL.rotation.x=c.hipR.rotation.x=0;c.shL.rotation.x=0;c.g.position.y=0;next()}}
  else if(ph==='turn'||ph==='turnback'){const to=ph==='turn'?Math.PI:chairRY;const d=((to-A.r0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const k=Math.min(1,A.t/.35);c.g.rotation.y=A.r0+d*ease(k);if(k>=1)next()}
  else if(ph==='reach'){const k=Math.min(1,A.t/.6);const up=A.target.y>2.6?2.9:A.target.y>1.6?2.2:1.5;c.shR.rotation.x=lerp(-.9,-up,ease(k));c.head.rotation.x=-.25*k;if(k>=1){const wp=new T.Vector3(),wq=new T.Quaternion();A.m.getWorldPosition(wp);A.m.getWorldQuaternion(wq);c.hand.remove(A.m);sc.add(A.m);A.m.position.copy(wp);A.m.quaternion.copy(wq);A.p0=wp;A.q0=wq;A.q1=new T.Quaternion().setFromEuler(A.rot);next()}}
  else if(ph==='put'){const k=Math.min(1,A.t/.6),e=ease(k);A.m.position.lerpVectors(A.p0,A.target,e);A.m.position.z+=Math.sin(k*Math.PI)*.4;A.m.quaternion.copy(A.q0).slerp(A.q1,e);A.m.scale.setScalar(lerp(.8,1,e));
   if(k>=1){A.m.position.copy(A.target);NK.books.push(A.m);burst(A.target);sfx('thud');setTimeout(()=>sfx('gem'),120);cap();decor(S.books.length,false);next()}}
  else if(ph==='cheer'){const k=Math.min(1,A.t/.8);c.shR.rotation.set(-2.9,0,-.4);c.shL.rotation.set(-2.9,0,.4);c.g.position.y=Math.abs(Math.sin(k*Math.PI*2))*.35;c.head.rotation.x=0;if(k>=1){c.shL.rotation.set(0,0,0);c.shR.rotation.set(0,0,0);c.g.position.y=0;next()}}
  else if(ph==='sit'){const k=Math.min(1,A.t/.6);c.g.position.lerpVectors(front,seat,ease(k));c.hipL.rotation.x=c.hipR.rotation.x=lerp(0,-1.45,k);if(k>=1){pose('sit');NK.cur=null;orb.gt=null}}}
 let drag=null,pinch=null;const el=r.domElement;
 el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,th:orb.th,ph:orb.ph,moved:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(!drag||pinch)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.hypot(dx,dy));orb.th=Math.max(-.35,Math.min(1.35,drag.th-dx*.006));orb.ph=Math.max(.75,Math.min(1.42,drag.ph-dy*.005))});
 el.addEventListener('pointerup',e=>{if(drag&&drag.moved<6)pickBook(e);drag=null});
 el.addEventListener('wheel',e=>{e.preventDefault();orb.rad=Math.max(8,Math.min(22,orb.rad+e.deltaY*.01))},{passive:false});
 el.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch={d:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),r:orb.rad};drag=null}},{passive:true});
 el.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);orb.rad=Math.max(8,Math.min(22,pinch.r*pinch.d/d))}},{passive:true});
 el.addEventListener('touchend',()=>{pinch=null},{passive:true});
 const ray=new T.Raycaster();
 function pickBook(e){const rc=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-((e.clientY-rc.top)/rc.height)*2+1),cam);const hit=ray.intersectObjects(NK.books)[0];if(hit){const b=hit.object.userData.b;modal(`<div style="display:flex;justify-content:center"><div class="spine" style="width:46px;height:120px;background:${bookColor(b)}"></div></div><h2 style="margin-top:12px">${esc(b.t)}</h2><p>${b.a?esc(b.a)+'<br>':''}<span class="gchip" style="background:${GENRES[b.g][1]}">${GENRES[b.g][0]}</span> ${'★'.repeat(b.r||0)}<br><small>Shelved ${esc(b.d||'')}</small></p><p class="mut">${GENRES[b.g][3]}.</p>`,[{t:'Close'}])}}
 const nro=new ResizeObserver(()=>{W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;r.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()});nro.observe(host);
 let lt=performance.now(),T0=0;const tgt=new T.Vector3(-.6,2,-.8),dflt=tgt.clone(),want=new T.Vector3();
 function frame(now){NK.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-lt)/1000);lt=now;if(tab!=='books')return;T0+=dt;
  if(!NK.cur&&NK.q.length)startPlace(NK.q.shift());if(NK.cur)stepPlace(dt,T0);else{NK.ch.head.rotation.x=Math.sin(T0*.7)*.06+.12;NK.ch.readBook.rotation.z=Math.sin(T0*.5)*.05}
  if(orb.gt)want.set(NK.ch.g.position.x*.6,1.9,NK.ch.g.position.z*.5-.3);else want.copy(dflt);tgt.lerp(want,.04);
  cam.position.set(tgt.x+orb.rad*Math.sin(orb.ph)*Math.sin(orb.th),tgt.y+orb.rad*Math.cos(orb.ph),tgt.z+orb.rad*Math.sin(orb.ph)*Math.cos(orb.th));cam.lookAt(tgt);
  lamp.intensity=2.1+Math.sin(T0*3)*.05+Math.sin(T0*7.3)*.04;
  NK.steam.forEach((s,i)=>{const k=(T0*.5+i/3)%1;s.position.y=1.42+k*.6;s.position.x=3.45+Math.sin(T0*2+i)*.05;s.material.opacity=.4*(1-k);s.scale.setScalar(1+k*1.5)});
  for(const f of NK.anim)f(T0);
  NK.pops=NK.pops.filter(p=>{p.t+=dt;const k=Math.min(1,p.t/.6);p.o.scale.setScalar(Math.max(.01,ease(k)+Math.sin(k*Math.PI)*.12));if(k>=1)p.o.scale.setScalar(1);return k<1});
  NK.parts=NK.parts.filter(p=>{p.t+=dt;const a=p.pts.geometry.attributes.position;for(let i=0;i<p.vel.length;i++){p.vel[i].y-=4*dt;a.array[i*3]+=p.vel[i].x*dt;a.array[i*3+1]+=p.vel[i].y*dt;a.array[i*3+2]+=p.vel[i].z*dt}a.needsUpdate=true;p.pts.material.opacity=Math.max(0,1-p.t/1.2);if(p.t>1.2){sc.remove(p.pts);return false}return true});
  r.render(sc,cam)}
 NK.rebuild=layout;
 NK.restyle=anim=>{const v=vibe();const op=wallM.map;wallM.map=mkPaper();wallM.needsUpdate=true;op&&op.dispose();const orr=rugM.map;rugM.map=mkRug();rugM.needsUpdate=true;orr&&orr.dispose();curM.color.set(v.cur);lamp.color.set(v.li);fill.color.set(v.mc);sc.background.set(v.bg);sc.fog.color.set(v.bg);
  if(anim){for(let k=0;k<4;k++)burst(new T.Vector3(rnd(-3,3),rnd(1,4),rnd(-3,2)));const t0=performance.now();const fl=()=>{const k=(performance.now()-t0)/900;r.toneMappingExposure=1.15+Math.max(0,1-k)*1.4;if(k<1)requestAnimationFrame(fl)};fl()}};
 layout();NK.ready=true;NK.raf=requestAnimationFrame(frame)}

/* ================= goals / rewards ================= */
function genGoal(){const L=S.lv,have=new Set(S.goals.map(g=>g.k));const T=[
 ()=>['served',10+L*4,n=>`Serve ${n} customers`,'serve'],
 ()=>{const k=menuOf(S.ri)[ri(R().menu)];return['dish:'+k,4+L*2,n=>`Serve ${n} ${F[k][0]}`,'dish']},
 ()=>['perfect',4+L*2,n=>`Get ${n} big tips (serve fast)`,'tip'],
 ()=>['tasks',2+Math.ceil(L/2),n=>`Finish ${n} renovation jobs`,'hammer'],
 ()=>['matches',15+L*5,n=>`Make ${n} paint matches`,'paint'],
 ()=>['flipped',1,()=>'Flip a house','house'],
 ()=>['acts',3+Math.floor(L/3),n=>`Take care of yourself ${n} times`,'heart'],
 ()=>L>=3&&['vip',2+Math.floor(L/4),n=>`Serve ${n} VIPs`,'serve'],
 ()=>['earned',Math.round(scale()*40*(1+L/5)),n=>`Earn ${fmt(n)}`,'tip'],
 ()=>{const p=ri(PAINTS.length);return['paint:'+p,1,()=>`Sell a house painted ${PAINTS[p][0]}`,'paint']}];
 for(let tries=0;tries<30;tries++){const r=pick(T)();if(!r||have.has(r[0]))continue;const g=2+ri(3);return{k:r[0],n:r[1],b:S.cnt[r[0]]||0,txt:r[2](r[1]),ic:r[3],cash:Math.round(scale()*8+20*L),gems:Math.round(g*(1+bon('luck')+gb('gems')))}}
 return{k:'served',n:10,b:S.cnt.served||0,txt:'Serve 10 customers',ic:'serve',cash:50,gems:2}}
const gProg=g=>Math.min(g.n,(S.cnt[g.k]||0)-g.b);
const achTier=k=>S.ach[k]||0;
const achGoal=a=>Math.round(a[2]*a[3]**achTier(a[0]));
const achVal=a=>a[0]==='rest'?S.r.length:a[0]==='booksN'?S.books.length:(S.cnt[a[0]]||0);
const giftReady=()=>Date.now()>=S.gift;
const spinReady=()=>S.spinDay!==today()||S.spins>0;
function anyRew(){return S.goals.some(g=>gProg(g)>=g.n)||ACH.some(a=>achVal(a)>=achGoal(a))||spinReady()}
const MEDAL=c=>`<svg viewBox="0 0 48 48"><path d="M14 4h8l4 12h-8zM34 4h-8l-4 12h8z" fill="#ff4d63" stroke="#2b1630" stroke-width="2"/><circle cx="24" cy="30" r="13" fill="${c}" stroke="#2b1630" stroke-width="2.5"/><path d="M24 22l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.8-4.9 2.8 1.1-5.3-4-3.7 5.4-.6z" fill="#fff" stroke="#2b1630" stroke-width="1.2"/></svg>`;
/* ================= pocket tips: codes from the iPhone widget =================
   8 characters: 2 check + 6 data. Data = hour (15 bits) | tips (8 bits) | nonce (7 bits). The widget has the same tipEnc. */
const TIPA='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',TIP0=Date.UTC(2026,11,1);
const tipChk=v=>Math.imul(v^0x5f3759,2654435761)>>>22,tipMix=k=>Math.imul(k+7,40503)&0x3fffffff;
const tipHour=()=>Math.floor((Date.now()-TIP0)/36e5)&32767;
function tipDec(t){const s=String(t).toUpperCase().replace(/[^A-Z0-9]/g,'');if(s.length!==8)return null;const n=[...s].map(c=>TIPA.indexOf(c));if(n.some(x=>x<0))return null;
 const k=n[0]*32+n[1],v=(n.slice(2).reduce((a,x)=>a*32+x,0)^tipMix(k))&0x3fffffff;return tipChk(v)===k?{code:s,hour:v>>>15,tips:v>>>7&255}:null}
const tipAge=h=>{const a=(tipHour()-h+32768)%32768;return a>32760?0:a};
const tipHTML=()=>`<div class="card tipc" style="margin-top:14px"><div class="rib" style="font-size:22px">Pocket tips</div><p style="margin:0 0 10px">Got the tip jar widget on your iPhone? Empty the jar there, then type its code here. Fuller jars pay more, and every 50 tips adds a gem.</p><form id="tipf" class="srow"><input id="tipi" maxlength="12" placeholder="ABCD-EFGH" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Tip jar code"><button class="gold">Cash in</button></form><p class="mut" id="tipm" role="status" style="margin:8px 0 0">${S.tip.n?S.tip.n+' jar'+(S.tip.n>1?'s':'')+' cashed in so far.':'Codes last 14 days and work once.'}</p></div>`;
document.addEventListener('submit',e=>{if(e.target.id!=='tipf')return;e.preventDefault();const say=t=>{$('#tipm').textContent=t;sfx('bad')};const d=tipDec($('#tipi').value);
 if(!d||!d.tips)return say('That code doesn\'t match. Check each letter and try again.');
 if(S.tip.used[d.code]!==undefined)return say('That code was already cashed in.');
 if(tipAge(d.hour)>336)return say('That code is more than 14 days old. Empty the jar again for a new one.');
 for(const k in S.tip.used)if(tipAge(S.tip.used[k])>400)delete S.tip.used[k];
 S.tip.used[d.code]=d.hour;S.tip.n++;giveReward({c:d.tips*.25,...(d.tips>=50?{g:Math.floor(d.tips/50)}:{})},`${d.tips} pocket tips!`);sfx('cash');save();renderRew()});

function renderRew(){while(S.goals.length<3)S.goals.push(genGoal());
 const day=S.daily.streak?((S.daily.streak-1)%7):0;
 $('#rew').innerHTML=`<div class="grid"><div class="card"><div class="rib">Goals</div><div style="display:grid;gap:14px">${S.goals.map((g,i)=>{const p=gProg(g);return `<div class="quest"><div class="qi">${IC[g.ic||'serve']}</div><div class="t"><b class="disp" style="font-size:17px;font-weight:400">${esc(g.txt)}</b><div class="meter" style="margin:4px 0"><i style="width:${p/g.n*100}%"></i></div><small>${Math.floor(p)} / ${g.n} · ${fmt(g.cash)} + ${gem(g.gems)}</small></div><button class="gold" data-claim="${i}" ${p>=g.n?'':'disabled data-lock="1"'}>Claim</button></div>`}).join('')}</div><p class="mut">New goals show up as soon as you claim. They never run out.</p></div>
 <div class="card" style="text-align:center"><div class="rib">Daily spin</div><div class="wheelbox"><svg class="ptr" viewBox="0 0 36 44"><path d="M18 42 3 14a15 15 0 1 1 30 0z" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><circle cx="18" cy="14" r="5" fill="#fff" stroke="#2b1630" stroke-width="2"/></svg>${wheelSVG()}</div><div class="mbtns"><button class="gold" id="spin" ${spinReady()?'':'disabled'}>${S.spinDay!==today()?'Free spin!':S.spins>0?`Spin (${S.spins} left)`:'Come back tomorrow'}</button><button class="gem" data-buyspin="1" data-gcost="20">Extra spin · ${gem(20)}</button></div></div></div>
 ${tipHTML()}<div class="card" style="margin-top:14px"><div class="rib" style="font-size:22px">Login streak · day ${S.daily.streak||1}</div><div class="days">${DAILY.map((d,i)=>`<div class="${i<day?'got':i===day?'now':''}">Day ${i+1}${GEMI}${d[0]}</div>`).join('')}</div><p class="mut">Come back every day. Day 7 pays ${DAILY[6][0]} gems, then the streak loops.</p></div>
 <div class="card" style="margin-top:14px"><div class="rib" style="font-size:22px">Achievements</div><div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))">${ACH.map(a=>{const g=achGoal(a),v=achVal(a),t=achTier(a[0]),rew=Math.round(Math.min(60,5+t*5)*(1+gb('gems')));return `<div class="quest"><div class="qi" style="background:none;border:0">${MEDAL(['#cd8a4a','#c9d3da','#ffc53d','#7ad0ff','#b77cff'][Math.min(4,t)])}</div><div class="t"><b class="disp" style="font-size:16px;font-weight:400">${a[1]} · tier ${t+1}</b><div class="meter" style="margin:4px 0;height:12px"><i style="width:${Math.min(100,v/g*100)}%"></i></div><small>${a[0]==='earned'?fmt(v)+' / '+fmt(g):Math.floor(v)+' / '+g} · ${gem(rew)}</small></div><button class="gem" data-ach="${a[0]}" ${v>=g?'':'disabled data-lock="1"'}>Claim</button></div>`}).join('')}</div></div>`}
function wheelSVG(){const n=WHEEL.length;let g='<circle cx="100" cy="100" r="99" fill="#55285c" stroke="#2b1630" stroke-width="3"/>';WHEEL.forEach((w,i)=>{const a0=(i/n)*2*Math.PI-Math.PI/2-Math.PI/n,a1=a0+2*Math.PI/n;const p=a=>[100+88*Math.cos(a),100+88*Math.sin(a)];const[x0,y0]=p(a0),[x1,y1]=p(a1);
 g+=`<path d="M100 100L${x0.toFixed(1)} ${y0.toFixed(1)}A88 88 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${w[3]}" stroke="#2b1630" stroke-width="2.5"/>`;const am=(a0+a1)/2,tx=100+58*Math.cos(am),ty=100+58*Math.sin(am);g+=`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fff" stroke="#2b1630" stroke-width="3" paint-order="stroke" font-size="12" text-anchor="middle" dominant-baseline="middle" font-family="Lilita One,sans-serif" transform="rotate(${(am*180/Math.PI+90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${w[0]}</text>`});
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g+=`<circle cx="${(100+94*Math.cos(a)).toFixed(1)}" cy="${(100+94*Math.sin(a)).toFixed(1)}" r="3.2" fill="${i%2?'#ffd86e':'#fff'}" stroke="#2b1630" stroke-width="1"/>`}
 return `<svg viewBox="0 0 200 200" id="wheel" style="transform:rotate(${S.wrot||0}deg)">${g}<circle cx="100" cy="100" r="16" fill="#ffc53d" stroke="#2b1630" stroke-width="3"/><circle cx="96" cy="96" r="4" fill="#fff" opacity=".7"/></svg>`}
function giveReward(r,why){let s=[];if(r.g){addGems(r.g);s.push(gem(r.g))}if(r.c){const c=Math.round(scale()*r.c);earn(c);s.push(fmt(c))}if(r.boost){S.boost=Math.max(S.boost,Date.now())+r.boost*1000;s.push('2x income for '+dur(r.boost))}if(r.box!==undefined){openBox(r.box,true);return}confetti(70);modal(`<h2>${why}</h2><div class="big">${s.join(' + ')}</div>`)}
$('#rew').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
 if(d.claim!==undefined){const g=S.goals[+d.claim];if(gProg(g)<g.n)return;earn(g.cash);addGems(g.gems);addXP(10);const[x,y]=center(t);coinsTo(x,y,6);sparks(x,y,16,['#ffc53d','#3d9bff','#fff']);sfx('cash');S.goals.splice(+d.claim,1);S.goals.push(genGoal());toast(`<b>Goal complete!</b> +${fmt(g.cash)} +${gem(g.gems)}`);renderRew()}
 else if(d.ach){const a=ACH.find(x=>x[0]===d.ach);if(achVal(a)<achGoal(a))return;const rew=Math.round(Math.min(60,5+achTier(a[0])*5)*(1+gb('gems')));S.ach[a[0]]=achTier(a[0])+1;addGems(rew);const[x,y]=center(t);sparks(x,y,20,['#3d9bff','#fff','#7ad0ff']);if(a[0]==='flipped'&&S.ach.flipped===3&&!S.own.a8){S.own.a8=1;toast('Unlocked the <b>Crown</b> accessory!')}toast(`<b>Achievement!</b> +${gem(rew)}`);renderRew()}
 else if(d.buyspin){if(S.gems<20)return;S.gems-=20;S.spins++;renderRew()}
 else if(t.id==='spin'){if(!spinReady()||S.spinning)return;if(S.spinDay!==today())S.spinDay=today();else S.spins--;
  const tot=WHEEL.reduce((a,w)=>a+w[2],0);let x=Math.random()*tot,i=0;while(x>=WHEEL[i][2]){x-=WHEEL[i][2];i++}
  const n=WHEEL.length,base=(S.wrot||0);const target=360-(i*360/n);sfx('spin');S.wrot=base+(1800+((target-base%360)+360)%360);S.spinning=1;$('#wheel').style.transform=`rotate(${S.wrot}deg)`;t.disabled=true;
  setTimeout(()=>{S.spinning=0;giveReward(WHEEL[i][1],'You won '+WHEEL[i][0]+'!');renderRew()},RM?50:3900)}});
function checkDaily(){const td=today();if(S.daily.last===td)return;S.daily.streak=S.daily.last===yesterday()?S.daily.streak+1:1;S.daily.last=td;const r=DAILY[(S.daily.streak-1)%7];const c=Math.round(Math.max(r[1],scale()*r[1]/10));
 addGems(r[0]);earn(c);modal(`<h2>Day ${S.daily.streak} login bonus</h2><div class="days" style="margin:12px 0">${DAILY.map((d,i)=>`<div class="${i<(S.daily.streak-1)%7?'got':i===(S.daily.streak-1)%7?'now':''}">Day ${i+1}<br>${d[0]}</div>`).join('')}</div><div class="big">+${gem(r[0])}</div><p style="font-weight:900">+${fmt(c)}</p>`,[{t:'Collect',c:'gold',fn:()=>confetti(60)}])}

/* ================= shop ================= */
const BOX=[{n:'Basic box',g:30,cards:3,w:[70,24,5,1]},{n:'Deluxe box',g:100,cards:5,w:[35,40,20,5]},{n:'Legend box',g:250,cards:6,w:[0,45,40,15]}];
function boxSVG(i){const c=['#ff4d63','#3d9bff','#ffc53d'][i],d=['#c42a40','#2a6fc0','#e09a1a'][i];return `<svg viewBox="0 0 110 100"><ellipse cx="55" cy="94" rx="44" ry="5" fill="#000" opacity=".2"/><path d="M14 44h82v42a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="${c}" stroke="#2b1630" stroke-width="3"/><path d="M14 44h82v12H14z" fill="${d}"/><rect x="8" y="30" width="94" height="18" rx="5" fill="${c}" stroke="#2b1630" stroke-width="3"/><path d="M14 35h40" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/><rect x="48" y="30" width="14" height="62" fill="#fff" stroke="#2b1630" stroke-width="3"/><path d="M55 30c-10-18-30-16-24-3s24 3 24 3c0 0 18 10 24-3s-14-15-24 3z" fill="#fff" stroke="#2b1630" stroke-width="3" stroke-linejoin="round"/>${i>0?'<path d="M24 66l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1zM86 66l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#fff" stroke="#2b1630" stroke-width="1.5"/>':''}</svg>`}
function rollStaff(w){const tot=w.reduce((a,b)=>a+b,0);let x=Math.random()*tot,r=0;while(x>=w[r]){x-=w[r];r++}return pick(STAFF.filter(s=>s.r===r))}
function card(s,o,extra='',st=''){return `<div class="st r${s.r}${o?'':' lockd'}" style="${st}">${o?`<span class="lvl">Lv ${o.l}</span>`:''}<div class="por">${person(s.l,{pose:o?'wave':''})}</div><span class="nm">${o?esc(s.n):'???'}</span><span class="rt" style="color:${['light-dark(#66717d,#aab6c2)','light-dark(#2468bd,#7db4ff)','light-dark(#8a3fe0,#c79bff)','light-dark(#9a6200,#ffc53d)'][s.r]}">${RAR[s.r]}</span><br><small>${ROLE[s.role]}${o?' +'+Math.round(RBON[s.r]*o.l*100)+'%':''}</small>${extra}</div>`}
function openBox(i){const b=BOX[i];const got=[];for(let k=0;k<b.cards;k++){const s=rollStaff(b.w);const o=S.staff[s.id];let nw=false;if(!o){S.staff[s.id]={l:1,c:0};nw=true}else o.c++;got.push([s,nw])}inc('boxes');
 sfx('thud');setTimeout(()=>sfx('thud'),350);modal(`<h2>${b.n}</h2><div class="boxc boxshake">${boxSVG(i)}</div><p class="mut">Opening…</p>`,[]);
 setTimeout(()=>{closeM();sfx('magic');confetti(got.some(([s])=>s.r>=2)?160:70);
  modal(`<h2>${b.n}</h2><div class="reveal">${got.map(([s,nw],k)=>card(s,S.staff[s.id],`<br><b style="color:${nw?'var(--red)':'var(--mut)'}">${nw?'New!':'+1 card'}</b>`,`animation-delay:${k*.18}s`)).join('')}</div>`,[{t:'Awesome',c:'gold'}]);if(tab==='shop')renderShop()},RM?50:900)}
const lvlCost=s=>({cards:2*S.staff[s.id].l,cash:Math.round(scale()*12*S.staff[s.id].l*(s.r+1))});
function idleRate(){return(S.r.reduce((a,r,i)=>a+rRate(i),0)+helpIncome())*moodMult()*bookMult()*decoMult()*(1+petBonus())*lifeMult()}
let shopCat='table';
function decoPrev(cat,x){const th=theme(S.ri);if(cat==='table')return `<svg viewBox="0 0 150 128">${boothBack(x.bo?x:Object.assign({},x))}${boothFront({st:'empty'},x)}</svg>`;
 if(cat==='floor')return `<div style="width:100%;height:100%;background:${x.bg||`repeating-conic-gradient(${th.a} 0 25%,${th.b} 0 50%) 0 0/22px 22px`}"></div>`;
 if(cat==='wall')return `<div style="width:100%;height:100%;background:${x.bg||th.w}"></div>`;
 if(cat==='show')return x.s?`<svg viewBox="0 0 46 60">${x.s}</svg>`:'<small>Empty spot</small>';
 if(cat==='ceil')return x.k?`<div style="position:relative;width:100%;height:100%;background:${th.w}">${ceilSVG(x.k).replace('left:5%','left:40%')}</div>`:'<small>Plain ceiling</small>';
 return `<svg viewBox="0 0 24 24">${F[x.k][2]}</svg>`}
function decoHTML(){const cats=['table','floor','wall','show','ceil','spec'];const items=shopCat==='spec'?SPECS:DECO[shopCat];
 return `<div class="rib" style="margin-top:0">Decor studio</div><p class="mut" style="margin-top:-4px">Make your restaurants your own. Every item you own adds <b>+1.5% to all earnings</b> (now +${(decoOwnN()*1.5).toFixed(1)}%), and specials go on every menu at premium prices.</p>
 <div class="dcats">${cats.map(c=>`<button class="ghost${c===shopCat?' on':''}" data-dcat="${c}">${DNAME[c]}</button>`).join('')}</div>
 <div class="dgrid">${items.map((x,i)=>{if(shopCat==='spec'){const own=S.specials.includes(x.k);return `<div class="ditem${own?' using':''}"><div class="dprev">${decoPrev('spec',x)}</div><b>${x.n}</b><small>Sells for ${x.m}x your best dish</small>${own?'<button disabled data-lock="1">On the menu</button>':x.g?`<button class="gem" data-dspec="${i}" data-gcost="${x.g}">${gem(x.g)}</button>`:`<button data-dspec="${i}" data-cost="${priceOf(x)}">${fmt(priceOf(x))}</button>`}</div>`}
  const id=shopCat+':'+i,own=i===0||S.deco.own[id],using=S.deco[shopCat]===i;
  return `<div class="ditem${using?' using':''}"><div class="dprev">${decoPrev(shopCat,x)}</div><b>${x.n}</b>${using?'<button disabled data-lock="1">Using</button>':own?`<button class="teal" data-duse="${i}">Use</button>`:x.g?`<button class="gem" data-dbuy="${i}" data-gcost="${x.g}">${gem(x.g)}</button>`:`<button data-dbuy="${i}" data-cost="${priceOf(x)}">${fmt(priceOf(x))}</button>`}</div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dcat],[data-duse],[data-dbuy],[data-dspec]');if(!b||b.disabled||!b.closest('#shop'))return;const d=b.dataset;
 if(d.dcat){shopCat=d.dcat;renderShop();return}
 if(d.duse!==undefined){S.deco[shopCat]=+d.duse;sfx('magic');toast('Your restaurant got a makeover!');renderShop();return}
 if(d.dbuy!==undefined){const i=+d.dbuy,x=DECO[shopCat][i];if(x.g){if(S.gems<x.g)return;S.gems-=x.g}else{const c=priceOf(x);if(S.cash<c)return;S.cash-=c}S.deco.own[shopCat+':'+i]=1;S.deco[shopCat]=i;const[px,py]=center(b);sparks(px,py,20,['#ffc53d','#ff8fb0','#fff']);sfx('cash');toast(`<b>${x.n}</b> is now in your restaurant. Go take a look!`);renderShop();return}
 if(d.dspec!==undefined){const x=SPECS[+d.dspec];if(S.specials.includes(x.k))return;if(x.g){if(S.gems<x.g)return;S.gems-=x.g}else{const c=priceOf(x);if(S.cash<c)return;S.cash-=c}S.specials.push(x.k);S.deco.own['spec:'+x.k]=1;sfx('cash');confetti(40);toast(`<b>${x.n}</b> is on every menu now!`);renderShop()}});
function renderShop(){const gr=giftReady();
 $('#shop').innerHTML=`<div class="band" style="padding-bottom:0"><div class="nileb hbb">${HBI}<div><b>Homebody</b><small>The furniture store for the homes you own. New pieces every day.</small></div><button data-est="nile">Shop furniture</button></div></div><div class="card" style="margin-bottom:20px">${decoHTML()}</div><div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="boxc" style="flex:none">${boxSVG(0)}</div><div style="flex:1;min-width:160px"><h2>Free gift</h2><p class="mut" style="margin:0" id="gifttxt">${gr?'A free Basic box is ready!':'Next free box in '+dur((S.gift-Date.now())/1000)}</p></div><button class="gold" data-gift="1" ${gr?'':'disabled'}>Open</button></div>
 <div class="rib" style="margin-top:20px">Mystery boxes</div><div class="boxes">${BOX.map((b,i)=>`<div class="card boxc">${boxSVG(i)}<h3>${b.n}</h3><p class="mut" style="margin:0 0 10px">${b.cards} staff cards · ${['mostly Common','better odds of Epic','Rare or better'][i]}</p><button class="gem" data-box="${i}" data-gcost="${b.g}">${gem(b.g)}</button></div>`).join('')}</div>
 <div class="rib" style="margin-top:20px">Your staff · ${Object.keys(S.staff).length}/${STAFF.length}</div><p class="mut" style="margin-top:-4px">Every staff member you own gives a bonus. Duplicate cards level them up.</p>
 <div class="staff">${STAFF.map(s=>{const o=S.staff[s.id];if(!o)return card(s,null);const c=lvlCost(s);return card(s,o,`<br><small>Cards ${o.c}/${c.cards}</small><div style="padding:6px 8px 0"><button style="width:100%;font-size:14px;min-height:40px" data-lvl="${s.id}" ${o.c>=c.cards?`data-cost="${c.cash}"`:'disabled data-lock="1"'}>Level up ${fmt(c.cash)}</button></div>`)}).join('')}</div>
 <div class="rib" style="margin-top:20px">Boosts</div><div class="ups">
 <div class="up"><div class="ic">${IC.bolt}</div><div class="t"><b>Double income</b><small>${boostOn()?'Active · '+dur((S.boost-Date.now())/1000)+' left':'Everything earns 2x for 15 minutes'}</small></div><button class="gem" data-boost="1" data-gcost="25">${gem(25)}</button></div>
 <div class="up"><div class="ic">${IC.glass}</div><div class="t"><b>Time warp</b><small>Get 1 hour of idle earnings now (${fmt(idleRate()*3600)})</small></div><button class="gem" data-warp="1" data-gcost="40">${gem(40)}</button></div>
 <div class="up"><div class="ic">${IC.gemb}</div><div class="t"><b>Gems for cash</b><small>Trade ${fmt(scale()*60)} for 10 gems</small></div><button data-buygems="1" data-cost="${Math.round(scale()*60)}">${fmt(scale()*60)}</button></div></div>
 <p class="mut" style="margin-top:18px">Everything here is bought with gems and cash you earn by playing. No real money, ever.</p>`}
$('#shop').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
 if(d.gift){if(!giftReady())return;S.gift=Date.now()+4*3600e3;openBox(0)}
 else if(d.box!==undefined){const b=BOX[+d.box];if(S.gems<b.g){toast('Not enough gems yet. Spin, log in daily, finish goals and shelve books to earn more.');return}S.gems-=b.g;openBox(+d.box)}
 else if(d.lvl){const s=STAFF.find(x=>x.id===d.lvl),o=S.staff[s.id],c=lvlCost(s);if(o.c<c.cards||S.cash<c.cash)return;o.c-=c.cards;S.cash-=c.cash;o.l++;const[x,y]=center(t);sparks(x,y,24,['#ffc53d','#fff','#b77cff']);toast(`<b>${esc(s.n)}</b> reached level ${o.l}!`);renderShop()}
 else if(d.boost){if(S.gems<25)return;S.gems-=25;S.boost=Math.max(S.boost,Date.now())+900e3;confetti(50);toast('<b>2x income</b> for 15 minutes!');renderShop()}
 else if(d.warp){if(S.gems<40)return;S.gems-=40;const v=idleRate()*3600;earn(v);crewWork(crewRate()*3600);const[x,y]=center(t);coinsTo(x,y,12);modal(`<h2>Time warp!</h2><div class="big">+${fmt(v)}</div>${S.f.crew?'<p>Your crew also put in an hour of work.</p>':''}`);renderShop()}
 else if(d.buygems){const c=Math.round(scale()*60);if(S.cash<c)return;S.cash-=c;addGems(10);toast('+'+gem(10));renderShop()}});

/* ================= opening scene and main menu =================
   start() -> introStart(): the 3D shot (Intro3D) plays, the menu hangs in the clouds, then grows to fill the screen.
   Any tap or key skips to the menu. Off in Settings, with reduced motion or without 3D, the menu simply appears.
   Pop-ups raised while starting wait in INTRO.q until you press Play. index.html#play goes straight to the game. */
/* ================= the opening's song =================
   "Front Door" - written for this game: tools/song/song.js plays every note and tools/song/make.mjs records it into models.js
   (window.FABLE_SONG), so it starts at once. 100 beats a minute: a bar is 2.4 seconds. Bar 1 waits behind the door, the beat drops as
   it opens (2.4), stops for the leap (6.6), lands with you (7.2), lifts off with the camera (9.6), then 8 bars loop under the menu. */
const SONG={bpm:100,intro:12,loop:19.2,lead:2.4};
/* playing it: the scene follows the song's clock, so the landing always lands on the beat */
const IM={buf:null,src:null,g:null,t0:0,st:false,
 want:()=>!!(S.set.sfx&&S.set.imus!==0),
 load(){if(IM.st||!IM.want())return;const c=ac(),d=window.FABLE_SONG;if(!c||!d)return;IM.st=true;try{const b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);window.FABLE_SONG=null;const p=c.decodeAudioData(u.buffer,b=>{IM.buf=b;IM.sync()},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}},
 pos(){return IM.src&&SFX.ctx&&SFX.ctx.state==='running'?SFX.ctx.currentTime-IM.t0:null},
 play(at,fade=.02){const c=SFX.ctx;if(!c||!IM.buf)return;IM.stop(.12);const s=c.createBufferSource(),g=c.createGain(),n=c.currentTime,A=SONG.intro+SONG.lead,Z=A+SONG.loop;let o=at;if(o>=Z)o=A+(o-A)%SONG.loop;s.buffer=IM.buf;s.loop=true;s.loopStart=A;s.loopEnd=Z;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(IM.vol(),n+fade);s.connect(g);g.connect(SFX.g);s.start(n+.01,Math.max(0,o));IM.src=s;IM.g=g;IM.t0=n+.01-at},
 vol:()=>document.hidden?0:.62,
 stop(d=.5){const s=IM.src,g=IM.g,c=SFX.ctx;IM.src=null;if(!s||!c)return;const n=c.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+d);try{s.stop(n+d+.05)}catch(e){}},
 /* start, or stop, whatever fits right now. Browsers hold sound until the first tap; then it joins in at the right place */
 sync(){if(!INTRO.on||!IM.want()){IM.stop(.4);return}if(!IM.buf){IM.load();return}const c=ac();if(!c)return;if(!IM.hook){IM.hook=true;c.addEventListener('statechange',()=>{if(c.state==='running'&&INTRO.on&&!IM.src)IM.sync()})}if(c.state!=='running'||IM.src)return;if(INTRO.menu)IM.play(SONG.intro,.6);else if(INTRO.run&&window.Intro3D&&Intro3D.S)IM.play(Intro3D.S.t,.05)}};
document.addEventListener('visibilitychange',()=>{if(IM.src&&SFX.ctx)IM.g.gain.setTargetAtTime(IM.vol(),SFX.ctx.currentTime,.15)});
function introStart(play){const el=document.createElement('div');el.id='intro';const td=timeOfDay();el.className=td.night?'night':td.dusk?'dusk':'day';INTRO.el=el;
 const ic=t=>{if(t==='town')return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V10l5-4 5 4v11M13 21V8h8v13M2 21h20M7 21v-5h2v5M16 12h2M16 16h2"/></svg>';const s=document.querySelector(`#tabs [data-tab="${t}"] svg`);return s?s.outerHTML:''};const cloud='<svg viewBox="0 0 200 80" aria-hidden="true"><path d="M30 76a26 26 0 0 1 2-52 34 34 0 0 1 60-10 30 30 0 0 1 48 14 24 24 0 0 1 28 48z" fill="currentColor"/></svg>';
 el.innerHTML=`<div class="inhost"></div><div class="mm" role="dialog" aria-label="Main menu"><div class="mmsky">${[0,1,2,3,4].map(i=>`<i class="c${i}">${cloud}</i>`).join('')}<svg class="mmhill" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 130q200-90 430-30t420-20 350 10v170H0z" class="h1"/><path d="M0 180q260-80 560-20t640-20v120H0z" class="h2"/></svg></div>
 <div class="mmin"><h1><small>The</small> Fable <span>Project</span></h1><div class="mmyou"></div><button class="gold mmplay" data-mm="play">${INTRO.first?'Start your story':'Play'}</button><nav aria-label="Go to">${[['town','Walk around town'],['flip','Flip houses'],['life','My life'],['books','Book nook'],['hustle','Hustles'],['social','Friends'],['shop','Shop']].map(([k,n])=>`<button data-mm="${k}">${ic(k)}<span>${n}</span></button>`).join('')}</nav><button class="ghost mmset" data-mm="set">Settings</button></div></div><div class="mmfl" aria-hidden="true">${cloud+cloud+cloud+cloud}</div><button class="ghost inskip" data-mm="skip">Skip</button>`;
 document.body.append(el);document.body.classList.add('noscroll');for(const q of document.querySelectorAll('#hud,main,#tabs'))q.inert=true;mmFill();IM.load();
 el.addEventListener('click',e=>{const b=e.target.closest('[data-mm]'),k=b&&b.dataset.mm;if(!INTRO.menu){introMenu(true);return}if(!k||k==='skip')return;if(k==='set'){openSettings();return}sfx('click');if(k==='town'){introEnd();townOpen();return}introEnd(k==='play'?null:k)});
 INTRO.key=e=>{if(!INTRO.menu&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();introMenu(true)}};addEventListener('keydown',INTRO.key);
 if(!play||RM||!D3.want()||!window.Intro3D){introMenu(true);return}
 /* don't keep anyone waiting on a slow connection */const wait=setTimeout(()=>{INTRO.late=true;if(!INTRO.menu)introMenu()},4500);
 needThree(()=>{const go=()=>{clearTimeout(wait);clearTimeout(INTRO.mw);if(!INTRO.on||INTRO.menu||INTRO.late||INTRO.run)return;INTRO.run=true;introPlay()};if(Diner3D.lib.RIG.ready&&(meMi()==null||meReady())){go();return}
  /* the drawn you still wants a street full of people */if(meMi()==null){INTRO.mw=setTimeout(go,2600);Diner3D.loadModels(FABLE_MODELS.people,go);return}
  /* you picked a 3D character: give it a moment to load */INTRO.mw=setTimeout(go,3500);if(S.set.meC){mcLoad();const w=()=>{if(!INTRO.run&&INTRO.on)meReady()?go():setTimeout(w,80)};w()}else Diner3D.loadModels(FABLE_MODELS.people,go)})}
function introHouse(){const p=S.est.list.find(x=>x.id===S.est.live)||S.est.list[0],st=(p&&p.style)||{};return{wall:p&&PAINTS[p.paint]?PAINTS[p.paint][1]:'#ffcf8a',roof:['#a8485a','#5a5f8f','#8a5a3f','#4f7f78','#6b4a7d'][st.roof|0]||'#a8485a',door:['#2f9d94','#d9485f','#3f6fc0','#8a4f9d'][st.door|0]||'#2f9d94'}}
function introPlay(){const el=INTRO.el,td=timeOfDay();try{const m=meReady()?meMi():null;if(typeof m==='number'&&!CHP['b'+m])CHP['b'+m]=Diner3D.lib.portrait(m,S.look,D3PAL());mmFill();Intro3D.mount(el.querySelector('.inhost'),Object.assign(introHouse(),{night:td.night,dusk:td.dusk,look:S.look,pal:D3PAL(),mi:meReady()?meMi():null}))}catch(e){console.warn('opening scene off:',e);introMenu(true);return}
 IM.sync();el.classList.add('fly');const mm=el.querySelector('.mm'),fl=el.querySelector('.mmfl');let lt=performance.now(),cue=0,fr=0,sl=0;const Q=[[2.05,'open'],[3.5,'rollup'],[5.35,'honk'],[6.5,'swish'],[7.2,'carshut'],[8.4,'vroom'],[9.7,'whoosh']];
 const f=n=>{if(!INTRO.on||INTRO.menu||!Intro3D.S)return;let r;const dt=Math.min(.09,(n-lt)/1000);lt=n;/* with music on, its clock leads *//* a slow computer gets a softer picture instead of a choppy one */sl+=dt;if(++fr===20){if(sl/fr>.036&&Intro3D.S.R.getPixelRatio()>.8){Intro3D.S.R.setPixelRatio(sl/fr>.06?.7:1);Intro3D.S.w=0}fr=sl=0}const mp=IM.pos(),go=mp==null||mp<0?dt:Math.max(0,Math.min(.25,mp-Intro3D.S.t));try{r=Intro3D.step(go)}catch(e){console.warn('opening scene off:',e);introMenu(true);return}while(cue<Q.length&&r.t>=Q[cue][0])sfx(Q[cue++][1]);
  const tf=`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) scale(${r.s.toFixed(4)})`;mm.style.transform=fl.style.transform=tf;mm.style.opacity=fl.style.opacity=r.o;if(r.t>=Intro3D.END){introMenu();return}INTRO.raf=requestAnimationFrame(f)};INTRO.raf=requestAnimationFrame(f)}
/* the floating menu grows until it is the screen; then the 3D picture behind it can go */
function introMenu(now){if(!INTRO.on||INTRO.menu)return;INTRO.menu=true;if(IM.src&&(now||IM.pos()<SONG.intro-1))IM.play(SONG.intro,.25);else setTimeout(IM.sync,0);INTRO.hold=false;cancelAnimationFrame(INTRO.raf);const el=INTRO.el,mm=el.querySelector('.mm'),fl=el.querySelector('.mmfl');if(!INTRO.run)now=true;const seen=+mm.style.opacity>.5;el.classList.remove('fly');el.classList.add('menu');if(!now||seen&&!RM){sfx('whoosh');el.classList.add('grow')}mm.style.transform=mm.style.opacity='';fl.style.opacity='0';
 setTimeout(()=>{try{window.Intro3D&&Intro3D.dispose()}catch(e){}if(INTRO.on){el.classList.remove('grow');el.classList.add('full');const b=el.querySelector('.mmplay');b.focus({preventScroll:true});confettiQuiet()}},el.classList.contains('grow')?950:60)}
const confettiQuiet=()=>{if(INTRO.run&&!RM)confetti(36)};
function mmFill(){const y=INTRO.el&&INTRO.el.querySelector('.mmyou');if(!y)return;const m=meMi(),pic=typeof m==='number'?CHP['b'+m]:m&&CHP[S.set.meC];y.innerHTML=`<div class="mmpic">${pic?`<img alt="" src="${pic}">`:person(S.look,{pose:'wave'})}</div><div><b>${INTRO.first?'Welcome':'Welcome back'}, ${esc(S.name||'you')}</b><span>Level ${S.lv} · ${fmt(S.cash)}</span><span>${S.r.length} restaurant${S.r.length===1?'':'s'}${S.est.list.length?` · ${S.est.list.length} home${S.est.list.length===1?'':'s'}`:''}</span></div>`}
function introEnd(t){if(!INTRO.on)return;const el=INTRO.el;INTRO.on=false;IM.stop(1.4);removeEventListener('keydown',INTRO.key);document.body.classList.remove('noscroll');for(const q of document.querySelectorAll('#hud,main,#tabs'))q.inert=false;el.classList.add('out');setTimeout(()=>el.remove(),RM?0:450);INTRO.el=null;show(t||tab);const q=INTRO.q.splice(0);for(const m of q)modal(...m)}

/* ================= Town: walk around outside =================
   Town3D (home3d.js) knows where everything is; this part knows what it means: shops, people, errands, lost coins.
   Saved in S.town: er = errand in progress, n = errands done, day + fd = coins found today, met = people you know, bag = things you carry. */
const TW={el:null,raf:0,near:null,pan:null};
const TSH=['Fig & Honey Café','Page Turner Books','Groove Records','Bloom Room Flowers','Slice Society Pizza','Fresh Fades Barber','Suds & Bubbles','Second Spin Thrift','Bubble Tea Bay','Sunny Side Grocer','Lucky Cat Arcade'];
const TKEEP=[['Ari','Smells good in here, right? What can I get you?'],['Quinn','Take your time. The best ones hide on the bottom shelf.'],['Dez','New crates just came in. Go on, dig.'],['Wren','Everything opened up this morning. Look at that color!'],['Nico','Hot out of the oven. Careful, the cheese bites.'],['Drew','Chair’s open. What are we doing today?'],['Lou','Machine four hums a tune if you listen.'],['Juno','One person’s closet, another person’s treasure.'],['Bao','Extra pearls? I always say extra pearls.'],['Sal','Peaches are perfect today. Tomorrow, who knows.'],['Koa','The claw machine is feeling generous. Maybe.']];
/* id: name, what they're like (0 warm, 1 jokey, 2 flirty about style, 3 shy), lines */
const TPP={d0:['Kit',1,'This beat! My feet will not stop.','We dance here every day. Join in!'],d1:['Ash',1,'Watch this move. I call it the lawnmower.','I practiced this for a week.'],d2:['Remy',2,'I dress for the song, not the weather.','Good shoes are half the dance.'],d3:['Sage',3,'Oh, hi. I’m mostly here for the music.','I know every song this shop has ever played.'],c0:['Indy',0,'I come for the coffee and stay for the people.','Sit a while sometime. The street does the talking.'],c1:['Frankie',1,'I ordered one pastry. That was four pastries ago.','Don’t tell anyone, but the fig one is the best.'],nb:['Wynn',0,'These roses are older than this whole street.','Wave when you go by. It makes my day.'],w0:['Noa',0,'Just stretching my legs. Lovely out, isn’t it?','I walk this street twice a day.'],w1:['Rowan',3,'Oh! Hey. I was a million miles away.','I like it when the shop lights come on.'],w2:['Jules',2,'Love your look. Very you.','I’m on my way to Second Spin. Wish me luck.'],sk:['Jett',1,'Can’t stop, won’t stop. Okay, I stopped.','One day I’m doing the whole street on one push.'],jg:['Skye',0,'Two more laps! Then a pizza.','Running is easy. Starting is hard.'],fr:['Riley',1,'Hey, you! The car’s all yours to admire.','Say the word and we’ll go for a drive one of these days.']};
const TTALK=[['chat','Have a chat',[3,2,2,3]],['joke','Tell a joke',[2,4,2,1]],['nice','Say something nice',[3,2,4,2]],['ask','Ask about their day',[3,1,2,4]]];
const TRE=[['That made my day.','Ha! You get me.','See, this is why I like you.'],['Heh. Fair enough.','Sure, sure.','Nice talking to you.']];
const TITEM=['a fig tart','a wrapped novel','a rare record','a bunch of tulips','a hot pizza','a tin of hair wax','a bag of clean laundry','a vintage jacket','an iced tea','a bag of peaches','a prize plush'];
const tnm=id=>typeof id==='number'?TSH[id]:id==='home'?'your house':(TPP[id]||['a neighbor'])[0];
const tMet=id=>S.town.met[id]||(S.town.met[id]={p:0,d:'',n:0});
const tLv=p=>p<8?'New face':p<25?'Neighbor':p<60?'Friend':p<120?'Good friend':'Best friend';
const tDay=()=>{const t=S.town,d=today();if(t.day!==d){t.day=d;t.fd=[];t.once={}}return t};
const TSPOT=[[-14.5,12.4],[11,15.2],[-20.5,23.5],[2.5,24.9],[19,23.5],[29,24],[-30,15.2],[7.3,5.5],[-4.4,10.5],[35,23.6],[-36,23.6],[24,15.2],[-7.5,15.2],[14.5,23.4],[-26,24.6]];
function townSpots(){const t=tDay(),h=i=>hash(t.day+'c'+i);return TSPOT.map((p,i)=>[p[0],p[1],i,h(i)]).sort((a,b)=>a[3]-b[3]).slice(0,5).filter(p=>!t.fd.includes(p[2])).map(p=>p.slice(0,3))}
const tPay=k=>Math.max(5,Math.round(scale()*k));
function townErrand(){const t=S.town;if(t.er)return t.er;const a=ri(TSH.length),ppl=TW.el?Object.keys(TPP).filter(q=>Town3D.has(q)):[];let b;if(ppl.length&&Math.random()<.65)b=pick(ppl);else do b=ri(TSH.length);while(b===a);return t.er={a,b,got:0}}
const townGoal=()=>{const e=S.town.er;return e?(e.got?e.b:e.a):null};
function townOpen(){if(TW.el)return;if(!D3.want()){toast('Turn the 3D view on to walk around town.');return}arrStop();if(WK.on)wkStop(true);if(document.activeElement)document.activeElement.blur();
 const td=timeOfDay(),el=TW.el=document.createElement('div');el.id='town';el.className=td.night?'night':td.dusk?'dusk':'day';el.setAttribute('role','dialog');el.setAttribute('aria-label','Town');
 el.innerHTML=`<div class="twhost"></div><div class="twfade"></div><div class="twload"><b>Heading outside…</b><i></i></div><button class="ghost twx" data-tw="close">Go home</button><div class="twgoal"><span class="twar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l8 18-8-4.5L4 20z" fill="currentColor"/></svg></span><p role="status"></p><button class="ghost" data-tw="skip" aria-label="Get a different errand">Swap</button></div><div class="twcash"></div><button class="gold twact" data-tw="act" hidden></button><div class="wk-joy twjoy"><i></i></div><p class="twhelp">WASD or arrows to walk · Shift to run · drag to look · E to interact</p><section class="twpan" hidden></section>`;
 document.body.append(el);document.body.classList.add('noscroll');townKeys(el);let gone=false;const fail=m=>{if(gone||TW.el!==el)return;gone=true;townClose();toast(m)};TW.wait=setTimeout(()=>fail('3D could not load, so the town is closed for now.'),20000);
 needThree(()=>{if(TW.el!==el)return;let ran=false;const go=()=>{if(ran||gone||TW.el!==el)return;ran=true;clearTimeout(TW.wait);setTimeout(()=>{if(TW.el!==el)return;try{Town3D.mount(el.querySelector('.twhost'),Object.assign(introHouse(),{night:td.night,dusk:td.dusk,look:S.look,pal:D3PAL(),mi:meReady()?meMi():null,pet:h3State().pet,reduced:RM}),townEv)}catch(e){console.warn('Town off:',e);fail('3D is not available on this device, so the town is closed.');return}
   Town3D.glints(townSpots());townErrand();Town3D.goal(townGoal());townHud();el.classList.add('on');sfx('door');TW.lt=performance.now();TW.fr=TW.sl=0;TW.raf=requestAnimationFrame(townFrame)},60)};
  const peo=window.FABLE_MODELS&&FABLE_MODELS.people&&FABLE_MODELS.people.length;const me=()=>{if(!S.set.meC||!S.chars[S.set.meC]||meReady()){go();return}mcLoad();const t0=Date.now(),w=()=>{if(meReady()||Date.now()-t0>4000)go();else setTimeout(w,90)};w()};if(peo&&!Diner3D.lib.RIG.ready){Diner3D.loadModels(FABLE_MODELS.people,me);setTimeout(me,9000)}else me()})}
function townClose(t){const el=TW.el;if(!el)return;clearTimeout(TW.wait);cancelAnimationFrame(TW.raf);removeEventListener('keydown',TW.kd);removeEventListener('keyup',TW.ku);removeEventListener('blur',TW.bl);try{window.Town3D&&Town3D.dispose()}catch(e){}el.remove();TW.el=TW.pan=TW.near=null;document.body.classList.remove('noscroll');save();show(t||tab)}
function townEv(k,v){if(k==='door')sfx('door');else if(k==='honk')sfx('honk');else if(k==='in'){townHud()}else if(k==='out')townHud();
 else if(k==='found'){const t=tDay();if(t.fd.includes(v))return;t.fd.push(v);const m=tPay(3);earn(m);sfx('coin');if(t.fd.length>=5){addGems(2);confetti(30);toast(`<b>All 5 lucky coins found!</b> +${fmt(m)} and ${gem(2)}`)}else toast(`<b>Lucky coin!</b> +${fmt(m)} · ${5-t.fd.length} left today`);save();townHud()}}
function townFrame(n){if(!TW.el||!Town3D.S)return;TW.raf=requestAnimationFrame(townFrame);const raw=Math.max(0,(n-TW.lt)/1000),dt=Math.min(.05,raw);TW.lt=n;if(document.hidden)return;
 try{Town3D.frame(dt)}catch(e){console.warn('Town off:',e);townClose();toast('The town had a hiccup, so you’re back home. Nothing was lost.');return}
 /* slower computers get a softer picture instead of a choppy one */TW.sl+=Math.min(.2,raw);if(++TW.fr===40){const a=TW.sl/40,R=Town3D.S.R,pr=R.getPixelRatio();if(a>.034&&pr>.7){R.setPixelRatio(Math.max(.7,pr*.75));Town3D.S.w=0}TW.fr=TW.sl=0}
 const el=TW.el;el.querySelector('.twfade').style.opacity=Town3D.S.fade;const q=TW.pan?null:Town3D.near(),key=q?q.t+(q.i??q.id??''):'';if(key!==TW.nk){TW.nk=key;TW.near=q;const b=el.querySelector('.twact');b.hidden=!q;if(q)b.textContent=q.t==='shop'?'Go into '+TSH[q.i]:q.t==='exit'?'Back to the street':q.t==='home'?'Go inside':q.t==='till'?'Talk to '+TKEEP[q.i][0]:townGoal()===q.id&&S.town.er.got?'Hand it to '+tnm(q.id):'Talk to '+tnm(q.id)}
 const g=Town3D.toGoal(),ar=el.querySelector('.twar');ar.style.visibility=g?'':'hidden';if(g)ar.firstChild.style.transform=`rotate(${g.ang}rad)`}
document.addEventListener('click',e=>{if(e.target.closest('[data-town]'))townOpen()});
function townHud(){const el=TW.el;if(!el)return;const e=S.town.er;el.querySelector('.twgoal p').innerHTML=e?e.got?`Bring ${TITEM[e.a]} to <b>${esc(tnm(e.b))}</b>`:`Pick up ${TITEM[e.a]} at <b>${esc(TSH[e.a])}</b>`:'';el.querySelector('.twcash').innerHTML=`<b>${fmt(S.cash)}</b><span>${gem(S.gems)}</span>`;if(Town3D.S)Town3D.goal(townGoal());TW.nk=null}
function townDrop(){const t=S.town,e=t.er;if(!e)return;const m=tPay(14);earn(m);addXP(6);t.n++;let x='';if(t.n%5===0){addGems(2);x=` and ${gem(2)}`}if(typeof e.b==='string')tMet(e.b).p+=4;t.er=null;townErrand();sfx('win');if(!RM)coinsTo(innerWidth/2,innerHeight/2,8);toast(`<b>Delivered!</b> +${fmt(m)}${x}`);save();townHud()}
function townAct(){if(TW.pan||!Town3D.S)return;const q=Town3D.near();if(!q)return;if(q.t==='shop')Town3D.enter(q.i);else if(q.t==='exit')Town3D.leave();else if(q.t==='home')townClose('life');else if(q.t==='till')townTill(q.i);else townTalk(q.id)}
function townPanel(who,sub,line,btns){const el=TW.el,p=el.querySelector('.twpan');TW.pan=btns;p.hidden=false;p.innerHTML=`<header><b>${esc(who)}</b><span>${sub}</span></header><p>${line}</p><div class="twbs">${btns.map((b,i)=>`<button class="${b.c||'ghost'}" data-twb="${i}"${b.dis?' disabled':''}>${b.t}</button>`).join('')}</div>`;el.classList.add('talk');el.querySelector('.twact').hidden=true;const f=p.querySelector('button:not(:disabled)');if(f)f.focus({preventScroll:true})}
function townShut(){if(!TW.pan)return;TW.pan=null;const el=TW.el;el.querySelector('.twpan').hidden=true;el.classList.remove('talk');if(Town3D.S)Town3D.chat(null);TW.nk=null;townHud()}
const tBye={t:'Bye for now',fn:()=>townShut()};
/* people: every chat fills your social need; the right kind of talk for the person builds the friendship faster */
function townTalk(id,line){const p=TPP[id];if(!p)return;Town3D.chat(id);const e=S.town.er;if(!line&&e&&e.got&&e.b===id){townDrop();line='For me? You’re the best. Thank you!'}const m=tMet(id);if(!line){line=(m.n?pick(p.slice(2)):`Hi! I’m ${p[0]}. `+p[2]);sfx('pop');if(!RM)Town3D.act('cheer',.01)}
 const B=TTALK.map(([k,n,v])=>({t:n,fn:()=>{const w=v[p[1]],d=today();if(m.d!==d){m.d=d;m.c=0}m.n++;m.c=(m.c||0)+1;const g=m.c>4?0:w,was=tLv(m.p);m.p+=g;S.needs.social=Math.min(100,S.needs.social+6+w);S.needs.fun=Math.min(100,S.needs.fun+2);S.xp.charm+=.5;sfx(w>2?'coin':'click');if(tLv(m.p)!==was){confetti(20);toast(`<b>${esc(p[0])}</b> is now a ${tLv(m.p).toLowerCase()}!`);if(m.p>=25)addGems(1)}save();townTalk(id,k==='ask'?p[3]:m.c>5?'I should get going, but come find me tomorrow!':pick(TRE[w>2?0:1]))}}));
 if(S.town.bag.fl>0)B.push({t:`Give flowers (${S.town.bag.fl})`,c:'gold',fn:()=>{S.town.bag.fl--;m.p+=10;m.n++;S.needs.social=Math.min(100,S.needs.social+15);sfx('win');confetti(16);save();townTalk(id,'Flowers! For me? They’re beautiful.')}});B.push(tBye);
 townPanel(p[0],`${tLv(m.p)}<i class="twh"><i style="width:${Math.min(100,m.p/1.2)}%"></i></i>`,line,B)}
/* shops: everything here does something for you */
const tBuy=(t,k,eff,line,pose)=>({t:`${t} · ${fmt(tPay(k))}`,dis:S.cash<tPay(k),fn:i=>{const c=tPay(k);if(S.cash<c)return;S.cash-=c;for(const n in eff)S.needs[n]=Math.min(100,S.needs[n]+eff[n]);sfx('coin');save();townTill(i,line)}});
const tOnce=(id,t,f)=>({t:tDay().once[id]?t+' · back tomorrow':t,dis:!!tDay().once[id],fn:i=>{S.town.once[id]=1;f(i);save()}});
function townTill(i,line){const K=TKEEP[i];Town3D.chat('keep');const e=S.town.er;if(!line&&e){if(!e.got&&e.a===i){e.got=1;sfx('pop');line=`You’re here for ${TITEM[i]}? All packed. It goes to <b>${esc(tnm(e.b))}</b>.`;save()}else if(e.got&&e.b===i){townDrop();line='My delivery! Right on time. Thanks!'}}
 const go=(t,to,f)=>({t,c:'teal',fn:()=>{townClose(to);f&&f()}});
 const M=[()=>[tBuy('Coffee',.5,{energy:22},'Careful, it’s strong.'),tBuy('Fig tart',.8,{hunger:25,fun:5},'Flaky, isn’t it?')],
  ()=>[tOnce('read','Read in the corner',i=>{S.needs.fun=Math.min(100,S.needs.fun+20);addXP(3);townTill(i,'Good chapter? You were smiling.')}),go('Open my book nook','books')],
  ()=>[tOnce('rec','Try the listening booth',i=>{S.needs.fun=Math.min(100,S.needs.fun+25);sfx('win');townTill(i,'That one’s going to be stuck in your head.')}),tBuy('Buy a single',1,{fun:18,energy:6},'Great pick. Play it loud.')],
  ()=>[{t:`Bouquet to give · ${fmt(tPay(1.5))}`,dis:S.cash<tPay(1.5)||S.town.bag.fl>=9,fn:i=>{const c=tPay(1.5);if(S.cash<c)return;S.cash-=c;S.town.bag.fl++;sfx('coin');save();townTill(i,'Give it to someone on the street and watch their face.')}},tOnce('smell','Smell the roses',i=>{S.needs.fun=Math.min(100,S.needs.fun+12);S.needs.energy=Math.min(100,S.needs.energy+6);townTill(i,'Best part of the job.')})],
  ()=>[tBuy('A slice',.7,{hunger:30},'Fold it. Always fold it.'),tBuy('A whole pie',1.8,{hunger:80,fun:10},'All that for you? Respect.')],
  ()=>[tBuy('Fresh trim',1.2,{fun:12,social:14},'Sharp. Very sharp.'),go('Change my whole look','life',()=>{const c=$('#chcard');c&&c.scrollIntoView({block:'start'})})],
  ()=>[tBuy('Wash a load',.6,{fun:8,energy:12},'Warm towels fix most things.'),tOnce('sock','Check the lost and found',i=>{const m=tPay(2);earn(m);sfx('coin');townTill(i,`No sock, but there was ${fmt(m)} in a pocket nobody claimed. Yours.`)})],
  ()=>[tOnce('dig','Dig through the bargain bin',i=>{const m=tPay(2+ri(4));earn(m);sfx('coin');townTill(i,`${pick(['A brooch!','An old camera!','A signed postcard!'])} I’ll give you ${fmt(m)} for it.`)}),go('Try on outfits','life',()=>{const c=$('#chcard');c&&c.scrollIntoView({block:'start'})})],
  ()=>[tBuy('Peach tea with pearls',.6,{fun:16,hunger:8},'Shake it first!'),tBuy('Taro milk tea',.7,{energy:14,hunger:12},'My favorite too.')],
  ()=>[tBuy('Bag of fruit',.6,{hunger:26,energy:4},'Told you about those peaches.'),tBuy('Groceries for the week',2,{hunger:100},'Eat something green, okay?')],
  ()=>[{t:`Play Lucky Light · ${fmt(tPay(.6))}`,c:'gold',dis:S.cash<tPay(.6),fn:i=>{const c=tPay(.6);if(S.cash<c)return;S.cash-=c;townLight(i)}}]][i]();
 townPanel(K[0],esc(TSH[i]),line||K[1],M.concat([tBye]));townHud()}
/* arcade: stop the light on the star. Each round is faster; three hits win. */
function townLight(i){let r=0,x=0,d=1,lt=performance.now();const P=TW.el.querySelector('.twpan');const end=w=>{S.needs.fun=Math.min(100,S.needs.fun+8+w*6);const m=w?tPay([0,.6,1.4,3][w]):0;if(m)earn(m);if(w===3){const g=!tDay().once.arc;if(g){S.town.once.arc=1;addGems(1)}confetti(24);sfx('win')}save();townTill(i,w===3?`Three for three! That’s ${fmt(m)}.`:w?`${w} of 3. That still pays ${fmt(m)}.`:'So close. The light likes to tease.')};
 const stop=()=>{if(!TW.el||TW.pan!==PN)return;const ok=Math.abs(x-.5)<.1;sfx(ok?'coin':'nope');if(!ok){end(r);return}r++;if(r===3){end(3);return}P.querySelector('.twl b').textContent='Round '+(r+1)+' of 3';x=0;d=1},PN=[{t:'Stop!',c:'gold',fn:stop},{t:'Quit',fn:()=>end(r)}];townPanel('Lucky Light','Stop the light on the star','<span class="twl"><b>Round 1 of 3</b><span class="twt"><em>★</em><i></i></span></span>',PN);
 const f=n=>{if(!TW.el||TW.pan!==PN)return;const dt=Math.min(.05,(n-lt)/1000);lt=n;x+=d*dt*(RM?.4:.6+r*.22);if(x>1){x=1;d=-1}if(x<0){x=0;d=1}P.querySelector('.twt i').style.left=x*100+'%';requestAnimationFrame(f)};requestAnimationFrame(f)}
function townKeys(el){const I=(k,v)=>window.Town3D&&Town3D.input(k,v);
 TW.kd=e=>{if(!$('#modal').hidden)return;const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();if(TW.pan)townShut();else if(Town3D.S&&Town3D.S.room)Town3D.leave();else townClose();return}if(TW.pan)return;if(k==='e'||(k===' '||k==='enter')&&(e.target===document.body||!e.target.closest('button'))){e.preventDefault();if(!e.repeat)townAct();return}if(WKEY[k]){e.preventDefault();I(WKEY[k],true)}};
 TW.ku=e=>{const k=e.key.toLowerCase();if(WKEY[k])I(WKEY[k],false)};TW.bl=()=>{for(const v of Object.values(WKEY))I(v,false)};addEventListener('keydown',TW.kd);addEventListener('keyup',TW.ku);addEventListener('blur',TW.bl);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-twb]');if(b){const q=TW.pan&&TW.pan[+b.dataset.twb];if(q&&!q.dis)q.fn(Town3D.S&&Town3D.S.room?Town3D.S.room.i:null);return}const a=e.target.closest('[data-tw]');if(!a)return;const k=a.dataset.tw;if(k==='close'){sfx('click');townClose()}else if(k==='act')townAct();else if(k==='skip'){sfx('click');S.town.er=null;townErrand();save();townHud()}});
 const h=el.querySelector('.twhost');let dr=null;h.addEventListener('pointerdown',e=>{dr={id:e.pointerId,x:e.clientX,y:e.clientY};try{h.setPointerCapture(e.pointerId)}catch(x){}});h.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;Town3D.look(e.clientX-dr.x,e.clientY-dr.y);dr.x=e.clientX;dr.y=e.clientY});const up=()=>{dr=null};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);h.addEventListener('wheel',e=>{e.preventDefault();Town3D.zoom(e.deltaY*.004)},{passive:false});
 const j=el.querySelector('.twjoy'),k=j.firstChild;let jp=null;const jm=e=>{if(e.pointerId!==jp)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}k.style.transform=`translate(${x*30}px,${y*30}px)`;I('jx',x);I('jy',y);I('run',m>.92)},ju=()=>{jp=null;k.style.transform='';I('jx',null);I('jy',null);I('run',false)};j.addEventListener('pointerdown',e=>{jp=e.pointerId;j.setPointerCapture(jp);jm(e)});j.addEventListener('pointermove',jm);j.addEventListener('pointerup',ju);j.addEventListener('pointercancel',ju)}

/* ================= your character: built-in, made here, or brought along =================
   S.set.meC = id of an imported character in S.chars (card only: name, kind, size). The file itself stays in this
   browser's database 'fable-chars'; if it's missing on a device you simply appear as your drawn look. */
const chDb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('fable-chars',1);r.onupgradeneeded=()=>r.result.createObjectStore('c',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const chTx=async(mode,f)=>{const d=await chDb();try{return await new Promise((res,rej)=>{const t=d.transaction('c',mode),q=f(t.objectStore('c'));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})}finally{d.close()}};
const CHP={},CHB={busy:false,picsIn:false,load:{}};
const meMi=()=>{const c=S.set.meC;if(c&&S.chars[c])return'c:'+c;return(S.set.me3d??-1)>=0?S.set.me3d:null};
const meReady=()=>{const m=meMi();return m!=null&&!!window.Diner3D&&!!window.THREE&&Diner3D.lib.rigOK(m)};
async function mcMake(r){const L=Diner3D.lib;L.setT();const m=S.chars[r.id]||{},meta={scale:m.s||1};let M;if(r.kind==='skin')M=L.charBlock(await blobCanvas(r.file),meta);else M=await L.charGLTF(await r.file.arrayBuffer(),meta);L.RIG.custom['c:'+r.id]=M;return M}
/* bring the chosen character into the 3D scenes, once per visit */
function mcLoad(){const id=S.set.meC;if(!id||!S.chars[id]||!window.THREE||!window.Diner3D||Diner3D.lib.RIG.custom['c:'+id])return;if(CHB.load[id])return;CHB.load[id]=(async()=>{try{const r=await chTx('readonly',s=>s.get(id));if(!r)return;CHP[id]=r.pic;await mcMake(r);mcShow()}catch(e){console.warn('character:',e)}})()}
function mcShow(){if(D3.ok)try{Diner3D.rebuild();d3Sync()}catch(e){console.warn(e)}if(H3.ok)try{Home3D.rebuild();h3Sync()}catch(e){console.warn(e)}if(ED.p&&Estate3D.S)Estate3D.load(edState(ED.p),true);hud(1)}
const mcWhy={notskin:'is a picture, but not a block-game skin. Skins are 64 by 64 pixels (or a multiple) in the standard layout.',nobones:'has no body skeleton inside, so it can’t walk or sit. Run it through an auto-rigger first, then add the .glb.',packed:'uses a compressed format this game can’t open. Export it again without Draco or Meshopt compression.',broken:'could not be read.',sims:'is a Sims file. Sims hair and clothes are made to fit that game’s own body, which isn’t in the file, so they can’t be worn here. Sims furniture works: add it at Homebody under My mods.',type:'is not a character file. Add .vrm, .glb or a skin .png.',big:'is too large.',full:'didn’t fit in this browser’s storage.'};
function mcFiles(list){const files=[...list];if(!files.length||CHB.busy)return;if(!window.THREE){needThree(()=>mcFiles(files));return}CHB.busy=true;mcCard();(async()=>{const bad=[],add=[];for(const f of files){try{const n=f.name;if(/\.(package|sims3pack|sims2pack)$/i.test(n)){bad.push([n,'sims']);continue}const skin=/\.png$/i.test(n);if(!skin&&!/\.(vrm|glb)$/i.test(n)){bad.push([n,'type']);continue}if(f.size>2e8){bad.push([n,'big']);continue}
   const id=FurnGen.hash(n+f.size).toString(36)+(f.size%1296).toString(36),r={id,kind:skin?'skin':'rig',file:new Blob([await f.arrayBuffer()],{type:skin?'image/png':'model/gltf-binary'})};const M=await mcMake(r);r.pic=CHP[id]=Diner3D.lib.portrait('c:'+id,null,D3PAL());try{await chTx('readwrite',s=>s.put(r))}catch(e){e.why='full';delete Diner3D.lib.RIG.custom['c:'+id];throw e}
   S.chars[id]={n:(M.name||n.replace(/\.\w+$/,'').replace(/[_-]+/g,' ')).slice(0,28),k:r.kind,s:(S.chars[id]||{}).s||1};add.push(id)}catch(e){console.warn('character file',f.name,e);bad.push([f.name,e.why||'broken'])}}
  CHB.busy=false;if(add.length){S.set.meC=add[add.length-1];sfx('win');mcShow()}else sfx('nope');save();mcCard();
  if(bad.length)modal(`<h2>${add.length?`Added ${add.length}`:'Nothing added'}</h2><ul class="hbbad">${bad.slice(0,10).map(([f,w])=>`<li><b>${esc(f)}</b> ${mcWhy[w]||mcWhy.broken}</li>`).join('')}</ul>`,[{t:'OK'}]);else toast(`You are now <b>${esc(S.chars[S.set.meC].n)}</b>.`)})()}
const D3PAL=()=>({skin:SKIN,hair:HAIR,shirt:SHIRT,eyes:EYES});
/* pictures: imported ones come from storage, the rest are drawn a few at a time once the models are in */
async function mcPics(){if(!CHB.picsIn&&Object.keys(S.chars).length){CHB.picsIn=true;try{for(const id of Object.keys(S.chars))if(!CHP[id]){const r=await chTx('readonly',s=>s.get(id));if(r)CHP[id]=r.pic}}catch(e){}mcPut()}
 if(!window.THREE||!window.Diner3D)return;const L=Diner3D.lib,n=FABLE_MODELS.people.length,todo=[];const lk='me'+JSON.stringify(S.look);if(CHB.lk!==lk){CHB.lk=lk;delete CHP.me}if(!CHP.me)todo.push(['me',null]);if(Diner3D.modelsReady)for(let i=0;i<n;i++)if(!CHP['b'+i])todo.push(['b'+i,i]);if(!todo.length||CHB.run)return;CHB.run=true;
 const step=()=>{const t=todo.shift();if(!t||tab!=='life'){CHB.run=false;return}try{L.setT();CHP[t[0]]=L.portrait(t[1],S.look,D3PAL())}catch(e){console.warn(e);CHB.run=false;return}mcPut();setTimeout(step,30)};step()}
function mcPut(){document.querySelectorAll('#chcard [data-chp]').forEach(i=>{const u=CHP[i.dataset.chp];if(u&&i.getAttribute('src')!==u)i.src=u})}
function mcCard(){const c=document.getElementById('chcard');if(!c)return;const cur=meMi(),P=window.FABLE_MODELS?FABLE_MODELS.people:[],ids=Object.keys(S.chars),me=S.set.meC&&S.chars[S.set.meC];const tile=(k,on,at,n)=>`<button class="chl${on?' on':''}" ${at} aria-pressed="${!!on}"><img alt="" data-chp="${k}"${CHP[k]?` src="${CHP[k]}"`:''}><span>${esc(n)}</span></button>`;
 c.innerHTML=`<h2>Your character</h2><p class="mut" style="margin-top:-4px">This is you in the restaurants and at home. Design one below, pick a ready-made one, or bring your own.</p>
 <div class="chg"><label class="chl chadd dropz"><input id="chf" type="file" multiple hidden accept=".vrm,.glb,.png,.package">${hi('<path d="M16 6v20M6 16h20"/>')}<span>${CHB.busy?'Reading…':'Add yours'}</span></label>${tile('me',cur==null,'data-me3d="-1"','My design')}${ids.reverse().map(i=>tile(i,cur==='c:'+i,`data-mec="${i}"`,S.chars[i].n)).join('')}${P.map((m,i)=>tile('b'+i,cur===i,`data-me3d="${i}"`,m.name)).join('')}</div>
 ${me?`<div class="chopt"><label>Name <input id="chn" maxlength="28" value="${esc(me.n)}"></label><label>Height <input id="chs" type="range" min=".7" max="1.25" step=".05" value="${me.s||1}"></label><button class="ghost" data-chdel="${S.set.meC}">Remove</button></div>`:''}
 <details class="chhow"><summary>Which files work?</summary><ul><li><b>.vrm</b> avatars, such as the ones made in VRoid Studio</li><li><b>.glb</b> people with a skeleton, from tools like Mixamo or Meshy</li><li><b>.png</b> block-game skins, 64 by 64, wide or slim arms</li></ul><p>Drop files anywhere on this card. They stay on this device.</p></details>`;mcPut();mcPics()}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='chf'){mcFiles(t.files);t.value=''}else if(t.id==='chn'){const m=S.chars[S.set.meC];if(m&&t.value.trim()){m.n=t.value.trim().slice(0,28);save();mcCard()}}else if(t.id==='chs'){const m=S.chars[S.set.meC],M=Diner3D.lib.RIG.custom['c:'+S.set.meC];if(m){m.s=Math.min(1.25,Math.max(.7,+t.value||1));if(M){M.meta.scale=m.s;mcShow()}save()}}else if(t.dataset&&t.dataset.lookc&&/^#[0-9a-f]{6}$/i.test(t.value)){S.look[t.dataset.lookc]=t.value;save();renderLife();hud(1)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mec],[data-chdel]');if(!b)return;if(b.dataset.mec){S.set.meC=b.dataset.mec;save();mcLoad();mcShow();mcCard();toast(`You are now <b>${esc(S.chars[S.set.meC].n)}</b>.`)}else{const id=b.dataset.chdel,m=S.chars[id];if(m)modal(`<h2>Remove ${esc(m.n)}?</h2><p>You go back to your own design. Your original file is not touched.</p>`,[{t:'Remove',fn:()=>{delete S.chars[id];delete CHP[id];delete CHB.load[id];S.set.meC='';delete Diner3D.lib.RIG.custom['c:'+id];chTx('readwrite',s=>s.delete(id)).catch(()=>{});save();mcShow();mcCard()}},{t:'Keep',c:'ghost'}])}});
for(const t of['dragover','dragleave','drop'])document.addEventListener(t,e=>{const c=e.target.closest&&e.target.closest('#chcard');if(!c||![...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files'))return;e.preventDefault();c.classList.toggle('over',t==='dragover');if(t==='drop')mcFiles(e.dataTransfer.files)});

/* ================= home 3D view ================= */
/* The Life room drawn in 3D (web/home3d.js): you, your partner, your kids and your pet move
   around your home and act out what you're doing. The 2D room stays as the fallback. */
const H3={ok:false,fail:false,raf:0,lt:0,want:()=>S.set.d3!==0&&!H3.fail&&!!window.WebGLRenderingContext&&!!window.Home3D&&!!window.Diner3D};
function roomPaint(){const r=$('#room');if(!r)return;if(H3.ok){h3Sync();return}r.innerHTML=roomSVG()}
function h3Tog(){const r=$('#room');if(!r)return;snapBtn(r,'home');if(!window.Home3D)return;let b=r.querySelector('#h3tog');if(!b){b=document.createElement('button');b.id='h3tog';b.className='d3tog';b.onclick=()=>{S.set.d3=S.set.d3===0?1:0;H3.fail=false;D3.fail=false;save();if(S.set.d3)h3Mount();else h3Stop();if(tab==='diner')renderDiner()};r.append(b)}b.textContent=H3.ok?'2D view':'3D view'}
function h3State(){const l=LF(),V=vibe(),N=window.FABLE_MODELS&&FABLE_MODELS.people?FABLE_MODELS.people.length:0,ready=window.Diner3D&&Diner3D.modelsReady;const mi=n=>ready&&N?Math.floor(hash(String(n))*N)%N:null;
 const kids=l.kids.filter(k=>kidStage(k)<4).slice(0,3).map(k=>({stage:kidStage(k),look:k.l,mi:mi('kid'+k.n)}));
 const pet=S.pet?(()=>{const sp=SPECIES[S.pet.sp]||SPECIES.cat,b=sp.breeds[S.pet.br%sp.breeds.length];return{sp:S.pet.sp,c1:b[1],c2:b[2],acc:S.pet.acc|0}})():null;
 const tod=timeOfDay();const st={vibe:V,wallURL:wallURL(V),home:S.home|0,shirt:SHIRT[S.look.shirt]||S.look.shirt||'#3d7bd9',sofa:V.rug?V.rug[0]:'#c2456a',night:tod.night,dusk:tod.dusk,
  books:S.books.slice(-40).map(b=>GENRES[b.g]?GENRES[b.g][1]:'#888'),petFurn:{bed:!!S.own.pf_bed,bowl:!!S.own.pf_bowl,toy:!!S.own.pf_toy,tower:!!S.own.pf_tower,house:!!S.own.pf_house},
  me:{mi:meReady()?meMi():null,look:S.look,s:meReady()&&S.set.meC?(S.chars[S.set.meC]||{}).s:1},partner:l.p&&l.p.stage>=1?{mi:mi('p'+l.p.n),look:l.p.l}:null,kids,pet};
 st.key=JSON.stringify([V.k,V.cur,V.rug,st.home,st.shirt,st.night,st.dusk,st.books.length,st.petFurn,st.me,st.partner&&[st.partner.mi,st.partner.look],kids,pet,ready]);st.act=S.act?S.act.k:null;return st}
function h3Mount(){const r=$('#room');if(!r)return;h3Tog();if(!H3.want())return;if(!window.THREE){needThree(h3Mount);return}
 try{Home3D.mount(r,{pal:()=>({skin:SKIN,hair:HAIR,shirt:SHIRT,eyes:EYES}),reduced:()=>RM})}catch(e){console.warn('3D home off:',e);H3.fail=true;r.innerHTML=roomSVG();h3Tog();return}
 if(!H3.ok){H3.ok=true;mcLoad();r.querySelectorAll('svg').forEach(x=>x.remove())}r.classList.add('h3on');let bub=r.querySelector('.h3bub');if(!bub){bub=document.createElement('div');bub.className='h3bub';r.append(bub)}h3Tog();h3Sync();
 if(window.FABLE_MODELS&&FABLE_MODELS.people&&FABLE_MODELS.people.length&&!Diner3D.modelsReady)Diner3D.loadModels(FABLE_MODELS.people,ok=>{if(ok&&H3.ok){Home3D.rebuild();h3Sync()}mcPics()});
 cancelAnimationFrame(H3.raf);H3.lt=performance.now();H3.raf=requestAnimationFrame(h3Frame)}
function h3Stop(){if(!H3.ok)return;H3.ok=false;cancelAnimationFrame(H3.raf);Home3D.dispose();const r=$('#room');if(r){r.classList.remove('h3on');r.innerHTML=roomSVG();h3Tog()}}
function h3Sync(){if(!H3.ok||!Home3D.S)return;try{Home3D.sync(h3State())}catch(e){console.warn('3D home off:',e);H3.fail=true;h3Stop()}}
function h3Frame(now){H3.raf=requestAnimationFrame(h3Frame);const dt=Math.min(.05,(now-H3.lt)/1000);H3.lt=now;if(!H3.ok||tab!=='life'||document.hidden||TW.el)return;
 const r=$('#room');if(!r||!Home3D.S)return;if(Home3D.S.host!==r)h3Mount();const w=r.clientWidth;if(w!==H3.w){H3.w=w;Home3D.S.resize()}Home3D.frame(dt);
 const b=r.querySelector('.h3bub');if(b){const a=S.act?ACTS.find(x=>x.k===S.act.k):null;const txt=a?(a.k==='sleep'?'Zzz…':a.n+'…'):'';if(b._t!==txt){b._t=txt;b.textContent=txt;b.style.display=txt?'block':'none'}if(txt){const p=Home3D.anchor('me');if(p){b.style.left=Math.round(p[0])+'px';b.style.top=Math.round(p[1])+'px'}}}}
addEventListener('resize',()=>{if(H3.ok&&Home3D.S)Home3D.S.resize()});

/* ================= Snaps: photo mode and photo sharing ================= */
/* Take a photo of your 3D home, restaurant, flip house, yourself or your pet, frame it, add a
   filter, stickers and a caption, then post it for friends or save it. Photos are game scenes only. */
const SNAP_SCENES=[['home','My home'],['diner','My restaurant'],['house','The house'],['me','Selfie'],['pet','My pet']];
const SNAP_FILTERS=[['none','Original',''],['gold','Golden','sepia(.22) saturate(1.35) brightness(1.06)'],['cool','Cool','saturate(1.1) brightness(1.04) hue-rotate(-10deg)'],['retro','Retro','sepia(.45) contrast(1.08) saturate(.85)'],['noir','Noir','grayscale(1) contrast(1.25)'],['dream','Dreamy','brightness(1.1) saturate(1.25)'],['pop','Pop','saturate(1.75) contrast(1.12)']];
const SNAP_FRAMES=[['none','None'],['polaroid','Instant'],['film','Film'],['postcard','Postcard']];
const SNAP_STICKERS=['✨','💖','⭐','🌸','😎','🔥','🏠','🍔','📚','🐾','🎉','☕'];
let SC=null;
function snapPlace(k){const r=R&&S.r[S.ri]?theme(S.ri).n:'';return k==='home'?`${S.name}'s home`:k==='diner'?`${S.name}'s ${theme(S.ri).n}`:k==='house'?(S.f.cur?S.f.cur.addr:'A cozy street'):k==='pet'?(S.pet?S.pet.name+"'s spot":'Home'):S.name}
function svgToImg(svg,w,h){return new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);const x=svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x)})}
function urlToImg(u){return new Promise(res=>{if(!u)return res(null);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=u})}
async function snapSource(k){
 if(k==='diner'){if(D3.ok&&window.Diner3D&&Diner3D.S){const u=Diner3D.snap();if(u)return urlToImg(u)}const th=theme(S.ri);return svgToImg(`<svg viewBox="0 0 320 240"><rect width="320" height="240" fill="${th.w}"/><text x="160" y="130" text-anchor="middle" font-size="28" fill="#fff" font-family="sans-serif">${esc(th.n)}</text></svg>`,640,480)}
 if(k==='home'){if(H3.ok&&window.Home3D&&Home3D.S&&Home3D.S.st){const u=Home3D.snap();if(u)return urlToImg(u)}return svgToImg(roomSVG(),640,440)}
 if(k==='house'){const h=S.f.cur||S.soc.homeH||(S.soc.flips||[])[0];if(!h)return svgToImg(`<svg viewBox="0 0 320 228"><rect width="320" height="228" fill="#bfe9f5"/><text x="160" y="120" text-anchor="middle" font-size="18" fill="#2b1630" font-family="sans-serif">Buy a house to snap it</text></svg>`,640,456);const sk=lotSky();return svgToImg(`<svg viewBox="0 0 320 228"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk.night?'#1a1f4a':'#8fd3f4'}"/><stop offset="1" stop-color="${sk.night?'#3a2f6a':'#e6f6fb'}"/></linearGradient></defs><rect width="320" height="228" fill="url(#sg)"/>${houseSVG(h,{night:sk.night}).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</svg>`,640,456)}
 if(k==='pet'){if(!S.pet)return svgToImg(`<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#ffe3ec"/><text x="100" y="105" text-anchor="middle" font-size="14" fill="#2b1630" font-family="sans-serif">Adopt a pet to snap them</text></svg>`,600,600);return svgToImg(`<svg viewBox="-50 -46 100 100"><defs><radialGradient id="pg"><stop offset="0" stop-color="#fff6e0"/><stop offset="1" stop-color="#ffc6da"/></radialGradient></defs><rect x="-50" y="-46" width="100" height="100" fill="url(#pg)"/>${petSVG(S.pet,{mood:true})}</svg>`,600,600)}
 return svgToImg(`<svg viewBox="0 0 120 150"><defs><radialGradient id="mg2" cx=".5" cy=".4"><stop offset="0" stop-color="#ffe9f2"/><stop offset="1" stop-color="#b8a4f0"/></radialGradient></defs><rect width="120" height="150" fill="url(#mg2)"/><g transform="translate(20 22)">${person(S.look,{pose:'wave',mood:'h'}).replace(/^<svg[^>]*>/,'<svg viewBox="0 0 80 120" width="80" height="120">')}</g></svg>`,480,600)}
function snapCam(k){if(SC)return;k=k||(tab==='life'?'home':tab==='diner'?'diner':tab==='flip'?'house':'home');
 const el=document.createElement('div');el.id='snapcam';el.innerHTML=`<div class="sc-box"><div class="sc-top"><b>📸 Snap</b><button class="ghost" data-sc="x" aria-label="Close">Close</button></div>
  <div class="chips sc-scenes">${SNAP_SCENES.map(([v,n])=>`<button class="ghost" data-scs="${v}">${n}</button>`).join('')}</div>
  <div class="sc-stage"><canvas id="sc-c" width="640" height="640"></canvas><div class="sc-hint">Drag to frame · pinch or use the slider to zoom · tap a sticker, then tap the photo</div></div>
  <label class="sc-zoom">Zoom <input type="range" id="sc-z" min="1" max="3" step=".02" value="1.2"></label>
  <div class="sc-row"><span>Filter</span><div class="chips">${SNAP_FILTERS.map(([v,n])=>`<button class="ghost" data-scf="${v}">${n}</button>`).join('')}</div></div>
  <div class="sc-row"><span>Frame</span><div class="chips">${SNAP_FRAMES.map(([v,n])=>`<button class="ghost" data-scr="${v}">${n}</button>`).join('')}</div></div>
  <div class="sc-row"><span>Stickers</span><div class="chips">${SNAP_STICKERS.map(e=>`<button class="ghost stk" data-sct="${e}">${e}</button>`).join('')}<button class="ghost" data-sc="clr">Clear</button></div></div>
  <input id="sc-cap" maxlength="120" placeholder="Write a caption…" autocomplete="off">
  <div class="sc-act"><button class="ghost" data-sc="save">Save to device</button><button class="gold" data-sc="post">${socOn()&&S.soc.uid?'Post to Snaps':'Go online to post'}</button></div></div>`;
 document.body.append(el);const cv=$('#sc-c');SC={k:'',img:null,z:1.2,px:0,py:0,f:'none',fr:'polaroid',st:[],pick:null,cv,ctx:cv.getContext('2d'),busy:false};
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};let drag=null;const pts=new Map();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);pts.set(e.pointerId,p);if(SC.pick){SC.st.push([SC.pick,p[0],p[1],.9+Math.random()*.4,(Math.random()-.5)*.5]);SC.pick=null;el.querySelectorAll('[data-sct]').forEach(b=>b.classList.remove('on'));sfx('pop');snapDraw();return}drag={x:p[0],y:p[1],px:SC.px,py:SC.py,d:0}};
 cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);if(pts.size===2){const[a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag&&drag.d){SC.z=Math.max(1,Math.min(3,SC.z*d/drag.d));$('#sc-z').value=SC.z}if(drag)drag.d=d;snapDraw();return}if(!drag)return;SC.px=drag.px+(p[0]-drag.x);SC.py=drag.py+(p[1]-drag.y);snapDraw()};
 cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(!pts.size)drag=null};
 $('#sc-z').oninput=e=>{SC.z=+e.target.value;snapDraw()};
 el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.scs){snapScene(d.scs);return}if(d.scf){SC.f=d.scf;snapUI();snapDraw();return}if(d.scr){SC.fr=d.scr;snapUI();snapDraw();return}
  if(d.sct){SC.pick=SC.pick===d.sct?null:d.sct;el.querySelectorAll('[data-sct]').forEach(x=>x.classList.toggle('on',x.dataset.sct===SC.pick));return}
  if(d.sc==='clr'){SC.st=[];snapDraw();return}if(d.sc==='x'){snapClose();return}
  if(d.sc==='save'){snapSave();return}if(d.sc==='post'){snapPost();return}});
 $('#sc-cap').oninput=()=>snapDraw();snapScene(k);sfx('open')}
function snapClose(){$('#snapcam')?.remove();SC=null}
function snapUI(){const el=$('#snapcam');if(!el)return;el.querySelectorAll('[data-scs]').forEach(b=>b.classList.toggle('on',b.dataset.scs===SC.k));el.querySelectorAll('[data-scf]').forEach(b=>b.classList.toggle('on',b.dataset.scf===SC.f));el.querySelectorAll('[data-scr]').forEach(b=>b.classList.toggle('on',b.dataset.scr===SC.fr))}
async function snapScene(k){if(!SC)return;SC.k=k;SC.px=0;SC.py=0;SC.z=k==='me'||k==='pet'?1:1.25;$('#sc-z').value=SC.z;snapUI();const im=await snapSource(k);if(!SC||SC.k!==k)return;SC.img=im;snapDraw()}
function snapRender(c,W){const g=c.getContext('2d'),fr=SC.fr,cap=($('#sc-cap')?.value||'').trim();
 const pad=fr==='polaroid'?W*.05:fr==='film'?W*.08:fr==='postcard'?W*.045:0,bot=fr==='polaroid'?W*.17:pad;const ph=W-pad*2,pv=W-pad-bot;
 g.fillStyle=fr==='film'?'#141016':fr==='postcard'?'#fbf3e4':'#ffffff';g.fillRect(0,0,W,W);
 g.save();g.beginPath();g.rect(pad,pad,ph,pv);g.clip();g.fillStyle='#2b1630';g.fillRect(pad,pad,ph,pv);
 const im=SC.img;if(im){const sc=Math.max(ph/im.width,pv/im.height)*SC.z;const iw=im.width*sc,ih=im.height*sc;const k=W/640;const mx=Math.max(0,(iw-ph)/2),my=Math.max(0,(ih-pv)/2);SC.px=Math.max(-mx/k,Math.min(mx/k,SC.px));SC.py=Math.max(-my/k,Math.min(my/k,SC.py));
  const F=SNAP_FILTERS.find(f=>f[0]===SC.f);g.filter=F&&F[2]?F[2]:'none';g.drawImage(im,pad+(ph-iw)/2+SC.px*k,pad+(pv-ih)/2+SC.py*k,iw,ih);g.filter='none';
  const tint={gold:'rgba(255,190,90,.14)',cool:'rgba(90,160,255,.12)',retro:'rgba(255,170,120,.12)',dream:'rgba(255,150,210,.16)'}[SC.f];if(tint){g.fillStyle=tint;g.fillRect(pad,pad,ph,pv)}
  if(SC.f==='retro'||SC.f==='noir'||SC.f==='dream'){const v=g.createRadialGradient(W/2,pad+pv/2,ph*.3,W/2,pad+pv/2,ph*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,SC.f==='dream'?'rgba(255,255,255,.35)':'rgba(20,10,20,.45)');g.fillStyle=v;g.fillRect(pad,pad,ph,pv)}
  if(SC.f==='retro')for(let i=0;i<900;i++){g.fillStyle=`rgba(${i%2?255:0},${i%2?240:0},${i%2?220:0},.06)`;g.fillRect((i*733)%W,(i*397)%W,2,2)}}
 for(const[e,x,y,s2,r]of SC.st){g.save();g.translate(x*W/640,y*W/640);g.rotate(r);g.font=`${Math.round(64*s2*W/640)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(43,22,48,.45)';g.shadowBlur=8*W/640;g.shadowOffsetY=3*W/640;g.fillText(e,0,0);g.restore()}
 g.restore();
 const k=W/640;if(fr==='polaroid'){g.fillStyle='#2b1630';g.font=`${Math.round(30*k)}px "Lilita One",sans-serif`;g.textAlign='left';g.fillText((cap||snapPlace(SC.k)).slice(0,40),pad+6*k,W-bot/2+4*k);g.fillStyle='#8a7a8a';g.font=`${Math.round(18*k)}px Nunito,sans-serif`;g.textAlign='right';g.fillText(new Date().toLocaleDateString(),W-pad-4*k,W-bot/2+4*k)}
 if(fr==='film'){g.fillStyle='#f6efe2';for(let x=pad*.6;x<W;x+=W/12){g.fillRect(x,pad*.3,W/30,pad*.4);g.fillRect(x,W-pad*.7,W/30,pad*.4)}g.fillStyle='#ffb14a';g.font=`${Math.round(16*k)}px monospace`;g.textAlign='right';g.fillText('FABLE 400  '+new Date().toLocaleDateString(),W-pad,W-pad-8*k)}
 if(fr==='postcard'){g.strokeStyle='#c2456a';g.lineWidth=6*k;g.setLineDash([14*k,10*k]);g.strokeRect(pad/2,pad/2,W-pad,W-pad);g.setLineDash([]);g.save();g.translate(W-pad-70*k,pad+16*k);g.rotate(.08);g.fillStyle='#fff';g.fillRect(0,0,64*k,76*k);g.strokeStyle='#2b1630';g.lineWidth=3*k;g.strokeRect(0,0,64*k,76*k);g.fillStyle='#ff7fae';g.beginPath();g.arc(32*k,34*k,16*k,0,7);g.fill();g.restore();
  g.fillStyle='#fff';g.strokeStyle='#2b1630';g.lineWidth=7*k;g.font=`${Math.round(40*k)}px "Lilita One",sans-serif`;g.textAlign='left';const t='Greetings from '+snapPlace(SC.k);g.strokeText(t.slice(0,32),pad+12*k,W-pad-20*k);g.fillText(t.slice(0,32),pad+12*k,W-pad-20*k)}
 if(fr!=='polaroid'&&cap){g.font=`${Math.round(26*k)}px Nunito,sans-serif`;g.textAlign='left';g.lineWidth=6*k;g.strokeStyle='rgba(43,22,48,.85)';g.fillStyle='#fff';const y=fr==='postcard'?pad+40*k:W-pad-(fr==='film'?40:18)*k;g.strokeText(cap.slice(0,44),pad+14*k,y);g.fillText(cap.slice(0,44),pad+14*k,y)}}
function snapDraw(){if(!SC)return;snapRender(SC.cv,640)}
function snapOut(){const c=document.createElement('canvas');c.width=c.height=640;snapRender(c,640);let q=.8,u=c.toDataURL('image/jpeg',q);while(u.length>420000&&q>.4){q-=.1;u=c.toDataURL('image/jpeg',q)}return u}
function snapDownload(u,name){const a=document.createElement('a');a.href=u;a.download=name||'fable-snap.jpg';document.body.append(a);a.click();a.remove()}
function snapSave(id){if(id){const p=(SV.snaps||[]).concat(SV.feed||[],SV.visit&&SV.visit.snaps||[]).find(x=>x._id===id);if(p)snapDownload(p.data.img,'fable-snap.jpg');return}if(!SC||!SC.img)return;snapDownload(snapOut(),`fable-${SC.k}-${Date.now()}.jpg`);toast('Saved your snap.')}
async function snapPost(){if(!SC||!SC.img||SC.busy)return;if(!socOn()||!S.soc.uid){toast('Go online in the Friends tab first, then post your snaps.');return}
 SC.busy=true;const b=$('#snapcam [data-sc="post"]');if(b){b.disabled=true;b.textContent='Posting…'}const cap=($('#sc-cap').value||'').trim().slice(0,120);
 try{const img=snapOut();await SO.post('snap',cap||'📸 '+snapPlace(SC.k),{img,loc:snapPlace(SC.k),scene:SC.k});inc&&inc('snaps');snapClose();toast('<b>Posted!</b> Your friends can see it in Snaps.');sfx('level');confetti(30);SV.snaps=null;SV.feed=null;if(tab==='social'){SV.view='snaps';renderSocial();snapsLoad()}}
 catch(e){SC.busy=false;if(b){b.disabled=false;b.textContent='Post to Snaps'}toast(esc(socErr(e)))}}
async function snapsLoad(){if(!socOn()||!S.soc.uid)return;const who=[{uid:S.soc.uid,name:S.name}].concat(S.soc.friends.slice(0,30));const all=[];
 await Promise.all(who.map(async f=>{try{(await SO.posts(f.uid,10)).forEach(p=>{if(p.kind==='snap'&&p.data.img){p.name=f.name;p.look=f.uid===S.soc.uid?S.look:f.look;all.push(p)}})}catch(e){}}));
 all.sort((a,b)=>b.t-a.t);SV.snaps=all.slice(0,40);await Promise.all(SV.snaps.map(async p=>{try{p.re=await SO.reacts(p.uid,p._id)}catch(e){p.re=[]}}));if(tab==='social'&&SV.view==='snaps')renderSocial()}
function snapCard(p){const my=(p.re||[]).find(r=>r._id===S.soc.uid);const counts={};(p.re||[]).forEach(r=>counts[r.e]=(counts[r.e]||0)+1);const tot=(p.re||[]).length;
 return `<article class="snapcard"><header><span class="sfa sm">${p.look?person(p.look):''}</span><div><b>${esc(p.name||'')}</b><small>📍 ${esc(p.data.loc||'')}</small></div><small class="mut">${socTime(p.t)}</small></header>
  <button class="snapimg" data-snapopen="${p._id}" aria-label="Open snap"><img src="${esc(p.data.img)}" alt="${esc(p.text||'A snap')}" loading="lazy"></button>
  <div class="sp-re">${REACTS.map(e=>`<button class="ghost${my&&my.e===e?' on':''}" data-sreact="${e}" data-suid="${p.uid}" data-spid="${p._id}" aria-label="React ${e}">${e}${counts[e]?' '+counts[e]:''}</button>`).join('')}</div>
  ${tot?`<small class="mut">${tot} reaction${tot>1?'s':''}</small>`:''}<p><b>${esc(p.name||'')}</b> ${esc(p.text||'')}</p>
  <div class="snapbtns"><button class="ghost" data-snapdl="${p._id}">Save</button>${p.uid===S.soc.uid?`<button class="ghost" data-snapdel="${p._id}">Delete</button>`:''}</div></article>`}
function snapsHTML(){const mine=(SV.snaps||[]).filter(p=>p.uid===S.soc.uid);
 return `<div class="card snaphero"><div><h3>📸 Snaps</h3><p class="mut" style="margin:0">Photograph your home, restaurant, house, pet or yourself, add a filter and stickers, and share it with friends.</p></div><button class="gold" data-snapcam="">Take a snap</button></div>
 ${SV.snaps==null?'<div class="card"><p class="mut">Loading snaps…</p></div>':SV.snaps.length?SV.snaps.map(snapCard).join(''):'<div class="card"><p class="mut">No snaps yet. Be the first to post one!</p></div>'}
 ${mine.length?`<div class="card"><h3>My snaps · ${mine.length}</h3><div class="snapgrid">${mine.map(x=>`<button class="snapth" data-snapopen="${x._id}" aria-label="Open snap"><img src="${esc(x.data.img)}" alt=""></button>`).join('')}</div></div>`:''}`}
function snapView(id){const p=(SV.snaps||[]).concat(SV.feed||[],SV.visit&&SV.visit.snaps||[]).find(x=>x._id===id);if(!p)return;modal(`<div class="snapview"><img src="${esc(p.data.img)}" alt="${esc(p.text||'A snap')}"><p><b>${esc(p.name||'')}</b> ${esc(p.text||'')}</p><small class="mut">📍 ${esc(p.data.loc||'')} · ${socTime(p.t)}</small></div>`,[{t:'Save',c:'ghost',fn:()=>snapDownload(p.data.img,'fable-snap.jpg')},{t:'Close'}])}
// camera buttons on the restaurant and the home
function snapBtn(host,k){if(!host||host.querySelector('.snapbtn'))return;const b=document.createElement('button');b.className='snapbtn';b.setAttribute('aria-label','Take a snap');b.title='Take a snap';b.textContent='📷';b.onclick=e=>{e.stopPropagation();snapCam(k)};host.append(b)}

/* ================= social ================= */
/* Friends: codes, visits, gifts, notes, likes, a feed of shared moments and friend leaderboards.
   Backend is web/social.js (Firebase). Your profile snapshot is what friends see when they visit. */
const SO=window.FableSocial;const socErr=e=>/fetch|network|load failed/i.test(e&&e.message||'')?(location.protocol==='file:'?'Can\'t reach the internet right now. Check your connection and try again.':'Friends only works in the PC app (and when this page is opened outside Claude). This web version inside Claude isn\'t allowed to connect to other servers.'):(e&&e.message||'Something went wrong');let SV={view:'home',busy:false,msg:'',feed:null,inbox:null,visit:null,board:'lv',pubT:0,pulled:0};
const socOn=()=>!!(SO&&SO.configured()&&S.soc.uid);
const socHouse=h=>{const c=JSON.parse(JSON.stringify(h));delete c.list;return c};
function socMoment(kind,text,data){S.soc.moments.unshift({kind,text,data:data||{},t:Date.now()});if(S.soc.moments.length>12)S.soc.moments.pop()}
function socSnap(){const L=S.life||{};return{v:1,name:S.name,look:S.look,me3d:S.set.me3d??-1,lv:S.lv,home:S.home,homeName:HOMES[Math.min(S.home,HOMES.length-1)],homeH:S.soc.homeH,
 pet:S.pet?{sp:S.pet.sp,br:S.pet.br,name:S.pet.name,acc:S.pet.acc,bond:Math.round(S.pet.bond),tricks:S.pet.tricks|0,pers:S.pet.pers}:null,
 fam:{p:L.p?{n:L.p.n,st:L.p.st,k:L.p.k}:null,kids:(L.kids||[]).map(k=>({n:k.n,b:k.b})),edu:L.edu&&L.edu.lv,job:L.job&&L.job.k>=0?{k:L.job.k,lv:L.job.lv}:null,ms:(L.ms||[]).slice(-8)},
 rest:S.r.map((r,i)=>({n:rName(i),t:r.tables,w:r.waiters})),flips:S.soc.flips.slice(0,6),sold:S.f.sold,
 books:S.books.slice(-40).map(b=>({t:b.t,a:b.a,g:b.g,r:b.r})),lives:(S.lsim.past||[]).slice(-6),
 st:{served:S.cnt.served|0,flipped:S.f.sold|0,books:S.books.length,lives:S.cnt.lives|0,gaunt:S.gx.best|0,pets:S.pet?Math.round(S.pet.bond):0},deco:{table:S.deco.table,floor:S.deco.floor,wall:S.deco.wall}}}
async function socPublish(force){if(!socOn()||SV.pubBusy)return;if(!force&&Date.now()-SV.pubT<5*60000)return;SV.pubBusy=true;try{await SO.publish(S.name,S.soc.code,S.lv,socSnap());SV.pubT=Date.now()}catch(e){SV.msg=socErr(e)}SV.pubBusy=false}
async function socGo(){if(SV.busy)return;SV.busy=true;SV.msg='';renderSocial();try{const r=await SO.hello(S.name);S.soc.uid=r.uid;S.soc.code=r.code;save();await socPublish(true);await socPull(true);toast('<b>You\'re online!</b> Share your friend code.')}catch(e){SV.msg=socErr(e)}SV.busy=false;renderSocial()}
/* inbox: friend requests add both ways; gifts wait for a tap */
async function socPull(force){if(!socOn())return;if(!force&&Date.now()-SV.pulled<60000)return;SV.pulled=Date.now();try{const ib=await SO.inbox();
 for(const m of ib){if(m.kind==='idea'){if(!Array.isArray(S.ideasIn))S.ideasIn=[];if(!S.ideasIn.some(x=>x.id===m._id)){S.ideasIn.push({id:m._id,from:m.fromName||'A friend',t:String(m.data.t||'').slice(0,1200),at:m.data.at||m.t||Date.now()});if(S.ideasIn.length>500)S.ideasIn.shift();toast(`💡 New idea from <b>${esc(m.fromName||'a friend')}</b>`)}await SO.clear(m._id).catch(()=>{});continue}if(m.kind==='friend'){if(!S.soc.friends.some(f=>f.uid===m.from)){S.soc.friends.push({uid:m.from,code:m.data.code||'',name:m.fromName||'Friend'});toast(`<b>${esc(m.fromName||'Someone')}</b> added you as a friend!`)}await SO.clear(m._id).catch(()=>{})}}
 SV.inbox=ib.filter(m=>m.kind!=='friend'&&m.kind!=='idea');
 for(const f of S.soc.friends.slice(0,30)){if(f.look&&Date.now()-(f.at||0)<600000)continue;const p=await SO.profile(f.uid).catch(()=>null);if(p&&p.snap){f.name=p.name||f.name;f.lv=p.snap.lv;f.look=p.snap.look;f.at=Date.now()}}
 save()}catch(e){SV.msg=socErr(e)}if(tab==='social')renderSocial()}
async function socFeed(){if(!socOn())return;const who=[{uid:S.soc.uid,name:S.name}].concat(S.soc.friends.slice(0,30));const all=[];
 await Promise.all(who.map(async f=>{try{(await SO.posts(f.uid,5)).forEach(p=>{p.name=f.name;all.push(p)})}catch(e){}}));
 all.sort((a,b)=>b.t-a.t);SV.feed=all.slice(0,30);await Promise.all(SV.feed.map(async p=>{try{p.re=await SO.reacts(p.uid,p._id)}catch(e){p.re=[]}}));if(tab==='social')renderSocial()}
async function socBoard(){const out=[{uid:S.soc.uid,name:S.name,snap:socSnap(),me:1}];await Promise.all(S.soc.friends.map(async f=>{try{const p=await SO.profile(f.uid);if(p){f.name=p.name;out.push({uid:f.uid,name:p.name,snap:p.snap})}}catch(e){}}));SV.boardData=out;if(tab==='social')renderSocial()}
const BOARDS=[['lv','Level',s=>s.lv],['served','Customers served',s=>s.st&&s.st.served],['flipped','Houses flipped',s=>s.st&&s.st.flipped],['books','Books read',s=>s.st&&s.st.books],['gaunt',"Gauntlet best",s=>s.st&&s.st.gaunt],['lives','Lives lived',s=>s.st&&s.st.lives]];
const REACTS=['❤️','😂','🔥','👏','😮'];
const MOMENT_IC={flip:'house',home:'house',book:'book',pet:'pet',rest:'dish',life:'heart',chap:'book'};
function socTime(t){const d=(Date.now()-t)/1000;return d<60?'just now':d<3600?Math.floor(d/60)+'m ago':d<86400?Math.floor(d/3600)+'h ago':Math.floor(d/86400)+'d ago'}
function socPostHTML(p,mine){const my=(p.re||[]).find(r=>r.name===S.name&&r._id===S.soc.uid);const counts={};(p.re||[]).forEach(r=>counts[r.e]=(counts[r.e]||0)+1);
 const art=p.kind==='snap'&&p.data.img?`<div class="snapimg"><img src="${esc(p.data.img)}" alt="${esc(p.text||'A snap')}" loading="lazy"></div>`:p.kind==='flip'&&p.data.h?`<div class="sp-art">${houseSVG(p.data.h)}</div>`:p.kind==='pet'&&p.data.pet?`<div class="sp-art pet"><svg viewBox="-40 -38 80 64">${petSVG(p.data.pet,{mood:true})}</svg></div>`:'';
 return `<div class="spost"><div class="sp-h"><b>${esc(p.name||'')}</b><small>${socTime(p.t)}</small></div><p>${esc(p.text)}</p>${art}<div class="sp-re">${REACTS.map(e=>`<button class="ghost${my&&my.e===e?' on':''}" data-sreact="${e}" data-suid="${p.uid}" data-spid="${p._id}" aria-label="React ${e}">${e}${counts[e]?' '+counts[e]:''}</button>`).join('')}</div></div>`}
function renderSocial(){const el=$('#social');if(!el)return;const cfgd=SO&&SO.configured();let h='';
 if(!cfgd){h=`<div class="card"><h2>Friends</h2><p>Visit each other's homes, pets, families and restaurants, send gifts, leave notes, share your best moments and race up the leaderboards.</p>
  <p class="mut">The game needs its free online space connected first. Whoever runs the game pastes two values from Firebase here (the steps are in SETUP-SOCIAL.md).</p>
  <label for="fbkey">Firebase API key</label><input id="fbkey" autocomplete="off" placeholder="AIza...">
  <label for="fbpid" style="margin-top:8px;display:block">Project ID</label><input id="fbpid" autocomplete="off" placeholder="fable-project-1234">
  <p><button data-sx="cfg">Connect</button></p>${SV.msg?`<p class="bad">${esc(SV.msg)}</p>`:''}</div>`;el.innerHTML=h;return}
 if(!S.soc.uid){h=`<div class="card"><h2>Friends</h2><p>Go online to get your friend code. Friends will see your character, home, pet, family, restaurants, flipped houses and bookshelf.</p><p><button data-sx="go" ${SV.busy?'disabled':''}>${SV.busy?'Connecting…':'Go online'}</button></p>${SV.msg?`<p class="bad">${esc(SV.msg)}</p>`:''}<p class="mut"><button class="ghost" data-sx="uncfg">Change Firebase settings</button></p></div>`;el.innerHTML=h;return}
 if(SV.visit){el.innerHTML=visitHTML(SV.visit);return}
 const tabs=[['home','Friends'],['snaps','Snaps'],['feed','Feed'],['board','Leaderboard']];
 h=`<div class="card scode"><div><small>Your friend code</small><div class="code">${esc(S.soc.code)}</div></div><button data-sx="copy">Copy</button><button class="ghost" data-sx="pub">${SV.pubBusy?'Sharing…':'Update my profile'}</button></div>
 <div class="ltabs">${tabs.map(([k,n])=>`<button class="${SV.view===k?'on':'ghost'}" data-sv="${k}">${n}</button>`).join('')}</div>`;
 if(SV.view==='home'){
  const gifts=(SV.inbox||[]).filter(m=>m.kind==='gift'),notes=(SV.inbox||[]).filter(m=>m.kind==='note');
  h+=`<div class="card"><h3>Add a friend</h3><div class="srow"><input id="fcode" maxlength="8" placeholder="Friend code" autocomplete="off" style="text-transform:uppercase"><button data-sx="add" ${SV.busy?'disabled':''}>Add</button></div>${SV.msg?`<p class="bad">${esc(SV.msg)}</p>`:''}</div>`;
  if((S.ideasIn||[]).length)h+=`<div class="card"><h3>💡 Ideas sent to you</h3>${S.ideasIn.slice().reverse().slice(0,40).map(x=>`<div class="idea"><p>${esc(x.t)}</p><small>${esc(x.from)} · ${new Date(x.at).toLocaleDateString()}</small><button class="ghost" data-iddel="${esc(String(x.id))}" aria-label="Delete idea">✕</button></div>`).join('')}<div class="srow"><button class="ghost" data-sx="ideacopy">Copy all</button></div></div>`;
  if(gifts.length||notes.length)h+=`<div class="card"><h3>Inbox</h3>${gifts.map(m=>`<div class="sinb"><span><b>${esc(m.fromName||'A friend')}</b> sent ${giftName(m.data)}</span><button data-sclaim="${m._id}">Open</button></div>`).join('')}${notes.map(m=>`<div class="sinb"><span><b>${esc(m.fromName)}</b> left a note on your page</span><button class="ghost" data-sclear="${m._id}">OK</button></div>`).join('')}</div>`;
  h+=`<div class="card"><h3>Your friends</h3>${S.soc.friends.length?`<div class="sfriends">${S.soc.friends.map(f=>`<button class="sfr" data-svisit="${f.uid}"><span class="sfa">${f.look?person(f.look):''}</span><b>${esc(f.name)}</b><small>${f.lv?'Level '+f.lv:'Visit'}</small></button>`).join('')}</div>`:'<p class="mut">No friends yet. Share your code, or type a friend\'s code above.</p>'}</div>`;
  h+=`<div class="card"><h3>Share a moment</h3>${S.soc.moments.length?S.soc.moments.slice(0,6).map((m,i)=>`<div class="sinb"><span>${esc(m.text)}</span><button class="ghost" data-sshare="${i}" ${m.shared?'disabled':''}>${m.shared?'Shared':'Share'}</button></div>`).join(''):'<p class="mut">Flip a house, shelve a book, adopt a pet, open a restaurant or finish a Chapters life, and it shows up here to share.</p>'}</div>`}
 else if(SV.view==='snaps'){h+=snapsHTML()}
 else if(SV.view==='feed'){h+=SV.feed?SV.feed.length?SV.feed.map(p=>socPostHTML(p)).join(''):'<div class="card"><p class="mut">Nothing shared yet. Share a moment from the Friends page.</p></div>':'<div class="card"><p class="mut">Loading the feed…</p></div>'}
 else{const B=BOARDS.find(b=>b[0]===SV.board)||BOARDS[0];const rows=(SV.boardData||[]).map(r=>({...r,v:+B[2](r.snap||{})||0})).sort((a,b)=>b.v-a.v);
  h+=`<div class="card"><div class="chips">${BOARDS.map(b=>`<button class="${SV.board===b[0]?'on':'ghost'}" data-sboard="${b[0]}">${b[1]}</button>`).join('')}</div>${SV.boardData?`<ol class="sboard">${rows.map((r,i)=>`<li class="${r.me?'me':''}"><span class="rk">${i+1}</span><span class="sfa sm">${r.snap&&r.snap.look?person(r.snap.look):''}</span><b>${esc(r.name)}</b><span class="v">${fmt0(r.v)}</span></li>`).join('')}</ol>`:'<p class="mut">Loading…</p>'}</div>`}
 el.innerHTML=h}
const fmt0=v=>v>=1e4?fmt(v).replace('$',''):String(Math.round(v));
function giftName(d){return d.type==='gems'?`${d.n} gems`:d.type==='box'?'a mystery box':d.type==='decor'?`${esc((DECO[d.cat]&&DECO[d.cat][d.i]||{}).n||'a decoration')} for your restaurant`:'a gift'}
function visitHTML(v){if(v.loading)return'<div class="card"><p class="mut">Walking over…</p></div>';const p=v.p,s=p.snap||{};const liked=(v.likes||[]).some(l=>l._id===S.soc.uid);
 const sentToday=S.soc.sent[p._id]===dayKey();const myDecor=Object.keys(S.deco.own||{}).filter(k=>{const[c,i]=k.split(':');return DECO[c]&&DECO[c][+i]}).slice(0,12);
 const homeH=s.homeH||null;const pal=s.pet;
 return `<div class="card visit"><button class="ghost" data-sx="back">← Back</button><div class="vhead"><div class="vav">${s.look?person(s.look,{pose:'wave'}):''}</div><div><h2>${esc(p.name)}</h2><p class="mut">Level ${s.lv||1} · lives in a ${esc(s.homeName||'home')}${s.me3d>=0&&window.FABLE_MODELS&&FABLE_MODELS.people[s.me3d]?` · plays as ${esc(FABLE_MODELS.people[s.me3d].name)} in 3D`:''}</p>
  <div class="srow"><button class="${liked?'':'ghost'}" data-slike="${liked?0:1}">${liked?'❤️ Liked':'🤍 Like'} · ${(v.likes||[]).length}</button></div></div></div></div>
 ${homeH?`<div class="card"><h3>Their home</h3><div class="sp-art big">${houseSVG(homeH)}</div></div>`:''}
 ${pal?`<div class="card"><h3>${esc(pal.name)} the ${esc((SPECIES[pal.sp]||{n:'pet'}).n.toLowerCase())}</h3><div class="sp-art pet"><svg viewBox="-40 -38 80 64">${petSVG(pal,{mood:true})}</svg></div><p class="mut">${bondName(pal.bond||0)} · ${pal.tricks||0} tricks</p></div>`:''}
 ${s.fam&&(s.fam.p||s.fam.kids&&s.fam.kids.length)?`<div class="card"><h3>Family</h3>${s.fam.p?`<p>Partner: <b>${esc(s.fam.p.n||'')}</b></p>`:''}${s.fam.kids&&s.fam.kids.length?`<p>Kids: ${s.fam.kids.map(k=>`<b>${esc(k.n)}</b>`).join(', ')}</p>`:''}${(s.fam.ms||[]).length?`<ul class="vms">${s.fam.ms.slice(-5).reverse().map(m=>`<li>${esc(m[1])}</li>`).join('')}</ul>`:''}</div>`:''}
 ${(s.flips||[]).length?`<div class="card"><h3>Houses flipped · ${s.sold||0}</h3><div class="vflips">${s.flips.map(h=>`<div class="sp-art">${houseSVG(h)}</div>`).join('')}</div></div>`:''}
 <div class="card"><h3>Restaurants</h3>${(s.rest||[]).map(r=>`<p><b>${esc(r.n)}</b> <small class="mut">${r.t} tables · ${r.w} waiters</small></p>`).join('')}</div>
 ${(s.books||[]).length?`<div class="card"><h3>Bookshelf · ${s.st?s.st.books:s.books.length}</h3><div class="vbooks">${s.books.slice().reverse().map(b=>`<span class="vb" style="--c:${['#3d9bff','#ff6f91','#ffc53d','#5be0a0','#b77cff'][(b.t||'').length%5]}"><b>${esc(b.t)}</b>${b.a?`<small>${esc(b.a)}</small>`:''}</span>`).join('')}</div></div>`:''}
 ${(s.lives||[]).length?`<div class="card"><h3>Chapters lives</h3>${s.lives.slice().reverse().map(l=>`<p><b>${esc(l.name)}</b> <small class="mut">lived to ${l.age}${l.job?' · '+esc(l.job):''} · score ${l.score}</small></p>`).join('')}</div>`:''}
 <div class="card"><h3>Send a gift</h3>${sentToday?'<p class="mut">You already sent a gift today. Come back tomorrow!</p>':`<div class="chips"><button data-sgift="gems">3 gems</button><button data-sgift="box">Mystery box</button></div>${myDecor.length?`<p class="mut" style="margin:8px 0 4px">Or share a copy of decor you own:</p><div class="chips">${myDecor.map(k=>{const[c,i]=k.split(':');return `<button class="ghost" data-sgift="decor" data-k="${k}">${esc(DECO[c][+i].n)}</button>`}).join('')}</div>`:''}`}<p class="mut" style="font-size:13px">Gifts don't cost you anything. One gift per friend per day.</p></div>
 ${(v.snaps||[]).length?`<div class="card"><h3>Snaps · ${v.snaps.length}</h3><div class="snapgrid">${v.snaps.map(x=>`<button class="snapth" data-snapopen="${x._id}" aria-label="Open snap"><img src="${esc(x.data.img)}" alt=""></button>`).join('')}</div></div>`:''}
 <div class="card"><h3>Guestbook</h3><div class="srow"><input id="snote" maxlength="200" placeholder="Leave a nice note…" autocomplete="off"><button data-sx="note">Post</button></div>${(v.notes||[]).map(n=>`<div class="snote"><b>${esc(n.fromName)}</b> <small class="mut">${socTime(n.t)}</small><p>${esc(n.text)}</p>${n.from===S.soc.uid?`<button class="ghost" data-sdeln="${n._id}">Remove</button>`:''}</div>`).join('')||'<p class="mut">No notes yet. Be the first!</p>'}</div>`}
async function socVisit(uid){SV.visit={loading:1};renderSocial();try{const p=await SO.profile(uid);if(!p){SV.visit=null;toast('That player hasn\'t shared a profile yet.');renderSocial();return}
 const[likes,notes,posts]=await Promise.all([SO.likes(uid).catch(()=>[]),SO.notes(uid).catch(()=>[]),SO.posts(uid,12).catch(()=>[])]);SV.visit={p,likes,notes,snaps:posts.filter(x=>x.kind==='snap'&&x.data.img).map(x=>Object.assign(x,{name:p.name}))};const f=S.soc.friends.find(x=>x.uid===uid);if(f){f.name=p.name;f.lv=p.snap.lv;f.look=p.snap.look}}catch(e){SV.visit=null;SV.msg=socErr(e)}renderSocial()}
const dayKey=()=>new Date().toDateString();
$('#social').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 try{
 if(d.sx==='cfg'){const k=$('#fbkey').value.trim(),p=$('#fbpid').value.trim();if(!/^AIza[\w-]{20,}$/.test(k)||!/^[a-z0-9-]{4,40}$/.test(p)){SV.msg='Those don\'t look right. The key starts with AIza and the project ID is lowercase letters, numbers and dashes.';renderSocial();return}SO.setConfig({apiKey:k,projectId:p});SV.msg='';renderSocial();return}
 if(d.sx==='uncfg'){SO.setConfig(null);renderSocial();return}
 if(d.sx==='go'){socGo();return}
 if(d.sx==='ideacopy'){navigator.clipboard&&navigator.clipboard.writeText((S.ideasIn||[]).map(x=>`- ${x.t} (${x.from})`).join('\n')).then(()=>toast('Ideas copied'),()=>toast('Could not copy'));return}
 if(d.iddel){S.ideasIn=(S.ideasIn||[]).filter(x=>String(x.id)!==d.iddel);save();renderSocial();return}
 if(d.sx==='copy'){navigator.clipboard&&navigator.clipboard.writeText(S.soc.code).catch(()=>{});toast('Code copied: <b>'+esc(S.soc.code)+'</b>');return}
 if(d.sx==='pub'){await socPublish(true);toast('Your profile is up to date.');renderSocial();return}
 if(d.sv){SV.view=d.sv;renderSocial();if(d.sv==='feed')socFeed();if(d.sv==='board')socBoard();if(d.sv==='snaps')snapsLoad();return}
 if(d.snapcam!=null){snapCam(d.snapcam||'');return}if(d.snapdl){snapSave(d.snapdl);return}if(d.snapdel){if(!confirm('Delete this snap?'))return;try{await SO.del(`players/${S.soc.uid}/posts/${d.snapdel}`);SV.snaps=(SV.snaps||[]).filter(x=>x._id!==d.snapdel);if(SV.feed)SV.feed=SV.feed.filter(x=>x._id!==d.snapdel);toast('Snap deleted.')}catch(e){toast(esc(socErr(e)))}renderSocial();return}if(d.snapopen){snapView(d.snapopen);return}
 if(d.sboard){SV.board=d.sboard;renderSocial();return}
 if(d.sx==='add'){const c=$('#fcode').value;SV.busy=true;SV.msg='';renderSocial();try{if(c.toUpperCase().replace(/[^A-Z0-9]/g,'')===S.soc.code){SV.msg='That\'s your own code!';return}const uid=await SO.findCode(c);if(!uid){SV.msg='No one has that code. Check the letters.';return}if(S.soc.friends.some(f=>f.uid===uid)){SV.msg='You\'re already friends.';return}
   const p=await SO.profile(uid);S.soc.friends.push({uid,code:p.code,name:p.name,lv:p.snap.lv,look:p.snap.look});await SO.send(uid,'friend',{code:S.soc.code},S.name);save();sfx('level');toast(`<b>${esc(p.name)}</b> is now your friend!`)}finally{SV.busy=false;renderSocial()}return}
 if(d.svisit){socVisit(d.svisit);return}
 if(d.sx==='back'){SV.visit=null;renderSocial();return}
 if(d.slike){const uid=SV.visit.p._id,on=d.slike==='1',L=(SV.visit.likes||[]).filter(x=>x._id!==S.soc.uid);SV.visit.likes=on?L.concat([{_id:S.soc.uid,name:S.name,t:Date.now()}]):L;sfx('magic');renderSocial();try{await SO.like(uid,S.name,on);SV.visit.likes=await SO.likes(uid)}catch(e){toast(esc(e.message))}renderSocial();return}
 if(d.sx==='note'){const t=$('#snote').value.trim();if(!t)return;const uid=SV.visit.p._id;await SO.note(uid,t,S.name);await SO.send(uid,'note',{},S.name).catch(()=>{});SV.visit.notes=await SO.notes(uid);toast('Note posted!');renderSocial();return}
 if(d.sdeln){const uid=SV.visit.p._id;await SO.delNote(uid,d.sdeln);SV.visit.notes=await SO.notes(uid);renderSocial();return}
 if(d.sgift){const uid=SV.visit.p._id;if(S.soc.sent[uid]===dayKey())return;let g={type:d.sgift};if(g.type==='gems')g.n=3;if(g.type==='decor'){const[c,i]=d.k.split(':');g.cat=c;g.i=+i}
   await SO.send(uid,'gift',g,S.name);S.soc.sent[uid]=dayKey();save();sfx('cash');toast(`Sent ${giftName(g)} to <b>${esc(SV.visit.p.name)}</b>!`);renderSocial();return}
 if(d.sclaim){const m=(SV.inbox||[]).find(x=>x._id===d.sclaim);if(!m)return;await SO.clear(m._id);SV.inbox=SV.inbox.filter(x=>x!==m);const g=m.data;
   if(g.type==='gems')addGems(Math.min(3,g.n|0||3));else if(g.type==='box'){const c=Math.round(Math.max(50,idleRate()*60*(1+Math.random())));earn(c);toast(`The box had <b>${fmt(c)}</b> inside!`)}else if(g.type==='decor'&&DECO[g.cat]&&DECO[g.cat][g.i]){S.deco.own[g.cat+':'+g.i]=1;toast(`<b>${esc(DECO[g.cat][g.i].n)}</b> is yours! Find it in the Shop.`)}
   confetti(60);sfx('win');save();renderSocial();return}
 if(d.sclear){await SO.clear(d.sclear);SV.inbox=(SV.inbox||[]).filter(x=>x._id!==d.sclear);renderSocial();return}
 if(d.sshare!=null){const m=S.soc.moments[+d.sshare];if(!m||m.shared)return;await SO.post(m.kind,m.text,m.data);m.shared=1;save();toast('Shared with your friends!');sfx('magic');renderSocial();return}
 if(d.sreact){const p=(SV.view==='snaps'?SV.snaps||[]:SV.feed||[]).find(x=>x._id===d.spid);const mine=p&&(p.re||[]).find(r=>r._id===S.soc.uid);const off=mine&&mine.e===d.sreact;await SO.react(d.suid,d.spid,off?null:d.sreact,S.name);if(p)p.re=await SO.reacts(d.suid,d.spid);renderSocial();return}
 }catch(err){SV.busy=false;SV.msg=err.message;toast(esc(err.message));renderSocial()}});

/* ================= loop ================= */
function hud(force){const st=S.act?ACTS.find(a=>a.k===S.act.k).n+'…':moodName()+(boostOn()?' · 2x boost':'')+(S.books.length?` · +${Math.round((bookMult()-1)*100)}% from books`:'');
 dispCash+=(S.cash-dispCash)*.35;if(Math.abs(S.cash-dispCash)<1)dispCash=S.cash;
 $('#cash').textContent=fmt(dispCash);$('#gems').textContent=Math.floor(S.gems);$('#hname').textContent=S.name;$('#lvb').textContent=S.lv;$('#hstat').textContent=st;$('#xpbar').style.width=(S.px/needXP(S.lv)*100)+'%';
 const lk=JSON.stringify(S.look)+(S.set.meC||'')+(S.act?S.act.k:'')+moodFace();if(force||lk!==lastHud){lastHud=lk;$('#hav').innerHTML=S.set.meC&&S.chars[S.set.meC]&&CHP[S.set.meC]?`<img alt="" src="${CHP[S.set.meC]}">`:person(S.look,{mood:moodFace(),sleep:S.act&&S.act.k==='sleep'})}
 const eb=$('#evb');if(ev){eb.hidden=false;$('#evt').textContent=ev.txt;$('#evbar').style.width=ev.t/ev.d*100+'%'}else if(S.buzz>Date.now()){eb.hidden=false;$('#evt').textContent='Rave review buzz! More guests';$('#evbar').style.width=(S.buzz-Date.now())/600+'%'}else eb.hidden=true;
 $('#rdot').hidden=!anyRew();$('#sdot').hidden=!giftReady();
 document.querySelectorAll('.panel:not([hidden]) [data-cost]:not([data-lock])').forEach(b=>{b.disabled=S.cash<+b.dataset.cost});
 document.querySelectorAll('.panel:not([hidden]) [data-gcost]').forEach(b=>{if(!b.classList.contains('lock'))b.disabled=S.gems<+b.dataset.gcost})}
let last=performance.now(),saveT=0,slow=0;
function tick(){const now=performance.now();const dt=Math.min(1,(now-last)/1000);last=now;
 dinerTick(dt);lifeTick(dt);hustleTick(dt);if(S.f.cur&&S.f.crew)crewWork(crewRate()*dt);
 if(tab==='diner')updSeats();
 slow+=dt;hud();if(slow>=.5){slow=0;if(tab==='life'){updLife();if(S.act)roomPaint();h3Sync()}if(tab==='flip')updFlip();if(tab==='shop'){const g=$('#gifttxt');if(g&&!giftReady())g.textContent='Next free box in '+dur((S.gift-Date.now())/1000)}}
 saveT+=dt;if(saveT>5){saveT=0;save()}}
function offline(sec){const r=idleRate()*sec;const sum=()=>S.f.cur?S.f.cur.tk.reduce((a,k)=>a+(S.f.cur.prog[k]||0),0):0;const before=sum();
 if(r)earn(r);if(S.f.cur&&S.f.crew)crewWork(crewRate()*sec);lifeTick(sec,true);const after=sum();
 if(sec>60&&(r>0||after>before))modal(`<h2>Welcome back!</h2><p>You were away ${dur(sec)}.</p>${r?`<div class="big">+${fmt(r)}</div><p>earned by your waiters and hustlers</p>`:''}${after>before?`<p>Your crew did ${Math.round(after-before)} work on ${esc(S.f.cur.addr)}.</p>`:''}`,r?[{t:'Collect',c:'gold',fn:()=>coinsTo(innerWidth/2,innerHeight/2,10)},{t:`Double it · ${gem(5)}`,c:'gem',dis:S.gems<5,fn:()=>{if(S.gems>=5){S.gems-=5;earn(r);confetti();toast('<b>Doubled!</b> +'+fmt(r))}}}]:[{t:'Collect',c:'gold'}])}
function show(t){arrStop();tab=t;document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!=='p-'+t);
 if(t==='diner')renderDiner();if(t==='flip')renderFlip();if(t==='life')renderLife();if(t==='rew')renderRew();if(t==='shop')renderShop();if(t==='social'){renderSocial();socPull(true);if(SV.view==='feed')socFeed();if(SV.view==='board')socBoard()}if(t==='hustle')renderHustle();
 if(t==='books'){renderBooks();loadThree(()=>{try{nookInit()}catch(err){console.error(err);const m=$('#nookmsg');if(m)m.textContent='3D is turned off on this device. Your books still count.'}})}
 hud(1);scrollTo(0,0)}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)show(b.dataset.tab)});
function renderAll(){show(tab)}
function start(d){S=fix(d&&d.v?d:loadLocal());estInit();dispCash=S.cash;if(!S.f.list.length&&!S.f.cur)fillList();
 const op=!(d&&d.v)&&location.hash!=='#play';if(op){INTRO.on=INTRO.hold=true;INTRO.first=!S.seen}
 const away=(Date.now()-S.t)/1000;if(away>30)offline(Math.min(away,8*3600));
 if(!S.seen){S.seen=1;modal(`<div style="width:100px;margin:-4px auto 0">${person(S.look,{pose:'wave'})}</div><h2>Welcome to the Fable Project</h2><p>Run restaurants, flip houses, fill your book nook and live your best life. It never ends.</p><p style="text-align:left"><b>Diner:</b> tap customers to take orders, serve and collect.<br><b>Flip:</b> buy a fixer-upper and renovate it with Paint Match.<br><b>Life:</b> keep your needs up, since your mood multiplies earnings.<br><b>Books:</b> log books you read. Each one buffs you and fills your 3D nook.<br><b>Rewards and Shop:</b> free spins, daily bonuses and staff to collect.</p>`,[{t:"Let's go",c:'gold'}])}
 checkDaily();renderAll();if(op)introStart(S.set.intro!==0);setInterval(tick,100);setInterval(()=>{if(socOn()&&!document.hidden){socPublish();socPull()}},30000);
 window.claude?.hot?.snapshot?.(()=>S);
 addEventListener('visibilitychange',()=>{if(document.hidden)save(true);else{const away=(Date.now()-S.t)/1000;last=performance.now();if(away>30){offline(Math.min(away,8*3600));S.t=Date.now()}}});
 addEventListener('pagehide',()=>save(true));addEventListener('beforeunload',()=>save(true));
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(tab==='diner')resetActors()},200)});
 $('#ideab').onclick=()=>ideasOpen();if(S.set.labsSeen==null){S.set.labsSeen=1;S.set.labs=1;save();modal(`<h2>🧪 New test features are on!</h2><p>We switched on some new things to try: walking around your restaurant in third person and cooking orders yourself, plus quick cooking mini-games in the 2D view.</p><p><b>You can switch back to the original game any time</b> with the <b>TEST NEW FEATURES</b> switch at the top of the restaurant screen.</p><p>Got ideas? Tap the 💡 at the top to write them down and send them.</p>`,[{t:'Let\'s try it!'}])}
 $('#setb').onclick=()=>openSettings();$('#gbtn').onclick=()=>{if(!G)gauntletMenu()};$('#tvb').onclick=()=>openTVMenu();muLoad();tvLoad();
 connectDb()}
async function connectDb(){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
 const ref=db.doc('data/users/'+id+'/save');let snap;for(let i=0;i<4;i++){snap=await ref.get();if(!snap.metadata?.fromCache)break;await new Promise(r=>setTimeout(r,3000))}
 if(snap.metadata?.fromCache)return;
 if(snap.exists){const v=snap.data();if(v&&v.state&&v.t>S.t+5000){try{estClose();S=fix(JSON.parse(v.state));estInit();SEATS=[];board=null;NK.rebuild&&NK.rebuild();renderAll();if(INTRO.on)mmFill();toast('Loaded your save from another device.')}catch(e){}}}
 dbRef=ref;lastDb=0;save()}catch(e){}}
const hot=window.claude?.hot;
if(hot&&hot.ready)hot.ready(start);else start(hot?.data??null);
}
