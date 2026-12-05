/* AnimeSoul · 800 updates · Section 5: Visuals & art (items 201–250).
   Portrait effects, weather and light, filters, stickers, collages and art tools. All drawn on-device. */
(function(){
"use strict";
const X=window.AS800, A=window.AS100; if(!X||window.__U8S5) return; window.__U8S5=true;
const {S,el,safe,sheet}=X; const K="visual"; const W=window;
X.section(K,"🎨","Visuals & art");
const it=(n,label,run,o)=>X.item(K,n,label,run,o);
const bg=()=>document.getElementById("chat-bg");
const lvl=c=>{ try{ return aff(c.id).lvl||1; }catch(_){ return 1; } };
const pcfg=()=>current?S.get("vis_"+current.id,{}):{};
const setP=(k,v)=>{ if(!current) return; const o=S.get("vis_"+current.id,{}); o[k]=v; S.set("vis_"+current.id,o); const tl=S.get("vtl_"+current.id,[]); tl.push({k,v,ts:Date.now()}); S.set("vtl_"+current.id,tl.slice(-40)); paint(); };
A.css(`
#chat{overflow:hidden}
#chat-bg{transition:transform .6s ease,filter .8s ease}
#chat-bg.u8-cam-close{transform:scale(1.35) translateY(6%)}#chat-bg.u8-cam-wide{transform:scale(.92)}
#chat-bg img{filter:var(--u8f,none);transition:filter 1.2s ease}
.u8-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
.u8-tod{position:absolute;inset:0;mix-blend-mode:soft-light}
.u8-grade{position:absolute;inset:0;mix-blend-mode:color;opacity:.18;transition:background 1s}
.u8-ov{position:absolute;pointer-events:none;transition:opacity .6s}
.u8-blush{left:34%;top:27%;width:32%;height:6%;background:radial-gradient(ellipse at 20% 50%,#ff6b9a88,transparent 40%),radial-gradient(ellipse at 80% 50%,#ff6b9a88,transparent 40%);opacity:0}
.u8-sweat{right:30%;top:16%;font-size:1.8rem;opacity:0}.u8-tear{left:40%;top:28%;font-size:1.3rem;opacity:0}
@keyframes u8tear{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(60px);opacity:0}}
.u8-m-shy .u8-blush,.u8-m-flirty .u8-blush{opacity:1}.u8-m-scared .u8-sweat{opacity:1}.u8-m-sad .u8-tear{opacity:1;animation:u8tear 2.4s ease-in infinite}
.u8-m-happy #chat-bg img{animation:u8bob 2.2s ease-in-out infinite}.u8-m-excited #chat-bg img{animation:u8bob 1s ease-in-out infinite}.u8-m-angry #chat-bg img{animation:u8shake .5s ease-in-out 3}.u8-m-curious #chat-bg img{animation:u8tilt 3s ease-in-out infinite}
@keyframes u8bob{50%{transform:translateY(-1.2%) scale(1.01)}}@keyframes u8shake{25%{transform:translateX(-1%)}75%{transform:translateX(1%)}}@keyframes u8tilt{50%{transform:rotate(1.2deg) scale(1.02)}}
.u8-idle1 #chat-bg img{animation:u8bob 3.5s ease-in-out infinite}.u8-idle2 #chat-bg img{animation:u8tilt 4s ease-in-out infinite}.u8-idle3 #chat-bg img{animation:u8breathe 5s ease-in-out infinite}
@keyframes u8breathe{50%{transform:scale(1.04)}}
.u8-clip #chat-bg img{animation:u8kb 18s ease-in-out infinite alternate!important}
@keyframes u8kb{0%{transform:scale(1.05) translate(0,0)}50%{transform:scale(1.18) translate(-3%,2%)}100%{transform:scale(1.1) translate(3%,-1%)}}
.u8-p{position:absolute;top:-10px;border-radius:50%;pointer-events:none}
.u8-rain .u8-p{width:1px;height:16px;border-radius:0;background:linear-gradient(transparent,#bfe3ffcc);animation:u8fall linear infinite}
.u8-dust .u8-p{width:3px;height:3px;background:#f5deb3aa;animation:u8drift linear infinite}
.u8-glow .u8-p{width:6px;height:6px;background:#fff6a8;box-shadow:0 0 10px #fff6a8;animation:u8float ease-in-out infinite}
.u8-snow .u8-p{width:5px;height:5px;background:#fff;animation:u8fall linear infinite}
@keyframes u8fall{to{transform:translateY(110vh)}}@keyframes u8drift{to{transform:translate(40px,110vh)}}@keyframes u8float{0%{transform:translateY(100vh)}100%{transform:translateY(-10vh)}}
.u8-glass{position:absolute;inset:0;background:radial-gradient(circle at 20% 30%,#ffffff22 0 3px,transparent 4px),radial-gradient(circle at 70% 60%,#ffffff1c 0 4px,transparent 5px),radial-gradient(circle at 45% 80%,#ffffff22 0 2px,transparent 3px);background-size:90px 120px,130px 150px,70px 90px;animation:u8glass 6s linear infinite}
@keyframes u8glass{to{background-position:0 120px,0 150px,0 90px}}
.u8-fog{position:absolute;inset:0;backdrop-filter:blur(3px);background:linear-gradient(#ffffff14,#ffffff08)}
.u8-grain{position:absolute;inset:-50%;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='.35'/></svg>");animation:u8gr .4s steps(3) infinite;mix-blend-mode:overlay}
@keyframes u8gr{50%{transform:translate(3%,-2%)}}
.u8-vhs{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#0000 0 2px,#0003 2px 3px);mix-blend-mode:multiply}
.u8-candle{position:absolute;inset:0;background:radial-gradient(circle at 80% 85%,#ffb34766,transparent 45%);animation:u8flick 1.6s infinite}
@keyframes u8flick{0%,100%{opacity:.8}40%{opacity:1}60%{opacity:.6}}
.u8-props{position:absolute;right:.6rem;top:7.2rem;z-index:6;display:flex;flex-direction:column;gap:.3rem}
.u8-props button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);cursor:pointer;font-size:1rem}
.u8-stk{position:absolute;font-size:1.6rem;animation:u8float2 4s ease-in-out infinite;pointer-events:none}
@keyframes u8float2{50%{transform:translateY(-8px) rotate(6deg)}}
.u8-catch{position:absolute;top:24%;font-size:.8rem;color:#fff;text-shadow:0 0 4px #fff}
.u8-sil #chat-bg img{filter:brightness(.12) contrast(1.4) drop-shadow(0 0 6px #9fd3ff)!important}
.u8-dof #chat-bg{filter:blur(4px)}
.u8-wipe{position:fixed;inset:0;z-index:400;pointer-events:none}
.u8-wipe.curtain{background:linear-gradient(90deg,#300 50%,#200 50%);animation:u8cur .9s ease forwards}
@keyframes u8cur{0%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 50% 0 50%)}}
.u8-wipe.blink{background:#000;animation:u8blink .7s ease forwards}@keyframes u8blink{0%,40%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(50% 0 50% 0)}}
.u8-wipe.fade{background:#000;animation:u8fade .7s ease forwards}@keyframes u8fade{to{opacity:0}}
.u8-title{position:fixed;inset:0;z-index:420;display:flex;align-items:center;justify-content:center;pointer-events:none;background:#000a;animation:u8fade 2.4s ease 1s forwards}
.u8-title div{font-size:clamp(1.4rem,5vw,2.6rem);font-weight:800;letter-spacing:.06em;text-align:center;animation:u8tin 1s ease}
@keyframes u8tin{from{transform:scale(.6);opacity:0;letter-spacing:.5em}}
.u8-lb::before,.u8-lb::after{content:"";position:fixed;left:0;right:0;height:9vh;background:#000;z-index:410;animation:u8lb 1s ease}
.u8-lb::before{top:0}.u8-lb::after{bottom:0}@keyframes u8lb{from{height:0}}
.u8-split{position:relative;width:100%;aspect-ratio:3/4;overflow:hidden;border-radius:1rem}.u8-split img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.u8-turn{width:60%;margin:0 auto;aspect-ratio:3/4;perspective:800px}.u8-turn div{width:100%;height:100%;animation:u8spin 6s linear infinite;transform-style:preserve-3d}.u8-turn img{width:100%;height:100%;object-fit:cover;border-radius:1rem;backface-visibility:visible}
@keyframes u8spin{0%{transform:rotateY(0)}50%{transform:rotateY(180deg) scaleX(-1)}100%{transform:rotateY(360deg)}}
.u8-comic{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.u8-comic div{border:2px solid #fff;background:#fff1;border-radius:4px;padding:4px;font-size:.66rem;text-align:center}.u8-comic img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:3px}
.u8-doodle{width:26px;height:18px;margin-left:.3rem}.u8-doodle path{stroke-dasharray:60;stroke-dashoffset:60;animation:u8draw 1.2s ease infinite}
@keyframes u8draw{to{stroke-dashoffset:0}}
.av.u8-season-winter,.pic img.u8-season-winter{box-shadow:0 0 0 2px #bfe3ff}.u8-frame{outline:3px solid var(--u8frame,transparent);outline-offset:-3px}
.tile .u8-stamp{position:absolute;top:.4rem;left:.4rem;z-index:3;font-size:.55rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:.15rem .4rem;border-radius:.3rem;transform:rotate(-6deg)}
.u8-stamp.new{background:#22c55e}.u8-stamp.rare{background:#a855f7}.u8-stamp.secret{background:#111;border:1px dashed #fff}
.st-nar.u8-comicmode{display:grid;grid-template-columns:1fr 1fr;gap:6px;white-space:normal;background:none;border:0;padding:0}.st-nar.u8-comicmode span{border:2px solid #fff;border-radius:4px;padding:.5rem;background:#fff1;font-size:.8rem}
`);

/* ---------- base painter: layer, mood, light, weather, filters ---------- */
const FILTERS={none:"none",ink:"grayscale(1) contrast(1.5) brightness(1.05) sepia(.15)",neon:"saturate(2.2) contrast(1.25) hue-rotate(-20deg) brightness(1.05)",water:"saturate(1.3) contrast(.9) brightness(1.08) blur(.4px)",line:"grayscale(1) contrast(3) brightness(1.25)",paint:"saturate(1.5) contrast(1.15) url(#u8paint)",sketch:"grayscale(1) contrast(1.6) brightness(1.15)"};
safe("svgdefs",()=>{ const d=document.createElement("div"); d.innerHTML='<svg width="0" height="0" style="position:absolute"><filter id="u8paint"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="6"/></filter></svg>'; document.body.appendChild(d.firstChild); });
function layer(){ const b=bg(); if(!b) return null; let l=b.querySelector(".u8-layer"); if(!l){ l=el("div",{class:"u8-layer"},'<div class="u8-tod"></div><div class="u8-grade"></div><div class="u8-ov u8-blush"></div><div class="u8-ov u8-sweat">💧</div><div class="u8-ov u8-tear">💧</div><div class="u8-wx"></div><div class="u8-extra"></div><div class="u8-stks"></div>'); b.appendChild(l); } return l; }
function tod(){ const h=new Date().getHours(); return h<6?"linear-gradient(#0b1a4a,#1b0f3a)":h<9?"linear-gradient(#ffb38a,#ffd9a0)":h<17?"linear-gradient(#fff8e0,#ffffff00)":h<20?"linear-gradient(#ff7e5f,#feb47b)":"linear-gradient(#141e5a,#2a1050)"; }
const GRADE={happy:"#ffd34d",excited:"#ff9f1c",sad:"#4d7cff",angry:"#ff3b3b",shy:"#ff7eb6",flirty:"#ff4fa3",scared:"#7d5cff",curious:"#3dd6c6",neutral:"transparent"};
function weatherFx(l,kind){ const w=l.querySelector(".u8-wx"); w.className="u8-wx"; w.innerHTML=""; if(!kind) return; if(kind==="glass"){ w.innerHTML='<div class="u8-glass"></div>'; return; } if(kind==="fog"){ w.innerHTML='<div class="u8-fog"></div>'; return; } w.classList.add("u8-"+kind); const n=kind==="rain"?60:kind==="glow"?18:30; let h=""; for(let i=0;i<n;i++) h+='<i class="u8-p" style="left:'+Math.random()*100+'%;animation-duration:'+(kind==="rain"?.6+Math.random()*.5:4+Math.random()*6)+'s;animation-delay:-'+Math.random()*6+'s"></i>'; w.innerHTML=h; }
function paint(){ const l=layer(); if(!l||!current) return; const c=pcfg(); const chat=document.getElementById("chat");
  l.querySelector(".u8-tod").style.background=S.get("tod",true)?tod():"none"; l.querySelector(".u8-tod").style.opacity=S.get("tod",true)?".35":"0";
  l.querySelector(".u8-grade").style.background=S.get("grade",true)?(GRADE[currentMood]||"transparent"):"transparent";
  const b=bg(); let f=FILTERS[c.filter||"none"]||"none"; if(c.hue) f=(f==="none"?"":f+" ")+"hue-rotate("+c.hue+"deg)"; if(c.lamp) f=(f==="none"?"":f+" ")+"drop-shadow("+(c.lamp==="left"?"18px":"-18px")+" 10px 12px #000a)"; if(S.get("sketchFx",true)&&W.__u8sketch&&Date.now()<W.__u8sketch) f="grayscale(1) contrast(1.6)"; b.style.setProperty("--u8f",f);
  b.classList.remove("u8-cam-close","u8-cam-wide"); const cam=c.cam||"mid"; if(cam!=="mid") b.classList.add("u8-cam-"+cam); else if(S.get("autocam",true)&&["sad","shy","flirty","scared"].includes(currentMood)) b.classList.add("u8-cam-close");
  weatherFx(l,c.wx===undefined?autoWx():c.wx);
  const ex=l.querySelector(".u8-extra"); ex.innerHTML=(c.grain?'<div class="u8-grain"></div><div class="u8-vhs"></div>':"")+(c.candle?'<div class="u8-candle"></div>':"")+(c.eye?'<span class="u8-catch" style="left:41%">'+c.eye+'</span><span class="u8-catch" style="left:55%">'+c.eye+'</span>':"")+(c.backdrop?'<div style="position:absolute;inset:0;background:'+c.backdrop+';mix-blend-mode:overlay;opacity:.55"></div>':"");
  const st=l.querySelector(".u8-stks"); st.innerHTML=(c.stickers||[]).map((s,i)=>'<span class="u8-stk" style="left:'+(10+(i*23)%80)+'%;top:'+(15+(i*37)%60)+'%;animation-delay:-'+i+'s">'+s+'</span>').join("");
  if(chat){ [...chat.classList].filter(x=>x.startsWith("u8-m-")).forEach(x=>chat.classList.remove(x)); if(S.get("faces",true)) chat.classList.add("u8-m-"+(currentMood||"neutral")); chat.classList.toggle("u8-clip",!!c.clip); chat.classList.toggle("u8-sil",!!(c.sil&&(new Date().getHours()>=20||new Date().getHours()<6)&&!W.__u8light)); }
  props(); }
X.paintVisuals=paint;
function autoWx(){ if(!S.get("autoWx",true)||!current) return ""; const w=X.traits?["","rain","","glow","","dust"][A.hash(current.id+dayStr())%6]:""; return w; }
const _sm=setMood; setMood=function(){ const r=_sm.apply(this,arguments); safe("u8 mood",paint); return r; };
const _oc=openChat; openChat=function(){ const r=_oc.apply(this,arguments); safe("u8 vis",()=>{ paint(); wipe(); }); return r; };
setInterval(()=>safe("tod",()=>{ if(X.inChat()) paint(); }),5*60000);

/* props: tap for flavour text, lamp moves the shadow (217, 218) */
function props(){ const ch=document.getElementById("chat"); if(!ch||!current) return; let p=ch.querySelector(".u8-props"); if(!S.get("props",true)){ if(p) p.remove(); return; } if(!p){ p=el("div",{class:"u8-props"}); ch.appendChild(p); } p.innerHTML="";
  const r=A.seeded(current.id+"props"); const pool=[["☕","A half-finished cup of tea. Still warm."],["📚","A stack of books. One has a bookmark at chapter 7."],["🪴","A small plant, leaning toward the window."],["🎧","Headphones, still playing something quiet."],["🕯️","A candle burning low."],["📷","An old camera. The last photo is of the sky."]];
  for(let i=0;i<2;i++){ const pr=pool[Math.floor(r()*pool.length)]; const b=el("button",{type:"button","aria-label":"Prop"},pr[0]); b.onclick=()=>toast(pr[1]); p.appendChild(b); }
  const lamp=el("button",{type:"button","aria-label":"Lamp",title:"Move the lamp"},"💡"); lamp.onclick=()=>{ const v=pcfg().lamp; setP("lamp",v==="left"?"right":v==="right"?"":"left"); W.__u8light=true; setTimeout(()=>{ W.__u8light=false; },60000); }; p.appendChild(lamp); }

/* ---------- registry ---------- */
it(201,"Live face expressions by mood",()=>{ const on=!S.get("faces",true); S.set("faces",on); paint(); toast(on?"Their portrait reacts to their mood":"Expressions off"); });
it(202,"Blush, sweat and tear overlays",()=>{ setMood(["shy","scared","sad"][A.hash(Date.now())%3]); toast("Overlays follow their mood: shy blushes, scared sweats, sad tears"); },{chat:true});
it(203,"Time-of-day lighting",()=>{ const on=!S.get("tod",true); S.set("tod",on); paint(); toast(on?"Lighting follows the clock":"Lighting off"); });
it(204,"Weather effects on the scene",()=>X.choose("Scene weather","",[["Auto (their world's weather)","","auto"],["🌧 Rain","","rain"],["🏜 Dust","","dust"],["✨ Glow","","glow"],["❄ Snow","","snow"],["None","",""]],v=>{ if(v==="auto"){ const o=pcfg(); delete o.wx; S.set("vis_"+current.id,o); S.set("autoWx",true); paint(); } else setP("wx",v); }),{chat:true});
it(231,"Rain-on-glass and fog-on-window",()=>X.choose("Window effect","",[["🪟 Rain on glass","","glass"],["🌫 Fog","","fog"],["None","",""]],v=>setP("wx",v)),{chat:true});
it(205,"Looping portrait clip",()=>{ setP("clip",!pcfg().clip); toast(pcfg().clip?"Living clip on":"Clip off"); },{chat:true});
it(206,"Comic-panel layout for stories",()=>{ const on=!S.get("comicmode",false); S.set("comicmode",on); toast(on?"Story Studio scenes show as comic panels":"Normal layout"); });
it(207,"Sketch-to-colour when a secret is told",()=>{ W.__u8sketch=Date.now()+1500; paint(); setTimeout(paint,1600); toast("When they share a secret the portrait fades from sketch to colour"); },{chat:true});
A.decor(b=>{ if(b.classList.contains("them")&&/\bsecret\b/i.test(b.dataset.raw||"")&&S.get("sketchFx",true)){ W.__u8sketch=Date.now()+1500; paint(); setTimeout(()=>safe("sk",paint),1700); } });
it(209,"Close-up, mid and wide shots",()=>X.choose("Camera","",[["Close-up","","close"],["Mid","","mid"],["Wide","","wide"]],v=>setP("cam",v)),{chat:true});
it(210,"Parallax depth",()=>{ const on=!S.get("parallax",false); S.set("parallax",on); toast(on?"Move your mouse or tilt your phone":"Parallax off"); });
it(237,"3D head-tilt on supported phones",()=>{ const on=!S.get("tilt3d",false); S.set("tilt3d",on); try{ if(on&&W.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission(); }catch(_){} toast(on?"Tilt your phone":"Tilt off"); });
const move=(x,y)=>{ const b=bg(); if(!b||!X.inChat()) return; const img=b.querySelector("img"); if(!img) return; const p=S.get("parallax",false), t=S.get("tilt3d",false); if(!p&&!t){ b.style.translate=""; b.style.rotate=""; return; } if(p) b.style.translate=(x*-14)+"px "+(y*-10)+"px"; if(t) b.style.transform=(b.classList.contains("u8-cam-close")?"scale(1.35) ":"")+"perspective(900px) rotateY("+(x*6)+"deg) rotateX("+(-y*4)+"deg)"; };
document.addEventListener("pointermove",e=>move(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5),{passive:true});
W.addEventListener("deviceorientation",e=>{ if(e.gamma==null) return; move(Math.max(-1,Math.min(1,e.gamma/45))/2,Math.max(-1,Math.min(1,(e.beta-45)/45))/2); });
it(211,"Outfit colour recolour",()=>{ const b=sheet("u8-hue","🎨 Recolour","Shifts the colours of their outfit and art."); const r=el("input",{type:"range",min:"0",max:"345",step:"15",style:"width:100%"}); r.value=pcfg().hue||0; r.oninput=()=>setP("hue",+r.value); b.appendChild(r); const z=el("button",{type:"button",class:"as-pill-btn"},"Reset"); z.onclick=()=>{ setP("hue",0); r.value=0; }; b.appendChild(z); openSheet("u8-hue"); },{chat:true});
const SEASON=()=>{ const m=new Date().getMonth(); return m===11||m<2?["❄️","#bfe3ff"]:m<5?["🌸","#ffb7d5"]:m<8?["☀️","#ffd34d"]:["🍂","#ff9f43"]; };
A.css(".chat-item .av,#prof-hero{outline:3px solid var(--u8season,transparent);outline-offset:-3px}");
it(212,"Seasonal frames on profile pictures",()=>{ const on=!S.get("seasonFrame",true); S.set("seasonFrame",on); paintSeason(); toast(on?SEASON()[0]+" Seasonal frames on":"Seasonal frames off"); });
function paintSeason(){ document.documentElement.style.setProperty("--u8season",S.get("seasonFrame",true)?SEASON()[1]:"transparent"); } paintSeason();
it(213,"Chibi sprite in tight spaces",()=>{ const on=!S.get("chibi",true); S.set("chibi",on); paintChibi(); toast(on?"A tiny chibi shows in the top bar on narrow screens":"Chibi off"); });
A.css(".u8-chibi{width:26px;height:26px;border-radius:50%;overflow:hidden;display:none;margin-right:.3rem;animation:u8bob 1.4s ease-in-out infinite;flex-shrink:0;border:2px solid var(--accent)}.u8-chibi img{width:100%;height:100%;object-fit:cover;object-position:top;transform:scale(1.6) translateY(12%)}@media (max-width:380px){.u8-chibi.on{display:block}}");
function paintChibi(){ const h=document.getElementById("chat-head"); if(!h||!current) return; let c=h.querySelector(".u8-chibi"); if(!c){ c=el("span",{class:"u8-chibi"}); h.insertBefore(c,h.firstChild); } c.innerHTML=pic(current); c.classList.toggle("on",S.get("chibi",true)); }
const _oc2=openChat; openChat=function(){ const r=_oc2.apply(this,arguments); safe("chibi",paintChibi); return r; };
it(214,"Before-and-after bond portrait",()=>{ const c=current; const b=sheet("u8-split","Before & after","Drag to compare how you first saw "+c.short+" and how you see them now (Lv."+lvl(c)+")."); const w=el("div",{class:"u8-split"}); w.innerHTML=pic(c)+'<div style="position:absolute;inset:0;overflow:hidden;width:50%">'+pic(c)+'</div>'; const imgs=w.querySelectorAll("img"); if(imgs[1]){ imgs[1].style.filter="grayscale(1) brightness(.8)"; imgs[1].style.width=w.style.width; } const r=el("input",{type:"range",min:"0",max:"100",value:"50",style:"width:100%"}); r.oninput=()=>{ w.children[1].style.width=r.value+"%"; }; b.appendChild(w); b.appendChild(r); openSheet("u8-split"); setTimeout(()=>{ const i=w.querySelectorAll("img")[1]; if(i) i.style.width=w.clientWidth+"px"; },60); },{chat:true});
it(215,"Ink-wash, neon and watercolour filters",()=>X.choose("Art filter","",[["None","","none"],["Ink wash","","ink"],["Neon","","neon"],["Watercolour","","water"]],v=>setP("filter",v)),{chat:true});
it(228,"High-contrast line-art mode",()=>setP("filter",pcfg().filter==="line"?"none":"line"),{chat:true});
it(235,"Painterly portrait at max bond",()=>{ if(lvl(current)<8) return toast("Unlocks at bond Lv.8 (you're Lv."+lvl(current)+")"); setP("filter",pcfg().filter==="paint"?"none":"paint"); },{chat:true});
function burst(){ const ch=document.getElementById("chat")||document.body; for(let i=0;i<16;i++){ const s=el("span",{style:"position:fixed;left:50%;top:55%;z-index:500;pointer-events:none;font-size:"+(10+Math.random()*16)+"px;transition:transform 1s ease-out,opacity 1s"},["✨","⭐","💖"][i%3]); document.body.appendChild(s); requestAnimationFrame(()=>{ s.style.transform="translate("+(Math.random()*240-120)+"px,"+(Math.random()*-260)+"px)"; s.style.opacity="0"; }); setTimeout(()=>s.remove(),1100); } }
X.burst=burst;
document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("#gifts button")&&S.get("giftSparkle",true)) setTimeout(burst,200); },true);
it(216,"Sparkles when you give a gift",()=>{ burst(); const on=!S.get("giftSparkle",true); S.set("giftSparkle",on); toast(on?"Gift sparkles on":"Gift sparkles off"); });
it(217,"Tap scene props for flavour text",()=>{ const on=!S.get("props",true); S.set("props",on); paint(); toast(on?"Props on the right: tap them":"Props hidden"); },{chat:true});
it(218,"Lamp that moves their shadow",()=>{ const v=pcfg().lamp; setP("lamp",v==="left"?"right":v==="right"?"":"left"); toast("Lamp: "+(pcfg().lamp||"off")); },{chat:true});
it(219,"Film-grain and VHS filter for flashbacks",()=>{ setP("grain",!pcfg().grain); },{chat:true});
it(241,"Dust motes and candle flicker",()=>{ const o=!pcfg().candle; setP("candle",o); if(o) setP("wx","dust"); },{chat:true});
/* 220 loading doodles in the typing indicator */
const _st=showTyping; showTyping=function(on){ const r=_st.apply(this,arguments); safe("doodle",()=>{ const t=document.getElementById("typing"); if(!t||!current) return; let d=t.querySelector(".u8-doodle"); if(!S.get("doodles",true)){ if(d) d.remove(); return; } if(!d){ t.insertAdjacentHTML("beforeend",'<svg class="u8-doodle" viewBox="0 0 26 18"><path fill="none" stroke-width="2" stroke-linecap="round"/></svg>'); d=t.querySelector(".u8-doodle"); } const p=d.querySelector("path"); const sh=["M2 12 Q7 2 13 9 T24 6","M3 9 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M18 4 l5 10","M2 14 L8 4 L13 14 L19 4 L24 14","M13 3 l2 5 5 .5 -4 3.5 1.5 5 -4.5-3 -4.5 3 1.5-5 -4-3.5 5-.5z"]; p.setAttribute("d",sh[A.hash(current.id)%4]); p.setAttribute("stroke",["#f9a8d4","#93c5fd","#fde68a","#86efac"][A.hash(current.id)%4]); }); return r; };
it(220,"Loading doodles in their style",()=>{ const on=!S.get("doodles",true); S.set("doodles",on); toast(on?"Their doodle draws while they type":"Doodles off"); });
it(221,"Pose pack: wave, bow, lean, shrug",()=>X.choose("Pose","",[["👋 Wave","","wave"],["🙇 Bow","","bow"],["↗ Lean","","lean"],["🤷 Shrug","","shrug"]],v=>{ const b=bg(); const a={wave:[{transform:"rotate(0)"},{transform:"rotate(3deg)"},{transform:"rotate(-3deg)"},{transform:"rotate(0)"}],bow:[{transform:"none"},{transform:"translateY(6%) scale(.97)"},{transform:"none"}],lean:[{transform:"none"},{transform:"translateX(4%) rotate(2deg) scale(1.05)"},{transform:"none"}],shrug:[{transform:"none"},{transform:"translateY(-2%) scaleX(1.03)"},{transform:"none"}]}[v]; b.animate(a,{duration:1400}); X.say({wave:"[happy] *waves* Hiii!",bow:"[gentle] *bows politely* At your service.",lean:"[flirty] *leans closer* So… what now?",shrug:"[playful] *shrugs* Who knows?"}[v],{delay:300}); }),{chat:true});
it(222,"Eye-highlight shapes",()=>X.choose("Eye highlights","A small sparkle overlay.",[["⭐ Star","","✦"],["💗 Heart","","♥"],["⚪ Round","","●"],["None","",""]],v=>setP("eye",v)),{chat:true});
it(223,"Backdrop studio with lights",()=>X.choose("Backdrop light","",[["Warm key light","","radial-gradient(circle at 25% 20%,#ffb347,transparent 60%)"],["Cool rim light","","radial-gradient(circle at 80% 30%,#60a5fa,transparent 55%)"],["Sunset","","linear-gradient(#ff7e5f,#2b1055)"],["Neon city","","linear-gradient(135deg,#ff00cc,#3333ff)"],["None","",""]],v=>setP("backdrop",v)),{chat:true});
it(232,"Silhouettes at night",()=>{ setP("sil",!pcfg().sil); toast(pcfg().sil?"At night they're a silhouette until you tap the 💡 lamp":"Off"); },{chat:true});
it(234,"Mood colour grade on the chat",()=>{ const on=!S.get("grade",true); S.set("grade",on); paint(); toast(on?"The chat is tinted by their mood":"Grade off"); });
it(243,"Tap the portrait to cycle idle animations",()=>{ cycleIdle(); toast("Tap an empty spot on the portrait to change their idle animation"); },{chat:true});
let idle=0; function cycleIdle(){ const ch=document.getElementById("chat"); if(!ch) return; ch.classList.remove("u8-idle1","u8-idle2","u8-idle3"); idle=(idle+1)%4; if(idle) ch.classList.add("u8-idle"+idle); }
safe("idle tap",()=>{ const m=document.getElementById("msgs"); if(m) m.addEventListener("click",e=>{ if(e.target===m) cycleIdle(); }); });
it(246,"Overlay stickers: hearts, stars, notes",()=>X.choose("Add a floating sticker","",[["💖 Heart","","💖"],["⭐ Star","","⭐"],["🎵 Note","","🎵"],["🌸 Flower","","🌸"],["Clear all","",""]],v=>setP("stickers",v?(pcfg().stickers||[]).concat(v).slice(-6):[])),{chat:true});
it(247,"Depth-of-field blur while you type",()=>{ const on=!S.get("dof",false); S.set("dof",on); toast(on?"The background softens while you type":"Off"); });
safe("dof",()=>{ const i=document.getElementById("input"); if(!i) return; i.addEventListener("focus",()=>{ if(S.get("dof",false)) document.getElementById("chat").classList.add("u8-dof"); }); i.addEventListener("blur",()=>document.getElementById("chat").classList.remove("u8-dof")); });
/* 238 scene wipes · 225 title cards · 242 letterbox */
function wipe(){ const k=S.get("wipe",""); if(!k||W.__u8smoke) return; const w=el("div",{class:"u8-wipe "+k}); document.body.appendChild(w); setTimeout(()=>w.remove(),1000); }
it(238,"Scene wipes: curtain, blink or fade",()=>X.choose("Transition when a chat opens","",[["🎭 Curtain","","curtain"],["😑 Blink","","blink"],["🌑 Fade","","fade"],["None","",""]],v=>{ S.set("wipe",v); wipe(); }));
X.titleCard=t=>{ if(!S.get("titles",true)||W.__u8smoke) return; const d=el("div",{class:"u8-title"},"<div>"+esc(t)+"</div>"); document.body.appendChild(d); setTimeout(()=>d.remove(),3500); };
X.letterbox=on=>document.documentElement.classList.toggle("u8-lb",!!on);
it(225,"Animated chapter title cards",()=>{ const on=!S.get("titles",true); S.set("titles",on); toast(on?"Chapters open with a title card":"Title cards off"); if(on) X.titleCard("Chapter One"); });
it(242,"Cinematic letterbox for finales",()=>{ X.letterbox(true); setTimeout(()=>X.letterbox(false),3500); toast("Story finales play in letterbox"); });
/* 208 sticker maker · 236 printable sheet · 224 collage · 245 self-portrait · 233 mini comic · 244 shared canvas · 250 flipbook */
function loadImg(c){ return new Promise(res=>{ const tmp=document.createElement("div"); tmp.innerHTML=pic(c); const src=(tmp.querySelector("img")||{}).src; if(!src) return res(null); const i=new Image(); i.crossOrigin="anonymous"; i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; }); }
async function stickerCanvas(c,text,size){ size=size||512; const cv=document.createElement("canvas"); cv.width=cv.height=size; const x=cv.getContext("2d"); const img=await loadImg(c); x.fillStyle="#fff"; x.beginPath(); x.arc(size/2,size/2,size/2,0,7); x.fill(); x.save(); x.beginPath(); x.arc(size/2,size/2,size/2-size*.04,0,7); x.clip(); if(img){ const s=Math.max(size/img.width,size/img.height)*1.15; x.drawImage(img,(size-img.width*s)/2,0,img.width*s,img.height*s); } else { x.fillStyle="#333"; x.fillRect(0,0,size,size); } x.restore();
  if(text){ x.font="900 "+(size*.11)+"px system-ui"; x.textAlign="center"; x.lineWidth=size*.025; x.strokeStyle="#000"; x.fillStyle="#fff"; x.strokeText(text,size/2,size*.9); x.fillText(text,size/2,size*.9); } return cv; }
const saveCv=(cv,name)=>{ try{ cv.toBlob(b=>{ if(b) dl(name,b); else toast("Couldn't export this image"); }); }catch(_){ toast("This portrait can't be exported"); } };
it(208,"Sticker maker from their portrait",()=>{ const c=current; X.askText("Sticker text","Optional caption.","e.g. NO WAY","",async t=>{ const cv=await stickerCanvas(c,t.toUpperCase().slice(0,14)); let data=""; try{ data=cv.toDataURL("image/png"); }catch(_){ } if(data) addMsg("🏷 Sticker","me",'<img alt="Sticker" src="'+data+'" style="width:140px;height:140px">'); saveCv(cv,"animesoul-sticker-"+c.short+".png"); }); },{chat:true});
it(236,"Printable sticker sheet",async ()=>{ const cs=[current].concat(A.originals().filter(o=>(store.get("chats",[])||[]).some(h=>h.id===o.id)&&o.id!==current.id)).slice(0,6); const cv=document.createElement("canvas"); cv.width=1240; cv.height=1754; const x=cv.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,1240,1754); let i=0; for(const c of cs){ for(let k=0;k<2;k++){ const s=await stickerCanvas(c,k?"♥":c.short.toUpperCase(),360); x.drawImage(s,60+(i%3)*400,80+Math.floor(i/3)*420); i++; } } x.fillStyle="#999"; x.font="24px system-ui"; x.fillText("AnimeSoul sticker sheet · print on sticker paper, cut along the circles",60,1720); saveCv(cv,"animesoul-sticker-sheet.png"); },{chat:true});
it(224,"Collage of favourite moments",async ()=>{ const st=S.get("starred",[]).slice(-6); const cs=[...new Set(st.map(s=>s.id).concat([current.id]))].map(byId).filter(Boolean).slice(0,4); const cv=document.createElement("canvas"); cv.width=1080; cv.height=1350; const x=cv.getContext("2d"); x.fillStyle="#141022"; x.fillRect(0,0,1080,1350);
  for(let i=0;i<cs.length;i++){ const img=await loadImg(cs[i]); const X0=(i%2)*540, Y0=Math.floor(i/2)*540; if(img){ const s=Math.max(540/img.width,540/img.height); x.drawImage(img,X0,Y0,img.width*s,img.height*s); } } x.fillStyle="#000a"; x.fillRect(0,1080,1080,270); x.fillStyle="#fff"; x.font="600 34px system-ui"; (st.length?st.slice(-3):[{t:"Our moments on AnimeSoul"}]).forEach((s,i)=>x.fillText("“"+X.plain(s.t).slice(0,48)+"”",40,1140+i*60)); saveCv(cv,"animesoul-collage.png"); },{chat:true});
function selfPortrait(c){ const h=A.hash(c.id); const hair=["#2b2b2b","#f5d06f","#c0392b","#8e44ad","#ecf0f1","#3498db","#e67e22"][h%7], eye=["#3498db","#27ae60","#8e44ad","#e74c3c","#f1c40f"][h%5]; return '<svg viewBox="0 0 120 140" width="140"><rect width="120" height="140" rx="10" fill="#fff8ee"/><path d="M20 70 Q20 20 60 18 Q100 20 100 70 L100 110 Q60 95 20 110Z" fill="'+hair+'"/><ellipse cx="60" cy="72" rx="30" ry="34" fill="#ffe0c8"/><path d="M30 60 Q45 35 60 50 Q75 35 90 60 Q80 40 60 38 Q40 40 30 60Z" fill="'+hair+'"/><circle cx="48" cy="72" r="5" fill="'+eye+'"/><circle cx="72" cy="72" r="5" fill="'+eye+'"/><circle cx="49.5" cy="70" r="1.6" fill="#fff"/><circle cx="73.5" cy="70" r="1.6" fill="#fff"/><path d="M52 90 Q60 '+(95+h%4)+' 68 90" stroke="#a0522d" stroke-width="2" fill="none"/><text x="60" y="132" font-size="9" text-anchor="middle" font-family="cursive" fill="#555">by '+esc(c.short)+'</text></svg>'; }
it(245,"Their self-portrait",()=>{ X.card("<h4>🖍 I drew myself!</h4>"+selfPortrait(current)); X.say("[shy] Don't laugh. That's how I see myself.",{delay:900}); },{chat:true});
it(233,"Mini comics they draw for you",()=>{ const c=current; const caps=[["Me, waiting for your message","…"],["You: hi","!!!"],["Me, pretending to be calm","(not calm)"]]; X.card('<h4>🖍 A comic by '+esc(c.short)+'</h4><div class="u8-comic">'+caps.map((k,i)=>'<div>'+pic(c)+'<br>'+esc(k[0])+'<br><b>'+esc(k[1])+'</b></div>').join("")+'</div>'); },{chat:true});
it(244,"Shared drawing canvas",()=>{ const c=current; const b=sheet("u8-draw","🖌 Draw together","You draw; "+c.short+" adds to it."); const cv=el("canvas",{width:"600",height:"420",style:"width:100%;background:#fff;border-radius:.8rem;touch-action:none"}); b.appendChild(cv); const x=cv.getContext("2d"); x.lineWidth=4; x.lineCap="round"; let d=false; const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*420/r.height]; };
  cv.onpointerdown=e=>{ d=true; x.strokeStyle="#222"; x.beginPath(); x.moveTo(...pos(e)); }; cv.onpointermove=e=>{ if(d){ x.lineTo(...pos(e)); x.stroke(); } }; cv.onpointerup=()=>{ d=false; };
  const row=el("div",{class:"as-chips",style:"margin-top:.5rem"}); const their=el("button",{type:"button",class:"as-chip"},"✨ "+c.short+"'s turn"); their.onclick=()=>{ x.strokeStyle=["#e84393","#0984e3","#00b894","#fdcb6e"][A.hash(c.id)%4]; const r=Math.random; x.beginPath(); let px=100+r()*400, py=80+r()*260; x.moveTo(px,py); for(let i=0;i<6;i++){ px+=r()*80-40; py+=r()*80-40; x.quadraticCurveTo(px+20,py-30,px,py); } x.stroke(); x.font="28px serif"; x.fillText(["⭐","♥","☁","🌸"][A.hash(c.id)%4],80+r()*440,60+r()*300); toast(c.short+" added something!"); }; const sv=el("button",{type:"button",class:"as-chip"},"⬇ Save"); sv.onclick=()=>saveCv(cv,"animesoul-drawing.png"); const cl=el("button",{type:"button",class:"as-chip"},"Clear"); cl.onclick=()=>x.clearRect(0,0,600,420); [their,sv,cl].forEach(z=>row.appendChild(z)); b.appendChild(row); openSheet("u8-draw"); },{chat:true});
it(250,"Flipbook of your week",()=>{ const c=current; const frames=[]; for(let i=6;i>=0;i--){ const d=new Date(Date.now()-i*864e5); const n=histGet(c.id).filter(e=>new Date(e.ts||0).toDateString()===d.toDateString()).length; frames.push([d.toLocaleDateString([], {weekday:"short"}),n]); } const b=sheet("u8-flip","📖 Your week with "+c.short,""); const box=el("div",{style:"text-align:center"}); b.appendChild(box); let i=0; const show=()=>{ const f=frames[i]; const filt=["grayscale(.6)","saturate(1.3)","hue-rotate(20deg)","contrast(1.2)","sepia(.4)","saturate(1.6)","none"][i]; box.innerHTML='<div style="width:60%;margin:0 auto;aspect-ratio:3/4;border-radius:1rem;overflow:hidden;filter:'+filt+'">'+pic(c)+'</div><p><b>'+f[0]+'</b> · '+(f[1]?f[1]+" messages":"no chat")+'</p>'; const img=box.querySelector("img"); if(img){ img.style.width="100%"; img.style.height="100%"; img.style.objectFit="cover"; } i=(i+1)%7; }; show(); const t=setInterval(()=>{ if(!document.querySelector("#u8-flip.on")) return clearInterval(t); show(); },W.__u8smoke?50:900); openSheet("u8-flip"); },{chat:true});
/* 226 turnaround · 240 gallery timeline · 248 constellation · 230 border crafts · 229 stamps · 227 image spoilers · 239 map stickers · 249 wax seal */
it(226,"Turnaround view on their profile",()=>{ const b=sheet("u8-turn","🔄 "+current.short+" turnaround",""); b.appendChild(el("div",{class:"u8-turn"},"<div>"+pic(current)+"</div>")); openSheet("u8-turn"); },{chat:true});
it(240,"Gallery timeline of portrait changes",()=>{ const tl=S.get("vtl_"+current.id,[]); const b=sheet("u8-tl","🕰 Portrait timeline",tl.length?"Every look change, newest first.":"Change a filter, camera or sticker to start the timeline."); tl.slice().reverse().forEach(e=>b.appendChild(el("div",{class:"as-item"},'<div class="grow"><b>'+esc(e.k)+' → '+esc(typeof e.v==="object"?(Array.isArray(e.v)?e.v.join(" "):"set"):String(e.v||"off"))+'</b><small>'+new Date(e.ts).toLocaleString()+'</small></div>'))); openSheet("u8-tl"); },{chat:true});
function constellation(c){ const r=A.seeded(c.id+"stars"); let pts=[]; for(let i=0;i<7;i++) pts.push([20+r()*260,20+r()*160]); const name=["The "+["Lantern","Fox","Teacup","Crown","Kite","Harp","Key"][Math.floor(r()*7)]+" of "+c.short]; return '<svg viewBox="0 0 300 200" style="width:100%;background:radial-gradient(#1b2350,#060818);border-radius:.8rem"><polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="#9fd3ff66"/>'+pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(1.5+r()*2)+'" fill="#fff"/>').join("")+Array.from({length:40},()=>'<circle cx="'+r()*300+'" cy="'+r()*200+'" r=".6" fill="#fff8"/>').join("")+'<text x="150" y="192" text-anchor="middle" fill="#cde" font-size="11">'+esc(name[0])+'</text></svg>'; }
X.constellation=constellation;
it(248,"Their night-sky constellation",()=>{ const b=sheet("u8-sky","🌌 "+current.short+"'s constellation","Unique to each character."); b.insertAdjacentHTML("beforeend",constellation(current)); openSheet("u8-sky"); },{chat:true});
const BORDERS=[[1,"None",""],[2,"Silver","#c0c0c0"],[3,"Rose","#ff7eb6"],[5,"Gold","#f5c542"],[7,"Aurora","#7cf6d0"],[9,"Starlight","#ffffff"]];
it(230,"Portrait border crafts you unlock",()=>{ const L=lvl(current); X.choose("Portrait border","Unlock more as your bond grows (Lv."+L+").",BORDERS.map(([l,n,c])=>[(L>=l?"":"🔒 ")+n,L>=l?"":"Bond Lv."+l,L>=l?c:"__lock"]),v=>{ if(v==="__lock") return toast("Keep bonding to unlock that"); setP("border",v); paintBorder(); }); },{chat:true});
function paintBorder(){ const b=bg(); if(b) b.style.boxShadow=pcfg().border?"inset 0 0 0 6px "+pcfg().border:""; }
const _oc3=openChat; openChat=function(){ const r=_oc3.apply(this,arguments); safe("border",paintBorder); return r; };
it(229,"Stamp overlays: secret, new, rare",()=>{ const on=!S.get("stamps",true); S.set("stamps",on); renderDiscover(); toast(on?"Tiles show NEW / RARE / SECRET stamps":"Stamps off"); });
const _rd=renderDiscover; renderDiscover=function(){ const r=_rd.apply(this,arguments); safe("stamps",stampTiles); return r; };
function stampTiles(){ if(!S.get("stamps",true)) return; document.querySelectorAll(".tile").forEach(t=>{ if(t.querySelector(".u8-stamp")) return; const name=t.getAttribute("aria-label")||""; const h=A.hash(name)%23; const k=h===0?"secret":h<3?"rare":h<5?"new":""; if(!k) return; const p=t.querySelector(".pic")||t; if(getComputedStyle(p).position==="static") p.style.position="relative"; p.appendChild(el("span",{class:"u8-stamp "+k},k)); }); }
setTimeout(()=>safe("stamps",stampTiles),2500);
A.css(".u8-blurimg img{filter:blur(14px);cursor:pointer}.u8-blurimg.on img{filter:none}");
A.decor(b=>{ if(S.get("imgSpoil",false)&&b.querySelector("img")&&b.classList.contains("me")&&!b.dataset.u8b){ b.dataset.u8b=1; b.classList.add("u8-blurimg"); b.addEventListener("click",e=>{ b.classList.toggle("on"); },true); } });
it(227,"Soft blur for spoiler images",()=>{ const on=!S.get("imgSpoil",false); S.set("imgSpoil",on); toast(on?"Images you send are blurred until tapped":"Image blur off"); });
it(239,"Character map stickers for stories",()=>{ const c=current; const pins=S.get("pins_"+c.id,[]); const b=sheet("u8-mapst","📍 Map stickers","Your story places with "+c.short+"."); const svg=['<svg viewBox="0 0 300 200" style="width:100%;background:#1a2a1f;border-radius:.8rem">']; const r=A.seeded(c.id+"mapst"); (pins.length?pins:["Home","Market","Bridge"]).slice(0,10).forEach(p=>{ const x=20+r()*250, y=20+r()*150; svg.push('<circle cx="'+x+'" cy="'+y+'" r="11" fill="#fff"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11">'+["⭐","💖","📍","🌸"][Math.floor(r()*4)]+'</text><text x="'+(x+14)+'" y="'+(y+4)+'" font-size="9" fill="#fff">'+esc(p)+'</text>'); }); svg.push("</svg>"); b.insertAdjacentHTML("beforeend",svg.join("")); openSheet("u8-mapst"); },{chat:true});
X.waxSeal=c=>{ const col=["#8b1e3f","#1e3a8b","#1e8b4f","#8b6a1e"][A.hash(c.id)%4]; return '<svg viewBox="0 0 60 60" width="54" style="display:block;margin:.4rem 0 0 auto"><circle cx="30" cy="30" r="24" fill="'+col+'"/><circle cx="30" cy="30" r="18" fill="none" stroke="#fff5" stroke-width="2"/><text x="30" y="37" text-anchor="middle" font-size="18" font-family="serif" fill="#fff8">'+esc((c.short||"?")[0])+'</text></svg>'; };
it(249,"Wax-seal art on letters",()=>{ X.card("<h4>💌 Sealed note</h4>"+esc("For you. Open it when you need a smile. — "+current.short)+X.waxSeal(current)); },{chat:true});

/* paint once now (if a chat is already open) */
setTimeout(()=>safe("vis init",()=>{ if(X.inChat()) paint(); }),1200);
A.more("🎨","Visuals","Filters, weather, stickers",()=>X.openHub(K));
A.whatsNew(["🎨 Visuals: moods on the portrait, time-of-day light, weather, art filters, camera shots, stickers you can print, collages, a shared drawing canvas and more"],"u8s5");
})();
