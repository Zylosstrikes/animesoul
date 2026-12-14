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
const chars=()=>{ try{ return typeof pub==="function"?pub():all(); }catch(_){ return []; } }; /* public lists skip third-party franchise characters */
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
.as-attach-wrap{position:relative;flex-shrink:0;display:inline-flex}
.as-attach-menu{display:none;position:fixed;z-index:80;min-width:13.5rem;max-width:min(18rem,calc(100vw - 1.2rem));padding:.35rem;border:1px solid rgba(255,255,255,.16);border-radius:1rem;background:rgba(16,16,28,.96);backdrop-filter:blur(18px);box-shadow:0 16px 40px rgba(0,0,0,.5)}
.as-attach-menu.on{display:flex;flex-direction:column;gap:.15rem}
.composer .as-attach-menu button,.as-attach-menu button{width:100%!important;height:auto!important;min-height:44px;border-radius:.75rem!important;border:0!important;background:transparent!important;color:#fff!important;box-shadow:none!important;display:block;text-align:left;padding:.58rem .75rem;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;line-height:1.2}
.composer .as-attach-menu button:hover,.composer .as-attach-menu button:focus,.as-attach-menu button:hover,.as-attach-menu button:focus{background:rgba(255,255,255,.1)!important;outline:none}
html.as-tv .composer .as-attach-menu button,html.as-tv .as-attach-menu button{min-width:3rem;min-height:3rem;font-size:.95rem}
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
  MORE.forEach(([e,t,s,fn])=>{ const b=el("button",{type:"button"}); b.innerHTML=e+" "+esc(t)+"<span>"+esc(typeof s==="function"?s():s)+"</span>"; b.onclick=()=>{ closeSheet("more-sheet"); fn(); }; grid.appendChild(b); });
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
replyLang=function(t){ if(current&&!groupMembers){ const l=S.get("clang_"+current.id,""); if(l&&l!=="auto"&&(typeof asLangOk!=="function"||asLangOk(l))) return l; } return _replyLang.apply(this,arguments); };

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
safe("qvoice",()=>{ const q=$1("#q-vnote")||(typeof asMicSession==="function"?null:$1("#q-voice")); if(q) q.onclick=()=>{ if(!current) return toast("Open a chat first"); addMsg("🎤 Send me a voice note?","me"); sendVoiceNote(); }; });

/* 5 · your voice messages, transcribed (Web Speech API) */
safe("stt",()=>{
  const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
  if(typeof asMicSession==="function") return; // index.html already wires hold-to-talk with a level meter and mic messages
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
  if(form.querySelector(".c-attach")||$1("#attach-menu")) return;
  const file=el("input",{type:"file",accept:"image/*",style:"display:none","aria-hidden":"true"});
  const wrap=el("div",{class:"as-attach-wrap"});
  const btn=el("button",{type:"button",class:"c-ic c-attach",title:"Attach","aria-label":"Attach","aria-haspopup":"menu","aria-expanded":"false","aria-controls":"attach-menu"});
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 11.2l-8.5 8.5a6 6 0 01-8.5-8.5l8.5-8.5a4 4 0 015.7 5.7l-8.6 8.5a2 2 0 01-2.8-2.8l7.8-7.8"/></svg>';
  const menu=el("div",{id:"attach-menu",class:"as-attach-menu",role:"menu","aria-label":"Attach"},
    '<button type="button" role="menuitem" data-act="voice">🎤 Voice</button>'+
    '<button type="button" role="menuitem" data-act="gift">Gift</button>'+
    '<button type="button" role="menuitem" data-act="send-photo">Send a photo</button>'+
    '<button type="button" role="menuitem" data-act="photo">Ask for a photo</button>'+
    '<button type="button" role="menuitem" data-act="moments">Moments</button>'+
    '<button type="button" role="menuitem" data-act="more">⋯ More</button>');
  wrap.appendChild(btn); wrap.appendChild(menu);
  form.insertBefore(wrap,inp); form.appendChild(file);
  const closeMenu=()=>{ menu.classList.remove("on"); btn.setAttribute("aria-expanded","false"); };
  const placeMenu=()=>{
    const r=btn.getBoundingClientRect();
    const pad=10; const mw=Math.min(216, window.innerWidth-pad*2);
    let left=r.left; if(left+mw>window.innerWidth-pad) left=window.innerWidth-pad-mw; if(left<pad) left=pad;
    menu.style.left=left+"px"; menu.style.bottom=(window.innerHeight-r.top+8)+"px"; menu.style.top="auto";
  };
  btn.onclick=e=>{ e.preventDefault(); e.stopPropagation(); if(!current) return toast("Open a chat first"); if(menu.classList.contains("on")){ closeMenu(); return; } placeMenu(); menu.classList.add("on"); btn.setAttribute("aria-expanded","true"); };
  menu.addEventListener("click",e=>{
    const a=e.target.closest("[data-act]"); if(!a) return;
    e.preventDefault(); e.stopPropagation(); closeMenu();
    const act=a.getAttribute("data-act");
    if(act==="send-photo"){ file.click(); return; }
    if(act==="voice"){ if(typeof asMicSession==="function") asMicSession($1("#hold-talk")||btn); else { const q=$1("#q-voice"); if(q) q.click(); } return; }
    if(act==="gift"){ const q=$1("#q-gift"); if(q) q.click(); return; }
    if(act==="photo"){ const q=$1("#q-photo"); if(q) q.click(); return; }
    if(act==="moments"){ const q=$1("#q-moments"); if(q) q.click(); return; }
    if(act==="more" && typeof openMoreDrawer==="function") openMoreDrawer();
  });
  document.addEventListener("click",e=>{ if(menu.classList.contains("on")&&!wrap.contains(e.target)&&e.target!==menu) closeMenu(); });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&menu.classList.contains("on")) closeMenu(); });
  window.addEventListener("resize",()=>{ if(menu.classList.contains("on")) placeMenu(); });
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
  const keep=[...b.querySelectorAll(".heart,.bubble-ctl,.alt-nav,.react")]; if(!keep.some(k=>k.classList.contains("bubble-ctl"))) keep.push(...b.querySelectorAll(".bubble-play"));
  b.innerHTML=renderVoiceHtml(text); keep.forEach(k=>b.appendChild(k));
  b.dataset.raw=text; b.classList.remove("vnote"); decorateVnote(b);
  b.dataset.say=text; const p=b.querySelector(".bubble-play"); if(p&&!p.closest(".bubble-ctl")){ const w=current; p.onclick=ev=>{ ev.stopPropagation(); speakText(text,w); }; }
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

/* =====================================================================
   BATCH 3 · Discover & social (items 36–50)
   Multi-user parts run on this device with sample community data, clearly labelled.
   ===================================================================== */
(function(){
"use strict";
const A=window.AS100; if(!A) return;
const {el,safe,hash,seeded,fmtN,chars,originals,sheet,charItem}=A;
const S={get:(k,d)=>store.get(k,d),set:(k,v)=>store.set(k,v)};
A.css(`
.soc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:.45rem;margin:.2rem 0 1rem}
.soc-grid button{border:1px solid var(--line);background:var(--card);color:#fff;border-radius:1rem;padding:.7rem .4rem;font:inherit;font-size:.74rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.2rem}
.soc-grid button i{font-style:normal;font-size:1.3rem}
.poll-opt{position:relative;border:1px solid var(--line);border-radius:.8rem;padding:.6rem .7rem;margin:.35rem 0;overflow:hidden;cursor:pointer;background:transparent;color:#fff;width:100%;text-align:left;font:inherit;font-size:.85rem}
.poll-opt .bar{position:absolute;inset:0 auto 0 0;background:color-mix(in srgb,var(--accent) 28%,transparent);z-index:0;transition:width .5s}
.poll-opt span{position:relative;z-index:1}.poll-opt.mine{border-color:var(--accent)}
.prog{height:8px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:.4rem 0}.prog i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));border-radius:9px}
.lb-row{display:flex;align-items:center;gap:.6rem;padding:.5rem .3rem;border-bottom:1px solid var(--line);font-size:.85rem}.lb-row b.n{width:1.6rem;text-align:center;color:var(--accent)}.lb-row.me{background:color-mix(in srgb,var(--accent) 12%,transparent);border-radius:.6rem}
#swipe-ov{position:absolute;inset:0;z-index:55;background:rgba(5,5,10,.96);display:none;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1rem}
#swipe-ov.on{display:flex}
.sw-stack{position:relative;width:min(340px,86vw);aspect-ratio:3/4.3}
.sw-card{position:absolute;inset:0;border-radius:1.4rem;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.6);background:#111;touch-action:none;user-select:none;transition:transform .3s ease,opacity .3s}
.sw-card img{width:100%;height:100%;object-fit:cover;pointer-events:none}
.sw-card .info{position:absolute;left:0;right:0;bottom:0;padding:1rem;background:linear-gradient(transparent,rgba(0,0,0,.92))}
.sw-card .info b{font-size:1.3rem}.sw-card .info p{margin:.2rem 0 0;font-size:.8rem;color:#ddd}
.sw-card .stamp{position:absolute;top:1.2rem;padding:.3rem .7rem;border:3px solid;border-radius:.6rem;font-weight:800;font-size:1.1rem;opacity:0;transform:rotate(-12deg)}
.sw-card .stamp.like{left:1rem;color:#4ade80}.sw-card .stamp.nope{right:1rem;color:#f87171;transform:rotate(12deg)}
.sw-btns{display:flex;gap:1rem}.sw-btns button{width:58px;height:58px;border-radius:50%;border:1px solid var(--line);background:var(--card);font-size:1.4rem;cursor:pointer;color:#fff}
.pp-card{border:1px solid var(--line);border-radius:1.2rem;padding:1rem;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 22%,var(--card)),var(--card));text-align:center}
.pp-card .av{font-size:2.6rem}.pp-card h4{margin:.2rem 0;font-size:1.15rem}
.club-post{border-bottom:1px solid var(--line);padding:.45rem 0;font-size:.84rem}.club-post b{font-size:.75rem;color:var(--accent)}
.hl-card{border:1px solid var(--line);border-radius:1rem;padding:.7rem .8rem;margin-bottom:.45rem;background:var(--card);font-size:.84rem}
.trait-row{display:flex;gap:.35rem;overflow-x:auto;padding:.1rem 0 .6rem;scrollbar-width:none}
`);
const wk=A.weekKey();
const statW=k=>S.get("w_"+k+"_"+wk,0)||0;
const incW=(k,n)=>S.set("w_"+k+"_"+wk,statW(k)+(n||1));
A.statW=statW; A.incW=incW;
document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer"&&current&&($1v()) ) incW("msgs"); },true);
function $1v(){ const i=document.getElementById("input"); return i&&i.value.trim(); }

/* 36 · trending this week */
function weeklyScore(c){ const r=seeded(c.id+wk)(); const mine=(S.get("hist_"+c.id,[])||[]).length; return Math.round(r*5000+(c.original?4000:0)+mine*50); }
function trending(n){ const pool=originals().concat(chars().filter(c=>c.polished&&!c.original)); return pool.map(c=>[c,weeklyScore(c)]).sort((a,b)=>b[1]-a[1]).slice(0,n||12); }
A.trending=trending;

/* 49 · because you liked… */
function recsFor(){
  const seedIds=[...new Set([].concat(S.get("favorites",[])||[],S.get("liked",[])||[],(S.get("chats",[])||[]).map(x=>x.id)))].filter(id=>byId(id)).slice(0,6);
  if(!seedIds.length) return null;
  const base=byId(seedIds[0]); const tags=new Set(); seedIds.forEach(id=>{ const c=byId(id); (c.tags||[]).forEach(t=>tags.add(String(t).toLowerCase())); if(c.archetype) tags.add(c.archetype); if(c.pack) tags.add(c.pack); });
  const seen=new Set(seedIds); const scored=[];
  const pool=chars(); for(let i=0;i<pool.length;i++){ const c=pool[i]; if(seen.has(c.id)) continue; let s=0; (c.tags||[]).forEach(t=>{ if(tags.has(String(t).toLowerCase())) s+=1; }); if(tags.has(c.archetype)) s+=1.5; if(c.pack&&tags.has(c.pack)) s+=2; if(c.original) s+=1.2; if(s>1.5) scored.push([c,s+seeded(c.id)()]); }
  scored.sort((a,b)=>b[1]-a[1]);
  return {base,list:scored.slice(0,14).map(x=>x[0])};
}
A.recsFor=recsFor;

const _rd3=renderDiscover;
renderDiscover=function(){
  _rd3.apply(this,arguments);
  if(cat!=="For You") return;
  safe("foryouRows",()=>{
    const sc=document.getElementById("discover-scroll"); if(!sc) return;
    const frag=document.createDocumentFragment();
    const bar=el("div",{class:"as-chips",style:"margin:.2rem 0 .8rem"});
    [["🃏 Swipe mode",openSwipe],["🎤 Packs",()=>{ cat="Packs"; renderCats(); renderDiscover(); }],["🌍 Community",()=>{ cat="Community"; renderCats(); renderDiscover(); }]].forEach(([t,f])=>{ const b=el("button",{type:"button",class:"as-chip"},t); b.onclick=f; bar.appendChild(b); });
    frag.appendChild(bar);
    const rec=recsFor();
    if(rec&&rec.list.length){ frag.appendChild(el("div",{class:"row-title"},"Because you liked "+esc(rec.base.short))); const row=el("div",{class:"row"}); rec.list.forEach(c=>row.appendChild(tile(c))); frag.appendChild(row); }
    frag.appendChild(el("div",{class:"row-title"},"🔥 Trending this week"));
    const row2=el("div",{class:"row"}); trending(12).forEach(([c])=>row2.appendChild(A.tileWithCount?A.tileWithCount(c):tile(c))); frag.appendChild(row2);
    const anchor=[...sc.children].find(x=>x.classList&&x.classList.contains("row-title"));
    if(anchor) sc.insertBefore(frag,anchor); else sc.appendChild(frag);
  });
};

/* 38 · search by personality trait */
const TRAITS=["gentle","flirty","stoic","brave","shy","witty","cheerful","mysterious","loyal","fearless","dry-witted","driven","sunny","calm","chaotic","protective","romantic","nerdy"];
safe("traitSearch",()=>{
  const res=document.getElementById("search-results"); if(!res) return;
  const row=el("div",{class:"trait-row",role:"group","aria-label":"Search by personality"});
  let on="";
  TRAITS.forEach(t=>{ const b=el("button",{type:"button",class:"as-chip"},t); b.onclick=()=>{ on=on===t?"":t; [...row.children].forEach(x=>x.classList.toggle("on",x.textContent===on)); if(!on){ runSearch(); return; }
    const q=($1q()||"").toLowerCase();
    const hits=chars().filter(c=>{ const hay=((c.tags||[]).join(" ")+" "+(c.archetype||"")+" "+(c.blurb||"")+" "+(c.prompt||"").slice(0,400)).toLowerCase(); return hay.includes(t)&&(!q||(c.name+" "+c.series).toLowerCase().includes(q)); }).sort((a,b)=>(b.original?1:0)-(a.original?1:0));
    res.innerHTML=""; res.appendChild(el("div",{class:"row-title"},hits.length.toLocaleString()+" "+esc(t)+" characters"));
    hits.slice(0,60).forEach(c=>{ const d=el("div",{class:"chat-item"},pic(c,"av")+'<div class="meta"><b>'+esc(c.short)+'</b><p>'+esc(c.series||"")+' · '+esc(c.archetype||"")+'</p></div>'); d.onclick=()=>{ document.getElementById("search").classList.remove("on"); openProfile(c.id); }; res.appendChild(d); });
  }; row.appendChild(b); });
  res.parentNode.insertBefore(row,res);
  function $1q(){ const i=document.getElementById("search-q"); return i&&i.value.trim(); }
});

/* 39 · swipe discover mode */
let swDeck=[], swI=0;
function openSwipe(){
  let ov=document.getElementById("swipe-ov");
  if(!ov){ ov=el("div",{id:"swipe-ov",role:"dialog","aria-label":"Swipe mode"}); ov.innerHTML='<div style="display:flex;width:min(340px,86vw);justify-content:space-between;align-items:center"><b>🃏 Swipe mode</b><button type="button" class="as-pill-btn" id="sw-close">Done</button></div><div class="sw-stack" id="sw-stack"></div><div class="sw-btns"><button type="button" id="sw-no" aria-label="Skip">✕</button><button type="button" id="sw-chat" aria-label="Chat">💬</button><button type="button" id="sw-yes" aria-label="Like">♥</button></div><p class="as-note">Swipe right to like, left to skip. Likes go to your Favorites.</p>'; (document.querySelector(".app")||document.body).appendChild(ov);
    ov.querySelector("#sw-close").onclick=()=>{ ov.classList.remove("on"); renderDiscover(); };
    ov.querySelector("#sw-no").onclick=()=>swipe(-1); ov.querySelector("#sw-yes").onclick=()=>swipe(1);
    ov.querySelector("#sw-chat").onclick=()=>{ const c=swDeck[swI]; if(c){ ov.classList.remove("on"); openChat(c.id); } };
  }
  const seen=new Set(S.get("swiped",[])||[]);
  const pool=originals().concat(trending(40).map(x=>x[0])).concat(chars().slice(0,400)).filter((c,i,a)=>a.indexOf(c)===i&&!seen.has(c.id));
  swDeck=pool.slice(0,60); swI=0; paintSwipe(); ov.classList.add("on");
}
A.openSwipe=openSwipe;
function paintSwipe(){
  const st=document.getElementById("sw-stack"); st.innerHTML="";
  if(swI>=swDeck.length){ st.innerHTML='<div class="sw-card" style="display:grid;place-items:center;text-align:center;padding:1rem"><div>✨<br><b>You\'ve seen everyone for now</b><br><small class="as-note">Check back after the weekly drop.</small></div></div>'; return; }
  for(let k=Math.min(swI+2,swDeck.length-1);k>=swI;k--){ const c=swDeck[k]; const card=el("div",{class:"sw-card",style:"transform:scale("+(1-(k-swI)*.04)+") translateY("+((k-swI)*10)+"px)"}); card.innerHTML=pic(c)+'<span class="stamp like">LIKE</span><span class="stamp nope">NOPE</span><div class="info"><b>'+esc(c.short)+'</b><p>'+esc(c.series||"")+'</p><p>'+esc((c.blurb||c.tagline||"").slice(0,110))+'</p></div>'; st.appendChild(card); if(k===swI) dragify(card); }
}
function dragify(card){
  let x0=null,dx=0;
  card.addEventListener("pointerdown",e=>{ x0=e.clientX; card.setPointerCapture(e.pointerId); card.style.transition="none"; });
  card.addEventListener("pointermove",e=>{ if(x0==null) return; dx=e.clientX-x0; card.style.transform="translateX("+dx+"px) rotate("+dx/18+"deg)"; card.querySelector(".like").style.opacity=Math.max(0,dx/100); card.querySelector(".nope").style.opacity=Math.max(0,-dx/100); });
  const up=()=>{ if(x0==null) return; x0=null; card.style.transition=""; if(Math.abs(dx)>90) swipe(dx>0?1:-1); else { card.style.transform=""; card.querySelectorAll(".stamp").forEach(s=>s.style.opacity=0); } dx=0; };
  card.addEventListener("pointerup",up); card.addEventListener("pointercancel",up);
}
function swipe(dir){
  const c=swDeck[swI]; if(!c) return;
  const card=document.querySelector("#sw-stack .sw-card:last-child");
  if(card){ card.style.transform="translateX("+(dir*500)+"px) rotate("+(dir*30)+"deg)"; card.style.opacity="0"; }
  const sw=S.get("swiped",[])||[]; sw.push(c.id); S.set("swiped",sw.slice(-500));
  if(dir>0){ const f=S.get("favorites",[])||[]; if(!f.includes(c.id)){ f.push(c.id); S.set("favorites",f); } toast("♥ "+c.short+" added to Favorites"); try{ checkAch(); }catch(_){} }
  swI++; setTimeout(paintSwipe,280);
}

/* 40 · share a chat moment as an image */
function wrap(ctx,text,maxW){ const words=String(text).split(/\s+/); const lines=[]; let line=""; words.forEach(w=>{ const t=line?line+" "+w:w; if(ctx.measureText(t).width>maxW&&line){ lines.push(line); line=w; } else line=t; }); if(line) lines.push(line); return lines; }
async function shareMoment(b){
  const c=current; if(!c) return;
  const text=(b.dataset.raw||b.textContent||"").replace(/\[[^\]]{1,30}\]\s*/g,"").replace(/\*([^*]+)\*/g,"($1)").replace(/^🎤\s*/,"").trim();
  const prev=b.previousElementSibling&&b.previousElementSibling.classList.contains("bubble")?(b.previousElementSibling.dataset.raw||""):"";
  const cv=document.createElement("canvas"); cv.width=1080; cv.height=1350; const x=cv.getContext("2d");
  const grd=x.createLinearGradient(0,0,1080,1350); grd.addColorStop(0,c.accent||"#ff5c8a"); grd.addColorStop(1,"#1a1030"); x.fillStyle=grd; x.fillRect(0,0,1080,1350);
  await new Promise(res=>{ const im=new Image(); im.onload=()=>{ try{ const r=Math.max(1080/im.width,1350/im.height); x.globalAlpha=.55; x.drawImage(im,(1080-im.width*r)/2,(1350-im.height*r)/2,im.width*r,im.height*r); x.globalAlpha=1; }catch(_){} res(); }; im.onerror=res; im.src=portraitFor(c); });
  const g2=x.createLinearGradient(0,500,0,1350); g2.addColorStop(0,"rgba(0,0,0,0)"); g2.addColorStop(1,"rgba(0,0,0,.92)"); x.fillStyle=g2; x.fillRect(0,0,1080,1350);
  x.font="600 46px Outfit, system-ui, sans-serif"; let y=1350-120;
  const mine=b.dataset.w==="me";
  const lines=wrap(x,text,860).slice(0,8);
  const bh=lines.length*62+60; y-=bh;
  if(prev && !mine){ x.font="400 36px Outfit, system-ui, sans-serif"; const pl=wrap(x,"You: "+prev.replace(/\[[^\]]+\]\s*/g,""),820).slice(0,2); x.fillStyle="rgba(255,255,255,.75)"; pl.forEach((l,i)=>x.fillText(l,110,y-90+i*46)); x.font="600 46px Outfit, system-ui, sans-serif"; }
  x.fillStyle=mine?"rgba(255,92,138,.9)":"rgba(20,20,34,.85)"; x.beginPath(); x.roundRect?x.roundRect(80,y,920,bh,44):x.rect(80,y,920,bh); x.fill();
  x.fillStyle="#fff"; lines.forEach((l,i)=>x.fillText(l,120,y+78+i*62));
  x.font="800 64px Outfit, system-ui, sans-serif"; x.fillText(c.short,80,140); x.font="400 34px Outfit, system-ui, sans-serif"; x.fillStyle="rgba(255,255,255,.8)"; x.fillText(c.series||"AnimeSoul",80,192);
  x.font="700 34px Outfit, system-ui, sans-serif"; x.fillStyle="#fff"; x.fillText("AnimeSoul",80,1300); x.fillStyle="rgba(255,255,255,.7)"; x.font="400 30px Outfit, system-ui, sans-serif"; x.fillText(location.host,330,1300);
  cv.toBlob(async blob=>{
    if(!blob) return toast("Couldn't make the image");
    const file=new File([blob],"animesoul-"+c.id+".png",{type:"image/png"});
    try{ if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:"AnimeSoul · "+c.short,text:"A moment with "+c.short+" on AnimeSoul"}); statInc("shares"); checkAch(); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
    dl(file.name,blob); toast("Saved the image"); statInc("shares"); try{ checkAch(); }catch(_){}
  },"image/png");
}
A.shareMoment=shareMoment;
A.msgAction("📸 Share as image",b=>!!(b.dataset.raw||b.textContent),shareMoment);

/* 42 · friends (sample) and their favourites */
const FRIENDS=[["Kemi","🦋"],["Haru","🎮"],["Zara","🌙"],["Leo","🔥"],["Ines","🎨"],["Obi","🎧"],["Yuki","❄️"],["Dami","📚"]];
function friendFavs(f){ const r=seeded(f[0]+"favs"); const pool=originals(); const out=[]; for(let i=0;i<5&&pool.length;i++){ const c=pool[Math.floor(r()*pool.length)]; if(!out.includes(c)) out.push(c); } return out; }
A.friendFavs=friendFavs; A.FRIENDS=FRIENDS;
function openFriends(){
  const fol=S.get("friendsFollow",[])||[];
  const body=sheet("as-friends","👥 Friends","Follow friends to see their favourite characters. These are sample friends until online accounts arrive.");
  body.querySelector&&body.appendChild(el("span",{class:"as-sample"},"sample"));
  FRIENDS.forEach(f=>{ const on=fol.includes(f[0]); const favs=friendFavs(f);
    const it=el("div",{class:"as-item",style:"flex-wrap:wrap;cursor:default"}); it.innerHTML='<span style="font-size:1.5rem">'+f[1]+'</span><div class="grow"><b>'+esc(f[0])+'</b><small>Favourites: '+esc(favs.map(c=>c.short).join(", "))+'</small></div>';
    const b=el("button",{type:"button",class:"as-chip"+(on?" on":"")},on?"Following":"Follow"); b.onclick=()=>{ let l=S.get("friendsFollow",[])||[]; l=on?l.filter(x=>x!==f[0]):l.concat(f[0]); S.set("friendsFollow",l); openFriends(); }; it.appendChild(b);
    if(on){ const row=el("div",{class:"row",style:"width:100%;margin-top:.4rem"}); favs.forEach(c=>row.appendChild(tile(c))); it.appendChild(row); }
    body.appendChild(it); });
  openSheet("as-friends");
}
A.openFriends=openFriends;

/* 43 · community events with prizes */
function events(){
  return [
    {id:"lantern",t:"🏮 Lantern Week",d:"Send 50 messages this week.",goal:50,cur:statW("msgs"),prize:150},
    {id:"story",t:"📖 Story Marathon",d:"Finish 2 story-mode stories.",goal:2,cur:Object.keys(localStorage).filter(k=>k.startsWith("as_story_")).filter(k=>{ try{ return JSON.parse(localStorage.getItem(k)).ch>=3; }catch(_){ return false; } }).length,prize:120},
    {id:"social",t:"🌸 Meet the Cast",d:"Chat with 5 different characters.",goal:5,cur:(S.get("stat_chatted",[])||[]).length,prize:80}
  ];
}
A.events=events;
function openEvents(){
  const got=S.get("evClaimed_"+wk,[])||[];
  const body=sheet("as-events","🎉 Community events","New events every week. Prizes are paid in gems.");
  events().forEach(ev=>{ const done=ev.cur>=ev.goal, cl=got.includes(ev.id);
    const d=el("div",{class:"hl-card"}); d.innerHTML='<b>'+esc(ev.t)+'</b> · 💎 '+ev.prize+'<div class="as-note" style="margin:.15rem 0">'+esc(ev.d)+'</div><div class="prog"><i style="width:'+Math.min(100,ev.cur/ev.goal*100)+'%"></i></div><small>'+Math.min(ev.cur,ev.goal)+' / '+ev.goal+'</small> ';
    if(done&&!cl){ const b=el("button",{type:"button",class:"cta",style:"margin-left:.5rem;padding:.3rem .8rem"},"Claim"); b.onclick=()=>{ const g=S.get("evClaimed_"+wk,[])||[]; g.push(ev.id); S.set("evClaimed_"+wk,g); setGems(gems()+ev.prize); toast("🎉 +"+ev.prize+"💎"); openEvents(); }; d.appendChild(b); }
    else if(cl) d.appendChild(el("small",null," ✓ claimed"));
    body.appendChild(d); });
  openSheet("as-events");
}
A.openEvents=openEvents;

/* 44 · polls */
const POLLS=[
  {q:"Who should we add next?",o:["A retired sky-pirate grandma","A shy vampire florist","A robot who wants to be a chef","A twin-sword desert courier"]},
  {q:"Which pack should get a new character first?",o:["Fantasy","School","Sci-fi","Idol"]},
  {q:"Next story-mode setting?",o:["Haunted hot spring","Floating night market","Snowbound train","Underwater academy"]}
];
function openPolls(){
  const body=sheet("as-polls","🗳️ Polls","Vote once per poll each week. Totals include sample votes.");
  POLLS.forEach((p,pi)=>{ const key="poll_"+pi+"_"+wk, mine=S.get(key,null); const r=seeded(key); const base=p.o.map(()=>Math.round(200+r()*1800)); if(mine!=null) base[mine]++; const tot=base.reduce((a,b)=>a+b,0);
    body.appendChild(el("div",{class:"row-title",style:"margin-top:.5rem"},esc(p.q)));
    p.o.forEach((o,i)=>{ const pct=Math.round(base[i]/tot*100); const b=el("button",{type:"button",class:"poll-opt"+(mine===i?" mine":"")},'<div class="bar" style="width:'+(mine!=null?pct:0)+'%"></div><span>'+esc(o)+(mine!=null?" · "+pct+"%":"")+(mine===i?" ✓":"")+'</span>'); b.onclick=()=>{ if(mine!=null) return toast("You already voted this week"); S.set(key,i); toast("Vote counted"); openPolls(); }; body.appendChild(b); });
    if(mine!=null) body.appendChild(el("p",{class:"as-note"},tot.toLocaleString()+" votes"));
  });
  openSheet("as-polls");
}
A.openPolls=openPolls;

/* 45 · fan clubs */
function inClub(id){ return (S.get("clubs",[])||[]).includes(id); }
A.inClub=inClub;
function openClub(c){
  c=c||current; if(!c) return;
  const on=inClub(c.id); const r=seeded(c.id+"club"); const members=Math.round(300+r()*12000)+(on?1:0);
  const body=sheet("as-club","⭐ "+c.short+" fan club",fmtN(members)+" members · members earn +1 bond XP on every interaction");
  const b=el("button",{type:"button",class:"cta"},on?"Leave club":"Join fan club"); b.onclick=()=>{ let l=S.get("clubs",[])||[]; l=on?l.filter(x=>x!==c.id):l.concat(c.id); S.set("clubs",l); toast(on?"Left the club":"Welcome to the "+c.short+" fan club!"); openClub(c); };
  body.appendChild(b);
  body.appendChild(el("div",{class:"row-title",style:"margin-top:.8rem"},'Club wall <span class="as-sample">sample</span>'));
  const posts=(S.get("clubwall_"+c.id,[])||[]).concat([["Kemi","Today's mood is so cute 😭"],["Haru","Story mode chapter 3 got me"],["Zara","Pet companion supremacy"]].map(x=>({u:x[0],t:x[1]})));
  posts.slice(0,12).forEach(p=>body.appendChild(el("div",{class:"club-post"},"<b>"+esc(p.u)+"</b><br>"+esc(p.t))));
  if(on){ const row=el("div",{class:"as-row2",style:"margin-top:.5rem"}); const inp=el("input",{class:"as-input",placeholder:"Post to the club wall",maxlength:"160"}); const go2=el("button",{type:"button",class:"cta"},"Post"); go2.onclick=()=>{ const t=cleanText(inp.value,160); if(!t) return; const l=S.get("clubwall_"+c.id,[])||[]; l.unshift({u:A.me().name,t}); S.set("clubwall_"+c.id,l.slice(0,30)); openClub(c); }; row.appendChild(inp); row.appendChild(go2); body.appendChild(row); }
  openSheet("as-club");
}
A.openClub=openClub;
const _addAff3=addAff;
addAff=function(id,n){ return _addAff3.call(this,id,(Number(n)||0)+(inClub(id)&&n>0?1:0)); };

/* 46 · weekly highlights */
function openHighlights(){
  const body=sheet("as-hl","✨ Weekly highlights","Your week, plus what the community loved.");
  const hist=(S.get("chats",[])||[]); const top=hist.map(h=>[byId(h.id),(S.get("hist_"+h.id,[])||[]).length]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1])[0];
  body.appendChild(el("div",{class:"hl-card"},"<b>Your week</b><br>💬 "+statW("msgs")+" messages sent · 🔥 streak "+((S.get("streak",{}).d)||0)+" days"+(top?"<br>💞 Most time with <b>"+esc(top[0].short)+"</b>":"")));
  const tr=trending(3); body.appendChild(el("div",{class:"hl-card"},"<b>🔥 Top of the week</b><br>"+tr.map(([c],i)=>(i+1)+". "+esc(c.short)).join(" · ")));
  const wd=A.weeklyDrop&&A.weeklyDrop(); if(wd) body.appendChild(el("div",{class:"hl-card"},"<b>🆕 New arrival</b><br>"+esc(wd.short)+" — "+esc(wd.blurb||"")));
  [["Kemi","finished all three chapters of Vesper's story"],["Leo","reached Lv.8 Soulbound with Lioren"],["Ines","uploaded fan art of Mirelle that everyone loved"]].forEach(([u,t])=>body.appendChild(el("div",{class:"hl-card"},'<b>'+esc(u)+'</b> '+esc(t)+' <span class="as-sample">sample</span>')));
  openSheet("as-hl");
}
A.openHighlights=openHighlights;

/* 47 · invite friends for gems */
function myCode(){ let c=S.get("refCode",""); if(!c){ c="AS"+(Date.now().toString(36)+Math.random().toString(36).slice(2,5)).toUpperCase().slice(-6); S.set("refCode",c); } return c; }
A.myCode=myCode;
safe("refClaim",()=>{
  const m=location.search.match(/[?&]ref=([A-Z0-9]{4,12})/i); if(!m) return;
  const code=m[1].toUpperCase(); if(code===myCode()||S.get("refUsed",false)) return;
  S.set("refUsed",code); setTimeout(()=>{ try{ setGems(gems()+50); toast("🎁 Invite bonus · +50💎"); }catch(_){} },3000);
});
function openInvite(){
  const link=location.origin+location.pathname+"?ref="+myCode();
  const body=sheet("as-invite","🎁 Invite friends","Friends who open your link get 50 gems. Rewards for you will be added once accounts go online.");
  body.appendChild(el("div",{class:"pp-card"},'<div class="av">🎁</div><h4>'+myCode()+'</h4><div class="as-note" style="word-break:break-all">'+esc(link)+'</div>'));
  const row=el("div",{class:"as-row2",style:"margin-top:.6rem;justify-content:center"});
  const cp=el("button",{type:"button",class:"cta"},"Copy link"); cp.onclick=()=>copyText(link).then(ok=>toast(ok?"Link copied":"Copy failed"));
  const sh=el("button",{type:"button",class:"as-pill-btn"},"Share"); sh.onclick=()=>{ if(navigator.share) navigator.share({title:"AnimeSoul",text:"Talk to anime characters with me on AnimeSoul. You get 50 gems!",url:link}).catch(()=>{}); else copyText(link).then(()=>toast("Link copied")); };
  row.appendChild(cp); row.appendChild(sh); body.appendChild(row);
  openSheet("as-invite");
}
A.openInvite=openInvite;

/* 48 · public profile page (shareable link, read-only view) */
function profileData(){ const me=A.me(); const ach=Object.keys(S.get("ach",{})||{}); const show=S.get("showcase",[])||ach.slice(0,3); const favs=(S.get("favorites",[])||[]).slice(0,6); return {n:me.name,a:me.av,b:me.bio,s:show.slice(0,3),f:favs,st:(S.get("streak",{}).best||0),v:A.vipTier?A.vipTier().name:""}; }
function encodeP(o){ try{ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,""); }catch(_){ return ""; } }
function decodeP(s){ try{ return JSON.parse(decodeURIComponent(escape(atob(s)))); }catch(_){ return null; } }
A.encodeP=encodeP; A.decodeP=decodeP;
function renderProfileCard(body,p,readOnly){
  const badges=(p.s||[]).map(id=>{ const b=(typeof BADGES!=="undefined"?BADGES:[]).find(x=>x[0]===id); return b?b[1]+" "+b[2]:""; }).filter(Boolean);
  body.appendChild(el("div",{class:"pp-card"},'<div class="av">'+esc(p.a||"✨")+'</div><h4>'+esc(p.n||"AnimeSoul fan")+'</h4><div class="as-note">'+esc(p.b||"")+'</div><div class="prof-stats" style="justify-content:center">'+(p.st?'<span>🔥 best streak '+p.st+'</span>':"")+(p.v?'<span>👑 '+esc(p.v)+'</span>':"")+'</div><div class="as-note">'+(badges.length?"Showcase: "+esc(badges.join(" · ")):"No badges showcased yet")+'</div>'));
  const favs=(p.f||[]).map(byId).filter(Boolean);
  if(favs.length){ body.appendChild(el("div",{class:"row-title",style:"margin-top:.7rem"},"Favourite characters")); const row=el("div",{class:"row"}); favs.forEach(c=>row.appendChild(tile(c))); body.appendChild(row); }
}
function openPublicProfile(){
  const body=sheet("as-pubprof","👤 Your public profile","This is what people see when you share your profile link.");
  const me=A.me();
  const f=el("div",null,'<input class="as-input" id="pp-name" maxlength="24" placeholder="Display name"><input class="as-input" id="pp-av" maxlength="4" placeholder="Avatar emoji"><input class="as-input" id="pp-bio" maxlength="100" placeholder="Short bio">');
  body.appendChild(f); f.querySelector("#pp-name").value=me.name==="You"?"":me.name; f.querySelector("#pp-av").value=me.av; f.querySelector("#pp-bio").value=S.get("pubBio","");
  const sv=el("button",{type:"button",class:"cta"},"Save"); sv.onclick=()=>{ S.set("pubName",cleanText(f.querySelector("#pp-name").value,24)); S.set("pubAv",cleanText(f.querySelector("#pp-av").value,4)||"✨"); S.set("pubBio",cleanText(f.querySelector("#pp-bio").value,100)); toast("Profile saved"); openPublicProfile(); };
  const sh=el("button",{type:"button",class:"as-pill-btn",style:"margin-left:.4rem"},"Share profile link"); sh.onclick=()=>{ const link=location.origin+location.pathname+"#u="+encodeP(profileData()); if(navigator.share) navigator.share({title:"My AnimeSoul profile",url:link}).catch(()=>{}); else copyText(link).then(()=>toast("Profile link copied")); };
  body.appendChild(sv); body.appendChild(sh);
  body.appendChild(el("div",{style:"height:.7rem"}));
  renderProfileCard(body,profileData());
  openSheet("as-pubprof");
}
A.openPublicProfile=openPublicProfile;
function viewSharedProfile(){
  const m=location.hash.match(/#u=([A-Za-z0-9+/]+)/); if(!m) return;
  const p=decodeP(m[1]); if(!p) return;
  const body=sheet("as-viewprof","👤 "+(p.n||"AnimeSoul fan"),"A profile someone shared with you.");
  renderProfileCard(body,p,true); openSheet("as-viewprof");
}
setTimeout(()=>safe("viewprof",viewSharedProfile),2600);

/* 50 · collections / playlists */
function cols(){ const c=S.get("collections",[]); return Array.isArray(c)?c:[]; }
function saveCols(c){ S.set("collections",c); }
function addToCollection(c){
  c=c||current; if(!c) return;
  const body=sheet("as-addcol","➕ Add "+c.short+" to a collection","");
  const list=el("div",{class:"as-list"});
  cols().forEach((col,i)=>{ const has=col.ids.includes(c.id); const b=el("button",{type:"button",class:"as-item"},'<div class="grow"><b>'+esc(col.name)+'</b><small>'+col.ids.length+' characters</small></div><span>'+(has?"✓ added":"Add")+'</span>'); b.onclick=()=>{ const all2=cols(); const x=all2[i]; x.ids=has?x.ids.filter(y=>y!==c.id):x.ids.concat(c.id); saveCols(all2); addToCollection(c); }; list.appendChild(b); });
  body.appendChild(list);
  const row=el("div",{class:"as-row2",style:"margin-top:.5rem"}); const inp=el("input",{class:"as-input",placeholder:"New collection name",maxlength:"30"}); const mk=el("button",{type:"button",class:"cta"},"Create"); mk.onclick=()=>{ const n=cleanText(inp.value,30); if(!n) return; const all2=cols(); all2.push({name:n,ids:[c.id],at:Date.now()}); saveCols(all2); toast("Collection created"); addToCollection(c); }; row.appendChild(inp); row.appendChild(mk); body.appendChild(row);
  openSheet("as-addcol");
}
A.addToCollection=addToCollection;
function openCollections(shared){
  const body=sheet("as-cols","📚 Collections","Group characters into playlists and share them.");
  const all2=shared?[shared]:cols();
  if(!all2.length) body.appendChild(el("p",{class:"as-note"},"No collections yet. Open any character's profile and tap “Add to collection”."));
  all2.forEach((col,i)=>{ const items=col.ids.map(byId).filter(Boolean);
    const head=el("div",{class:"pack-head"},"<b>"+esc(col.name)+"</b><small>"+items.length+" characters</small>"); body.appendChild(head);
    const row=el("div",{class:"row"}); items.forEach(c=>row.appendChild(tile(c))); body.appendChild(row);
    const acts=el("div",{class:"as-row2",style:"margin-bottom:.6rem"});
    if(shared){ const sv=el("button",{type:"button",class:"as-pill-btn"},"Save to my collections"); sv.onclick=()=>{ const c2=cols(); c2.push({name:col.name,ids:col.ids,at:Date.now()}); saveCols(c2); toast("Saved"); }; acts.appendChild(sv); }
    else { const sh=el("button",{type:"button",class:"as-pill-btn"},"Share"); sh.onclick=()=>{ const link=location.origin+location.pathname+"#col="+encodeP({n:col.name,i:col.ids}); copyText(link).then(()=>toast("Collection link copied")); }; const del=el("button",{type:"button",class:"as-pill-btn"},"Delete"); del.onclick=()=>{ if(!confirm("Delete "+col.name+"?")) return; const c2=cols(); c2.splice(i,1); saveCols(c2); openCollections(); }; acts.appendChild(sh); acts.appendChild(del); }
    body.appendChild(acts); });
  openSheet("as-cols");
}
A.openCollections=openCollections;
setTimeout(()=>safe("viewcol",()=>{ const m=location.hash.match(/#col=([A-Za-z0-9+/]+)/); if(!m) return; const p=decodeP(m[1]); if(p&&p.i) openCollections({name:p.n||"Shared collection",ids:p.i}); }),2800);

/* 37 · top creators leaderboard */
function openCreatorBoard(){
  const body=sheet("as-crboard","🏆 Top creators this week","Ranked by likes on their characters this week. Other creators are samples.");
  const me=A.me(); const myLikes=(S.get("custom",[])||[]).reduce((a,c)=>a+((S.get("liked",[])||[]).includes(c.id)?1:0)+((S.get("pubStats_"+c.id,{}).likes)||0),0)*25+statW("msgs");
  const rows=A.CREATORS.map(cr=>({cr,v:Math.round(seeded(cr.id+wk)()*9000+1000)})).concat([{cr:me,v:myLikes,me:true}]).sort((a,b)=>b.v-a.v);
  rows.forEach((r,i)=>{ const d=el("div",{class:"lb-row"+(r.me?" me":"")},'<b class="n">'+(i+1)+'</b><span style="font-size:1.3rem">'+r.cr.av+'</span><div style="flex:1"><b>'+esc(r.cr.name)+'</b>'+(r.me?" (you)":"")+'</div><span>♥ '+fmtN(r.v)+'</span>'); d.style.cursor="pointer"; d.onclick=()=>A.openCreator(r.cr); body.appendChild(d); });
  openSheet("as-crboard");
}
A.openCreatorBoard=openCreatorBoard;

/* Community hub tiles */
A.communityExtras=A.communityExtras||[];
A.communityExtras.unshift(sc=>{
  const g=el("div",{class:"soc-grid"});
  [["🃏","Swipe",openSwipe],["👥","Friends",openFriends],["🎉","Events",openEvents],["🗳️","Polls",openPolls],["✨","Highlights",openHighlights],["🏆","Creators",openCreatorBoard],["📚","Collections",()=>openCollections()],["🎁","Invite",openInvite],["👤","My profile",openPublicProfile]].forEach(([i,t,f])=>{ const b=el("button",{type:"button"},"<i>"+i+"</i>"+t); b.onclick=f; g.appendChild(b); });
  sc.insertBefore(g,sc.firstChild);
  const fol=S.get("friendsFollow",[])||[];
  if(fol.length){ const favs=[]; A.FRIENDS.filter(f=>fol.includes(f[0])).forEach(f=>friendFavs(f).forEach(c=>{ if(!favs.includes(c)) favs.push(c); })); const t=el("div",{class:"row-title"},"Friends' favourites"); const row=el("div",{class:"row"}); favs.forEach(c=>row.appendChild(tile(c))); sc.insertBefore(row,g.nextSibling); sc.insertBefore(t,row); }
});

/* profile buttons: fan club + collection; comments note */
const _op3=openProfile;
openProfile=function(id){
  _op3.apply(this,arguments);
  safe("prof3",()=>{
    const acts=document.querySelector("#prof-meta .prof-acts"); const c=current; if(!acts||!c) return;
    [["⭐ Fan club",inClub(c.id)?"You're a member":"Join for bonus bond XP",()=>openClub(c)],["➕ Collection","Add to a playlist",()=>addToCollection(c)]].forEach(([t,s,f])=>{ const b=el("button",{type:"button"},esc(t)+"<small>"+esc(s)+"</small>"); b.onclick=f; acts.appendChild(b); });
    const cm=document.getElementById("prof-comments"); if(cm&&!cm.previousElementSibling.querySelector(".as-sample")) cm.previousElementSibling.insertAdjacentHTML("beforeend",' <span class="as-sample">includes sample comments</span>');
  });
};
A.more("⭐","Fan club","Join "+"their club",()=>openClub(current));
A.more("📸","Share moment","Last reply as an image",()=>{ const b=[...document.querySelectorAll("#msgs .bubble.them")].pop(); if(b) shareMoment(b); else toast("Nothing to share yet"); });

A.whatsNew([
  "🔥 Trending this week on For You",
  "💡 “Because you liked…” recommendations",
  "🔎 Search by personality trait",
  "🃏 Swipe mode: right to like, left to skip",
  "📸 Share any chat moment as an image",
  "👥 Follow friends and see their favourites",
  "🎉 Weekly community events with gem prizes",
  "🗳️ Polls: help pick what comes next",
  "⭐ Fan clubs with bonus bond XP and a club wall",
  "✨ Weekly highlights",
  "🎁 Invite friends: they get 50 gems",
  "👤 Shareable public profile",
  "📚 Collections you can share as a link",
  "🏆 Top creators leaderboard"
],"b3");
})();

/* =====================================================================
   BATCH 4 · Rewards (items 51–65)
   ===================================================================== */
(function(){
"use strict";
const A=window.AS100; if(!A) return;
const {el,safe,hash,seeded,fmtN,chars,originals,sheet,charItem}=A;
const S={get:(k,d)=>store.get(k,d),set:(k,v)=>store.set(k,v)};
A.css(`
.rw-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}
.rw-grid button{position:relative;border:1px solid var(--line);background:var(--card);color:#fff;border-radius:1rem;padding:.6rem .2rem;font:inherit;font-size:.68rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.15rem}
.rw-grid button i{font-style:normal;font-size:1.35rem}
.rw-grid button .dot{position:absolute;top:.3rem;right:.35rem;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 30%,transparent)}
.wheel-wrap{position:relative;width:min(290px,78vw);aspect-ratio:1;margin:.4rem auto}
.wheel{width:100%;height:100%;border-radius:50%;border:4px solid rgba(255,255,255,.2);transition:transform 4s cubic-bezier(.17,.67,.12,1);position:relative;overflow:hidden}
.wheel span{position:absolute;left:50%;top:50%;transform-origin:0 0;font-size:.8rem;font-weight:700;color:#fff;text-shadow:0 1px 4px #000}
.wheel-ptr{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:22px solid #fff;z-index:2;filter:drop-shadow(0 2px 4px #000)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:.3rem}
.cal div{border:1px solid var(--line);border-radius:.7rem;padding:.45rem .1rem;text-align:center;font-size:.66rem;background:var(--card)}
.cal div b{display:block;font-size:.95rem}.cal div.done{opacity:.55}.cal div.done::after{content:"✓";display:block;color:#4ade80}.cal div.today{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 35%,transparent)}.cal div.big{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 35%,var(--card)),var(--card))}
.bp-row{display:grid;grid-template-columns:2.2rem 1fr 1fr;gap:.35rem;align-items:center;margin:.25rem 0}
.bp-row .lv{font-weight:800;text-align:center;font-size:.8rem}
.bp-cell{border:1px solid var(--line);border-radius:.7rem;padding:.4rem;font-size:.7rem;background:var(--card);text-align:center;cursor:pointer;color:#fff;font:inherit;font-size:.7rem}
.bp-cell.lock{opacity:.45;cursor:default}.bp-cell.claimed{opacity:.55}.bp-cell.ready{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 30%,transparent)}
.bp-cell.prem{background:linear-gradient(135deg,rgba(255,211,106,.16),var(--card))}
.q-row{display:flex;align-items:center;gap:.5rem;padding:.5rem 0;border-bottom:1px solid var(--line);font-size:.84rem}.q-row .grow{flex:1}.q-row small{color:var(--muted)}
.card-album{display:grid;grid-template-columns:repeat(3,1fr);gap:.45rem}
.ccard{position:relative;border-radius:.9rem;overflow:hidden;aspect-ratio:3/4.2;border:2px solid #888;background:#111}
.ccard img{width:100%;height:100%;object-fit:cover;display:block}
.ccard .rar{position:absolute;left:.3rem;top:.3rem;font-size:.55rem;font-weight:800;padding:.08rem .35rem;border-radius:999px;background:rgba(0,0,0,.65);letter-spacing:.04em}
.ccard .nm{position:absolute;left:0;right:0;bottom:0;padding:.3rem;font-size:.66rem;background:linear-gradient(transparent,rgba(0,0,0,.9))}
.ccard.r1{border-color:#60a5fa}.ccard.r2{border-color:#c084fc}.ccard.r3{border-color:#fbbf24}
.ccard.r1::after,.ccard.r2::after,.ccard.r3::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.45) 50%,transparent 60%);animation:holo 3s linear infinite;pointer-events:none}
.ccard.r2::after{background:linear-gradient(115deg,transparent 35%,rgba(192,132,252,.5) 45%,rgba(94,234,212,.5) 55%,transparent 65%)}
.ccard.r3::after{background:linear-gradient(115deg,transparent 30%,rgba(251,191,36,.6) 42%,rgba(255,92,138,.55) 50%,rgba(124,92,255,.55) 58%,transparent 70%);animation-duration:2s}
.ccard.r3{box-shadow:0 0 18px rgba(251,191,36,.55)}
@keyframes holo{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
.ccard .dup{position:absolute;right:.3rem;top:.3rem;font-size:.6rem;background:rgba(0,0,0,.65);border-radius:999px;padding:.05rem .35rem}
.chest{font-size:4rem;text-align:center;margin:.4rem 0;cursor:pointer;user-select:none}.chest.shake{animation:shake .5s ease 3}
@keyframes shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
.shop-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.45rem}
.shop-item{border:1px solid var(--line);border-radius:1rem;overflow:hidden;background:var(--card);color:#fff;text-align:left;cursor:pointer;font:inherit;font-size:.78rem;padding:0}
.shop-item .sw{height:70px;display:grid;place-items:center;font-size:1.6rem}
.shop-item div.t{padding:.45rem .55rem}.shop-item small{display:block;color:var(--muted)}
.shop-item.own{border-color:#4ade8088}.shop-item.on{border-color:var(--accent)}
`);
const today=()=>dayStr(), wk=A.weekKey(), mk=(()=>{ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1); })();
const dget=k=>S.get("d_"+k+"_"+today(),0)||0, dinc=k=>S.set("d_"+k+"_"+today(),dget(k)+1);
const mget=k=>S.get("m_"+k+"_"+mk,0)||0, minc=(k,n)=>S.set("m_"+k+"_"+mk,mget(k)+(n||1));
A.dget=dget;
function give(g,why){ setGems(gems()+g); toast("💎 +"+g+(why?" · "+why:"")); }
A.give=give;

/* counters feeding quests, chest, battle pass */
document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer"&&current&&(document.getElementById("input").value||"").trim()){ dinc("msgs"); minc("msgs"); bpXp(2); const n=(S.get("chestCount",0)||0)+1; S.set("chestCount",n); if(n===CHEST_AT) setTimeout(()=>toast("🧰 A treasure chest is ready (Me ▸ Rewards)"),1500); } },true);
const _statInc=statInc;
statInc=function(k,n){ if(k==="reacts") dinc("reacts"); if(k==="shares") dinc("shares"); return _statInc.apply(this,arguments); };
const _spend=spendGems;
spendGems=function(cost,label){ const ok=_spend.apply(this,arguments); if(ok){ S.set("gemsSpent",(S.get("gemsSpent",0)||0)+cost); if(typeof GIFTS!=="undefined"&&GIFTS.some(g=>g.n===label)){ dinc("gifts"); S.set("w_gifts_"+wk,(S.get("w_gifts_"+wk,0)||0)+1); bpXp(10); } } return ok; };

/* 65 · VIP tiers */
const VIP=[{name:"Member",at:0,perk:"Daily rewards"},{name:"Bronze VIP",at:300,perk:"+5 gems on every daily check-in"},{name:"Silver VIP",at:1000,perk:"+1 free spin every day"},{name:"Gold VIP",at:3000,perk:"Double login-calendar gems and a crown on your profile"}];
function vipTier(){ const spent=S.get("gemsSpent",0)||0; let t=VIP[0]; VIP.forEach(v=>{ if(spent>=v.at) t=v; }); if(typeof isPremium==="function"&&isPremium()&&VIP.indexOf(t)<3) t=VIP[3]; return t; }
A.vipTier=vipTier; A.VIP=VIP;

/* 64 · combo rewards on daily check-in */
function comboMult(){ const d=(S.get("streak",{}).d)||0; return d>=14?3:d>=7?2:d>=3?1.5:1; }
A.comboMult=comboMult;
const _dc=dailyCheckin;
dailyCheckin=function(){
  const before=S.get("checkinDay","");
  _dc.apply(this,arguments);
  if(S.get("checkinDay","")!==before){
    const m=comboMult(); let extra=Math.round(20*(m-1)); const v=VIP.indexOf(vipTier()); if(v>=1) extra+=5;
    if(extra>0) setTimeout(()=>give(extra,(m>1?"x"+m+" streak combo":"VIP bonus")),900);
  }
};

/* 51 · daily spin wheel */
const WHEEL=[["10💎",10],["25💎",25],["5💎",5],["50💎",50],["15💎",15],["100💎",100],["20💎",20],["❤ Bond",0]];
const WCOL=["#ff5c8a","#7c5cff","#f59e0b","#10b981","#3b82f6","#ef4444","#8b5cf6","#ec4899"];
function freeSpins(){ return 1+(VIP.indexOf(vipTier())>=2?1:0)-(S.get("spins_"+today(),0)||0); }
function openSpin(){
  const body=sheet("as-spin","🎡 Daily spin",freeSpins()>0?freeSpins()+" free spin"+(freeSpins()>1?"s":"")+" left today":"Free spin used. Extra spins cost 20💎.");
  const seg=360/WHEEL.length;
  const grad=WHEEL.map((w,i)=>WCOL[i]+" "+(i*seg)+"deg "+((i+1)*seg)+"deg").join(",");
  const wrap=el("div",{class:"wheel-wrap"},'<div class="wheel-ptr"></div><div class="wheel" style="background:conic-gradient('+grad+')"></div>');
  const wh=wrap.querySelector(".wheel");
  WHEEL.forEach((w,i)=>{ const a=(i+.5)*seg-90; const s=el("span",{style:"transform:rotate("+a+"deg) translate(28%,-50%)"}); s.textContent=w[0]; wh.appendChild(s); });
  body.appendChild(wrap);
  const btn=el("button",{type:"button",class:"cta",style:"display:block;margin:0 auto"},freeSpins()>0?"Spin!":"Spin · 20💎"); body.appendChild(btn);
  let rot=S.get("wheelRot",0)||0; wh.style.transform="rotate("+rot+"deg)";
  btn.onclick=()=>{
    if(freeSpins()<=0 && !spendGems(20,"extra spin")) return;
    if(freeSpins()>0) S.set("spins_"+today(),(S.get("spins_"+today(),0)||0)+1);
    btn.disabled=true;
    const weights=[20,14,22,6,18,2,16,10]; let r=Math.random()*weights.reduce((a,b)=>a+b,0), idx=0; for(;idx<weights.length;idx++){ r-=weights[idx]; if(r<=0) break; }
    idx=Math.min(idx,WHEEL.length-1);
    const target=360-((idx+.5)*seg); rot=rot-(rot%360)+360*5+target; S.set("wheelRot",rot%360);
    wh.style.transform="rotate("+rot+"deg)";
    setTimeout(()=>{ const w=WHEEL[idx]; if(w[1]) give(w[1],"spin"); else { const c=(S.get("chats",[])||[]).map(x=>byId(x.id)).filter(Boolean)[0]||originals()[0]; if(c){ addAff(c.id,30); toast("❤ +30 bond with "+c.short); } } bpXp(5); try{ tone(880,1320,.2,.05); }catch(_){} btn.disabled=false; openSpin(); },4200);
  };
  openSheet("as-spin");
}
A.openSpin=openSpin;

/* 53 · login calendar (7-day cycle, day-7 bonus) */
const CAL=[15,20,25,30,40,50,120];
function openCalendar(){
  const st=S.get("cal",{i:0,last:""}); const yday=new Date(Date.now()-864e5).toDateString(), td=new Date().toDateString();
  if(st.last && st.last!==td && st.last!==yday) { st.i=0; }
  if(st.i>=7) st.i=0;
  const claimed=st.last===td; const gold=VIP.indexOf(vipTier())>=3?2:1;
  const body=sheet("as-cal","🗓️ Login calendar","Log in every day. Day 7 pays "+CAL[6]*gold+"💎 and a rare card. Missing a day restarts the week.");
  const g=el("div",{class:"cal"});
  CAL.forEach((v,i)=>{ const done=i<st.i, isToday=i===st.i&&!claimed; g.appendChild(el("div",{class:(done?"done ":"")+(isToday?"today ":"")+(i===6?"big":"")},"Day "+(i+1)+"<b>"+(i===6?"🎁":"💎")+"</b>"+v*gold)); });
  body.appendChild(g);
  const b=el("button",{type:"button",class:"cta",style:"margin-top:.7rem"},claimed?"Come back tomorrow":"Claim day "+(st.i+1)); b.disabled=claimed;
  b.onclick=()=>{ const s2=S.get("cal",{i:0,last:""}); if(s2.last&&s2.last!==td&&s2.last!==yday) s2.i=0; if(s2.i>=7) s2.i=0; const v=CAL[s2.i]*gold; give(v,"day "+(s2.i+1)); if(s2.i===6) setTimeout(()=>awardCard(2),800); s2.i++; s2.last=td; S.set("cal",s2); bpXp(10); openCalendar(); };
  body.appendChild(b); openSheet("as-cal");
}
A.openCalendar=openCalendar;

/* 54 · daily / weekly / monthly quests */
function quests(){
  const chattedW=S.get("w_chatted_"+wk,[])||[];
  return {
    Daily:[["dmsg","Send 10 messages",dget("msgs"),10,20],["dgift","Send a gift",dget("gifts"),1,15],["dreact","React to 3 messages",dget("reacts"),3,10]],
    Weekly:[["wmsg","Send 100 messages",A.statW?A.statW("msgs"):0,100,80],["wchat","Chat with 3 different characters",chattedW.length,3,50],["wgift","Send 5 gifts",S.get("w_gifts_"+wk,0)||0,5,60]],
    Monthly:[["mmsg","Send 400 messages",mget("msgs"),400,250],["mlvl","Reach Lv.5 with anyone",maxLvl(),5,200],["mstreak","Hit a 7-day streak",(S.get("streak",{}).best||0),7,150]]
  };
}
const qKey=(type,id)=>"q_"+id+"_"+(type==="Daily"?today():type==="Weekly"?wk:mk);
function questsReady(){ let n=0; const q=quests(); Object.keys(q).forEach(t=>q[t].forEach(x=>{ if(x[2]>=x[3]&&!S.get(qKey(t,x[0]),false)) n++; })); return n; }
A.questsReady=questsReady;
function openQuests(){
  const body=sheet("as-quests","📋 Quests","Daily quests reset at midnight, weekly on Monday, monthly on the 1st.");
  const q=quests();
  Object.keys(q).forEach(t=>{ body.appendChild(el("div",{class:"row-title",style:"margin-top:.5rem"},t));
    q[t].forEach(([id,label,cur,goal,prize])=>{ const k=qKey(t,id), got=S.get(k,false), done=cur>=goal;
      const r=el("div",{class:"q-row"},'<div class="grow">'+esc(label)+'<div class="prog"><i style="width:'+Math.min(100,cur/goal*100)+'%"></i></div><small>'+Math.min(cur,goal)+' / '+goal+'</small></div>');
      const b=el("button",{type:"button",class:done&&!got?"cta":"as-pill-btn",style:"padding:.3rem .7rem"},got?"✓":done?"Claim "+prize+"💎":prize+"💎"); b.disabled=got||!done;
      b.onclick=()=>{ S.set(k,true); give(prize,label); bpXp(15); openQuests(); }; r.appendChild(b); body.appendChild(r); }); });
  openSheet("as-quests");
}
A.openQuests=openQuests;
const _oc4=openChat;
openChat=function(id){ _oc4.apply(this,arguments); try{ const l=S.get("w_chatted_"+wk,[])||[]; if(!l.includes(id)){ l.push(id); S.set("w_chatted_"+wk,l); } }catch(_){} safe("bondcheck",()=>bondCheck(id)); };

/* 52 · battle pass (season = calendar month) */
const BP_TIERS=20, BP_XP=60;
function bpXp(n){ S.set("bp_"+mk,(S.get("bp_"+mk,0)||0)+n); }
A.bpXp=bpXp;
function bpLevel(){ return Math.min(BP_TIERS,Math.floor((S.get("bp_"+mk,0)||0)/BP_XP)); }
function bpReward(t,prem){ if(t%5===0) return prem?{k:"card",v:3,l:"Legendary card"}:{k:"card",v:1,l:"Rare card"}; if(t%4===0) return prem?{k:"item",v:"wp_aurora",l:"Aurora wallpaper"}:{k:"spin",v:1,l:"Free spin"}; return {k:"gems",v:prem?t*8+20:t*3+10,l:(prem?t*8+20:t*3+10)+"💎"}; }
function claimBp(r){ if(r.k==="gems") give(r.v,"battle pass"); else if(r.k==="card") awardCard(r.v); else if(r.k==="spin"){ S.set("spins_"+today(),(S.get("spins_"+today(),0)||0)-1); toast("🎡 +1 free spin today"); } else if(r.k==="item"){ own(r.v); toast("🎨 Unlocked: "+r.l); } }
function openPass(){
  const lv=bpLevel(), xp=S.get("bp_"+mk,0)||0, prem=typeof isPremium==="function"&&isPremium();
  const mon=new Date().toLocaleDateString([], {month:"long"});
  const body=sheet("as-pass","🎟️ "+mon+" battle pass","Tier "+lv+" / "+BP_TIERS+" · earn XP by chatting, gifting, spinning and finishing quests. The Premium track unlocks with AnimeSoul Premium.");
  body.appendChild(el("div",{class:"prog"},'<i style="width:'+(lv>=BP_TIERS?100:(xp%BP_XP)/BP_XP*100)+'%"></i>'));
  body.appendChild(el("div",{class:"bp-row"},'<span></span><b style="font-size:.75rem;text-align:center">Free</b><b style="font-size:.75rem;text-align:center;color:#ffd36a">Premium ✦</b>'));
  for(let t=1;t<=BP_TIERS;t++){
    const row=el("div",{class:"bp-row"},'<span class="lv">'+t+'</span>');
    [false,true].forEach(p=>{ const r=bpReward(t,p), k="bpc_"+mk+"_"+t+(p?"p":"f"), got=S.get(k,false), reach=lv>=t, can=reach&&!got&&(!p||prem);
      const c=el("button",{type:"button",class:"bp-cell"+(p?" prem":"")+(got?" claimed":can?" ready":(!reach||(p&&!prem))?" lock":"")},(got?"✓ ":(p&&!prem?"🔒 ":""))+esc(r.l));
      c.onclick=()=>{ if(p&&!prem){ closeSheet("as-pass"); try{ openPaySheet("premium"); }catch(_){ toast("Premium is coming soon"); } return; } if(!can) return; S.set(k,true); claimBp(r); openPass(); };
      row.appendChild(c); });
    body.appendChild(row);
  }
  openSheet("as-pass");
}
A.openPass=openPass;

/* 55 · gem shop items (wallpapers, bubble styles, chat effects) */
const ITEMS=[
  {id:"wp_sakura",k:"wallpaper",n:"Sakura dusk",p:60,css:"linear-gradient(160deg,#ffb7c5 0%,#c06c84 45%,#2a1638 100%)"},
  {id:"wp_aurora",k:"wallpaper",n:"Aurora",p:90,css:"linear-gradient(160deg,#0f2027,#1c6e5a 40%,#7c5cff 75%,#0b0b1a)"},
  {id:"wp_neon",k:"wallpaper",n:"Neon city",p:80,css:"linear-gradient(170deg,#0b0221 0%,#3a0ca3 40%,#f72585 80%,#0b0221)"},
  {id:"wp_ocean",k:"wallpaper",n:"Deep ocean",p:70,css:"radial-gradient(circle at 30% 20%,#2dd4bf55,transparent 40%),linear-gradient(180deg,#023e8a,#03045e 60%,#000814)"},
  {id:"wp_gold",k:"wallpaper",n:"Golden hour",p:100,css:"linear-gradient(165deg,#ffd166,#ef476f 55%,#3d0c3a)"},
  {id:"bs_glass",k:"bubble",n:"Frosted glass",p:40},
  {id:"bs_comic",k:"bubble",n:"Comic panel",p:50},
  {id:"bs_neon",k:"bubble",n:"Neon outline",p:60},
  {id:"bs_paper",k:"bubble",n:"Letter paper",p:45},
  {id:"fx_hearts",k:"effect",n:"Floating hearts",p:70},
  {id:"fx_sparkle",k:"effect",n:"Sparkles",p:60},
  {id:"fx_petals",k:"effect",n:"Sakura petals",p:80}
];
A.ITEMS=ITEMS;
function owned(){ return S.get("owned",[])||[]; }
function own(id){ const o=owned(); if(!o.includes(id)){ o.push(id); S.set("owned",o); } }
A.owned=owned; A.own=own;
function openGemShop(){
  const body=sheet("as-gemshop","🛍️ Gem shop","Spend gems on wallpapers, bubble styles and chat effects. You can switch them in Me ▸ Settings ▸ Chat look.");
  body.appendChild(el("div",{class:"gem-pill",style:"margin-bottom:.6rem"},"💎 "+gems()));
  [["wallpaper","Wallpapers"],["bubble","Bubble styles"],["effect","Chat effects"]].forEach(([k,t])=>{ body.appendChild(el("div",{class:"row-title",style:"margin-top:.4rem"},t)); const g=el("div",{class:"shop-grid"});
    ITEMS.filter(i=>i.k===k).forEach(it=>{ const has=owned().includes(it.id), on=S.get("use_"+k,"")===it.id;
      const sw=k==="wallpaper"?'<div class="sw" style="background:'+it.css+'"></div>':'<div class="sw">'+({bs_glass:"🫧",bs_comic:"💥",bs_neon:"🔆",bs_paper:"📜",fx_hearts:"💕",fx_sparkle:"✨",fx_petals:"🌸"}[it.id]||"🎁")+'</div>';
      const b=el("button",{type:"button",class:"shop-item"+(has?" own":"")+(on?" on":"")},sw+'<div class="t"><b>'+esc(it.n)+'</b><small>'+(on?"In use":has?"Owned · tap to use":it.p+"💎")+'</small></div>');
      b.onclick=()=>{ if(!has){ if(!spendGems(it.p,it.n)) return; own(it.id); toast("Bought "+it.n); bpXp(10); } S.set("use_"+k,on?"":it.id); A.applyLook&&A.applyLook(); openGemShop(); };
      g.appendChild(b); }); body.appendChild(g); });
  openSheet("as-gemshop");
}
A.openGemShop=openGemShop;

/* look application (wallpaper / bubble style / effect) — pickers come in batch 5 */
A.css(`
#chat.has-wp .chat-bg{background:var(--wp)!important}#chat.has-wp .chat-bg img{opacity:.28;mix-blend-mode:luminosity}
#msgs.bs-glass .bubble{background:rgba(255,255,255,.12)!important;backdrop-filter:blur(18px) saturate(1.6);border:1px solid rgba(255,255,255,.28)!important;color:#fff}
#msgs.bs-comic .bubble{background:#fff!important;color:#111!important;border:3px solid #111!important;border-radius:.4rem!important;box-shadow:4px 4px 0 #111!important;font-weight:600}
#msgs.bs-comic .bubble *{color:#111}
#msgs.bs-neon .bubble{background:rgba(0,0,0,.55)!important;border:1.5px solid var(--accent)!important;box-shadow:0 0 12px color-mix(in srgb,var(--accent) 60%,transparent),inset 0 0 8px color-mix(in srgb,var(--accent) 30%,transparent)!important}
#msgs.bs-paper .bubble{background:#fdf6e3!important;color:#3b2f1e!important;border:1px solid #e6d8b5!important;font-family:Georgia,serif}
#msgs.bs-paper .bubble *{color:#3b2f1e}
.fx-p{position:absolute;bottom:4.5rem;pointer-events:none;z-index:20;animation:fxup 2.4s ease-out forwards;font-size:1.2rem}
@keyframes fxup{to{transform:translate(var(--dx),-55vh) rotate(var(--r));opacity:0}}
`);
function applyLook(){
  const chat=document.getElementById("chat"), m=document.getElementById("msgs"); if(!chat||!m) return;
  const cid=current&&!groupMembers?current.id:"";
  const wp=(cid&&S.get("wpc_"+cid,""))||S.get("use_wallpaper","");
  const it=ITEMS.find(i=>i.id===wp)||(A.FREE_WP||[]).find(i=>i.id===wp);
  if(it&&it.css){ chat.classList.add("has-wp"); chat.style.setProperty("--wp",it.css); } else { chat.classList.remove("has-wp"); chat.style.removeProperty("--wp"); }
  ["bs-glass","bs-comic","bs-neon","bs-paper","bs-round","bs-square","bs-minimal"].forEach(c=>m.classList.remove(c));
  const bs=S.get("use_bubble",""); if(bs) m.classList.add(bs.replace("_","-"));
}
A.applyLook=applyLook;
function fxBurst(){
  const fx=S.get("use_effect",""); if(!fx) return; const chat=document.getElementById("chat"); if(!chat) return;
  const e={fx_hearts:["💕","💗","💖"],fx_sparkle:["✨","⭐","💫"],fx_petals:["🌸","🌸","💮"]}[fx]; if(!e) return;
  for(let i=0;i<7;i++){ const p=el("span",{class:"fx-p",style:"left:"+(55+Math.random()*35)+"%;--dx:"+Math.round(Math.random()*120-60)+"px;--r:"+Math.round(Math.random()*360)+"deg;animation-delay:"+(i*.08)+"s"}); p.textContent=e[i%3]; chat.appendChild(p); setTimeout(()=>p.remove(),2800); }
}
A.fxBurst=fxBurst;
document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer") setTimeout(fxBurst,30); },true);
const _oc4b=openChat;
openChat=function(){ _oc4b.apply(this,arguments); safe("look",applyLook); };

/* 56 · rare animated collectible cards (replaces the plain card draw) */
const RAR=[["Common",0,60],["Rare",1,28],["Epic",2,10],["Legendary",3,2]];
function rollRarity(min){ let r=Math.random()*100, x=0; for(const q of RAR){ x+=q[2]; if(r<=x) return Math.max(min||0,q[1]); } return Math.max(min||0,0); }
function cards(){ const c=S.get("cards2",[]); return Array.isArray(c)?c:[]; }
function awardCard(minR,cid){
  const pool=originals().length?originals():chars().slice(0,100);
  const c=cid?byId(cid):pool[Math.floor(Math.random()*pool.length)]; if(!c) return null;
  const r=rollRarity(minR||0); const list=cards(); list.push({id:c.id,r,at:Date.now()}); S.set("cards2",list.slice(-200));
  toast("🃏 "+RAR[r][0]+" card · "+c.short); bpXp(5); try{ checkAch(); }catch(_){}
  return {c,r};
}
A.awardCard=awardCard; A.cards=cards; A.RAR=RAR;
function cardHtml(c,r,dup){ return '<div class="ccard r'+r+'">'+pic(c)+'<span class="rar">'+RAR[r][0].toUpperCase()+'</span>'+(dup>1?'<span class="dup">x'+dup+'</span>':"")+'<div class="nm">'+esc(c.short)+'</div></div>'; }
A.cardHtml=cardHtml;
function openAlbum(){
  const list=cards(); const groups={}; list.forEach(x=>{ const k=x.id+"|"+x.r; groups[k]=(groups[k]||0)+1; });
  const body=sheet("as-album","🃏 Card album",list.length+" cards · Rare, Epic and Legendary cards shimmer.");
  const row=el("div",{class:"as-row2",style:"margin-bottom:.6rem"});
  const draw=el("button",{type:"button",class:"cta"},"Draw a card · 10💎"); draw.onclick=()=>{ if(!spendGems(10,"card draw")) return; awardCard(0); openAlbum(); };
  const trade=el("button",{type:"button",class:"as-pill-btn"},"🔁 Trade"); trade.onclick=()=>openTrade();
  row.appendChild(draw); row.appendChild(trade); body.appendChild(row);
  const g=el("div",{class:"card-album"});
  Object.keys(groups).sort((a,b)=>Number(b.split("|")[1])-Number(a.split("|")[1])).forEach(k=>{ const [id,r]=k.split("|"); const c=byId(id); if(c) g.insertAdjacentHTML("beforeend",cardHtml(c,Number(r),groups[k])); });
  if(!list.length) body.appendChild(el("p",{class:"as-note"},"No cards yet. Draw one, claim day 7 on the calendar, or level up the battle pass."));
  body.appendChild(g); openSheet("as-album");
}
A.openAlbum=openAlbum;
safe("drawcard",()=>{ const b=document.getElementById("draw-card"); if(!b) return; b.onclick=()=>{ if(!spendGems(10,"card draw")) return; const res=awardCard(0); if(res){ const out=document.getElementById("card-result"); if(out) out.innerHTML='<div style="width:120px;margin:.4rem auto">'+cardHtml(res.c,res.r,1)+'</div>'; const col=S.get("collection",[]); col.push({who:res.c.short,text:RAR[res.r][0]+" card",at:Date.now()}); S.set("collection",col.slice(-60)); addAff(res.c.id,3); } }; });

/* 57 · card trading (with sample friends) */
function openTrade(){
  const list=cards();
  const body=sheet("as-trade","🔁 Card trading","Offer one of your cards. A friend proposes a fair swap of the same rarity or better. Friends are samples until online accounts arrive.");
  if(!list.length){ body.appendChild(el("p",{class:"as-note"},"You need at least one card to trade.")); openSheet("as-trade"); return; }
  const g=el("div",{class:"card-album"});
  list.slice().reverse().slice(0,30).forEach((x,ri)=>{ const c=byId(x.id); if(!c) return; const w=el("div",{style:"cursor:pointer"}); w.innerHTML=cardHtml(c,x.r,1); w.onclick=()=>{
    const idx=list.length-1-ri; const fr=A.FRIENDS?A.FRIENDS[Math.floor(Math.random()*A.FRIENDS.length)]:["Kemi","🦋"];
    const pool=originals().filter(o=>o.id!==c.id); const offer=pool[Math.floor(Math.random()*pool.length)]; const r=Math.min(3,x.r+(Math.random()<.25?1:0));
    const b2=sheet("as-trade","🔁 Trade offer",fr[1]+" "+fr[0]+" wants your "+RAR[x.r][0]+" "+c.short+".");
    const pair=el("div",{class:"card-album"}); pair.innerHTML=cardHtml(c,x.r,1)+'<div style="display:grid;place-items:center;font-size:1.6rem">⇄</div>'+cardHtml(offer,r,1); b2.appendChild(pair);
    const acts=el("div",{class:"as-row2",style:"margin-top:.7rem"}); const ok=el("button",{type:"button",class:"cta"},"Accept trade"); const no=el("button",{type:"button",class:"as-pill-btn"},"Decline");
    ok.onclick=()=>{ const l=cards(); l.splice(idx,1); l.push({id:offer.id,r,at:Date.now(),from:fr[0]}); S.set("cards2",l); S.set("trades",(S.get("trades",0)||0)+1); toast("Traded! You got "+offer.short); openAlbum(); };
    no.onclick=()=>openTrade(); acts.appendChild(ok); acts.appendChild(no); b2.appendChild(acts);
  }; g.appendChild(w); });
  body.appendChild(g); openSheet("as-trade");
}
A.openTrade=openTrade;

/* 58 · profile badge showcase */
function openShowcase(){
  const got=S.get("ach",{})||{}; let sel=S.get("showcase",[])||[];
  const body=sheet("as-showcase","🏅 Badge showcase","Pick up to 3 badges to show on your public profile.");
  const g=el("div",{class:"as-chips"});
  (typeof BADGES!=="undefined"?BADGES:[]).forEach(([id,e,name])=>{ const has=!!got[id]; const b=el("button",{type:"button",class:"as-chip"+(sel.includes(id)?" on":""),style:has?"":"opacity:.4"},e+" "+esc(name)); b.onclick=()=>{ if(!has) return toast("Earn this badge first"); sel=sel.includes(id)?sel.filter(x=>x!==id):sel.concat(id).slice(-3); S.set("showcase",sel); openShowcase(); }; g.appendChild(b); });
  body.appendChild(g); openSheet("as-showcase");
}
A.openShowcase=openShowcase;

/* 59 · seasonal leaderboard */
function openSeasonBoard(){
  const mine=S.get("bp_"+mk,0)||0; const r=seeded("season"+mk);
  const names=["Kemi","Haru","Zara","Leo","Ines","Obi","Yuki","Dami","Sora","Nneka","Aiden","Mei","Tunde","Lia"];
  const day=new Date().getDate();
  const rows=names.map(n=>({n,v:Math.round((r()*90+20)*day)})).concat([{n:(S.get("privHideBoard",false)?"Anonymous":A.me().name)+" (you)",v:mine,me:true}]).sort((a,b)=>b.v-a.v);
  const body=sheet("as-season","🏆 Season leaderboard","Season points this month (battle-pass XP). Other players are samples.");
  rows.forEach((x,i)=>body.appendChild(el("div",{class:"lb-row"+(x.me?" me":"")},'<b class="n">'+(i<3?["🥇","🥈","🥉"][i]:i+1)+'</b><div style="flex:1">'+esc(x.n)+'</div><span>'+fmtN(x.v)+' pts</span>')));
  openSheet("as-season");
}
A.openSeasonBoard=openSeasonBoard;

/* 60 · bond-level milestones per character */
const MILESTONES=[[2,"gems",25,"25💎"],[3,"card",1,"Rare card"],[5,"gems",80,"80💎"],[8,"card",2,"Epic card"],[10,"card",3,"Legendary card + title"]];
function bondCheck(id){ const lv=aff(id).lvl; const ready=MILESTONES.filter(m=>lv>=m[0]&&!S.get("ms_"+id+"_"+m[0],false)); if(ready.length){ const c=byId(id); setTimeout(()=>toast("💞 Bond reward ready with "+(c?c.short:"them")+" (More ▸ Bond rewards)"),2500); } }
function openBond(c){
  c=c||current; if(!c) return; const lv=aff(c.id).lvl;
  const body=sheet("as-bond","💞 Bond rewards · "+c.short,"You're Lv."+lv+" "+lvlTitle(lv)+". Reach each level to claim its reward.");
  MILESTONES.forEach(([L,k,v,label])=>{ const got=S.get("ms_"+c.id+"_"+L,false), can=lv>=L&&!got;
    const r=el("div",{class:"q-row"},'<div class="grow"><b>Lv.'+L+' · '+esc(lvlTitle(L))+'</b><br><small>'+esc(label)+'</small></div>');
    const b=el("button",{type:"button",class:can?"cta":"as-pill-btn",style:"padding:.3rem .7rem"},got?"✓":can?"Claim":"🔒"); b.disabled=!can;
    b.onclick=()=>{ S.set("ms_"+c.id+"_"+L,true); if(k==="gems") give(v,"bond Lv."+L); else awardCard(v,c.id); openBond(c); };
    r.appendChild(b); body.appendChild(r); });
  openSheet("as-bond");
}
A.openBond=openBond;
A.more("💞","Bond rewards","Level milestones",()=>openBond(current));

/* 61 + 62 · more gifts, and characters react to each gift */
const NEWGIFTS=[{e:"🍰",n:"Cake",p:14},{e:"🎧",n:"Headphones",p:30},{e:"🌙",n:"Moon charm",p:22},{e:"🧸",n:"Plush",p:16},{e:"📚",n:"Book",p:13},{e:"🍵",n:"Matcha",p:9},{e:"💐",n:"Bouquet",p:20},{e:"💍",n:"Promise ring",p:60}];
safe("gifts",()=>{ NEWGIFTS.forEach(g=>{ if(!GIFTS.some(x=>x.n===g.n)) GIFTS.push(g); }); });
const LOVES={Book:/book|library|scholar|archiv|precise|nerd|professor|star/i,Headphones:/dj|music|idol|song|arcade|stage/i,Matcha:/tea|calm|gentle|herb/i,Blade:/duel|fight|blade|warrior|ranger|boxing|battle/i,Ramen:/hotblooded|cheerful|arcade|boxing/i,"Moon charm":/night|moon|mystery|star|smuggl/i,Plush:/gentle|shy|sunny|cat/i,Bouquet:/romantic|flirty|herb|garden|flower/i,Cake:/sunny|cheerful|idol|class clown/i,Star:/star|observ|sky|space|orbital/i};
const _gl=giftLine;
giftLine=function(c,g){
  const hay=((c.tags||[]).join(" ")+" "+(c.blurb||"")+" "+(c.archetype||"")+" "+(c.series||""));
  const rx=LOVES[g.n]; const loved=rx&&rx.test(hay);
  const big=g.p>=40;
  let line;
  if(loved){ line=pick(["[gasping] *holds the "+g.n.toLowerCase()+" close* How did you know? This is exactly my thing.","[soft, stunned] A "+g.n.toLowerCase()+"… for me? You've been paying attention.","[delighted] *eyes go wide* Okay, you win. Best gift. I'm keeping it forever."]); setTimeout(()=>{ if(current&&current.id===c.id){ addAff(c.id,10); toast("💖 "+c.short+" loved it! +10 bond"); } },600); }
  else if(big){ line=pick(["[flustered] *turns it over in their hands* This is too much… but I'm not giving it back.","[quietly] You didn't have to. I'm really glad you did."]); }
  else line=_gl.apply(this,arguments);
  S.set("giftlog_"+c.id,(S.get("giftlog_"+c.id,[])||[]).concat(g.n).slice(-20));
  return line;
};

/* 63 · treasure chest after every 25 messages */
const CHEST_AT=25;
function openChest(){
  const n=S.get("chestCount",0)||0, ready=n>=CHEST_AT;
  const body=sheet("as-chest","🧰 Treasure chest",ready?"Your chest is ready. Tap it to open!":"A chest unlocks every "+CHEST_AT+" messages. "+(CHEST_AT-n)+" to go.");
  body.appendChild(el("div",{class:"prog"},'<i style="width:'+Math.min(100,n/CHEST_AT*100)+'%"></i>'));
  const ch=el("div",{class:"chest",role:"button","aria-label":"Open chest"},ready?"🧰":"🔒"); body.appendChild(ch);
  ch.onclick=()=>{ if(!ready) return toast("Keep chatting to unlock it"); ch.classList.add("shake"); setTimeout(()=>{ S.set("chestCount",n-CHEST_AT); const roll=Math.random(); if(roll<.55) give(30+Math.floor(Math.random()*50),"chest"); else if(roll<.85) awardCard(1); else { const locked=ITEMS.filter(i=>!owned().includes(i.id)); if(locked.length){ const it=locked[Math.floor(Math.random()*locked.length)]; own(it.id); toast("🎨 Chest: "+it.n+" unlocked"); } else give(100,"chest"); } bpXp(10); openChest(); },1500); };
  openSheet("as-chest");
}
A.openChest=openChest;

/* Rewards hub (Me tab + top bar) */
function openRewards(){
  const body=sheet("as-rewards","🎁 Rewards",vipTier().name+" · streak combo x"+comboMult()+" · 💎 "+gems());
  const g=el("div",{class:"rw-grid"});
  const items=[["🎡","Spin",openSpin,freeSpins()>0],["🗓️","Calendar",openCalendar,S.get("cal",{}).last!==new Date().toDateString()],["📋","Quests",openQuests,questsReady()>0],["🎟️","Battle pass",openPass,false],["🛍️","Gem shop",openGemShop,false],["🃏","Cards",openAlbum,false],["🔁","Trade",openTrade,false],["🧰","Chest",openChest,(S.get("chestCount",0)||0)>=CHEST_AT],["🏅","Showcase",openShowcase,false],["🏆","Season",openSeasonBoard,false],["👑","VIP",openVip,false],["💞","Bonds",()=>{ const c=(S.get("chats",[])||[]).map(x=>byId(x.id)).filter(Boolean)[0]; if(c) openBond(c); else toast("Chat with someone first"); },false]];
  items.forEach(([i,t,f,dot])=>{ const b=el("button",{type:"button"},"<i>"+i+"</i>"+t+(dot?'<span class="dot"></span>':"")); b.onclick=f; g.appendChild(b); });
  body.appendChild(g); openSheet("as-rewards");
}
A.openRewards=openRewards;
function openVip(){
  const t=vipTier(), spent=S.get("gemsSpent",0)||0;
  const body=sheet("as-vip","👑 VIP tiers","You're "+t.name+". Tiers rise with gems spent ("+spent+" so far). Premium members are Gold automatically.");
  VIP.forEach(v=>body.appendChild(el("div",{class:"q-row"},'<div class="grow"><b>'+(v===t?"➤ ":"")+esc(v.name)+'</b><br><small>'+esc(v.perk)+'</small></div><small>'+(v.at?v.at+"💎 spent":"Everyone")+'</small>')));
  openSheet("as-vip");
}
A.openVip=openVip;
safe("rewardsEntry",()=>{
  const top=document.getElementById("gems-top");
  if(top){ const b=el("button",{type:"button",class:"icon-btn",id:"rewards-top","aria-label":"Rewards",title:"Rewards"},"🎁"); top.parentNode.insertBefore(b,top); b.onclick=openRewards; }
  const wallet=document.querySelector("#checkin-btn"); const card=wallet&&wallet.closest(".wallet");
  if(card){ const box=el("div",{class:"pay-actions",style:"margin-top:.5rem"}); const b=el("button",{type:"button",class:"cta"},"🎁 Rewards"); b.onclick=openRewards; const s2=el("button",{type:"button",class:"cta"},"🛍️ Gem shop"); s2.onclick=openGemShop; box.appendChild(b); box.appendChild(s2); card.appendChild(box); }
});

A.whatsNew([
  "🎡 Daily spin wheel",
  "🎟️ Monthly battle pass with free and Premium tracks",
  "🗓️ Login calendar with a big day-7 bonus",
  "📋 Daily, weekly and monthly quests",
  "🛍️ Gem shop: wallpapers, bubble styles and chat effects",
  "🃏 Rare, Epic and Legendary animated cards",
  "🔁 Card trading",
  "🏅 Badge showcase for your profile",
  "🏆 Monthly season leaderboard",
  "💞 Bond-level rewards with every character",
  "🎁 8 new gifts, and characters react to each one (some they love!)",
  "🧰 A treasure chest every 25 messages",
  "🔥 Streak combos multiply your daily check-in",
  "👑 VIP tiers with perks"
],"b4");
})();

/* =====================================================================
   BATCH 5 · UI (items 66–80)
   ===================================================================== */
(function(){
"use strict";
const A=window.AS100; if(!A) return;
const {el,safe,hash,seeded,fmtN,chars,originals,sheet}=A;
const S={get:(k,d)=>store.get(k,d),set:(k,v)=>store.set(k,v)};
const root=document.documentElement;
A.FREE_WP=[
  {id:"wpf_night",n:"Midnight",css:"linear-gradient(180deg,#0f0c29,#302b63 55%,#24243e)"},
  {id:"wpf_rose",n:"Rose milk",css:"linear-gradient(160deg,#ffafbd,#c9a7eb 60%,#3a2a5c)"},
  {id:"wpf_forest",n:"Forest",css:"linear-gradient(170deg,#134e5e,#71b280 70%,#0b2a24)"}
];
A.css(`
/* 67 living portraits */
html.as-live #chat-bg img,html.as-live .prof-hero img{animation:breathe 6s ease-in-out infinite;transform-origin:50% 35%;will-change:transform}
html.as-live #chat-bg{transform:translate(var(--px,0),var(--py,0));transition:transform .4s ease-out}
@keyframes breathe{0%,100%{transform:scale(1.04) translateY(0)}50%{transform:scale(1.065) translateY(-4px)}}
@media (prefers-reduced-motion:reduce){html.as-live #chat-bg img,html.as-live .prof-hero img{animation:none}}
html.as-reduce *{animation-duration:.001s!important;transition-duration:.001s!important}
/* 68 light mode */
html.as-light{--bg:#f6f4fb;--card:#ffffff;--text:#1d1b26;--muted:#6b6880;--line:rgba(20,10,40,.12);--glass:rgba(255,255,255,.8)}
html.as-light body{background:#ece9f5;color:var(--text)}
html.as-light .app,html.as-light .view,html.as-light #search,html.as-light #profile{background:var(--bg)!important;color:var(--text)}
html.as-light .top,html.as-light .tabs,html.as-light .vibes{background:transparent}
html.as-light .logo:not(.brand){color:var(--text)}
html.as-light .sheet .panel{background:linear-gradient(180deg,#fff,#f6f3fc)!important;color:var(--text)}
html.as-light .sheet .panel *:not(.cta):not(.primary):not(.rar):not(.as-sample){color:inherit}
html.as-light .as-item,html.as-light .more-grid button,html.as-light .sheet-action,html.as-light .theater-chips button,html.as-light .story-choices button,html.as-light .as-chip,html.as-light .as-pill-btn,html.as-light .rw-grid button,html.as-light .soc-grid button,html.as-light .bp-cell,html.as-light .prof-acts button,html.as-light .prof-stats span,html.as-light .prof-stats button,html.as-light .shop-item,html.as-light .cal div,html.as-light .hl-card,html.as-light .poll-opt{background:#fff!important;color:var(--text)!important;border-color:var(--line)!important}
html.as-light .icon-btn{background:rgba(20,10,40,.06);color:var(--text)}
html.as-light .tabs button{color:var(--muted);background:rgba(20,10,40,.05)}
html.as-light .chat-item,html.as-light .v2card,html.as-light .wallet,html.as-light .story{background:#fff!important;color:var(--text)}
html.as-light .chat-item p,html.as-light .story p{color:var(--muted)}
html.as-light .nav{background:rgba(255,255,255,.85)!important;border-color:var(--line)!important}
html.as-light .nav button{color:var(--muted)}html.as-light .nav button.on{color:var(--accent)}
html.as-light input,html.as-light textarea,html.as-light select{color:var(--text)!important;background:#fff!important;border-color:var(--line)!important}
html.as-light .bubble.them{background:rgba(255,255,255,.88)!important;color:#1d1b26!important;border-color:rgba(20,10,40,.1)!important}
html.as-light .bubble.them *{color:inherit}
html.as-light .toast{background:#fff;color:var(--text)}
html.as-light .chat-ui .chat-bar .name,html.as-light #chat .intimacy{color:#fff;text-shadow:0 1px 6px #000}
/* 77 high contrast + focus */
html.as-hc{--muted:#d6d6e6;--line:rgba(255,255,255,.55)}
html.as-hc *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important}
html.as-hc .bubble.them{background:#000!important;border:2px solid #fff!important;color:#fff!important}
html.as-hc .bubble.me{background:#000!important;border:2px solid var(--accent)!important;color:#fff!important}
html.as-hc .sheet .panel{background:#000!important;border:2px solid #fff!important}
html.as-hc .as-note,html.as-hc small{color:#e6e6f0!important}
:focus-visible{outline:3px solid var(--accent)!important;outline-offset:2px}
/* 69 fonts */
#msgs.ft-serif .bubble{font-family:Georgia,"Times New Roman",serif}
#msgs.ft-hand .bubble{font-family:"Segoe Print","Bradley Hand","Comic Sans MS","Chalkboard SE",cursive}
#msgs.ft-mono .bubble{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:calc(.84rem*var(--fs,1))}
#msgs.ft-round .bubble{font-family:"SF Pro Rounded",ui-rounded,"Nunito","Varela Round",system-ui,sans-serif}
/* 70 free bubble shapes */
#msgs.bs-round .bubble{border-radius:1.6rem!important}
#msgs.bs-square .bubble{border-radius:.35rem!important}
#msgs.bs-minimal .bubble{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding:.25rem .3rem!important}
#msgs.bs-minimal .bubble.me{color:var(--accent)!important;text-align:right}
/* 74 swipe to reply */
.reply-bar{display:none;align-items:center;gap:.5rem;margin:0 .8rem .3rem;padding:.4rem .6rem;border-left:3px solid var(--accent);background:rgba(0,0,0,.45);border-radius:.5rem;font-size:.76rem;backdrop-filter:blur(10px)}
.reply-bar.on{display:flex}.reply-bar span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#ddd}.reply-bar button{border:0;background:none;color:#fff;cursor:pointer}
.bubble.swiping{transition:none}.bubble.swipe-back{transition:transform .25s ease}
/* 75 PiP call */
#call .pip-btn{position:absolute!important;top:calc(.8rem + env(safe-area-inset-top));right:1rem;z-index:3!important;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;border-radius:999px;padding:.4rem .8rem;cursor:pointer;font:inherit;font-size:.78rem}
#call.on.pip{inset:auto!important;left:var(--pip-x,auto)!important;right:var(--pip-r,12px)!important;top:var(--pip-y,84px)!important;width:122px!important;height:184px!important;padding:.45rem .35rem!important;border-radius:1.1rem;justify-content:flex-start!important;gap:.3rem;box-shadow:0 14px 44px rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.18);overflow:hidden;touch-action:none;cursor:grab}
#call.pip .call-top,#call.pip .call-name,#call.pip .call-meter,#call.pip .call-caption,#call.pip #call-mute,#call.pip #call-talk,#call.pip .call-btn span,#call.pip .pip-btn{display:none!important}
#call.pip .call-center{gap:.3rem;width:100%}#call.pip .call-ring{width:92px}
#call.pip #call-status{font-size:.58rem;min-height:0;line-height:1.2}
#call.pip .call-ctrls{gap:0;margin-top:.1rem}#call.pip .call-btn.hang svg{width:30px;height:30px}
/* 80 tablet */
@media (min-width:600px) and (max-width:1023px){
  .tile{flex-basis:150px}.tile .pic{width:150px}
  .sheet{align-items:center;justify-content:center}
  .sheet .panel{width:min(600px,90%);border-radius:1.4rem!important;max-height:84vh}
  .bubble{max-width:72%}
  .soc-grid{grid-template-columns:repeat(5,1fr)}.rw-grid{grid-template-columns:repeat(6,1fr)}.card-album,.art-grid{grid-template-columns:repeat(4,1fr)}
}
@media (orientation:landscape) and (max-height:520px){
  .sheet .panel{max-height:92vh}.chat-ui .intimacy{display:none}
}
.look-row{display:flex;gap:.4rem;overflow-x:auto;padding:.2rem 0 .5rem}
.look-sw{flex:0 0 58px;height:76px;border-radius:.7rem;border:2px solid var(--line);cursor:pointer;position:relative;font-size:.55rem;color:#fff;display:flex;align-items:flex-end;justify-content:center;padding-bottom:.2rem;text-shadow:0 1px 3px #000;background-size:cover;background-position:center}
.look-sw.on{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 40%,transparent)}
.look-sw.lock{opacity:.45}
`);

/* settings state → classes */
function applyUi(){
  const th=S.get("uiMode","dark"); const light=th==="light"||(th==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches);
  root.classList.toggle("as-light",light);
  root.classList.toggle("as-live",S.get("live",true)!==false);
  root.classList.toggle("as-hc",!!S.get("hc",false));
  root.classList.toggle("as-reduce",!!S.get("reduce",false));
  const m=document.getElementById("msgs"); if(m){ ["ft-serif","ft-hand","ft-mono","ft-round"].forEach(c=>m.classList.remove(c)); const f=S.get("chatFont",""); if(f) m.classList.add(f); }
  try{ const meta=document.querySelector('meta[name=theme-color]'); if(meta) meta.content=light?"#f6f4fb":"#0a0a0f"; }catch(_){}
  A.applyLook&&A.applyLook();
}
A.applyUi=applyUi;
applyUi();
try{ matchMedia("(prefers-color-scheme: light)").addEventListener("change",applyUi); }catch(_){}

/* Settings card: Chat look + Display + Accessibility + Offline + Notifications */
function seg(label,key,opts,def,after){
  const w=el("div",null,'<div class="v2lab">'+esc(label)+'</div>'); const s=el("div",{class:"seg"});
  opts.forEach(([v,t])=>{ const b=el("button",{type:"button",class:(S.get(key,def)===v?"on":"")},esc(t)); b.onclick=()=>{ S.set(key,v); [...s.children].forEach(x=>x.classList.toggle("on",x===b)); applyUi(); after&&after(v); }; s.appendChild(b); });
  w.appendChild(s); return w;
}
function toggle(label,key,def,after){ const r=el("div",{class:"me-row"},"<span>"+esc(label)+"</span>"); const i=el("input",{type:"checkbox","aria-label":label}); i.checked=S.get(key,def)!==false&&!!S.get(key,def); i.onchange=()=>{ S.set(key,i.checked); applyUi(); after&&after(i.checked); }; r.appendChild(i); return r; }
function wpRow(){
  const row=el("div",{class:"look-row",role:"group","aria-label":"Chat wallpaper"});
  const cur=S.get("use_wallpaper","");
  const opts=[{id:"",n:"Portrait",css:"linear-gradient(135deg,#333,#111)"}].concat(A.FREE_WP).concat((A.ITEMS||[]).filter(i=>i.k==="wallpaper"));
  const custom=S.get("wpCustom","");
  if(custom) opts.push({id:"wp_custom",n:"Your photo",css:"url("+custom+") center/cover"});
  opts.forEach(o=>{ const shop=String(o.id).startsWith("wp_")&&o.id!=="wp_custom"; const locked=shop&&!(A.owned?A.owned():[]).includes(o.id);
    const b=el("button",{type:"button",class:"look-sw"+(cur===o.id?" on":"")+(locked?" lock":""),style:"background:"+o.css,"aria-label":"Wallpaper "+o.n},esc(o.n)+(locked?" 🔒":""));
    b.onclick=()=>{ if(locked){ A.openGemShop&&A.openGemShop(); return; } S.set("use_wallpaper",o.id); paintSettings2(); applyUi(); toast("Wallpaper: "+o.n); }; row.appendChild(b); });
  const up=el("button",{type:"button",class:"look-sw",style:"background:rgba(255,255,255,.06)","aria-label":"Upload wallpaper"},"＋ Photo"); const fi=el("input",{type:"file",accept:"image/*",style:"display:none"});
  up.onclick=()=>fi.click(); fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(!f) return; const im=new Image(), u=URL.createObjectURL(f); im.onload=()=>{ const s=Math.min(1,720/Math.max(im.width,im.height)); const cv=document.createElement("canvas"); cv.width=im.width*s|0; cv.height=im.height*s|0; cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); URL.revokeObjectURL(u); try{ S.set("wpCustom",cv.toDataURL("image/jpeg",.7)); S.set("use_wallpaper","wp_custom"); }catch(e){ toast("That photo is too big"); } paintSettings2(); applyUi(); }; im.src=u; };
  row.appendChild(up); row.appendChild(fi);
  return row;
}
function bubbleRow(){
  const opts=[["","Classic"],["bs_round","Round"],["bs_square","Square"],["bs_minimal","Minimal"]].concat((A.ITEMS||[]).filter(i=>i.k==="bubble").map(i=>[i.id,i.n,true]));
  const w=el("div",{class:"as-chips"}); const cur=S.get("use_bubble","");
  opts.forEach(([id,n,shop])=>{ const locked=shop&&!(A.owned?A.owned():[]).includes(id); const b=el("button",{type:"button",class:"as-chip"+(cur===id?" on":"")},esc(n)+(locked?" 🔒":"")); b.onclick=()=>{ if(locked){ A.openGemShop&&A.openGemShop(); return; } S.set("use_bubble",id); paintSettings2(); applyUi(); }; w.appendChild(b); });
  return w;
}
function paintSettings2(){
  let card=document.getElementById("as-ui-card");
  const anchor=document.querySelector("#whats-new"); const host=anchor&&anchor.closest(".v2card"); if(!host) return;
  if(!card){ card=el("div",{class:"v2card",id:"as-ui-card"}); host.parentNode.insertBefore(card,host.nextSibling); }
  card.innerHTML='<div class="v2h">Look & accessibility <small>new</small></div>';
  card.appendChild(seg("Appearance","uiMode",[["dark","Dark"],["light","Light"],["system","System"]],"dark"));
  card.appendChild(el("div",{class:"v2lab"},"Chat wallpaper")); card.appendChild(wpRow());
  card.appendChild(el("div",{class:"v2lab"},"Bubble style")); card.appendChild(bubbleRow());
  card.appendChild(seg("Chat font","chatFont",[["","Default"],["ft-round","Rounded"],["ft-serif","Serif"],["ft-hand","Hand"],["ft-mono","Mono"]],""));
  card.appendChild(toggle("Living portraits (breathing + parallax)","live",true));
  card.appendChild(toggle("High contrast","hc",false));
  card.appendChild(toggle("Reduce motion","reduce",false));
  card.appendChild(toggle("Notifications when a character texts","notif",false,on=>{ if(on) askNotif(); }));
  const off=el("button",{type:"button",class:"icon-btn pill",style:"margin-top:.5rem;width:auto;padding:.45rem .8rem;border-radius:999px"},"⬇️ Save chats & portraits for offline"); off.onclick=saveOffline; card.appendChild(off);
  const offNote=el("p",{class:"lang-hint",id:"off-note"},S.get("offlineAt","")?"Saved for offline on "+S.get("offlineAt",""):"Your chats are always saved on this device."); card.appendChild(offNote);
}
A.paintSettings2=paintSettings2;
const _rm5=renderMe;
renderMe=function(){ _rm5.apply(this,arguments); safe("settings2",paintSettings2); };

/* 66 · per-chat wallpaper from More */
function openChatWp(){
  if(!current) return; const id=current.id, cur=S.get("wpc_"+id,"");
  const body=sheet("as-chatwp","🖼️ Wallpaper for "+current.short,"Overrides your default wallpaper in this chat only.");
  const row=el("div",{class:"look-row"});
  [{id:"",n:"Default"}].concat(A.FREE_WP).concat((A.ITEMS||[]).filter(i=>i.k==="wallpaper"&&(A.owned?A.owned():[]).includes(i.id))).forEach(o=>{ const b=el("button",{type:"button",class:"look-sw"+(cur===o.id?" on":""),style:"background:"+(o.css||"linear-gradient(135deg,#333,#111)")},esc(o.n)); b.onclick=()=>{ S.set("wpc_"+id,o.id); applyUi(); openChatWp(); }; row.appendChild(b); });
  body.appendChild(row); openSheet("as-chatwp");
}
A.more("🖼️","Wallpaper","For this chat",openChatWp);

/* 67 · parallax */
safe("parallax",()=>{
  let raf=0;
  const set=(x,y)=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; const bg=document.getElementById("chat-bg"); if(bg&&root.classList.contains("as-live")){ bg.style.setProperty("--px",(x*10).toFixed(1)+"px"); bg.style.setProperty("--py",(y*8).toFixed(1)+"px"); } }); };
  document.addEventListener("pointermove",e=>{ if(!document.getElementById("chat").classList.contains("on")) return; set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5); },{passive:true});
  window.addEventListener("deviceorientation",e=>{ if(e.gamma==null) return; set(Math.max(-1,Math.min(1,e.gamma/30))/2,Math.max(-1,Math.min(1,(e.beta-45)/30))/2); },{passive:true});
});

/* 71 · home-screen shortcuts + widget data (APK widget prep) */
function widgetData(){ const last=(S.get("chats",[])||[])[0]; const c=last&&byId(last.id); return {updated:Date.now(),gems:gems(),streak:(S.get("streak",{}).d)||0,lastChat:c?{id:c.id,name:c.short,preview:String(last.last||"").slice(0,60),img:location.origin+"/"+portraitFor(c)}:null,unread:Object.values(S.get("pings",{})||{}).filter(p=>p&&p.unread).length,questsReady:A.questsReady?A.questsReady():0}; }
A.widgetData=widgetData;
window.AnimeSoulWidget={get:()=>JSON.stringify(widgetData())};
setInterval(()=>safe("widget",()=>S.set("widgetData",widgetData())),30000);
safe("goParam",()=>{ const m=location.search.match(/[?&]go=([a-z]+)/); if(!m) return; const t=m[1]; setTimeout(()=>{ if(t==="rewards"&&A.openRewards) A.openRewards(); else if(["chats","me","discover","create"].includes(t)) go(t); else if(t==="swipe"&&A.openSwipe) A.openSwipe(); },1800); });

/* 72 · notifications (local now; server push needs a backend) */
function askNotif(){ if(!("Notification" in window)) return toast("Notifications aren't supported here"); Notification.requestPermission().then(p=>{ if(p!=="granted"){ S.set("notif",false); toast("Notifications blocked in browser settings"); paintSettings2(); } else toast("Notifications on"); }); }
function notify(title,body,tag){
  if(!S.get("notif",false)||!("Notification" in window)||Notification.permission!=="granted"||!document.hidden) return;
  const opts={body,icon:"icon-192.png",badge:"favicon-32.png",tag:tag||"as"};
  if(navigator.serviceWorker&&navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r=>r.showNotification(title,opts)).catch(()=>{ try{ new Notification(title,opts); }catch(_){} });
  else try{ new Notification(title,opts); }catch(_){}
}
A.notify=notify;
const _mp=markPing;
markPing=function(id,last,unread){ _mp.apply(this,arguments); if(unread){ const c=byId(id); notify(c?c.short:"AnimeSoul",String(last||"").replace(/\[[^\]]+\]\s*|\*[^*]+\*\s*/g,"").slice(0,100),"ping-"+id); } };

/* 79 · offline: register the service worker and pre-save chats & portraits */
safe("sw",()=>{ if(!("serviceWorker" in navigator)||location.protocol==="file:") return; window.addEventListener("load",()=>{ navigator.serviceWorker.register("sw.js").catch(()=>{}); }); if(document.readyState==="complete") navigator.serviceWorker.register("sw.js").catch(()=>{}); });
async function saveOffline(){
  if(!("caches" in window)) return toast("Offline saving isn't supported here");
  const ids=[...new Set([].concat((S.get("chats",[])||[]).map(x=>x.id),S.get("favorites",[])||[]))].map(byId).filter(Boolean);
  const urls=["./","index.html"].concat(typeof AS_CATALOG!=="undefined"?["catalog/core.json?v="+AS_CATALOG_V].concat(Array.from({length:AS_CATALOG.parts||0},(_,i)=>"catalog/rest-"+(i+1)+".json?v="+AS_CATALOG_V)):["characters.json"]).concat(["stories.json","places.json","manifest.json","icon-192.png"]).concat(Array.from(document.scripts).map(s=>s.src).filter(s=>s&&s.startsWith(location.origin))).concat(ids.map(c=>portraitFor(c)).filter(u=>u&&!u.startsWith("data:")));
  toast("Saving "+urls.length+" files for offline…");
  try{ const keys=await caches.keys(); const c=await caches.open(keys.find(k=>k.startsWith("animesoul-"))||"animesoul-offline"); let ok=0; for(const u of urls){ try{ await c.add(new Request(u,{cache:"reload"})); ok++; }catch(_){} } S.set("offlineAt",new Date().toLocaleString()); toast("Saved "+ok+" files · chats work offline"); paintSettings2(); }catch(e){ toast("Couldn't save for offline"); }
}
A.saveOffline=saveOffline;

/* 74 · swipe to reply */
let replyTo=null;
safe("replybar",()=>{
  const comp=document.getElementById("composer"); if(!comp) return;
  const bar=el("div",{class:"reply-bar",id:"reply-bar"},'<b>↩</b><span></span><button type="button" aria-label="Cancel reply">✕</button>'); comp.parentNode.insertBefore(bar,comp);
  bar.querySelector("button").onclick=()=>setReply(null);
  const box=document.getElementById("msgs");
  let x0=null,y0=0,b=null;
  box.addEventListener("touchstart",e=>{ b=e.target.closest&&e.target.closest(".bubble"); if(!b||!b.dataset.mid) { b=null; return; } x0=e.touches[0].clientX; y0=e.touches[0].clientY; b.classList.add("swiping"); b.classList.remove("swipe-back"); },{passive:true});
  box.addEventListener("touchmove",e=>{ if(!b||x0==null) return; const dx=e.touches[0].clientX-x0, dy=Math.abs(e.touches[0].clientY-y0); if(dy>30){ reset(); return; } if(dx>0&&!b.querySelector(".alt-nav")||dx>0&&b!==[...box.querySelectorAll(".bubble.them")].pop()) b.style.transform="translateX("+Math.min(70,dx)+"px)"; },{passive:true});
  const reset=()=>{ if(!b) return; b.classList.remove("swiping"); b.classList.add("swipe-back"); b.style.transform=""; b=null; x0=null; };
  box.addEventListener("touchend",e=>{ if(!b||x0==null) return; const dx=e.changedTouches[0].clientX-x0; const t=b; reset(); if(dx>60&&!t.querySelector(".alt-nav")) setReply(t); },{passive:true});
});
function setReply(b){ replyTo=b; const bar=document.getElementById("reply-bar"); if(!bar) return; if(!b){ bar.classList.remove("on"); return; } bar.querySelector("span").textContent=(b.dataset.w==="me"?"You: ":(current?current.short+": ":""))+String(b.dataset.raw||b.textContent).replace(/\[[^\]]+\]\s*|\*[^*]+\*\s*/g,"").replace(/^↪ “[^”]*”\n/,"").slice(0,80); bar.classList.add("on"); const i=document.getElementById("input"); if(i) i.focus(); try{ buzz(10); }catch(_){} }
A.setReply=setReply;
A.msgAction("↩ Reply",b=>!!b.dataset.mid,setReply);
document.addEventListener("submit",e=>{ if(!e.target||e.target.id!=="composer"||!replyTo) return; const i=document.getElementById("input"); const v=(i.value||"").trim(); if(!v) return; const q=String(replyTo.dataset.raw||replyTo.textContent).replace(/\[[^\]]+\]\s*|\*[^*]+\*\s*/g,"").replace(/^↪ “[^”]*”\n/,"").slice(0,50); i.value="↪ “"+q+(q.length>=50?"…":"")+"”\n"+v; setReply(null); },true);
const _oc5=openChat; openChat=function(){ setReply(null); _oc5.apply(this,arguments); safe("ui",applyUi); };

/* 75 · picture-in-picture call */
safe("pip",()=>{
  const call=document.getElementById("call"); if(!call) return;
  const b=el("button",{type:"button",class:"pip-btn","aria-label":"Minimize call"},"⤡ Minimize"); call.appendChild(b);
  const clear=()=>{ call.classList.remove("pip"); ["--pip-x","--pip-y","--pip-r"].forEach(v=>call.style.removeProperty(v)); };
  b.onclick=e=>{ e.stopPropagation(); call.classList.add("pip"); call.setAttribute("aria-modal","false"); toast("Call minimized · tap to expand, drag to move"); };
  let sx=0,sy=0,ox=0,oy=0,moved=false,down=false;
  call.addEventListener("pointerdown",e=>{ if(!call.classList.contains("pip")||e.target.closest(".hang")) return; down=true; moved=false; sx=e.clientX; sy=e.clientY; const r=call.getBoundingClientRect(); ox=r.left; oy=r.top; try{ call.setPointerCapture(e.pointerId); }catch(_){} });
  call.addEventListener("pointermove",e=>{ if(!down) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dx)+Math.abs(dy)>6) moved=true; if(moved){ call.style.setProperty("--pip-x",Math.max(0,Math.min(innerWidth-122,ox+dx))+"px"); call.style.setProperty("--pip-r","auto"); call.style.setProperty("--pip-y",Math.max(0,Math.min(innerHeight-184,oy+dy))+"px"); } });
  call.addEventListener("pointerup",e=>{ if(!down) return; down=false; if(!moved&&!e.target.closest(".hang")){ clear(); call.setAttribute("aria-modal","true"); } });
  new MutationObserver(()=>{ if(!call.classList.contains("on")&&call.classList.contains("pip")) clear(); }).observe(call,{attributes:true,attributeFilter:["class"]});
});

/* 77 · accessibility: label icon-only buttons, dialogs, live regions */
function a11y(scope){
  (scope||document).querySelectorAll("button:not([aria-label])").forEach(b=>{ const t=(b.textContent||"").trim(); if(t.length>2&&/[a-z]{3}/i.test(t)) return; const lab=b.title||{"＋":"Follow","♥":"Following","‹":"Previous","›":"Next","♡":"Like","▶":"Play voice","✕":"Close","🎁":"Rewards"}[t]||(b.id?b.id.replace(/[-_]/g," "):""); if(lab) b.setAttribute("aria-label",lab); });
  document.querySelectorAll(".sheet:not([role])").forEach(s=>{ s.setAttribute("role","dialog"); const h=s.querySelector("h3"); if(h) s.setAttribute("aria-label",h.textContent); });
  const t=document.getElementById("toast"); if(t&&!t.getAttribute("role")){ t.setAttribute("role","status"); t.setAttribute("aria-live","polite"); }
  const m=document.getElementById("msgs"); if(m&&!m.getAttribute("role")){ m.setAttribute("role","log"); m.setAttribute("aria-live","polite"); m.setAttribute("aria-label","Messages"); }
  (scope||document).querySelectorAll("img:not([alt])").forEach(i=>i.setAttribute("alt",""));
}
A.a11y=a11y;
setTimeout(()=>safe("a11y",()=>a11y()),2500);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ const ov=document.getElementById("swipe-ov"); if(ov&&ov.classList.contains("on")) ov.classList.remove("on"); } });

/* 73 / 76 already exist (pull to refresh on For You; immersive chat button). 78: data preloaded, this module deferred, images lazy. */

A.whatsNew([
  "🖼️ Chat wallpapers, including your own photo and per-chat wallpapers",
  "🌬️ Living portraits that breathe and move with your phone",
  "🌗 Light, dark and system appearance",
  "🔤 Chat fonts: rounded, serif, handwritten, mono",
  "💬 Bubble styles: round, square, minimal, plus shop styles",
  "📲 Home-screen shortcuts (Chats, Rewards, Swipe)",
  "🔔 Notifications when a character texts you",
  "↩ Swipe a message right to reply to it",
  "⤡ Minimize a call into a floating window and keep chatting",
  "♿ Screen-reader labels, high contrast and reduce motion",
  "⚡ Faster start and offline saving for chats and portraits",
  "📐 Better tablet and landscape layouts"
],"b5");
})();

/* =====================================================================
   BATCH 6 · Voice & media (81–90) and Account & business (91–100)
   ===================================================================== */
(function(){
"use strict";
const A=window.AS100; if(!A) return;
const {el,safe,hash,seeded,fmtN,chars,originals,sheet}=A;
const S={get:(k,d)=>store.get(k,d),set:(k,v)=>store.set(k,v)};
A.css(`
.gif-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:.45rem}
.gif-grid button{aspect-ratio:1;border:1px solid var(--line);background:var(--card);border-radius:1rem;font-size:2rem;cursor:pointer;overflow:hidden}
.agif{display:inline-block;font-size:3.2rem;line-height:1}
.agif.bounce{animation:gb .6s ease-in-out infinite alternate}.agif.shake{animation:gs .35s ease-in-out infinite}.agif.spin{animation:gr 1.2s linear infinite}.agif.beat{animation:gh .8s ease-in-out infinite}.agif.float{animation:gf 2s ease-in-out infinite}.agif.wiggle{animation:gw .5s ease-in-out infinite alternate}
@keyframes gb{to{transform:translateY(-12px) scale(1.06)}}@keyframes gs{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px) rotate(-6deg)}75%{transform:translateX(5px) rotate(6deg)}}@keyframes gr{to{transform:rotate(360deg)}}@keyframes gh{0%,100%{transform:scale(1)}30%{transform:scale(1.25)}60%{transform:scale(.95)}}@keyframes gf{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes gw{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
.gif-bubble{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.3rem .6rem}.gif-bubble small{font-size:.62rem;opacity:.75;letter-spacing:.06em}
.kara-line{padding:.35rem .5rem;border-radius:.6rem;font-size:.95rem;color:var(--muted);transition:all .3s}
.kara-line.now{color:#fff;background:color-mix(in srgb,var(--accent) 28%,transparent);transform:scale(1.03);font-weight:700}
.kara-line.you{font-style:italic}.kara-line.you::before{content:"🎤 You: ";font-style:normal;font-size:.7rem;opacity:.8}
.feed-post{border:1px solid var(--line);border-radius:1.1rem;overflow:hidden;margin-bottom:.7rem;background:var(--card)}
.feed-post .hd{display:flex;align-items:center;gap:.5rem;padding:.55rem .7rem}.feed-post .hd img{width:32px;height:32px;border-radius:50%;object-fit:cover}
.feed-post .ph{aspect-ratio:4/5;overflow:hidden;position:relative}.feed-post .ph img{width:100%;height:100%;object-fit:cover}
.feed-post .ft{padding:.5rem .7rem;font-size:.84rem}.feed-post .ft button{border:0;background:none;color:#fff;font-size:1.1rem;cursor:pointer;padding:0 .4rem 0 0}
.sleep-txt{font-size:1rem;line-height:1.7;color:#e8e6f5;max-height:38vh;overflow:auto;padding:.4rem .2rem}
.sleep-txt p{margin:.0 0 .8rem;opacity:.45;transition:opacity .6s}.sleep-txt p.now{opacity:1}
.upd-banner{position:absolute;left:.7rem;right:.7rem;top:calc(.6rem + env(safe-area-inset-top));z-index:62;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;border-radius:1rem;padding:.7rem .8rem;display:flex;gap:.6rem;align-items:center;box-shadow:0 12px 40px rgba(0,0,0,.5);font-size:.82rem}
.upd-banner b{display:block}.upd-banner button{border:0;border-radius:999px;padding:.35rem .7rem;font-weight:700;cursor:pointer}
.dash-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.45rem}.dash-grid div{border:1px solid var(--line);border-radius:.9rem;padding:.6rem;background:var(--card)}.dash-grid b{display:block;font-size:1.25rem}.dash-grid small{color:var(--muted);font-size:.7rem}
`);

/* shared WebAudio */
let ac=null; function ctx(){ try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==="suspended") ac.resume(); }catch(_){ ac=null; } return ac; }
A.ctx=ctx;

/* 84 · background music per character theme (generated live, no recorded tracks) */
const THEMES={fantasy:{root:220,scale:[0,2,4,6,7,9,11],wave:"triangle",bpm:72},scifi:{root:110,scale:[0,3,5,7,10],wave:"sawtooth",bpm:84},idol:{root:262,scale:[0,2,4,7,9],wave:"square",bpm:118},school:{root:196,scale:[0,2,4,5,7,9,11],wave:"sine",bpm:80},night:{root:147,scale:[0,3,5,7,10],wave:"sine",bpm:64},default:{root:174,scale:[0,2,3,7,9],wave:"triangle",bpm:70}};
function themeOf(c){ if(!c) return "default"; if(c.pack&&THEMES[c.pack]) return c.pack; const h=((c.tags||[]).join(" ")+" "+(c.series||"")+" "+(c.place||"")).toLowerCase(); if(/fantasy|dragon|magic|library|druid/.test(h)) return "fantasy"; if(/space|orbital|sci|neon|cyber/.test(h)) return "scifi"; if(/idol|stage|dj|music|arcade/.test(h)) return "idol"; if(/school|academy|class/.test(h)) return "school"; if(/night|dark|mystery/.test(h)) return "night"; return "default"; }
let music=null;
function stopMusic(){ if(!music) return; try{ clearInterval(music.t); music.g.gain.setTargetAtTime(0.0001,ac.currentTime,.4); const g=music.g; setTimeout(()=>{ try{ g.disconnect(); }catch(_){} },1500); }catch(_){} music=null; }
function startMusic(c){
  stopMusic(); const a=ctx(); if(!a) return; const th=THEMES[themeOf(c)];
  const g=a.createGain(); g.gain.value=0.0001; g.connect(a.destination); g.gain.setTargetAtTime((S.get("musicVol",0.35)||0.35)*0.12,a.currentTime,1.2);
  const r=seeded((c&&c.id)||"x"); const prog=[0,5,3,4].map(i=>th.scale[i%th.scale.length]);
  let step=0; const beat=60/th.bpm;
  const note=(semi,t,dur,type,vol)=>{ const o=a.createOscillator(), e=a.createGain(), f=a.createBiquadFilter(); o.type=type; o.frequency.value=th.root*Math.pow(2,semi/12); f.type="lowpass"; f.frequency.value=type==="sawtooth"||type==="square"?1400:2600; e.gain.setValueAtTime(0.0001,t); e.gain.exponentialRampToValueAtTime(vol,t+0.04); e.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(f); f.connect(e); e.connect(g); o.start(t); o.stop(t+dur+.05); };
  const tick=()=>{ const t=a.currentTime+.05; const chord=prog[Math.floor(step/8)%prog.length];
    if(step%8===0){ [0,4,7].forEach(iv=>note(chord+iv-12,t,beat*8,"sine",.25)); }
    const sc=th.scale; const n=sc[Math.floor(r()*sc.length)]+(r()<.3?12:0); if(r()<.75) note(chord+n,t,beat*1.6,th.wave,.18);
    step++; };
  tick(); const t=setInterval(tick,beat*1000/2);
  music={g,t,id:c&&c.id};
}
A.startMusic=startMusic; A.stopMusic=stopMusic;
function musicOn(){ return !!S.get("bgMusic",false); }
const _oc6=openChat; openChat=function(){ _oc6.apply(this,arguments); if(musicOn()&&current&&!groupMembers) startMusic(current); else stopMusic(); };
safe("musicStop",()=>{ const back=document.getElementById("back"); if(back) back.addEventListener("click",stopMusic); document.addEventListener("visibilitychange",()=>{ if(document.hidden) stopMusic(); else if(musicOn()&&current&&document.getElementById("chat").classList.contains("on")) startMusic(current); }); });
A.more("🎵","Music",()=>musicOn()?"Theme music on":"Theme music off",()=>{ S.set("bgMusic",!musicOn()); if(musicOn()){ startMusic(current); toast("🎵 "+themeOf(current)+" theme"); } else { stopMusic(); toast("Music off"); } });

/* 85 · emotion sound effects */
const SFX={happy:[[660,990,.12],[990,1320,.12]],excited:[[880,1760,.08],[1320,2000,.08],[1760,2400,.08]],shy:[[700,560,.1]],flirty:[[520,780,.16]],sad:[[392,262,.35]],angry:[[140,90,.22]],scared:[[600,1200,.05],[600,1200,.05]],curious:[[500,760,.14]]};
let _lastMood="";
const _setMood=setMood;
setMood=function(m){
  const r=_setMood.apply(this,arguments);
  if(m&&m!==_lastMood&&m!=="neutral"&&S.get("emoSfx",true)&&S.get("snd",true)&&document.getElementById("chat").classList.contains("on")){
    const a=ctx(); const seq=SFX[m]; if(a&&seq){ let t=a.currentTime+.02; seq.forEach(([f1,f2,d])=>{ const o=a.createOscillator(), g=a.createGain(); o.type=m==="angry"?"square":"sine"; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(.045,t+.01); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d+.02); t+=d*.8; }); }
  }
  _lastMood=m; return r;
};

/* 86 · AI character selfies (original characters only) */
function selfiePrompt(c){
  const g=String(c.gender||"").toLowerCase(); const h=new Date().getHours(); const tod=h<6||h>=20?"at night, warm lamp light":h<12?"in soft morning light":"in golden afternoon light";
  const look=(c.blurb||c.tagline||"").replace(/[^a-z0-9 ,.'-]/gi," ").slice(0,140);
  return "original anime illustration, selfie of a "+(g==="male"?"young man":g==="female"?"young woman":"young person")+", "+look+", setting: "+(c.series||"city")+", "+tod+", smiling at camera, cel shaded, detailed, no text, no watermark";
}
function sendSelfie(){
  const c=current; if(!c) return;
  if(!(c.original||String(c.id).startsWith("c_"))) return toast("AI selfies are for AnimeSoul original characters");
  const k="selfie_"+c.id+"_"+dayStr(); const cached=S.get(k,"");
  addMsg(pick(["Send me a selfie?","Selfie please 📸","What are you up to? Pic?"]),"me");
  showTyping(true);
  const done=src=>{ showTyping(false); const cap=pick(["[shy] Okay, okay. Just this once.","[playful] *holds the phone up* How's the lighting?","[soft] Here. Don't laugh."]); lastBot=cap; addMsg(cap,"them",'<div class="photo-bubble"><div class="photo-cap">'+renderVoiceHtml(voiceFirst(cap,c,"happy"))+'</div><img alt="Selfie from '+esc(c.short)+'" src="'+src+'" style="width:100%;max-width:260px;border-radius:12px;margin-top:6px;display:block;object-fit:cover;aspect-ratio:3/4"></div>'); addAff(c.id,6); touchChat(c.id,"🤳 sent a selfie"); };
  if(cached) return setTimeout(()=>done(cached),700);
  const im=new Image(); im.crossOrigin="anonymous"; const seed=hash(c.id+dayStr())%100000;
  const t=setTimeout(()=>{ im.src=""; showTyping(false); done(portraitFor(c)); },45000);
  im.onload=()=>{ clearTimeout(t); try{ const cv=document.createElement("canvas"); cv.width=300; cv.height=372; cv.getContext("2d").drawImage(im,0,0,im.width,im.height*.93,0,0,300,372); const d=cv.toDataURL("image/jpeg",.75); try{ S.set(k,d); }catch(_){} done(d); }catch(_){ done(portraitFor(c)); } };
  im.onerror=()=>{ clearTimeout(t); done(portraitFor(c)); };
  im.src="https://image.pollinations.ai/prompt/"+encodeURIComponent(selfiePrompt(c))+"?width=384&height=512&seed="+seed+"&nologo=true";
}
A.sendSelfie=sendSelfie;
A.more("🤳","AI selfie","A fresh picture from them",sendSelfie);

/* 87 · character photo feed */
const CAPS=["Morning light hit different today.","Guess where I am. Wrong. Try again.","Made something. Don't judge.","Couldn't sleep, so here's the view.","Today's mood, in one picture.","Someone asked for proof I was here.","If you were here you'd laugh.","Saving this one for you."];
const FILT=["","f-dream","f-sepia","f-pop","f-noir","f-neon"];
function feedPosts(){
  const pool=originals().filter(c=>!String(c.id).startsWith("c_")); const out=[]; const now=Date.now();
  for(let i=0;i<18&&pool.length;i++){ const r=seeded("feed"+dayStr()+i); const c=pool[Math.floor(r()*pool.length)]; out.push({id:"p"+dayStr()+i,c,cap:CAPS[Math.floor(r()*CAPS.length)],f:FILT[Math.floor(r()*FILT.length)],at:now-Math.floor(r()*36e6),likes:Math.floor(200+r()*9000)}); }
  return out.sort((a,b)=>b.at-a.at);
}
function openFeed(){
  const body=sheet("as-feed","📷 Feed","What the characters posted today. Tap a picture to reply in chat.");
  const liked=S.get("feedLikes",{})||{};
  feedPosts().forEach(p=>{ const d=el("div",{class:"feed-post"}); d.innerHTML='<div class="hd">'+pic(p.c)+'<div><b>'+esc(p.c.short)+'</b><div class="as-note" style="margin:0">'+esc(relTime(p.at))+'</div></div></div><div class="ph"><img loading="lazy" alt="'+esc(p.c.short)+'\'s post" class="'+p.f+'" src="'+portraitFor(p.c)+'"></div><div class="ft"><button type="button" aria-label="Like">'+(liked[p.id]?"♥":"♡")+'</button><button type="button" aria-label="Reply">💬</button> <b>'+fmtN(p.likes+(liked[p.id]?1:0))+'</b> likes<br><b>'+esc(p.c.short)+'</b> '+esc(p.cap)+'</div>';
    const [lb,rb]=d.querySelectorAll(".ft button"); lb.onclick=()=>{ const l=S.get("feedLikes",{})||{}; l[p.id]=!l[p.id]; S.set("feedLikes",l); if(l[p.id]) addAff(p.c.id,1); openFeed(); };
    const reply=()=>{ closeSheet("as-feed"); openChat(p.c.id); setTimeout(()=>{ const i=document.getElementById("input"); if(i){ i.value="Saw your post: “"+p.cap+"”"; i.focus(); } },500); };
    rb.onclick=reply; d.querySelector(".ph").onclick=reply; body.appendChild(d); });
  openSheet("as-feed");
}
A.openFeed=openFeed;
(A.communityExtras=A.communityExtras||[]).push(sc=>{ const g=sc.querySelector(".soc-grid"); if(!g) return; [["📷","Feed",openFeed],["🎤","Karaoke",()=>openKaraoke()],["🌙","Sleep story",()=>openSleep()]].forEach(([i,t,f])=>{ const b=el("button",{type:"button"},"<i>"+i+"</i>"+t); b.onclick=f; g.appendChild(b); }); });

/* 88 · animated GIF-style reactions */
const GIFS=[["🥰","beat","LOVE IT"],["😂","shake","LMAO"],["😭","float","CRYING"],["🤯","shake","MIND BLOWN"],["🔥","wiggle","FIRE"],["👏","bounce","CLAP CLAP"],["💃","wiggle","DANCE"],["😤","shake","HMPH"],["🫶","beat","HEART"],["😴","float","SLEEPY"],["🌀","spin","DIZZY"],["🎉","bounce","PARTY"]];
const GIF_BACK={LOVE:"🫶",LMAO:"😂",CRYING:"🥺",MIND:"🤯",FIRE:"🔥",CLAP:"🎉",DANCE:"💃",HMPH:"😏",HEART:"🥰",SLEEPY:"🌙",DIZZY:"😵",PARTY:"🥳"};
function gifHtml(g){ return '<div class="gif-bubble"><span class="agif '+g[1]+'">'+g[0]+'</span><small>'+esc(g[2])+'</small></div>'; }
function openGifs(){
  if(!current) return;
  const body=sheet("as-gifs","✨ Animated reactions","Send one. They might send one back.");
  const g=el("div",{class:"gif-grid"});
  GIFS.forEach(x=>{ const b=el("button",{type:"button","aria-label":x[2]},'<span class="agif '+x[1]+'" style="font-size:2rem">'+x[0]+'</span>'); b.onclick=()=>{ closeSheet("as-gifs"); addMsg("GIF "+x[2],"me",gifHtml(x)); addAff(current.id,2);
    const back=GIF_BACK[x[2].split(" ")[0]]||"✨"; const g2=GIFS.find(y=>y[0]===back)||[back,"bounce","SAME"];
    showTyping(true); setTimeout(()=>{ showTyping(false); addMsg("GIF","them",gifHtml(g2)); const line=pick(["[laughing] Okay, that one got me.","[grinning] You're ridiculous. I love it.","[soft] Same energy, honestly."]); setTimeout(()=>{ lastBot=line; addMsg(line,"them"); },500); },800); }; g.appendChild(b); });
  body.appendChild(g); openSheet("as-gifs");
}
A.openGifs=openGifs;
A.more("✨","GIF reactions","Animated reactions",openGifs);

/* 89 · karaoke / singing mode (original songs) */
const SONGS=[
  {t:"Paper Lanterns",l:["Paper lanterns on the river","carry every wish we made","if the night forgets our names","I'll remember, I'll stay","[you] and if the wind blows them away","[you] we'll fold another one","Paper lanterns, paper hearts","burning softer than the sun"]},
  {t:"Static Love (Orbital Nine)",l:["Ten thousand miles of quiet","and your voice cuts through the static","every satellite is spinning","just to bring you back to me","[you] signal's weak but I can hear you","[you] count down from three, two, one","Static love, don't fade away","you're my favourite frequency"]},
  {t:"Rooftop After Class",l:["The bell rang out an hour ago","but nobody wants to leave","we're drawing clouds with chalk and dreams","on the last day of the week","[you] tell me what you're scared of","[you] I'll tell you mine too","Rooftop after class","is where I found you"]},
  {t:"One More Song",l:["Lights go down, the crowd goes quiet","I can hear my heartbeat loud","count to four and close my eyes","then I find you in the crowd","[you] one more song, one more chorus","[you] sing it like it's only us","One more song before we go","stay until the very last note"]}
];
let _kT=null;
function openKaraoke(si){
  const c=current||originals()[0]; if(!c) return;
  clearTimeout(_kT);
  if(si==null){ const body=sheet("as-kara","🎤 Karaoke with "+c.short,"Original songs. "+c.short+" sings, and the lines marked “You” are yours."); const l=el("div",{class:"as-list"}); SONGS.forEach((s,i)=>{ const b=el("button",{type:"button",class:"as-item"},'<span style="font-size:1.4rem">🎵</span><div class="grow"><b>'+esc(s.t)+'</b><small>'+s.l.length+' lines · duet</small></div>'); b.onclick=()=>openKaraoke(i); l.appendChild(b); }); body.appendChild(l); openSheet("as-kara"); return; }
  const s=SONGS[si]; const body=sheet("as-kara","🎤 "+s.t,c.short+" is singing. Read your lines out loud!");
  const box=el("div"); s.l.forEach(x=>{ const you=x.startsWith("[you]"); box.appendChild(el("div",{class:"kara-line"+(you?" you":"")},esc(x.replace("[you] ","")))); }); body.appendChild(box);
  const back=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.6rem"},"‹ Songs"); back.onclick=()=>openKaraoke(); body.appendChild(back);
  openSheet("as-kara");
  let i=0; const lines=[...box.children];
  const step=()=>{ if(!document.getElementById("as-kara").classList.contains("on")) return; lines.forEach((n,j)=>n.classList.toggle("now",j===i)); if(i>=lines.length){ toast("👏 Encore! +5 bond with "+c.short); addAff(c.id,5); return; } const x=s.l[i]; const you=x.startsWith("[you]"); if(!you) speakText("[singing softly] "+x+"…",c); lines[i].scrollIntoView({block:"nearest",behavior:"smooth"}); i++; _kT=setTimeout(step,you?3600:Math.max(3200,x.split(" ").length*620)); };
  step();
}
A.openKaraoke=openKaraoke;
A.more("🎤","Karaoke","Sing a duet",()=>openKaraoke());

/* 90 · ASMR / sleep story mode with ambient rain and a sleep timer */
let sleep=null;
function noise(){ const a=ctx(); if(!a) return null; const len=a.sampleRate*2, buf=a.createBuffer(1,len,a.sampleRate), d=buf.getChannelData(0); let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+0.02*w)/1.02; d[i]=last*3.2; } const src=a.createBufferSource(); src.buffer=buf; src.loop=true; const f=a.createBiquadFilter(); f.type="lowpass"; f.frequency.value=900; const g=a.createGain(); g.gain.value=0.0001; src.connect(f); f.connect(g); g.connect(a.destination); src.start(); g.gain.setTargetAtTime(.22,a.currentTime,2); return {src,g}; }
function stopSleep(){ if(!sleep) return; clearTimeout(sleep.t); clearTimeout(sleep.timer); try{ sleep.n.g.gain.setTargetAtTime(0.0001,ac.currentTime,1.5); const s=sleep.n.src; setTimeout(()=>{ try{ s.stop(); }catch(_){} },4000); }catch(_){} try{ stopAllSpeech(); }catch(_){} sleep=null; }
function sleepStory(c){ const place=c.series||"the quiet town", n=c.short; return [
  "[whispering] Close your eyes. Breathe in slowly… and out. I'm right here. Tonight I'll tell you a small story about "+place+".",
  "[whispering] The streets are empty now. Rain taps softly on the roofs, the same steady rhythm, over and over, like a clock that never hurries.",
  "[whispering] We walk together, slowly. There's nowhere we need to be. Every lantern we pass is a little dimmer than the last, as if the whole world is getting sleepy with you.",
  "[whispering] We find a bench under a wide awning. You sit, and I put a warm blanket around your shoulders. Feel how heavy and warm it is.",
  "[whispering] Somewhere far away, a bell rings once. Then the rain again. Soft, soft, soft. Let your shoulders drop. Let your hands rest.",
  "[whispering] I'll keep watch tonight. You don't have to remember anything, or plan anything. Just listen to the rain, and to me.",
  "[whispering] The lanterns go out one by one… and "+place+" goes quiet… and so do you. Goodnight. I'll be here when you wake up. — "+n ]; }
function openSleep(){
  const c=current||originals()[0]; if(!c) return;
  stopSleep();
  const body=sheet("as-sleep","🌙 Sleep story · "+c.short,"A whispered story with soft rain. Pick a timer and dim your screen.");
  const parts=sleepStory(c); const txt=el("div",{class:"sleep-txt"}); parts.forEach(p=>txt.appendChild(el("p",null,esc(p.replace(/^\[[^\]]+\]\s*/,""))))); body.appendChild(txt);
  const row=el("div",{class:"as-chips"}); let mins=20;
  [10,20,30,60].forEach(m=>{ const b=el("button",{type:"button",class:"as-chip"+(m===mins?" on":"")},m+" min"); b.onclick=()=>{ mins=m; [...row.children].forEach(x=>x.classList.toggle("on",x===b)); }; row.appendChild(b); }); body.appendChild(row);
  const go2=el("button",{type:"button",class:"cta"},"▶ Start"); const st=el("button",{type:"button",class:"as-pill-btn",style:"margin-left:.4rem"},"■ Stop");
  st.onclick=()=>{ stopSleep(); toast("Sleep story stopped"); };
  go2.onclick=()=>{
    stopSleep(); stopMusic(); sleep={n:noise(),i:0};
    sleep.timer=setTimeout(()=>{ stopSleep(); },mins*60000);
    const ps=[...txt.children];
    const next=()=>{ if(!sleep) return; if(sleep.i>=parts.length){ return; } ps.forEach((p,j)=>p.classList.toggle("now",j===sleep.i)); ps[sleep.i].scrollIntoView({block:"nearest",behavior:"smooth"}); const p=parts[sleep.i]; speakText(p,c); const words=p.split(/\s+/).length; sleep.i++;
      const wait=()=>{ if(!sleep) return; const busy=(typeof _ttsAudio!=="undefined"&&_ttsAudio&&!_ttsAudio.paused&&!_ttsAudio.ended)||(window.speechSynthesis&&speechSynthesis.speaking); if(busy) sleep.t=setTimeout(wait,700); else sleep.t=setTimeout(next,2600); };
      sleep.t=setTimeout(wait,Math.max(3500,words*330)); };
    next(); toast("🌙 Sleep timer · "+mins+" min");
  };
  body.appendChild(go2); body.appendChild(st);
  openSheet("as-sleep");
}
A.openSleep=openSleep; A.stopSleep=stopSleep;
A.more("🌙","Sleep story","ASMR + rain timer",openSleep);

/* =================== Account & business =================== */

/* 91 + 92 · move to another device / backup & restore (file) */
function allData(){ const o={}; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("as_")) o[k]=localStorage.getItem(k); } }catch(_){} return o; }
function exportData(name){ const d={app:"AnimeSoul",v:1,at:new Date().toISOString(),data:allData()}; dl(name||("animesoul-backup-"+dayStr()+".json"),new Blob([JSON.stringify(d)],{type:"application/json"})); S.set("lastBackup",new Date().toLocaleString()); toast("Backup saved"); }
function importData(){ const fi=el("input",{type:"file",accept:"application/json,.json"}); fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(!f) return; f.text().then(t=>{ const d=JSON.parse(t); if(!d||d.app!=="AnimeSoul"||!d.data) throw new Error("bad"); if(!confirm("Restore this backup from "+(d.at||"")+"? It replaces the data on this device.")) return; Object.keys(d.data).forEach(k=>{ if(k.startsWith("as_")) localStorage.setItem(k,d.data[k]); }); toast("Restored · reloading"); setTimeout(()=>location.reload(),900); }).catch(()=>toast("That isn't an AnimeSoul backup")); }; fi.click(); }
A.exportData=exportData; A.importData=importData;
function openAccount(){
  const u=(typeof authUser==="function"&&authUser())||null;
  const body=sheet("as-account","☁️ Account, sync & backup",u?"Signed in as "+(u.email||u.name||"you")+".":"Sign in with Google from the Me tab to link your account.");
  body.appendChild(el("div",{class:"hl-card"},"<b>Backup & restore</b><div class='as-note' style='margin:.2rem 0 .5rem'>Saves every chat, memory, card and setting to a file. Restore it on any phone or computer to carry on where you left off.</div>"+(S.get("lastBackup","")?"<small>Last backup: "+esc(S.get("lastBackup",""))+"</small>":"")));
  const row=el("div",{class:"as-row2"}); const e=el("button",{type:"button",class:"cta"},"⬇️ Back up now"); e.onclick=()=>exportData(); const i=el("button",{type:"button",class:"as-pill-btn"},"⬆️ Restore"); i.onclick=importData; row.appendChild(e); row.appendChild(i); body.appendChild(row);
  body.appendChild(el("div",{class:"hl-card",style:"margin-top:.7rem"},"<b>Automatic cloud sync</b><div class='as-note' style='margin:.2rem 0 0'>Coming soon: automatic sync between your devices once AnimeSoul accounts go online.</div>"));
  const rem=el("div",{class:"me-row"},"<span>Weekly backup reminder</span>"); const t=el("input",{type:"checkbox","aria-label":"Weekly backup reminder"}); t.checked=S.get("backupRemind",true)!==false; t.onchange=()=>S.set("backupRemind",t.checked); rem.appendChild(t); body.appendChild(rem);
  openSheet("as-account");
}
A.openAccount=openAccount;
setTimeout(()=>safe("backupRemind",()=>{ if(S.get("backupRemind",true)===false) return; const last=S.get("lastBackupTs",0)||0; const msgs=statGet("msgs"); if(msgs<40) return; if(Date.now()-last>7*864e5){ S.set("lastBackupTs",Date.now()); toast("💾 Tip: back up your chats in Me ▸ Account & backup"); } }),9000);

/* 96 · creator dashboard with revenue share (tips on your characters) */
const _ot=openTips;
openTips=function(){ _ot.apply(this,arguments); safe("tipshare",()=>{ document.querySelectorAll("#tip-row button").forEach(b=>{ if(b._as) return; b._as=true; b.addEventListener("click",()=>{ const c=current; if(!c||!String(c.id).startsWith("c_")) return; const m=String(b.textContent).match(/(\d+)/); const p=m?Number(m[1]):0; if(!p) return; const e=S.get("earn_"+c.id,{tips:0,gems:0}); e.tips++; e.gems+=Math.floor(p*0.7); S.set("earn_"+c.id,e); }); }); }); };
function openCreatorDash(){
  const mine=(S.get("custom",[])||[]);
  const body=sheet("as-cdash","💼 Creator dashboard","Creators keep 70% of the gems tipped to their characters. Cash payouts need online accounts and will come later.");
  let tot=0,tips=0; mine.forEach(m=>{ const e=S.get("earn_"+m.id,{tips:0,gems:0}); tot+=e.gems; tips+=e.tips; });
  body.appendChild(el("div",{class:"dash-grid"},'<div><b>'+mine.length+'</b><small>characters</small></div><div><b>'+mine.filter(m=>m.vis!=="Private").length+'</b><small>published</small></div><div><b>'+tips+'</b><small>tips received</small></div><div><b>💎 '+tot+'</b><small>your 70% share</small></div>'));
  mine.forEach(m=>{ const c=byId(m.id)||m; const e=S.get("earn_"+m.id,{tips:0,gems:0}); const h=(S.get("hist_"+m.id,[])||[]).length; body.appendChild(el("div",{class:"q-row"},'<div class="grow"><b>'+esc(c.short||c.name)+'</b><br><small>'+(m.vis!=="Private"?"🌍 published":"🔒 private")+' · '+h+' messages · '+e.tips+' tips</small></div><b>💎 '+e.gems+'</b>')); });
  if(!mine.length) body.appendChild(el("p",{class:"as-note"},"Create a character on the Create tab to start earning."));
  if(tot>0){ const w=el("button",{type:"button",class:"cta",style:"margin-top:.6rem"},"Move "+tot+"💎 to my wallet"); w.onclick=()=>{ mine.forEach(m=>{ const e=S.get("earn_"+m.id,{tips:0,gems:0}); e.paid=(e.paid||0)+e.gems; e.gems=0; S.set("earn_"+m.id,e); }); setGems(gems()+tot); toast("💎 +"+tot+" creator earnings"); openCreatorDash(); }; body.appendChild(w); }
  openSheet("as-cdash");
}
A.openCreatorDash=openCreatorDash;
A.communityExtras.push(sc=>{ const g=sc.querySelector(".soc-grid"); if(!g) return; const b=el("button",{type:"button"},"<i>💼</i>Creator hub"); b.onclick=openCreatorDash; g.appendChild(b); });

/* 98 · report (plus the existing block) */
const REASONS=["Inappropriate content","Copyright problem","Hateful or harassing","Spam or scam","Something else"];
function reports(){ return S.get("reports",[])||[]; }
function openReport(c,msg){
  c=c||current; if(!c) return;
  const body=sheet("as-report","🚩 Report "+c.short,"Reports are saved and reviewed by the AnimeSoul team. You can also block this character.");
  let reason=REASONS[0]; const chips=el("div",{class:"as-chips"}); REASONS.forEach(r=>{ const b=el("button",{type:"button",class:"as-chip"+(r===reason?" on":"")},esc(r)); b.onclick=()=>{ reason=r; [...chips.children].forEach(x=>x.classList.toggle("on",x===b)); }; chips.appendChild(b); }); body.appendChild(chips);
  const note=el("textarea",{class:"as-input",rows:"3",maxlength:"300",placeholder:"Add details (optional)"}); body.appendChild(note);
  const row=el("div",{class:"as-row2"}); const send=el("button",{type:"button",class:"cta"},"Send report"); const blk=el("button",{type:"button",class:"as-pill-btn"},"🚫 Block too");
  const save=()=>{ const l=reports(); l.unshift({id:c.id,name:c.short,reason,note:cleanText(note.value,300),msg:msg?String(msg).slice(0,200):"",at:Date.now()}); S.set("reports",l.slice(0,100)); };
  send.onclick=()=>{ save(); closeSheet("as-report"); toast("Thanks. Report saved."); };
  blk.onclick=()=>{ save(); const b=S.get("blocked",[])||[]; if(!b.includes(c.id)) b.push(c.id); S.set("blocked",b); closeSheet("as-report"); toast("Reported and blocked "+c.short); if(document.getElementById("chat").classList.contains("on")) document.getElementById("back").click(); else { document.getElementById("profile").classList.remove("on"); go("discover"); } };
  row.appendChild(send); row.appendChild(blk); body.appendChild(row); openSheet("as-report");
}
A.openReport=openReport;
A.more("🚩","Report","Flag a problem",()=>openReport(current));
A.msgAction("🚩 Report",b=>b.dataset.w==="them",b=>openReport(current,b.dataset.raw||b.textContent));
const _op6=openProfile; openProfile=function(id){ _op6.apply(this,arguments); safe("profReport",()=>{ const acts=document.querySelector("#prof-meta .prof-acts"); if(!acts) return; const b=el("button",{type:"button"},"🚩 Report<small>Flag or block</small>"); b.onclick=()=>openReport(current); acts.appendChild(b); }); };

/* 99 · privacy controls and data export */
function openPrivacy(){
  const body=sheet("as-privacy","🔒 Privacy & data","Everything is stored on this device unless you back it up.");
  const tg=(label,key,inv)=>{ const r=el("div",{class:"me-row"},"<span>"+esc(label)+"</span>"); const i=el("input",{type:"checkbox","aria-label":label}); const v=!!S.get(key,false); i.checked=inv?!v:v; i.onchange=()=>S.set(key,inv?!i.checked:i.checked); r.appendChild(i); return r; };
  body.appendChild(tg("Let characters remember facts about me","privNoMemory",true));
  body.appendChild(tg("Characters may text me first","privNoPings",true));
  body.appendChild(tg("Show my name on leaderboards","privHideBoard",true));
  const f=A.facts?A.facts():[];
  body.appendChild(el("div",{class:"row-title",style:"margin-top:.7rem"},"What characters remember ("+f.length+")"));
  f.slice().reverse().forEach((x,ri)=>{ const idx=f.length-1-ri; const r=el("div",{class:"q-row"},'<div class="grow">'+esc(x.k)+': <b>'+esc(x.v)+'</b></div>'); const d=el("button",{type:"button",class:"as-pill-btn"},"Forget"); d.onclick=()=>{ const l=A.facts(); l.splice(idx,1); S.set("facts",l); openPrivacy(); }; r.appendChild(d); body.appendChild(r); });
  const bl=(S.get("blocked",[])||[]).map(byId).filter(Boolean);
  body.appendChild(el("div",{class:"row-title",style:"margin-top:.7rem"},"Blocked characters ("+bl.length+")"));
  bl.forEach(c=>{ const r=el("div",{class:"q-row"},'<div class="grow">'+esc(c.short)+'</div>'); const u=el("button",{type:"button",class:"as-pill-btn"},"Unblock"); u.onclick=()=>{ S.set("blocked",(S.get("blocked",[])||[]).filter(x=>x!==c.id)); openPrivacy(); }; r.appendChild(u); body.appendChild(r); });
  const row=el("div",{class:"as-row2",style:"margin-top:.8rem;flex-wrap:wrap"});
  const ex=el("button",{type:"button",class:"cta"},"⬇️ Export my data"); ex.onclick=()=>exportData("animesoul-my-data-"+dayStr()+".json");
  const fm=el("button",{type:"button",class:"as-pill-btn"},"Forget all memories"); fm.onclick=()=>{ if(!confirm("Forget everything characters remember about you?")) return; S.set("facts",[]); Object.keys(localStorage).filter(k=>k.startsWith("as_book_")).forEach(k=>localStorage.removeItem(k)); S.set("memories",[]); toast("Memories cleared"); openPrivacy(); };
  const del=el("button",{type:"button",class:"as-pill-btn",style:"border-color:#f87171;color:#fca5a5"},"Delete all my data"); del.onclick=()=>{ if(!confirm("Delete ALL AnimeSoul data on this device? This can't be undone.")) return; Object.keys(localStorage).filter(k=>k.startsWith("as_")).forEach(k=>localStorage.removeItem(k)); toast("All data deleted"); setTimeout(()=>location.reload(),800); };
  row.appendChild(ex); row.appendChild(fm); row.appendChild(del); body.appendChild(row);
  openSheet("as-privacy");
}
A.openPrivacy=openPrivacy;
safe("privPings",()=>{ const _mp=markPing; markPing=function(id,last,unread){ if(unread&&S.get("privNoPings",false)) return; return _mp.apply(this,arguments); }; });

/* 97 · admin dashboard (admin only) */
function openAdminDash(){
  if(typeof isAdmin==="function"&&!isAdmin()) return toast("Admin only");
  const custom=S.get("custom",[])||[], rep=reports();
  const body=sheet("as-admin","📊 Admin dashboard","Stats from this device. Totals across all users need the analytics backend.");
  const sw=navigator.serviceWorker&&navigator.serviceWorker.controller?"active":"off";
  body.appendChild(el("div",{class:"dash-grid"},[["💬",statGet("msgs"),"messages sent"],["🎭",(S.get("stat_chatted",[])||[]).length,"characters chatted"],["💎",gems(),"gem balance"],["🛒",S.get("gemsSpent",0)||0,"gems spent"],["🃏",(A.cards?A.cards().length:0),"cards"],["✨",custom.length,"custom characters"],["🚩",rep.length,"reports"],["⚙️",sw,"offline worker"],["📦",chars().length,"catalog size"],["🧩",V2_NEW.length,"features listed"]].map(([i,v,l])=>'<div><b>'+i+' '+esc(String(v))+'</b><small>'+esc(l)+'</small></div>').join("")));
  body.appendChild(el("div",{class:"row-title",style:"margin-top:.7rem"},"Report queue"));
  if(!rep.length) body.appendChild(el("p",{class:"as-note"},"No reports."));
  rep.slice(0,30).forEach(r=>body.appendChild(el("div",{class:"hl-card"},'<b>'+esc(r.name)+'</b> · '+esc(r.reason)+'<br><small>'+esc(new Date(r.at).toLocaleString())+(r.note?" · "+esc(r.note):"")+'</small>'+(r.msg?'<div class="as-note" style="margin:.2rem 0 0">“'+esc(r.msg.slice(0,120))+'”</div>':""))));
  const ex=el("button",{type:"button",class:"as-pill-btn"},"Export reports"); ex.onclick=()=>dl("animesoul-reports.json",new Blob([JSON.stringify(rep,null,1)],{type:"application/json"})); body.appendChild(ex);
  openSheet("as-admin");
}
A.openAdminDash=openAdminDash;
safe("adminBtn",()=>{ const slot=document.getElementById("admin-slot"); if(!slot) return; const b=el("button",{type:"button",class:"icon-btn",style:"width:auto;padding:.35rem .7rem;border-radius:999px;font-size:.72rem"},"📊 Dashboard"); b.onclick=openAdminDash; slot.appendChild(b); });

/* Me tab: Account / Privacy / Creator entries */
const _rm6=renderMe;
renderMe=function(){ _rm6.apply(this,arguments); safe("meCard6",()=>{ let card=document.getElementById("as-acct-card"); const ui=document.getElementById("as-ui-card"); const host=ui||document.querySelector("#whats-new")&&document.querySelector("#whats-new").closest(".v2card"); if(!host) return; if(!card){ card=el("div",{class:"v2card",id:"as-acct-card"}); host.parentNode.insertBefore(card,host.nextSibling); }
  card.innerHTML='<div class="v2h">Account & privacy</div>'; const g=el("div",{class:"rw-grid"});
  [["☁️","Backup",openAccount],["🔒","Privacy",openPrivacy],["👤","Profile",()=>A.openPublicProfile&&A.openPublicProfile()],["💼","Creator",openCreatorDash]].concat(typeof isAdmin==="function"&&isAdmin()?[["📊","Admin",openAdminDash]]:[]).forEach(([i,t,f])=>{ const b=el("button",{type:"button"},"<i>"+i+"</i>"+t); b.onclick=f; g.appendChild(b); });
  card.appendChild(g);
  card.appendChild(el("div",{class:"me-row",style:"margin-top:.5rem"},"<span>Background music in chats</span>")); const m=el("input",{type:"checkbox","aria-label":"Background music"}); m.checked=musicOn(); m.onchange=()=>S.set("bgMusic",m.checked); card.lastChild.appendChild(m);
  card.appendChild(el("div",{class:"me-row"},"<span>Emotion sound effects</span>")); const s=el("input",{type:"checkbox","aria-label":"Emotion sound effects"}); s.checked=S.get("emoSfx",true)!==false; s.onchange=()=>S.set("emoSfx",s.checked); card.lastChild.appendChild(s);
}); };

/* 100 · app update notice (Android app) using version.json */
function isApk(){ return /; wv\)|AnimeSoulApp\//.test(navigator.userAgent||""); }
function cmpVer(a,b){ const x=String(a).split(".").map(Number), y=String(b).split(".").map(Number); for(let i=0;i<3;i++){ const d=(x[i]||0)-(y[i]||0); if(d) return d; } return 0; }
A.cmpVer=cmpVer;
async function checkAppUpdate(force){
  try{
    const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"}); if(!r.ok) return; const v=await r.json(); const latest=v.version||v.versionName; if(!latest) return;
    const m=(navigator.userAgent||"").match(/AnimeSoulApp\/([\d.]+)/); const installed=m?m[1]:S.get("apkVerSeen","");
    if(!force && !isApk()) return;
    if(installed && cmpVer(latest,installed)<=0 && !force) return;
    if(S.get("apkNoticeDismissed","")===latest && !force) return;
    const app=document.querySelector(".app")||document.body; const old=document.getElementById("upd-banner"); if(old) old.remove();
    const url=v.apkUrl||v.url||"";
    const b=el("div",{class:"upd-banner",id:"upd-banner",role:"status"},'<span style="font-size:1.6rem">⬆️</span><div style="flex:1"><b>AnimeSoul app '+esc(latest)+' is available</b>'+(url?"Download it to get the newest features.":"New in-app features already work. Get the new app version from AnimeSoul when it's shared with you.")+'</div>');
    if(url){ const d=el("button",{type:"button",style:"background:#fff;color:#111"},"Update"); d.onclick=()=>{ window.open(url,"_blank"); }; b.appendChild(d); }
    const x=el("button",{type:"button",style:"background:rgba(255,255,255,.2);color:#fff","aria-label":"Dismiss"},"✕"); x.onclick=()=>{ S.set("apkNoticeDismissed",latest); S.set("apkVerSeen",latest); b.remove(); }; b.appendChild(x);
    app.appendChild(b);
  }catch(_){}
}
A.checkAppUpdate=checkAppUpdate;
setTimeout(()=>checkAppUpdate(false),5000); setInterval(()=>checkAppUpdate(false),6*3600e3);

A.whatsNew([
  "📞 Real-time voice calls with each character's own Gemini voice",
  "🎵 Theme music for each character, generated live",
  "🔊 Little sound effects when a character's mood changes",
  "🤳 AI selfies from original characters",
  "📷 A photo feed of what characters posted today",
  "✨ Animated GIF-style reactions",
  "🎤 Karaoke duets with original songs",
  "🌙 Sleep stories with whispering, rain and a sleep timer",
  "☁️ Back up and restore everything, to move to a new device",
  "💼 Creator dashboard: keep 70% of tips to your characters",
  "🚩 Report a character or message",
  "🔒 Privacy controls: see and delete memories, export or delete your data",
  "📊 Admin dashboard with a report queue",
  "⬆️ App update notice for the Android app"
],"b6");
})();
