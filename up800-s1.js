/* AnimeSoul · 800 updates · Section 1: Chat & AI conversation (items 1–50). */
(function(){
"use strict";
const X=window.AS800, A=window.AS100; if(!X||window.__U8S1) return; window.__U8S1=true;
const {S,el,safe,sheet}=X; const K="chat";
X.section(K,"💬","Chat & AI conversation");
const it=(n,label,run,o)=>X.item(K,n,label,run,o);
const cid=()=>X.cid();
const perChat=(k,d)=>{ const id=cid(); return id?S.get(k+"_"+id,d):d; };
const setPerChat=(k,v)=>{ const id=cid(); if(id) S.set(k+"_"+id,v); };
const isBye=t=>/\b(bye|good ?night|gn|later|gtg|got to go|see you|cya|sleep now)\b/i.test(t);
const STOP=new Set("the a an and or but if so to of in on at for with is are was were be been it its i me my you your we our they them he she his her this that these those just really very not no yes do did does have has had what when where why how who can could would should will im i'm you're dont don't okay ok oh lol".split(" "));
const words=t=>String(t||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
const TOPICS={food:/\b(food|eat|ate|hungry|rice|cook|dinner|lunch|breakfast|snack|tea|coffee|ramen)\b/i,music:/\b(song|music|sing|album|beat|rap|playlist|afrobeats|guitar)\b/i,school:/\b(school|class|exam|study|homework|teacher|test|lecture|uni|university)\b/i,love:/\b(love|crush|date|kiss|heart|miss you|boyfriend|girlfriend|relationship)\b/i,work:/\b(work|job|boss|office|shift|salary|meeting|career|business)\b/i,family:/\b(mum|mom|dad|sister|brother|family|parents|aunt|uncle|cousin)\b/i,games:/\b(game|play|gaming|level|match|ludo|chess|football)\b/i,travel:/\b(travel|trip|flight|beach|city|visit|journey|train)\b/i,feelings:/\b(sad|happy|angry|tired|stressed|lonely|anxious|scared|excited|bored)\b/i,dreams:/\b(dream|goal|future|wish|plan|someday)\b/i};
const topicsOf=t=>Object.keys(TOPICS).filter(k=>TOPICS[k].test(t));
A.css(`
.as8-pinbar{position:sticky;top:0;z-index:3;display:flex;gap:.4rem;align-items:center;background:rgba(18,18,30,.92);border:1px solid var(--line);border-radius:.8rem;padding:.4rem .6rem;font-size:.76rem;margin:0 0 .4rem;cursor:pointer;align-self:stretch}
.as8-pinbar span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.as8-pinbar button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:.8rem}
.bubble .as8-rc{display:block;font-size:.6rem;opacity:.7;text-align:right;margin-top:.15rem}
.bubble .as8-spoil{filter:blur(5px);background:rgba(255,255,255,.12);border-radius:.3rem;cursor:pointer;transition:filter .2s}.bubble .as8-spoil.on{filter:none}
.bubble .as8-link{display:block;margin-top:.35rem;border:1px solid rgba(255,255,255,.2);border-radius:.6rem;padding:.35rem .5rem;font-size:.72rem;background:rgba(0,0,0,.2)}
.bubble .as8-link a{color:#9fd3ff}
.bubble.as8-whisper{font-style:italic;opacity:.85;border-style:dashed!important}
.bubble .as8-thought{display:block;margin-top:.35rem;padding:.3rem .5rem;border-radius:1rem;background:rgba(255,255,255,.08);font-size:.8em;font-style:italic}
.bubble .as8-gl{border-bottom:1px dotted currentColor;cursor:help}
.bubble .as8-fn{display:block;margin-top:.3rem;font-size:.66rem;opacity:.75}
.as8-status{display:inline-block;width:.5rem;height:.5rem;border-radius:50%;margin-left:.35rem;vertical-align:middle}
.as8-st-online{background:#4ade80}.as8-st-busy{background:#f87171}.as8-st-asleep{background:#818cf8}.as8-st-away{background:#fbbf24}
.as8-fold{display:flex;gap:.3rem;overflow-x:auto;padding:.1rem 0 .5rem}
.chat-item .as8-badges{font-size:.7rem;margin-left:.25rem}
.as8-goal{font-size:.62rem;border:1px solid var(--line);border-radius:999px;padding:.05rem .4rem;margin-left:.3rem;color:var(--muted)}
.as8-undo{position:fixed;left:50%;transform:translateX(-50%);bottom:5.5rem;z-index:90;background:#222;border:1px solid var(--line);color:#fff;border-radius:999px;padding:.45rem .5rem .45rem .9rem;font-size:.8rem;display:flex;gap:.6rem;align-items:center}
.as8-undo button{border:0;border-radius:999px;background:var(--accent);color:#fff;padding:.3rem .7rem;cursor:pointer}
`);

/* ---------- message decorators ---------- */
A.decor(b=>{ /* 23 spoilers + 17 link previews + 36 thought bubbles + 35 whisper */
  if(b.dataset.u8d) return; b.dataset.u8d="1";
  const raw=b.dataset.raw||"";
  if(/\|\|.+?\|\|/.test(raw)){ b.querySelectorAll("*").length; const walk=n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3&&/\|\|.+?\|\|/.test(c.nodeValue)){ const s=document.createElement("span"); s.innerHTML=esc(c.nodeValue).replace(/\|\|(.+?)\|\|/g,'<span class="as8-spoil" title="Tap to reveal">$1</span>'); c.replaceWith(s); } else if(c.nodeType===1&&!c.classList.contains("heart")&&!c.classList.contains("bubble-ctl")) walk(c); }); }; walk(b); b.querySelectorAll(".as8-spoil").forEach(s=>s.onclick=e=>{ e.stopPropagation(); s.classList.toggle("on"); }); }
  const m=raw.match(/https?:\/\/[^\s<>"]+/i);
  if(m){ try{ const u=new URL(m[0]); const c=el("span",{class:"as8-link"},"🔗 <b>"+esc(u.hostname.replace(/^www\./,""))+"</b><br><small>"+esc((u.pathname+u.search).slice(0,60)||"/")+'</small><br><a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">Open link</a>'); c.querySelector("a").onclick=e=>e.stopPropagation(); b.appendChild(c); }catch(_){} }
  if(b.classList.contains("them")){ const th=raw.match(/💭\s*\(([^)]{3,160})\)/); if(th){ { const tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT); const hits=[]; while(tw.nextNode()){ const n=tw.currentNode; if(n.nodeValue.includes("💭")&&!(n.parentElement&&n.parentElement.closest(".as8-thought,.bubble-ctl"))) hits.push(n); } hits.forEach(n=>{ n.nodeValue=n.nodeValue.replace(/\s*💭\s*\([^)]*\)/,""); }); } b.appendChild(el("span",{class:"as8-thought"},"💭 "+esc(th[1]))); } }
  if(/^🤫/.test(raw)||/^\*whispers?/.test(raw)) b.classList.add("as8-whisper");
});

/* ---------- 15/16 · delivery + read receipts ---------- */
it(15,"Read receipts on/off",()=>{ const on=!S.get("receipts",true); S.set("receipts",on); toast(on?"Read receipts on":"Read receipts off"); });
A.decor(b=>{ if(!b.classList.contains("me")||!b.dataset.mid) return; const r=el("span",{class:"as8-rc"},"✓ Delivered"); b.appendChild(r); });
A.decor(b=>{ if(!b.classList.contains("them")) return; if(!S.get("receipts",true)) return; document.querySelectorAll("#msgs .bubble.me .as8-rc").forEach(r=>{ r.textContent="✓✓ Read"; }); });
it(16,"Delivered ticks (always on)",()=>toast("Each message you send shows ✓ Delivered under it"));

/* ---------- 2 · pin a message ---------- */
function paintPinbar(){ const box=document.getElementById("msgs"); if(!box) return; let bar=document.getElementById("u8-pinbar"); const p=perChat("pinmsg",null);
  if(!p){ if(bar) bar.remove(); return; }
  if(!bar){ bar=el("div",{class:"as8-pinbar",id:"u8-pinbar",role:"button",tabindex:"0"}); }
  bar.innerHTML='📌 <span></span><button type="button" aria-label="Unpin">✕</button>'; bar.querySelector("span").textContent=p.t;
  bar.querySelector("button").onclick=e=>{ e.stopPropagation(); setPerChat("pinmsg",null); paintPinbar(); };
  bar.onclick=()=>{ const t=box.querySelector('.bubble[data-mid="'+p.m+'"]'); if(t){ t.scrollIntoView({block:"center",behavior:"smooth"}); t.animate([{outline:"2px solid var(--accent)"},{outline:"0 solid transparent"}],{duration:1400}); } };
  box.insertBefore(bar,box.firstChild); }
A.msgAction("📌 Pin message",b=>!!b.dataset.mid&&!groupMembers,b=>{ setPerChat("pinmsg",{m:b.dataset.mid,t:X.plain(b.dataset.raw||b.textContent).slice(0,90)}); paintPinbar(); toast("Pinned to the top of this chat"); });
it(2,"Pinned message",()=>{ if(!perChat("pinmsg",null)) toast("Long-press any message and choose 📌 Pin message"); else paintPinbar(); },{chat:true});

/* ---------- 3 · quote a line ---------- */
A.msgAction("❝ Quote a line",b=>!!(b.dataset.raw||b.textContent),b=>{ const t=X.plain(b.dataset.raw||b.textContent); const parts=t.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const use=q=>{ const i=document.getElementById("input"); i.value="❝"+q.slice(0,120)+"❞ "+i.value; i.focus(); };
  if(parts.length<2) return use(t); X.choose("Quote which line?","",parts.map(p=>[p,"",p]),use); });
it(3,"Quote a line",()=>toast("Long-press a message and choose ❝ Quote a line"));

/* ---------- 4 · forward to another character ---------- */
A.msgAction("↪ Forward",b=>!!(b.dataset.raw||b.textContent),b=>{ const t=X.plain(b.dataset.raw||b.textContent).slice(0,300); const from=b.dataset.w==="me"?"me":(current?current.short:"someone");
  X.pickChar("Forward to…",c=>{ openChat(c.id); setTimeout(()=>{ const i=document.getElementById("input"); i.value="↪ Forwarded from "+from+": “"+t+"”"; document.getElementById("composer").requestSubmit(); },600); },c=>!current||c.id!==current.id); });
it(4,"Forward a message",()=>toast("Long-press a message and choose ↪ Forward"));

/* ---------- 5 · schedule a message ---------- */
function schedTick(){ const q=S.get("sched",[]); if(!q.length) return; const now=Date.now(); const due=q.filter(x=>x.at<=now); if(!due.length) return; S.set("sched",q.filter(x=>x.at>now));
  due.forEach(x=>{ if(current&&current.id===x.id&&X.inChat()&&!groupMembers){ const i=document.getElementById("input"); i.value=x.t; document.getElementById("composer").requestSubmit(); }
    else { const a=histGet(x.id); a.push({m:newMid(),w:"me",t:x.t,ts:now}); histSet(x.id,a); const c=byId(x.id); markPing(x.id,(c?c.short+": ":"")+"Got your message — "+x.t.slice(0,30)+"…",true); toast("⏰ Sent your scheduled message"); } }); }
setInterval(()=>safe("sched",schedTick),15000); setTimeout(()=>safe("sched",schedTick),3000);
it(5,"Schedule a message",()=>{ const id=cid(); X.askText("Schedule a message","Type the message. Then pick when it sends.","Message…",document.getElementById("input").value,t=>{ if(!t) return;
  X.choose("Send when?","",[["In 10 minutes","",10],["In 1 hour","",60],["In 3 hours","",180],["Tomorrow morning","",-1]],m=>{ let at=Date.now()+m*60000; if(m===-1){ const d=new Date(); d.setDate(d.getDate()+1); d.setHours(8,0,0,0); at=d.getTime(); }
    const q=S.get("sched",[]); q.push({id,t,at}); S.set("sched",q); toast("Scheduled for "+new Date(at).toLocaleString([], {weekday:"short",hour:"numeric",minute:"2-digit"})); }); }); },{chat:true});

/* ---------- 6 · auto-save drafts ---------- */
safe("drafts",()=>{ const i=document.getElementById("input"); if(!i) return;
  i.addEventListener("input",()=>{ const id=cid(); if(!id) return; const d=S.get("drafts",{}); if(i.value.trim()) d[id]=i.value; else delete d[id]; S.set("drafts",d); });
  document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer"){ const id=cid(); if(id){ const d=S.get("drafts",{}); delete d[id]; S.set("drafts",d); } } },true); });
it(6,"Drafts auto-save",()=>toast("Leave mid-message and your draft waits for you, marked ✏️ in Chats"));

/* ---------- 7/8/9/10 · folders, archive, mute, mark unread ---------- */
let folder=S.get("curFolder","All");
const folders=()=>S.get("folders",{}); const archived=()=>S.get("archived",[]); const muted=()=>S.get("muted",{});
const isMuted=id=>{ const u=muted()[id]; return u&&u>Date.now(); };
const _rc=renderChats;
renderChats=function(){ _rc.apply(this,arguments); safe("u8 chats",decorChatList); };
function decorChatList(){
  const list=document.getElementById("chat-list"); if(!list) return;
  const fs=folders(), arch=archived(), dr=S.get("drafts",{}); const names=["All",...Object.keys(fs),"Archived"];
  let row=document.getElementById("u8-folders"); if(!row){ row=el("div",{class:"as8-fold",id:"u8-folders"}); list.parentNode.insertBefore(row,list); }
  row.innerHTML=""; names.forEach(n=>{ const b=el("button",{type:"button",class:"as-chip"+(n===folder?" on":"")},esc(n)+(n==="Archived"&&arch.length?" ("+arch.length+")":"")); b.onclick=()=>{ folder=n; S.set("curFolder",n); renderChats(); }; row.appendChild(b); });
  const add=el("button",{type:"button",class:"as-chip"},"＋ Folder"); add.onclick=()=>X.askText("New folder","Name it, then add chats from the chat's ✨ New tools.","e.g. Besties","",n=>{ if(!n) return; const f=folders(); f[n]=f[n]||[]; S.set("folders",f); folder=n; S.set("curFolder",n); renderChats(); }); row.appendChild(add);
  list.querySelectorAll(".chat-item[data-id]").forEach(d=>{ const id=d.dataset.id;
    const hide=folder==="Archived"?!arch.includes(id):(arch.includes(id)||(folder!=="All"&&!(fs[folder]||[]).includes(id)));
    d.style.display=hide?"none":"";
    const b=d.querySelector(".meta b"); if(b&&!b.querySelector(".as8-badges")){ const tags=[]; if(isMuted(id)) tags.push("🔕"); if(S.get("lock_"+id,null)) tags.push("🔒"); if(dr[id]) tags.push("✏️"); const st=statusOf(byId(id)); b.insertAdjacentHTML("beforeend",'<span class="as8-status as8-st-'+st+'" title="'+st+'"></span>'+(tags.length?'<span class="as8-badges">'+tags.join("")+'</span>':'')); }
    if(dr[id]){ const p=d.querySelector(".meta p"); if(p) p.textContent="✏️ Draft: "+dr[id].slice(0,40); }
  });
}
it(7,"Add this chat to a folder",()=>{ const id=cid(); const fs=folders(); const opts=Object.keys(fs).map(n=>[n,(fs[n].includes(id)?"✓ in this folder · tap to remove":"Tap to add"),n]); opts.push(["＋ New folder","",""]);
  X.choose("Folders","",opts,n=>{ if(!n) return X.askText("New folder","","Folder name","",nm=>{ if(!nm) return; const f=folders(); f[nm]=[id]; S.set("folders",f); toast("Added to "+nm); }); const f=folders(); const a=f[n]||[]; f[n]=a.includes(id)?a.filter(x=>x!==id):[...a,id]; S.set("folders",f); toast(a.includes(id)?"Removed from "+n:"Added to "+n); }); },{chat:true});
it(8,"Archive / unarchive this chat",()=>{ const id=cid(); let a=archived(); const on=a.includes(id); a=on?a.filter(x=>x!==id):[...a,id]; S.set("archived",a); toast(on?"Back in your chat list":"Archived. Find it under Chats › Archived"); },{chat:true});
it(9,"Mute this chat",()=>{ const id=cid(); X.choose("Mute notifications","",[["1 hour","",1],["8 hours","",8],["1 week","",168],["Unmute","",0]],h=>{ const m=muted(); if(h) m[id]=Date.now()+h*3600e3; else delete m[id]; S.set("muted",m); toast(h?"Muted":"Unmuted"); }); },{chat:true});
const _mp=markPing; markPing=function(id){ if(isMuted(id)){ const p=store.get("pings",{}); p[id]={last:arguments[1],time:Date.now(),unread:false}; store.set("pings",p); touchChat(id,String(arguments[1]||"").slice(0,48)); return; } return _mp.apply(this,arguments); };
it(10,"Mark as unread",()=>{ const id=cid(); const p=store.get("pings",{}); p[id]=Object.assign({},p[id]||{},{last:lastBot,time:Date.now(),unread:true}); store.set("pings",p); paintBadge(); go("chats"); toast("Marked as unread"); },{chat:true});

/* ---------- 11 · starred messages ---------- */
A.msgAction("⭐ Star",b=>!!(b.dataset.raw||b.textContent),b=>{ const s=S.get("starred",[]); s.push({id:current&&current.id,who:b.dataset.w==="me"?"You":(current?current.short:""),t:X.plain(b.dataset.raw||b.textContent).slice(0,300),ts:Date.now()}); S.set("starred",s.slice(-200)); toast("⭐ Starred"); });
function openStarred(){ const b=sheet("u8-star","⭐ Starred messages","From every chat, newest first."); const s=S.get("starred",[]); if(!s.length) b.innerHTML='<p class="as-note">Long-press any message and tap ⭐ Star.</p>';
  const w=el("div",{class:"as-list"}); s.slice().reverse().forEach((x,i)=>{ const c=byId(x.id); const r=el("div",{class:"as-item"}); r.innerHTML=(c?pic(c):"")+'<div class="grow"><b>'+esc(x.who)+'</b><small>'+esc(x.t)+'</small></div>'; const o=el("button",{type:"button",class:"as-pill-btn"},"Open"); o.onclick=()=>{ closeSheet("u8-star"); if(c) openChat(c.id); }; const d=el("button",{type:"button",class:"as-pill-btn","aria-label":"Remove"},"✕"); d.onclick=()=>{ const a=S.get("starred",[]); a.splice(a.length-1-i,1); S.set("starred",a); openStarred(); }; r.appendChild(o); r.appendChild(d); w.appendChild(r); }); b.appendChild(w); openSheet("u8-star"); }
it(11,"Starred messages",openStarred); X.openStarred=openStarred;

/* ---------- 12 · reminder on a message ---------- */
function remTick(){ const r=S.get("rems",[]); const now=Date.now(); const due=r.filter(x=>x.at<=now); if(!due.length) return; S.set("rems",r.filter(x=>x.at>now));
  due.forEach(x=>{ toast("⏰ Reminder: "+x.t.slice(0,60)); try{ if(W.Notification&&Notification.permission==="granted") new Notification("AnimeSoul reminder",{body:x.t.slice(0,120),icon:"icon-192.png"}); }catch(_){} }); }
const W=window; setInterval(()=>safe("rem",remTick),20000);
A.msgAction("⏰ Remind me",b=>!!(b.dataset.raw||b.textContent),b=>{ const t=X.plain(b.dataset.raw||b.textContent).slice(0,200); X.choose("Remind me about this","",[["In 30 minutes","",30],["In 2 hours","",120],["Tonight at 8pm","",-1],["Tomorrow 9am","",-2]],m=>{ let at=Date.now()+m*60000; const d=new Date(); if(m===-1){ d.setHours(20,0,0,0); if(d<Date.now()) d.setDate(d.getDate()+1); at=d.getTime(); } if(m===-2){ d.setDate(d.getDate()+1); d.setHours(9,0,0,0); at=d.getTime(); }
  const r=S.get("rems",[]); r.push({t,at}); S.set("rems",r); try{ if(W.Notification&&Notification.permission==="default") Notification.requestPermission(); }catch(_){} toast("I'll remind you "+new Date(at).toLocaleString([], {weekday:"short",hour:"numeric",minute:"2-digit"})); }); });
it(12,"Message reminders",()=>{ const r=S.get("rems",[]); const b=sheet("u8-rems","⏰ Reminders",r.length?"":"Long-press a message and tap ⏰ Remind me."); r.forEach(x=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+esc(new Date(x.at).toLocaleString())+'</b><small>'+esc(x.t)+'</small></div>'))); openSheet("u8-rems"); });

/* ---------- 13 · PIN lock ---------- */
const unlocked=new Set();
const _oc=openChat;
openChat=function(id){ const lk=S.get("lock_"+id,null); if(lk&&!unlocked.has(id)){ const args=arguments; const b=sheet("u8-pin","🔒 Locked chat","Enter your PIN to open this chat."); const i=el("input",{class:"as-input",type:"password",inputmode:"numeric",maxlength:"8",placeholder:"PIN"}); const ok=el("button",{type:"button",class:"primary"},"Unlock");
  ok.onclick=()=>{ if(String(A.hash("u8pin"+i.value))===lk){ unlocked.add(id); closeSheet("u8-pin"); openChat.apply(this,args); } else { i.value=""; toast("Wrong PIN"); buzz(60); } }; i.onkeydown=e=>{ if(e.key==="Enter") ok.click(); };
  b.appendChild(i); b.appendChild(ok); openSheet("u8-pin"); setTimeout(()=>i.focus(),80); return; }
  const r=_oc.apply(this,arguments); safe("u8 open",()=>afterOpen(id)); return r; };
it(13,"Lock this chat with a PIN",()=>{ const id=cid(); if(S.get("lock_"+id,null)){ if(confirm("Remove the PIN lock from this chat?")){ S.set("lock_"+id,null); toast("Lock removed"); } return; }
  X.askText("Set a PIN","4–8 digits. You'll need it to open this chat on this device.","PIN","",p=>{ if(!/^\d{4,8}$/.test(p)) return toast("Use 4 to 8 digits"); S.set("lock_"+id,String(A.hash("u8pin"+p))); unlocked.add(id); toast("🔒 Chat locked"); },"password"); },{chat:true});

/* ---------- 14 · character status ---------- */
function statusOf(c){ if(!c) return "online"; const h=new Date().getHours(); const r=(A.hash(c.id+new Date().toDateString()+Math.floor(h/3))%100); const night=(A.hash(c.id+"owl")%2)?[1,7]:[23,6]; const asleep=night[0]<night[1]?(h>=night[0]&&h<night[1]):(h>=night[0]||h<night[1]); if(asleep&&r<70) return "asleep"; if(r<12) return "busy"; if(r<24) return "away"; return "online"; }
X.statusOf=statusOf;
const ST_TXT={online:"online",busy:"busy",asleep:"asleep 💤",away:"away"};
function paintStatus(){ const n=document.getElementById("chat-name"); if(!n||!current||groupMembers) return; let s=document.getElementById("u8-stdot"); if(!s){ s=el("span",{id:"u8-stdot",class:"as8-status"}); n.appendChild(s); } const st=statusOf(current); s.className="as8-status as8-st-"+st; s.title=ST_TXT[st]; }
it(14,"Character status",()=>{ if(!current) return; toast(current.short+" is "+ST_TXT[statusOf(current)]); },{chat:true});

/* ---------- 21 · silence mode / 25 · pause while typing ---------- */
const _sn=scheduleNudge; scheduleNudge=function(){ if(cid()&&perChat("silence",false)) return; return _sn.apply(this,arguments); };
it(21,"Silence mode (they wait for you)",()=>{ const on=!perChat("silence",false); setPerChat("silence",on); if(on) clearNudge(); toast(on?"🤫 "+current.short+" won't message first in this chat":"Silence mode off"); },{chat:true});
safe("typing pause",()=>{ const i=document.getElementById("input"); if(!i) return; let t=null; i.addEventListener("input",()=>{ bumpActivity(); clearNudge(); clearTimeout(t); if(i.value.length>40&&current){ const ty=document.getElementById("typing"); if(ty&&!ty.classList.contains("on")){ toast("✍️ "+current.short+" is waiting while you write"); } } t=setTimeout(()=>{ if(!i.value) scheduleNudge(); },4000); }); });
it(25,"Pause replies while you write",()=>toast("While you type, they stop nudging and wait for you"));

/* ---------- 22 · disappearing messages ---------- */
function purgeOld(id){ if(!S.get("vanish_"+id,false)) return; const cut=Date.now()-864e5; const a=histGet(id); const b=a.filter(e=>(e.ts||0)>=cut); if(b.length!==a.length) histSet(id,b); }
it(22,"Disappearing messages (24h)",()=>{ const id=cid(); const on=!S.get("vanish_"+id,false); S.set("vanish_"+id,on); toast(on?"⏳ New and old messages vanish after a day":"Disappearing messages off"); },{chat:true});

/* ---------- 23 · spoilers ---------- */
it(23,"Spoiler tags",()=>{ const i=document.getElementById("input"); i.value=i.value+"||secret||"; i.focus(); toast("Wrap words in ||double bars|| to hide them until tapped"); },{chat:true});

/* ---------- reply shaping (24, 28, 31, 32, 34, 35, 36, 41, 42, 43, 48) ---------- */
const NG_SLANG=new Set(["wahala","abeg","omo","sha","jare","ehen","o","oya","chai"]);
const SLANG=["fr","ngl","lol","bruh","no cap","lowkey","highkey","bestie","vibes","sus","deadass"];
let lastSent="", whisperNext=false, interrupted=false;
document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer"){ lastSent=(document.getElementById("input").value||"").trim(); const ty=document.getElementById("typing"); if(ty&&ty.classList.contains("on")&&!S.get("queue",false)) interrupted=true; } },true);
const _reply=reply;
reply=function(text){ let s=_reply.apply(this,arguments);
  try{ if(!current||groupMembers) return s; const c=current, t=String(text||""), id=c.id;
    const tag=(s.match(/^(\[[^\]]+\]\s*)/)||[""])[0]; let body=s.slice(tag.length);
    /* 32 · declines a no-go topic */
    const nogo=S.get("nogo_"+id,[]); const hit=nogo.find(w=>w&&new RegExp("\\b"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i").test(t));
    if(hit){ const alt=["what you ate today","a song stuck in your head","your plans this week","something that made you laugh"][A.hash(t)%4]; return "[gentle] I'd rather not get into "+hit+". Can we talk about "+alt+" instead?"; }
    /* 28 · clarifying question */
    if(S.get("clarify",true)&&t.split(/\s+/).length<=3&&!/\?/.test(t)&&/^(it|that|this|yeah|maybe|idk|hmm|so|well|ok)\b/i.test(t)&&Math.random()<.5){ return "[curious] Wait, before I answer: do you mean right now, or in general?"; }
    /* 31 · honesty slider */
    const hon=S.get("honest_"+id,50);
    if(hon>=75&&Math.random()<.5) body="Honestly? "+body.replace(/^(maybe|perhaps)\s+/i,""); else if(hon<=25&&Math.random()<.5) body=body.replace(/[.!]$/,"")+", if that's okay to say.";
    /* 24 · follows your slang */
    const used=SLANG.filter(w=>new RegExp("\\b"+w+"\\b","i").test(t)); if(used.length){ const sl=S.get("slang",[]).filter(w=>!NG_SLANG.has(String(w).toLowerCase())); used.forEach(w=>{ if(!sl.includes(w)) sl.push(w); }); S.set("slang",sl.slice(-12)); }
    const sl=S.get("slang",[]); if(sl.length&&Math.random()<.22){ const w=sl[A.hash(body)%sl.length]; body=body.replace(/[.!]?$/,", "+w+"."); }
    /* 41 · nickname */
    const nick=S.get("nick_"+id,""); if(nick&&Math.random()<.35&&!body.includes(nick)) body=body.replace(/^/,nick+", ");
    /* 42 · chat goal */
    const goal=S.get("goal_"+id,""); if(goal&&Math.random()<.4){ body+=" "+({vent:"Let it all out, I'm not going anywhere.",plan:"What's the first small step?",flirt:"You're making it hard to focus, you know.",study:"Quick check: can you explain that part back to me?"})[goal]; }
    /* 48 · contradictions */
    const snap=S.get("factsnap",{}); ["from","name","job"].forEach(k=>{ const v=A.factOf?A.factOf(k):""; if(v&&snap[k]&&snap[k]!==v&&!S.get("contraOff",false)){ body="Wait, didn't you tell me "+({from:"you're from ",name:"your name is ",job:"you work as "})[k]+snap[k]+"? Now it's "+v+"? I'll go with "+v+". "+body; } if(v) snap[k]=v; }); S.set("factsnap",snap);
    /* 36 · inner thought */
    if(S.get("thoughts",true)&&Math.random()<.14){ body+=" 💭("+["I hope that didn't sound weird.","I like talking to them more than I admit.","Don't smile too much. Too late.","They always notice the small things.","I should ask about their day properly."][A.hash(body+Date.now())%5]+")"; }
    /* 35 · whisper */
    if(whisperNext){ whisperNext=false; body="*whispers back* "+body.toLowerCase(); }
    /* 34 + 43 · sign-off and one last question */
    if(isBye(t)){ const so=S.get("signoff_"+id,""); if(so) body+=" "+so; const k="lastq_"+id+"_"+dayStr(); if(!S.get(k,false)){ S.set(k,true); body+=" Oh, one last question before you go: what was the best part of your day?"; } }
    s=tag+body;
  }catch(e){ console.error("[u8 reply]",e); }
  return s; };
it(24,"Follows your slang",()=>{ const sl=S.get("slang",[]).filter(w=>!NG_SLANG.has(String(w).toLowerCase())); toast(sl.length?"Picked up: "+sl.join(", "):"Use your own slang (ngl, bruh, vibes…) and they'll start using it"); });
it(28,"Clarifying questions on/off",()=>{ const on=!S.get("clarify",true); S.set("clarify",on); toast(on?"They'll ask when you're vague":"No clarifying questions"); });
it(31,"Honesty slider",()=>{ const id=cid(); const b=sheet("u8-hon","Honesty","From gentle to blunt, for "+current.short+"."); const r=el("input",{type:"range",min:"0",max:"100",step:"5",style:"width:100%"}); r.value=S.get("honest_"+id,50); const lab=el("p",{class:"as-note"}); const sync=()=>{ lab.textContent=r.value<34?"Gentle":r.value>66?"Blunt":"Balanced"; S.set("honest_"+id,Number(r.value)); }; r.oninput=sync; sync(); b.appendChild(r); b.appendChild(lab); openSheet("u8-hon"); },{chat:true});
it(32,"Topics they'll decline",()=>{ const id=cid(); X.askText("No-go topics","Comma-separated. "+current.short+" will politely change the subject.","e.g. politics, my ex",S.get("nogo_"+id,[]).join(", "),v=>{ S.set("nogo_"+id,v.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).slice(0,12)); toast("Saved"); }); },{chat:true});
it(34,"Custom sign-off line",()=>{ const id=cid(); X.askText("Sign-off line","What "+current.short+" says when you say bye.","e.g. Sleep well, star.",S.get("signoff_"+id,""),v=>{ S.set("signoff_"+id,v.slice(0,80)); toast("Saved"); }); },{chat:true});
it(35,"Whisper aside",()=>{ whisperNext=true; const i=document.getElementById("input"); if(!/^🤫/.test(i.value)) i.value="🤫 "+i.value; i.focus(); toast("Whisper mode for your next message"); },{chat:true});
it(36,"Inner thoughts on/off",()=>{ const on=!S.get("thoughts",true); S.set("thoughts",on); toast(on?"💭 They'll sometimes share inner thoughts":"Inner thoughts off"); });
it(41,"Nickname they call you",()=>{ const id=cid(); X.askText("Your nickname","What should "+current.short+" call you?","e.g. Nene",S.get("nick_"+id,""),v=>{ S.set("nick_"+id,v.slice(0,24)); toast(v?"They'll call you "+v:"Nickname cleared"); paintGoal(); }); },{chat:true});
function paintGoal(){ const n=document.getElementById("chat-name"); if(!n||!current||groupMembers) return; let g=document.getElementById("u8-goal"); const v=S.get("goal_"+current.id,""); if(!v){ if(g) g.remove(); return; } if(!g){ g=el("span",{id:"u8-goal",class:"as8-goal"}); n.appendChild(g); } g.textContent={vent:"🫂 vent",plan:"🗒 plan",flirt:"💗 flirt",study:"📚 study"}[v]; }
it(42,"Set a chat goal",()=>{ const id=cid(); X.choose("Chat goal","They'll lean into it.",[["🫂 Vent","Just listen","vent"],["🗒 Plan","Make a plan","plan"],["💗 Flirt","Playful","flirt"],["📚 Study","Quiz me","study"],["No goal","","" ]],v=>{ S.set("goal_"+id,v); paintGoal(); toast(v?"Goal set":"Goal cleared"); }); },{chat:true});
it(43,"One last question when you leave",()=>toast("Say bye or goodnight and they'll ask one last question (once a day)"));
it(48,"Notices contradictions on/off",()=>{ const off=!S.get("contraOff",false); S.set("contraOff",off); toast(off?"They won't point out contradictions":"They'll gently point out contradictions"); });

/* ---------- 26 · queue several messages / 49 · interrupt ---------- */
let queue=[], qT=null;
document.addEventListener("submit",e=>{ if(!e.target||e.target.id!=="composer"||!current||groupMembers||!S.get("queue",false)) return;
  const i=document.getElementById("input"); const t=i.value.trim(); if(!t) return; e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
  addMsg(t,"me"); i.value=""; queue.push(t); bumpActivity(); clearNudge(); clearTimeout(qT);
  const ty=document.getElementById("typing"); showTyping(false);
  qT=setTimeout(()=>{ const all=queue.join(". "); queue=[]; const c=current; if(!c) return; lastUserMsg=all; setMood(detectEmotion(all)); addAff(c.id,4+Math.min(4,all.length/80|0)); touchChat(c.id,all); showTyping(true);
    setTimeout(()=>{ Promise.resolve(localizeReply(reply(all),replyLang(all),all)).then(l=>{ if(current!==c) return; showTyping(false); lastBot=l; addMsg(l,"them"); touchChat(c.id,l); maybeAutoVoice(l); scheduleNudge(); }); },700); },2600);
},true);
it(26,"Wait for all my messages",()=>{ const on=!S.get("queue",false); S.set("queue",on); toast(on?"They'll wait until you stop sending, then answer everything":"They'll answer each message"); });
const _am=addMsg;
addMsg=function(text,who,html,opts){ if(who==="them"&&!(opts&&opts.restore)&&undoSuppress>Date.now()){ undoSuppress=0; showTyping(false); return; }
  if(who==="them"&&interrupted&&typeof text==="string"&&!html&&!(opts&&opts.restore)){ interrupted=false; const first=text.split(/(?<=[.!?…])\s+/)[0]; if(first&&first.length<text.length) text=first.replace(/[.!?…]$/,"")+"— oh, sorry. Go on, you first."; }
  return _am.call(this,text,who,html,opts); };
it(49,"Interrupt mid-reply",()=>toast("Send while they're typing and they'll stop and let you talk"));

/* ---------- 33 · undo send (5s) ---------- */
let undoSuppress=0;
A.decor(b=>{ if(!b.classList.contains("me")||!b.dataset.mid||!X.inChat()||b.dataset.restore) return; if(Date.now()-Number(b.dataset.ts||0)>1500) return;
  let u=document.getElementById("u8-undo"); if(u) u.remove(); u=el("div",{class:"as8-undo",id:"u8-undo",role:"status"},"<span>Sent</span>"); const btn=el("button",{type:"button"},"Undo"); u.appendChild(btn); document.body.appendChild(u);
  const tm=setTimeout(()=>u.remove(),5000);
  btn.onclick=()=>{ clearTimeout(tm); u.remove(); const mid=b.dataset.mid; b.remove(); if(current&&!groupMembers){ const a=histGet(current.id).filter(e=>e.m!==mid); histSet(current.id,a); } undoSuppress=Date.now()+4000; showTyping(false); const i=document.getElementById("input"); i.value=b.dataset.raw||""; toast("Unsent"); };
});
it(33,"Undo send (5 seconds)",()=>toast("After you send, tap Undo within 5 seconds"));

/* ---------- 1 · summarize / 19 topic search / 20 weekly recap / 38 catch-up ---------- */
function summarize(id){ const h=histGet(id); if(!h.length) return []; const c=byId(id); const out=[]; const mine=h.filter(e=>e.w==="me").map(e=>X.plain(e.t)); const theirs=h.filter(e=>e.w==="them").map(e=>X.plain(e.t));
  const tp={}; mine.concat(theirs).forEach(t=>topicsOf(t).forEach(k=>tp[k]=(tp[k]||0)+1)); const top=Object.keys(tp).sort((a,b)=>tp[b]-tp[a]).slice(0,3);
  out.push(h.length+" messages since "+new Date(h[0].ts||Date.now()).toLocaleDateString());
  if(top.length) out.push("You mostly talked about "+top.join(", ")+".");
  const qs=mine.filter(t=>/\?/.test(t)).slice(-2); qs.forEach(q=>out.push("You asked: “"+q.slice(0,80)+"”"));
  const feel=mine.map(t=>(t.match(TOPICS.feelings)||[])[0]).filter(Boolean); if(feel.length) out.push("You mentioned feeling "+[...new Set(feel)].slice(-3).join(", ")+".");
  const freq={}; mine.forEach(t=>words(t).forEach(w=>freq[w]=(freq[w]||0)+1)); const kw=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,5); if(kw.length) out.push("Key words: "+kw.join(", ")+".");
  if(theirs.length) out.push((c?c.short:"They")+" last said: “"+theirs[theirs.length-1].slice(0,90)+"”");
  return out; }
it(1,"Summarize this chat",()=>{ const b=summarize(cid()); X.card("<h4>📝 Chat summary</h4><ul>"+(b.length?b.map(x=>"<li>"+esc(x)+"</li>").join(""):"<li>Not much to summarize yet.</li>")+"</ul>"); },{chat:true});
it(19,"Search chats by topic",()=>{ const b=sheet("u8-topic","Search by topic","Finds conversations about a topic, even without the exact word."); const chips=el("div",{class:"as-chips"}); const res=el("div",{class:"as-list"});
  Object.keys(TOPICS).forEach(k=>{ const x=el("button",{type:"button",class:"as-chip"},k); x.onclick=()=>{ chips.querySelectorAll(".as-chip").forEach(y=>y.classList.remove("on")); x.classList.add("on"); res.innerHTML="";
    (store.get("chats",[])||[]).forEach(ch=>{ const c=byId(ch.id); if(!c) return; const hits=histGet(ch.id).filter(e=>TOPICS[k].test(e.t||"")); if(!hits.length) return; res.appendChild(A.charItem(c,hits.length+" · “"+X.plain(hits[hits.length-1].t).slice(0,60)+"”",()=>{ closeSheet("u8-topic"); openChat(c.id); })); });
    if(!res.children.length) res.innerHTML='<p class="as-note">No chats about '+k+' yet.</p>'; }; chips.appendChild(x); }); b.appendChild(chips); b.appendChild(res); openSheet("u8-topic"); });
it(20,"Weekly recap",()=>{ const wk=Date.now()-7*864e5; let total=0; const per=[]; const tp={}; (store.get("chats",[])||[]).forEach(ch=>{ const h=histGet(ch.id).filter(e=>(e.ts||0)>=wk); if(!h.length) return; total+=h.length; per.push([ch.id,h.length]); h.forEach(e=>topicsOf(e.t||"").forEach(k=>tp[k]=(tp[k]||0)+1)); });
  per.sort((a,b)=>b[1]-a[1]); const b=sheet("u8-week","📅 Your week",total+" messages in the last 7 days."); const top=Object.keys(tp).sort((a,b)=>tp[b]-tp[a]).slice(0,4);
  b.appendChild(el("p",{class:"as-note"},top.length?"Top topics: "+top.join(", "):"Chat more to see your topics."));
  const w=el("div",{class:"as-list"}); per.slice(0,8).forEach(([id,n])=>{ const c=byId(id); if(c) w.appendChild(A.charItem(c,n+" messages this week",()=>{ closeSheet("u8-week"); openChat(id); })); }); b.appendChild(w); openSheet("u8-week"); });
function catchUp(id){ const h=histGet(id); if(h.length<2) return; const last=h[h.length-1].ts||0; const gap=Date.now()-last; if(gap<12*3600e3) return; const k="cu_"+id+"_"+dayStr(); if(S.get(k,false)) return; S.set(k,true);
  const c=byId(id); const days=Math.floor(gap/864e5); const away=days>=1?days+" day"+(days>1?"s":""):Math.floor(gap/3600e3)+" hours";
  const acts=["finished a book they kept talking about","tried a new recipe (it went okay)","got caught in the rain","stayed up too late thinking","reorganized their room","practised their hobby every evening"];
  const b=summarize(id).slice(1,3);
  X.card("<h4>👋 While you were away ("+esc(away)+")</h4><ul><li>"+esc(c.short)+" "+esc(acts[A.hash(id+dayStr())%acts.length])+".</li>"+b.map(x=>"<li>Last time: "+esc(x)+"</li>").join("")+"</ul>"); }
it(38,"Catch-up digest",()=>{ const id=cid(); S.set("cu_"+id+"_"+dayStr(),false); const h=histGet(id); if(h.length<2) return toast("Chat a bit first"); const o=h[h.length-1].ts; h[h.length-1].ts=Math.min(o,Date.now()-13*3600e3); catchUp(id); h[h.length-1].ts=o; },{chat:true});

/* ---------- 17 · link previews / 18 · location check-ins ---------- */
it(17,"Link previews",()=>toast("Paste a link in chat and a preview card shows under it"));
const SPOTS=["the rooftop garden","Lantern Market","the old tram station","Moonwell Café","the riverside steps","Starlight Arcade","the library's top floor","the night bakery","Harbor Lighthouse","the festival grounds"];
it(18,"In-world location check-in",()=>{ const pl=(typeof PLACES!=="undefined"&&PLACES.length?PLACES.map(p=>p.emoji+" "+p.name):[]).concat(SPOTS.map(s=>"📍 "+s));
  X.choose("Check in at…","A fictional place in their world.",pl.map(p=>[p,"",p]),p=>{ addMsg("📍 Checked in at "+p.replace(/^\S+\s/,""),"me"); X.say("[excited] "+["Oh, I know that place! Save me a seat.","Wait, you're there? I'm on my way.","Take a look around and tell me what you see.","That's my favourite spot. Did you see the view?"][A.hash(p)%4]); }); },{chat:true});

/* ---------- 27 · continue (already in app) / 29 glossary / 46 footnotes ---------- */
it(27,"Continue a cut-off reply",()=>{ const b=document.getElementById("continue-btn"); if(b&&b.classList.contains("on")) b.click(); else X.say("[gentle] Where was I… right. "+(lastBot?"As I was saying, "+X.plain(lastBot).split(/[.!?]/)[0].toLowerCase()+", and there's more to it.":"Go on.")); },{chat:true});
function glossary(c){ if(!c) return []; const base=[];
  (c.tags||[]).slice(0,4).forEach(t=>base.push([t,"Something "+c.short+" cares about, part of who they are."]));
  if(c.series) base.push([c.series,"The world "+c.short+" comes from."]);
  if(c.place) base.push([c.place,"Where "+c.short+" spends most days."]);
  const r=A.seeded(c.id+"gl"); const coined=["lumen-tea","the quiet hour","starfall","the long walk","hearthday","echo-coin","driftlight","the promise knot"]; const def=["their name for the calm after a hard day","a small ritual they keep every week","a local festival in their hometown","what they call a very good friend","a lucky token people trade","their word for a daydream"];
  for(let i=0;i<3;i++) base.push([coined[Math.floor(r()*coined.length)],def[Math.floor(r()*def.length)]]);
  const seen=new Set(); return base.filter(x=>x[0]&&!seen.has(String(x[0]).toLowerCase())&&seen.add(String(x[0]).toLowerCase())); }
X.glossary=glossary;
it(29,"Their glossary",()=>{ const g=glossary(current); const b=sheet("u8-gl","📖 "+current.short+"'s glossary","Words and names they use."); g.forEach(([t,d])=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+esc(t)+'</b><small>'+esc(d)+'</small></div>'))); openSheet("u8-gl"); },{chat:true});
A.decor(b=>{ if(!b.classList.contains("them")||!current||groupMembers||!S.get("footnotes",true)) return; const raw=X.plain(b.dataset.raw||""); const g=glossary(current).filter(([t])=>t.length>3&&raw.toLowerCase().includes(String(t).toLowerCase())).slice(0,2); if(!g.length) return;
  b.appendChild(el("span",{class:"as8-fn"},g.map((x,i)=>(i?"²":"¹")+" "+esc(x[0])+": "+esc(x[1])).join("<br>"))); });
it(46,"Footnotes on lore replies on/off",()=>{ const on=!S.get("footnotes",true); S.set("footnotes",on); toast(on?"Lore words get footnotes":"Footnotes off"); });

/* ---------- 30 · cameo ---------- */
it(30,"Bring in a cameo character",()=>{ const host=current; X.pickChar("Who drops in?",c=>{ const lines=["Oh! Sorry, didn't mean to interrupt. "+host.short+" talks about you, you know.","Just passing by. Be nice to "+host.short+", okay?","Is this where everyone's hanging out? Hi!","Don't mind me. I'm just here for the snacks."]; X.card(pic(c)+'<div><b>'+esc(c.short)+' (cameo)</b><br>'+esc(lines[A.hash(c.id+host.id)%lines.length])+'</div>',"as8-cameo").style.cssText="display:flex;gap:.5rem;align-items:flex-start"; setTimeout(()=>X.say("[shy] Haha… that was "+c.short+". We know each other. Anyway, where were we?"),900); },c=>c.id!==host.id); },{chat:true});
A.css(".as8-cameo img{width:38px;height:38px;border-radius:50%;object-fit:cover;flex-shrink:0}");

/* ---------- 37 · time-skip / 45 · chapters ---------- */
it(37,"Time-skip forward",()=>{ X.choose("Skip ahead","",[["A few hours later","","hours"],["The next day","","day"],["A week later","","week"]],k=>{ X.card('<div class="as8-div">⏩ '+({hours:"A few hours later",day:"The next day",week:"A week later"})[k]+'</div>').style.cssText="background:none!important;border:0!important;align-self:center"; X.say(({hours:"[happy] Back already? Well, I made tea in the meantime.",day:"[curious] Morning! I kept thinking about what you said yesterday.",week:"[shy] It's been a whole week… I saved up so many things to tell you."})[k]); }); },{chat:true});
function paintChapters(id){ const ch=S.get("chap_"+id,[]); ch.forEach(x=>{ const t=document.querySelector('#msgs .bubble[data-mid="'+x.m+'"]'); if(t&&!(t.nextElementSibling&&t.nextElementSibling.dataset.chap===x.m)){ const d=el("div",{class:"as8-div","data-chap":x.m},"📖 "+esc(x.t)); t.after(d); } }); }
it(45,"Chapters: start a new chapter here",()=>{ const id=cid(); const last=X.bubbles().pop(); if(!last) return; X.askText("Name this chapter","Splits the chat at the latest message.","e.g. The rooftop night","",t=>{ if(!t) return; const ch=S.get("chap_"+id,[]); ch.push({m:last.dataset.mid,t:t.slice(0,40)}); S.set("chap_"+id,ch); paintChapters(id); toast("Chapter added"); }); },{chat:true});
it(45.1,"Chapters: jump to a chapter",()=>{ const id=cid(); const ch=S.get("chap_"+id,[]); if(!ch.length) return toast("No chapters yet"); X.choose("Chapters","",ch.map(x=>[x.t,"",x.m]),m=>{ const t=document.querySelector('#msgs .bubble[data-mid="'+m+'"]'); if(t) t.scrollIntoView({block:"center",behavior:"smooth"}); }); },{chat:true});

/* ---------- 39 · "what do you mean?" / 40 · rephrase ---------- */
A.msgAction("❓ What do you mean?",b=>b.dataset.w==="them",b=>{ const sel=String(window.getSelection?window.getSelection():"").trim(); const ask=w=>{ const i=document.getElementById("input"); i.value="What do you mean by “"+w+"”?"; document.getElementById("composer").requestSubmit(); };
  if(sel&&sel.length<40) return ask(sel); const ws=[...new Set(words(X.plain(b.dataset.raw||"")))].slice(0,10); if(!ws.length) return ask("that"); X.choose("Which word?","",ws.map(w=>[w,"",w]),ask); });
it(39,"Tap a word: what do you mean?",()=>toast("Long-press their message and tap ❓ What do you mean?"));
function rephrase(t,mode){ let s=t.trim(); if(mode==="soft"){ s=s.replace(/^(no)\b/i,"I'm not sure").replace(/\byou always\b/gi,"sometimes you").replace(/\byou never\b/gi,"it feels like you don't often").replace(/\bstop\b/gi,"could you maybe stop").replace(/!+/g,"."); if(!/please|maybe|could/i.test(s)) s="Maybe "+s.charAt(0).toLowerCase()+s.slice(1); if(!/[.?]$/.test(s)) s+="?"; return s+" 🙂"; }
  s=s.replace(/\b(maybe|perhaps|kind of|sort of|i think|i guess|just)\b\s*/gi,"").replace(/\?$/,".").replace(/\s+/g," ").trim(); s=s.charAt(0).toUpperCase()+s.slice(1); return s.replace(/\.?$/,"."); }
function openRephrase(){ const i=document.getElementById("input"); const t=i.value.trim(); if(!t) return toast("Type a draft first"); X.choose("Rephrase your draft","Tap one to use it.",[["Softer: "+rephrase(t,"soft"),"","soft"],["Firmer: "+rephrase(t,"firm"),"","firm"],["Keep mine","",""]],m=>{ if(m){ i.value=rephrase(t,m); i.focus(); } }); }
it(40,"Softer or firmer rephrase",openRephrase,{chat:true});

/* ---------- 44 · bookmarks / 50 · remember this ---------- */
A.msgAction("🔖 Bookmark",b=>!!b.dataset.mid,b=>{ const t=X.plain(b.dataset.raw||b.textContent).slice(0,200); X.askText("Bookmark title","","e.g. When they laughed","",title=>{ const bm=S.get("bm",[]); bm.push({id:current.id,m:b.dataset.mid,title:title||t.slice(0,30),t,ts:Date.now()}); S.set("bm",bm.slice(-200)); toast("🔖 Bookmarked"); }); });
it(44,"Bookmarks",()=>{ const bm=S.get("bm",[]); const b=sheet("u8-bm","🔖 Bookmarks",bm.length?"Your titled moments.":"Long-press a message and tap 🔖 Bookmark."); const w=el("div",{class:"as-list"}); bm.slice().reverse().forEach(x=>{ const c=byId(x.id); if(!c) return; w.appendChild(A.charItem(c,x.title+" — “"+x.t.slice(0,50)+"”",()=>{ closeSheet("u8-bm"); openChat(c.id); setTimeout(()=>{ const t=document.querySelector('#msgs .bubble[data-mid="'+x.m+'"]'); if(t) t.scrollIntoView({block:"center"}); },900); })); }); b.appendChild(w); openSheet("u8-bm"); });
A.msgAction("🧠 Remember this",b=>!!(b.dataset.raw||b.textContent)&&!groupMembers,b=>{ const t=X.plain(b.dataset.raw||b.textContent).slice(0,160); const a=bookGet(); if(!a.some(x=>x.t===t)){ a.push({t,at:Date.now()}); bookSet(a); } toast("🧠 "+current.short+" will remember that"); });
it(50,"“Remember this” button",()=>{ if(typeof openMemoryBook==="function") openMemoryBook(); toast("Long-press any message and tap 🧠 Remember this"); },{chat:true});

/* ---------- 47 · export thread as a PDF letter ---------- */
it(47,"Export this chat as a PDF letter",()=>{ const c=current, h=histGet(c.id); if(!h.length) return toast("Nothing to export yet");
  const body=h.map(e=>'<p class="'+e.w+'"><b>'+(e.w==="me"?"You":esc(c.short))+'</b> <small>'+new Date(e.ts||0).toLocaleString()+'</small><br>'+esc(X.plain(e.t))+'</p>').join("");
  const html='<!doctype html><html><head><meta charset="utf-8"><title>Letters with '+esc(c.short)+'</title><style>body{font-family:Georgia,serif;max-width:640px;margin:40px auto;color:#222;line-height:1.55}h1{font-weight:400;border-bottom:1px solid #ccc;padding-bottom:8px}p{margin:0 0 14px}p.me{padding-left:28px;color:#334}small{color:#888}</style></head><body><h1>Letters with '+esc(c.short)+'</h1>'+body+'<p style="margin-top:30px;color:#888">Exported from AnimeSoul · '+new Date().toLocaleDateString()+'</p></body></html>';
  const f=document.createElement("iframe"); f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  setTimeout(()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(_){ dl("animesoul-"+c.short+".html",new Blob([html],{type:"text/html"})); } setTimeout(()=>f.remove(),4000); },300); toast("Choose “Save as PDF” in the print dialog"); },{chat:true});

/* ---------- after a chat opens ---------- */
function afterOpen(id){ if(!current||current.id!==id||groupMembers) return;
  purgeOld(id); paintPinbar(); paintStatus(); paintGoal(); paintChapters(id);
  const d=S.get("drafts",{})[id]; const i=document.getElementById("input"); if(d&&i&&!i.value){ i.value=d; toast("✏️ Draft restored"); }
  setTimeout(()=>safe("catchup",()=>catchUp(id)),900); }

/* paperclip menu shortcuts (no chips row comes back) */
safe("attach",()=>{ const add=()=>{ const m=document.getElementById("attach-menu"); if(!m||m.querySelector("[data-act=u8-tools]")) return; const more=m.querySelector("[data-act=more]");
  [["u8-whisper","🤫 Whisper",()=>X.sections.find(s=>s.key===K).items.find(x=>x.n===35).run()],["u8-rephrase","✍️ Rephrase draft",openRephrase],["u8-sched","⏰ Schedule message",()=>X.sections.find(s=>s.key===K).items.find(x=>x.n===5).run()],["u8-tools","✨ New tools",()=>X.openHub()]].forEach(([a,t,fn])=>{ const b=el("button",{type:"button",role:"menuitem","data-act":a},t); b.addEventListener("click",()=>setTimeout(()=>safe(a,fn),0)); m.insertBefore(b,more); }); };
  add(); setTimeout(add,1500); });

A.whatsNew(["💬 Chat tools: pin, star, bookmark, forward, schedule, remind, PIN-lock, folders, archive, mute, summaries, spoilers, undo send and more (✨ New tools)"],"u8s1");
})();
