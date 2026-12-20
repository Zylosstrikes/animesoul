/* AnimeSoul · 800 updates · Section 4: Voice & audio (items 151–200).
   Leaves the app's own speech engine alone (Greg's 1.2.1 voice path). New audio here uses
   its own Web Audio graph, or the Gemini voice proxy directly for clips you play, save or share. */
(function(){
"use strict";
const X=window.AS800, A=window.AS100; if(!X||window.__U8S4) return; window.__U8S4=true;
const {S,el,safe,sheet}=X; const K="voice"; const W=window;
X.section(K,"🔊","Voice & audio");
const it=(n,label,run,o)=>X.item(K,n,label,run,o);
let AC=null; const ac=()=>{ try{ AC=AC||new (W.AudioContext||W.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(_){ AC=null; } return AC; };
const speaking=()=>{ try{ return !!(ASV&&ASV.playing); }catch(_){ return false; } };
const say=(t,c,o)=>{ try{ return speakText(t,c||current,Object.assign({force:true},o||{})); }catch(_){ return Promise.resolve(false); } };

/* ---------- Gemini clip helper (cached by the app's own TTS cache) ---------- */
function styleExtra(c){ const bits=[]; const v=S.get("intensity",50); if(v>70) bits.push("very expressive, big emotion"); else if(v<30) bits.push("subdued, understated"); const sk=c?S.get("skin_"+c.id,""):""; if(sk) bits.push({older:"sounds older, mature and slower",younger:"sounds younger and brighter",hoarse:"hoarse, a little sick, scratchy throat"}[sk]); if(S.get("whisperMode",false)) bits.push("whispering softly, bedtime"); return bits.join(", "); }
async function clip(text,c){ c=c||current; if(W.__u8smoke) throw new Error("smoke"); if(S.get("quality","high")==="low") throw new Error("low-data mode: clips use the device voice"); const t=X.plain(text).slice(0,480); const style=[ttsStyleFor(text,c),styleExtra(c)].filter(Boolean).join(", "); return fetchGeminiAudio(t,geminiVoiceFor(c),style); }
X.clip=clip;

/* ---------- effects player: filters, EQ, panning, sleep fade ---------- */
const FILTERS={none:"Clean",radio:"Radio",phone:"Phone",cave:"Cave",stage:"Stage"};
let cur=null;
function stopPlayer(){ if(cur){ try{ cur.src.stop(); }catch(_){} cur=null; } }
async function playBlob(blob,o){ o=o||{}; const a=ac(); if(!a) return; stopPlayer(); const buf=await a.decodeAudioData(await blob.arrayBuffer()); const src=a.createBufferSource(); src.buffer=buf; src.playbackRate.value=o.rate||1;
  let node=src; const link=n=>{ node.connect(n); node=n; };
  const eq=S.get("eq_"+(o.cid||"all"),S.get("eq_all",{bass:0,treble:0})); const lo=a.createBiquadFilter(); lo.type="lowshelf"; lo.frequency.value=220; lo.gain.value=eq.bass||0; link(lo); const hi=a.createBiquadFilter(); hi.type="highshelf"; hi.frequency.value=3200; hi.gain.value=eq.treble||0; link(hi);
  const f=o.filter||"none";
  if(f==="radio"||f==="phone"){ const bp=a.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=f==="radio"?1500:1800; bp.Q.value=f==="radio"?.9:1.6; link(bp); const ws=a.createWaveShaper(); const cu=new Float32Array(256); for(let i=0;i<256;i++){ const x=i/128-1; cu[i]=Math.tanh(x*(f==="radio"?3:2)); } ws.curve=cu; link(ws); }
  if(f==="cave"||f==="stage"){ const len=a.sampleRate*(f==="cave"?3:1.4); const ir=a.createBuffer(2,len,a.sampleRate); for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,f==="cave"?2:3.5); } const cv=a.createConvolver(); cv.buffer=ir; const dry=a.createGain(); dry.gain.value=.6; const wet=a.createGain(); wet.gain.value=f==="cave"?.7:.4; const mix=a.createGain(); node.connect(dry); node.connect(cv); cv.connect(wet); dry.connect(mix); wet.connect(mix); node=mix; }
  let pan=null; if(o.pan||S.get("pan",false)){ if(S.get("spatial",false)&&a.createPanner){ pan=a.createPanner(); pan.panningModel="HRTF"; link(pan); } else if(a.createStereoPanner){ pan=a.createStereoPanner(); link(pan); } }
  const g=a.createGain(); g.gain.value=S.get("whisperMode",false)?.55:1; link(g); node.connect(a.destination);
  if(pan){ const t0=a.currentTime, dur=buf.duration/(o.rate||1); const step=()=>{ if(!cur||cur.src!==src) return; const p=Math.sin((a.currentTime-t0)/dur*Math.PI*2)*.8; if(pan.pan) pan.pan.value=p; else if(pan.setPosition) pan.setPosition(p*2,0,-1); requestAnimationFrame(step); }; requestAnimationFrame(step); }
  cur={src,g,buf,start:a.currentTime,offset:o.offset||0}; src.start(0,o.offset||0); return new Promise(r=>{ src.onended=()=>{ if(cur&&cur.src===src) cur=null; r(); }; }); }
X.playBlob=playBlob;
/* the chat's Stop button also stops filtered / scrubbed clips */
safe("stop clips",()=>{ const _sas=stopAllSpeech; stopAllSpeech=function(){ stopPlayer(); return _sas.apply(this,arguments); }; });
async function playLine(text,c,o){ try{ toast("🔊 Loading voice…"); const b=await clip(text,c); await playBlob(b,Object.assign({cid:(c||current||{}).id},o||{})); }catch(e){ if(String(e.message).includes("smoke")) return; say(text,c); } }

/* ---------- message actions ---------- */
A.msgAction("🎛 Play with voice filter",b=>b.dataset.w==="them",b=>{ const t=b.dataset.raw||b.textContent; X.choose("Voice filter","",Object.keys(FILTERS).map(k=>[FILTERS[k],"",k]),f=>playLine(t,current,{filter:f})); });
A.msgAction("⏯ Scrub & slow replay",b=>b.dataset.w==="them",b=>openScrub(b.dataset.raw||b.textContent));
A.msgAction("⬇ Save as audio",b=>b.dataset.w==="them",b=>saveAudio(b.dataset.raw||b.textContent));
A.msgAction("📤 Share 15s voice teaser",b=>b.dataset.w==="them",b=>shareTeaser(b.dataset.raw||b.textContent));
async function saveAudio(t){ try{ toast("Preparing audio…"); const b=await clip(t); dl("animesoul-"+(current?current.short:"voice")+"-"+Date.now()+"."+(/mpeg|mp3/.test(b.type)?"mp3":"wav"),b); }catch(e){ toast("Couldn't make the audio file ("+e.message+")"); } }
async function shareTeaser(t){ try{ toast("Making your teaser…"); const short=X.plain(t).split(/(?<=[.!?])\s+/).slice(0,3).join(" ").slice(0,220); const b=await clip(short); const f=new File([b],"animesoul-teaser."+(/mpeg|mp3/.test(b.type)?"mp3":"wav"),{type:b.type||"audio/wav"});
  if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"AnimeSoul",text:(current?current.short:"")+" on AnimeSoul · https://zylosstrikes.github.io/animesoul"}); else { dl(f.name,f); toast("Saved. Share it to WhatsApp from your files"); } }catch(e){ if(e&&e.name==="AbortError") return; toast("Couldn't share ("+e.message+")"); } }
function openScrub(t){ const b=sheet("u8-scrub","⏯ Replay","Drag to scrub. Pick a speed."); const r=el("input",{type:"range",min:"0",max:"100",value:"0",style:"width:100%"}); const sp=el("div",{class:"as-chips"}); let blob=null, rate=1;
  const go=()=>{ if(!blob) return; const a=ac(); playBlob(blob,{rate,offset:0}).then(()=>{}); setTimeout(()=>{ if(cur){ const dur=cur.buf.duration; const off=dur*r.value/100; stopPlayer(); playBlob(blob,{rate,offset:off}); } },30); };
  [.5,.75,1,1.25].forEach(x=>{ const c=el("button",{type:"button",class:"as-chip"+(x===1?" on":"")},x+"×"); c.onclick=()=>{ rate=x; sp.querySelectorAll(".as-chip").forEach(y=>y.classList.remove("on")); c.classList.add("on"); go(); }; sp.appendChild(c); });
  const pl=el("button",{type:"button",class:"cta"},"▶ Play"); pl.onclick=go; r.onchange=go; const st=el("button",{type:"button",class:"as-pill-btn",style:"margin-left:.4rem"},"■ Stop"); st.onclick=stopPlayer;
  b.appendChild(r); b.appendChild(sp); b.appendChild(pl); b.appendChild(st); openSheet("u8-scrub"); clip(t).then(x=>{ blob=x; }).catch(e=>{ b.appendChild(el("p",{class:"as-note"},"Voice clip unavailable: "+esc(e.message))); }); }
it(155,"Voice filters: radio, phone, cave, stage",()=>toast("Long-press their message › 🎛 Play with voice filter"));
it(160,"Scrub and slow-replay a voice line",()=>{ if(lastBot) openScrub(lastBot); else toast("Long-press their message › ⏯ Scrub"); },{chat:true});
it(162,"Download a line as an audio file",()=>{ if(lastBot) saveAudio(lastBot); },{chat:true});
it(199,"Share a 15-second voice teaser (WhatsApp etc.)",()=>{ if(lastBot) shareTeaser(lastBot); },{chat:true});
it(166,"Stereo panning as they move",()=>{ const on=!S.get("pan",false); S.set("pan",on); toast(on?"Clips you play now pan left and right":"Panning off"); });
it(178,"Spatial audio (headphones)",()=>{ const on=!S.get("spatial",false); S.set("spatial",on); if(on) S.set("pan",true); toast(on?"Spatial (HRTF) audio on for played clips":"Spatial audio off"); });

/* ---------- 151 video-voice messages / 195 lip-sync ---------- */
A.css(`
.as8-vv{display:flex;gap:.6rem;align-items:center}.as8-vv .face{position:relative;width:86px;height:86px;border-radius:50%;overflow:hidden;flex-shrink:0;border:2px solid var(--accent)}
.as8-vv .face img{width:100%;height:100%;object-fit:cover;animation:vvz 6s ease-in-out infinite alternate}.as8-vv.play .face{box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 40%,transparent)}
.as8-vv .mouth{position:absolute;left:50%;bottom:22%;width:16px;height:4px;margin-left:-8px;border-radius:50%;background:#3a1020cc;transition:height .08s,width .08s}
@keyframes vvz{from{transform:scale(1.05)}to{transform:scale(1.18) translateY(-3px)}}
.as8-mouth-ov{position:absolute;left:50%;top:38%;width:22px;height:5px;margin-left:-11px;border-radius:50%;background:#2a0b18aa;z-index:2;pointer-events:none;display:none}
.as8-lips #chat-bg .as8-mouth-ov{display:block}
`);
const VIS={a:[18,9],e:[16,6],i:[12,5],o:[10,10],u:[8,8],m:[14,2],b:[14,2],p:[14,2],f:[14,4]," ":[12,2]};
function lipSync(mouth,text,ms){ const s=X.plain(text).toLowerCase(); const step=Math.max(45,ms/Math.max(1,s.length)); let i=0; const t=setInterval(()=>{ const ch=s[i++]||" "; const v=VIS[ch]||[13,4]; mouth.style.width=v[0]+"px"; mouth.style.height=v[1]+"px"; if(i>s.length){ clearInterval(t); mouth.style.height="2px"; } },step); return t; }
X.lipSync=lipSync;
it(151,"Video-voice message from them",async ()=>{ const c=current; const line=["[warm] Hey, I recorded this for you. I hope your day is kind to you.","[playful] Guess who? Just checking you're still thinking about me.","[soft] Short message: drink water, rest a little, and text me later."][A.hash(c.id+dayStr())%3];
  const d=X.card('<div class="as8-vv"><div class="face">'+pic(c)+'<i class="mouth"></i></div><div><b>🎥 Video message</b><br><small>'+esc(X.plain(line))+'</small><br><button type="button" class="as-pill-btn">▶ Play</button></div></div>');
  d.querySelector("button").onclick=async ()=>{ const v=d.querySelector(".as8-vv"); v.classList.add("play"); const m=d.querySelector(".mouth"); let t=null; try{ const b=await clip(line,c); const a=ac(); const dur=(await a.decodeAudioData(await b.arrayBuffer())).duration*1000; t=lipSync(m,line,dur); await playBlob(b,{cid:c.id}); }catch(_){ t=lipSync(m,line,X.plain(line).length*70); await say(line,c); } clearInterval(t); v.classList.remove("play"); }; },{chat:true});
it(195,"Lip-sync mouth while they speak",()=>{ const on=!S.get("lips",false); S.set("lips",on); paintLips(); toast(on?"Mouth moves on the portrait while they talk":"Lip-sync off"); });
function paintLips(){ const bg=document.getElementById("chat-bg"); if(!bg) return; document.documentElement.classList.toggle("as8-lips",!!S.get("lips",false)); if(!bg.querySelector(".as8-mouth-ov")) bg.appendChild(el("i",{class:"as8-mouth-ov"})); }
setInterval(()=>{ if(!S.get("lips",false)) return; const m=document.querySelector("#chat-bg .as8-mouth-ov"); if(!m) return paintLips(); if(speaking()){ const v=Object.values(VIS)[Math.floor(Math.random()*9)]; m.style.width=v[0]+4+"px"; m.style.height=v[1]+"px"; } else m.style.height="3px"; },110);

/* ---------- 152 / 176 · reply language + lessons (follow the device language) ---------- */
const devLang=()=>{ const l=String((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase().split("-")[0]; return l==="pcm"?"en":l; };
const devLangName=()=>{ const l=devLang(); try{ return new Intl.DisplayNames(["en"],{type:"language"}).of(l)||l }catch(_){ return l } };
it(152,"Reply language (follows your device)",()=>{ const id=current.id; const dl=devLang(); const langs=(typeof AS_LANGS!=="undefined"?AS_LANGS:[["auto","Match my messages"],["en","English"]]);
  const opts=[["Match my messages","","auto"],["Device language ("+devLangName()+")","",langs.some(x=>x[0]===dl)?dl:"en"]].concat(langs.filter(x=>x[0]!=="auto"&&x[0]!==dl).map(x=>[x[1],"",x[0]]));
  X.choose("Reply language for "+current.short,"They'll answer (and speak) in this language.",opts,v=>{ store.set("clang_"+id,v); toast("Language set"); }); },{chat:true});
const LESSON_EN=["Good morning","Thank you","How are you?","Goodbye"];
async function lessonPhrases(){ const l=devLang(); if(l==="en"||typeof translateLine!=="function") return LESSON_EN.map(p=>[p,""]);
  const out=[]; for(const p of LESSON_EN){ let t=p; try{ t=(await translateLine(p,l))||p }catch(_){} out.push([t,t===p?"":p]); } return out; }
it(176,"Language-lesson clips",async ()=>{ const c=current; const b=sheet("u8-lesson","🗣 Language lessons with "+c.short,"Phrases in your device language ("+devLangName()+"). Tap a phrase to hear it."); const w=el("div",{class:"as-chips"}); b.appendChild(w); openSheet("u8-lesson");
  const ph=await lessonPhrases(); ph.forEach(([p,m])=>{ const x=el("button",{type:"button",class:"as-chip"},esc(p)+(m?" · <small>"+esc(m)+"</small>":"")); x.onclick=()=>playLine(p,c); w.appendChild(x); }); },{chat:true});

/* ---------- ambience engine: 153, 169, 197, 156, 189, 198 ---------- */
const AMB={rain:"🌧 Rain",market:"🛒 Market",ocean:"🌊 Ocean",cafe:"☕ Café",night:"🌙 Night window",crowd:"👥 Crowd murmur"};
let amb=null;
function noiseBuf(a,kind){ const len=a.sampleRate*3, b=a.createBuffer(1,len,a.sampleRate), d=b.getChannelData(0); let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; if(kind==="ocean"||kind==="night"){ last=(last+.02*w)/1.02; d[i]=last*3.5; } else d[i]=w*.5; } return b; }
function startAmb(kind){ stopAmb(); const a=ac(); if(!a) return; const src=a.createBufferSource(); src.buffer=noiseBuf(a,kind); src.loop=true; const f=a.createBiquadFilter(); const g=a.createGain(); g.gain.value=.0001;
  f.type={rain:"highpass",market:"bandpass",ocean:"lowpass",cafe:"bandpass",night:"lowpass",crowd:"bandpass"}[kind]; f.frequency.value={rain:2500,market:900,ocean:500,cafe:1200,night:300,crowd:700}[kind]; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  const base={rain:.12,market:.07,ocean:.25,cafe:.06,night:.15,crowd:.08}[kind]; g.gain.setTargetAtTime(base,a.currentTime,1.2);
  let lfo=null; if(kind==="ocean"){ lfo=a.createOscillator(); const lg=a.createGain(); lfo.frequency.value=.12; lg.gain.value=base*.7; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
  let clinks=null; if(kind==="cafe"||kind==="market"){ clinks=setInterval(()=>{ if(Math.random()<.3) tone(2000+Math.random()*1500,1800,.06,.012); },900); }
  amb={kind,src,g,base,lfo,clinks}; }
function stopAmb(){ if(!amb) return; try{ const a=ac(); amb.g.gain.setTargetAtTime(.0001,a.currentTime,.4); const s=amb.src, l=amb.lfo; setTimeout(()=>{ try{ s.stop(); if(l) l.stop(); }catch(_){} },1500); clearInterval(amb.clinks); }catch(_){} amb=null; }
X.startAmb=startAmb; X.stopAmb=stopAmb;
/* 156/169 duck under speech; 198 duck on alert tones */
let duckUntil=0;
setInterval(()=>{ if(!amb) return; const a=ac(); if(!a) return; const duck=(S.get("duck",true)&&speaking())||Date.now()<duckUntil; amb.g.gain.setTargetAtTime(duck?amb.base*(amb.kind==="crowd"?.1:.3):amb.base,a.currentTime,.3); },250);
const _tone=tone; tone=function(f1,f2,dur,vol){ if(f1===740&&f2===1180&&current&&!groupMembers&&S.get("chime",false)){ const h=A.hash(current.id); const base=[523,587,659,698,784,880][h%6]; duckUntil=Date.now()+600; _tone(base,base*([1.25,1.5,1.33][h%3]),.12,vol); setTimeout(()=>_tone(base*1.5,base*1.5,.1,vol*.8),110); return; } if(vol>=.04) duckUntil=Date.now()+500; return _tone.apply(this,arguments); };
it(153,"Ambient rain, market or ocean",()=>X.choose("Ambience","Plays softly under the chat.",Object.keys(AMB).filter(k=>k!=="crowd").map(k=>[AMB[k],"",k]).concat([["Off","",""]]),k=>{ if(k){ startAmb(k); S.set("amb",k); } else { stopAmb(); S.set("amb",""); } }));
it(169,"Crowd murmur that fades when they speak",()=>{ startAmb("crowd"); S.set("amb","crowd"); toast("Crowd murmur on. It quiets down when they speak"); });
it(197,"Call ambience: café or night window",()=>X.choose("Call ambience","Starts with every voice call.",[["☕ Café","","cafe"],["🌙 Night window","","night"],["🌧 Rain","","rain"],["None","",""]],k=>{ S.set("callAmb",k); toast(k?"Call ambience set":"Off"); }));
it(156,"Earpiece mode: duck other sounds",()=>{ const on=!S.get("duck",true); S.set("duck",on); toast(on?"Background sounds dip while they speak":"No ducking"); });
it(198,"Duck audio for alerts",()=>toast("Ambience dips briefly whenever an alert sound plays"));
it(189,"Sleep timer that fades the voice",()=>X.choose("Sleep timer","Fades voices and ambience out.",[["10 minutes","",10],["20 minutes","",20],["45 minutes","",45],["Cancel","",0]],m=>{ clearTimeout(W.__u8sleep); if(!m) return toast("Sleep timer off"); W.__u8sleep=setTimeout(()=>{ stopAmb(); try{ stopAllSpeech(); }catch(_){} stopPlayer(); toast("🌙 Sleep timer: goodnight"); },m*60000); toast("Fading out in "+m+" min"); }));

/* ---------- 154 humming while thinking ---------- */
const _st=showTyping; showTyping=function(on){ const r=_st.apply(this,arguments); if(on&&S.get("hum",false)&&current){ const h=A.hash(current.id); const n=[262,294,330,349,392]; [0,1,2].forEach(i=>setTimeout(()=>_tone(n[(h+i)%5]*(charGender(current)==="male"?.5:1),n[(h+i+1)%5]*(charGender(current)==="male"?.5:1),.32,.02),i*330)); } return r; };
it(154,"Humming while they think",()=>{ const on=!S.get("hum",false); S.set("hum",on); toast(on?"They hum softly while typing":"Humming off"); });

/* ---------- 157 voicemail / 158 call waiting / 159 duo call / 177 + 184 call summary / 187 knock / 174 music mute ---------- */
const _mp=markPing; markPing=function(id,last,unread){ const r=_mp.apply(this,arguments); try{ if(unread){ const vm=S.get("vm",[]); vm.push({id,t:String(last||"").replace(/^💬\s*/,""),ts:Date.now()}); S.set("vm",vm.slice(-30)); } }catch(_){} return r; };
function openVM(){ const vm=S.get("vm",[]); const b=sheet("u8-vm","📼 Voicemail",vm.length?"Missed messages they left while you were away.":"No voicemail yet."); const w=el("div",{class:"as-list"}); vm.slice().reverse().forEach(v=>{ const c=byId(v.id); if(!c) return; const x=A.charItem(c,new Date(v.ts).toLocaleString()+" · “"+X.plain(v.t).slice(0,50)+"”",()=>playLine(v.t,c)); w.appendChild(x); }); b.appendChild(w); if(vm.length){ const cl=el("button",{type:"button",class:"as-pill-btn",style:"margin-top:.5rem"},"Clear all"); cl.onclick=()=>{ S.set("vm",[]); openVM(); }; b.appendChild(cl); } openSheet("u8-vm"); }
it(157,"Voicemail inbox",openVM);
let callLog=[]; const capObs=new MutationObserver(()=>{ const t=(document.getElementById("call-caption")||{}).textContent||""; if(t&&callLog[callLog.length-1]!==t) callLog.push(t); });
safe("cap",()=>{ const c=document.getElementById("call-caption"); if(c) capObs.observe(c,{childList:true,subtree:true,characterData:true}); });
const _call=call; call=function(kind){ if(kind==="Video"||!current||ASC.on) return _call.apply(this,arguments); callLog=[]; const args=arguments, self=this;
  try{ if(A.stopMusic&&S.get("callMusicOff",true)) A.stopMusic(); }catch(_){}
  const k=S.get("callAmb",""); if(k) startAmb(k);
  if(S.get("knock",true)&&!W.__u8smoke){ [0,180,360].forEach(t=>setTimeout(()=>_tone(140,90,.08,.09),t)); [700,1050,1400].forEach(t=>setTimeout(()=>_tone(90,70,.06,.05),t)); setTimeout(()=>_call.apply(self,args),1600); }
  else _call.apply(self,args);
  if(S.get("callWait",true)) setTimeout(()=>{ if(!ASC.on||!ASC.t0) return; const o=A.originals().filter(x=>x.id!==(ASC.who||{}).id)[A.hash(dayStr())%20]; if(!o) return; const bar=el("div",{class:"as8-undo",style:"bottom:9rem;z-index:300"},"📞 "+esc(o.short)+" is calling…"); const h=el("button",{type:"button"},"Hold & answer"); const d=el("button",{type:"button",style:"background:#444"},"Decline"); bar.appendChild(h); bar.appendChild(d); document.body.appendChild(bar); const kill=setTimeout(()=>bar.remove(),9000); d.onclick=()=>{ clearTimeout(kill); bar.remove(); const vm=S.get("vm",[]); vm.push({id:o.id,t:"Hey, sorry I missed you. Call me back when you're free!",ts:Date.now()}); S.set("vm",vm); }; h.onclick=()=>{ clearTimeout(kill); bar.remove(); const held=ASC.who; endCall(); toast(held.short+" is on hold"); openChat(o.id); setTimeout(()=>call("Voice"),700); }; },45000);
};
const _end=endCall; endCall=function(){ const was=ASC.on, who=ASC.who, dur=ASC.t0?Date.now()-ASC.t0:0; const r=_end.apply(this,arguments); stopAmb(); if(S.get("amb","")) startAmb(S.get("amb",""));
  if(was&&dur>3000&&who){ const lines=callLog.slice(); const sum=lines.length?"We talked for "+callFmt(dur)+". "+(lines.length>1?"You covered "+lines.length+" topics; the last thing I said was “"+X.plain(lines[lines.length-1]).slice(0,80)+"”.":"Short and sweet."):"A quick call, "+callFmt(dur)+".";
    const d=X.card("<h4>📞 Call recap</h4>"+esc(sum)+(lines.length?'<br><button type="button" class="as-pill-btn" style="margin-top:.4rem">📋 Copy transcript</button>':"")); const b=d.querySelector("button"); if(b) b.onclick=()=>copyText(lines.map(l=>who.short+": "+X.plain(l)).join("\n")).then(ok=>toast(ok?"Transcript copied":"Copy failed"));
    if(S.get("callRecapVoice",true)&&!voicesMuted()) setTimeout(()=>say("[gentle] "+sum,who),600); }
  return r; };
it(158,"Call waiting: hold one, answer another",()=>{ const on=!S.get("callWait",true); S.set("callWait",on); toast(on?"During long calls another character may call in":"Call waiting off"); });
it(177,"Spoken summary after you hang up",()=>{ const on=!S.get("callRecapVoice",true); S.set("callRecapVoice",on); toast(on?"They'll recap the call aloud":"Recap shown, not spoken"); });
it(184,"Copyable live transcript after a call",()=>toast("After a call, tap 📋 Copy transcript on the recap card"));
it(187,"Door-knock and footsteps before a call",()=>{ const on=!S.get("knock",true); S.set("knock",on); toast(on?"Knock knock: calls start with footsteps":"Off"); });
it(174,"Mute music during calls",()=>{ const on=!S.get("callMusicOff",true); S.set("callMusicOff",on); toast(on?"Theme music stops when a call starts":"Music keeps playing in calls"); });
it(159,"Group voice call with two characters",()=>{ const a=current; X.pickChar("Add who to the call?",b=>{ const lines=[[a,"[happy] Okay, we're both here! Say hi."],[b,"[playful] Hi! "+a.short+" wouldn't stop talking about you."],[a,"[shy] I did not! …Maybe a little."],[b,"[warm] So, what are we talking about tonight?"]];
  const box=X.card('<h4>📞 Group call · '+esc(a.short)+' & '+esc(b.short)+'</h4><div class="u8gc"></div><button type="button" class="as-pill-btn">■ End</button>'); const out=box.querySelector(".u8gc"); let stop=false; box.querySelector("button").onclick=()=>{ stop=true; try{ stopAllSpeech(); }catch(_){} stopPlayer(); };
  (async()=>{ for(const [c,l] of lines){ if(stop) break; out.insertAdjacentHTML("beforeend","<div><b>"+esc(c.short)+":</b> "+esc(X.plain(l))+"</div>"); await say(l,c); await new Promise(r=>setTimeout(r,W.__u8smoke?10:300)); } })(); },c=>c.id!==a.id); },{chat:true});

/* ---------- 161 captions / 163 sounds / 164 alarm / 165 walking / 167 intensity / 168 whisper / 170 audiobook / 175 diary / 179 workout / 181 skin / 182+193 EQ / 183 fillers / 185 quality / 186 starred / 190 interrupt / 192 chime / 194 repeat / 196 offline ---------- */
A.css(".bubble.vnote.as8-cap .vtext{display:block!important;opacity:.9}");
A.decor(b=>{ if(S.get("captions",true)&&b.classList.contains("vnote")) b.classList.add("as8-cap"); });
it(161,"Auto-captions on voice notes",()=>{ const on=!S.get("captions",true); S.set("captions",on); document.querySelectorAll(".bubble.vnote").forEach(b=>b.classList.toggle("as8-cap",on)); toast(on?"Captions on":"Captions off"); });
it(163,"Laugh, sigh and gasp library",()=>{ const b=sheet("u8-sfx","😆 Sounds from "+current.short,"Tap to hear them."); const w=el("div",{class:"as-chips"}); [["😆 Laugh","[laughs] Hahaha!"],["😮‍💨 Sigh","[sighs] Haaah…"],["😲 Gasp","[gasps] Oh!"],["🤭 Giggle","[giggles] Hehe."],["😤 Huff","[annoyed] Hmph."],["🥱 Yawn","[sleepy] Hwaaah…"]].forEach(([l,t])=>{ const x=el("button",{type:"button",class:"as-chip"},l); x.onclick=()=>playLine(t,current); w.appendChild(x); }); b.appendChild(w); openSheet("u8-sfx"); },{chat:true});
function alarmTick(){ const al=S.get("alarm",null); if(!al) return; const now=new Date(); const k=now.toDateString(); if(al.last===k) return; const [h,m]=al.t.split(":").map(Number); if(now.getHours()>h||(now.getHours()===h&&now.getMinutes()>=m)){ al.last=k; S.set("alarm",al); const c=byId(al.id); if(!c) return; toast("⏰ "+c.short+": wake up!"); playLine("[cheerful] Good morning! It's time to get up. I believe in you today.",c); try{ if(W.Notification&&Notification.permission==="granted") new Notification(c.short+" says good morning",{body:"Your AnimeSoul alarm",icon:"icon-192.png"}); }catch(_){} } }
setInterval(()=>safe("alarm",alarmTick),30000);
it(164,"Morning alarm in their voice",()=>{ const id=current.id; X.askText("Morning alarm","Rings in "+current.short+"'s voice while AnimeSoul is open (phones may pause it in the background).","07:00",(S.get("alarm",{})||{}).t||"07:00",v=>{ if(!/^\d{1,2}:\d{2}$/.test(v)) return toast("Use HH:MM, e.g. 06:30"); S.set("alarm",{id,t:v,last:new Date().toDateString()===new Date().toDateString()&&new Date().getHours()*60+new Date().getMinutes()>=(+v.split(":")[0])*60+(+v.split(":")[1])?new Date().toDateString():""}); try{ if(W.Notification&&Notification.permission==="default") Notification.requestPermission(); }catch(_){} toast("Alarm set for "+v); },"time"); },{chat:true});
it(165,"Walking mode: listen to the chat",async ()=>{ const c=current; const ls=histGet(c.id).filter(e=>e.w==="them").slice(-6).map(e=>e.t); if(!ls.length) return toast("Nothing to read yet"); toast("🚶 Reading the last "+ls.length+" messages at a walking pace"); for(const l of ls){ if(current!==c) break; await say(l,c); await new Promise(r=>setTimeout(r,W.__u8smoke?5:900)); } },{chat:true});
it(167,"Voice emotion intensity",()=>{ const b=sheet("u8-int","Voice intensity","For voice clips you play, save or share."); const r=el("input",{type:"range",min:"0",max:"100",step:"10",style:"width:100%"}); r.value=S.get("intensity",50); const l=el("p",{class:"as-note"}); const sy=()=>{ S.set("intensity",+r.value); l.textContent=r.value<30?"Subdued":r.value>70?"Very expressive":"Natural"; }; r.oninput=sy; sy(); b.appendChild(r); b.appendChild(l); openSheet("u8-int"); });
it(168,"Whisper-only bedtime mode",()=>{ const on=!S.get("whisperMode",false); S.set("whisperMode",on); toast(on?"🌙 Clips are whispered, softer":"Whisper mode off"); });
it(170,"Audiobook of their backstory",async ()=>{ const c=current; const t=X.traits?X.traits(c):null; const parts=["Chapter one. "+prolog(c)]; if(t) parts.push("Chapter two. "+c.short+" works as a "+t.job[0]+", collects "+t.collect+", and dreams of being able to "+t.goal+".","Chapter three. They are afraid of "+t.fear+", but they "+t.moral+". And lately, they've been thinking about you.");
  const d=X.card("<h4>🎧 "+esc(c.short)+": the audiobook</h4>"+parts.map(p=>"<p style='margin:.3rem 0'>"+esc(p)+"</p>").join("")); for(const p of parts){ if(current!==c) break; await say(p,c); } },{chat:true});
it(175,"A daily voice diary",()=>{ const c=current; const t=X.traits?X.traits(c):null; const line="[soft] Voice diary, "+new Date().toLocaleDateString([], {weekday:"long"})+". "+(t?"Worked my "+t.job[0]+" shift, watered "+t.plant+". ":"")+"I kept thinking I should tell you about my day. So… here it is."; const d=X.card("<h4>🎙 Voice diary</h4>"+esc(X.plain(line))+'<br><button type="button" class="as-pill-btn">▶ Play</button>'); d.querySelector("button").onclick=()=>playLine(line,c); },{chat:true});
it(179,"Countdown and workout calls",()=>X.choose("Workout with "+current.short,"",[["10 squats","",["Squat",10,2500]],["30-second plank","",["Plank",3,10000]],["5-4-3-2-1 countdown","",["Count",5,1000]]],([n,reps,gap])=>{ const c=current; let i=0; say("[energetic] Okay! "+n+", let's go!",c); const t=setInterval(()=>{ i++; if(i>reps){ clearInterval(t); say("[proud] Done! You did amazing.",c); addAff(c.id,4); return; } say(n==="Count"?String(reps-i+1):n==="Plank"?(i*10)+" seconds!":String(i),c); },W.__u8smoke?20:gap); }),{chat:true});
it(181,"Voice skin: older, younger or hoarse",()=>{ const id=current.id; X.choose("Voice skin","For clips you play, save or share.",[["Normal","",""],["Older","","older"],["Younger","","younger"],["Hoarse (sick day)","","hoarse"]],v=>{ S.set("skin_"+id,v); toast("Voice skin saved"); }); },{chat:true});
function openEQ(cid){ const k="eq_"+(cid||"all"); const v=S.get(k,{bass:0,treble:0}); const b=sheet("u8-eq","🎚 "+(cid?"Studio EQ for "+(byId(cid)||{}).short:"Voice equalizer"),"For clips you play here."); const pre=el("div",{class:"as-chips"}); [["Flat",0,0],["Warm",5,-2],["Bright",-1,6],["Deep",8,-4],["Radio clear",-4,4]].forEach(([n,ba,tr])=>{ const x=el("button",{type:"button",class:"as-chip"},n); x.onclick=()=>{ S.set(k,{bass:ba,treble:tr}); openEQ(cid); }; pre.appendChild(x); }); b.appendChild(pre);
  ["bass","treble"].forEach(p=>{ b.appendChild(el("p",{class:"as-note"},p)); const r=el("input",{type:"range",min:"-12",max:"12",step:"1",style:"width:100%"}); r.value=v[p]||0; r.oninput=()=>{ const o=S.get(k,{bass:0,treble:0}); o[p]=+r.value; S.set(k,o); }; b.appendChild(r); }); openSheet("u8-eq"); }
it(182,"Studio EQ presets per character",()=>openEQ(current.id),{chat:true});
it(193,"Voice equalizer: bass and treble",()=>openEQ(null));
const _reply=reply; reply=function(){ let s=_reply.apply(this,arguments); try{ if(S.get("noFillers",false)) s=s.replace(/(^|\]\s*|\.\s+)(mm+[-…. ,]*|um+[,. …]*|hmm+[,. …]*|uh+[,. …]*)/gi,"$1").replace(/^\s+/,""); }catch(_){} return s; };
it(183,"Turn off “um” and “hmm” fillers",()=>{ const on=!S.get("noFillers",false); S.set("noFillers",on); toast(on?"Fillers removed from replies":"Fillers back on"); });
it(185,"Audio quality: low data or high fidelity",()=>X.choose("Audio quality","",[["High fidelity (studio voices)","","high"],["Low data (device voice only)","","low"]],v=>{ S.set("quality",v); toast(v==="low"?"Low-data audio":"High-fidelity audio"); }));
it(186,"They read your starred messages aloud",async ()=>{ const s=S.get("starred",[]).slice(-5); if(!s.length) return toast("Star some messages first"); for(const x of s){ await say(x.t,current); } },{chat:true});
safe("interrupt",()=>{ const i=document.getElementById("input"); if(i) i.addEventListener("input",()=>{ if(speaking()&&S.get("interruptCue",true)&&i.value.length===1){ try{ stopAllSpeech(); }catch(_){} toast("🤫 "+(current?current.short:"They")+" stops to listen"); } }); });
it(190,"Interruption cue when you talk over them",()=>{ const on=!S.get("interruptCue",true); S.set("interruptCue",on); toast(on?"Start typing and they'll pause to listen":"Off"); });
it(192,"A unique chime per character",()=>{ const on=!S.get("chime",false); S.set("chime",on); toast(on?"Each character now has their own message chime":"Default chime"); if(on) tone(740,1180,.14,.05); });
it(194,"Repeat last sentence",()=>{ const s=X.plain(lastBot||"").split(/(?<=[.!?…])\s+/).filter(Boolean).pop(); if(s) say(s,current); },{chat:true});
it(196,"Offline voice pack for a favourite",async ()=>{ const c=current; const lines=[voice(c).hi,"Good morning!","Goodnight. Sleep well.","I missed you.","Tell me everything.","Haha, you're funny.","I'm proud of you.","Take care of yourself today."]; let ok=0; toast("Saving "+lines.length+" lines for offline…"); for(const l of lines){ try{ await clip(l,c); ok++; }catch(_){ } } S.set("offlinePack",c.id); toast(ok?"Saved "+ok+" voice lines for "+c.short+" (the device voice covers the rest offline)":"Couldn't save clips right now"); },{chat:true});

/* ---------- 171 stingers / 191 radio play (hooks used by Story Studio) ---------- */
X.stinger=function(){ [[196,98,.5],[294,147,.5],[392,196,.7]].forEach(([a,b,d],i)=>setTimeout(()=>_tone(a,b,d,.07),i*120)); };
it(171,"Beat-drop stingers for big reveals",()=>{ const on=!S.get("stingers",true); S.set("stingers",on); toast(on?"Big story moments get a stinger":"Stingers off"); if(on) X.stinger(); });
it(191,"Radio-play mode for stories",()=>{ const on=!S.get("radioplay",false); S.set("radioplay",on); toast(on?"📻 Story Studio scenes are read aloud":"Radio-play off"); });

/* ---------- 172 record your line, hear them answer / 173 mic cleanup / 180 push-to-talk ---------- */
let micUsed=0; document.addEventListener("pointerdown",e=>{ if(e.target.closest&&e.target.closest("#hold-talk,[data-act=voice]")) micUsed=Date.now(); },true);
const _mav=maybeAutoVoice; maybeAutoVoice=function(text){ if(S.get("voiceBack",true)&&Date.now()-micUsed<30000&&!(store.get("autoVoice",false))){ return _mav.call(this,text,{evenIfOff:true}); /* same guards as auto voice: not during calls, muted respected, queued after the current line */ } return _mav.apply(this,arguments); };
it(172,"Speak your line, hear them answer aloud",()=>{ const on=!S.get("voiceBack",true); S.set("voiceBack",on); toast(on?"When you use the mic, they answer out loud":"Off"); });
safe("mic clean",()=>{ const md=navigator.mediaDevices; if(!md||!md.getUserMedia||md.__u8) return; const g=md.getUserMedia.bind(md); md.getUserMedia=function(c){ try{ if(S.get("micClean",true)&&c&&c.audio){ const a=c.audio===true?{}:Object.assign({},c.audio); a.noiseSuppression=true; a.echoCancellation=true; a.autoGainControl=true; c=Object.assign({},c,{audio:a}); } }catch(_){} return g(c); }; md.__u8=true; });
it(173,"Mic cleanup for clearer voice notes",()=>{ const on=!S.get("micClean",true); S.set("micClean",on); toast(on?"Noise suppression and echo cancel on":"Mic cleanup off"); });
it(180,"Push-to-talk in group chats",()=>toast("Hold the 🎤 button in any chat, including group chats, to talk"));

/* ---------- 188 duet scoring / 200 preview before sending ---------- */
it(188,"Sing-along duet scoring",async ()=>{ const c=current; const b=sheet("u8-duet","🎤 Duet with "+c.short,"Sing along for 15 seconds. We score how steadily you sing (on this device; nothing is uploaded)."); const out=el("p",{class:"as-note"},"Tap start, then sing!"); const go=el("button",{type:"button",class:"cta"},"Start"); b.appendChild(out); b.appendChild(go); openSheet("u8-duet");
  go.onclick=async ()=>{ let st; try{ st=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(_){ return out.textContent="Mic permission is needed to score."; } const a=ac(); const an=a.createAnalyser(); an.fftSize=1024; a.createMediaStreamSource(st).connect(an); const d=new Float32Array(an.fftSize); let voiced=0,total=0; const mel=[392,440,494,523,494,440,392,349]; mel.forEach((f,i)=>setTimeout(()=>_tone(f,f,.5,.04),i*1800));
    const t=setInterval(()=>{ an.getFloatTimeDomainData(d); let s=0; for(const x of d) s+=x*x; const rms=Math.sqrt(s/d.length); total++; if(rms>.02) voiced++; out.textContent="Listening… "+Math.round(voiced/total*100)+"% in tune with the beat"; },100);
    setTimeout(()=>{ clearInterval(t); st.getTracks().forEach(x=>x.stop()); const sc=Math.min(100,Math.round(voiced/Math.max(1,total)*120)); out.textContent="Score: "+sc+"/100 "+(sc>80?"🌟 Amazing!":sc>50?"🎶 Nice!":"🙂 Keep practising!"); addAff(c.id,Math.round(sc/20)); },15000); }; },{chat:true});
it(200,"Hold to record, preview, then send a voice note",()=>{ const b=sheet("u8-rec","🎙 Voice note","Hold to record. Listen back before you send."); const btn=el("button",{type:"button",class:"cta"},"Hold to record"); const pv=el("div"); b.appendChild(btn); b.appendChild(pv); openSheet("u8-rec"); let mr=null, chunks=[], stream=null;
  const start=async e=>{ e.preventDefault(); try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(_){ return toast("Mic permission needed"); } chunks=[]; mr=new MediaRecorder(stream); mr.ondataavailable=x=>chunks.push(x.data); mr.onstop=()=>{ stream.getTracks().forEach(t=>t.stop()); const blob=new Blob(chunks,{type:mr.mimeType||"audio/webm"}); const url=URL.createObjectURL(blob); pv.innerHTML='<audio controls src="'+url+'" style="width:100%;margin:.5rem 0"></audio>'; const send=el("button",{type:"button",class:"cta"},"Send"); send.onclick=()=>{ closeSheet("u8-rec"); const r=new FileReader(); r.onload=()=>{ addMsg("🎙 Voice note","me",'<div>🎙 Voice note</div><audio controls src="'+r.result+'" style="max-width:220px"></audio>'); X.say("[delighted] I love hearing your voice. Play it again for me later?"); }; r.readAsDataURL(blob); }; const redo=el("button",{type:"button",class:"as-pill-btn",style:"margin-left:.4rem"},"Re-record"); redo.onclick=()=>{ pv.innerHTML=""; }; pv.appendChild(send); pv.appendChild(redo); }; mr.start(); btn.textContent="Recording… release to stop"; };
  const end=()=>{ if(mr&&mr.state==="recording"){ mr.stop(); btn.textContent="Hold to record"; } };
  btn.addEventListener("pointerdown",start); btn.addEventListener("pointerup",end); btn.addEventListener("pointerleave",end); },{chat:true});

/* resume saved ambience when a chat opens */
const _oc=openChat; openChat=function(){ const r=_oc.apply(this,arguments); safe("amb",()=>{ const k=S.get("amb",""); if(k&&(!amb||amb.kind!==k)) startAmb(k); paintLips(); }); return r; };
A.more("🔊","Sound & voice","Ambience, filters, EQ",()=>X.openHub(K));
A.whatsNew(["🔊 Voice & audio: video-voice messages, voice filters, save or share voice clips, ambience, call recaps, voicemail, language lessons in your device language, EQ, alarms and more"],"u8s4");
})();
