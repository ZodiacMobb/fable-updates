/* The atlas: the one record of where everything in the city is. Every stop on the map is a place with its own zip code,
   coordinates, height, size, people and ground, and every door on a street has an address. Anything that needs to know
   "where" asks here, so the map, the streets, travel and new things we build always agree.
   The city is made up, so it sits on made-up ground: open ocean, with zip codes no real town uses (000 to 004).
   Adding a place: put it in transit.js, give it a free zip in its borough's range below, then run node tools/atlas.js --check */
(function(root){'use strict';
const TR=()=>root.Transit,LAT0=39.62,LON0=-70.35,KM=.2,DEG=111.32,CLN=DEG*Math.cos(LAT0*Math.PI/180);
/* z: first three digits of the zip, d: people per square km on ordinary ground, e: metres above the sea, r: rent, 1 cheap to 5 dear */
const BORO={
 Prologue:{z:'001',d:9800,e:34,r:3,is:'the old north, all hills, brick and front steps'},
 Midleaf:{z:'002',d:27500,e:14,r:4,is:'the tall middle, where every line crosses'},
 Folio:{z:'003',d:8200,e:11,r:3,is:'wide streets, big yards and the airport'},
 Inkwell:{z:'004',d:14200,e:9,r:3,is:'brick rows, workshops and beaches'},
 Epilogue:{z:'000',d:3100,e:22,r:2,is:'the quiet island across the water'}};
/* zips never change once they are given out. The gaps are for places that don't exist yet */
const ZIP={};'gq00003 af00006 ak00009 ix00012 nb00103 ou00106 ep00109 bl00112 ol00115 lm00118 pf00121 tt00124 dd00127 rh00130 be00203 bb00206 al00209 fh00212 wc00215 mp00218 ob00221 gr00224 gs00227 so00230 ry00233 cy00236 us00239 mh00242 br00245 mn00248 tl00251 hk00254 pp00257 vs00260 cw00263 pr00266 ba00269 ft00272 px00275 hb00278 pn00281 kq00284 qn00303 ff00306 ki00309 ec00312 dn00315 lb00318 fz00321 mc00324 vv00327 fp00330 ef00333 cb00336 tb00339 wf00342 le00345 cd00348 bi00351 gy00403 er00406 ty00409 am00412 eg00415 se00418 fn00421 ss00424 cl00427 iw00430 gl00433 cc00436 ca00439 dj00442 wd00445 mo00448 pa00451 sy00454 he00457 sl00460 sp00463 sf00466'.split(' ').forEach(q=>ZIP[q.slice(0,2)]=q.slice(2));
/* what the ground is used for. d: share of the usual crowd, g: how green, 0 to 1, r: rent up or down */
const LAND={homes:{n:'Homes',d:1,g:.3,r:0},mixed:{n:'Homes and shops',d:1.15,g:.15,r:0},center:{n:'Theaters and offices',d:.8,g:.06,r:1},park:{n:'Parkland',d:.3,g:.8,r:1},water:{n:'Waterfront',d:.55,g:.2,r:1},works:{n:'Workshops',d:.45,g:.07,r:-1},campus:{n:'Schools and hospital',d:.6,g:.35,r:0},airport:{n:'Airport',d:.04,g:.1,r:-1}};
const USE={};for(const[k,v]of Object.entries({park:'pf mp ec gl pa',water:'be bb ry pp wc hb cw bi cc sp he sf gq ix',center:'us tl fp fz mn',works:'pn ft gy wd kq ba br',campus:'cy mh ob',airport:'wf',mixed:'gs tt al gr vs hk so px ef cb mc vv lb er ty am eg fn iw dj sy cl ca se ss nb'}))v.split(' ').forEach(s=>USE[s]=k);
/* ground that is higher or lower than its borough */
const HIGH={bl:61,fh:58,ou:47,ol:44,ob:41,iw:38,mh:33,af:46,be:19,bb:12,wf:4,ki:26,qn:31,dn:21},SEA={water:3};
const boro=st=>{const{x,y}=TR().ST[st];return x<33&&y>104?'Epilogue':y<34?(x>91?'Folio':'Prologue'):x<73&&y<98?'Midleaf':x>=77&&(y<72||x>112&&y<99)?'Folio':'Inkwell'};
const ll=(x,y)=>({lat:LAT0-(y-59)*KM/DEG,lon:LON0+(x-50)*KM/CLN}),xy=(lat,lon)=>[50+(lon-LON0)*CLN/KM,59-(lat-LAT0)*DEG/KM];
const h=s=>TR().hash('atlas'+s),r5=n=>Math.round(n*1e5)/1e5;
/* whose ground a point is: the nearest place, no more than 1.1 km away. Past that it's water or somebody else's city */
const REACH=5.5,near=(x,y)=>{let b=null,bd=1e9;for(const[k,q]of Object.entries(TR().ST)){const d=(q.x-x)**2+(q.y-y)**2;if(d<bd){bd=d;b=k}}return bd<=REACH*REACH?b:null};
const area=st=>{const q=TR().ST[st],o=Object.entries(TR().ST).filter(([k,p])=>k!==st&&Math.hypot(p.x-q.x,p.y-q.y)<REACH*2).map(e=>e[1]),N=60,s=REACH*2/N;let n=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=q.x-REACH+(i+.5)*s,y=q.y-REACH+(j+.5)*s,d=(x-q.x)**2+(y-q.y)**2;if(d<=REACH*REACH&&o.every(p=>(p.x-x)**2+(p.y-y)**2>=d))n++}return n*s*s*KM*KM};
const dist=(a,b)=>{const p=TR().ST[a],q=TR().ST[b];return Math.hypot(p.x-q.x,p.y-q.y)*KM},WAY=['north','northeast','east','southeast','south','southwest','west','northwest'],way=(a,b)=>{const p=TR().ST[a],q=TR().ST[b];return WAY[Math.round(Math.atan2(q.x-p.x,p.y-q.y)/(Math.PI/4)+8)%8]};
const C={};
const at=st=>{if(C[st])return C[st];const q=TR().ST[st];if(!q)return null;const b=boro(st),B=BORO[b],use=USE[st]||'homes',L=LAND[use],g=ll(q.x,q.y),km2=area(st),dens=B.d*L.d*(.85+.3*h(st+'d'));
 return C[st]={id:st,name:q.n,known:q.w,zip:ZIP[st],boro:b,lat:r5(g.lat),lon:r5(g.lon),elev:HIGH[st]??(SEA[use]||Math.max(3,Math.round(B.e*(.7+.6*h(st+'e'))))),km2:Math.round(km2*100)/100,people:Math.round(km2*dens/100)*100,density:Math.round(dens/100)*100,land:use,landName:L.n,green:Math.round(100*Math.min(.95,Math.max(.02,L.g+.12*(h(st+'g')-.5)))),rent:Math.max(1,Math.min(5,B.r+L.r)),lines:TR().lines(st),
  near:Object.keys(TR().ST).filter(k=>k!==st).map(k=>({id:k,km:Math.round(dist(st,k)*100)/100,way:way(st,k)})).sort((a,c)=>a.km-c.km).slice(0,5)}};
/* ---- addresses. Streets run east and west: x is metres east of the middle of the block, odd numbers stand on the north side ---- */
const num=(x,north)=>{const n=2*Math.max(1,Math.round((x+72)/2.5));return north?n-1:n};
const addr=(st,x,north)=>`${num(x,north)} ${TR().ST[st].n}`,full=(st,x,north)=>`${addr(st,x,north)}, ${boro(st)} ${ZIP[st]}`;
/* a spot on a street, in metres: x east, z south */
const spot=(st,x,z)=>{const p=at(st);return{lat:p.lat-z/1000/DEG,lon:p.lon+x/1000/CLN}};
/* home: your door, then the neighbors', in the order the street keeps them */
const HOME={you:0,doors:[-17,17,-29.5,29.5,-42,42]};
const home=i=>full('gs',i==null?HOME.you:HOME.doors[i],true),shop=x=>full('gs',x,false);
const fmt=(lat,lon,n=4)=>`${Math.abs(lat).toFixed(n)}° ${lat<0?'S':'N'}, ${Math.abs(lon).toFixed(n)}° ${lon<0?'W':'E'}`;
/* a zip, a name or part of one */
const find=s=>{s=String(s).trim().toLowerCase().replace(/[’']/g,'');if(!s)return[];return Object.keys(TR().ST).filter(k=>ZIP[k].startsWith(s)||TR().ST[k].n.toLowerCase().replace(/’/g,'').includes(s))};
const all=()=>Object.keys(TR().ST).map(at),total=b=>all().filter(p=>!b||p.boro===b).reduce((t,p)=>({places:t.places+1,people:t.people+p.people,km2:t.km2+p.km2}),{places:0,people:0,km2:0});
root.Atlas={BORO,ZIP,LAND,at,all,total,boro,of:(lat,lon)=>near(...xy(lat,lon)),dist,way,num,addr,full,home,shop,spot,fmt,find,HOME};
})(typeof window!=='undefined'?window:globalThis);
