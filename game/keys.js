/* HouseKeys: how a home stays shut until somebody has the key. No page and no 3D in here.
   A home on "keys only" is shared scrambled (AES-GCM). The house key is the only thing that opens it, and it is never on
   the public page: a lent key goes to one friend's private inbox, and the key under the rock lies in a box that only the
   owner's six digit code opens. Changing the locks makes a new key, so every old one stops fitting. */
(function(root){'use strict';
const C=root.crypto,ok=()=>!!(C&&C.subtle&&C.getRandomValues),R=n=>C.getRandomValues(new Uint8Array(n)),TURNS=250000;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const B=/^[A-Za-z0-9+/]+={0,2}$/,str=(s,max)=>typeof s==='string'&&s.length<=max&&B.test(s);
const aes=(k,u)=>C.subtle.importKey('raw',un(k),'AES-GCM',false,u);
const seal=async(k,text)=>{const i=R(12),c=await C.subtle.encrypt({name:'AES-GCM',iv:i},await aes(k,['encrypt']),new TextEncoder().encode(text));return{i:b64(i),c:b64(new Uint8Array(c))}};
const open=async(k,b)=>{try{if(!str(k,60)||!b||!str(b.i,40)||!str(b.c,260000))return null;return new TextDecoder().decode(await C.subtle.decrypt({name:'AES-GCM',iv:un(b.i)},await aes(k,['decrypt']),un(b.c)))}catch(e){return null}};
const stretch=async(code,salt)=>b64(new Uint8Array(await C.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:TURNS},await C.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),256)));
const code=s=>String(s||'').replace(/\D/g,'').slice(0,6);
root.HouseKeys={ok,make:()=>b64(R(32)),code,newCode(){let s='';while(s.length<6){const v=R(1)[0];if(v<250)s+=v%10}return s},seal,open,
 /* the box under the rock */
 async box(k,c){const s=R(16);return Object.assign({s:b64(s)},await seal(await stretch(code(c),s),k))},
 async tryBox(b,c){c=code(c);if(c.length!==6||!b||!str(b.s,40))return null;const k=await open(await stretch(c,un(b.s)),b);return str(k,60)?k:null},
 /* what came from somebody else's page, or null */
 read(l){if(!l||typeof l!=='object'||!str(l.i,40)||!str(l.c,260000))return null;const r=l.r&&typeof l.r==='object'&&str(l.r.s,40)&&str(l.r.i,40)&&str(l.r.c,200)?{s:l.r.s,i:l.r.i,c:l.r.c}:null;return{i:l.i,c:l.c,r}},isKey:k=>str(k,60)};
})(typeof window!=='undefined'?window:globalThis);
