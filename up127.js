/* AnimeSoul 1.2.7 · UX, performance, caching and reliability updates (no voice, payment or database changes) */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const safe=(n,f)=>{ try{ f() }catch(e){ try{ console.warn("as127 "+n, e) }catch(_){} } };
const say=m=>{ try{ if(typeof toast==="function") toast(m) }catch(_){} };
const typing=el=>el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.tagName==="SELECT"||el.isContentEditable);

safe("css",()=>{ const st=document.createElement("style"); st.textContent=
  "#as-jump{position:absolute;right:1rem;bottom:4.6rem;z-index:6;display:none;align-items:center;gap:.35rem;border:1px solid var(--line,rgba(255,255,255,.15));background:rgba(20,16,32,.92);color:#fff;border-radius:999px;padding:.45rem .8rem;font:inherit;font-size:.78rem;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}"+
  "#as-jump.on{display:inline-flex}#as-jump b{background:#ff4d8d;border-radius:999px;padding:0 .4rem;font-size:.7rem;min-width:1.1rem;text-align:center}#as-jump b:empty{display:none}"+
  "#as-jump:focus-visible{outline:3px solid #fff;outline-offset:2px}html.as-tv #as-jump{font-size:1rem;padding:.7rem 1.1rem;bottom:6rem}"+
  "#as-count{position:absolute;right:4.2rem;bottom:3.7rem;z-index:6;font-size:.68rem;color:var(--muted,#aaa);background:rgba(0,0,0,.45);padding:.1rem .45rem;border-radius:999px;pointer-events:none;display:none}#as-count.on{display:block}#as-count.max{color:#ff8fb3}"+
  "#as-upd{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:9999;display:flex;gap:.6rem;align-items:center;background:#1f1a33;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:.5rem .6rem .5rem 1rem;font-size:.82rem;box-shadow:0 8px 24px rgba(0,0,0,.4)}"+
  "#as-upd button{font:inherit;border:0;border-radius:999px;padding:.35rem .8rem;cursor:pointer;background:#ff4d8d;color:#fff}#as-upd button.x{background:transparent;color:#aaa;padding:.35rem .5rem}"+
  "img.as-fb{object-fit:cover;background:#2a2340}"+
  "html.as-hidden *,html.as-hidden *::before,html.as-hidden *::after{animation-play-state:paused!important}";
  document.head.appendChild(st); });

/* 2 · "Jump to latest" button with a count of new messages that arrived while you were reading back */
let unseen=0, jumpBtn=null;
function paintJump(){ if(!jumpBtn) return; const m=$("#msgs"); const up=m&&m.dataset.asUp==="1"; jumpBtn.classList.toggle("on",!!up); jumpBtn.querySelector("b").textContent=unseen?String(unseen>99?"99+":unseen):""; jumpBtn.setAttribute("aria-label",unseen?("Jump to latest, "+unseen+" new"):"Jump to latest"); }
window.asNewBelow=function(n){ if(n===0) unseen=0; else unseen++; paintJump(); };
safe("jump",()=>{ const m=$("#msgs"), ui=m&&m.parentElement; if(!m||!ui) return;
  jumpBtn=document.createElement("button"); jumpBtn.type="button"; jumpBtn.id="as-jump"; jumpBtn.innerHTML="↓ Latest <b></b>";
  jumpBtn.onclick=()=>{ m.scrollTop=m.scrollHeight; delete m.dataset.asUp; unseen=0; paintJump(); const i=$("#input"); if(i&&!document.documentElement.classList.contains("as-tv")) try{ i.focus({preventScroll:true}) }catch(_){} };
  ui.appendChild(jumpBtn);
  let raf=0; m.addEventListener("scroll",()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; const away=m.scrollHeight-m.scrollTop-m.clientHeight;
    if(away>160) m.dataset.asUp="1"; else { delete m.dataset.asUp; unseen=0; } paintJump(); }); },{passive:true});
});

/* 3 · press Up in an empty message box to bring back your last message to fix and resend (keyboard only, not TV remotes) */
safe("recall",()=>{ const i=$("#input"); if(!i) return; let last="";
  document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer"){ const t=i.value.trim(); if(t) last=t; } },true);
  i.addEventListener("keydown",e=>{ if(e.key!=="ArrowUp"||i.value||!last||e.isComposing||document.documentElement.classList.contains("as-tv")) return;
    e.preventDefault(); e.stopPropagation(); i.value=last; i.dispatchEvent(new Event("input",{bubbles:true})); try{ i.setSelectionRange(last.length,last.length) }catch(_){} }); });

/* 5 · character counter appears as you get close to the 400-character limit */
safe("counter",()=>{ const i=$("#input"), m=$("#msgs"); if(!i||!m) return; const max=+i.getAttribute("maxlength")||400;
  const c=document.createElement("div"); c.id="as-count"; c.setAttribute("aria-live","polite"); m.parentElement.appendChild(c);
  const paint=()=>{ const n=i.value.length; const on=n>=max-80; c.classList.toggle("on",on); c.classList.toggle("max",n>=max); if(on) c.textContent=n+"/"+max; };
  i.addEventListener("input",paint); document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer") setTimeout(paint,0) }); });

/* 6 · "/" or Ctrl/Cmd+K opens character search on a keyboard · 7 · Enter in search opens the top result */
safe("keys",()=>{ document.addEventListener("keydown",e=>{
    const k=e.key; const combo=(e.ctrlKey||e.metaKey)&&(k==="k"||k==="K");
    if((k==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!typing(e.target))||combo){
      const s=$("#search"); if(s&&s.classList.contains("on")){ const q=$("#search-q"); if(q){ e.preventDefault(); q.focus(); q.select(); } return; }
      if($("#chat")&&$("#chat").classList.contains("on")&&!combo) return;
      if(document.querySelector(".sheet.on")) return;
      const b=$("#open-search"); if(b){ e.preventDefault(); b.click(); } } });
  const q=$("#search-q"); if(q) q.addEventListener("keydown",e=>{ if(e.key!=="Enter"||e.isComposing) return; e.preventDefault();
    const go=()=>{ const first=document.querySelector("#search-results .chat-item"); if(first) first.click(); };
    if(typeof runSearch==="function"){ try{ runSearch() }catch(_){} } go(); }); });

/* 8 · translated replies are remembered between visits, so repeats load instantly and use no data */
safe("txcache",()=>{ if(typeof _asTxCache!=="object"||!_asTxCache||typeof store!=="object") return;
  const saved=store.get("txCache",null); if(saved&&typeof saved==="object"&&!Array.isArray(saved)) Object.keys(saved).forEach(k=>{ if(typeof saved[k]==="string"&&!(k in _asTxCache)) _asTxCache[k]=saved[k]; });
  let lastN=Object.keys(_asTxCache).length;
  const save=()=>{ const keys=Object.keys(_asTxCache); if(keys.length===lastN) return; lastN=keys.length; const out={}; keys.slice(-400).forEach(k=>{ const v=_asTxCache[k]; if(typeof v==="string"&&v.length<1200) out[k]=v; }); store.set("txCache",out); };
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) save(); }); window.addEventListener("pagehide",save); setInterval(save,60000); });

/* 10 · ask the browser to keep your chats safe from automatic storage cleanup */
safe("persist",()=>{ const ns=navigator.storage; if(!ns||!ns.persist||!ns.persisted||typeof store!=="object") return;
  const tryIt=()=>{ if(store.get("persistAsked",false)) return; const chats=store.get("chats",[]); if(!Array.isArray(chats)||!chats.length) return;
    store.set("persistAsked",true); ns.persisted().then(p=>p||ns.persist()).catch(()=>{}); };
  setTimeout(tryIt,8000); document.addEventListener("submit",e=>{ if(e.target&&e.target.id==="composer") setTimeout(tryIt,1500) }); });

/* 11 · broken pictures fall back to a clean placeholder instead of a broken-image icon */
safe("imgfb",()=>{ const ph=t=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d8d"/><stop offset="1" stop-color="#6d4aff"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><text x="50" y="62" font-family="sans-serif" font-size="40" font-weight="700" fill="#fff" text-anchor="middle">'+t+'</text></svg>');
  document.addEventListener("error",e=>{ const im=e.target; if(!im||im.tagName!=="IMG"||im.dataset.asFb) return;
    if(im.hasAttribute("onerror")||im.dataset.fb) return; /* the app already handles these */
    im.dataset.asFb="1"; const t=String(im.alt||"").trim().charAt(0).toUpperCase().replace(/[<>&"']/g,"")||"✦"; im.classList.add("as-fb"); im.src=ph(t); },true); });

/* 14 · pictures decode off the main thread and off-screen ones load only when needed */
safe("imgdecode",()=>{ const fix=im=>{ if(!im.hasAttribute("decoding")) im.decoding="async"; };
  document.querySelectorAll("img").forEach(fix);
  new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType!==1) continue; if(n.tagName==="IMG") fix(n); else if(n.querySelectorAll) n.querySelectorAll("img:not([decoding])").forEach(fix); } }).observe(document.body,{childList:true,subtree:true});
  const lazy=im=>{ if(!im.hasAttribute("loading")&&!im.hasAttribute("fetchpriority")) im.loading="lazy"; };
  document.querySelectorAll(".scroll img,#search-results img,.sheet img").forEach(lazy); });

/* 15 · animations pause while the app is in the background to save battery */
safe("hidden",()=>{ const t=()=>document.documentElement.classList.toggle("as-hidden",document.hidden); document.addEventListener("visibilitychange",t); t(); });

/* 19 · when a new version installs while the app is open, offer a one-tap refresh instead of mixing old and new */
safe("update",()=>{ const sw=navigator.serviceWorker; if(!sw||!sw.controller) return; let shown=false;
  sw.addEventListener("controllerchange",()=>{ if(shown) return; shown=true;
    const b=document.createElement("div"); b.id="as-upd"; b.setAttribute("role","status"); b.innerHTML='<span>A new version of AnimeSoul is ready</span><button type="button">Refresh</button><button type="button" class="x" aria-label="Later">✕</button>';
    const [go,later]=b.querySelectorAll("button"); go.onclick=()=>location.reload(); later.onclick=()=>b.remove(); document.body.appendChild(b); }); });
})();
