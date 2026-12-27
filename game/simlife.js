/* ================= SimLife: the rest of a life =================
   Traits, feelings, twelve skills with things to make, weather and seasons, reputation, parties, clubs, trips, cars, outfits, generations.
   Only rules and words live here: no screen, no money. game.js draws it and pays. Everything is our own; test it with tools/simlife-test.js.
   Saved in S.sim. Nothing here ever takes money or progress away, and nothing runs out. */
(function(root){'use strict';
const hs=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
const pick=(a,r)=>a[Math.floor((r==null?Math.random():r)*a.length)%a.length],cl=(a,b,v)=>Math.max(a,Math.min(b,v));

/* ---- who you are: pick three. sk = learns this faster, fe = what they often feel, need = drains slower, pay = earns more ---- */
const TRAITS={
 book:['Bookish','Would rather finish the chapter',{sk:['write','code'],pay:.01}],
 bold:['Bold','Talks first, thinks on the way home',{fe:'confident',sk:['dance']},'shy'],
 shy:['Quiet','A few close people, no small talk',{need:'social',sk:['craft','code']},'bold'],
 neat:['Neat','Has a drawer for the drawers',{fe:'focused',sk:['craft']},'messy'],
 messy:['Creative mess','Knows exactly where everything is, somehow',{fe:'inspired',sk:['paint']},'neat'],
 early:['Early bird','Up before the bakery',{need:'energy',sk:['garden','fit']},'owl'],
 owl:['Night owl','Best ideas come after midnight',{need:'energy',sk:['music','write']},'early'],
 foodie:['Foodie','Plans lunch during breakfast',{need:'hunger',pay:.01,sk:['garden']}],
 green:['Green thumb','Talks to plants. They answer',{sk:['garden','fish'],fe:'cozy'}],
 gym:['Always moving','Takes the stairs on purpose',{sk:['fit','dance'],fe:'energized'},'homey'],
 homey:['Homebody','The couch has a dent. It is theirs',{need:'fun',fe:'cozy',sk:['style']},'gym'],
 hustle:['Hustler','Always has a second thing going',{pay:.03}],
 joke:['Class clown','Will do anything for the laugh',{fe:'playful',need:'fun'},'serious'],
 serious:['All business','Reads the whole contract',{fe:'focused',pay:.02},'joke'],
 heart:['Big heart','Remembers your birthday',{need:'social',fe:'happy'}],
 dream:['Dreamer','Looks out of windows for a living',{fe:'inspired',sk:['photo','music']}],
 stylish:['Stylish','Has an outfit for this',{sk:['style','photo'],fe:'confident'}],
 romantic:['Romantic','Cries at weddings, and at ads',{fe:'flirty',sk:['music','write']}]};

/* ---- feelings: [name, good?, skills it helps, one line] ---- */
const FEEL={
 happy:['Happy',1,['garden','dance'],'Everything is a little easier today.'],
 inspired:['Inspired',1,['paint','music','write'],'Make something before it wears off.'],
 focused:['Focused',1,['code','craft','fish'],'Phone face down. Let’s go.'],
 playful:['Playful',1,['photo','dance'],'Nothing is that serious.'],
 confident:['Confident',1,['style','music'],'Walk in like it is yours.'],
 flirty:['Flirty',1,['write','dance'],'Somebody is getting a compliment.'],
 energized:['Energized',1,['fit','dance'],'Too much energy to sit down.'],
 cozy:['Cozy',1,['craft','style','garden'],'Blanket weather, inside and out.'],
 fine:['Doing fine',1,[],'No complaints.'],
 tired:['Tired',0,[],'A nap would fix about half of this.'],
 hungry:['Hungry',0,[],'It is hard to be deep on an empty stomach.'],
 lonely:['Lonely',0,['write'],'Sad songs are writing themselves.'],
 bored:['Bored',0,['craft'],'Something, anything, please.'],
 stressed:['Stressed',0,['fit'],'Run it off, or sleep on it.'],
 embarrassed:['Embarrassed',0,[],'Nobody else remembers it. Probably.']};

/* ---- skills: name, what practice is called, and what you can make: [name, level, worth] ---- */
const SKILLS={
 paint:['Painting','Sketch for a while',[['Fridge drawing',1,3],['Small landscape',2,6],['Portrait of a neighbor',4,11],['Big city canvas',6,18],['Mural design',8,28],['Gallery piece',10,42]]],
 music:['Music','Run scales',[['Eight-bar loop',1,3],['Love song',2,6],['Block party beat',4,11],['Theme for a restaurant',6,18],['Full record',8,28],['Song everybody knows',10,42]]],
 write:['Writing','Fill a page',[['Poem',1,3],['Short story',2,6],['Food column',4,11],['Mystery novel',6,18],['Family history',8,28],['The big one',10,42]]],
 garden:['Gardening','Pull weeds',[['Bunch of herbs',1,3],['Basket of tomatoes',2,6],['Prize pumpkin',4,11],['Rose bouquet',6,18],['Bonsai',8,28],['Moonflower',10,42]]],
 fish:['Fishing','Practice your cast',[['Bluegill',1,3],['Striped bass',2,6],['River trout',4,11],['Old boot with a story',5,14],['Giant catfish',7,24],['The one that got away',10,42]]],
 photo:['Photography','Walk with a camera',[['Pigeon portrait',1,3],['Street corner at noon',2,6],['Neon in the rain',4,11],['Rooftop at sunset',6,18],['Magazine cover',8,28],['Photo of the year',10,42]]],
 dance:['Dance','Drill the basics',[['Kitchen two-step',1,3],['Eight counts',2,6],['Subway routine',4,11],['Stage solo',6,18],['Full show',8,28],['Move with your name on it',10,42]]],
 code:['Coding','Fix one small bug',[['Tip calculator',1,3],['Menu website',2,6],['Table booking app',4,11],['Tiny video game',6,18],['Robot waiter brain',8,28],['App the whole block uses',10,42]]],
 craft:['Woodworking','Sand something',[['Spoon',1,3],['Birdhouse',2,6],['Step stool',4,11],['Rocking chair',6,18],['Bookshelf with a secret',8,28],['Heirloom table',10,42]]],
 style:['Sewing','Hem something',[['Tote bag',1,3],['Apron',2,6],['Patchwork jacket',4,11],['Two-piece set',6,18],['Wedding outfit',8,28],['Runway look',10,42]]],
 fit:['Fitness','Do a set',[['Morning stretch class',1,3],['5K run',2,6],['Bootcamp in the park',4,11],['Climb the tall wall',6,18],['Half marathon',8,28],['Citywide race',10,42]]],
 bake:['Baking','Practice piping',[['Plain cookies',1,3],['Banana bread',2,6],['Cinnamon buns',4,11],['Croissants',6,18],['Three-tier cake',8,28],['Showstopper',10,42]]]};
const TIER=[['Rough',.5],['Decent',1],['Good',1.5],['Great',2.3],['Masterpiece',4]];
/* experience: 12, 30, 52... to the next level; levels never stop */
const xpNeed=l=>Math.round(12+9*(l-1)+Math.pow(l,1.55));
const lvOf=x=>{let l=1;x=Math.max(0,+x||0);while(x>=xpNeed(l)&&l<999){x-=xpNeed(l);l++}return{l,x,n:xpNeed(l)}};

/* ---- sky ---- */
const SEASON=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Fall','Fall','Fall','Winter'];
const SKY={clear:['Clear','happy'],sunny:['Sunny','energized'],cloudy:['Cloudy','fine'],rain:['Rainy','cozy'],storm:['Stormy','cozy'],snow:['Snowing','playful'],fog:['Foggy','inspired'],heat:['Heat wave','tired'],leaves:['Windy, leaves everywhere','inspired']};
const ODDS={Winter:['clear','cloudy','snow','snow','snow','fog','cloudy','sunny'],Spring:['clear','sunny','rain','rain','cloudy','fog','sunny','storm'],Summer:['sunny','sunny','sunny','clear','heat','storm','rain','clear'],Fall:['leaves','leaves','clear','cloudy','rain','fog','sunny','leaves']};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function sky(s,t){const d=new Date(t),se=SEASON[d.getMonth()];if(s&&s.ev&&s.ev.t>t){const e=EVENTS[s.ev.k];if(e&&e[3])return{se,k:e[3],n:SKY[e[3]][0]}}const k=ODDS[se][Math.floor(hs('sky'+dkey(t)+Math.floor(d.getHours()/6))*8)];return{se,k,n:SKY[k][0]}}
/* the mayor owes you one: call a city event for a day. [name, words, price, sky it brings, feeling] */
const EVENTS={
 fair:['Street fair','Stalls, music and too much fried dough',14,'sunny','playful'],
 concert:['Concert on the corner','Everybody brings a chair',18,'clear','inspired'],
 snow:['Snow day','No school, no plans, only snow',12,'snow','playful'],
 rain:['Rainy day in','The good kind, with soup',8,'rain','cozy'],
 books:['Book festival','Authors, tote bags, one celebrity cat',16,'leaves','inspired'],
 sport:['Five-borough fun run','Fun is a strong word',14,'clear','energized']};

/* ---- one holiday in the last week of each month, each with three small traditions ---- */
const HOL=[['Fresh Page Day',['Write down one wish','Give away something old','Cook something you never tried'],'inspired'],['Soft Heart Week',['Leave a note for somebody','Bake for two','Call someone you miss'],'flirty'],['Mud & Marigolds',['Plant one seed','Open every window','Wear something bright'],'happy'],['Rain Parade',['Decorate an umbrella','Jump in one puddle','Make soup for the block'],'playful'],['Porch Night',['Drag a chair outside','Learn a neighbor’s story','Share a cold drink'],'cozy'],['Longest Light',['Watch the sun go down','Eat dinner outside','Stay up past your bedtime'],'energized'],['Block Party Weekend',['Bring a dish','Dance badly on purpose','Win one silly game'],'playful'],['Last Swim',['Get your feet wet','Eat something cold','Take one blurry photo'],'happy'],['New Pencils',['Clean out one drawer','Learn one odd fact','Thank a teacher'],'focused'],['Lantern Walk',['Carve or fold a lantern','Tell a spooky story','Hand out sweets'],'playful'],['Big Table Day',['Set one extra place','Say what you’re grateful for','Send everyone home with leftovers'],'cozy'],['Candle Week',['Light a candle','Wrap something by hand','Sing, even quietly'],'happy']];
function holiday(t){const d=new Date(t),y=d.getFullYear(),m=d.getMonth(),last=new Date(y,m+1,0).getDate(),from=last-6,on=d.getDate()>=from;return{m,id:y+'-'+(m+1),n:HOL[m][0],w:HOL[m][1],fe:HOL[m][2],on,left:on?last-d.getDate()+1:from-d.getDate()}}

/* ---- parties: [name, price, feeling, moments]. A moment: [what happens, [choice, what it leans on, good, not so good] x3] ---- */
const PARTY={
 dinner:['Dinner party',10,'cozy'],dance:['Dance party',14,'energized'],game:['Game night',7,'playful'],costume:['Costume party',12,'playful'],garden:['Garden party',12,'happy'],birthday:['Birthday',16,'happy']};
const MOMENTS=[
 ['Two guests both want to pick the music.',['Take over the playlist yourself','music','You read the room perfectly. Shoulders start moving.','Three people ask what this song is. Not in a good way.'],['Let them battle it out','charm','Loser does dishes. Everybody is invested.','The battle goes on for an hour.'],['Turn it off and tell a story','write','Nobody notices the music is gone.','You forget how it ends.']],
 ['Something is burning.',['Save it with a trick from the restaurant','cook','You call it smoky on purpose. They ask for the recipe.','It is not smoky. It is burned.'],['Order pizza, act natural','charm','The pizza gets applause.','The driver gets a better reception than you.'],['Swap in a dessert you made','bake','Dessert first. Best idea of the night.','It needed one more hour.']],
 ['The room has gone quiet.',['Start a dance circle','dance','Even the shy one goes in.','You are the circle.'],['Bring out a game','charm','Teams form. Friendships are tested.','Nobody agrees on the rules.'],['Show off something you made','craft','It gets passed around the whole room.','Someone asks if a child made it.']],
 ['A guest shows up with six people you’ve never met.',['The more the merrier','charm','Two of them turn out to be hilarious.','They eat everything and leave.'],['Hand each of them a job','handy','Fastest cleanup in party history.','One of them reorganizes your kitchen.'],['Take everyone’s portrait at the door','photo','It becomes the wall everyone talks about.','Half of them blinked.']],
 ['Somebody spills a drink on a guest’s good jacket.',['Fix it right there','style','You can’t even see it. Magic hands.','Now it is a bigger spot.'],['Trade them your favorite jacket','charm','They leave wearing it. Worth it.','It doesn’t fit, and now you’re both cold.'],['Declare it modern art','paint','You sign it. They are weirdly proud.','They do not laugh.']],
 ['The lights go out.',['Fix the fuse','handy','Four seconds. Hero music plays in your head.','You find every wrong switch first.'],['Candles and ghost stories','write','People scream in the best way.','You scare yourself.'],['Lead everyone up to the roof','fit','The whole city is twinkling. Nobody wants to leave.','That is a lot of stairs.']],
 ['A neighbor knocks about the noise.',['Pull them inside','charm','Twenty minutes later they are running the grill.','They stay, arms folded.'],['Send them home with a plate','cook','They text: is there more?','They were hoping for quiet, not salad.'],['Turn it into a slow song','music','The whole building sways a little.','Nobody knows how to slow dance.']],
 ['It’s late. Time for a big finish.',['Give a toast','write','One person cries. Then everybody does.','You thank people who aren’t here.'],['One last dance, everybody','dance','The floor shakes. Sorry, downstairs.','Two people left. Both are you.'],['Bring out the cake','bake','Silence, then the sound of forks.','It leans. A lot.']]];

/* ---- clubs: meet once a day each; ranks never end ---- */
const CLUBS={
 books:['Second Chapter','A book club that sometimes reads the book','write','inspired'],
 run:['Slow Is Fine','Runs three miles, eats four bagels','fit','energized'],
 supper:['Bring a Dish','Eight people, nine casseroles','bake','cozy'],
 mic:['Loud & Kind','Open mic practice, no booing allowed','music','confident'],
 lens:['Golden Hour','Chases good light around the city','photo','happy'],
 dirt:['Dirty Hands','Runs the community garden like a pirate ship','garden','happy'],
 maker:['Measure Twice','Builds chairs, fixes everybody’s stuff','craft','focused'],
 crew:['Eight Counts','Dances wherever there is a floor','dance','playful']};
const CLUBR=['Newcomer','Regular','Insider','Organizer','Co-chair','Chair'];
const clubRank=n=>{let r=0,need=2,x=n|0;while(x>=need&&r<99){x-=need;r++;need=2+r}return{r,x,need,n:CLUBR[r]||'Chair ★'+(r-CLUBR.length+1)}};

/* ---- trips: [name, words, price, skill that shines, souvenirs, moments] ---- */
const TRIPS={
 cabin:['Pinecone Cabin','A lake, a fireplace, no signal',16,'fish',['Smooth lake stone','Carved duck','Pinecone in a jar'],[['The lake is flat as glass.',['Cast a line','fish'],['Swim to the far dock','fit'],['Photograph the mist','photo']],['It’s cold tonight.',['Build the fire','handy'],['Tell the bear story','write'],['Cocoa from scratch','cook']],['Last morning.',['Carve your initials on a stick, not a tree','craft'],['Pick wildflowers','garden'],['Sleep until ten','charm']]]],
 coast:['Saltwater Row','Painted houses and very confident seagulls',20,'photo',['Sea glass','Striped shell','Stolen-fry certificate'],[['A gull is watching your fries.',['Negotiate','charm'],['Outrun it','fit'],['Take its portrait','photo']],['There’s music on the pier.',['Join the band','music'],['Dance on the boards','dance'],['Sketch the crowd','paint']],['The tide is out.',['Hunt for sea glass','craft'],['Try the clam shack’s grill','cook'],['Write postcards','write']]]],
 peaks:['Three Goat Pass','Thin air, thick socks',26,'fit',['Goat bell','Summit pebble','Wool socks'],[['The trail splits.',['Take the steep one','fit'],['Follow the goats','charm'],['Read the old map','code']],['A goat has your hat.',['Trade it a snack','cook'],['Chase it','fit'],['Knit a better hat','style']],['You reach the top.',['Yell something good','music'],['Take the photo','photo'],['Just write it down','write']]]],
 oldtown:['Ember Old Town','Lanterns, stairs, somebody’s grandmother cooking',30,'bake',['Paper lantern','Tiny clay pot','Recipe on a napkin'],[['A grandmother waves you into her kitchen.',['Roll dough with her','bake'],['Chop what she points at','cook'],['Fix her wobbly table','handy']],['The night market is packed.',['Haggle, kindly','charm'],['Study the fabrics','style'],['Follow the drums','dance']],['You’re lost. It’s great.',['Draw a map','paint'],['Ask everyone','charm'],['Listen for the river','music']]]],
 desert:['Cactus Radio','One motel, one million stars',24,'music',['Neon key tag','Rust-red bandana','Bottle of sand'],[['The motel sign is broken.',['Rewire it','code'],['Repaint it','paint'],['Leave it. It says HOT NOODLES now','write']],['The stars are ridiculous.',['Long exposure','photo'],['Play something quiet','music'],['Name a constellation','write']],['A cactus is blooming.',['Take a cutting, with permission','garden'],['Sketch it','paint'],['Sit with it','charm']]]],
 bigcity:['The Other Big City','Same noise, different hats',34,'style',['Ticket stub','Snow globe','Suspiciously good pen'],[['You get lost on their subway.',['Read the map like a pro','code'],['Follow the best dressed person','style'],['Ask, loudly','charm']],['A rooftop party. You know nobody.',['Dance','dance'],['Find the kitchen','cook'],['Work the room','charm']],['One last stop.',['The tiny museum','paint'],['The record store','music'],['The dumpling window','cook']]]]};

/* ---- work in person: three moments a shift. [career or -1, what happens, choices] ---- */
const WORK=[
 [-1,'Your boss asks who can stay late.',['Raise your hand','fit'],['Say no, nicely, with a reason','charm'],['Offer to come in early instead','handy']],
 [-1,'The computer froze. Everybody is looking at you.',['Fix it','code'],['Do it on paper, faster','write'],['Make a joke while it restarts','charm']],
 [-1,'A coworker takes credit for your idea.',['Bring a better one right there','write'],['Talk to them after','charm'],['Let the work speak','craft']],
 [-1,'New person’s first day. They look terrified.',['Show them around','charm'],['Bring snacks','bake'],['Draw them a map of who’s who','paint']],
 [-1,'The printer is making that sound again.',['Open it up','handy'],['Write it a goodbye letter','write'],['Kick it, scientifically','fit']],
 [-1,'Surprise meeting. You have not prepared.',['Wing it with confidence','charm'],['Sketch it on the board','paint'],['Ask good questions','code']],
 [0,'Somebody orders a drink with eleven instructions.',['Say it back perfectly','charm'],['Pour a swan on top','paint'],['Make it. Then make it better','cook']],
 [0,'The line is out the door.',['Move like a dancer','dance'],['Rearrange the whole counter','handy'],['Work the line with samples','bake']],
 [1,'Table nine sends it back. Twice.',['Cook it a third way','cook'],['Go talk to them','charm'],['Plate it like art','paint']],
 [1,'You’re out of the main ingredient.',['Invent a special','cook'],['Run to the market','fit'],['Grab herbs from the back step','garden']],
 [2,'A customer can’t describe what they want.',['Draw it with them','paint'],['Guess from their shoes','style'],['Ask what it’s for','charm']],
 [2,'The window display is sad.',['Restyle it','style'],['Build a better stand','craft'],['Photograph it until it works','photo']],
 [3,'The house smells like a wet dog. The buyers are here.',['Bake cookies, fast','bake'],['Sell the garden','garden'],['Tell the dog’s side of it','write']],
 [3,'Two families want the same place.',['Listen to both','charm'],['Run the numbers','code'],['Find the second one a better match','photo']],
 [4,'The client wants modern, but also a castle.',['Sketch a modern castle','paint'],['Pick one great fabric','style'],['Build a tiny model','craft']],
 [4,'The sofa doesn’t fit through the door.',['Take the legs off','handy'],['Pivot. Pivot better','fit'],['Sew a new cover and call it a chair','style']],
 [5,'Nobody did the reading.',['Act out the whole story','dance'],['Turn it into a game','code'],['Bring in the real recipe from chapter six','bake']],
 [5,'A kid asks why the sky is blue. It’s math class.',['Answer it, with a drawing','paint'],['Take the class outside','garden'],['Turn it into a word problem','code']],
 [6,'Your main character won’t do what you say.',['Follow them','write'],['Go for a run','fit'],['Give them a theme song','music']],
 [6,'Reading tonight. Four people came.',['Read like it’s four hundred','music'],['Sit down with them instead','charm'],['Sign everything beautifully','paint']],
 [7,'The model collapsed an hour before the pitch.',['Rebuild it','craft'],['Present the ruins with confidence','charm'],['Show it on the screen','code']],
 [7,'The client points at a wall. “Can that go?”',['Check if it holds the roof up','handy'],['Draw both versions','paint'],['Put a garden there instead','garden']],
 [8,'A patient is scared of the exam.',['Explain every step','charm'],['Hum something','music'],['Draw a face on the glove','paint']],
 [8,'It’s hour eleven.',['Stretch in the hallway','fit'],['Soup break','cook'],['Rewrite the messy notes','write']],
 [9,'The experiment worked. Nobody knows why.',['Do it again, slower','craft'],['Check the code','code'],['Write down everything, even the sandwich','write']],
 [9,'You have to explain it to a room of eight-year-olds.',['Use fruit','garden'],['Do it as a dance','dance'],['Let them press the button','charm']]];

/* ---- class in person: true little questions, one right answer (the first) ---- */
const QUIZ=[['Which one is a fruit, if you ask a botanist?',['Tomato','Carrot','Celery']],['How many sides does a hexagon have?',['Six','Five','Eight']],['Which planet is closest to the Sun?',['Mercury','Venus','Mars']],['What do bees collect from flowers to make honey?',['Nectar','Petals','Dew']],['What is 15% of 80?',['12','15','8']],['Which is the largest ocean?',['Pacific','Atlantic','Indian']],['What gas do plants take in to make food?',['Carbon dioxide','Helium','Nitrogen']],['A story told by “I” is written in what person?',['First','Second','Third']],['Water boils at what temperature at sea level?',['100°C / 212°F','50°C / 122°F','150°C / 302°F']],['How many strings does a standard violin have?',['Four','Six','Five']],['Which color do you get from blue and yellow paint?',['Green','Orange','Purple']],['What does yeast give off that makes bread rise?',['Carbon dioxide','Oxygen','Steam only']],['How many bones does an adult human have, about?',['206','106','406']],['Which word means the same as “rapid”?',['Quick','Heavy','Quiet']],['What is the square root of 81?',['9','8','18']],['Which animal is a mammal?',['Dolphin','Shark','Penguin']],['What do you call the study of stars and planets?',['Astronomy','Geology','Botany']],['What is the past tense of “go”?',['Went','Goed','Gone out']],['Which metal is liquid at room temperature?',['Mercury','Iron','Copper']],['How many minutes are in three hours?',['180','120','300']],['Which continent is the Sahara Desert on?',['Africa','Asia','Australia']],['What part of the plant takes in most of its water?',['Roots','Leaves','Petals']],['In a budget, money coming in is called…',['Income','Expense','Debt']],['Which shape has the same distance from its center to every edge point?',['Circle','Square','Oval']]];

/* ---- what the block says about you ---- */
const REPN=[[-60,'Talk of the block (not the good kind)'],[-20,'Raised eyebrows'],[15,'New face'],[40,'Good neighbor'],[70,'Pillar of the block'],[999,'Local legend']];
const repName=r=>REPN.find(q=>r<q[0])[1];
const RUM={
 party:['that your {x} went so late the pigeons complained','you had half the street at your {x}'],
 make:['you made a {x} and it’s actually good','your {x} is going to end up in a museum. Or a garage'],
 sell:['somebody paid real money for your {x}','you’re selling your {x}. Everyone wants to know the price'],
 club:['you’re basically running {x} now','{x} got twice as loud since you joined'],
 trip:['you went to {x} and came back different. Taller, maybe','you’re moving to {x}. Are you moving to {x}?'],
 work:['your boss cried when you walked in today. Happy tears, we think','you saved the whole shift with one idea'],
 event:['you called the mayor, and that’s why we got {x}','{x} was your idea'],
 car:['you bought a {x}. It’s parked very well','that {x} is yours. The whole block has sat in it'],
 kind:['you gave away your own {x}. Just like that','{x}? A gift. From you. People are emotional'],
 gen:['the family business has a new boss, and they have your eyes','three streets came to see {x} take the keys']};
const rumor=(k,x,r)=>pick(RUM[k]||RUM.work,r).replace(/\{x\}/g,x||'');

/* ---- cars: kind is what the car kit can build. [name, kind, price, words] ---- */
const CARS=[['Second-hand hatch','hatch',60,'Two radio stations, both good'],['Corner cab, retired','taxi',90,'Still smells like ten thousand stories'],['Weekend wagon','wagon',140,'Fits one dog, two kids or nine pizzas'],['Moving-day van','van',200,'Everybody’s best friend on the first of the month'],['City sedan','sedan',260,'Quiet, polite, heated seats'],['Trail SUV','suv',380,'Has never seen a trail'],['Open-top','convertible',650,'Zero trunk, all wind'],['Night coupe','sport',1200,'Sounds like a compliment']];
const PAINT=['#d8433a','#ff8a3a','#ffc53d','#3f9a5a','#2f8f9d','#3d7fd9','#5a4fcf','#b04a9a','#f4f1ea','#8a8f9a','#23252e','#7a4a2a'];

const FITS=[['every','Everyday'],['work','Work'],['party','Party'],['sport','Sport'],['cold','Cold weather'],['sleep','Bedtime']];
const AGES=['Young adult','Adult','Elder'];

const fresh=()=>({tr:[],fe:[],sk:{},inv:[],show:[],made:0,best:0,rep:0,ru:[],clubs:{},cd:{},pn:0,pb:{},tn:0,sou:{},cars:[],car:0,ev:null,hol:{},fits:{},age:0,gen:1,tree:[],sig:0,wn:0,id:1});
const isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
/* old saves have none of this; a broken value goes back to its start and takes nothing else with it */
function fix(s){const b=fresh();s=isO(s)?Object.assign({},b,s):b;for(const k of['tr','fe','inv','show','ru','cars','tree'])if(!Array.isArray(s[k]))s[k]=[];for(const k of['sk','clubs','cd','pb','sou','hol','fits'])if(!isO(s[k]))s[k]={};for(const k of['made','best','pn','tn','wn','sig','car','age'])s[k]=Math.max(0,Math.floor(+s[k])||0);
 s.gen=Math.max(1,Math.floor(+s.gen)||1);s.age=Math.min(2,s.age);s.id=Math.max(1,Math.floor(+s.id)||1);s.rep=cl(-100,100,+s.rep||0);s.tr=[...new Set(s.tr)].filter(k=>TRAITS[k]).slice(0,3);for(const k in s.sk)if(!SKILLS[k]||!isFinite(s.sk[k]))delete s.sk[k];
 s.inv=s.inv.filter(x=>isO(x)&&SKILLS[x.s]&&SKILLS[x.s][2][x.i]&&TIER[x.q]);for(const x of s.inv){if(!x.id||s.inv.some(y=>y!==x&&y.id===x.id))x.id=++s.id;else if(x.id>s.id)s.id=x.id}s.show=s.show.filter(id=>s.inv.some(x=>x.id===id)).slice(0,6);
 s.fe=s.fe.filter(x=>isO(x)&&FEEL[x.k]&&isFinite(x.t));for(const k in s.clubs)if(!CLUBS[k]||!isO(s.clubs[k]))delete s.clubs[k];for(const k in s.sou)if(!TRIPS[k]||!isO(s.sou[k]))delete s.sou[k];s.cars=s.cars.filter(x=>isO(x)&&CARS[x.k]);if(s.car>=s.cars.length)s.car=0;
 s.tree=s.tree.filter(x=>isO(x)&&typeof x.n==='string').slice(-60);s.ru=s.ru.filter(x=>isO(x)&&typeof x.w==='string').slice(-20);if(s.ev&&(!isO(s.ev)||!EVENTS[s.ev.k]||!isFinite(s.ev.t)))s.ev=null;for(const k in s.fits)if(!isO(s.fits[k]))delete s.fits[k];for(const k in s.hol)if(!Array.isArray(s.hol[k]))delete s.hol[k];return s}

/* the strongest feeling right now, from needs, the sky, who you are and what just happened. now in ms */
function feels(s,needs,now){const A={};const add=(k,w,y)=>{(A[k]=A[k]||{k,w:0,y:[]}).w+=w;A[k].y.push(y)};
 for(const f of s.fe)if(f.t>now)add(f.k,f.w||2,f.y||'');const N=needs||{};if(N.energy<22)add('tired',4,'Running on fumes');if(N.hunger<22)add('hungry',4,'Skipped a meal');if(N.social<22)add('lonely',3,'Nobody has called');if(N.fun<22)add('bored',3,'Same old, same old');if(['energy','hunger','social','fun'].filter(k=>N[k]<35).length>=3)add('stressed',5,'Everything at once');
 if(['energy','hunger','social','fun'].every(k=>N[k]>70))add('happy',2,'Rested, fed and in good company');const w=sky(s,now);if(SKY[w.k][1]!=='fine')add(SKY[w.k][1],1,w.n+' outside');for(const k of s.tr){const f=TRAITS[k][2].fe;if(f)add(f,1,TRAITS[k][0])}
 const L=Object.values(A).sort((a,b)=>b.w-a.w||(a.k<b.k?-1:1));return L.length?L:[{k:'fine',w:1,y:['Nothing to report']}]}
function feel(s,k,y,mins,now,w){s.fe=s.fe.filter(x=>x.t>now&&!(x.k===k&&x.y===y));s.fe.push({k,y,w:w||3,t:now+mins*60000});if(s.fe.length>8)s.fe.shift()}

/* how fast a skill grows, and how well things come out */
function learn(s,k,needs,now){let m=1;for(const t of s.tr)if((TRAITS[t][2].sk||[]).includes(k))m+=.25;const f=FEEL[feels(s,needs,now)[0].k];if(f[2].includes(k))m+=.25;else if(!f[1])m-=.15;return Math.max(.5,m)}
function gain(s,k,n){const a=lvOf(s.sk[k]).l;s.sk[k]=(+s.sk[k]||0)+n;const b=lvOf(s.sk[k]).l;return b>a?b:0}
/* touch 0..1 = how the hands did. A level far above the piece makes even a sloppy try decent */
function quality(s,k,i,touch,needs,now){const l=lvOf(s.sk[k]).l,req=SKILLS[k][2][i][1],p=cl(0,1,touch)*2.6+Math.min(1.5,(l-req)*.22)+(learn(s,k,needs,now)-1)*.9;return cl(0,4,Math.floor(p))}
const worth=x=>SKILLS[x.s][2][x.i][2]*TIER[x.q][1];
/* checks for party, trip and work moments. base = the older skills (cook, handy, charm) as levels */
function odds(s,k,base,needs,now){const l=SKILLS[k]?lvOf(s.sk[k]).l:(base&&base[k]||0)+1,f=FEEL[feels(s,needs,now)[0].k];return cl(.35,.95,.5+l*.045+(f[1]?.04:-.05)+(s.tr.some(t=>(TRAITS[t][2].sk||[]).includes(k))?.08:0))}
/* everything together, as one number on what the restaurants earn. Capped so the kitchen stays the point */
function mult(s){let m=0;for(const t of s.tr)m+=TRAITS[t][2].pay||0;for(const id of s.show){const x=s.inv.find(q=>q.id===id);if(x)m+=[.002,.004,.006,.01,.02][x.q]}m+=Math.max(0,s.rep)/100*.05;m+=Math.min(10,s.gen-1)*.02;for(const k in s.clubs)m+=Math.min(6,clubRank(s.clubs[k].n).r)*.002;m+=Math.min(18,Object.values(s.sou).reduce((a,o)=>a+Object.keys(o).length,0))*.001;return 1+Math.min(.5,m)}
const drain=(s,k)=>s.tr.some(t=>TRAITS[t][2].need===k)?.85:1;
function talk(s,k,x,d,now){s.rep=cl(-100,100,s.rep+d);s.ru.push({w:rumor(k,x),t:now,a:0});if(s.ru.length>20)s.ru.shift()}
/* work moments that fit the job first, never the same one twice in a shift */
function shift(car,r){const own=WORK.filter(w=>w[0]===car),any=WORK.filter(w=>w[0]===-1),R=r||Math.random,sh=a=>a.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);return sh(sh(own).slice(0,1).concat(sh(any).slice(0,2)))}
function moments(n,r){const R=r||Math.random;const last=MOMENTS[MOMENTS.length-1],a=MOMENTS.slice(0,-1).map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).slice(0,n-1).map(x=>x[1]);return a.concat([last])}
const quiz=(n,r)=>{const R=r||Math.random;return QUIZ.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).slice(0,n).map(([,q])=>({q:q[0],a:q[1][0],o:q[1].map(x=>[R(),x]).sort((p,z)=>p[0]-z[0]).map(x=>x[1])}))};

const API={TRAITS,FEEL,SKILLS,TIER,SEASON,SKY,EVENTS,HOL,PARTY,MOMENTS,CLUBS,TRIPS,WORK,QUIZ,CARS,PAINT,FITS,AGES,hs,dkey,sky,holiday,lvOf,xpNeed,clubRank,repName,rumor,fresh,fix,feels,feel,learn,gain,quality,worth,odds,mult,drain,talk,shift,moments,quiz};
root.SimLife=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
