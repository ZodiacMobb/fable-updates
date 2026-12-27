/* Chapters storyteller: turns a life into prompts for the local AI (PC app only) and checks every
   answer before the game uses it. Rules and clamping live in lifesim.js; this file only writes
   prompts, filters text and keeps one request running at a time. No network: the model runs in
   the desktop app's main process (desktop/app/ai.js). */
(function(root){
'use strict';
const D=()=>root.fableDesktop&&root.fableDesktop.ai;
const LS=()=>root.LifeSim;

const ST=['health','happy','smarts','social'];
const EFF={type:'object',properties:{health:{type:'integer'},happy:{type:'integer'},smarts:{type:'integer'},social:{type:'integer'},money:{type:'integer'}},required:['health','happy','smarts','social','money']};
const SCHEMA={
  event:{type:'object',properties:{text:{type:'string',maxLength:240},choices:{type:'array',minItems:2,maxItems:3,items:{type:'object',
    properties:{label:{type:'string',maxLength:70},result:{type:'string',maxLength:200},effects:EFF,person:{type:'string',maxLength:40},closeness:{type:'integer'}},
    required:['label','result','effects','person','closeness']}}},required:['text','choices']},
  year:{type:'object',properties:{story:{type:'string',maxLength:300}},required:['story']},
  talk:{type:'object',properties:{reply:{type:'string',maxLength:260},closeness:{type:'integer'}},required:['reply','closeness']},
  town:{type:'object',properties:{reply:{type:'string',maxLength:240},closeness:{type:'integer'}},required:['reply','closeness']},
  any:{type:'object',properties:{allowed:{type:'boolean'},result:{type:'string',maxLength:300},effects:EFF,person:{type:'string',maxLength:40},closeness:{type:'integer'},major:{type:'boolean'}},
    required:['allowed','result','effects','person','closeness','major']},
  life:{type:'object',properties:{story:{type:'string',maxLength:900}},required:['story']}
};

const RULES=`Keep everything family-friendly (PG-13): no sexual content, no graphic violence or gore, no drugs, no self-harm, no slurs, no real brands or real famous people. Be warm, specific and a little funny, never preachy. Everything you write is original.`;
const SYS={
  event:`You are the storyteller of "Chapters", a cozy life-simulation game. Write ONE new, original life event for the player, addressed as "you" in second person present tense.
Event: 1-2 short sentences that fit the character's age, place and life right now. Use the names of people in their life when it fits.
Choices: 2 or 3 meaningfully different options with trade-offs. Labels are short actions starting with a verb (max 6 words). Each result is one sentence in second person saying what happens.
Effects: integers from -10 to 10 for health, happy, smarts, social. money is in Fabs (ƒ), the local currency, and usually 0; keep it small and realistic for their age and income. person is the full name of someone from their life the choice involves, or "". closeness is -10 to 10 for how that person feels about it, or 0.
Do not repeat events from their recent history. ${RULES}
Example: {"text":"Your neighbor's dog keeps escaping into your yard and digging up the tomatoes.","choices":[{"label":"Return the dog politely","result":"Your neighbor thanks you with a pie and finally fixes the fence.","effects":{"health":0,"happy":3,"smarts":0,"social":4,"money":0},"person":"","closeness":0},{"label":"Build a better fence","result":"It costs you, but the tomatoes survive.","effects":{"health":2,"happy":2,"smarts":1,"social":0,"money":-300},"person":"","closeness":0}]}`,
  year:`You write the diary of a character in "Chapters", a cozy life-simulation game. Summarize the year they just lived in exactly 2 short sentences (at most 35 words in total), always in second person ("You ..."), past tense, warm and specific, using only what happened. Mention one small sensory detail. Never use "I" or "my". ${RULES}`,
  talk:`You play a character in "Chapters", a cozy life-simulation game, talking with the player. Stay in character: speak as the person described, in first person, 1-3 short sentences, matching their age, relationship and how close they are to the player. Never mention being an AI or a game. closeness is -4 to 4: how this message makes you feel about the player. ${RULES}`,
  town:`You play a neighbor on a lively little shopping street in a cozy life-simulation game, chatting face to face with the player. Stay in character, first person, 1-2 short natural sentences, with a mood and an opinion of your own. React to exactly what they said; bring up your day or your memories only when it fits. Never mention being an AI or a game. closeness is -4 to 4: how this makes you feel about the player. Rude messages can hurt you. ${RULES}`,
  any:`You are the game master of "Chapters", a cozy life-simulation game. The player typed something they want to try this year. Decide what happens, realistically for their age, money, health and situation.
Most reasonable wishes are allowed, with mixed results. allowed=false only if it is impossible right now (too young, can't afford it, makes no sense) or not family-friendly; then result kindly says why in one sentence and effects are all 0.
Otherwise result is 1-2 sentences in second person past tense, with believable ups and downs (not always success). Effects: integers from -12 to 12 for health, happy, smarts, social; money in Fabs (negative for costs, realistic for their means). person is the full name of someone from their life involved, or "". closeness -10 to 10 or 0. major=true only for life-changing moments. ${RULES}`,
  life:`You write the closing page of a life in "Chapters", a cozy life-simulation game: a short, heartfelt life story of 4-5 flowing sentences (under 110 words) in third person past tense, using the facts given and the right pronoun. No headings or labels. Celebrate small things, be honest about hard times, end on a gentle note. ${RULES}`
};

/* very small safety net on top of the prompt rules */
const BAD=/\b(sex|sexy|nude|naked|porn|rape|kill yourself|suicide|cocaine|heroin|meth|fuck|shit|bitch|cunt|nigg|fag|retard|gore|behead)\w*/i;
const clean=t=>String(t==null?'':t).replace(/[\u0000-\u001f]+/g,' ').replace(/[\[\]{}<>]/g,'').replace(/\s+/g,' ').trim().replace(/^[a-z]/,c=>c.toUpperCase());
const okText=t=>t&&t.length>2&&!BAD.test(t);
/* end on a whole sentence when the model ran long */
function whole(t,max){t=clean(t);if(t.length>max)t=t.slice(0,max);const m=t.match(/^[\s\S]*[.!?…"”)](?=\s|$)/);return m&&m[0].length>=Math.min(40,t.length*.4)?m[0]:t.replace(/[,;:\s]+\S*$/,'')+'.'}

function words(v){return v>=85?'excellent':v>=65?'good':v>=40?'okay':v>=20?'poor':'terrible'}
function rel(p){return({mother:'mother',father:'father',sibling:'sibling',friend:'friend',partner:'partner',spouse:'spouse',child:'child'})[p.k]||p.k}
function close(b){return b>=80?'very close':b>=60?'close':b>=40?'okay':b>=20?'distant':'strained'}

/* the life, described for the model */
function ctxOf(s,extra){const L=LS();const g=['woman','man','non-binary person'][s.gender]||'person';
  const ppl=s.people.filter(p=>p.alive&&p.k!=='ex'&&p.k!=='old friend').slice(0,9).map(p=>`${p.n} (${rel(p)}, ${p.age}, ${close(p.bond)})`).join('; ')||'no one close';
  const recent=s.log.filter(l=>!l.ai).slice(-8).map(l=>`Age ${l.a}: ${l.t}`).join('\n');
  const mem=(s.aiMem||[]).slice(-8).join('\n');
  const job=s.job?(s.job.retired?'retired':`${L.jobTitle(s.job)} earning ${L.money(s.job.sal)} a year`):(s.age<18?'no job':'no job');
  return `Name: ${s.name}, a ${s.age}-year-old ${g} (${L.stage(s).toLowerCase()}).
Grew up: ${L.BACKGROUNDS[s.bg].n}, ${L.WEALTH[s.wealth].n.toLowerCase()} family. Traits: ${s.traits.map(t=>L.TRAITS[t].n.toLowerCase()).join(', ')}.
Education: ${L.eduLabel(s)}. Work: ${job}. Home: ${s.home==='parents'?'lives with family':s.home==='own'?'owns a house':'rents'}.
Money: ${L.money(s.money)} in Fabs${s.debt?`, ${L.money(s.debt)} debt`:''}. Health ${words(s.st.health)}, happiness ${words(s.st.happy)}, smarts ${words(s.st.smarts)}, social life ${words(s.st.social)}.${s.conds.length?' Health issues: '+s.conds.map(c=>c.n).join(', ')+'.':''}
People: ${ppl}.
Recent history:
${recent||'(just born)'}${mem?`\nChoices they made earlier:\n${mem}`:''}${extra?'\n'+extra:''}`}

function fx(e,lim){const o={};for(const k of ST)o[k]=Math.max(-lim,Math.min(lim,Math.round(+((e||{})[k])||0)));o.money=Math.round(+((e||{}).money)||0);return o}

const CA={on:false,st:'off',pct:0,err:'',gpu:'',busy:0,pre:null,hooks:[]};
function emit(){for(const f of CA.hooks)try{f(CA)}catch(e){}}
CA.listen=f=>CA.hooks.push(f);
CA.avail=()=>!!D();
CA.ready=()=>CA.avail()&&(CA.st==='ready'||CA.st==='loaded'||CA.st==='loading');
function take(st){if(!st)return;CA.st=st.state;CA.pct=st.pct||0;CA.err=st.err||'';if(st.gpu)CA.gpu=st.gpu;emit()}
CA.refresh=async()=>{if(!D())return CA;try{take(await D().status())}catch(e){}return CA};
CA.download=async()=>{if(!D())return;take(await D().download())};
CA.cancel=()=>D()&&D().cancel();
CA.remove=async()=>{if(!D())return;CA.pre=null;take(await D().remove())};
CA.release=()=>{if(D())D().release().catch(()=>{})};
if(D()&&D().onProgress)D().onProgress(take);

async function ask(kind,prompt,opt){if(!D())return null;CA.busy++;emit();
  try{const lim=kind==='talk'?15e3:0,g=D().gen(Object.assign({system:SYS[kind],prompt,schema:SCHEMA[kind],pri:kind==='year'||opt&&opt.bg?1:0,key:kind==='year'?'year':opt&&opt.bg?'pre':undefined,maxTokens:kind==='life'?420:kind==='event'?380:kind==='year'?190:240,temperature:kind==='event'||kind==='any'?.9:.75},opt||{}));const r=lim?await Promise.race([g,new Promise(f=>setTimeout(()=>f(null),lim))]):await g;
    if(!r||!r.ok){if(r&&r.err)CA.err=r.err;return null}return r.json||null}
  catch(e){CA.err=String(e&&e.message||e);return null}finally{CA.busy--;CA.refresh()}}

/* ----- the five kinds of writing ----- */
CA.event=async(s,bg)=>{const j=await ask('event',ctxOf(s)+'\nWrite one new event as JSON.',bg?{bg:1}:null);if(!j)return null;
  const text=whole(j.text,260);if(!okText(text))return null;
  const ch=(j.choices||[]).map(c=>({label:clean(c.label).replace(/[.!]$/,''),result:whole(c.result,220),effects:fx(c.effects,10),person:clean(c.person),closeness:Math.round(+c.closeness||0),memory:clean(c.label)}))
    .filter(c=>okText(c.label)&&okText(c.result));
  if(ch.length<2)return null;return{text,choices:ch.slice(0,3),age:s.age}};
CA.year=async(s,age,lines)=>{const j=await ask('year',ctxOf(s,`The year at age ${age} included:\n${(lines||[]).join('\n')||'a quiet year'}`)+'\nWrite the 2-sentence diary entry as JSON.');
  const t=j&&whole(j.story,300);return okText(t)&&!/\b(I|my|me)\b/.test(t)?t:null};
CA.talk=async(s,p,hist,msg)=>{const first=p.n.split(' ')[0];
  const convo=(hist||[]).slice(-6).map(m=>`${m.me?s.name.split(' ')[0]:first}: ${m.t}`).join('\n');
  const j=await ask('talk',`You are ${p.n}, the player's ${rel(p)}, age ${p.age}. You feel ${close(p.bond)} to them.\nAbout the player:\n${ctxOf(s)}\n\nConversation so far:\n${convo||'(none)'}\n${s.name.split(' ')[0]}: ${msg}\nReply as ${first} in JSON.`);
  if(!j)return null;const t=whole(j.reply,280);if(!okText(t))return null;return{reply:t,closeness:Math.max(-4,Math.min(4,Math.round(+j.closeness||0)))}};
CA.town=async(w,hist,msg)=>{msg=clean(msg).slice(0,140);if(!msg)return null;if(BAD.test(msg))return{reply:"Hey. That's not how we talk on this street.",closeness:-3};
  const j=await ask('town',`You are ${w.name}: ${w.kind}. You love ${w.hobby} and dream of: ${w.dream}. Your mood right now: ${w.mood}. The player is ${w.you}; to you they are: ${w.feel}.${w.friends?` Your friends on the street: ${w.friends}.`:''}${w.did?` Lately you: ${w.did}.`:''}${w.mem&&w.mem.length?` You remember about them: ${w.mem.join(' ')}`:''}

Conversation so far:
${(hist||[]).slice(-6).map(m=>`${m.me?w.you:w.name}: ${m.t}`).join('\n')||'(none)'}
${w.you}: ${msg}
Reply as ${w.name} in JSON.`);
  if(!j)return null;const t=whole(j.reply,240);if(!okText(t))return null;return{reply:t,closeness:Math.max(-4,Math.min(4,Math.round(+j.closeness||0)))}};
CA.any=async(s,what)=>{what=clean(what).slice(0,140);if(!what)return null;
  if(BAD.test(what))return{allowed:false,result:"That's not something you can do in this story.",effects:fx({},0),person:'',closeness:0,major:false};
  const cap=LS().aiMoneyCap(s);
  const j=await ask('any',ctxOf(s,`Most money one action can cost or earn: ${LS().money(cap)}.`)+`\nThe player wants to: "${what}"\nDecide what happens, as JSON.`);
  if(!j)return null;const t=whole(j.result,320);if(!okText(t))return null;
  return{allowed:!!j.allowed,result:t,effects:j.allowed?fx(j.effects,12):fx({},0),person:clean(j.person),closeness:Math.round(+j.closeness||0),major:!!j.major,memory:`tried to ${what}`}};
CA.life=async(s,sum)=>{const pr=['she','he','they'][s.gender]||'they';const facts=`Facts (do not list them, weave them into the story): ${s.name} (pronoun: ${pr}) lived to ${sum.age} and died from ${sum.cause}. Schooling: ${sum.edu}. Work: ${sum.job}. ${sum.spouse?'Married to '+sum.spouse+'. ':''}${sum.kids?sum.kids+' children.':'No children.'} Mostly ${sum.avgHappy>=70?'happy':sum.avgHappy>=45?'content':'struggling'}. Highlights: ${sum.highlights.join(', ')||'quiet, ordinary joys'}.
Big moments:\n${sum.major.map(l=>`Age ${l.a}: ${l.t}`).join('\n')}${(s.aiMem||[]).length?'\nChoices:\n'+s.aiMem.slice(-8).join('\n'):''}`;
  const j=await ask('life',facts+'\nWrite the life story as JSON.');const t=j&&whole(j.story,900);return okText(t)?t:null};

/* write the next event ahead of time, so turning the page doesn't wait */
CA.prefetch=s=>{if(!CA.ready()||!s||!s.alive)return;if(CA.pre&&(CA.pre.age===s.age||CA.pre.p))return;
  const P={age:s.age,p:null,ev:null};CA.pre=P;P.p=CA.event(s,1).then(ev=>{P.ev=ev;P.p=null;if(!ev&&CA.pre===P)CA.pre=null;emit();return ev})};
CA.keep=(s,ev)=>{if(ev)CA.pre={age:s.age,p:null,ev}};
CA.takePre=age=>{const P=CA.pre;if(P&&P.ev&&P.age===age-1){CA.pre=null;return P.ev}return null};

root.ChaptersAI=CA;
})(typeof window!=='undefined'?window:globalThis);
