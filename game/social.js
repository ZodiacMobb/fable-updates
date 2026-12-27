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
function plain(k,v){if(typeof v==='string')return flat(v);if(v&&typeof v==='object'&&!Array.isArray(v))for(const q of Object.keys(v)){const f=flat(q);if(f!==q){v[f]=v[q];delete v[q]}}return v}
function enc(o){const f={};for(const k in o){const v=o[k];if(v==null)continue;f[k]=typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='boolean'?{booleanValue:v}:{stringValue:String(v)}}return{fields:f}}
function dec(d){if(!d||!d.fields)return null;const o={};for(const k in d.fields){const v=d.fields[k];o[k]='integerValue'in v?+v.integerValue:'doubleValue'in v?v.doubleValue:'booleanValue'in v?v.booleanValue:'stringValue'in v?v.stringValue:null}o._id=d.name.split('/').pop();o._path=d.name.split('/documents/')[1];return o}

const Soc={_uid:null,/* who you are is known from the saved sign-in before the first request goes out */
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
  const res=await this._fs('POST',(parent?parent+':runQuery':':runQuery').replace(/^\//,''),q);return(res||[]).filter(x=>x.document).map(x=>dec(x.document))},

 /* ---- game-level calls ---- */
 newCode(){let s='';const a=new Uint32Array(6);(root.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*1e9);a.forEach(v=>s+=ALPHA[v%ALPHA.length]);return s},
 /* sign in and make sure this player has a profile and a friend code; returns {uid, code} */
 async hello(name,wantCode){await this._token();let me=await this.get('players/'+this.uid);let code=me&&me.code;
  if(!code){for(let i=0;i<6&&!code;i++){const c=wantCode&&i===0?wantCode:this.newCode();try{await this.create('codes',c,{uid:this.uid});code=c}catch(e){if(e.message!=='exists')throw e}}
   if(!code)throw new Error('Could not make a friend code');await this.set('players/'+this.uid,{name,code,t:Date.now(),snap:'{}',lv:1})}
  this.ready=true;return{uid:this.uid,code}},
 async publish(name,code,lv,snap){const s=JSON.stringify(snap);return this.set('players/'+this.uid,{name,code,lv,t:Date.now(),snap:s})},
 async findCode(code){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4)return null;const c=await this.get('codes/'+code);return c?c.uid:null},
 async profile(uid){const p=await this.get('players/'+uid);if(!p)return null;try{p.snap=JSON.parse(p.snap||'{}',plain)}catch(e){p.snap={}}return p},
 async send(uid,kind,data,fromName){return this.add(`players/${uid}/inbox`,{from:this.uid,fromName,kind,data:JSON.stringify(data||{}),t:Date.now()})},
 async inbox(){const l=await this.list(`players/${this.uid}/inbox`,'t',50);return l.map(x=>{try{x.data=JSON.parse(x.data||'{}',plain)}catch(e){x.data={}}return x})},
 async clear(id){return this.del(`players/${this.uid}/inbox/${id}`)},
 async note(uid,text,fromName){return this.add(`players/${uid}/notes`,{from:this.uid,fromName,text:String(text).slice(0,200),t:Date.now()})},
 async notes(uid){return this.list(`players/${uid}/notes`,'t',30)},
 async delNote(uid,id){return this.del(`players/${uid}/notes/${id}`)},
 async like(uid,fromName,on){return on?this.set(`players/${uid}/likes/${this.uid}`,{name:fromName,t:Date.now()}):this.del(`players/${uid}/likes/${this.uid}`)},
 async likes(uid){return this.list(`players/${uid}/likes`,'t',300)},
 async post(kind,text,data){return this.add(`players/${this.uid}/posts`,{kind,text:String(text).slice(0,200),data:JSON.stringify(data||{}),t:Date.now()})},
 async posts(uid,n){const l=await this.list(`players/${uid}/posts`,'t',n||6);return l.map(x=>{try{x.data=JSON.parse(x.data||'{}',plain)}catch(e){x.data={}}x.uid=uid;return x})},
 async react(uid,pid,emoji,fromName){return emoji?this.set(`players/${uid}/posts/${pid}/reacts/${this.uid}`,{e:emoji,name:fromName,t:Date.now()}):this.del(`players/${uid}/posts/${pid}/reacts/${this.uid}`)},
 async reacts(uid,pid){return this.list(`players/${uid}/posts/${pid}/reacts`,'t',100)}};
root.FableSocial=Soc;if(typeof module!=='undefined')module.exports=Soc;
})(typeof window!=='undefined'?window:globalThis);
