/* FableGuide: plain words for every place in the game. Text only, no game rules: game.js draws it and moves the player.
   k tab or place · n name · s what it's for, one line · how first steps · f [feature, what it does, where: 'tab', 'tab>heading' or a place] */
(function(root){
'use strict';
const P=[
{k:'start',n:'Start here',s:'What the game is and what to do first.',how:['Open the Diner and tap the bubble over a customer to take their order.','Tap again to serve, then to collect the money.','Spend it on the gold button under the restaurant. That is always a good next step.'],f:[
 ['What am I trying to do?','Grow a little life from one small diner. Earn money, open more restaurants, fix up homes, look after your character, and explore the city. There’s no way to lose and no end.','diner'],
 ['Fabs and Legends','Fabs are everyday money, with the ƒ sign. You earn them everywhere. Legends are the blue gems: rarer, earned from goals, streaks, books and spins, and spent on special things. You can’t buy either with real money.','rew'],
 ['Finding your way','The eight buttons at the bottom are the main places. Menu, at the top, lists every place with a line about it. Jump buttons under each title take you down long pages.','menu'],
 ['Do I have to keep playing for it to earn?','No. Waiters, renovation crews, tenants and hustlers earn while you’re away. Come back and collect.','diner'],
 ['Is my progress safe?','It saves by itself every few seconds. Settings, Save also has a code you can keep or move to another device.','set:save']]},
{k:'diner',n:'Diner',s:'Run your restaurants. This is your main income.',how:['Tap a customer to take the order.','Tap when the food is ready, then tap to collect.','Buy the upgrade marked Next up.'],f:[
 ['Next up and upgrades','Add tables and dishes, speed up the kitchen, redecorate, add counter space and hire waiters. Next up points at the one to get next.','diner>^Next up'],
 ['Equipment','Grill, coffee machine, jukebox and more. Each makes one thing better, and every 5 levels it becomes a fancier model.','diner>^Equipment'],
 ['More restaurants','Each new place has its own menu and look, and costs more but earns more. Switch between them with the buttons under the scene.','diner'],
 ['VIPs and name tags','VIPs pay extra. Customers with name tags are regulars who become friends the more you serve them.','diner'],
 ['Chef’s Gauntlet','A timed cooking challenge on the restaurant wall. Beat levels for prizes. The restaurant keeps running after.','diner'],
 ['3D view and 2D view','The button on the wall switches how the restaurant is drawn. Pick what runs best for you. Going outside needs the 3D view.','diner'],
 ['Walk & cook','Walk around in 3D and cook every order yourself, from pantry to plate. It’s at the bottom of the Diner page.','diner>^Play it yourself'],
 ['Move the furniture','Drag tables, plants and stations where you want them in your 3D restaurant.','diner']]},
{k:'flip',n:'Flip',s:'Buy run-down houses, fix them, then sell or keep them.',how:['Buy a house you can afford under Houses for sale.','Do its jobs: match paint tiles, or do the work by hand.','Sell it, or keep it and collect rent.'],f:[
 ['Houses for sale','Every house lists its jobs and the color buyers want. Matching that color sells for more. Flip a few to unlock fancier homes.','flip>^Houses for sale'],
 ['Paint Match and Do it yourself','Two ways to finish a job. Paint Match is a tile puzzle. Do it yourself gives each job its own small game.','flip'],
 ['Your properties','Homes you keep pay rent, even while you’re away. Decorate them in 3D, and rent out or sell any time.','flip>^Your properties'],
 ['Build your own house','Buy an empty lot, then draw walls or drop in whole rooms. Add doors, windows, stairs, up to three floors and a yard.','flip>^Build your own|^House plans'],
 ['Furniture','Homebody, the furniture store, is in the Shop. Buy there, then place things in 3D: drag to move, turn, recolor and stack.','shop>^Homebody'],
 ['Furniture mods','Drop .package files into My mods at Homebody to use them in your homes. They stay on your device.','shop>^Homebody'],
 ['Renovation crew','Hire people who start and finish jobs by themselves, even while you’re away.','flip>^Renovation crew']]},
{k:'life',n:'Life',s:'Your character: mood, home, family, pets, work and looks.',how:['Check the four needs. Low ones pull your mood down.','Tap something under Do something to fix it.','A happy character earns more everywhere.'],f:[
 ['Needs and mood','Energy, hunger, fun and social. Mood multiplies everything you earn, so a nap can be a business decision.','life>is (thriving|happy|okay|fine|tired|low|down|sad|great|good|miserable|struggling)'],
 ['Wants and big dreams','Small wishes to grant for Fabs and mood, and one long dream whose stages raise your earnings for good.','life>wants'],
 ['Love, family, school and work','Meet people, date, marry, raise kids, study and build a career. Each part adds to what you earn.','life>life$'],
 ['Your whole life','Traits, twelve skills, parties, clubs, trips, your car, your wardrobe, the pose studio and the family tree.','life>^Your whole life'],
 ['Pets','Adopt up to six. Feed, groom, train and play to grow your bond, visit the vet and enter the pet show. The first is free.','life>companion|pets?$'],
 ['Room vibe','Describe a mood in your own words and your home is styled to match.','life>^Room vibe'],
 ['Chapters','A whole separate life told a year per page. Your choices come back later. It never changes your main character.','life>^Chapters'],
 ['Your character','Pick a 3D person, open the wardrobe, wear .package clothes, or add your own character file.','life>^Your character'],
 ['Design your look','Name, body, skin, eyes, hair, outfit and accessories for the drawn version of you.','life>^Design your look']]},
{k:'hustle',n:'Hustle',s:'Quick side jobs you play by hand for fast money.',how:['Tap the jar. Every tap pays.','Fill the frenzy meter for a burst of bigger pay.','Hire a hustler so it keeps going without you.'],f:[
 ['Your hustles','Tip jar, lemonade stand, dog walking, car wash and sneaker reselling. Each is its own small game and pays more than the last.','hustle>^Your hustles'],
 ['Hustle upgrades','Stronger taps, lucky taps, hustlers who work while you’re away, and longer frenzies.','hustle>^Hustle upgrades'],
 ['Your lines','Every phone you own has its own number and brings its own calls and jobs. The first two are free.','hustle>^Your lines']]},
{k:'books',n:'Books',s:'Every book you’ve read, in a library you can walk through.',how:['Add the last book you finished.','Watch your character shelve it.','Tap Walk in to look around.'],f:[
 ['Adding a book','Search by title, scan the barcode, photograph a shelf, say it out loud or paste a list. Photos stay on your device.','books>^Add books'],
 ['What books do','Each one raises everything you earn, and each genre adds a perk of its own.','books>^What your books do'],
 ['Walk in','Go inside in 3D, take books off the shelf, sit down, look out the window and play music.','books'],
 ['Make it mine','Choose the room, wood, stain, fabrics, light and view, or let it read your shelves and pick for you.','books'],
 ['Your shelves','Sort them, change cubby sizes, put covers facing out, add small things, and keep notes and favorites.','books>^On your shelves']]},
{k:'rew',n:'Rewards',s:'Collect what you’ve earned: goals, daily spin and achievements.',how:['Claim any goal that’s ready.','Spin once a day for free.','Come back tomorrow to keep your streak.'],f:[
 ['Goals','Three at a time. A new one appears as soon as you claim one.','rew>^Goals'],['Daily spin','One free spin a day. More cost Legends.','rew>^Daily spin'],['Login streak','Seven days of growing gifts, then it starts over. Missing a day costs you nothing you already have.','rew>^Login streak'],
 ['Achievements','Long-term milestones in tiers, for Legends.','rew>^Achievements'],['Pocket tips','If you added the tip jar widget to an iPhone, type its code here for the money.','rew>^Pocket tips']]},
{k:'social',n:'Friends',s:'Play with people you know: visit, send gifts and meet up.',how:['Tap Go online. No email or real name needed.','Pick a FableTag, like @tiff.','Give it to a friend, or type theirs in.'],f:[
 ['FableTag and display name','Your FableTag is yours alone and is how people add you. Your display name can be anything and can match somebody else’s.','social'],
 ['Visiting','Open a friend’s page to see their home, pet, restaurants and books. Leave a note, a like or a daily gift.','social'],
 ['Meeting up live','Go to a friend, or ask them over. You’ll see each other walk, talk and dance on the street and at home.','social'],
 ['House keys','Lend a friend your key, or hide one under the rock by your door with a code only they know.','social'],
 ['Snaps, Feed and Leaderboard','Take pictures in the game and post them, see what friends shared, and compare books, money and scores.','social'],
 ['Blocking and reporting','Both buttons are on every player’s page. Blocked people can’t see you or write to you, and nobody is told.','set:safe']]},
{k:'shop',n:'Shop',s:'Decor, furniture, staff cards and boosts.',how:['Open the free gift.','Buy one piece of decor. Each adds to your earnings.','Save Legends for a mystery box or a decoration you love.'],f:[
 ['Homebody','The furniture store for the homes you own. New pieces every day, and My mods for your own files.','shop>^Homebody'],
 ['Decor studio','Tables, floors, walls and showpieces for your restaurants. Every item you own adds 1.5% to all earnings.','shop>^Decor studio'],
 ['Mystery boxes and staff','Boxes hold staff cards. Every staff member gives a bonus, and extra copies level them up. Bought only with Legends you earn.','shop>^Mystery boxes'],
 ['Boosts','Double income for a while, or an hour of earnings right now.','shop>^Boosts'],['Trade for Legends','Swap Fabs for Legends.','shop>^Legends for Fabs']]},
{k:'town',n:'Out in the city',s:'Walk outside: shops, neighbors, subway, cars and skating.',how:['Tap Go outside on the Life tab, or Walk around town in Menu.','Move with the stick on the left, or WASD on a keyboard.','Walk up to a door, a person or a car and tap the button that appears.'],f:[
 ['Shops and deliveries','Almost every door opens. Shopkeepers hand you things to deliver for quick money, and it pays more with a friend nearby.','town'],
 ['Neighbors','Talk to anybody. They have jobs, moods and memories, and the ones you know can come over.','town'],
 ['Subway and bus','Find an entrance or a stop, read the map for your line, tap in and ride. Every stop has its own street across five boroughs.','town'],
 ['Cars','Buy one and it waits at the curb. Walk up to it to drive.','town'],
 ['Curb Club skating','Three skate parks with tricks, jobs and hundreds of boards. Good runs pay the restaurant.','skate'],
 ['Your phone','Press P or tap the phone. It has shortcuts to every tab, messages and invites. Buy more in Settings, Phone, or under Your lines on the Hustle tab.','phone'],
 ['See through your own eyes','On a keyboard, V switches between seeing yourself and seeing what your character sees.','town']]},
{k:'more',n:'Settings and help',s:'Looks, sound, safety and saving.',how:['Open Menu, then Settings.','Pick a section at the top.','Tap Save and close.'],f:[
 ['Look','Change the style of the whole game. Your progress stays the same.','set:look'],['Sound and my music','Volumes, and your own songs to play while you’re in the game.','set:sound'],['Motion','Turn off drifting backgrounds or the hand-drawn movement style.','set:motion'],
 ['Safety','Word filter, friend requests, who you’ve blocked, what friends can see, and deleting your online account.','set:safe'],['Save','Save now, copy a save code, or load one.','set:save'],['What’s new','Everything added lately, with buttons that take you to it.','news'],['Ideas','Write down an idea for the game and send it to your friends.','ideas'],['Shows and movies','A small TV that plays videos from your own device while you play.','tv']]}
];
/* long pages: [tab, [button, heading to look for]] */
const J={diner:[['Upgrades','^Next up|^Add a table'],['Equipment','^Equipment'],['Play it yourself','^Play it yourself']],
flip:[['My homes','^Your properties'],['House plans','^House plans'],['For sale','^Houses for sale'],['Crew','^Renovation crew']],
life:[['Wants','wants'],['Pets','companion|pets?$|^Your pets'],['Whole life','^Your whole life'],['Love and work','[’\']s life$'],['Chapters','^Chapters'],['Needs','^Do something'],['Skills','^Skills'],['My character','^Your character'],['My look','^Design your look']],
hustle:[['Phone lines','^Your lines'],['Hustles','^Your hustles'],['Upgrades','^Hustle upgrades']],books:[['Add books','^Add books'],['What they do','^What your books do'],['My shelves','^On your shelves']],
rew:[['Goals','^Goals'],['Spin','^Daily spin'],['Streak','^Login streak'],['Achievements','^Achievements']],shop:[['Furniture','^Homebody'],['Decor','^Decor studio'],['Free gift','^Free gift'],['Boxes','^Mystery boxes'],['Staff','^Your staff'],['Boosts','^Boosts']]};
function find(q){const w=String(q||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(x=>x.length>1);if(!w.length)return[];const out=[];for(const p of P)for(const f of p.f){const a=f[0].toLowerCase(),b=(f[1]+' '+p.n).toLowerCase();let s=0;for(const x of w){const y=x.replace(/s$/,'');if(a.includes(y))s+=3;else if(b.includes(y))s+=1;else{s=-1;break}}if(s>0)out.push([s,p,f])}return out.sort((x,y)=>y[0]-x[0]).slice(0,14).map(x=>({p:x[1],f:x[2]}))}
const G={P,J,find,by:k=>P.find(p=>p.k===k)};root.FableGuide=G;if(typeof module!=='undefined')module.exports=G;
})(typeof window!=='undefined'?window:globalThis);
