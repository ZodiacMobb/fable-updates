/* FableSafety: keeps shared text kind and private things private. No page code and no network here.
   clean(t)  other people's words with rude ones starred out     bad(t)  is there anything rude or cruel in it
   priv(t)   'phone' | 'email' | 'link' | '' : things nobody should post where others can read them
   why(t)    what to tell the writer, or ''                       name(t) for tags and names: hidden words count too
   gate(k)   true when this device has done k too often lately    pic(u)  a picture only if it's really a picture */
(function(root){
'use strict';
const dec=s=>{try{const b=typeof atob==='function'?atob(s):Buffer.from(s,'base64').toString('binary');return decodeURIComponent(escape(b)).split('|')}catch(e){return[]}};
const F=root.FABLE_WORDS||['',''],W=new Set,P=[];for(const w of dec(F[0]))if(w){if(/[ -]/.test(w))P.push(w.replace(/-/g,' '));else W.add(w)}
const HURT=dec(F[1]).filter(Boolean);
const L={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i','€':'e'};
const flat=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g,'');
const leet=s=>s.replace(/[013457 8@$!€]/g,c=>L[c]||c);
const squeeze=s=>s.replace(/(.)\1{2,}/g,'$1$1');
/* "fuuuck", "f.u.c.k" and "sh1t" are the word; "Scunthorpe" and "classic" are not */
function rude(tok){const a=flat(tok);const tries=new Set;for(const v of[a,leet(a)]){const q=v.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');for(const z of[q,squeeze(q),q.replace(/(.)\1+/g,'$1'),q.replace(/[^\p{L}\p{N}]/gu,'')]){tries.add(z);if(z.length>4&&/s$/.test(z))tries.add(z.slice(0,-1))}}for(const z of tries)if(z.length>2&&W.has(z))return true;return false}
const soft=s=>' '+leet(flat(s)).replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
/* single letters spread out: "f u c k" */
const spread=/(?:^|[^\p{L}\p{N}])((?:[\p{L}\p{N}@$!][\s._*-]+){2,}[\p{L}\p{N}@$!])(?![\p{L}\p{N}])/gu;
const stars=s=>s.replace(/[^\s]/gu,'*');
function clean(t){let s=String(t==null?'':t);if(!s)return s;const q=soft(s);if(HURT.some(h=>q.includes(' '+h+' ')))return'[hidden by the word filter]';
 s=s.replace(spread,(m,g)=>W.has(leet(flat(g)).replace(/[^\p{L}\p{N}]/gu,''))?m.replace(g,stars(g)):m).replace(/[^\s]+/gu,w=>rude(w)?stars(w):w);
 for(const p of P)if(q.includes(' '+p+' ')){const re=new RegExp(p.split(' ').map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s_.-]+'),'giu');s=s.replace(re,stars)}
 return s}
const bad=t=>clean(t)!==String(t==null?'':t);
/* names have no spaces to split on, so look inside them, but only for words too long to be there by accident */
const LONG=[...W].filter(w=>w.length>4&&/^[a-z]+$/.test(w)).concat(['fuck','cunt','shit','kkk']);
const SAFE=/scunthorpe|shitake|shiitake|sussex|essex|dickens|cockatoo|cocktail|peacock|hancock|therapist|grape|raccoon|tycoon/g;
function name(t){if(bad(t))return true;const q=leet(flat(t)).replace(/[^a-z]/g,'').replace(SAFE,''),z=q.replace(/(.)\1+/g,'$1');return LONG.some(w=>q.includes(w)||z.includes(w))}
function priv(t){const s=String(t||'');if(/[\w.+-]+\s?(?:@|\(at\)|\[at\])\s?[\w-]+\s?(?:\.|\(dot\)|\[dot\])\s?[a-z]{2,}/i.test(s))return'email';if(/(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|gg|io|co|me|ly|ru|xyz|info)\b/i.test(s))return'link';
 for(const m of s.match(/\+?\d[\d\s().-]{7,}\d/g)||[]){const n=m.replace(/\D/g,'').length;if(n>=9&&n<=15)return'phone'}return''}
const WHY={email:'Leave out email addresses. Friends can add you by your FableTag.',phone:'Leave out phone numbers. Anyone who visits could read it.',link:'Links can’t be shared here. They’re the easiest way to trick somebody.'};
function why(t){return WHY[priv(t)]||(bad(t)?'That has a word that can’t be shared. Try saying it another way.':'')}
/* how often this device may do something: [how many, in how many minutes] */
const LIM={note:[8,30],ask:[12,60],post:[10,60],report:[10,1440],say:[14,1],send:[60,60]},H={};
function gate(k,now=Date.now()){const l=LIM[k];if(!l)return false;const a=(H[k]=(H[k]||[]).filter(x=>now-x<l[1]*6e4));if(a.length>=l[0])return true;a.push(now);return false}
/* a friend's picture is only shown when it came with the message: never fetched from an address of their choosing */
const pic=u=>typeof u==='string'&&u.length<6e5&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(u)?u:'';
const S={on:true,clean:t=>S.on?clean(t):String(t==null?'':t),bad,name,priv,why,gate,pic,_clean:clean};root.FableSafety=S;if(typeof module!=='undefined')module.exports=S;
})(typeof window!=='undefined'?window:globalThis);
