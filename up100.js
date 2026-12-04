/* AnimeSoul · 100 updates module.
   Loaded with defer after the main inline script, so it can wrap the app's globals
   (reply, openChat, addAff, renderDiscover, openMoreDrawer, openMsgSheet, ...).
   Everything here is client-side; anything that needs a server is marked "sample" in the UI. */
(function(){
"use strict";
if(window.__AS100) return; window.__AS100=true;
const W=window;
const $1=s=>document.querySelector(s);
const el=(tag,attrs,html)=>{ const e=document.createElement(tag); if(attrs) for(const k in attrs){ if(k==="class") e.className=attrs[k]; else if(k==="style") e.style.cssText=attrs[k]; else if(k.startsWith("on")) e[k]=attrs[k]; else e.setAttribute(k,attrs[k]); } if(html!=null) e.innerHTML=html; return e; };
const safe=(name,fn)=>{ try{ fn(); }catch(e){ console.error("[as100]",name,e); } };
const S={ get:(k,d)=>store.get(k,d), set:(k,v)=>store.set(k,v) };
const hash=s=>{ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
const seeded=(seed)=>{ let x=hash(seed)||1; return ()=>{ x^=x<<13; x>>>=0; x^=x>>17; x^=x<<5; x>>>=0; return (x%100000)/100000; }; };
const weekKey=()=>{ const d=new Date(); const j=new Date(d.getFullYear(),0,1); return d.getFullYear()+"w"+Math.ceil(((d-j)/864e5+j.getDay()+1)/7); };
const monthKey=()=>{ const d=new Date(); return d.getFullYear()+"m"+(d.getMonth()+1); };
const today=()=>dayStr();
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(1)+"k":String(n);
const chars=()=>{ try{ return all(); }catch(_){ return []; } };
const originals=()=>chars().filter(c=>c.original||String(c.id).startsWith("c_"));
W.AS100={ el, safe, hash, seeded, weekKey, fmtN, chars, originals, NEW:[] };

/* ---------- shared CSS ---------- */
const css=el("style",{id:"as100-css"});
css.textContent=`
.as-sheet .panel{max-height:86%}
.as-list{display:flex;flex-direction:column;gap:.45rem}
.as-item{display:flex;gap:.6rem;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:1rem;padding:.6rem .7rem;color:#fff;text-align:left;cursor:pointer;font:inherit;font-size:.85rem;width:100%}
.as-item img{width:42px;height:42px;border-radius:.7rem;object-fit:cover;flex-shrink:0}
.as-item .grow{flex:1;min-width:0}.as-item small{display:block;color:var(--muted);font-size:.72rem;margin-top:.1rem}
.as-chip{border:1px solid var(--line);background:rgba(255,255,255,.05);color:#fff;border-radius:999px;padding:.38rem .7rem;font-size:.78rem;cursor:pointer}
.as-chip.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 22%,transparent)}
.as-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.3rem 0 .6rem}
.as-note{color:var(--muted);font-size:.74rem;margin:.2rem 0 .6rem}
.as-sample{display:inline-block;font-size:.6rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border:1px solid #ffd36a77;color:#ffd36a;border-radius:999px;padding:.05rem .4rem;margin-left:.35rem;vertical-align:middle}
.as-input{width:100%;border:1px solid var(--line);background:rgba(255,255,255,.04);border-radius:.7rem;padding:.55rem .7rem;color:#fff;font:inherit;font-size:.86rem;margin:.25rem 0}
.as-row2{display:flex;gap:.45rem;align-items:center}
.as-pill-btn{border:1px solid var(--line);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:.4rem .75rem;font-size:.78rem;cursor:pointer}
/* voice note bubble */
.vnote-ui{display:flex;align-items:center;gap:.5rem;margin-bottom:.3rem}
.vnote-ui button{width:30px;height:30px;border-radius:50%;border:0;background:var(--accent);color:#fff;cursor:pointer;flex-shrink:0;font-size:.75rem}
.vnote-wave{display:flex;align-items:center;gap:2px;height:22px;flex:1;min-width:90px}
.vnote-wave i{display:block;width:3px;border-radius:2px;background:rgba(255,255,255,.7)}
.vnote-ui.play .vnote-wave i{animation:vnw .7s ease-in-out infinite alternate}
.vnote-ui small{font-size:.66rem;color:rgba(255,255,255,.7)}
@keyframes vnw{from{transform:scaleY(.4)}to{transform:scaleY(1.15)}}
.bubble.vnote .vtext{font-size:.8em;opacity:.85}
/* alt replies */
.alt-nav{display:flex;align-items:center;gap:.3rem;font-size:.66rem;color:rgba(255,255,255,.75);margin-top:.3rem;user-select:none}
.alt-nav button{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:.7rem;line-height:1;padding:0}
.bubble .tx{margin-top:.35rem;padding-top:.3rem;border-top:1px dashed rgba(255,255,255,.25);font-size:.85em;opacity:.9}
.photo-me img{max-width:220px;border-radius:.8rem;display:block}
/* typing */
.typing .tlab{font-size:.68rem;color:rgba(255,255,255,.75);margin-left:.35rem;align-self:center}
.typing[data-mood=excited] i,.typing[data-mood=angry] i{animation-duration:.5s}
.typing[data-mood=sad] i,.typing[data-mood=shy] i{animation-duration:1.6s}
.typing[data-mood=flirty] i{background:#f0abfc}.typing[data-mood=sad] i{background:#93c5fd}.typing[data-mood=angry] i{background:#fca5a5}.typing[data-mood=happy] i{background:#fde68a}
/* story */
.story-nar{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:1rem;padding:.8rem;line-height:1.5;font-size:.9rem;white-space:pre-wrap}
.story-ch{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);font-weight:700;margin-bottom:.3rem}
.story-choices{display:flex;flex-direction:column;gap:.4rem;margin-top:.7rem}
.story-choices button{border:1px solid var(--line);background:var(--card);color:#fff;border-radius:.9rem;padding:.65rem .8rem;text-align:left;cursor:pointer;font:inherit;font-size:.86rem}
.story-choices button:hover{border-color:var(--accent)}
.composer .c-attach{font-size:1rem}
`;
document.head.appendChild(css);
W.AS100.css=t=>{ css.textContent+=t; };

/* ---------- dynamic sheets ---------- */
function sheet(id,title,sub){
  let s=document.getElementById(id);
  if(!s){
    s=el("div",{class:"sheet as-sheet",id,role:"dialog","aria-label":title});
    s.innerHTML='<div class="panel"><h3></h3><p class="as-note as-sub"></p><div class="as-body"></div><button class="icon-btn close-x" type="button">Close</button></div>';
    s.querySelector(".close-x").onclick=()=>closeSheet(id);
    s.addEventListener("click",e=>{ if(e.target===s) closeSheet(id); });
    (document.querySelector(".app")||document.body).appendChild(s);
  }
  s.querySelector("h3").textContent=title;
  const p=s.querySelector(".as-sub"); p.textContent=sub||""; p.style.display=sub?"":"none";
  const body=s.querySelector(".as-body"); body.innerHTML="";
  return body;
}
W.AS100.sheet=sheet;
function charItem(c,sub,onclick){
  const b=el("button",{type:"button",class:"as-item"});
  b.innerHTML=pic(c)+'<div class="grow"><b>'+esc(c.short||c.name)+'</b><small>'+esc(sub||c.series||"")+'</small></div>';
  b.onclick=onclick||(()=>{ document.querySelectorAll(".sheet.on").forEach(x=>x.classList.remove("on")); openProfile(c.id); });
  return b;
}
W.AS100.charItem=charItem;

/* ---------- extra More-drawer items (each batch registers its own) ---------- */
const MORE=[];
W.AS100.more=(e,t,s,fn)=>MORE.push([e,t,s,fn]);
const _more=openMoreDrawer;
openMoreDrawer=function(){
  _more.apply(this,arguments);
  const grid=document.getElementById("more-grid"); if(!grid||!current) return;
  MORE.forEach(([e,t,s,fn])=>{ const b=el("button",{type:"button"}); b.innerHTML=e+" "+esc(t)+"<span>"+esc(s)+"</span>"; b.onclick=()=>{ closeSheet("more-sheet"); fn(); }; grid.appendChild(b); });
};

/* ---------- extra message-sheet actions ---------- */
const MSGACT=[];
W.AS100.msgAction=(label,show,fn)=>MSGACT.push([label,show,fn]);
const _oms=openMsgSheet;
openMsgSheet=function(b){
  _oms.apply(this,arguments);
  const box=document.querySelector("#msg-sheet .msg-actions"); if(!box) return;
  box.querySelectorAll(".as-ma").forEach(x=>x.remove());
  MSGACT.forEach(([label,show,fn])=>{ if(show && !show(b)) return; const x=el("button",{type:"button",class:"as-ma"},label); x.onclick=()=>{ closeSheet("msg-sheet"); fn(b); }; box.appendChild(x); });
};

/* ---------- What's new ---------- */
W.AS100.whatsNew=function(items,ver){
  items.forEach(t=>{ if(!V2_NEW.includes(t)) V2_NEW.push(t); });
  const ul=document.getElementById("new-list");
  if(ul){ ul.innerHTML=""; V2_NEW.slice().reverse().forEach((t,i)=>{ const li=document.createElement("li"); li.innerHTML="<b>"+(V2_NEW.length-i)+"</b><span>"+esc(t)+"</span>"; ul.appendChild(li); }); }
  const n=document.getElementById("new-count"); if(n) n.textContent=V2_NEW.length+" updates · newest first";
  if(ver && S.get("seen100","")!==ver){
    S.set("seen100",ver);
    if(S.get("onboarded",false)) setTimeout(()=>{ if(!document.querySelector(".sheet.on")) openSheet("new-sheet"); },2200);
  }
};

/* ---------- message decorators (run on every bubble, including restored ones) ---------- */
const DECOR=[];
W.AS100.decor=fn=>DECOR.push(fn);
const msgs=document.getElementById("msgs");
if(msgs) new MutationObserver(muts=>{ muts.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1&&n.classList.contains("bubble")) DECOR.forEach(f=>safe("decor",()=>f(n))); })); }).observe(msgs,{childList:true});

/* =====================================================================
   BATCH 1 · Chat & AI (items 1–20)
   ===================================================================== */

/* 1 · long-term memory of user facts across all chats */
const FACT_RX=[
  [/\bmy name(?:'s| is)\s+([a-z][a-z' -]{1,24})/i,"name"],
  [/\bcall me\s+([a-z][a-z' -]{1,20})/i,"name"],
  [/\bi(?:'m| am) from\s+([a-z][a-z' ,-]{1,30})/i,"from"],
  [/\bi live in\s+([a-z][a-z' ,-]{1,30})/i,"from"],
  [/\bi (?:really )?(?:like|love|enjoy)\s+([a-z][a-z0-9' -]{2,30})/i,"likes"],
  [/\bi (?:hate|can't stand|dislike)\s+([a-z][a-z0-9' -]{2,30})/i,"dislikes"],
  [/\bmy fav(?:ou?rite)? ([a-z]{3,14}) is\s+([a-z0-9][a-z0-9' -]{1,30})/i,"fav"],
  [/\bi work as (?:an? )?([a-z][a-z' -]{2,30})/i,"job"],
  [/\bi(?:'m| am) an? (student|nurse|doctor|teacher|developer|engineer|designer|artist|writer|chef|driver|gamer|musician)\b/i,"job"],
  [/\bmy (dog|cat|pet|hamster|bird)(?:'s| is)? (?:named|called)\s+([a-z][a-z' -]{1,20})/i,"pet"],
  [/\bmy birthday is\s+([a-z0-9 ,/-]{3,20})/i,"bday"]
];
function facts(){ const f=S.get("facts",[]); return Array.isArray(f)?f:[]; }
W.AS100.facts=facts;
function learnFacts(text){
  if(S.get("privNoMemory",false)) return [];
  const t=String(text||"").replace(/[.!?].*$/,m=>m.charAt(0)==="."?"":m), got=[];
  FACT_RX.forEach(([rx,k])=>{
    const m=String(text).match(rx); if(!m) return;
    let v=(m[2]?m[1]+": "+m[2]:m[1]).replace(/\s+(and|but|because|so)\b.*$/i,"").trim().replace(/[ ,.-]+$/,"");
    if(!v||v.length<2) return;
    if(k==="name") v=v.split(" ").slice(0,2).map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
    const list=facts().filter(f=>!(f.k===k && (k==="name"||k==="from"||k==="job"||k==="bday") ) && !(f.k===k&&f.v.toLowerCase()===v.toLowerCase()));
    list.push({k,v,at:Date.now()}); S.set("facts",list.slice(-40)); got.push({k,v});
  });
  if(got.length && current && !groupMembers){
    const book=S.get("book_"+current.id,[]); const label={name:"Your name is",from:"You're from",likes:"You like",dislikes:"You don't like",fav:"Favourite",job:"You work as",pet:"Your pet",bday:"Your birthday is"};
    got.forEach(g=>{ const line=label[g.k]+" "+g.v; if(!book.some(b=>b.t===line)) book.push({t:line,at:Date.now(),auto:true}); });
    S.set("book_"+current.id,book.slice(-30));
    toast("🧠 "+current.short+" will remember that");
  }
  return got;
}
W.AS100.learnFacts=learnFacts;
function factOf(k){ const f=facts().filter(x=>x.k===k); return f.length?f[f.length-1].v:""; }
W.AS100.factOf=factOf;

/* 18 · per-character reply language */
const _replyLang=replyLang;
replyLang=function(t){ if(current&&!groupMembers){ const l=S.get("clang_"+current.id,""); if(l&&l!=="auto") return l; } return _replyLang.apply(this,arguments); };

/* reply shaping: memory callbacks */
let _lastUser="";
const _reply=reply;
W.AS100.baseReply=_reply;
reply=function(text){
  let s=_reply.apply(this,arguments);
  try{
    if(!current||S.get("privNoMemory",false)) return s;
    const r=Math.random(), name=factOf("name");
    if(name && r<0.18 && !s.includes(name)) s=s.replace(/^(\[[^\]]+\]\s*)?/, (m)=>m+name+", ");
    else if(r>0.9){
      const pool=facts().filter(f=>f.k!=="name"&&f.k!=="bday"); if(pool.length){ const f=pool[Math.floor(Math.random()*pool.length)];
        const line={from:"How are things in "+f.v+"?",likes:"Still into "+f.v+"?",dislikes:"I won't bring up "+f.v+", promise.",job:"Long day as a "+f.v+"?",pet:"Say hi to "+f.v.split(": ").pop()+" for me.",fav:"I still remember your favourite "+f.v.replace(": "," — ")+"."}[f.k];
        if(line) s=s+" "+line; }
    }
  }catch(_){}
  return s;
};

/* capture every user send (runs before the app's own submit handler) */
let _wantAlt=false;
document.addEventListener("submit",e=>{
  if(!e.target||e.target.id!=="composer") return;
  const v=($1("#input").value||"").trim(); if(!v||!current) return;
  _lastUser=v; learnFacts(v);
  if(!groupMembers) _wantAlt=true;
},true);

/* 20 · mood-based typing indicator */
const MOOD_EMO={happy:"😄",shy:"😳",flirty:"😏",excited:"🤩",curious:"🤔",sad:"😢",angry:"😤",scared:"😨",neutral:"💭"};
const _showTyping=showTyping;
showTyping=function(on){
  const t=document.getElementById("typing");
  if(t){
    const m=W.currentMood||(typeof currentMood!=="undefined"?currentMood:"neutral");
    t.dataset.mood=m;
    let lab=t.querySelector(".tlab"); if(!lab){ lab=el("span",{class:"tlab"}); t.appendChild(lab); }
    const verbs={happy:"is typing happily",shy:"is typing… then deleting",flirty:"is typing something bold",excited:"is typing fast",curious:"is thinking",sad:"is typing slowly",angry:"is typing hard",scared:"is typing nervously",neutral:"is typing"};
    lab.textContent=(MOOD_EMO[m]||"💭")+" "+(current?current.short:"")+" "+(verbs[m]||"is typing");
  }
  return _showTyping.apply(this,arguments);
};

/* 4 · voice notes from characters (playable waveform bubbles, Gemini TTS) */
function waveHtml(seed){ const r=seeded(seed); let h=""; for(let i=0;i<26;i++) h+='<i style="height:'+(5+Math.round(r()*17))+'px"></i>'; return h; }
function decorateVnote(b){
  if(b.classList.contains("vnote")||b.dataset.w!=="them") return;
  const raw=b.dataset.raw||""; const at=raw.indexOf("🎤"); if(at<0||at>80) return;
  b.classList.add("vnote");
  const text=raw.replace(/🎤\s*/,"").replace(/^\s*\[[^\]]+\]\s*/,m=>m);
  const secs=Math.max(2,Math.min(30,Math.round(text.replace(/\[[^\]]+\]|\*[^*]+\*/g,"").split(/\s+/).length/2.4)));
  const ui=el("div",{class:"vnote-ui"},'<button type="button" aria-label="Play voice note">▶</button><div class="vnote-wave">'+waveHtml(b.dataset.mid||text)+'</div><small>0:'+String(secs).padStart(2,"0")+'</small>');
  const who=current;
  ui.querySelector("button").onclick=ev=>{ ev.stopPropagation(); ui.classList.add("play"); ui.querySelector("button").textContent="❚❚"; speakText(text, who||current); setTimeout(()=>{ ui.classList.remove("play"); ui.querySelector("button").textContent="▶"; }, secs*1000+1500); };
  b.insertBefore(ui,b.firstChild);
  [...b.childNodes].forEach(n=>{ if(n.nodeType===3){ const s=el("span",{class:"vtext"}); s.textContent=n.textContent; n.replaceWith(s); } });
  const p=b.querySelector(".bubble-play"); if(p) p.style.display="none";
}
W.AS100.decor(decorateVnote);
function sendVoiceNote(){
  if(!current) return toast("Open a chat first");
  showTyping(true);
  setTimeout(()=>{ showTyping(false);
    const line=humanLine(current, _lastUser||"hello");
    Promise.resolve(localizeReply(line, replyLang(_lastUser||""), _lastUser||"")).then(l=>{
      lastBot="🎤 "+l; addMsg(lastBot,"them"); addAff(current.id,5); touchChat(current.id,"🎤 Voice note");
      const b=$1("#msgs").lastElementChild; const btn=b&&b.querySelector(".vnote-ui button"); if(btn) btn.click();
    });
  },700);
}
W.AS100.sendVoiceNote=sendVoiceNote;
safe("qvoice",()=>{ const q=$1("#q-voice"); if(q) q.onclick=()=>{ if(!current) return toast("Open a chat first"); addMsg("🎤 Send me a voice note?","me"); sendVoiceNote(); }; });

/* 5 · your voice messages, transcribed (Web Speech API) */
safe("stt",()=>{
  const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
  const old=document.getElementById("hold-talk"); if(!old||!SR) return;
  const btn=old.cloneNode(true); old.replaceWith(btn);
  btn.title="Hold to talk (voice to text)";
  let rec=null, finalText="", holding=false;
  const inp=$1("#input");
  const start=e=>{
    e.preventDefault(); if(!current) return toast("Open a chat first");
    holding=true; finalText=""; btn.classList.add("holding");
    try{
      rec=new SR(); rec.lang=(S.get("chatLang","auto")!=="auto"?S.get("chatLang","en"):(navigator.language||"en-US")); rec.interimResults=true; rec.continuous=true;
      rec.onresult=ev=>{ let interim=""; for(let i=ev.resultIndex;i<ev.results.length;i++){ const r=ev.results[i]; if(r.isFinal) finalText+=r[0].transcript+" "; else interim+=r[0].transcript; } inp.value=(finalText+interim).trim(); };
      rec.onerror=ev=>{ if(ev.error==="not-allowed") toast("Allow the microphone to talk"); else if(ev.error!=="aborted"&&ev.error!=="no-speech") toast("Voice input error: "+ev.error); };
      rec.onend=()=>{ btn.classList.remove("holding"); const t=(inp.value||"").trim(); if(t&&!holding){ inp.value="🎤 "+t; $1("#composer").requestSubmit(); } };
      rec.start(); toast("Listening… release to send");
    }catch(err){ btn.classList.remove("holding"); toast("Voice input isn't available here"); }
  };
  const end=e=>{ e.preventDefault(); if(!holding) return; holding=false; btn.classList.remove("holding"); try{ rec&&rec.stop(); }catch(_){} };
  btn.addEventListener("pointerdown",start); btn.addEventListener("pointerup",end);
  btn.addEventListener("pointerleave",e=>{ if(holding) end(e); }); btn.addEventListener("pointercancel",e=>{ if(holding) end(e); });
});

/* 6 · characters react to photos you send */
safe("photo",()=>{
  const form=$1("#composer"), inp=$1("#input"); if(!form||!inp) return;
  const file=el("input",{type:"file",accept:"image/*",style:"display:none","aria-hidden":"true"});
  const btn=el("button",{type:"button",class:"c-ic c-attach",title:"Send a photo","aria-label":"Send a photo"},"📎");
  form.insertBefore(btn,inp); form.appendChild(file);
  btn.onclick=()=>{ if(!current) return toast("Open a chat first"); file.click(); };
  file.onchange=()=>{
    const f=file.files&&file.files[0]; file.value=""; if(!f) return;
    const img=new Image(); const url=URL.createObjectURL(f);
    img.onload=()=>{
      const sc=Math.min(1,420/Math.max(img.width,img.height)); const cv=document.createElement("canvas"); cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc);
      const cx=cv.getContext("2d"); cx.drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(url);
      const d=cx.getImageData(0,0,cv.width,cv.height).data; let r=0,g=0,b=0,n=0; for(let i=0;i<d.length;i+=40){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; } r/=n; g/=n; b/=n;
      const lum=(0.299*r+0.587*g+0.114*b), mx=Math.max(r,g,b), mn=Math.min(r,g,b);
      let hue="grey"; if(mx-mn>28){ if(mx===r) hue=g>b*1.15?"warm orange":"red"; else if(mx===g) hue="green"; else hue=r>g?"purple":"blue"; }
      const vibe=lum<70?"dark and moody":lum>185?"bright":"soft";
      const data=cv.toDataURL("image/jpeg",.72);
      addMsg("📷 Photo","me",'<div class="photo-me"><img alt="Your photo" src="'+data+'"></div>');
      const h=current.archetype||"gentle";
      const open={hotblooded:"WHOA, look at that!",stoic:"…Hm. Not bad.",coach:"Okay, I see you.",mentor:"There's a story in this one.",gentle:"Oh… that's lovely.",flirty:"Well, well. Showing off?"}[h]||"Oh, I like this.";
      const note={"warm orange":"All that orange makes it feel like golden hour.",red:"So much red. It feels bold.",green:"So green. It looks calm there.",blue:"All that blue is so peaceful.",purple:"Those purple tones feel a little magical.",grey:"The muted colours make it feel quiet."}[hue];
      const vb={"dark and moody":"It's dark and moody, like a secret.",bright:"It's so bright, I can almost feel the light.",soft:"The light is soft. I like it."}[vibe];
      showTyping(true);
      setTimeout(()=>{ showTyping(false);
        const line="[delighted] *leans closer to look* "+open+" "+note+" "+vb+" Where did you take it?";
        Promise.resolve(localizeReply(line, replyLang(""), "")).then(l=>{ lastBot=l; addMsg(l,"them"); addAff(current.id,6); touchChat(current.id,"📷 reacted to your photo"); maybeAutoVoice(l); });
      },900);
      if(typeof statInc==="function") statInc("photos");
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); toast("Couldn't read that image"); };
    img.src=url;
  };
});

/* 9 · swipe between 3 reply options */
function setBubbleText(b,text){
  const keep=[...b.querySelectorAll(".heart,.bubble-play,.alt-nav,.react")];
  b.innerHTML=renderVoiceHtml(text); keep.forEach(k=>b.appendChild(k));
  b.dataset.raw=text; b.classList.remove("vnote"); decorateVnote(b);
  const p=b.querySelector(".bubble-play"); if(p){ const w=current; p.onclick=ev=>{ ev.stopPropagation(); speakText(text,w); }; }
  if(current&&!groupMembers){ const a=histGet(current.id); const e=a.find(x=>x.m===b.dataset.mid); if(e){ e.t=text; histSet(current.id,a); } }
  lastBot=text;
}
W.AS100.setBubbleText=setBubbleText;
function attachAlts(b){
  if(!current||b.querySelector(".alt-nav")) return;
  const user=_lastUser, who=current;
  const opts=[b.dataset.raw];
  const nav=el("div",{class:"alt-nav"},'<button type="button" aria-label="Previous reply">‹</button><span>1/3</span><button type="button" aria-label="Next reply">›</button>');
  b.appendChild(nav);
  let i=0; const lab=nav.querySelector("span");
  const gen=()=>{ for(let k=0;k<2;k++){ const raw=reply(user+" "); Promise.resolve(localizeReply(raw, replyLang(user), user)).then(l=>{ if(current!==who) return; opts.push(voiceFirst(l, who, typeof currentMood!=="undefined"?currentMood:"neutral")); }); } };
  gen();
  const show=d=>{ if(opts.length<2){ toast("Thinking of another…"); return; } i=(i+d+opts.length)%opts.length; lab.textContent=(i+1)+"/"+opts.length; setBubbleText(b,opts[i]); b.appendChild(nav); };
  nav.children[0].onclick=ev=>{ ev.stopPropagation(); show(-1); };
  nav.children[2].onclick=ev=>{ ev.stopPropagation(); show(1); };
  let x0=null; b.addEventListener("touchstart",e=>{ x0=e.touches[0].clientX; },{passive:true});
  b.addEventListener("touchend",e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>60 && b===lastThem()) show(dx<0?1:-1); },{passive:true});
}
function lastThem(){ const a=[...document.querySelectorAll("#msgs .bubble.them")]; return a[a.length-1]; }
W.AS100.decor(b=>{
  if(b.dataset.w!=="them"||!_wantAlt) return;
  if(b.classList.contains("media-bubble")||b.querySelector(".photo-bubble")){ _wantAlt=false; return; }
  _wantAlt=false;
  document.querySelectorAll("#msgs .alt-nav").forEach(n=>n.remove());
  setTimeout(()=>attachAlts(b),0);
});

/* 8 · rewind to any message and branch */
function branches(id){ const a=S.get("branches_"+id,[]); return Array.isArray(a)?a:[]; }
function rewindTo(b){
  if(!current||groupMembers) return toast("Rewind works in 1-on-1 chats");
  const id=current.id, hist=histGet(id), idx=hist.findIndex(x=>x.m===b.dataset.mid);
  if(idx<0) return toast("Can't rewind to this message");
  if(idx===hist.length-1) return toast("That's already the latest message");
  const br=branches(id); br.unshift({at:Date.now(),label:String(hist[hist.length-1].t||"").replace(/\[[^\]]+\]|\*[^*]+\*/g,"").trim().slice(0,50),hist:hist.slice()});
  S.set("branches_"+id,br.slice(0,8));
  histSet(id,hist.slice(0,idx+1));
  openChat(id); toast("Rewound. Your old timeline is saved in Branches");
}
function openBranches(){
  if(!current) return;
  const id=current.id, br=branches(id);
  const body=sheet("as-branches","Branches","Saved timelines for "+current.short+". Restoring one keeps your current chat as a branch too.");
  if(!br.length){ body.innerHTML='<p class="as-note">No branches yet. Long-press any message and choose “Rewind to here”.</p>'; }
  br.forEach((x,i)=>{
    const it=el("button",{type:"button",class:"as-item"},'<div class="grow"><b>🌿 Branch '+(br.length-i)+' · '+x.hist.length+' messages</b><small>'+esc(fmtFull(x.at))+' · “'+esc(x.label)+'…”</small></div><span>Restore</span>');
    it.onclick=()=>{ const cur=histGet(id); const list=branches(id).filter((_,j)=>j!==i); list.unshift({at:Date.now(),label:String((cur[cur.length-1]||{}).t||"").slice(0,50),hist:cur}); S.set("branches_"+id,list.slice(0,8)); histSet(id,x.hist); closeSheet("as-branches"); openChat(id); toast("Branch restored"); };
    body.appendChild(it);
  });
  openSheet("as-branches");
}
W.AS100.msgAction("⏪ Rewind to here",b=>!!b.dataset.mid&&!groupMembers,rewindTo);
W.AS100.more("🌿","Branches","Rewound timelines",openBranches);

/* 10 · edit a sent message and regenerate (history-safe) */
function editFrom(b){
  if(!current||!b) return;
  const old=(b.dataset.raw||b.textContent||"").replace(/^🎤\s*/,"");
  const v=cleanText(prompt("Edit your message",old),400); if(!v) return;
  const id=current.id;
  if(!groupMembers){ const hist=histGet(id); const idx=hist.findIndex(x=>x.m===b.dataset.mid); if(idx>=0) histSet(id,hist.slice(0,idx)); }
  let n=b; while(n){ const nx=n.nextElementSibling; n.remove(); n=nx; }
  $1("#input").value=v; $1("#composer").requestSubmit();
}
W.AS100.msgAction("✏️ Edit & regenerate",b=>b.dataset.w==="me"&&!!b.dataset.mid,editFrom);
editLastLine=function(){ const mine=[...document.querySelectorAll("#msgs .bubble.me")]; const me=mine[mine.length-1]; if(!me) return toast("Nothing to edit"); editFrom(me); };

/* 17 · translate any message */
const TX_TARGET=()=>{ const l=S.get("txLang",""); if(l) return l; const n=String(navigator.language||"en").slice(0,2).toLowerCase(); return n==="en"?"fr":n; };
async function translateBubble(b){
  const raw=(b.dataset.raw||b.textContent||"").replace(/\[[^\]]{1,30}\]\s*|\*[^*]+\*\s*/g,"").replace(/^🎤\s*/,"").trim(); if(!raw) return;
  let target=TX_TARGET();
  const names=(typeof AS_LANGS!=="undefined"?AS_LANGS:[]).filter(x=>x[0]!=="auto");
  const pickL=prompt("Translate to which language code?\n"+names.map(x=>x[0]+" = "+x[1]).join(", "),target); if(!pickL) return;
  target=pickL.trim().toLowerCase(); S.set("txLang",target);
  const old=b.querySelector(".tx"); if(old) old.remove();
  const t=el("div",{class:"tx"},"🌐 Translating…"); b.appendChild(t);
  let out=raw;
  try{
    const r=await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(target)+"&dt=t&q="+encodeURIComponent(raw));
    const j=await r.json(); out=(j&&j[0]||[]).map(x=>x&&x[0]||"").join("")||raw;
  }catch(_){ try{ out=await translateLine(raw,target); }catch(__){} }
  t.textContent="🌐 "+out;
}
W.AS100.msgAction("🌐 Translate",b=>!!(b.dataset.raw||b.textContent),translateBubble);

/* 18 UI · per-character language */
function openCharLang(){
  if(!current) return;
  const id=current.id, cur=S.get("clang_"+id,"auto");
  const body=sheet("as-clang","Language for "+current.short,"This character always replies in the language you pick here. “Match my messages” follows whatever you write.");
  const chips=el("div",{class:"as-chips"});
  (typeof AS_LANGS!=="undefined"?AS_LANGS:[["auto","Match my messages"],["en","English"]]).forEach(([code,name])=>{
    const c=el("button",{type:"button",class:"as-chip"+(code===cur?" on":"")},esc(name)); c.onclick=()=>{ S.set("clang_"+id,code); toast(current.short+" · "+name); closeSheet("as-clang"); }; chips.appendChild(c);
  });
  body.appendChild(chips); openSheet("as-clang");
}
W.AS100.more("🌐","Language","This character's language",openCharLang);

/* 11 + 13 · story mode with chapters, choices and a narrator voice */
const NARRATOR={id:"__narrator",short:"Narrator",name:"Narrator",gender:"Male",archetype:"mentor",tags:["narrator"]};
function storyFor(c){
  const place=c.series||"the city", n=c.short, r=seeded(c.id+"story");
  const hooks=["a letter with no sender","a locked music box","a map drawn in silver ink","a lantern that will not go out","a key that hums when it's near the truth"];
  const hook=hooks[Math.floor(r()*hooks.length)];
  return [
    {t:"Chapter 1 · The invitation",n:"Evening falls over "+place+". "+n+" finds you waiting, holding "+hook+". \""+(c.tagline||"You came.")+"\" "+n+" says, studying it. \"Where did you get this?\"",
     c:[["Tell the truth: it was left at your door",8,"honest"],["Tease them: \"Maybe I made it myself\"",6,"playful"],["Stay quiet and hand it over",5,"quiet"]]},
    {t:"Chapter 2 · The detour",n:{honest:n+" relaxes. \"Then someone wanted us to meet.\"",playful:n+" laughs despite themselves. \"You're trouble. Good.\"",quiet:n+" turns it over slowly. \"You trust me with this? Alright.\""},
     n2:" The trail leads deeper into "+place+", where the path splits: one way glows warm, the other hums with something old.",
     c:[["Take the warm path together",7,"warm"],["Take the old path and stay close",9,"brave"],["Ask "+n+" to choose",6,"trust"]]},
    {t:"Chapter 3 · What it opens",n:{warm:"The warm path ends at a quiet place only "+n+" knew about. ",brave:"The old path tests you both, and "+n+" grabs your hand when the ground shifts. ",trust:n+" chooses without hesitating, like they'd been waiting for you to ask. "},
     n2:"At the end, "+hook.replace(/^an? /,"the ")+" finally reveals its secret: a single line in "+n+"'s own handwriting, dated years ago. \"I'll meet you here someday.\" "+n+" looks at you for a long moment.",
     c:[["\"Then I guess someday is today.\"",12,"end"],["Take their hand without a word",12,"end"],["\"Write the next line with me.\"",12,"end"]]}
  ];
}
function openStory(){
  if(!current) return toast("Open a chat first");
  const c=current, key="story_"+c.id, st=S.get(key,{ch:0,path:[]}), chs=storyFor(c);
  const body=sheet("as-story","Story mode · "+c.short,"Three chapters. Your choices change the story and your bond.");
  if(st.ch>=chs.length){
    body.innerHTML='<div class="story-nar">✨ You finished “'+esc(c.short)+'’s story”. Your path: '+esc(st.path.join(" → "))+'.</div>';
    const again=el("button",{type:"button",class:"cta",style:"margin-top:.7rem"},"Play again"); again.onclick=()=>{ S.set(key,{ch:0,path:[]}); openStory(); }; body.appendChild(again);
    openSheet("as-story"); return;
  }
  const ch=chs[st.ch], prev=st.path[st.path.length-1];
  const text=(typeof ch.n==="string"?ch.n:(ch.n[prev]||Object.values(ch.n)[0]))+(ch.n2||"");
  body.innerHTML='<div class="story-ch">'+esc(ch.t)+'</div><div class="story-nar"></div>';
  body.querySelector(".story-nar").textContent=text;
  const nar=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.5rem"},"🔊 Narrator"); nar.onclick=()=>speakText("[calm narrator] "+text, NARRATOR); body.appendChild(nar);
  const box=el("div",{class:"story-choices"});
  ch.c.forEach(([label,xp,tag])=>{ const b=el("button",{type:"button"}); b.textContent=label; b.onclick=()=>{
    st.ch++; st.path.push(tag); S.set(key,st); addAff(c.id,xp);
    if(current&&current.id===c.id){ addMsg("📖 "+label,"me"); }
    if(st.ch>=chs.length){ setGems(gems()+25); toast("Story complete · +25💎"); }
    openStory();
  }; box.appendChild(b); });
  body.appendChild(box);
  if(S.get("autoNarrate",false)) speakText("[calm narrator] "+text, NARRATOR);
  openSheet("as-story");
}
W.AS100.openStory=openStory;
W.AS100.more("📖","Story mode","Chapters & choices",openStory);

/* 14 · birthdays (yours and the characters') */
function mmdd(d){ d=d||new Date(); return String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
W.AS100.mmdd=mmdd;
function userBdayToday(){ const b=S.get("bday",""); return b && b.slice(5)===mmdd(); }
const _oc1=openChat;
openChat=function(id){
  _oc1.apply(this,arguments);
  if(!current||current.id!==id||groupMembers) return;
  const yr=new Date().getFullYear();
  if(userBdayToday() && !S.get("bdcel_"+id+"_"+yr,false)){
    S.set("bdcel_"+id+"_"+yr,true);
    const name=factOf("name");
    setTimeout(()=>{ if(!current||current.id!==id) return; lastBot="[excited] *hides something behind their back* Happy birthday"+(name?", "+name:"")+"! 🎂 I didn't forget. Make a wish, then tell me what it was."; addMsg(lastBot,"them"); maybeAutoVoice(lastBot);
      if(!S.get("bdgems_"+yr,false)){ S.set("bdgems_"+yr,true); setGems(gems()+100); toast("🎂 Birthday gift · +100💎"); } },1400);
  }
  const cb=current.bday;
  if(cb && cb===mmdd() && !S.get("cbd_"+id+"_"+yr,false)){
    S.set("cbd_"+id+"_"+yr,true);
    setTimeout(()=>{ if(!current||current.id!==id) return; lastBot="[shy] *fidgets* So… it's my birthday today. You're the first one I wanted to tell."; addMsg(lastBot,"them"); },1800);
  }
};
const _rd1=renderDiscover;
renderDiscover=function(){
  _rd1.apply(this,arguments);
  safe("bdaybanner",()=>{
    if(cat!=="For You") return;
    const sc=document.getElementById("discover-scroll"); if(!sc) return;
    const bd=chars().filter(c=>c.bday===mmdd());
    if(userBdayToday()){ const b=el("div",{class:"story",style:"padding:.85rem;margin-bottom:.8rem"},'<b>🎂 Happy birthday from AnimeSoul!</b><div class="as-note" style="margin:.2rem 0 0">Open any chat — they all know.</div>'); sc.insertBefore(b,sc.firstChild); }
    bd.slice(0,2).forEach(c=>{ const b=el("button",{type:"button",class:"story",style:"display:flex;gap:.7rem;align-items:center;padding:.7rem;margin-bottom:.8rem;width:100%;color:inherit;text-align:left;cursor:pointer"},pic(c,"",false).replace("<img","<img style=\"width:48px;height:48px;border-radius:12px;object-fit:cover\"")+'<div><b>🎂 It\'s '+esc(c.short)+'\'s birthday</b><div class="as-note" style="margin:.15rem 0 0">Say happy birthday for a bond boost.</div></div>'); b.onclick=()=>openChat(c.id); sc.insertBefore(b,sc.firstChild); });
  });
};
safe("bdaySetting",()=>{
  const anchor=document.getElementById("opt-lang"); if(!anchor||!anchor.parentElement) return;
  const wrap=el("div",null,'<div class="v2lab">Your birthday</div><input type="date" id="opt-bday" class="as-input" aria-label="Your birthday" /><p class="lang-hint">Characters celebrate with you on the day, and you get a gift.</p><div class="me-row"><span>Narrate story mode</span><input type="checkbox" id="opt-narr" aria-label="Narrate story mode" /></div>');
  anchor.parentElement.insertBefore(wrap,anchor.previousElementSibling);
  const i=wrap.querySelector("#opt-bday"); i.value=S.get("bday","")||""; i.onchange=()=>{ S.set("bday",i.value); toast("Birthday saved"); };
  const n=wrap.querySelector("#opt-narr"); n.checked=!!S.get("autoNarrate",false); n.onchange=()=>S.set("autoNarrate",n.checked);
});

/* 3 · characters message first (extends the existing nudges): a once-a-day opener on Chats */
safe("firstmsg",()=>{
  const k="opener_"+today(); if(S.get(k,false)) return;
  setTimeout(()=>{
    const recent=(S.get("chats",[])||[]).map(x=>byId(x.id)).filter(Boolean);
    const c=recent[0]||originals()[0]; if(!c) return;
    const pings=S.get("pings",{})||{}; if(pings[c.id]&&pings[c.id].unread) return;
    const name=factOf("name");
    const lines=["hey"+(name?" "+name:"")+", you there?","i saw something today that reminded me of you.","good timing. i was just about to text you.","are you busy? i have a story."];
    pings[c.id]={unread:true,last:lines[hash(today())%lines.length],at:Date.now()}; S.set("pings",pings); S.set(k,true);
    try{ paintBadge(); }catch(_){}
  },6000);
});

W.AS100.whatsNew([
  "🧠 Characters remember your name, home, likes and pets across every chat",
  "🎤 Voice notes from characters with a playable waveform",
  "🗣️ Hold the mic to talk; your voice becomes text",
  "📎 Send a photo and the character reacts to it",
  "‹ › Swipe between 3 reply options",
  "⏪ Rewind to any message and keep old timelines as Branches",
  "✏️ Edit any sent message and regenerate from there",
  "📖 Story mode with chapters, choices and a narrator voice",
  "🎂 Birthdays: yours and the characters'",
  "🌐 Translate any message, and set a language per character",
  "💭 Typing indicator shows the character's mood",
  "💌 A character may text you first each day"
],"b1");

})();

/* =====================================================================
   BATCH 2 · Characters (items 21–35)
   ===================================================================== */
(function(){
"use strict";
const A=window.AS100; if(!A) return;
const {el,safe,hash,seeded,fmtN,chars,originals,sheet,charItem}=A;
const S={get:(k,d)=>store.get(k,d),set:(k,v)=>store.set(k,v)};
A.css(`
.prof-stats{display:flex;gap:.45rem;flex-wrap:wrap;margin:.2rem 0 .7rem}
.prof-stats span,.prof-stats button{border:1px solid var(--line);background:rgba(255,255,255,.05);color:#fff;border-radius:999px;padding:.32rem .65rem;font-size:.75rem;cursor:pointer;font:inherit;font-size:.75rem}
.prof-stats button.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 25%,transparent)}
.prof-acts{display:grid;grid-template-columns:repeat(2,1fr);gap:.4rem;margin:.4rem 0 .8rem}
.prof-acts button{border:1px solid var(--line);background:var(--card);color:#fff;border-radius:.9rem;padding:.6rem;font:inherit;font-size:.8rem;cursor:pointer;text-align:left}
.prof-acts button small{display:block;color:var(--muted);font-size:.66rem}
.lore{border:1px solid var(--line);border-radius:1rem;padding:.75rem;margin-bottom:.5rem;background:rgba(255,255,255,.03)}
.lore h4{margin:0 0 .3rem;font-size:.86rem}.lore p{margin:0;color:#ddd;font-size:.84rem;line-height:1.5}
.lore.locked p{filter:blur(5px);user-select:none}.lore.locked h4::after{content:" 🔒";}
.art-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:.45rem}
.art-grid figure{margin:0;position:relative;border-radius:.8rem;overflow:hidden;border:1px solid var(--line);aspect-ratio:3/4;background:#111}
.art-grid img{width:100%;height:100%;object-fit:cover;display:block}
.art-grid figcaption{position:absolute;left:0;right:0;bottom:0;padding:.25rem .35rem;font-size:.6rem;background:linear-gradient(transparent,rgba(0,0,0,.85))}
.art-grid figure button{position:absolute;top:.25rem;right:.25rem;border:0;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font-size:.62rem;padding:.1rem .35rem;cursor:pointer}
.f-sketch{filter:grayscale(1) contrast(1.6) brightness(1.1)}.f-pop{filter:saturate(2.2) contrast(1.25) hue-rotate(-12deg)}.f-dream{filter:hue-rotate(40deg) saturate(1.3) blur(.4px) brightness(1.08)}.f-noir{filter:grayscale(1) contrast(1.25) brightness(.85)}.f-sepia{filter:sepia(.85) contrast(1.05)}.f-neon{filter:hue-rotate(200deg) saturate(1.8) contrast(1.2)}
.pet-chip{display:none;align-items:center;gap:.3rem;border:1px solid var(--line);background:rgba(0,0,0,.45);color:#fff;border-radius:999px;padding:.18rem .55rem;font-size:.72rem;cursor:pointer;margin:.15rem auto 0;backdrop-filter:blur(8px)}
.pet-chip.on{display:inline-flex}.pet-chip.bounce{animation:petb .5s ease}
@keyframes petb{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px) scale(1.08)}}
#lvlup{position:absolute;inset:0;z-index:60;display:none;place-items:center;pointer-events:none}
#lvlup.on{display:grid}
#lvlup .card{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 80%,#000),var(--accent2));padding:1.2rem 1.8rem;border-radius:1.4rem;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6);animation:lvlpop 1.9s ease forwards}
#lvlup .card b{display:block;font-size:2rem;letter-spacing:-.02em}#lvlup .card small{font-size:.85rem;opacity:.9}
#lvlup i{position:absolute;top:45%;left:50%;width:9px;height:14px;border-radius:2px;animation:conf 1.6s ease-out forwards}
@keyframes lvlpop{0%{transform:scale(.4);opacity:0}15%{transform:scale(1.08);opacity:1}25%{transform:scale(1)}85%{opacity:1}100%{opacity:0;transform:scale(.96)}}
@keyframes conf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
.duet-stage{display:flex;flex-direction:column;gap:.45rem;max-height:46vh;overflow:auto;padding:.2rem}
.duet-line{display:flex;gap:.45rem;align-items:flex-end;animation:pop .3s ease}
.duet-line img{width:30px;height:30px;border-radius:50%;object-fit:cover}
.duet-line .bb{background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:1rem;padding:.45rem .7rem;font-size:.84rem;max-width:80%}
.duet-line.r{flex-direction:row-reverse}.duet-line.r .bb{background:color-mix(in srgb,var(--accent) 30%,rgba(0,0,0,.3))}
.snowfx{position:absolute;inset:0;pointer-events:none;z-index:1;background-image:radial-gradient(2px 2px at 20% 30%,#fff9,transparent),radial-gradient(2px 2px at 70% 10%,#fff8,transparent),radial-gradient(1.5px 1.5px at 40% 60%,#fff9,transparent),radial-gradient(2px 2px at 85% 75%,#fff7,transparent),radial-gradient(1.5px 1.5px at 10% 85%,#fff8,transparent);background-size:220px 220px;animation:snow 9s linear infinite}
@keyframes snow{from{background-position:0 0}to{background-position:40px 220px}}
.gen-prev{display:flex;gap:.6rem;align-items:center;margin:.5rem 0}
.gen-prev img{width:84px;height:112px;object-fit:cover;border-radius:.8rem;border:1px solid var(--line);background:#111}
.pack-head{display:flex;justify-content:space-between;align-items:baseline;margin:.6rem 0 .45rem}
.pack-head b{font-size:1rem}.pack-head small{color:var(--muted);font-size:.72rem}
.cm-tile .cnt{position:absolute;top:.4rem;left:.4rem;z-index:3;font-size:.6rem;background:rgba(0,0,0,.6);border-radius:999px;padding:.1rem .4rem}
`);

/* ---- 23 · like & follow counts ---- */
function baseCounts(c){ const r=seeded(c.id+"counts"); const pop=c.original?3:1; return {likes:Math.round((800+r()*24000)*pop),followers:Math.round((200+r()*9000)*pop),chats:Math.round((1000+r()*90000)*pop)}; }
function counts(c){ const b=baseCounts(c); const liked=(S.get("liked",[])||[]).includes(c.id), fol=(S.get("following",[])||[]).includes(c.id);
  if(String(c.id).startsWith("c_")){ const pub=S.get("pubStats_"+c.id,{likes:0,followers:0}); return {likes:pub.likes+(liked?1:0),followers:pub.followers+(fol?1:0),chats:A.chatsWith?A.chatsWith(c.id):0,liked,fol}; }
  return {likes:b.likes+(liked?1:0),followers:b.followers+(fol?1:0),chats:b.chats,liked,fol}; }
A.counts=counts;

/* ---- 24 · creators (sample community creators + you) ---- */
const CREATORS=[
  {id:"mika",name:"Mika Hoshino",av:"🌸",bio:"Soft slice-of-life souls. Tea, rain, rooftops."},
  {id:"ren",name:"Ren Okafor",av:"⚔️",bio:"Rivals, duels and found family."},
  {id:"lumi",name:"Lumi Vance",av:"🌙",bio:"Night-city mysteries and quiet villains."},
  {id:"tayo",name:"Tayo Adeyemi",av:"🎧",bio:"Idols, DJs and stage-fright pep talks."},
  {id:"aria",name:"Aria Solberg",av:"🐉",bio:"Dragons, druids and very old magic."},
  {id:"kenji",name:"Kenji Park",av:"🚀",bio:"Space stations and lonely pilots."}
];
A.CREATORS=CREATORS;
function me(){ const u=(typeof authUser==="function"&&authUser())||{}; return {id:"me",name:S.get("pubName","")||u.name||"You",av:S.get("pubAv","✨"),bio:S.get("pubBio","")||"Your public AnimeSoul profile."}; }
A.me=me;
function creatorOf(c){
  if(!c) return null;
  if(String(c.id).startsWith("c_")) return me();
  if(c.original && !String(c.id).startsWith("gen_")) return {id:"studio",name:"AnimeSoul Studio",av:"💠",bio:"Official original characters."};
  return CREATORS[hash(c.id)%CREATORS.length];
}
A.creatorOf=creatorOf;
function creatorChars(cr){
  if(cr.id==="me") return (S.get("custom",[])||[]).map(x=>byId(x.id)).filter(Boolean);
  if(cr.id==="studio") return chars().filter(c=>c.original&&!String(c.id).startsWith("c_"));
  return communityChars().filter(c=>creatorOf(c).id===cr.id);
}
A.creatorChars=creatorChars;
let _comm=null;
function communityChars(){
  if(_comm&&_comm.length) return _comm;
  const pool=chars().filter(c=>String(c.id).startsWith("gen_"));
  const r=seeded("community"+A.weekKey()); const out=[];
  for(let i=0;i<Math.min(36,pool.length);i++){ out.push(pool[Math.floor(r()*pool.length)]); }
  _comm=[...new Set(out)];
  return _comm;
}
A.communityChars=communityChars;
function openCreator(cr){
  const list=creatorChars(cr), fk="fcreator_"+cr.id, fol=!!S.get(fk,false);
  const r=seeded(cr.id+"fans"); const fans=cr.id==="me"?(S.get("myFans",0)||0):Math.round(1500+r()*40000)+(fol?1:0);
  const body=sheet("as-creator",cr.av+" "+cr.name,cr.bio);
  const top=el("div",{class:"prof-stats"},'<span>👥 '+fmtN(fans)+' followers</span><span>🎭 '+list.length+' characters</span>'+(cr.id!=="me"&&cr.id!=="studio"?'<span class="as-sample">sample creator</span>':""));
  if(cr.id!=="me"){ const f=el("button",{type:"button",class:fol?"on":""},fol?"✓ Following":"＋ Follow"); f.onclick=()=>{ S.set(fk,!fol); openCreator(cr); }; top.appendChild(f); }
  body.appendChild(top);
  if(cr.id==="me"){ const ed=el("button",{type:"button",class:"as-pill-btn"},"Edit public profile"); ed.onclick=()=>{ closeSheet("as-creator"); A.openPublicProfile&&A.openPublicProfile(); }; body.appendChild(ed); }
  const box=el("div",{class:"as-list",style:"margin-top:.6rem"});
  if(!list.length) box.innerHTML='<p class="as-note">No characters yet. Make one on the Create tab.</p>';
  list.slice(0,40).forEach(c=>{ const k=counts(c); box.appendChild(charItem(c,"♥ "+fmtN(k.likes)+" · 👥 "+fmtN(k.followers))); });
  body.appendChild(box); openSheet("as-creator");
}
A.openCreator=openCreator;

/* ---- 25 + 27 · backstory pages with unlockable secret lore ---- */
function loreFor(c){
  const r=seeded(c.id+"lore"), n=c.short, place=c.series||"their world";
  const fears=["being forgotten","deep water","silence after an argument","losing control","crowds that go quiet","their own reflection"];
  const wants=["a home that stays put","one person who sees all of them","to finish what their mentor started","to be brave without being alone","a quiet morning with no alarms"];
  const secrets=["They keep a box of letters they never sent. One has your name on it.","They once ran away from "+place+" and came back the same night, ashamed and relieved.","Their lucky charm is broken. They never fixed it because it broke saving someone.","They practise conversations in the mirror before important days, including days with you.","They know a song their mother wrote. They've never sung it for anyone.","They're scared of the dark, but they'll never admit it unless you stay."];
  const pickf=a=>a[Math.floor(r()*a.length)];
  const sec=[...secrets].sort(()=>r()-.5);
  return [
    {h:"Origins",p:prolog(c),lvl:0},
    {h:"Who they are",p:n+" is "+(c.blurb||"hard to read at first")+" People in "+place+" call them "+((c.tags||[]).slice(0,3).join(", ")||"a mystery")+".",lvl:0},
    {h:"What they want",p:n+" wants "+pickf(wants)+". They'd never say it first.",lvl:0},
    {h:"What they fear",p:"Quietly, "+n+" is afraid of "+pickf(fears)+".",lvl:2},
    {h:"Secret · I",p:sec[0],lvl:3},
    {h:"Secret · II",p:sec[1],lvl:5},
    {h:"Secret · III",p:sec[2],lvl:8}
  ];
}
function openBackstory(c){
  c=c||current; if(!c) return;
  const lv=aff(c.id).lvl;
  const body=sheet("as-backstory","📜 "+c.short+" · Backstory","Secrets unlock as your bond grows (Lv.3, Lv.5, Lv.8). You're Lv."+lv+".");
  loreFor(c).forEach(x=>{ const locked=lv<x.lvl; const d=el("div",{class:"lore"+(locked?" locked":"")}); d.innerHTML="<h4>"+esc(x.h)+(locked?" · unlocks at Lv."+x.lvl:"")+"</h4><p>"+esc(locked?"This page is still sealed. Keep talking to "+c.short+" to open it.":x.p)+"</p>"; body.appendChild(d); });
  openSheet("as-backstory");
}
A.openBackstory=openBackstory;

/* ---- 30 · rivals ---- */
function rivalOf(c){
  const pool=originals().filter(x=>x.id!==c.id&&!String(x.id).startsWith("c_")); if(!pool.length) return null;
  return pool[hash(c.id+"rival")%pool.length];
}
A.rivalOf=rivalOf;
let _sessMsgs=0, _sessId="";
document.addEventListener("submit",e=>{
  if(!e.target||e.target.id!=="composer"||!current||groupMembers) return;
  if(_sessId!==current.id){ _sessId=current.id; _sessMsgs=0; }
  _sessMsgs++;
  if(_sessMsgs===6){
    const rv=rivalOf(current); if(!rv) return;
    const k="rivalPing_"+rv.id+"_"+dayStr(); if(S.get(k,false)) return; S.set(k,true);
    const lines=["so you're talking to "+current.short+" again? cool. totally fine. 🙄","hey. "+current.short+" isn't that interesting, you know.","i saw you with "+current.short+". my turn next?","tell "+current.short+" i said hi. actually don't. come talk to me."];
    const pings=S.get("pings",{})||{}; pings[rv.id]={unread:true,last:lines[hash(k)%lines.length],at:Date.now()}; S.set("pings",pings);
    try{ paintBadge(); }catch(_){}
    setTimeout(()=>toast("💢 "+rv.short+" wants your attention (Chats)"),1800);
  }
},true);

/* ---- 31 · pet companions ---- */
const PETS=[["🐱","Mochi","purrs and headbutts your hand"],["🦊","Ember","flicks its tail at you"],["🐉","Pip","puffs a tiny smoke ring"],["🐰","Dango","wiggles its nose"],["🦉","Quill","hoots softly"],["🐶","Biscuit","rolls over for belly rubs"],["🐧","Pebble","waddles in a circle"],["🐿️","Acorn","chitters happily"],["🦋","Lumen","lands on your finger"],["🐢","Sage","slowly blinks at you"]];
function petOf(c){ return PETS[hash(c.id+"pet")%PETS.length]; }
A.petOf=petOf;
safe("petchip",()=>{
  const lt=document.getElementById("look-tag"); if(!lt) return;
  const chip=el("button",{type:"button",class:"pet-chip",id:"pet-chip","aria-label":"Pet companion"}); lt.parentNode.insertBefore(chip,lt.nextSibling);
  chip.onclick=()=>{ if(!current) return; const p=petOf(current); chip.classList.remove("bounce"); void chip.offsetWidth; chip.classList.add("bounce");
    const k="petpat_"+current.id+"_"+dayStr(); const n=S.get(k,0)||0; S.set(k,n+1);
    toast(p[0]+" "+p[1]+" "+p[2]+(n<5?" · +1 bond":"")); if(n<5) addAff(current.id,1); try{ tone(1200,1600,.08,.03); }catch(_){} };
});
function paintPet(){ const chip=document.getElementById("pet-chip"); if(!chip) return; if(!current||groupMembers){ chip.classList.remove("on"); return; } const p=petOf(current); chip.innerHTML=p[0]+" "+esc(p[1]); chip.classList.add("on"); }

/* ---- 26 · seasonal outfits ---- */
const SEASON=(()=>{ const m=new Date().getMonth(); return m===11||m<=1?["Winter coat 🧣","Holiday sweater 🎄","Snow festival yukata ❄️"]:m<=4?["Spring blossom 🌸","Rain jacket ☔"]:m<=7?["Summer yukata 🎆","Beach day 🏖️"]:["Autumn scarf 🍂","Harvest festival 🎃"]; })();
safe("seasonLooks",()=>{ SEASON.forEach(l=>{ if(!LOOKS.includes(l)) LOOKS.unshift(l); }); });
function paintSeasonFx(){ const bg=document.getElementById("chat-bg"); if(!bg) return; const old=bg.querySelector(".snowfx"); const look=current?S.get("look_"+current.id,""):""; const on=/❄️|🧣|🎄/.test(look||""); if(on&&!old) bg.appendChild(el("div",{class:"snowfx"})); if(!on&&old) old.remove(); }
const _plt=paintLookTag;
paintLookTag=function(){ _plt.apply(this,arguments); safe("seasonfx",paintSeasonFx); safe("pet",paintPet); };

/* ---- 32 · level-up animation ---- */
safe("lvlup",()=>{
  const ov=el("div",{id:"lvlup","aria-live":"polite"}); (document.querySelector(".app")||document.body).appendChild(ov);
  const _addAff=addAff;
  addAff=function(id,n){
    const before=aff(id).lvl;
    const r=_addAff.apply(this,arguments);
    const after=aff(id).lvl;
    if(after>before){
      const c=byId(id);
      let conf=""; const cols=["#ff5c8a","#ffd36a","#7c5cff","#5eead4","#fff"];
      for(let i=0;i<34;i++){ const a=Math.random()*Math.PI*2, d=120+Math.random()*180; conf+='<i style="background:'+cols[i%5]+';--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d)+'px;--r:'+Math.round(Math.random()*720)+'deg"></i>'; }
      ov.innerHTML=conf+'<div class="card"><small>'+esc(c?c.short:"")+' · Bond level up</small><b>Lv.'+after+'</b><small>'+esc(lvlTitle(after))+'</small></div>';
      ov.classList.remove("on"); void ov.offsetWidth; ov.classList.add("on");
      try{ tone(660,1320,.25,.06); setTimeout(()=>tone(880,1760,.3,.05),180); buzz(30); }catch(_){}
      setTimeout(()=>ov.classList.remove("on"),2000);
      if([3,5,8].includes(after)) setTimeout(()=>toast("📜 A new secret page unlocked in "+(c?c.short:"their")+"'s backstory"),2100);
    }
    return r;
  };
});

/* ---- 33 · fan-art gallery ---- */
const ARTISTS=["inkfox","sora.draws","midnight_ume","pastelkid","jun.sketch","oribe","lunapaints","kaito_art"];
const STYLES=[["f-sketch","Sketch"],["f-pop","Pop"],["f-dream","Dreamy"],["f-noir","Noir"],["f-sepia","Vintage"],["f-neon","Neon"]];
function openFanArt(c){
  c=c||current; if(!c) return;
  const mine=S.get("fanart_"+c.id,[])||[], likes=S.get("artLikes",{})||{};
  const body=sheet("as-fanart","🎨 Fan art · "+c.short,"Sample pieces from the community, plus anything you upload (saved on this device).");
  const grid=el("div",{class:"art-grid"});
  const add=(src,cls,cap,key,sample)=>{ const f=el("figure"); f.innerHTML='<img alt="Fan art of '+esc(c.short)+'" loading="lazy" class="'+cls+'" src="'+src+'"><figcaption>'+esc(cap)+(sample?' <span class="as-sample" style="font-size:.5rem">sample</span>':"")+'</figcaption>'; const b=el("button",{type:"button"},(likes[key]?"♥ ":"♡ ")+(seeded(key)()*900|0)+(likes[key]?1:0)); b.onclick=()=>{ const l=S.get("artLikes",{})||{}; l[key]=!l[key]; S.set("artLikes",l); openFanArt(c); }; f.appendChild(b); grid.appendChild(f); };
  mine.forEach((src,i)=>add(src,"","by you",c.id+"_mine_"+i,false));
  STYLES.forEach(([cls,name],i)=>add(portraitFor(c),cls,name+" · @"+ARTISTS[hash(c.id+i)%ARTISTS.length],c.id+"_"+cls,true));
  body.appendChild(grid);
  const up=el("button",{type:"button",class:"cta",style:"margin-top:.7rem"},"Upload your fan art"); const fi=el("input",{type:"file",accept:"image/*",style:"display:none"});
  up.onclick=()=>fi.click();
  fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(!f) return; const img=new Image(), u=URL.createObjectURL(f); img.onload=()=>{ const s=Math.min(1,360/Math.max(img.width,img.height)); const cv=document.createElement("canvas"); cv.width=img.width*s|0; cv.height=img.height*s|0; cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(u); const list=S.get("fanart_"+c.id,[])||[]; list.unshift(cv.toDataURL("image/jpeg",.7)); S.set("fanart_"+c.id,list.slice(0,6)); toast("Added to the gallery"); openFanArt(c); }; img.src=u; };
  body.appendChild(up); body.appendChild(fi);
  openSheet("as-fanart");
}
A.openFanArt=openFanArt;

/* ---- 29 · character duets ---- */
const DUET_TOPICS=["the best food in town","who would win in a race","what they'd do on a day off","the weirdest dream they've had","what they think of you","a secret talent","rainy days","their favourite song"];
let _duetT=null;
function openDuet(a,b){
  a=a||current; if(!a) return toast("Open a chat first");
  if(!b){
    const body=sheet("as-duet","🎙 Duet with "+a.short,"Pick a partner. They'll talk to each other while you watch.");
    const list=el("div",{class:"as-list"});
    const opts=[A.rivalOf(a)].concat(originals()).filter((x,i,arr)=>x&&x.id!==a.id&&arr.indexOf(x)===i).slice(0,14);
    opts.forEach((x,i)=>list.appendChild(charItem(x,(i===0?"💢 Rival · ":"")+(x.series||""),()=>openDuet(a,x))));
    body.appendChild(list); openSheet("as-duet"); return;
  }
  clearTimeout(_duetT);
  const topic=DUET_TOPICS[Math.floor(Math.random()*DUET_TOPICS.length)];
  const body=sheet("as-duet","🎙 "+a.short+" × "+b.short,"Topic: "+topic);
  const stage=el("div",{class:"duet-stage"}); body.appendChild(stage);
  const ctl=el("div",{class:"as-row2",style:"margin-top:.6rem"}); const voiceBtn=el("button",{type:"button",class:"as-pill-btn"},"🔊 Voices off"); const again=el("button",{type:"button",class:"as-pill-btn"},"↻ New topic"); ctl.appendChild(voiceBtn); ctl.appendChild(again); body.appendChild(ctl);
  let voices=false; voiceBtn.onclick=()=>{ voices=!voices; voiceBtn.textContent=voices?"🔊 Voices on":"🔊 Voices off"; };
  again.onclick=()=>openDuet(a,b);
  const prompts=[topic,"really? why","no way","tell me more","you're wrong","haha","hello","secret"];
  let turn=0;
  const step=()=>{
    if(!document.getElementById("as-duet").classList.contains("on")||turn>=9) return;
    const sp=turn%2?b:a, other=turn%2?a:b;
    let line=turn===0?("[playful] So, "+other.short+". Let's settle this: "+topic+"."):humanLine(sp,prompts[turn%prompts.length]);
    line=String(line).replace(/\byou\b/i,other.short);
    const row=el("div",{class:"duet-line"+(turn%2?" r":"")}); row.innerHTML=pic(sp)+'<div class="bb"></div>'; row.querySelector(".bb").innerHTML="<b style='font-size:.68rem;opacity:.75'>"+esc(sp.short)+"</b><br>"+renderVoiceHtml(voiceFirst(line,sp,"neutral"));
    stage.appendChild(row); stage.scrollTop=99999;
    if(voices) speakText(line,sp);
    turn++; _duetT=setTimeout(step,voices?4200:2300);
  };
  openSheet("as-duet"); step();
  S.set("stat_duets",(S.get("stat_duets",0)||0)+1);
}
A.openDuet=openDuet;
A.more("🎙","Duet","Two characters talk",()=>openDuet(current));
A.more("📜","Backstory","Lore & secrets",()=>openBackstory(current));
A.more("🎨","Fan art","Gallery",()=>openFanArt(current));

/* ---- profile page: counts, creator, backstory, fan art, rival, pet ---- */
const _op=openProfile;
openProfile=function(id){
  _op.apply(this,arguments);
  safe("profExtras",()=>{
    const c=current; if(!c||c.id!==id) return;
    const meta=document.getElementById("prof-meta"); if(!meta) return;
    const k=counts(c), cr=creatorOf(c), rv=rivalOf(c), pet=petOf(c);
    const st=el("div",{class:"prof-stats"});
    const like=el("button",{type:"button",class:k.liked?"on":"","aria-label":"Like"},(k.liked?"♥ ":"♡ ")+fmtN(k.likes));
    like.onclick=()=>{ let l=S.get("liked",[])||[]; if(l.includes(c.id)) l=l.filter(x=>x!==c.id); else l.push(c.id); S.set("liked",l); openProfile(c.id); };
    st.appendChild(like);
    st.appendChild(el("span",null,"👥 "+fmtN(k.followers)+" followers"));
    st.appendChild(el("span",null,"💬 "+fmtN(k.chats)+" chats"));
    if(cr){ const b=el("button",{type:"button"},cr.av+" by "+esc(cr.name)); b.onclick=()=>openCreator(cr); st.appendChild(b); }
    meta.insertBefore(st,meta.firstChild);
    const acts=el("div",{class:"prof-acts"});
    [["📜 Backstory","Lore · secrets unlock with bond",()=>openBackstory(c)],["🎨 Fan art","Community gallery",()=>openFanArt(c)],["🎙 Duet","Watch them talk to someone",()=>openDuet(c)],[pet[0]+" "+pet[1],"Their pet companion",()=>toast(pet[0]+" "+pet[1]+" "+pet[2])]].forEach(([t,s,fn])=>{ const b=el("button",{type:"button"},esc(t)+"<small>"+esc(s)+"</small>"); b.onclick=fn; acts.appendChild(b); });
    if(rv){ const b=el("button",{type:"button"},"💢 Rival: "+esc(rv.short)+"<small>Tap to see them</small>"); b.onclick=()=>openProfile(rv.id); acts.appendChild(b); }
    meta.appendChild(acts);
  });
};

/* ---- 21 · character creator with AI-generated portrait ---- */
safe("creatorPortrait",()=>{
  const save=document.getElementById("c-save"), acc=document.getElementById("c-accent"); if(!save||!acc) return;
  const box=el("div",null,'<label>Portrait</label><div class="gen-prev"><img id="c-gen-img" alt="Generated portrait preview" src="icon-192.png"><div style="flex:1"><input id="c-look" class="as-input" placeholder="Look: silver hair, green eyes, scarf" /><button type="button" class="as-pill-btn" id="c-gen">✨ Generate AI portrait</button><p class="as-note" id="c-gen-note">Describe the look, then generate. Original characters only.</p></div></div>');
  save.parentNode.insertBefore(box,save);
  let gen="";
  const btn=box.querySelector("#c-gen"), img=box.querySelector("#c-gen-img"), note=box.querySelector("#c-gen-note");
  btn.onclick=()=>{
    const v=id=>((document.getElementById(id)||{}).value||"").trim();
    const g=v("c-gender").toLowerCase(), look=v("c-look"), traits=v("c-traits"), tags=v("c-tags");
    const prompt="original anime illustration, cel shaded character portrait, upper body, "+(g==="male"?"young man":g==="female"?"young woman":"androgynous person")+", "+(look||"distinctive hairstyle")+", "+(traits?traits+" expression, ":"")+(tags?tags+" theme, ":"")+"soft cinematic lighting, detailed background bokeh, no text, no watermark";
    const seed=Math.floor(Math.random()*1e6);
    const url="https://image.pollinations.ai/prompt/"+encodeURIComponent(prompt)+"?width=384&height=512&seed="+seed+"&nologo=true";
    note.textContent="Painting… this can take 10–30 seconds."; btn.disabled=true;
    const im=new Image(); im.crossOrigin="anonymous";
    const fail=()=>{ btn.disabled=false; gen=uniqueSvgDataUri("c_"+seed); img.src=gen; note.textContent="The AI painter is busy, so here's a generated placeholder. Try again in a moment."; };
    const t=setTimeout(()=>{ im.src=""; fail(); },60000);
    im.onload=()=>{ clearTimeout(t); try{ const cv=document.createElement("canvas"); cv.width=300; cv.height=372; cv.getContext("2d").drawImage(im,0,0,im.width,im.height*0.93,0,0,300,372); gen=cv.toDataURL("image/jpeg",.78); img.src=gen; note.textContent="Looks good? Create your character to keep it. Generate again for another take."; }catch(e){ fail(); } btn.disabled=false; };
    im.onerror=()=>{ clearTimeout(t); fail(); };
    im.src=url;
  };
  save.addEventListener("click",()=>{
    const before=(S.get("custom",[])||[]).length;
    setTimeout(()=>{ const list=S.get("custom",[])||[]; if(list.length>before&&gen){ const c=list[list.length-1]; c.img=gen; c.aiPortrait=true; S.set("custom",list); const live=byId(c.id); if(live) live.img=gen; try{ document.getElementById("chat-bg").innerHTML=pic(live||c); }catch(_){} gen=""; img.src="icon-192.png"; } },60);
  },true);
});

/* ---- 22 · publish your characters to Discover (Community tab) ---- */
function myChars(){ return (S.get("custom",[])||[]); }
function setPublished(id,on){ const list=myChars(); const c=list.find(x=>x.id===id); if(!c) return; c.vis=on?"Public":"Private"; c.publishedAt=on?(c.publishedAt||Date.now()):null; S.set("custom",list); const live=byId(id); if(live){ live.vis=c.vis; live.publishedAt=c.publishedAt; } }
A.setPublished=setPublished;

/* ---- Discover tabs: Community (22–24), Packs (34), New drops (35) ---- */
const PACKS=[["fantasy","🐉 Fantasy pack","Druids, dragon-riders and mirror magic"],["school","🏫 School pack","Cloudbridge Academy after the bell"],["scifi","🚀 Sci-fi pack","Life aboard Orbital Nine"],["idol","🎤 Idol pack","Stagelight Studios, on and off stage"]];
A.PACKS=PACKS;
const MYCATS=["Community","Packs"];
MYCATS.forEach(c=>{ if(!CATS.includes(c)) CATS.splice(2,0,c); });
function tileWithCount(c){ const t=tile(c); t.classList.add("cm-tile"); const p=t.querySelector(".pic"); if(p){ const k=counts(c); p.appendChild(el("span",{class:"cnt"},"♥ "+fmtN(k.likes))); } return t; }
A.tileWithCount=tileWithCount;
function drops(){ return chars().filter(c=>c.pack==="drop"); }
function weeklyDrop(){ const d=drops(); if(!d.length) return null; const wk=Number(A.weekKey().split("w")[1])||0; return d[wk%d.length]; }
A.weeklyDrop=weeklyDrop;
function renderCommunity(sc){
  sc.appendChild(el("div",{class:"row-title"},"Your characters"));
  const mine=myChars();
  if(!mine.length){ const e=el("div",{class:"story",style:"padding:.9rem;margin-bottom:.9rem"},'<b>Make your own AnimeSoul</b><div class="as-note">Create a character with an AI portrait, then publish it here.</div>'); const b=el("button",{type:"button",class:"cta"},"Create a character"); b.onclick=()=>go("create"); e.appendChild(b); sc.appendChild(e); }
  else { const list=el("div",{class:"as-list",style:"margin-bottom:.9rem"}); mine.forEach(m=>{ const c=byId(m.id)||m; const pub=m.vis!=="Private"; const it=charItem(c,(pub?"🌍 Published":"🔒 Private")+" · ♥ "+counts(c).likes); const t=el("span",{class:"as-chip"+(pub?" on":"")},pub?"Unpublish":"Publish"); t.onclick=ev=>{ ev.stopPropagation(); setPublished(m.id,!pub); toast(pub?"Unpublished":"Published to Community"); renderDiscover(); }; it.appendChild(t); list.appendChild(it); }); sc.appendChild(list); }
  const pubMine=mine.filter(m=>m.vis!=="Private").map(m=>byId(m.id)).filter(Boolean);
  sc.appendChild(el("div",{class:"row-title"},'Community creations <span class="as-sample">sample</span>'));
  sc.appendChild(el("p",{class:"as-note"},"Sample creations shown on this device. Sharing with other people needs an online account, which is coming later."));
  const row=el("div",{class:"row"}); pubMine.concat(communityChars().slice(0,14)).forEach(c=>row.appendChild(tileWithCount(c))); sc.appendChild(row);
  sc.appendChild(el("div",{class:"row-title"},"Creators"));
  const cl=el("div",{class:"as-list"}); [creatorOf({id:"x",original:true})].concat(CREATORS).forEach(cr=>{ const b=el("button",{type:"button",class:"as-item"},'<span style="font-size:1.5rem">'+cr.av+'</span><div class="grow"><b>'+esc(cr.name)+'</b><small>'+esc(cr.bio)+'</small></div>'); b.onclick=()=>openCreator(cr); cl.appendChild(b); }); sc.appendChild(cl);
  A.communityExtras&&A.communityExtras.forEach(f=>safe("commx",()=>f(sc)));
}
function renderPacks(sc){
  const wd=weeklyDrop();
  if(wd){ const b=el("div",{class:"story",style:"margin-bottom:.9rem"}); b.innerHTML='<div class="art">'+pic(wd)+'</div><div class="body"><h3>🆕 This week\'s drop · '+esc(wd.short)+'</h3><p>'+esc(wd.blurb||"")+'</p><div class="foot"><span class="as-note" style="margin:0">'+esc(wd.series||"")+'</span><button class="cta" type="button">Say hi</button></div></div>'; b.querySelector(".cta").onclick=()=>openChat(wd.id); b.querySelector(".art").onclick=()=>openProfile(wd.id); sc.appendChild(b); }
  PACKS.forEach(([k,t,s])=>{ const list=chars().filter(c=>c.pack===k); if(!list.length) return; sc.appendChild(el("div",{class:"pack-head"},"<b>"+t+"</b><small>"+esc(s)+" · "+list.length+" characters</small>")); const row=el("div",{class:"row"}); list.forEach(c=>row.appendChild(tile(c))); sc.appendChild(row); });
  const d=drops(); if(d.length){ sc.appendChild(el("div",{class:"pack-head"},"<b>🗓️ Weekly drops</b><small>A new original every week</small>")); const row=el("div",{class:"row"}); d.forEach(c=>row.appendChild(tile(c))); sc.appendChild(row); }
}
const _rd2=renderDiscover;
renderDiscover=function(){
  if(MYCATS.includes(cat)){ const sc=document.getElementById("discover-scroll"); if(!sc) return; sc.innerHTML=""; try{ paintGems(); }catch(_){} if(cat==="Community") renderCommunity(sc); else renderPacks(sc); return; }
  _rd2.apply(this,arguments);
  safe("dropRow",()=>{
    if(cat!=="For You") return; const sc=document.getElementById("discover-scroll"); const wd=weeklyDrop(); if(!sc||!wd) return;
    const b=el("button",{type:"button",class:"story",style:"display:flex;gap:.7rem;align-items:center;padding:.65rem;margin-bottom:.8rem;width:100%;color:inherit;text-align:left;cursor:pointer"});
    b.innerHTML=pic(wd).replace("<img","<img style=\"width:52px;height:68px;border-radius:12px;object-fit:cover\"")+'<div><b>🆕 New this week: '+esc(wd.short)+'</b><div class="as-note" style="margin:.15rem 0 0">'+esc(wd.blurb||"")+'</div></div>';
    b.onclick=()=>openProfile(wd.id);
    const first=sc.querySelector(".hero,.hero-wrap,#hero")||sc.firstChild; if(first&&first.nextSibling) sc.insertBefore(b,first.nextSibling); else sc.appendChild(b);
  });
};
try{ renderCats(); }catch(_){}

A.whatsNew([
  "✨ Character creator paints an AI portrait for your original character",
  "🌍 Publish your characters to the new Community tab",
  "♥ Like and follower counts on every character",
  "👤 Creator profiles you can follow",
  "📜 Backstory pages with secret lore that unlocks as your bond grows",
  "🧣 Seasonal outfits in the Closet (winter looks bring snow)",
  "🎙 Duets: watch two characters talk to each other",
  "💢 Rivals get jealous when you spend time with someone else",
  "🐾 Every character has a pet companion you can pat",
  "🎉 Level-up celebration when your bond grows",
  "🎨 Fan-art gallery on every profile, with your own uploads",
  "🎤 Packs tab: fantasy, school, sci-fi and idol originals",
  "🆕 A new original character drops every week"
],"b2");
})();
