/* FableSocial: friends, visits, gifts, posts and notes on Firebase (Auth + Firestore).
   Talks to Firebase's REST API with fetch, so no SDK download is needed and it works the same
   in the browser and the desktop app. Holds no game rules: game.js decides what to share.
   Players sign in anonymously; their identity lives in localStorage ('fable-social-auth').
   Config: window.FABLE_FIREBASE = {apiKey, projectId} (firebase-config.js), or one the player
   pasted in Settings (localStorage 'fable-firebase-config'). */
(function(root){
'use strict';
const AUTH_KEY='fable-social-auth',CFG_KEY='fable-firebase-config';
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function cfg(){let c=null;try{c=JSON.parse(localStorage.getItem(CFG_KEY)||'null')}catch(e){}c=c&&c.apiKey&&c.projectId?c:(root.FABLE_FIREBASE&&root.FABLE_FIREBASE.apiKey&&root.FABLE_FIREBASE.projectId?root.FABLE_FIREBASE:null);return c}
function hosts(c){if(c.emulator){const e=c.emulator.replace(/\/$/,'');return{auth:e.replace(/:\d+$/,':'+(c.authPort||9099))+'/identitytoolkit.googleapis.com',token:e.replace(/:\d+$/,':'+(c.authPort||9099))+'/securetoken.googleapis.com',fs:e}}
 return{auth:'https://identitytoolkit.googleapis.com',token:'https://securetoken.googleapis.com',fs:'https://firestore.googleapis.com'}}

/* Firestore value encoding: strings, numbers, booleans only (complex data is stored as JSON strings) */
/* text written by other players never carries markup into the page: neither values nor names of fields */
const flat=s=>s.replace(/</g,'\u2039').replace(/>/g,'\u203a').replace(/"/g,'\u201d');
const SF=()=>root.FableSafety||{clean:String,bad:()=>false,name:()=>false,why:()=>'',gate:()=>false,pic:u=>/^data:image\/(jpeg|png|webp);base64,/.test(u)?u:''};
/* ids are chosen by whoever wrote the note, so only plain ones are let in. Words people wrote go through the filter */
const ID=/^[\w.@~-]{1,90}$/,SAY=['name','fromName','text','c'];const ARE=['up','homeName','name','n'];
function mind(o,d=0){if(o&&typeof o==='object'&&d<5)for(const k in o){if(typeof o[k]==='string'){if(ARE.includes(k))o[k]=SF().clean(o[k])}else mind(o[k],d+1)}return o}
function plain(k,v){if(typeof v==='string')return flat(v);if(v&&typeof v==='object'&&!Array.isArray(v))for(const q of Object.keys(v)){const f=flat(q);if(f!==q){v[f]=v[q];delete v[q]}}return v}
function enc(o){const f={};for(const k in o){const v=o[k];if(v==null)continue;f[k]=typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='boolean'?{booleanValue:v}:{stringValue:String(v)}}return{fields:f}}
function dec(d){if(!d||!d.fields)return null;const o={};for(const k in d.fields){const v=d.fields[k];o[k]='integerValue'in v?+v.integerValue:'doubleValue'in v?v.doubleValue:'booleanValue'in v?v.booleanValue:'stringValue'in v?v.stringValue:null}for(const k of SAY)if(typeof o[k]==='string')o[k]=SF().clean(o[k]);if(typeof o.from==='string')o.from=flat(o.from);o._id=d.name.split('/').pop();o._path=d.name.split('/documents/')[1];o._u=Date.parse(d.updateTime)||0;return o}

const Soc={plain,skew:0,_uid:null,/* who you are is known from the saved sign-in before the first request goes out */
 get uid(){if(this._uid)return this._uid;const a=this._auth(),c=cfg();return a&&c&&a.pid===c.projectId?a.uid:null},set uid(v){this._uid=v},ready:false,err:'',
 configured(){return!!cfg()},
 config(){return cfg()},
 setConfig(c){if(!c){localStorage.removeItem(CFG_KEY);return}localStorage.setItem(CFG_KEY,JSON.stringify(c));this.reset()},
 reset(){this.uid=null;this.ready=false;this._a=null},
 _auth(){try{return JSON.parse(localStorage.getItem(AUTH_KEY)||'null')}catch(e){return null}},
 _token(){return this._tk||(this._tk=this._sign().finally(()=>{this._tk=null}))},
 async _sign(){const c=cfg();if(!c)throw new Error('Social is not set up yet');const H=hosts(c);let a=this._auth();
  if(a&&a.pid!==c.projectId)a=null;
  if(a&&a.exp>Date.now()+60000){this.uid=a.uid;return a.id}
  if(a&&a.rt){const r=await fetch(`${H.token}/v1/token?key=${encodeURIComponent(c.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.rt)});
   if(r.ok){const j=await r.json();a={uid:j.user_id,id:j.id_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,pid:c.projectId};localStorage.setItem(AUTH_KEY,JSON.stringify(a));this.uid=a.uid;return a.id}}
  const r=await fetch(`${H.auth}/v1/accounts:signUp?key=${encodeURIComponent(c.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
  if(!r.ok){const t=await r.text();throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(t)?'Turn on Anonymous sign-in in Firebase (Authentication, Sign-in method).':/API_KEY|key/i.test(t)?'The Firebase API key looks wrong.':'Could not sign in ('+r.status+')')}
  const j=await r.json();a={uid:j.localId,id:j.idToken,rt:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000,pid:c.projectId};localStorage.setItem(AUTH_KEY,JSON.stringify(a));this.uid=a.uid;return a.id},
 async _fs(method,path,body,query){const c=cfg(),H=hosts(c),tok=await this._token();const base=`${H.fs}/v1/projects/${c.projectId}/databases/(default)/documents`;
  const r=await fetch(base+(path?'/'+path:'')+(query||''),{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:body?JSON.stringify(body):undefined});
  if(r.status===404&&method==='GET')return null;
  if(!r.ok){const t=await r.text();const e=new Error(r.status===403?'Firebase refused that (check the security rules are published).':r.status===409?'exists':'Firebase error '+r.status);e.status=r.status;e.body=t;throw e}
  return r.status===204?null:r.json()},
 async get(path){return dec(await this._fs('GET',path))},
 async set(path,data){return dec(await this._fs('PATCH',path,enc(data)))},
 async add(col,data){return dec(await this._fs('POST',col,enc(data)))},
 async create(col,id,data){return dec(await this._fs('POST',col,enc(data),'?documentId='+encodeURIComponent(id)))},
 async del(path){await this._fs('DELETE',path)},
 async list(col,order,limit){const parts=col.split('/');const coll=parts.pop();const parent=parts.join('/');
  const q={structuredQuery:{from:[{collectionId:coll}],limit:limit||50}};if(order)q.structuredQuery.orderBy=[{field:{fieldPath:order},direction:'DESCENDING'}];
  const res=await this._fs('POST',(parent?parent+':runQuery':':runQuery').replace(/^\//,''),q);return(res||[]).filter(x=>x.document).map(x=>dec(x.document)).filter(x=>x&&ID.test(x._id)&&(x.from==null||ID.test(x.from)))},

 /* ---- game-level calls ---- */
 newCode(){let s='';const a=new Uint32Array(6);(root.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*1e9);a.forEach(v=>s+=ALPHA[v%ALPHA.length]);return s},
 /* sign in and make sure this player has a profile and a friend code; returns {uid, code} */
 async hello(name,wantCode){await this._token();let me=await this.get('players/'+this.uid);let code=me&&me.code;
  if(!code){for(let i=0;i<6&&!code;i++){const c=wantCode&&i===0?wantCode:this.newCode();try{await this.create('codes',c,{uid:this.uid});code=c}catch(e){if(e.message!=='exists')throw e}}
   if(!code)throw new Error('Could not make a friend code');await this.set('players/'+this.uid,{name,code,t:Date.now(),snap:'{}',lv:1})}
  this.ready=true;return{uid:this.uid,code}},
 async publish(name,code,lv,snap,h){name=SF().clean(name);const s=JSON.stringify(snap);return this.set('players/'+this.uid,{name,code,lv,t:Date.now(),snap:s,h:h||null})},
 /* FableTags live beside the friend codes, one note each. The rules only let a note be made once and never
    changed, so a tag has one owner for good. A second note holds how the tag looks at a glance (t1ff, ti_ff and
    tiff all look like tiff), so nobody can pass as somebody else with a lookalike */
 cleanName(h){return String(h||'').trim().toLowerCase().replace(/^@/,'').replace(/[^a-z0-9_.]/g,'').slice(0,11)},
 looks(h){return this.cleanName(h).replace(/[._]/g,'').replace(/0/g,'o').replace(/[1i]/g,'l').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/9/g,'g').replace(/vv/g,'w').replace(/rn/g,'m')},
 /* names that would sound like they speak for the game */
 staff(h){return/^(fable|admln|moderator|mod$|mods$|support|offlclal|staff|system|helpdesk|devteam)/.test(this.looks(h))},
 _why(k){const e=new Error(k);e.taken=k;return e},
 async tagState(h){if(this.staff(h))return'staff';if(SF().name(h))return'rude';const a=await this.get('codes/@'+h);if(a)return a.uid===this.uid?'mine':'taken';const l=this.looks(h);if(!l)return'taken';const b=await this.get('codes/~'+l);return b&&b.uid!==this.uid?'close':'free'},
 async claim(h){h=this.cleanName(h);if(h.length<3)throw new Error('A FableTag needs at least 3 letters or numbers.');const st=await this.tagState(h);if(st==='mine')return h;if(st!=='free')throw this._why(st);const put=async id=>{try{await this.create('codes',id,{uid:this.uid})}catch(e){if(e.message!=='exists')throw e;const c=await this.get('codes/'+id);if(!c||c.uid!==this.uid)throw this._why(id[0]==='@'?'taken':'close')}};
  await put('~'+this.looks(h));await put('@'+h);return h},
 /* a tag somebody shows is only believed once the register says it's theirs */
 async owns(h,uid){h=this.cleanName(h);if(h.length<3)return'';const k=h+'|'+uid,M=this._own||(this._own={});if(M[k]==null){const c=await this.get('codes/@'+h);M[k]=!!c&&c.uid===uid}return M[k]?h:''},
 /* a FableTag, or one of the older six letter codes */
 async find(q){q=String(q||'').trim();const code=/^[A-Z0-9]{6}$/.test(q),h=this.cleanName(q),name=async()=>{if(h.length<3)return null;const c=await this.get('codes/@'+h);return c?c.uid:null};if(code){const u=await this.findCode(q);if(u)return u}const u=await name();return u||(!code&&q[0]!=='@'?this.findCode(q):null)},
 async findCode(code){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4)return null;const c=await this.get('codes/'+code);return c?c.uid:null},
 async profile(uid){const p=await this.get('players/'+uid);if(!p)return null;try{p.snap=mind(JSON.parse(p.snap||'{}',plain))}catch(e){p.snap={}}return p},
 /* twelve places in line per sender: the rules refuse a thirteenth, so nobody can flood anybody */
 async _slot(col,n,d){const s=Math.floor(Math.random()*n);let last;for(let i=0;i<n;i++){try{return await this.create(col,this.uid+'_'+(s+i)%n,d)}catch(e){last=e;if(e.message!=='exists')throw e}}throw Object.assign(new Error('They haven’t opened your last few yet. Give them a little time.'),{full:1,was:last})},
 async send(uid,kind,data,fromName){await this._token();if(SF().gate('send'))throw new Error('That’s a lot of messages at once. Take a breather and try again soon.');return this._slot(`players/${uid}/inbox`,12,{from:this.uid,fromName:SF().clean(fromName),kind,data:JSON.stringify(data||{}),t:Date.now()})},
 async inbox(){const l=await this.list(`players/${this.uid}/inbox`,'t',50);return l.map(x=>{try{x.data=JSON.parse(x.data||'{}',plain)}catch(e){x.data={}}return x})},
 async clear(id){return this.del(`players/${this.uid}/inbox/${id}`)},
 async note(uid,text,fromName){await this._token();const w=SF().why(text);if(w)throw new Error(w);if(SF().gate('note'))throw new Error('That’s plenty of notes for now. Try again in a while.');try{return await this._slot(`players/${uid}/notes`,5,{from:this.uid,fromName:SF().clean(fromName),text:String(text).slice(0,200),t:Date.now()})}catch(e){if(e.full)e.message='You have five notes here already. Remove one to write another.';throw e}},
 async notes(uid){return this.list(`players/${uid}/notes`,'t',30)},
 async delNote(uid,id){return this.del(`players/${uid}/notes/${id}`)},
 async like(uid,fromName,on){return on?this.set(`players/${uid}/likes/${this.uid}`,{name:fromName,t:Date.now()}):this.del(`players/${uid}/likes/${this.uid}`)},
 async likes(uid){return this.list(`players/${uid}/likes`,'t',300)},
 async post(kind,text,data){const w=SF().why(text);if(w)throw new Error(w);if(SF().gate('post'))throw new Error('That’s plenty of posts for now. Try again in a while.');return this.add(`players/${this.uid}/posts`,{kind,text:String(text).slice(0,200),data:JSON.stringify(data||{}),t:Date.now()})},
 async posts(uid,n){const l=await this.list(`players/${uid}/posts`,'t',n||6);return l.map(x=>{try{x.data=JSON.parse(x.data||'{}',plain)}catch(e){x.data={}}if(x.data&&x.data.img)x.data.img=SF().pic(x.data.img);x.uid=uid;return x})},
 /* blocking works on the server too: they can't open your page, write to you or see you outside */
 async block(uid,on){return on?this.set(`players/${this.uid}/block/${uid}`,{t:Date.now()}):this.del(`players/${this.uid}/block/${uid}`)},
 async report(uid,name,why,text){await this._token();if(SF().gate('report'))throw new Error('That’s plenty of reports for one day. Blocking still works.');return this.set(`reports/${this.uid}_${uid}`,{from:this.uid,about:uid,name:String(name||'').slice(0,18),why:String(why).slice(0,24),text:String(text||'').slice(0,400),t:Date.now()})},
 /* everything this player keeps online, gone. The FableTag stays retired so nobody can take over an old name */
 async wipe(code){await this._token();const me='players/'+this.uid;let n=0;for(let r=0;r<20;r++){let k=0;for(const c of['posts','notes','inbox','likes','block']){for(const x of await this.list(`${me}/${c}`,null,100)){if(c==='posts')for(const q of await this.list(`${me}/posts/${x._id}/reacts`,null,100).catch(()=>[]))await this.del(`${me}/posts/${x._id}/reacts/${q._id}`).catch(()=>{});await this.del(`${me}/${c}/${x._id}`);k++;n++}}if(!k)break}
  if(this.key)await this.liveDel().catch(()=>{});if(code)await this.del('codes/'+code).catch(()=>{});await this.del(me);const c=cfg(),a=this._auth();const r=await fetch(`${hosts(c).auth}/v1/accounts:delete?key=${encodeURIComponent(c.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:a.id})});if(!r.ok)throw new Error('Your things are gone, but the sign-in could not be removed. Try once more.');localStorage.removeItem(AUTH_KEY);this.reset();return n},
 /* where you are right now: a single note under your own page that only you can write, at an address only the friends
    you accepted are told. Firebase stamps every note, so nobody's clock has to be right */
 async liveSet(d){const t0=Date.now(),r=await this.set(`players/${this.uid}/posts/live-${this.key}/reacts/${this.uid}`,d);if(r&&r._u)this.skew=r._u-(t0+Date.now())/2;return r},
 async liveGet(uid,key){const d=await this.get(`players/${uid}/posts/live-${key}/reacts/${uid}`);return d?{d,age:Math.max(0,Date.now()+this.skew-(d._u||0))}:{d:{},age:1e9}},
 async liveDel(){return this.del(`players/${this.uid}/posts/live-${this.key}/reacts/${this.uid}`)},
 async react(uid,pid,emoji,fromName){return emoji?this.set(`players/${uid}/posts/${pid}/reacts/${this.uid}`,{e:emoji,name:fromName,t:Date.now()}):this.del(`players/${uid}/posts/${pid}/reacts/${this.uid}`)},
 async reacts(uid,pid){return this.list(`players/${uid}/posts/${pid}/reacts`,'t',100)}};
root.FableSocial=Soc;if(typeof module!=='undefined')module.exports=Soc;
})(typeof window!=='undefined'?window:globalThis);
