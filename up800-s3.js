/* AnimeSoul · 800 updates · Section 3: Story & roleplay (items 101–150).
   "Story Studio": a branching, procedurally written story engine with templates,
   save slots, a branch map, skill checks, inventory, quests, stamps and endings. On-device only. */
(function(){
"use strict";
const X=window.AS800, A=window.AS100; if(!X||window.__U8S3) return; window.__U8S3=true;
const {S,el,safe,sheet}=X; const K="story";
X.section(K,"🗺️","Story & roleplay");
const it=(n,label,run,o)=>X.item(K,n,label,run,o);

/* ---------- templates (all original settings) ---------- */
const TPL={
  mystery:{e:"🔍",n:"The Week of Missing Bells",kit:"mystery",places:["Clocktower Square","the Archive","Lantern Market","the Old Pier","the Bell Foundry"],goal:"find who stole the town's festival bells",beats:["A note is pinned to your door: the bells are gone.","A witness at {place} saw a shadow with a cart.","Footprints lead toward {place}, half washed by {wx}.","The thief's workshop is hidden under {place}.","Face to face with the culprit at {place}."],endings:["Case closed","The kind culprit","A new partnership","The bells ring again"]},
  heist:{e:"💎",n:"The Moonstone Job",places:["the Glass Museum","a rooftop café","the Canal Gate","the Vault Hall","the Night Train"],goal:"borrow the Moonstone back from a greedy collector",beats:["{c} slides a blueprint across the table.","You scout {place} at {time}.","The plan hits a snag at {place}.","Inside {place}: lasers, guards, and a ticking clock.","The getaway through {place}."],endings:["Clean escape","Caught, then forgiven","Moonstone returned","Legends of the city"]},
  rescue:{e:"🛟",n:"Lights in the Storm",places:["the Harbor","the Cliff Path","the Lighthouse","the Sea Caves","the Fishing Village"],goal:"rescue a lost ferry in a storm",beats:["A flare rises over the water.","You run to {place} through {wx}.","The radio crackles at {place}.","A rope, a boat, and {place} ahead.","Bringing everyone home to {place}."],endings:["Everyone safe","Hero of the harbor","A bond in the storm","Lighthouse keepers"]},
  festival:{e:"🏮",n:"Lantern Festival Night",places:["the Food Stalls","the Riverbank","the Shrine Steps","the Dance Ring","the Fireworks Hill"],goal:"make the festival night perfect",beats:["Lanterns go up all over town.","You wander {place} together at {time}.","A game stall at {place} challenges you.","{c} pulls you toward {place}.","Fireworks over {place}."],endings:["A night to remember","Festival champions","A quiet confession","Next year, again"]},
  travel:{e:"🧭",n:"Five Towns by Rail",places:["Brightwater","Copper Hollow","Saltmere","Juniper Ridge","the Last Station"],goal:"travel across five towns before the season ends",beats:["Two tickets, one map.","First stop: {place}.","Lost luggage in {place}.","A detour to {place} in {wx}.","Arriving at {place}."],endings:["Journey complete","Stayed in a town","Home changed you","Another ticket"]},
  dream:{e:"🌀",n:"The Upside-Down Dream",places:["a staircase to the sky","a library of whispers","a sea of clocks","a forest of doors","the dream's edge"],goal:"wake up — but rules here are odd: you can only tell the truth",beats:["You fall asleep and wake somewhere strange.","At {place}, gravity points sideways.","{c} only speaks in questions at {place}.","{place} rearranges itself every time you blink.","At {place}, a door marked EXIT."],endings:["Woke up together","Stayed one more night","Remembered everything","The dream was real"]},
  space:{e:"🚀",n:"Starship Kestrel",places:["the bridge","the hydroponics deck","the engine room","an asteroid field","a moon colony"],goal:"get the Kestrel home after a jump goes wrong",beats:["Alarms on the Kestrel.","Repairs at {place}.","A strange signal near {place}.","{place} is running out of air.","Docking at {place}."],endings:["Home port","New frontier","Captain's log","Stars between us"]},
  desert:{e:"🏜️",n:"Sands of the Glass Sea",places:["a dune caravan","the Mirage Well","a buried temple","the Salt Flats","the Oasis City"],goal:"cross the Glass Sea with the caravan",beats:["The caravan leaves at dawn.","Water runs low near {place}.","A sandstorm hides {place}.","Secrets at {place}.","The gates of {place}."],endings:["Caravan safe","Temple guardian","Desert stars","Oasis home"]},
  ocean:{e:"🌊",n:"Below the Coral Gate",places:["a glass submarine","the Coral Gate","a sunken library","the Whale Road","the Pearl City"],goal:"find the lost Pearl City underwater",beats:["A diving bell and an old map.","Through {place}.","A current pulls you toward {place}.","{place} glows in the dark.","The domes of {place}."],endings:["City found","Kept the secret","Friends of the deep","Back to the surface"]},
  court:{e:"⚖️",n:"Trial at the Moon Court",places:["the court steps","the witness room","the archive","the judge's garden","the great hall"],goal:"prove an innocent friend didn't do it — by talking, not fighting",beats:["{c} is accused of a theft they didn't commit.","Gathering clues at {place}.","A witness at {place} changes their story.","Evidence hidden in {place}.","Closing words in {place}."],endings:["Not guilty","Truth revealed","The real culprit forgiven","A new advocate"]},
  kitchen:{e:"🍲",n:"Kitchen of the Night Market",places:["the stall","the spice shop","the fish market","the competition tent","the night market stage"],goal:"win the night market cook-off",beats:["{c} signs you both up for the cook-off.","Shopping at {place}.","A rival sabotages your stove at {place}.","Plating in {place}.","Judging on {place}."],endings:["Gold ladle","Crowd favourite","Friendly rivals","A stall of your own"]},
  workshop:{e:"🛠️",n:"The Clockmaker's Apprentice",places:["the workshop","the scrapyard","the tower clock","the guild hall","the town square"],goal:"fix the great tower clock before New Year",beats:["The tower clock stops.","Parts hunting at {place}.","A gear is missing at {place}.","The guild doubts you at {place}.","Midnight at {place}."],endings:["On time","Guild masters","A clock for two","New Year's kiss of light"]},
  campfire:{e:"🔥",n:"Three by the Campfire",places:["the campsite","the lake","the ridge","the old cabin","under the stars"],goal:"a night of stories with three friends",beats:["Tents up, fire lit.","A ghost story at {place}.","Someone goes missing near {place}… as a prank.","Truth or dare at {place}.","Sunrise at {place}."],endings:["Best friends","Secret shared","Sunrise promise","Every summer"]},
  train:{e:"🚆",n:"Window Seat",places:["the dining car","the window seat","a tunnel","a mountain bridge","the terminal"],goal:"one long train ride, and one honest talk",beats:["The train pulls away.","Rice fields slide past from {place}.","Darkness in {place}.","The view from {place} takes your breath.","Arriving at {place}."],endings:["Same destination","Different stops","Ride again","Window letters"]},
  history:{e:"🏯",n:"Old Kingdom of Asheva",places:["the palace market","the scribe hall","the river fort","the royal garden","the throne room"],goal:"an alternate-history tale in an original kingdom",beats:["Asheva, many years ago.","A message hidden in {place}.","Intrigue at {place}.","A secret meeting in {place}.","Before the crown in {place}."],endings:["Peace treaty","Royal scribe","Exiled together","A new dynasty"]},
  memory:{e:"🫧",n:"Do You Remember Me?",places:["a hospital garden","your usual café","the old photo booth","the bridge where you met","home"],goal:"{c} lost their memory. Reintroduce yourself.",beats:["{c} looks at you like a stranger.","You take them to {place}.","A memory flickers at {place}.","A photo at {place} makes them cry.","At {place}, they say your name."],endings:["Remembered","New beginning","Some things forgotten","Love again"]},
  betrayal:{e:"🗡️",n:"Broken Oath",places:["the guild","the bridge","the safehouse","the watchtower","the meeting stone"],goal:"{c} betrayed you. Is it repairable?",beats:["The news reaches you: {c} sided with the rivals.","Confronting them at {place}.","Their reasons, at {place}.","A test of trust at {place}.","At {place}, an oath renewed — or not."],endings:["Forgiven","Trust rebuilt slowly","Parted ways","Stronger than before"]},
  retire:{e:"🌻",n:"After the Adventures",places:["the cottage","the village market","the orchard","the pond","the porch"],goal:"slow life after the adventuring years",beats:["The swords are hung up for good.","Morning at {place}.","Neighbours visit {place}.","A small problem at {place}.","Evening on {place}."],endings:["Simple happiness","Village heroes","Grandkids' stories","One last little quest"]},
  silent:{e:"🖼️",n:"A Chapter Without Words",places:["🌅","🌧️","🌉","🌌","🏠"],goal:"a story told only in images",silent:true,beats:["🌅 ✨ 🚶","🌧️ ☂️ 🤝","🌉 🎐 💭","🌌 🔭 💫","🏠 🍵 ❤️"],endings:["🌸","🌙","🌈","⭐"]}
};
const DIFF={light:{n:"Light slice-of-life",dc:4},high:{n:"High stakes",dc:12}};
const SKILLS=["charm","wit","courage","care"];
const ITEMS=["a brass key","a folded map","a lantern","a lucky coin","a sketchbook","a rope","a sealed letter","a music box","a pressed flower","a compass"];
const RUMORS=["Someone saw lights in {place} at midnight.","The baker says {c} has been practising something in secret.","A stranger keeps asking about you.","The weather will turn tomorrow.","Old Mrs. Ito swears the river sings at night.","Nobody has opened {place} in years."];
const CHORUS=["The villagers whisper: “Brave choice.”","A kid shouts: “Do it again!”","The baker shakes her head, smiling.","Someone in the crowd claps slowly.","An old fisherman nods: “Good instincts.”","Two gossips exchange a look."];
const RIDDLES=[["I have keys but open no doors. What am I?","piano"],["The more you take, the more you leave behind. What are they?","footsteps"],["What has hands but cannot clap?","clock"],["What gets wetter the more it dries?","towel"],["I speak without a mouth and hear without ears. What am I?","echo"]];
const WX=["clear skies","soft rain","fog","a warm breeze","a thunderstorm","snowfall"], TIMES=["dawn","noon","dusk","midnight","late afternoon","early morning"];

/* ---------- state ---------- */
const slotKey=(c,i)=>"st_"+c.id+"_"+i;
const curSlot=c=>S.get("stslot_"+c.id,0);
function getRun(c){ return S.get(slotKey(c,curSlot(c)),null); }
function setRun(c,r){ S.set(slotKey(c,curSlot(c)),r); }
function newRun(c,tpl,opt){ const o=opt||{}; return {tpl,ch:0,path:[],stats:{charm:1,wit:1,courage:1,care:1},inv:[],flags:{},visited:[],quests:[{id:"q1",t:"Help someone in town",done:false},{id:"q2",t:"Find a lost item",done:false}],rumor:null,diff:o.diff||S.get("stdiff","light"),pov:o.pov||S.get("stpov","second"),tense:o.tense||S.get("sttense","present"),coop:!!o.coop,turn:0,ng:o.ng||0,started:Date.now(),wx:WX[A.hash(c.id+Date.now())%WX.length],letters:[]}; }
const passport=()=>S.get("passport",[]);
const books=()=>S.get("scriptbook",[]);
function todaysWorldWeather(c){ return WX[A.hash((c?c.id:"")+dayStr())%WX.length]; }

/* ---------- narration ---------- */
function fill(s,c,run,place){ return String(s).replace(/\{c\}/g,c.short).replace(/\{place\}/g,place).replace(/\{wx\}/g,run.wx).replace(/\{time\}/g,TIMES[(run.ch+A.hash(c.id))%TIMES.length]); }
function voiceNar(s,run){ let t=s; if(run.pov==="first") t=t.replace(/\byou are\b/gi,"I am").replace(/\byour\b/gi,"my").replace(/\byou\b/gi,"I"); if(run.pov==="third") t=t.replace(/\byou are\b/gi,"they are").replace(/\byour\b/gi,"their").replace(/\byou\b/gi,"they"); if(run.tense==="past") t=t.replace(/\b(is)\b/g,"was").replace(/\b(are)\b/g,"were").replace(/\b(looks)\b/g,"looked").replace(/\b(rises)\b/g,"rose").replace(/\b(leads)\b/g,"led").replace(/\b(says)\b/g,"said"); return t; }
function scene(c,run){ const T=TPL[run.tpl]; const place=T.places[run.ch%T.places.length]; const beat=fill(T.beats[run.ch],c,run,place); if(T.silent) return {place,text:beat};
  const r=A.seeded(c.id+run.tpl+run.ch+run.path.join("")); const f=a=>a[Math.floor(r()*a.length)];
  const wx=run.wx, tm=TIMES[(run.ch+A.hash(c.id))%TIMES.length];
  const lines=[beat,"It's "+tm+", with "+wx+" over "+place+".",f([c.short+" glances at you, waiting to see what you'll do.",c.short+" grips your sleeve: “Stay close.”",c.short+" grins. “This is the fun part.”",c.short+" is quiet, thinking hard."])];
  if(run.rumor) lines.push("(You remember the rumor: "+run.rumor+")");
  if(run.prev) lines.unshift(run.prev);
  return {place,text:voiceNar(lines.join(" "),run)}; }
function choicesFor(c,run){ const T=TPL[run.tpl]; const r=A.seeded(c.id+run.tpl+"ch"+run.ch); const f=a=>a[Math.floor(r()*a.length)];
  if(T.silent) return [["➡️","care"],["🤝","charm"],["💡","wit"]];
  const pool={charm:["Talk your way through it","Make them laugh","Ask kindly for help"],wit:["Look for a clever shortcut","Study the details","Set a small trap"],courage:["Go first, no hesitation","Take the risky path","Stand your ground"],care:["Check on "+c.short+" first","Help a stranger nearby","Take the slow, safe way"]};
  const ks=SKILLS.slice().sort(()=>r()-.5).slice(0,3); return ks.map(k=>[f(pool[k]),k]); }

/* ---------- UI ---------- */
A.css(`
.st-bar{display:flex;gap:.3rem;flex-wrap:wrap;margin-bottom:.5rem}
.st-nar{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:1rem;padding:.8rem;line-height:1.55;font-size:.9rem;white-space:pre-wrap}
.st-nar.silent{font-size:2.4rem;text-align:center;letter-spacing:.3rem}
.st-meta{font-size:.7rem;color:var(--muted);margin:.35rem 0}
.st-ch{display:flex;flex-direction:column;gap:.4rem;margin-top:.7rem}
.st-ch button{border:1px solid var(--line);background:var(--card);color:#fff;border-radius:.9rem;padding:.65rem .8rem;text-align:left;cursor:pointer;font:inherit;font-size:.86rem;min-height:44px}
.st-ch button:hover,.st-ch button:focus{border-color:var(--accent);outline:none}
.st-ch small{display:block;color:var(--muted);font-size:.68rem}
.st-timer{height:4px;background:var(--accent);border-radius:2px;transition:width 1s linear}
.st-map{font-size:.78rem;line-height:1.7}
.st-map .n{display:inline-block;border:1px solid var(--line);border-radius:.6rem;padding:.1rem .45rem;margin:.1rem;background:var(--card)}
.st-comic{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:.4rem}
.st-comic div{border:2px solid #fff;border-radius:.4rem;padding:.5rem;background:#fff1;font-size:.72rem;min-height:90px;position:relative}
.st-comic div b{display:block;font-size:1.4rem}
.st-stamp{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:84px;height:84px;border:3px dashed var(--accent);border-radius:50%;margin:.25rem;font-size:.62rem;text-align:center;transform:rotate(-8deg);padding:.3rem}
.st-credits{height:220px;overflow:hidden;position:relative;text-align:center;font-size:.85rem}
.st-credits div{position:absolute;width:100%;animation:stcr 14s linear forwards}
@keyframes stcr{from{top:100%}to{top:-180%}}
`);
let timerT=null;
function openStudio(){ const c=current; if(!c) return toast("Open a chat first"); const run=getRun(c); if(run&&run.ch<TPL[run.tpl].beats.length) return play(c); pickTemplate(c); }
function pickTemplate(c,opt){ const b=sheet("u8-st","🗺️ Story Studio · "+c.short,"Pick a story. Slot "+(curSlot(c)+1)+" of 3."); const w=el("div",{class:"as8-grid"});
  Object.keys(TPL).forEach(k=>{ const T=TPL[k]; if(k==="rainy") return; const x=el("button",{type:"button"},T.e+" "+esc(T.n)+"<br><i>"+esc(fill(T.goal,c,{wx:"",ch:0},""))+"</i>"); x.onclick=()=>{ setRun(c,newRun(c,k,opt)); play(c); }; w.appendChild(x); });
  b.appendChild(w); toolbar(b,c,true); openSheet("u8-st"); }
function toolbar(b,c,lite){ const bar=el("div",{class:"st-bar",style:"margin-top:.7rem"}); const T=[["💾 Slots",()=>openSlots(c)],["🛂 Passport",openPassport],["📚 Script book",openBook],["⚙️ Settings",()=>openSettings(c)]]; if(!lite) T.unshift(["🗺 Map",()=>openMap(c)],["🎒 Items",()=>openInv(c)],["📜 Quests",()=>openQuests(c)],["📰 News",()=>openNews(c)]); T.forEach(([l,f])=>{ const x=el("button",{type:"button",class:"as-chip"},l); x.onclick=f; bar.appendChild(x); }); b.appendChild(bar); }
function play(c,skipNar){ clearInterval(timerT); const run=getRun(c); if(!run) return pickTemplate(c); const T=TPL[run.tpl];
  if(run.ch>=T.beats.length) return ending(c,run);
  const sc=scene(c,run); if(!run.visited.includes(sc.place)){ run.visited.push(sc.place); const pins=S.get("pins_"+c.id,[]); if(!pins.includes(sc.place)){ pins.push(sc.place); S.set("pins_"+c.id,pins.slice(-60)); } setRun(c,run); }
  const b=sheet("u8-st",T.e+" "+T.n,"Chapter "+(run.ch+1)+" of "+T.beats.length+" · "+DIFF[run.diff].n+(run.coop?" · Co-op: "+(run.turn%2?"Player 2":"Player 1")+"'s turn":"")+(run.ng?" · New Game+ "+run.ng:""));
  toolbar(b,c);
  const nar=el("div",{class:"st-nar"+(T.silent?" silent":"")}); nar.textContent=skipNar?"…":sc.text; b.appendChild(nar);
  if(S.get("comicmode",false)&&!T.silent&&!skipNar){ nar.classList.add("u8-comicmode"); nar.innerHTML=sc.text.split(/(?<=[.!?”])\s+/).map(x=>"<span>"+esc(x)+"</span>").join(""); }
  if(run.titled!==run.ch&&X.titleCard){ run.titled=run.ch; setRun(c,run); X.titleCard("Chapter "+(run.ch+1)+" · "+sc.place); }
  if(!skipNar&&!T.silent){ const cut=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.4rem"},"⏭ Cut scene"); cut.onclick=()=>{ nar.textContent=sc.text.split(". ")[0]+"."; cut.remove(); }; b.appendChild(cut); }
  if(run.ng&&!T.silent) b.appendChild(el("p",{class:"st-meta"},"🎙 Commentary: “"+esc(c.short)+": I remember this part. Last time you "+esc(run.path[run.ch]||"hesitated")+".”"));
  b.appendChild(el("p",{class:"st-meta"},"Stats · "+SKILLS.map(k=>k+" "+run.stats[k]).join(" · ")+(run.inv.length?" · 🎒 "+run.inv.length:"")));
  const box=el("div",{class:"st-ch"}); const chs=choicesFor(c,run);
  chs.forEach(([lab,skill],i)=>{ const big=(A.hash(c.id+run.tpl+run.ch+i)%4===0); const x=el("button",{type:"button"},esc(lab)+"<small>"+skill+" check"+(big?" · ⚠ this choice changes a lot":"")+"</small>"); x.onclick=()=>choose(c,run,lab,skill,big); box.appendChild(x); });
  if(run.inv.length&&!T.silent){ const x=el("button",{type:"button"},"🎒 Use "+esc(run.inv[0])+"<small>item · always succeeds</small>"); x.onclick=()=>{ const itm=run.inv.shift(); choose(c,run,"Used "+itm,"item",false); }; box.appendChild(x); }
  if(run.ch===2&&!run.flags.riddle&&!T.silent){ const rd=RIDDLES[A.hash(c.id+run.tpl)%RIDDLES.length]; const x=el("button",{type:"button"},"🧩 Solve "+esc(c.short)+"'s riddle<small>side puzzle · they won't spoil it</small>"); x.onclick=()=>X.askText("Riddle",rd[0],"Your answer","",a=>{ if(a.toLowerCase().includes(rd[1])){ run.flags.riddle=true; run.stats.wit++; run.inv.push(ITEMS[A.hash(rd[1])%ITEMS.length]); setRun(c,run); toast("Correct! +1 wit and an item"); } else toast(c.short+": “Nope. Try again later. I'm not telling!”"); play(c); }); box.appendChild(x); }
  b.appendChild(box);
  if(S.get("sttimed",false)&&!T.silent){ const bar=el("div",{class:"st-timer",style:"width:100%"}); b.insertBefore(bar,box); let left=30; timerT=setInterval(()=>{ left--; bar.style.width=(left/30*100)+"%"; if(left<=0){ clearInterval(timerT); toast("Time's up!"); const ch=chs[A.hash(Date.now())%chs.length]; choose(c,run,ch[0]+" (time ran out)",ch[1],false); } },1000); }
  const pause=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.6rem"},"⏸ Pause and resume later"); pause.onclick=()=>{ clearInterval(timerT); closeSheet("u8-st"); toast("Saved. Open Story Studio to continue."); }; b.appendChild(pause);
  if(S.get("radioplay",false)&&!skipNar&&!T.silent&&!window.__u8smoke){ try{ speakText(sc.text,c,{force:true}); }catch(_){} }
  openSheet("u8-st"); }
function choose(c,run,lab,skill,big){ clearInterval(timerT); const dc=DIFF[run.diff].dc; let ok=true, roll=0;
  if(skill!=="item"){ roll=1+A.hash(c.id+run.ch+lab+run.started)%12; ok=roll+run.stats[skill]*2>=dc; }
  run.path.push(lab); if(skill!=="item"&&ok) run.stats[skill]++;
  let note=skill==="item"?"It works perfectly.":(ok?"✅ "+skill+" check passed ("+roll+"+"+run.stats[skill]+").":"❌ "+skill+" check failed, but you fail forward: a new path opens.");
  if(!ok){ run.flags["fail"+run.ch]=true; run.flags.detours=(run.flags.detours||0)+1; }
  if(big){ run.flags["big"+run.ch]=lab; if(S.get("stingers",true)&&X.stinger) X.stinger(); }
  if(A.hash(lab+run.ch)%3===0&&run.inv.length<5){ const itm=ITEMS[A.hash(c.id+lab)%ITEMS.length]; if(!run.inv.includes(itm)){ run.inv.push(itm); note+=" You found "+itm+"."; } }
  if(/stranger|help/i.test(lab)){ const q=run.quests.find(q=>q.id==="q1"); if(q) q.done=true; }
  if(/item|map|details/i.test(lab)){ const q=run.quests.find(q=>q.id==="q2"); if(q) q.done=true; }
  run.rumor=fill(RUMORS[A.hash(c.id+run.ch+lab)%RUMORS.length],c,run,TPL[run.tpl].places[(run.ch+1)%5]);
  run.prev=note+" "+CHORUS[A.hash(lab)%CHORUS.length];
  if(run.coop) run.turn++;
  run.letters.push(letter(c,run,lab,ok));
  run.ch++; setRun(c,run); try{ addAff(c.id,ok?3:1); }catch(_){}
  if(run.ch<TPL[run.tpl].beats.length&&S.get("stletters",true)&&run.ch%2===0) showLetter(c,run); else play(c); }
function letter(c,run,lab,ok){ return "Dear you,\n"+(ok?"You were amazing today when you chose to "+lab.toLowerCase()+".":"Today didn't go as planned when you tried to "+lab.toLowerCase()+", but I'm glad we did it together.")+"\nTomorrow, "+TPL[run.tpl].places[run.ch%5]+".\n— "+c.short; }
function showLetter(c,run){ const b=sheet("u8-st","💌 A letter from "+c.short,"Between chapters."); b.appendChild(el("div",{class:"as8-journal"},esc(run.letters[run.letters.length-1]).replace(/\n/g,"<br>")+(X.waxSeal?X.waxSeal(c):""))); b.appendChild(el("p",{class:"st-meta"},"📣 Rumor board: "+esc(run.rumor)));
  const n=el("button",{type:"button",class:"cta",style:"margin-top:.6rem"},"Next chapter ▸"); n.onclick=()=>play(c); b.appendChild(n); const rc=el("button",{type:"button",class:"as-pill-btn",style:"margin:.6rem 0 0 .4rem"},"📖 Recap comic"); rc.onclick=()=>openComic(c); b.appendChild(rc); openSheet("u8-st"); }
function endingOf(run){ const T=TPL[run.tpl]; const top=SKILLS.slice().sort((a,b)=>run.stats[b]-run.stats[a])[0]; const i=(run.flags.detours||0)>=3?1:top==="care"||top==="charm"?2:top==="courage"?0:3; return T.endings[i]; }
function ending(c,run){ const T=TPL[run.tpl]; const end=endingOf(run);
  if(!run.done){ run.done=true; setRun(c,run); const p=passport(); if(!p.some(x=>x.c===c.id&&x.t===run.tpl&&x.e===end)) p.push({c:c.id,t:run.tpl,e:end,at:Date.now()}); S.set("passport",p);
    const bk=books(); bk.push({c:c.id,name:c.short,tpl:T.n,end,path:run.path,letters:run.letters,at:Date.now()}); S.set("scriptbook",bk.slice(-50));
    const fl=S.get("flashbacks",[]); const fk=c.id+":"+run.tpl; if(!fl.includes(fk)) fl.push(fk); S.set("flashbacks",fl); playTheme(c.id+end); }
  const b=sheet("u8-st","🎬 "+T.n+": "+end,"The end. Your choices made this ending."); if(X.letterbox){ X.letterbox(true); setTimeout(()=>X.letterbox(false),4000); }
  /* 117 epilogue slides */ const slides=[T.e+" "+end,c.short+" "+["keeps "+(run.inv[0]||"a small souvenir")+" on their shelf.","still talks about "+(run.path[0]||"the start").toLowerCase()+".","writes it all down in their journal.","smiles whenever "+T.places[0]+" comes up."][A.hash(end)%4],"Detours taken: "+(run.flags.detours||0)+" · Places visited: "+run.visited.length,"Strongest trait: "+SKILLS.slice().sort((a,b)=>run.stats[b]-run.stats[a])[0]];
  let si=0; const sl=el("div",{class:"st-nar",style:"min-height:90px;text-align:center;font-size:1rem"},esc(slides[0])); b.appendChild(sl); const nx=el("button",{type:"button",class:"as-pill-btn",style:"margin:.4rem 0"},"Next slide ▸"); nx.onclick=()=>{ si=(si+1)%slides.length; sl.textContent=slides[si]; }; b.appendChild(nx);
  /* 135 relationship flags revealed */ b.appendChild(el("p",{class:"st-meta"},"🔓 Relationship flags: "+(Object.keys(run.flags).filter(k=>k.startsWith("big")).map(k=>"“"+run.flags[k]+"” mattered").join(", ")||"you played it steady")+". "+c.short+" trust +"+(run.stats.care+run.stats.charm)+"."));
  const acts=el("div",{class:"st-bar"}); [["🎵 Ending theme",()=>playTheme(c.id+end)],["🎞 Credits",()=>credits(c,run)],["📖 Recap comic",()=>openComic(c)],["🔁 What-if reboot",()=>{ setRun(c,newRun(c,run.tpl,{diff:run.diff})); play(c); }],["➕ New Game+",()=>{ const r=newRun(c,run.tpl,{diff:"high",ng:(run.ng||0)+1}); r.path=[]; r.prevPath=run.path; setRun(c,r); const rr=getRun(c); rr.path=[]; play(c); }],["📚 New story",()=>pickTemplate(c)]].forEach(([l,f])=>{ const x=el("button",{type:"button",class:"as-chip"},l); x.onclick=f; acts.appendChild(x); }); b.appendChild(acts); openSheet("u8-st"); }
function playTheme(seed){ const r=A.seeded(seed); const sc=[262,294,330,392,440,523,587]; for(let i=0;i<10;i++){ const f=sc[Math.floor(r()*sc.length)]; setTimeout(()=>tone(f,f,.35,.05),i*300); } }
function credits(c,run){ const b=sheet("u8-cr","🎞 Credits",""); const cast=[c.short+" as themselves","You as the lead"].concat(A.originals().filter(o=>o.id!==c.id).slice(A.hash(run.tpl)%20,A.hash(run.tpl)%20+4).map(o=>o.short+" as a villager")); const d=el("div",{class:"st-credits"},'<div><h3>'+esc(TPL[run.tpl].n)+'</h3>'+cast.map(x=>'<p>'+esc(x)+'</p>').join("")+'<p>Written by your choices</p><p>Music: generated live</p><p>AnimeSoul Story Studio</p></div>'); b.appendChild(d); openSheet("u8-cr"); playTheme(c.id+"cr"); }
function openMap(c){ const run=getRun(c); const b=sheet("u8-map","🗺 Story map","Every branch you took, and every place you've pinned."); if(run){ const T=TPL[run.tpl]; let h='<div class="st-map">'; T.beats.forEach((bt,i)=>{ const took=run.path[i]; h+='<div>Ch.'+(i+1)+' · '+esc(T.places[i])+': '+(took?'<span class="n">✔ '+esc(took)+'</span>':(i===run.ch?'<span class="n">▶ now</span>':'<span class="n" style="opacity:.5">?</span>'))+(run.flags["fail"+i]?' <span class="n">↪ detour</span>':'')+'</div>'; }); h+='</div>'; b.insertAdjacentHTML("beforeend",h); }
  const pins=S.get("pins_"+c.id,[]); b.appendChild(el("p",{class:"as-note",style:"margin-top:.6rem"},"📍 Places visited with "+esc(c.short)+": "+(pins.length?pins.map(esc).join(" · "):"none yet"))); openSheet("u8-map"); }
function openInv(c){ const run=getRun(c)||{inv:[]}; const b=sheet("u8-inv","🎒 Story items","Use them in a later chapter, or craft a gift."); run.inv.forEach(i=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+esc(i)+'</b></div>'))); if(!run.inv.length) b.appendChild(el("p",{class:"as-note"},"No items yet. Choices and riddles find them."));
  if(run.inv.length>=2){ const g=el("button",{type:"button",class:"cta"},"🎁 Craft a gift from two items"); g.onclick=()=>{ const a=run.inv.shift(), z=run.inv.shift(); const gift="a handmade "+["charm","keepsake box","bracelet","lantern"][A.hash(a+z)%4]; const gs=S.get("crafted_"+c.id,[]); gs.push(gift); S.set("crafted_"+c.id,gs); setRun(c,run); closeSheet("u8-inv"); addAff(c.id,8); X.say("[delighted] You made me "+gift+" from "+a+" and "+z+"? I'll keep it forever."); }; b.appendChild(g); } openSheet("u8-inv"); }
function openQuests(c){ const run=getRun(c); const b=sheet("u8-q","📜 Side quests","Optional. Ignore them or finish them."); if(!run) return; run.quests.forEach(q=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+(q.done?"✅ ":"⬜ ")+esc(q.t)+'</b></div>'))); const lf=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.5rem"},"🔎 Lost & found: look for a missing item"); lf.onclick=()=>{ const itm=ITEMS[A.hash(c.id+Date.now())%ITEMS.length]; if(Math.random()<.6){ run.inv.push(itm); const q=run.quests.find(q=>q.id==="q2"); if(q) q.done=true; setRun(c,run); toast("Found "+itm+"!"); } else toast("Nothing here. Try again after the next chapter."); openQuests(c); }; b.appendChild(lf); openSheet("u8-q"); }
function openNews(c){ const run=getRun(c); const T=run?TPL[run.tpl]:TPL.festival; const b=sheet("u8-news","📰 World news","Headlines that hint at what's next."); const r=A.seeded(c.id+dayStr()); [T.places[(run?run.ch:0)%5]+" closed for 'repairs'. Locals suspicious.","Weather service: "+todaysWorldWeather(c)+" expected.","Festival in "+festivalCountdown()+".","Interview: "+c.short+" says “something big is coming.”"].forEach(h=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+esc(h)+'</b></div>'))); openSheet("u8-news"); }
function festivalCountdown(){ const now=new Date(); const f=new Date(now.getFullYear(),now.getMonth()+(now.getDate()>20?1:0),20,19,0,0); const ms=f-now; const d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/3600e3); return d+"d "+h+"h"; }
function openSlots(c){ const b=sheet("u8-slots","💾 Story slots","Three parallel stories per character."); for(let i=0;i<3;i++){ const r=S.get(slotKey(c,i),null); const x=el("button",{type:"button",class:"as-item"+(curSlot(c)===i?" on":"")},'<div class="grow"><b>Slot '+(i+1)+(curSlot(c)===i?" · current":"")+'</b><small>'+(r?esc(TPL[r.tpl].n)+" · chapter "+Math.min(r.ch+1,5)+(r.done?" · finished":""):"Empty")+'</small></div>'); x.onclick=()=>{ S.set("stslot_"+c.id,i); closeSheet("u8-slots"); openStudio(); }; b.appendChild(x); } openSheet("u8-slots"); }
function openPassport(){ const p=passport(); const b=sheet("u8-pp","🛂 Endings passport",p.length+" ending stamp"+(p.length===1?"":"s")+" collected."); const w=el("div"); p.forEach(x=>{ const c=byId(x.c); w.appendChild(el("span",{class:"st-stamp"},'<b style="font-size:1.2rem">'+(TPL[x.t]?TPL[x.t].e:"⭐")+'</b>'+esc(x.e)+'<br>'+esc(c?c.short:""))); }); if(!p.length) w.innerHTML='<p class="as-note">Finish a story to get your first stamp.</p>'; b.appendChild(w); openSheet("u8-pp"); }
function openBook(){ const bk=books(); const b=sheet("u8-bk","📚 Script book","Your finished stories, written out."); bk.slice().reverse().forEach(x=>{ const d=el("div",{class:"as8-journal"}); d.innerHTML="<b>"+esc(x.tpl)+"</b> with "+esc(x.name)+" · <i>"+esc(x.end)+"</i><br>"+x.path.map((p,i)=>"Ch."+(i+1)+": "+esc(p)).join("<br>"); b.appendChild(d); });
  if(!bk.length) b.appendChild(el("p",{class:"as-note"},"Finish a story to add it here.")); else { const e=el("button",{type:"button",class:"cta"},"⬇ Download script book"); e.onclick=()=>dl("animesoul-script-book.txt",new Blob([bk.map(x=>x.tpl+" with "+x.name+" — "+x.end+"\n"+x.path.map((p,i)=>"Chapter "+(i+1)+": "+p).join("\n")+"\n\n"+x.letters.join("\n\n")).join("\n\n———\n\n")],{type:"text/plain"})); b.appendChild(e); } openSheet("u8-bk"); }
function openComic(c){ const run=getRun(c); if(!run||!run.path.length) return toast("Play a chapter first"); const b=sheet("u8-comic","📖 Recap comic","Previously…"); const g=el("div",{class:"st-comic"}); run.path.forEach((p,i)=>g.appendChild(el("div",null,"<b>"+["💥","😮","🏃","💬","✨"][i%5]+"</b>Ch."+(i+1)+": "+esc(p)))); b.appendChild(g); openSheet("u8-comic"); }
function openSettings(c){ const b=sheet("u8-sts","⚙️ Story settings","");
  const row=(lab,key,opts)=>{ b.appendChild(el("p",{class:"as-note"},lab)); const w=el("div",{class:"as-chips"}); opts.forEach(([v,t])=>{ const x=el("button",{type:"button",class:"as-chip"+(S.get(key,opts[0][0])===v?" on":"")},t); x.onclick=()=>{ S.set(key,v); const r=getRun(c); if(r){ if(key==="stdiff") r.diff=v; if(key==="stpov") r.pov=v; if(key==="sttense") r.tense=v; setRun(c,r); } openSettings(c); }; w.appendChild(x); }); b.appendChild(w); };
  row("Difficulty","stdiff",[["light","🌤 Light slice-of-life"],["high","⚡ High stakes"]]); row("Narrator point of view","stpov",[["second","You"],["first","I"],["third","They"]]); row("Tense","sttense",[["present","Present"],["past","Past"]]); row("Timed choices (30 seconds)","sttimed",[[false,"Off"],[true,"On"]]); row("Letters between chapters","stletters",[[true,"On"],[false,"Off"]]); openSheet("u8-sts"); }

/* ---------- other section 3 entry points ---------- */
function startTpl(k,opt){ const c=current; setRun(c,newRun(c,k,opt)); play(c); }
it(101,"Story map of every branch",()=>openMap(current),{chat:true});
it(102,"Three story slots per character",()=>openSlots(current),{chat:true});
it(103,"Mystery case (week-long)",()=>startTpl("mystery"),{chat:true});
it(104,"Heist, rescue and festival stories",()=>X.choose("Pick a template","",[["💎 Heist","","heist"],["🛟 Rescue","","rescue"],["🏮 Festival","","festival"]],k=>startTpl(k)),{chat:true});
it(105,"Travel arc: new town each chapter",()=>startTpl("travel"),{chat:true});
it(106,"Flashback episodes",()=>{ const fl=S.get("flashbacks",[]).filter(x=>x.startsWith(current.id+":")); if(!fl.length) return toast("Finish a story with "+current.short+" to unlock a flashback"); const k=fl[fl.length-1].split(":")[1]; X.card("<h4>🎞 Flashback</h4>"+esc("Years before the "+TPL[k].n.toLowerCase()+", a younger "+current.short+" stood at "+TPL[k].places[0]+", promising themselves they'd be braver one day. They didn't know you yet.")); },{chat:true});
it(107,"Dream chapter with odd rules",()=>startTpl("dream"),{chat:true});
it(108,"“What if” reboot of a finished story",()=>{ const r=getRun(current); if(!r||!r.done) return toast("Finish a story first"); startTpl(r.tpl,{diff:r.diff}); },{chat:true});
it(109,"Timed choices (30 seconds)",()=>{ const on=!S.get("sttimed",false); S.set("sttimed",on); toast(on?"Choices now expire in 30 seconds":"Timed choices off"); });
it(110,"Letters between chapters",()=>{ const on=!S.get("stletters",true); S.set("stletters",on); toast(on?"Letters on":"Letters off"); });
it(111,"Rumor board",()=>{ const r=getRun(current); toast(r&&r.rumor?"📣 "+r.rumor:"Rumors appear after your first choice"); },{chat:true});
it(112,"Weather and time in every scene",()=>toast("Each scene has its own weather and time of day"));
it(113,"Story inventory",()=>openInv(current),{chat:true});
it(114,"Skill checks: charm, wit, courage, care",()=>toast("Each choice rolls a skill check. Passing raises that skill"));
it(115,"Fail forward",()=>toast("A failed check opens a detour instead of a game over"));
it(116,"Co-op chapter (pass the phone)",()=>{ X.choose("Co-op","Two players take turns choosing on this device. Online co-op needs a server, so it's sample-only for now.",Object.keys(TPL).filter(k=>!TPL[k].silent).map(k=>[TPL[k].e+" "+TPL[k].n,"",k]),k=>startTpl(k,{coop:true})); },{chat:true});
it(117,"Epilogue slides",()=>toast("Finish a story to see its epilogue slides"));
it(118,"Recap comics",()=>openComic(current),{chat:true});
it(119,"Festival countdown clock",()=>toast("🏮 Next festival in "+festivalCountdown()));
it(120,"Endings passport",openPassport);
it(121,"Side quests",()=>openQuests(current),{chat:true});
it(122,"Villager chorus",()=>toast("After each choice the villagers comment on it"));
it(123,"Story difficulty",()=>openSettings(current),{chat:true});
it(124,"Pause and resume stories",()=>toast("Your place is saved automatically. Tap ⏸ to leave and come back"));
it(125,"Character diaries (spoiler-free)",()=>{ const r=getRun(current); X.card("<h4>📔 "+esc(current.short)+"'s diary</h4>"+esc(r?"Today we were at "+(r.visited[r.visited.length-1]||"home")+". I won't write what happens next. I don't want to jinx it.":"Nothing to write yet. Maybe a story soon?")); },{chat:true});
it(126,"Map pins for visited places",()=>openMap(current),{chat:true});
it(127,"Craft a gift in-story",()=>openInv(current),{chat:true});
it(128,"Court, workshop and kitchen scenes",()=>X.choose("Scene kit","",[["⚖️ Court","","court"],["🛠️ Workshop","","workshop"],["🍲 Kitchen","","kitchen"]],k=>startTpl(k)),{chat:true});
it(129,"Silent chapter (images only)",()=>startTpl("silent"),{chat:true});
it(130,"Talk-down confrontation, no fighting",()=>startTpl("court"),{chat:true});
it(131,"Seasonal prologue",()=>{ const m=new Date().getMonth(); const s=m<2||m===11?"harmattan winter":m<5?"spring rains":m<8?"high summer":"golden autumn"; X.card("<h4>🍂 Prologue: "+esc(s)+"</h4>"+esc("This year begins in "+s+". "+current.short+" says it feels like a year for "+["new beginnings","old promises","brave choices","quiet growth"][A.hash(current.id+new Date().getFullYear())%4]+".")); },{chat:true});
it(132,"Train-ride chapter",()=>startTpl("train"),{chat:true});
it(133,"Narrator tense and point of view",()=>openSettings(current),{chat:true});
it(134,"Cut-scene skip button",()=>toast("Tap ⏭ Cut scene to jump to the decision"));
it(135,"Relationship flags after the ending",()=>toast("Finish a story to see which choices mattered"));
it(136,"New Game+ with commentary",()=>{ const r=getRun(current); if(!r||!r.done) return toast("Finish a story to unlock New Game+"); const n=newRun(current,r.tpl,{diff:"high",ng:(r.ng||0)+1}); n.path=[]; setRun(current,n); play(current); },{chat:true});
it(137,"Ending themes",()=>playTheme(current.id+"theme"),{chat:true});
it(138,"World news feed",()=>openNews(current),{chat:true});
it(139,"Lost-and-found quests",()=>openQuests(current),{chat:true});
it(140,"Campfire chapter with three characters",()=>{ startTpl("campfire"); },{chat:true});
it(141,"Riddles they won't spoil",()=>{ const rd=RIDDLES[A.hash(current.id+dayStr())%RIDDLES.length]; X.askText("🧩 "+current.short+"'s riddle",rd[0],"Your answer","",a=>{ if(a.toLowerCase().includes(rd[1])){ addAff(current.id,5); X.say("[delighted] Correct! You're sharp."); } else X.say("[playful] Nope! And no, I won't tell you. Try tomorrow."); }); },{chat:true});
it(142,"Betrayal route you can repair",()=>startTpl("betrayal"),{chat:true});
it(143,"Memory-loss arc",()=>startTpl("memory"),{chat:true});
it(144,"Script book of finished stories",openBook);
it(145,"Branch preview warnings",()=>toast("Choices marked ⚠ change the story a lot"));
it(146,"Rainy-day-only scenes",()=>{ const w=todaysWorldWeather(current); if(!/rain|storm/.test(w)) return toast("It's "+w+" in "+current.short+"'s world today. Rainy scenes only open when it rains (check back tomorrow)"); X.card("<h4>☔ Rainy-day scene</h4>"+esc(current.short+" holds the umbrella a little more over you than over themselves. “Let's wait it out here,” they say, under the "+["bakery awning","bus shelter","shrine roof"][A.hash(current.id)%3]+".")); },{chat:true});
it(147,"Retire-from-adventuring route",()=>startTpl("retire"),{chat:true});
it(148,"Historical AU in an original kingdom",()=>startTpl("history"),{chat:true});
it(149,"Spaceship, desert and underwater sets",()=>X.choose("Pick a set","",[["🚀 Spaceship","","space"],["🏜️ Desert","","desert"],["🌊 Underwater","","ocean"]],k=>startTpl(k)),{chat:true});
it(150,"Credit roll",()=>{ const r=getRun(current); credits(current,r||newRun(current,"festival")); },{chat:true});
it(100.5,"Open Story Studio",openStudio,{chat:true});
X.openStudio=openStudio;
A.more("🗺️","Story Studio","Branching stories",openStudio);
A.whatsNew(["🗺️ Story Studio: 19 branching story templates with save slots, a branch map, skill checks, items, riddles, quests, letters, endings passport, New Game+, recap comics and credits"],"u8s3");
})();
