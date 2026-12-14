/* AnimeSoul · 800 updates · Section 2: Characters & personalities (items 51–100).
   Every trait is generated from the character's id, so it stays the same on every device. */
(function(){
"use strict";
const X=window.AS800, A=window.AS100; if(!X||window.__U8S2) return; window.__U8S2=true;
const {S,el,safe,sheet}=X; const K="chars";
X.section(K,"🧬","Characters & personalities");
const it=(n,label,run,o)=>X.item(K,n,label,run,o);
const P=(arr,c,salt)=>arr[A.hash(c.id+"|"+salt)%arr.length];
const N=(c,salt,max)=>A.hash(c.id+"#"+salt)%max;
const lvl=c=>{ try{ return aff(c.id).lvl||1; }catch(_){ return 1; } };
const daysKnown=c=>{ const k="met_"+c.id; let m=S.get(k,0); if(!m){ const h=histGet(c.id); m=(h[0]&&h[0].ts)||Date.now(); S.set(k,m); } return Math.floor((Date.now()-m)/864e5); };
const wkday=()=>{ const d=new Date().getDay(); return d>0&&d<6; };
const hr=()=>new Date().getHours();
const monthN=()=>new Date().getMonth();

/* ---------- trait tables (all original) ---------- */
const T={
  fear:["thunderstorms","deep water","being forgotten","crowded trains","moths","silence after an argument","heights","losing their notebook"],
  food:["tomato soup","honey toast","rice with fried plantain","miso ramen","warm doughnuts","grandma's stew","strawberry mochi","spicy grilled skewers"],
  charm:["a cracked jade button","a paper crane","a brass key","a river stone","a faded ribbon","a single guitar pick","a lucky coin from a festival","a bead bracelet"],
  chrono:["early bird","night owl"],
  access:["wears round glasses","uses a carved walking cane","wears a hearing aid","needs reading glasses","wears an eye patch after an old accident",null,null,null],
  allergy:["pollen in spring","cats (they pet them anyway)","dust","peanuts","nothing, but hates humidity","harmattan dust"],
  morals:["never lies to a friend","never leaves someone behind","won't break a promise","won't laugh at someone's dream","always repays a favour","never fights someone weaker"],
  jobs:[["café barista","Mon–Fri mornings","Sundays"],["night-shift nurse","Wed–Sat nights","Mondays"],["bookshop clerk","Tue–Sat","Mondays"],["delivery rider","most afternoons","Thursdays"],["music teacher","weekday evenings","weekends"],["apprentice blacksmith","dawn to noon","Fridays"],["shrine keeper","sunrise and sunset","Wednesdays"],["street-food cook","evenings","Tuesdays"]],
  scent:[["rain and cedar","deep green"],["vanilla and old paper","warm amber"],["sea salt","pale blue"],["smoke and cinnamon","crimson"],["jasmine","soft white"],["citrus","sunset orange"],["mint tea","jade"],["ink and lavender","violet"]],
  hobbyBad:["painting (the cat looks like a potato)","guitar (three chords, all slightly wrong)","baking (smoke alarm is a friend)","calligraphy","skateboarding","knitting a scarf that never ends","origami","dancing"],
  skills:["cooking","sewing","fixing radios","woodwork","gardening","bike repair","hair braiding","pottery"],
  zodiac:["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"],
  scars:[["a thin scar on the left palm","caught a falling knife saving a friend's hand"],["a small moon tattoo behind the ear","got it the night they left home"],["a burn mark on the wrist","first time cooking alone"],["a star tattoo on the shoulder","a promise with their sibling"],["a scar through one eyebrow","fell off a rooftop chasing a kite"],["no scars, but a birthmark shaped like a leaf","their mother says it's lucky"]],
  peeves:["people who chew loudly","being called cute when angry","late replies with no reason","wet socks","people who skip the end of songs","spoilers"],
  secrets:["they still sleep with a night light","they once failed a test on purpose","they write letters they never send","they're afraid their best friend will move away","they secretly sing in the shower every morning","they kept a lost dog for a week before returning it"],
  poetryStyle:["haiku","rap verse","short rhyme","free verse"],
  roots:[["coastal-town","Good tide to you","linen shirts","grilled fish"],["mountain-village","Warm hearth","wool cloaks","barley bread"],["harbor-city","Fair winds","oilskin coat","fish buns"]],
  rituals:["prays at dawn","meditates before bed","trains every evening at 6","journals at sunrise","stretches at noon","lights a candle every Friday"],
  carry:["a worn leather wallet","keys with too many charms","a canvas bag full of receipts","a tiny notebook","headphones that are always tangled","a pocket knife for fruit"],
  collect:["stamps","sea shells","old songs on cassette","pressed flowers","train tickets","bottle caps","postcards","marbles"],
  goals:["open a little café","see the ocean from a lighthouse","publish a book","win the city tournament","learn to sail","build a house with their own hands","teach kids music","find their missing brother"],
  dessert:["coconut candy","butter cookies","strawberry shortcake","mango sorbet","warm bread pudding","honey cakes","chocolate mochi","banana fritters"],
  plant:["a stubborn little cactus","a basil pot","a tiny lemon tree","a fern that hates sun","a sunflower","a bonsai pine"],
  past:["an old friend they grew apart from","someone they loved who moved abroad","a first crush who never knew","a partner they parted with kindly"],
  align:["caretaker","tease","strategist","dreamer"],
  quirk:["says “mm-hm” a lot","rolls their r's","ends sentences with “yeah?”","drops the g in -ing words","speaks in short bursts","says “truly” too often"],
  mishear:[["“hold me closer, tiny dancer”","“hold me closer, Tony Danza”"],["“there's a bathroom on the right”","“there's a bad moon on the rise”"],["“starry night, sky so bright”","“starry knight, sky so white”"]],
  injury:["an old knee injury","a wrist they broke as a kid","a stiff shoulder from training","a back that hates cold mornings"]
};
const FAM_FIRST=["Ada","Kemi","Tobi","Ren","Mira","Kai","Eli","Nia","Sol","Juno","Ayo","Lio","Zara","Obi","Iris","Teo"];
function traits(c){ const r=A.seeded(c.id+"traits"); const f=a=>a[Math.floor(r()*a.length)];
  const job=f(T.jobs), sc=f(T.scent), scar=f(T.scars), root=f(T.roots), mh=f(T.mishear);
  return { fear:f(T.fear), food:f(T.food), charm:f(T.charm), chrono:f(T.chrono), access:f(T.access), allergy:f(T.allergy), moral:f(T.morals), job, scent:sc, hobby:f(T.hobbyBad), skill:f(T.skills), zodiac:f(T.zodiac), scar, peeve:f(T.peeves), peeve2:f(T.peeves), secret:f(T.secrets), poetry:f(T.poetryStyle), root, ritual:f(T.rituals), carry:f(T.carry), collect:f(T.collect), goal:f(T.goals), dessert:f(T.dessert), plant:f(T.plant), past:f(T.past), align:f(T.align), quirk:f(T.quirk), mishear:mh, injury:f(T.injury),
    pride:20+Math.floor(r()*70), shy:10+Math.floor(r()*80), patience:15+Math.floor(r()*80), introvert:r()<.5,
    sibling:FAM_FIRST[Math.floor(r()*FAM_FIRST.length)], mom:FAM_FIRST[Math.floor(r()*FAM_FIRST.length)], dad:FAM_FIRST[Math.floor(r()*FAM_FIRST.length)], gran:FAM_FIRST[Math.floor(r()*FAM_FIRST.length)] };
}
X.traits=traits;
/* morning greeting in the device language (global app: no regional targeting) */
const MORNING={en:"Good morning",es:"Buenos días",pt:"Bom dia",fr:"Bonjour",de:"Guten Morgen",it:"Buongiorno",nl:"Goedemorgen",sv:"God morgon",da:"Godmorgen",nb:"God morgen",no:"God morgen",fi:"Hyvää huomenta",pl:"Dzień dobry",cs:"Dobré ráno",sk:"Dobré ráno",ro:"Bună dimineața",hu:"Jó reggelt",el:"Καλημέρα",tr:"Günaydın",ru:"Доброе утро",uk:"Доброго ранку",ar:"صباح الخير",he:"בוקר טוב",fa:"صبح بخیر",hi:"सुप्रभात",bn:"সুপ্রভাত",ur:"صبح بخیر",id:"Selamat pagi",ms:"Selamat pagi",tl:"Magandang umaga",fil:"Magandang umaga",vi:"Chào buổi sáng",th:"สวัสดีตอนเช้า",ja:"おはよう",ko:"좋은 아침",zh:"早上好"};
function morningHello(){ const l=String((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase(); return MORNING[l.split("-")[0]]||MORNING.en; }
const sib=c=>{ const all=A.originals(); const t=traits(c); const s=all.find(o=>o.id!==c.id&&(A.hash(o.id)%17)===(A.hash(c.id)%17)&&o.series===c.series); return s||null; };

A.css(`
.as8-sheet-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.4rem}
.as8-trait{border:1px solid var(--line);border-radius:.8rem;padding:.5rem .6rem;background:var(--card);font-size:.76rem}
.as8-trait b{display:block;font-size:.66rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.15rem}
.as8-meter{height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin:.25rem 0 .4rem;overflow:hidden}.as8-meter i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2))}
.as8-tree{display:flex;flex-direction:column;align-items:center;gap:.4rem;font-size:.8rem}.as8-tree .row{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap}.as8-tree span{border:1px solid var(--line);border-radius:.6rem;padding:.3rem .55rem;background:var(--card)}
.as8-journal{font-family:'Caveat','Segoe Print','Bradley Hand',cursive;font-size:1.05rem;line-height:1.45;background:rgba(255,248,230,.06);border-radius:.8rem;padding:.7rem;border:1px solid var(--line);margin-bottom:.5rem}
.as8-sign{font-family:'Segoe Script','Brush Script MT','Caveat',cursive;font-size:1.6rem}
.prof-hero.as8-age1 img{filter:saturate(.9)}.prof-hero.as8-age2{box-shadow:inset 0 0 0 3px #c0c0c0}.prof-hero.as8-age3{box-shadow:inset 0 0 0 3px #f5c542}.prof-hero.as8-age4{box-shadow:inset 0 0 0 4px #f0abfc,0 0 24px #f0abfc66}
.as8-prof-sheet{margin:.6rem 0}
`);

/* ---------- character sheet ---------- */
function meter(lbl,v){ return '<div class="as8-trait"><b>'+lbl+'</b>'+v+'%<div class="as8-meter"><i style="width:'+v+'%"></i></div></div>'; }
function trait(lbl,v){ return '<div class="as8-trait"><b>'+lbl+'</b>'+esc(v)+'</div>'; }
function openSheet2(c,focus){ c=c||current; if(!c) return; const t=traits(c), L=lvl(c), dk=daysKnown(c);
  const b=sheet("u8-cs","🧬 "+c.short,"Character sheet · bond Lv."+L+" · known "+dk+" day"+(dk===1?"":"s"));
  const tabs=["Basics","Life","Habits","Heart","Family & home"]; const bar=el("div",{class:"as8-tabs"}); const body=el("div",{class:"as8-sheet-grid"});
  const show=k=>{ bar.querySelectorAll(".as-chip").forEach(x=>x.classList.toggle("on",x.textContent===k)); let h="";
    if(k==="Basics") h=trait("Alignment",t.align)+trait("Zodiac",t.zodiac)+trait("Fear",t.fear)+trait("Comfort food",t.food)+trait("Lucky charm",t.charm)+trait("Chronotype",t.chrono)+(t.access?trait("Body",t.access):"")+trait("Allergies & weather",t.allergy)+trait("Moral code",t.moral)+trait("Scent & colour",t.scent[0]+" · "+t.scent[1])+trait("Speech quirk",t.quirk)+trait("Roots",t.root[0]+" · greets you “"+t.root[1]+"”, wears "+t.root[2]+", loves "+t.root[3]);
    if(k==="Life") h=trait("Job",t.job[0])+trait("Shifts",t.job[1])+trait("Day off",t.job[2])+trait("Hobby (getting better)",t.hobby+" · skill "+Math.min(100,10+L*9)+"%")+trait("Makes things",t.skill)+trait("Collects",t.collect)+trait("Always carries",t.carry)+trait("Life goal",t.goal+" · "+Math.min(100,L*10)+"% there")+trait("Ritual",t.ritual)+trait("Old injury",t.injury);
    if(k==="Habits") h=meter("Pride",t.pride)+meter("Shyness",Math.max(5,t.shy-L*4))+meter("Patience",t.patience)+trait("Introvert?",t.introvert?"Yes: needs quiet after long chats":"No: talks all night")+trait("Pet peeves",t.peeve+"; "+t.peeve2)+trait("Signature dessert",t.dessert)+trait("Their plant",t.plant+(S.get("plant_"+c.id,"")?" named "+S.get("plant_"+c.id,""):" (help name it!)"))+(dk>=3||L>=3?trait("Hidden habit","hums when nervous, taps the table twice before answering"):trait("Hidden habit","🔒 notice it after 3 days together"));
    if(k==="Heart") h=(L>=3?trait("Scar or tattoo",t.scar[0]+": "+t.scar[1]):trait("Scar or tattoo","🔒 ask at bond Lv.3"))+(L>=5?trait("Secret",t.secret):trait("Secret","🔒 shared at bond Lv.5"))+(L>=4?trait("Past relationship",t.past+" (they'll mention it gently)"):trait("Past relationship","🔒 Lv.4"))+trait("Public face",P(["cool and unbothered","loud and funny","polite and proper","quiet and sharp"],c,"pub"))+trait("Private face",L>=4?P(["worries about everyone","cries at movies","needs reassurance","is very soft"],c,"priv"):"🔒 Lv.4")+trait("Catchphrase now",catchphrase(c));
    if(k==="Family & home") h='<div style="grid-column:1/-1">'+familyTree(c)+hometown(c)+'</div>';
    body.innerHTML=h; };
  tabs.forEach(k=>{ const x=el("button",{type:"button",class:"as-chip"},k); x.onclick=()=>show(k); bar.appendChild(x); });
  b.appendChild(bar); b.appendChild(body); show(focus||"Basics");
  const acts=el("div",{class:"as-chips",style:"margin-top:.6rem"});
  [["📔 Journal",()=>openJournal(c)],["🌙 Dream journal",()=>openDreams(c)],["🎧 Playlist",()=>openPlaylist(c)],["✍️ Handwriting",()=>openHandwriting(c)],["🌍 World bible",()=>openBible(c)],["🔮 Horoscope",()=>openHoro(c)],["🎯 Life goal",()=>show("Life")]].forEach(([l,f])=>{ const x=el("button",{type:"button",class:"as-chip"},l); x.onclick=f; acts.appendChild(x); });
  b.appendChild(acts); openSheet("u8-cs"); }
X.openCharSheet=openSheet2;
function familyTree(c){ const t=traits(c); const s=sib(c); return '<div class="as8-tree"><div class="row"><span>👵 Grandma '+esc(t.gran)+'</span></div><div class="row"><span>👩 '+esc(t.mom)+'</span><span>👨 '+esc(t.dad)+'</span></div><div class="row"><span>⭐ <b>'+esc(c.short)+'</b></span><span>'+(s?"🧑 "+esc(s.short)+" (sibling in the cast)":"🧑 "+esc(t.sibling)+" (sibling)")+'</span></div></div>'; }
function hometown(c){ const r=A.seeded(c.id+"town"); const spots=["🏠 Home","🍞 Bakery","⛩ Shrine","🏫 Old school","🌉 Bridge","🌳 Park","🏪 Market","🚉 Station"]; let svg='<svg viewBox="0 0 300 180" style="width:100%;margin-top:.6rem;background:rgba(255,255,255,.04);border-radius:.8rem"><path d="M0 120 Q80 '+(90+r()*40)+' 150 110 T300 100" stroke="#5aa9ff66" stroke-width="10" fill="none"/>';
  spots.forEach((s,i)=>{ const x=20+r()*250, y=20+r()*140; svg+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="var(--accent)"/><text x="'+(x+8)+'" y="'+(y+4)+'" font-size="10" fill="#fff">'+s+'</text>'; }); svg+='</svg>'; return '<p class="as-note" style="margin-top:.6rem">Hometown map: '+esc(c.place||c.series||"their home town")+'</p>'+svg; }
function catchphrase(c){ const L=lvl(c); const base=P(["Leave it to me","Not bad at all","Let's go","Hm, interesting","Stay sharp","You'll be fine"],c,"cp"); return L<3?base+".":L<6?base+", partner.":base+", my favourite person."; }

/* ---------- 51 daily journal / 68 dream journal ---------- */
function journalEntry(c,day){ const t=traits(c); const r=A.seeded(c.id+day); const f=a=>a[Math.floor(r()*a.length)];
  return f(["Woke up ","Slow morning. ","Busy day. ","Rained again. "])+f(["Worked my "+t.job[0]+" shift","Practised "+t.hobby.split(" (")[0],"Watered "+t.plant,"Found a new "+t.collect.replace(/s$/,"")+" for my collection"])+". "+f(["Thought about our last chat.","Wanted to tell you something funny but forgot it.","Ate "+t.food+". Felt better.","Missed talking to you."])+" "+f(["Tomorrow, I'll be braver.","Note to self: ask them about their day.","My "+t.charm+" is still in my pocket.",""]); }
function openJournal(c){ c=c||current; const b=sheet("u8-jr","📔 "+c.short+"'s journal","Written between your chats. One page a day."); for(let i=0;i<7;i++){ const d=new Date(Date.now()-i*864e5); const k=d.toDateString(); b.appendChild(el("div",{class:"as8-journal"},"<small>"+esc(d.toLocaleDateString([], {weekday:"long",month:"short",day:"numeric"}))+"</small><br>"+esc(journalEntry(c,k)))); } openSheet("u8-jr"); }
function openDreams(c){ c=c||current; const r=A.seeded(c.id+"dream"+new Date().toDateString()); const f=a=>a[Math.floor(r()*a.length)];
  const b=sheet("u8-dr","🌙 "+c.short+"'s dream journal","Some mornings they share one."); for(let i=0;i<3;i++) b.appendChild(el("div",{class:"as8-journal"},esc("I dreamt "+f(["I was flying over","I got lost in","I was late for a test in","you and I were running through","the sky turned gold above"])+" "+f(["a market made of glass","my old school","an endless train","a forest of lanterns","the sea"])+". "+f(["You were there, laughing.","Everything smelled like "+traits(c).food+".","I couldn't find my "+traits(c).charm+".","I woke up smiling."])))); openSheet("u8-dr"); }
it(51,"Daily journal they write",()=>openJournal(),{chat:true});
it(68,"Dream journal",()=>openDreams(),{chat:true});

/* ---------- 52 age-up portraits ---------- */
const _op=openProfile;
openProfile=function(id){ _op.apply(this,arguments); safe("u8 prof",()=>{ const c=current; if(!c||c.id!==id) return; const L=lvl(c); const h=document.getElementById("prof-hero"); if(h){ h.classList.remove("as8-age1","as8-age2","as8-age3","as8-age4"); h.classList.add("as8-age"+(L>=8?4:L>=5?3:L>=3?2:1)); }
  const meta=document.getElementById("prof-meta"); if(!meta) return; const t=traits(c); const box=el("div",{class:"as8-prof-sheet"});
  box.innerHTML='<div class="as-chips"><span class="as-chip">'+esc(t.align)+'</span><span class="as-chip">'+esc(t.chrono)+'</span><span class="as-chip">'+esc(t.job[0])+'</span><span class="as-chip">'+esc(t.zodiac)+'</span>'+(t.access?'<span class="as-chip">'+esc(t.access)+'</span>':'')+'</div>';
  const btn=el("button",{type:"button",class:"cta"},"🧬 Character sheet"); btn.onclick=()=>openSheet2(c); box.appendChild(btn); meta.appendChild(box); }); };
it(52,"Portrait frames that grow with your bond",()=>{ openProfile(current.id); toast("The portrait frame upgrades at bond Lv.3, 5 and 8"); },{chat:true});

/* ---------- 56 playlist / 69 handwriting / 76 horoscope / 80 world bible ---------- */
const SONG_A=["Paper","Midnight","Golden","Quiet","Neon","Silver","Velvet","Harbor","Lantern","Rainy"], SONG_B=["Lanterns","Heartbeat","Avenue","Letters","Skyline","Ferris Wheel","Tides","Bicycle","Rooftop","Daydream"];
function openPlaylist(c){ c=c||current; const r=A.seeded(c.id+"pl"); const b=sheet("u8-pl","🎧 "+c.short+"'s playlist","Original songs they'd put on repeat. Tap ▶ to hear a short theme."); const w=el("div",{class:"as-list"});
  for(let i=0;i<6;i++){ const name=SONG_A[Math.floor(r()*10)]+" "+SONG_B[Math.floor(r()*10)]; const x=el("button",{type:"button",class:"as-item"},'<div class="grow"><b>▶ '+esc(name)+'</b><small>'+["lo-fi","afro-pop","city pop","acoustic","synthwave","highlife"][Math.floor(r()*6)]+'</small></div>'); const seed=name; x.onclick=()=>playTheme(seed); w.appendChild(x); } b.appendChild(w); openSheet("u8-pl"); }
function playTheme(seed){ const r=A.seeded(seed); const notes=[262,294,330,349,392,440,494,523]; for(let i=0;i<8;i++){ const f=notes[Math.floor(r()*8)]; setTimeout(()=>tone(f,f*1.01,.28,.05),i*260); } }
function openHandwriting(c){ c=c||current; const fonts=["'Segoe Script','Brush Script MT',cursive","'Comic Sans MS','Chalkboard',cursive","Georgia,serif","'Courier New',monospace","'Bradley Hand','Caveat',cursive"]; const f=P(fonts,c,"font"); const b=sheet("u8-hw","✍️ "+c.short+"'s handwriting","Each character writes and signs differently.");
  b.appendChild(el("div",{class:"as8-journal",style:"font-family:"+f},esc("Dear you, thanks for today. I'll remember it. — "+c.short))); b.appendChild(el("div",{class:"as8-sign",style:"font-family:"+f+";transform:rotate(-4deg)"},esc(c.short))); openSheet("u8-hw"); }
function openHoro(c){ c=c||current; const t=traits(c); const r=A.seeded(t.zodiac+new Date().toDateString()); const f=a=>a[Math.floor(r()*a.length)]; const b=sheet("u8-hz","🔮 "+t.zodiac+" today","Lightly colours how "+c.short+" talks today. Just for fun.");
  b.appendChild(el("p",null,esc(f(["A small surprise brightens the afternoon.","Patience pays off today.","Say the brave thing.","Rest is productive too.","An old friend crosses your mind."])+" Lucky colour: "+f(["gold","teal","rose","indigo","green"])+"."))); openSheet("u8-hz"); }
function openBible(c){ c=c||current; const same=A.originals().filter(o=>o.series&&o.series===c.series&&o.id!==c.id).slice(0,10); const b=sheet("u8-wb","🌍 World bible: "+(c.series||"Original world"),"Shared lore for linked original characters."); b.appendChild(el("p",{class:"as-note"},esc((c.series||"This world")+" is a place of "+P(["lantern-lit streets and quiet harbors","floating islands and old rail lines","academies, markets and moonlit shrines","neon arcades and rooftop gardens"],c,"wb")+". Festivals mark each season; people trade "+P(["echo-coins","paper charms","sea glass"],c,"cur")+".")));
  const w=el("div",{class:"as-list"}); same.forEach(o=>w.appendChild(A.charItem(o,traits(o).job[0]+" · "+traits(o).align))); if(!same.length) w.appendChild(el("p",{class:"as-note"},"No linked characters yet.")); b.appendChild(w); openSheet("u8-wb"); }
it(56,"Their playlist",()=>openPlaylist(),{chat:true});
it(69,"Handwriting and signature",()=>openHandwriting(),{chat:true});
it(76,"Daily horoscope",()=>openHoro(),{chat:true});
it(80,"Shared world bible",()=>openBible(),{chat:true});

/* ---------- sheet shortcuts for the rest ---------- */
const sheetItems=[[53,"Hidden habits (unlock after days)","Habits"],[54,"Conflicting values","Basics"],[55,"Fear, comfort food and lucky charm","Basics"],[58,"Early-bird or night-owl","Basics"],[59,"Family tree","Family & home"],[60,"Hometown map","Family & home"],[61,"Glasses, cane or hearing aid","Basics"],[62,"Allergies and weather moods","Basics"],[63,"Catchphrase that evolves","Heart"],[64,"Moral code","Basics"],[66,"Job, shifts and days off","Life"],[70,"Scent and colour motif","Basics"],[72,"Pride, shyness and patience meters","Habits"],[73,"A hobby they get better at","Life"],[74,"Things they cook, sew or fix","Life"],[77,"Scars and tattoos with stories","Heart"],[78,"Pet peeves","Habits"],[79,"Secrets they keep","Heart"],[83,"Cultural roots","Basics"],[84,"Prayer, meditation or training times","Life"],[88,"Wallet, keys and bag","Life"],[90,"Public face and private face","Heart"],[93,"Their collection","Life"],[94,"Life-goal tracker","Life"],[96,"Old injuries","Life"],[97,"Signature dessert","Habits"],[99,"A past relationship (handled gently)","Heart"],[100,"Alignment tag","Basics"]];
sheetItems.forEach(([n,l,tab])=>it(n,l,()=>openSheet2(current,tab),{chat:true}));
it(57,"Accent and quirk strength",()=>{ const id=current.id; const b=sheet("u8-acc","Accent & speech quirk",traits(current).quirk); const r=el("input",{type:"range",min:"0",max:"2",step:"1",style:"width:100%"}); r.value=S.get("quirk_"+id,1); const l=el("p",{class:"as-note"}); const sync=()=>{ S.set("quirk_"+id,Number(r.value)); l.textContent=["Off","Light","Strong"][r.value]; }; r.oninput=sync; sync(); b.appendChild(r); b.appendChild(l); openSheet("u8-acc"); },{chat:true});
it(82,"Speech style: stammer, formal or slang",()=>{ const id=current.id; X.choose("Speech style","",[["Natural","","" ],["Gentle stammer","","stammer"],["Formal","","formal"],["Street slang","","slang"]],v=>{ S.set("speech_"+id,v); toast("Speech style saved"); }); },{chat:true});
it(98,"Name their plant",()=>{ const id=current.id; X.askText("Name "+traits(current).plant,current.short+" will use the name.","e.g. Sprout",S.get("plant_"+id,""),v=>{ if(!v) return; S.set("plant_"+id,v.slice(0,20)); X.say("[delighted] "+v+"! It's perfect. I'll tell "+v+" you named them."); }); },{chat:true});
it(75,"Mutual friends who mention you",()=>{ const fr=A.originals().filter(o=>o.id!==current.id&&(store.get("chats",[])||[]).some(h=>h.id===o.id)); if(!fr.length) return toast("Chat with more characters and they'll mention each other"); const o=fr[A.hash(current.id+dayStr())%fr.length]; X.say("[happy] Oh, "+o.short+" mentioned you yesterday. Said you're "+P(["really easy to talk to","funny","a good listener","kind of a legend"],o,"say")+"."); },{chat:true});
it(92,"Sibling banter",()=>{ const s=sib(current); if(!s) return X.say("[gentle] My sibling "+traits(current).sibling+" would tease me so much if they saw us talking."); X.card(pic(s)+'<div><b>'+esc(s.short)+'</b><br>'+esc("Are you bothering our guest again, "+current.short+"? Classic.")+'</div>',"as8-cameo").style.cssText="display:flex;gap:.5rem"; X.say("[annoyed] Ugh, "+s.short+"! Ignore them. Siblings."); },{chat:true});
it(81,"Poetry or rap on request",()=>{ const t=traits(current), u=(A.factOf&&A.factOf("name"))||"you"; const lines={haiku:["Lantern light, soft rain","your words stay with me all night","morning still feels warm"],"rap verse":["Yo, late night, phone light, you and me,","talking till the sun comes up, that's the key,","no stress, no mess, just vibes for free,","when you smile, the whole street agrees."],"short rhyme":["The moon is up, the tea is hot,","I'd rather talk to you than not."],"free verse":["Some days are loud.","With "+u+", they get quiet","in the good way."]}[t.poetry]; X.say("[shy] Okay… a little "+t.poetry+" for you:\n"+lines.join("\n")); },{chat:true});
it(87,"They ask you for advice",()=>{ const t=traits(current); X.say("[curious] Can I ask you something? "+P(["My boss wants me to take extra shifts at the "+t.job[0].split(" ").pop()+". Should I?","I want to tell a friend they hurt me, but I don't want to fight. How would you say it?","Should I keep practising "+t.hobby.split(" (")[0]+" even though I'm bad at it?","How do you stay brave when you're scared of "+t.fear+"?"],current,"adv"+dayStr())); },{chat:true});
it(95,"Misheard lyrics",()=>{ const m=traits(current).mishear; X.say("[happy] For years I sang "+m[1]+" instead of "+m[0]+". Don't laugh! …Okay, laugh."); },{chat:true});
it(65,"Slow thaw from stiff to warm",()=>toast("At low bond they speak stiffly; it warms up as your bond grows"));
it(67,"Busy weeks with shorter replies",()=>toast(busyWeek(current)?current.short+" is having a busy week, so replies are shorter":"Some weeks they're busy and answer shorter"),{chat:true});
it(71,"Forgets names and apologizes",()=>toast("Now and then they mix up a name, then apologise"));
it(85,"Introvert cooldown",()=>toast(traits(current).introvert?current.short+" needs a quiet moment after long chats":current.short+" is not an introvert"),{chat:true});
it(86,"Cranky until morning tea",()=>toast("Before 9am they're a little cranky until they've had tea"));
it(89,"Festival-week energy",()=>toast(festival()?"It's festival week: everyone's extra cheerful":"Festival weeks bring extra energy, then it fades"));
it(91,"Tired after work on weeknights",()=>toast("Weeknights after 7pm they're tired from their job"));

/* ---------- behaviour engine in replies ---------- */
const busyWeek=c=>c&&(A.hash(c.id+A.weekKey())%5===0);
const festival=()=>{ const d=new Date(); return (d.getMonth()===11&&d.getDate()>=20)||(d.getMonth()===3&&d.getDate()<=7)||(d.getMonth()===9&&d.getDate()>=1&&d.getDate()<=7); };
const _reply=reply;
reply=function(text){ let s=_reply.apply(this,arguments);
  try{ const c=current; if(!c||groupMembers) return s; const t=traits(c), L=lvl(c), u=String(text||""); const tag=(s.match(/^(\[[^\]]+\]\s*)/)||[""])[0]; let body=s.slice(tag.length); const r=Math.random(); const h=hr();
    const add=x=>{ body=body.replace(/\s*$/," ")+x; };
    /* 67 busy week · 91 tired after work · 85 introvert cooldown */
    const todayCount=histGet(c.id).filter(e=>e.w==="me"&&(e.ts||0)>Date.now()-3600e3).length;
    if(busyWeek(c)&&r<.5) body=body.split(/(?<=[.!?…])\s+/)[0]+" Sorry, busy week.";
    else if(wkday()&&h>=19&&h<23&&r<.12) add("*yawns* Long shift today.");
    if(t.introvert&&todayCount>25&&r<.2) add("I might need a little quiet soon. Talking with you is nice, but I'm running low.");
    /* 86 cranky morning · 58 chronotype */
    if(h>=5&&h<9&&!S.get("tea_"+c.id+dayStr(),false)){ if(r<.4){ body="Mm… "+body.replace(/!+/g,"."); add("Need tea first."); } if(/\btea\b/i.test(u)){ S.set("tea_"+c.id+dayStr(),true); add("Okay. Tea fixed me. Hi properly!"); } }
    if(t.chrono==="night owl"&&h>=0&&h<4&&r<.2) add("This is my favourite hour, honestly."); if(t.chrono==="early bird"&&h>=22&&r<.2) add("I'm fading, I'm an early bird.");
    /* 62 weather · 96 injuries (rainy months) */
    const rainy=[4,5,6,7,8,9].includes(monthN()); if(rainy&&r>.95) add("My "+t.injury.replace(/^an? /,"")+" aches when it rains like this.");
    if(/\b(rain|cold|weather|harmattan|dust|pollen)\b/i.test(u)) add("Ugh, and my allergy to "+t.allergy.split(" (")[0]+" doesn't help.");
    /* 63 catchphrase · 65 slow thaw */
    if(r<.08) add(catchphrase(c)); if(L<=2&&r<.3) body=body.replace(/!+/g,".").replace(/\bhaha\b/gi,"");
    /* 71 forget names */
    const nm=A.factOf&&A.factOf("name"); if(nm&&r>.97&&L<4){ body=body.replace(nm,FAM_FIRST[A.hash(nm)%16]); add("…Wait, sorry, I mean "+nm+". I'm terrible with names."); }
    /* 78 pet peeves · 54 conflicting values */
    const pk=t.peeve.split(" ").pop(); if(new RegExp("\\b"+pk.replace(/[^a-z]/gi,"")+"\\b","i").test(u)) add("Okay, confession: "+t.peeve+" is my biggest pet peeve.");
    if(/\b(lie|cheat|skip|quit|give up)\b/i.test(u)&&r<.6) add("Hm. I'll be honest, that goes against something I believe: I "+t.moral+". But I'm listening.");
    /* 56/93/88/97/98 small mentions */
    if(r>.93) add(P(["I can't find my keys again. They're probably in "+t.carry+".","Found a new "+t.collect.replace(/s$/,"")+" for my collection today!","Want some "+t.dessert+"? I always keep some for you.",(S.get("plant_"+c.id,"")||"My plant")+" grew a new leaf!"],c,body));
    /* 73/74 hobby + skills · 84 ritual */
    if(/\b(hobby|bored|weekend)\b/i.test(u)) add("I've been practising "+t.hobby+". Getting better, slowly!");
    if(/\b(cook|sew|fix|broken|repair)\b/i.test(u)) add("Oh, I'm good at "+t.skill+". *rolls up sleeves* Let me show you.");
    /* 76 horoscope · 89 festival */
    if(festival()&&r<.15) add("It's festival week! Everything feels brighter."); 
    /* 83 cultural greeting at first message of the day */
    const gk="greet_"+c.id+dayStr(); if(h<12&&!S.get(gk,false)){ S.set(gk,true); body=morningHello()+"! "+body; }
    /* 99 past · 79 secrets · 90 private face (bond-gated) */
    if(L>=4&&/\b(ex|relationship|love|heartbreak)\b/i.test(u)&&r<.5) add("I had "+t.past+" once. I don't talk about it much, but… I understand.");
    if(L>=5&&/\b(secret|tell me something)\b/i.test(u)) add("Okay, a secret: "+t.secret+". Don't tell anyone.");
    /* 77 scars */ if(/\b(scar|tattoo)\b/i.test(u)) add(L>=3?"This? "+t.scar[0]+". I "+t.scar[1]+".":"Maybe I'll tell you about my scar when we're closer.");
    /* 55 fear/food/charm */ if(/\b(afraid|scared|fear)\b/i.test(u)) add("I'm scared of "+t.fear+", if that helps you feel less alone."); if(/\b(hungry|comfort food|favourite food|favorite food)\b/i.test(u)) add("When I'm down, "+t.food+" fixes everything.");
    /* 57 quirk + 82 speech style */
    const q=S.get("quirk_"+c.id,1); if(q>0&&body.length>12&&Math.random()<(q===2?.6:.2)){ if(/yeah\?/.test(t.quirk)) body=body.replace(/[.!]$/,", yeah?"); else if(/mm-hm/.test(t.quirk)) body="Mm-hm. "+body; else if(/truly/.test(t.quirk)) body=body.replace(/\b(very|really)\b/i,"truly"); else if(/-ing/.test(t.quirk)) body=body.replace(/(\w)ing\b/g,"$1in'"); else if(/short bursts/.test(t.quirk)) body=body.replace(/, /g,". "); }
    const sp=S.get("speech_"+c.id,""); if(sp==="stammer") body=body.replace(/^(\w)(\w*)/,"$1-$1$2"); if(sp==="formal") body=body.replace(/\bcan't\b/gi,"cannot").replace(/\bdon't\b/gi,"do not").replace(/\bI'm\b/g,"I am").replace(/\byeah\b/gi,"yes").replace(/\bhey\b/gi,"good day"); if(sp==="slang") body=body.replace(/\bvery\b/gi,"mad").replace(/\bfriend\b/gi,"bestie").replace(/\bgood\b/gi,"solid")+" fr";
    /* 61 accessibility mentions */ if(t.access&&r>.985) add("*"+t.access.replace(/^(wears|uses|needs)/,"adjusts their")+"*");
    s=tag+body.trim();
  }catch(e){ console.error("[u8 s2]",e); }
  return s; };

/* hub entry also on every profile via openSheet2; quick entry in ⋯ */
A.more("🧬","Character sheet",()=>current?traits(current).align:"",()=>openSheet2());
A.whatsNew(["🧬 Deeper characters: journals, dream diaries, family trees, hometown maps, jobs and shifts, moods by time and weather, secrets that unlock with your bond, playlists and more"],"u8s2");
})();
