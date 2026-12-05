/* AnimeSoul · 800 updates · shared core.
   Loaded (defer) after up100.js. Gives every up800-s*.js module one hub sheet
   ("✨ New tools" in the ⋯ menu), a numbered feature registry, and small helpers.
   Everything is on-device; anything that would need a server is labelled "sample". */
(function(){
"use strict";
if(window.AS800||!window.AS100) return;
const W=window, A=W.AS100;
const el=A.el, safe=A.safe, sheet=A.sheet;
const S={ get:(k,d)=>store.get("u8_"+k,d), set:(k,v)=>store.set("u8_"+k,v) };
const SECTIONS=[]; /* {key,emoji,title,items:[{n,label,run,chat}]} */
const AS800={ S, el, safe, sheet, sections:SECTIONS,
  section(key,emoji,title){ let s=SECTIONS.find(x=>x.key===key); if(!s){ s={key,emoji,title,items:[]}; SECTIONS.push(s); } return s; },
  item(key,n,label,run,opts){ const s=AS800.section(key); s.items.push(Object.assign({n,label,run},opts||{})); },
  cid(){ return (current&&!groupMembers)?current.id:null; },
  inChat(){ return !!(current&&document.getElementById("chat")&&document.getElementById("chat").classList.contains("on")); },
  plain(s){ return String(s==null?"":s).replace(/\[[^\]]{1,24}\]\s*/g,"").replace(/\*[^*]{1,80}\*\s*/g,"").replace(/^↪ “[^”]*”\n/,"").trim(); },
  sample:'<span class="as-sample">sample</span>',
  rnd:A.seeded, hash:A.hash,
  pickS(arr,seed){ return arr[A.hash(seed)%arr.length]; },
  /* say something as the current character, through the normal language + voice path */
  say(line,opts){ if(!current) return; const c=current; showTyping(true); setTimeout(()=>{ showTyping(false); Promise.resolve(localizeReply(line,replyLang(""),"")).then(l=>{ if(current!==c) return; lastBot=l; addMsg(l,"them",null,opts); touchChat(c.id,l); try{ maybeAutoVoice(l); }catch(_){} }); },(opts&&opts.delay)||700); },
  /* a non-recorded info card in the chat */
  card(html,cls){ const d=el("div",{class:"bubble them as8-card "+(cls||"")}); d.innerHTML=html; const m=document.getElementById("msgs"); if(m){ m.appendChild(d); m.scrollTop=99999; } return d; },
  bubbles(){ return [...document.querySelectorAll("#msgs .bubble[data-mid]")]; },
  askText(title,sub,ph,val,cb,type){ const b=sheet("u8-ask",title,sub); const i=el("input",{class:"as-input",placeholder:ph||"",type:type||"text"}); i.value=val||""; const ok=el("button",{type:"button",class:"primary"},"Save"); ok.onclick=()=>{ closeSheet("u8-ask"); cb(i.value.trim()); }; i.onkeydown=e=>{ if(e.key==="Enter") ok.click(); }; b.appendChild(i); b.appendChild(ok); openSheet("u8-ask"); setTimeout(()=>i.focus(),80); },
  choose(title,sub,opts,cb){ const b=sheet("u8-choose",title,sub); const w=el("div",{class:"as-list"}); opts.forEach(o=>{ const x=el("button",{type:"button",class:"as-item"},'<div class="grow"><b>'+esc(o[0])+'</b>'+(o[1]?'<small>'+esc(o[1])+'</small>':'')+'</div>'); x.onclick=()=>{ closeSheet("u8-choose"); cb(o[2]!==undefined?o[2]:o[0]); }; w.appendChild(x); }); b.appendChild(w); openSheet("u8-choose"); },
  pickChar(title,cb,filter){ const b=sheet("u8-pickc",title,""); const q=el("input",{class:"as-input",placeholder:"Search characters…"}); const w=el("div",{class:"as-list"}); b.appendChild(q); b.appendChild(w);
    const paint=()=>{ w.innerHTML=""; const t=q.value.trim().toLowerCase(); A.chars().filter(c=>(!filter||filter(c))&&(!t||String(c.short+" "+(c.series||"")).toLowerCase().includes(t))).slice(0,40).forEach(c=>w.appendChild(A.charItem(c,c.series||"",()=>{ closeSheet("u8-pickc"); cb(c); }))); };
    q.oninput=paint; paint(); openSheet("u8-pickc"); }
};
W.AS800=AS800;

A.css(`
.as8-card{background:rgba(20,20,34,.86)!important;border:1px dashed rgba(255,255,255,.22)!important;font-size:.84rem}
.as8-card h4{margin:0 0 .3rem;font-size:.85rem}.as8-card ul{margin:.2rem 0 0;padding-left:1.1rem}.as8-card li{margin:.15rem 0}
.as8-hub-sec{margin:.2rem 0 .8rem}.as8-hub-sec>b{display:block;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);margin:.5rem 0 .35rem}
.as8-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.4rem}
.as8-grid button{border:1px solid var(--line);background:var(--card);color:#fff;border-radius:.8rem;padding:.55rem .6rem;text-align:left;font:inherit;font-size:.78rem;cursor:pointer;min-height:44px}
.as8-grid button i{font-style:normal;color:var(--muted);font-size:.66rem;margin-right:.3rem}
.as8-grid button:hover,.as8-grid button:focus{border-color:var(--accent);outline:none}
html.as-tv .as8-grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}html.as-tv .as8-grid button{font-size:1rem;min-height:3.2rem}
.as8-div{align-self:center;font-size:.7rem;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:.15rem .6rem;margin:.4rem auto;background:rgba(0,0,0,.25)}
.as8-tabs{display:flex;gap:.3rem;flex-wrap:wrap;margin-bottom:.5rem}
`);

/* hub: one ⋯ entry that lists every new section and numbered tool */
function openHub(only){
  const b=sheet("u8-hub","✨ New tools","Updates from the 800 list, sorted by section. Tap one to use it.");
  const q=el("input",{class:"as-input",placeholder:"Search tools…"}); b.appendChild(q);
  const box=el("div"); b.appendChild(box);
  const paint=()=>{ box.innerHTML=""; const t=q.value.trim().toLowerCase();
    SECTIONS.filter(s=>!only||s.key===only).forEach(s=>{
      const its=s.items.filter(i=>!i.hidden&&(!t||i.label.toLowerCase().includes(t)||String(i.n)===t)).sort((a,b)=>a.n-b.n); if(!its.length) return;
      const sec=el("div",{class:"as8-hub-sec"}); sec.appendChild(el("b",null,s.emoji+" "+esc(s.title)));
      const g=el("div",{class:"as8-grid"});
      its.forEach(i=>{ const x=el("button",{type:"button"},(Number.isInteger(i.n)?"<i>#"+i.n+"</i>":"<i>★</i>")+esc(i.label)); x.onclick=()=>{ if(i.chat&&!AS800.inChat()) return toast("Open a chat first"); closeSheet("u8-hub"); safe("u8 #"+i.n,()=>i.run()); }; g.appendChild(x); });
      sec.appendChild(g); box.appendChild(sec); });
  };
  q.oninput=paint; paint(); openSheet("u8-hub");
}
AS800.openHub=openHub;
A.more("✨","New tools","800-list updates",()=>openHub());

/* also reachable from the Me tab, so non-chat tools work without a chat open */
safe("u8 me entry",()=>{
  const me=document.querySelector('.view[data-tab="me"] .scroll')||document.querySelector('.view[data-tab="me"]'); if(!me) return;
  const b=el("button",{type:"button",class:"cta",id:"u8-me-hub",style:"margin:.6rem 0;width:100%"},"✨ New tools (800 updates)");
  b.onclick=()=>openHub(); me.insertBefore(b,me.firstChild);
});
/* TV: when a sheet opens with focus outside it, move focus to its first real control (not Close) */
safe("tv sheet focus",()=>{ const root=document.documentElement; const mo=new MutationObserver(ms=>{ if(!root.classList.contains("as-tv-lock")) return; ms.forEach(m=>{ const t=m.target; if(!(t.classList&&t.classList.contains("sheet")&&t.classList.contains("on"))) return; setTimeout(()=>{ if(!t.classList.contains("on")) return; const a=document.activeElement; if(a&&t.contains(a)&&a!==document.body) return; const f=[...t.querySelectorAll("button:not([disabled])")].find(x=>!/^close$/i.test((x.textContent||"").trim())&&x.offsetParent!==null); if(f) f.focus(); },320); }); }); mo.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]}); });
})();
