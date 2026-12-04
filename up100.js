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
