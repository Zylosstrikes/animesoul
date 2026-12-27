/* AnimeSoul: Personal Watchlist, Episode Tracker, Daily Watch Streak, Top Picks shelf.
   Everything is stored in this browser (localStorage via the app's store helper). No backend. */
(function(){
  "use strict";
  if (window.__asWatch) return; window.__asWatch = true;

  var WL_KEY = "watchlist_v1";      // { id: { s: "plan"|"watching"|"done", ep: n, t: ms } }
  var ST_KEY = "watchstreak_v1";    // { cur, best, last: "YYYY-MM-DD", days: { "YYYY-MM-DD": eps } }
  var STATUS = ["plan", "watching", "done"];
  var LABEL = { plan: "Watchlist", watching: "Watching", done: "Completed" };

  function $(s, r){ return (r || document).querySelector(s); }
  function E(s){ try { return esc(s); } catch(_) { return String(s == null ? "" : s).replace(/[&<>"']/g, function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]; }); } }
  function say(t){ try { toast(t); } catch(_) {} }
  function buzz_(n){ try { buzz(n); } catch(_) {} }
  function get(k, d){ try { return store.get(k, d); } catch(_) { return d; } }
  function set(k, v){ try { store.set(k, v); } catch(_) {} }
  function charOf(id){ try { return byId(id); } catch(_) { return null; } }
  function picOf(c){ try { return pic(c, "", false, true); } catch(_) { return '<div class="ph"></div>'; } }

  function dayKey(d){ d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function shiftDay(key, n){ var p = key.split("-").map(Number); var d = new Date(p[0], p[1] - 1, p[2] + n); return dayKey(d); }

  /* ---------- watchlist data ---------- */
  function wl(){ var w = get(WL_KEY, {}); return (w && typeof w === "object" && !Array.isArray(w)) ? w : {}; }
  function entry(id){ return wl()[id] || null; }
  function saveWl(w){ set(WL_KEY, w); }

  function cycleStatus(id){
    var w = wl(), e = w[id];
    if (!e) { w[id] = { s: "plan", ep: 0, t: Date.now() }; say("Added to your Watchlist"); }
    else if (e.s === "plan") { e.s = "watching"; e.t = Date.now(); say("Now Watching"); }
    else if (e.s === "watching") { e.s = "done"; e.t = Date.now(); say("Marked Completed"); }
    else { delete w[id]; say("Removed from your Watchlist"); }
    saveWl(w); buzz_(15); refreshAll();
  }
  function setStatus(id, s){
    var w = wl();
    if (!s) { delete w[id]; }
    else { var e = w[id] || { ep: 0 }; e.s = s; e.t = Date.now(); w[id] = e; }
    saveWl(w); refreshAll();
  }
  function removeItem(id){ var w = wl(); delete w[id]; saveWl(w); say("Removed from your Watchlist"); refreshAll(); }

  function addEpisode(id, delta){
    delta = delta || 1;
    var w = wl(), e = w[id] || { s: "watching", ep: 0 };
    e.ep = Math.max(0, (e.ep || 0) + delta);
    if (delta > 0 && e.s === "plan") e.s = "watching";
    var tot = totalOf(e);
    if (delta > 0 && tot && e.ep >= tot && e.s !== "done") { e.s = "done"; setTimeout(function(){ var c = charOf(id); say("🎉 " + (c ? c.short + ": " : "") + "all " + tot + " episodes watched · marked Completed"); }, 1900); }
    e.t = Date.now(); w[id] = e; saveWl(w);
    if (delta > 0) { logEpisodes(delta); buzz_(15); }
    refreshAll();
  }

  /* ---------- episode progress: optional total episodes per title ---------- */
  function totalOf(e){ var t = e && parseInt(e.tot, 10); return (t && t > 0) ? Math.min(t, 9999) : 0; }
  function epLabel(e){ var t = totalOf(e); return "Ep " + ((e && e.ep) || 0) + (t ? " / " + t : ""); }
  function setTotal(id, n){
    var w = wl(), e = w[id];
    if (!e) { e = { s: "plan", ep: 0 }; w[id] = e; }
    n = parseInt(n, 10);
    if (!n || n < 1) { delete e.tot; }
    else {
      e.tot = Math.min(n, 9999);
      if ((e.ep || 0) >= e.tot && e.s !== "done") { e.s = "done"; say("All " + e.tot + " episodes watched · marked Completed"); }
    }
    e.t = Date.now(); saveWl(w); refreshAll();
  }
  function progressBar(e){
    var t = totalOf(e); if (!t) return "";
    var pct = Math.max(0, Math.min(100, Math.round(((e.ep || 0) / t) * 100)));
    return '<div class="asw-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + t + '" aria-valuenow="' + (e.ep || 0) + '" aria-label="Episode progress ' + pct + '%"><i style="width:' + pct + '%"></i></div>';
  }
  function beginTotalEdit(btn, id){
    var e = entry(id) || {};
    var inp = document.createElement("input");
    inp.type = "number"; inp.min = "0"; inp.max = "9999"; inp.step = "1";
    inp.setAttribute("inputmode", "numeric");
    inp.className = "asw-totin";
    inp.value = totalOf(e) ? String(totalOf(e)) : "";
    inp.placeholder = "Total";
    var c = charOf(id);
    inp.setAttribute("aria-label", "Total episodes" + (c ? " of " + c.short : "") + " (0 to clear)");
    btn.parentNode.replaceChild(inp, btn);
    try { inp.focus(); inp.select(); } catch(_) {}
    var done = false;
    function commit(){
      if (done) return; done = true;
      var v = String(inp.value || "").trim();
      if (v === "") { refreshAll(); return; }
      var before = totalOf(entry(id));
      setTotal(id, v);
      var ne = entry(id), after = totalOf(ne);
      if (after && after !== before && !(ne.s === "done" && (ne.ep || 0) >= after)) say("Total episodes set to " + after);
      else if (!after && before) say("Total episodes cleared");
    }
    inp.onkeydown = function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); commit(); }
      else if (ev.key === "Escape") { done = true; refreshAll(); }
    };
    inp.onblur = commit;
  }
  function totalBtn(id){
    var e = entry(id), t = totalOf(e);
    var b = document.createElement("button");
    b.type = "button"; b.className = "asw-btn asw-totbtn" + (t ? " on" : "");
    b.textContent = t ? "/ " + t : "Set total";
    b.title = t ? "Change total episodes" : "Set total episodes";
    var c = charOf(id);
    b.setAttribute("aria-label", (t ? "Change" : "Set") + " total episodes" + (c ? " for " + c.short : ""));
    b.onclick = function(ev){ ev.stopPropagation(); ev.preventDefault(); beginTotalEdit(b, id); };
    return b;
  }
  function watchStats(){
    var w = wl();
    var ids = Object.keys(w).filter(function(id){ return !!charOf(id); });
    var r = { titles: ids.length, eps: 0, done: 0, watching: 0, plan: 0, tracked: 0, left: 0 };
    ids.forEach(function(id){
      var e = w[id], t = totalOf(e);
      r.eps += e.ep || 0;
      if (e.s === "done") r.done++; else if (e.s === "watching") r.watching++; else r.plan++;
      if (t) { r.tracked++; if (e.s !== "done") r.left += Math.max(0, t - (e.ep || 0)); }
    });
    r.pct = r.titles ? Math.round(r.done / r.titles * 100) : 0;
    return r;
  }
  function statsCard(){
    var r = watchStats();
    var card = document.createElement("div");
    card.className = "asw-card asw-wstats"; card.id = "asw-wstats";
    var hint = r.titles
      ? (r.tracked ? r.left + " episode" + (r.left === 1 ? "" : "s") + " left across " + r.tracked + " title" + (r.tracked === 1 ? "" : "s") + " with a total set. " : "Tap <b>Set total</b> on a title to track Ep X / Y progress. ")
        + r.watching + " watching · " + r.plan + " planned."
      : "Add titles from Discover, then log episodes with <b>+1 Ep</b> and set each title's total to see your progress.";
    card.innerHTML = '<div class="asw-head"><h3>📊 Watch stats</h3><small>saved on this device</small></div>'
      + '<div class="asw-stats">'
      + '<div class="asw-stat"><b data-asw-stat="eps">' + r.eps + '</b><span>episodes watched</span></div>'
      + '<div class="asw-stat"><b data-asw-stat="done">' + r.done + '</b><span>completed</span></div>'
      + '<div class="asw-stat"><b data-asw-stat="pct">' + r.pct + '%</b><span>of ' + r.titles + ' title' + (r.titles === 1 ? "" : "s") + ' finished</span></div>'
      + '</div>'
      + (r.titles ? '<div class="asw-bar big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + r.pct + '" aria-label="Share of watchlist completed"><i style="width:' + r.pct + '%"></i></div>' : '')
      + '<p class="asw-hint">' + hint + '</p>';
    return card;
  }

  /* ---------- daily watch streak ---------- */
  function streak(){
    var s = get(ST_KEY, null);
    if (!s || typeof s !== "object") s = { cur: 0, best: 0, last: "", days: {} };
    s.days = s.days || {};
    return s;
  }
  function effective(s){
    var today = dayKey();
    if (!s.last) return 0;
    if (s.last === today || s.last === shiftDay(today, -1)) return s.cur || 0;
    return 0; // a day was missed
  }
  function markActive(){
    var s = streak(), today = dayKey();
    if (s.last === today) return s;
    s.cur = (s.last === shiftDay(today, -1)) ? (s.cur || 0) + 1 : 1;
    s.last = today;
    s.best = Math.max(s.best || 0, s.cur);
    if (s.days[today] == null) s.days[today] = 0;
    // keep only the last 60 days of history
    var keys = Object.keys(s.days).sort();
    while (keys.length > 60) delete s.days[keys.shift()];
    set(ST_KEY, s);
    return s;
  }
  function logEpisodes(n){
    var s = markActive(), today = dayKey();
    s.days[today] = (s.days[today] || 0) + n;
    set(ST_KEY, s);
  }
  function todayEpisodes(){ var s = streak(); return s.days[dayKey()] || 0; }

  /* ---------- styles ---------- */
  var css = document.createElement("style");
  css.id = "asw-css";
  css.textContent = [
    ".asw-streak-badge{display:inline-flex;align-items:center;gap:.25rem;border:1px solid color-mix(in srgb,#ff9f43 45%,transparent);background:linear-gradient(135deg,rgba(255,159,67,.22),rgba(255,92,138,.18));color:var(--text);border-radius:999px;padding:.28rem .6rem;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap}",
    ".asw-streak-badge b{font-weight:800}",
    ".asw-card{border:1px solid var(--line);border-radius:1.25rem;padding:.85rem .95rem;background:linear-gradient(135deg,rgba(255,159,67,.14),rgba(255,92,138,.10) 55%,rgba(124,92,255,.14));margin:0 0 .9rem}",
    ".asw-card .asw-head{display:flex;align-items:center;gap:.5rem;margin-bottom:.6rem}",
    ".asw-card .asw-head h3{margin:0;font-size:.98rem;font-weight:700}",
    ".asw-card .asw-head small{margin-left:auto;color:var(--muted);font-size:.72rem}",
    ".asw-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem}",
    ".asw-stat{border:1px solid var(--line);border-radius:.95rem;padding:.5rem .4rem;text-align:center;background:rgba(0,0,0,.18)}",
    ".asw-stat b{display:block;font-size:1.25rem;font-weight:800;line-height:1.1}",
    ".asw-stat span{display:block;width:auto;font-size:.68rem;color:#d9dbe8;margin-top:.15rem;white-space:normal;overflow:visible}",
    ".asw-week{display:flex;gap:.3rem;justify-content:space-between;margin-top:.6rem}",
    ".asw-week i{flex:1;display:flex;flex-direction:column;align-items:center;gap:.2rem;font-style:normal;font-size:.6rem;color:var(--muted)}",
    ".asw-week i em{font-style:normal;width:100%;height:6px;border-radius:999px;background:rgba(255,255,255,.10)}",
    ".asw-week i.on em{background:linear-gradient(90deg,#ff9f43,var(--accent))}",
    ".asw-week i.today{color:var(--text);font-weight:700}",
    ".asw-hint{margin:.55rem 0 0;font-size:.7rem;color:var(--muted);line-height:1.35}",
    ".asw-head-row{display:flex;align-items:baseline;gap:.5rem;margin:0 0 .6rem}",
    ".asw-head-row .row-title{margin:0}",
    ".asw-head-row small{color:var(--muted);font-size:.7rem}",
    ".asw-head-row button{margin-left:auto;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:999px;padding:.25rem .65rem;font-size:.7rem;cursor:pointer}",
    ".asw-picks{display:flex;gap:.75rem;overflow-x:auto;overflow-y:hidden;padding:.1rem 2px .8rem;margin:0 -2px .3rem;-webkit-overflow-scrolling:touch;scrollbar-width:thin}",
    ".asw-pick{flex:0 0 150px;border:1px solid var(--line);border-radius:1.1rem;overflow:hidden;background:var(--card);display:flex;flex-direction:column}",
    ".asw-pick .asw-art{position:relative;aspect-ratio:3/4;cursor:pointer;background:#111}",
    ".asw-pick .asw-art img,.asw-pick .asw-art .ph{width:100%;height:100%;object-fit:cover;display:block}",
    ".asw-pick .asw-rank{position:absolute;top:.4rem;left:.4rem;font-size:.62rem;font-weight:800;padding:.12rem .45rem;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}",
    ".asw-pick .asw-st{position:absolute;top:.4rem;right:.4rem;font-size:.6rem;font-weight:700;padding:.12rem .45rem;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;border:1px solid rgba(255,255,255,.25)}",
    ".asw-pick .asw-info{padding:.45rem .55rem .1rem}",
    ".asw-pick .asw-info b{display:block;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".asw-pick .asw-info span{display:block;font-size:.66rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".asw-pick .asw-prog{font-size:.64rem;color:var(--muted);padding:0 .55rem}",
    ".asw-acts{display:flex;gap:.3rem;padding:.45rem .5rem .55rem;margin-top:auto}",
    ".asw-btn{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--text);border-radius:999px;padding:.32rem .5rem;font-size:.68rem;font-weight:700;cursor:pointer;white-space:nowrap;line-height:1.2}",
    ".asw-btn.pri{border:0;background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#fff));color:#fff;flex:1}",
    ".asw-btn.on{border-color:color-mix(in srgb,var(--accent) 60%,transparent);background:color-mix(in srgb,var(--accent) 20%,transparent)}",
    ".asw-btn.done{border-color:rgba(80,220,150,.55);background:rgba(80,220,150,.16)}",
    ".asw-btn:disabled{opacity:.45;cursor:default}",
    ".asw-pick .asw-acts{gap:.22rem;padding:.45rem .35rem .55rem}",
    ".asw-pick .asw-acts .asw-btn{padding:.32rem .28rem;font-size:.62rem;min-width:0}",
    ".asw-pick .asw-acts .asw-btn.pri{flex:0 1 auto}",
    ".asw-tilewrap{position:relative;flex:0 0 auto;display:flex;flex-direction:column}",
    ".browse-grid .asw-tilewrap{min-width:0}",
    ".asw-tilewrap > .tile{flex:1 1 auto;width:100%}",
    ".row:not(.browse-grid) > .asw-tilewrap{flex:0 0 108px}",
    ".browse-grid > .asw-tilewrap .asw-tilebar .asw-btn{font-size:.66rem}",
    ".asw-tilebar{display:flex;gap:.25rem;margin-top:.3rem}",
    ".asw-tilebar .asw-btn{flex:1;padding:.26rem .3rem;font-size:.62rem;overflow:hidden;text-overflow:ellipsis}",
    ".asw-tilebar .asw-ep{flex:0 0 auto;padding:.26rem .42rem}",
    ".asw-prof{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.7rem;padding:.65rem .7rem;border:1px solid var(--line);border-radius:1rem;background:var(--card)}",
    ".asw-prof .asw-eptxt{font-size:.78rem;color:var(--muted);margin-right:auto}",
    ".asw-prof .asw-eptxt b{color:var(--text)}",
    ".asw-wl{display:flex;flex-direction:column;gap:.5rem}",
    ".asw-wl-tabs{display:flex;gap:.35rem;flex-wrap:wrap;margin-bottom:.55rem}",
    ".asw-wl-tabs button{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--muted);border-radius:999px;padding:.28rem .7rem;font-size:.72rem;cursor:pointer}",
    ".asw-wl-tabs button.on{color:#fff;border-color:transparent;background:linear-gradient(135deg,var(--accent),var(--accent2))}",
    ".asw-wl-item{display:flex;gap:.65rem;align-items:center;border:1px solid var(--line);border-radius:1rem;padding:.5rem;background:var(--card)}",
    ".asw-wl-item .asw-thumb{width:48px;height:62px;border-radius:.6rem;overflow:hidden;flex:0 0 auto;cursor:pointer;background:#111}",
    ".asw-wl-item .asw-thumb img,.asw-wl-item .asw-thumb .ph{width:100%;height:100%;object-fit:cover;display:block}",
    ".asw-wl-item .asw-meta{flex:1;min-width:0}",
    ".asw-wl-item .asw-meta b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}",
    ".asw-wl-item .asw-meta span{display:block;font-size:.68rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".asw-wl-item .asw-ctl{display:flex;gap:.25rem;align-items:center;flex-wrap:wrap;justify-content:flex-end}",
    ".asw-wl-item .asw-epn{font-size:.74rem;font-weight:700;min-width:2.6rem;text-align:center}",
    ".asw-empty{border:1px dashed var(--line);border-radius:1rem;padding:.9rem;color:var(--muted);font-size:.8rem;text-align:center}",
    "@media (max-width:600px){.asw-wl-item{flex-wrap:wrap}.asw-wl-item .asw-meta{flex:1 1 0}.asw-wl-item .asw-ctl{flex:1 0 100%;justify-content:flex-start;margin-top:.2rem}.asw-wl-item .asw-ctl select{max-width:9rem}}",
    "@media (max-width:360px){.asw-pick{flex-basis:136px}.asw-stat b{font-size:1.1rem}}",
    ".asw-bar{height:5px;border-radius:999px;background:rgba(255,255,255,.10);overflow:hidden;margin-top:.35rem}",
    ".asw-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#ff9f43,var(--accent))}",
    ".asw-bar.big{height:7px;margin-top:.6rem}",
    ".asw-totbtn{font-variant-numeric:tabular-nums}",
    ".asw-totin{width:4.4rem;border:1px solid color-mix(in srgb,var(--accent) 60%,transparent);background:rgba(0,0,0,.25);color:var(--text);border-radius:999px;padding:.3rem .5rem;font-size:.74rem;font-weight:700;text-align:center}",
    ".asw-wl-item .asw-epn{font-variant-numeric:tabular-nums;white-space:nowrap}",
    "@media (max-width:360px){.asw-wl-item .asw-ctl{gap:.2rem}.asw-wl-item .asw-ctl .asw-btn{padding:.3rem .42rem}}",
    "@media (min-width:900px){.asw-pick{flex-basis:170px}.row:not(.browse-grid) > .asw-tilewrap{flex-basis:132px}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- small builders ---------- */
  function statusBtn(id, cls){
    var e = entry(id);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "asw-btn " + (cls || "") + (e ? (e.s === "done" ? " done" : " on") : "");
    b.dataset.aswStatus = id;
    if (!e) b.textContent = "+ Watchlist";
    else if (e.s === "plan") b.textContent = "✓ Watchlist";
    else if (e.s === "watching") b.textContent = "▶ Watching";
    else b.textContent = "✓ Completed";
    b.title = !e ? "Add to Watchlist" : "Tap to change: Watchlist → Watching → Completed → remove";
    b.setAttribute("aria-label", b.title + " (" + (charOf(id) ? charOf(id).short : "") + ")");
    b.onclick = function(ev){ ev.stopPropagation(); ev.preventDefault(); cycleStatus(id); };
    return b;
  }
  function epBtn(id){
    var b = document.createElement("button");
    b.type = "button"; b.className = "asw-btn asw-ep"; b.dataset.aswEp = id;
    b.textContent = "+1 Ep"; b.title = "Log one episode watched";
    b.setAttribute("aria-label", "Log one episode watched" + (charOf(id) ? " of " + charOf(id).short : ""));
    b.onclick = function(ev){ ev.stopPropagation(); ev.preventDefault(); addEpisode(id, 1); var c = charOf(id); var e = entry(id); say("+1 episode" + (c ? " · " + c.short : "") + " · Ep " + (e ? e.ep : 1)); };
    return b;
  }

  /* ---------- streak card ---------- */
  function streakCard(compact){
    var s = streak(), cur = effective(s), today = dayKey();
    var card = document.createElement("div");
    card.className = "asw-card asw-streak-card";
    var w = wl(), watching = Object.keys(w).filter(function(k){ return w[k].s === "watching"; }).length;
    var html = '<div class="asw-head"><h3>🔥 Daily Watch Streak</h3><small>' + (cur > 0 ? (s.last === today ? "Kept today ✓" : "Watch today to keep it") : "Start today!") + '</small></div>';
    html += '<div class="asw-stats">'
      + '<div class="asw-stat"><b data-asw="cur">' + cur + '</b><span>day streak</span></div>'
      + '<div class="asw-stat"><b data-asw="best">' + (s.best || 0) + '</b><span>longest streak</span></div>'
      + '<div class="asw-stat"><b data-asw="today">' + todayEpisodes() + '</b><span>episodes today</span></div>'
      + '</div>';
    if (!compact) {
      var names = ["S", "M", "T", "W", "T", "F", "S"];
      html += '<div class="asw-week">';
      for (var i = 6; i >= 0; i--) {
        var k = shiftDay(today, -i), p = k.split("-").map(Number);
        var dow = new Date(p[0], p[1] - 1, p[2]).getDay();
        var on = (s.days[k] != null);
        html += '<i class="' + (on ? "on " : "") + (i === 0 ? "today" : "") + '"><em></em>' + names[dow] + '</i>';
      }
      html += '</div>';
    }
    html += '<p class="asw-hint">Log an episode with <b>+1 Ep</b> or open a chat to keep your streak alive. ' + watching + ' watching now.</p>';
    card.innerHTML = html;
    return card;
  }

  function paintBadge(){
    var top = document.querySelector('.view[data-tab="discover"] .top');
    if (!top) return;
    var b = document.getElementById("asw-badge");
    if (!b) {
      b = document.createElement("button");
      b.type = "button"; b.id = "asw-badge"; b.className = "asw-streak-badge";
      b.title = "Daily Watch Streak";
      b.onclick = function(){
        try { go("me"); } catch(_) {}
        setTimeout(function(){ var c = document.getElementById("asw-me-streak"); if (c) c.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80);
      };
      var gems = document.getElementById("gems-top");
      if (gems && gems.parentNode === top) top.insertBefore(b, gems); else top.appendChild(b);
    }
    var cur = effective(streak());
    b.innerHTML = "🔥 <b>" + cur + "</b>";
    b.setAttribute("aria-label", "Daily watch streak: " + cur + " day" + (cur === 1 ? "" : "s"));
  }

  /* ---------- top picks ---------- */
  var pickSeed = 0;
  function hashStr(s){ var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function topPicks(n){
    var list = [];
    try { list = pub().slice(); } catch(_) { return []; }
    if (!list.length) return [];
    var scored = list.map(function(c){ var h = 0; try { h = heatScore(c); } catch(_) {} return [c, h]; });
    scored.sort(function(a, b){ return b[1] - a[1]; });
    var pool = scored.slice(0, Math.min(scored.length, 80)).map(function(x){ return x[0]; });
    var seed = dayKey() + "|" + pickSeed;
    pool.sort(function(a, b){ return hashStr(seed + a.id) - hashStr(seed + b.id); });
    var out = [], seenSeries = {}, seenName = {};
    for (var pass = 0; pass < 2 && out.length < n; pass++) {
      for (var i = 0; i < pool.length && out.length < n; i++) {
        var c = pool[i]; if (out.indexOf(c) >= 0) continue;
        var nm = String(c.short || c.name || c.id).toLowerCase();
        if (seenName[nm]) continue;
        var sr = String(c.series || "");
        if (pass === 0 && sr && seenSeries[sr]) continue;
        seenName[nm] = 1; if (sr) seenSeries[sr] = 1;
        out.push(c);
      }
    }
    return out;
  }
  function pickCard(c, rank){
    var d = document.createElement("div");
    d.className = "asw-pick"; d.dataset.aswPick = c.id;
    var e = entry(c.id);
    d.innerHTML = '<div class="asw-art">' + picOf(c) + '<span class="asw-rank">#' + rank + ' Pick</span>' + (e ? '<span class="asw-st">' + E(LABEL[e.s]) + '</span>' : '') + '</div>'
      + '<div class="asw-info"><b>' + E(c.short) + '</b><span>' + E(c.series || "AnimeSoul") + '</span></div>'
      + (e && e.ep ? '<div class="asw-prog">Ep ' + e.ep + ' watched</div>' : '');
    d.querySelector(".asw-art").onclick = function(){ try { openProfile(c.id); } catch(_) {} };
    var acts = document.createElement("div"); acts.className = "asw-acts";
    var w = document.createElement("button");
    w.type = "button"; w.className = "asw-btn pri"; w.textContent = "▶ Watch";
    w.setAttribute("aria-label", "Watch " + c.short);
    w.onclick = function(ev){ ev.stopPropagation(); markActive(); var x = wl(); if (!x[c.id]) { x[c.id] = { s: "watching", ep: 0, t: Date.now() }; saveWl(x); } else if (x[c.id].s === "plan") { x[c.id].s = "watching"; saveWl(x); } try { openChat(c.id); } catch(_) {} refreshAll(); };
    acts.appendChild(w);
    acts.appendChild(statusBtn(c.id));
    d.appendChild(acts);
    return d;
  }
  function picksSection(){
    var frag = document.createDocumentFragment();
    var head = document.createElement("div");
    head.className = "asw-head-row asw-picks-head";
    head.innerHTML = '<div class="row-title">⭐ Top Picks</div><small>Fresh picks for today</small>';
    var sh = document.createElement("button");
    sh.type = "button"; sh.textContent = "↻ Shuffle"; sh.setAttribute("aria-label", "Shuffle Top Picks");
    sh.onclick = function(){ pickSeed++; renderDiscoverSafe(); };
    head.appendChild(sh);
    frag.appendChild(head);
    var row = document.createElement("div");
    row.className = "asw-picks"; row.id = "asw-top-picks";
    topPicks(10).forEach(function(c, i){ row.appendChild(pickCard(c, i + 1)); });
    frag.appendChild(row);
    return frag;
  }
  function renderDiscoverSafe(){ try { renderDiscover(); } catch(_) {} }

  /* ---------- tile decoration ---------- */
  function decorateTiles(root){
    var tiles = (root || document).querySelectorAll("#discover-scroll .tile, #search .tile, #favorites .tile");
    tiles.forEach(function(t){
      if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains("asw-tilewrap")) return;
      var img = t.querySelector("img[data-id]");
      var id = img && img.getAttribute("data-id");
      if (!id || !charOf(id)) return;
      var wrap = document.createElement("div");
      wrap.className = "asw-tilewrap"; wrap.dataset.aswTile = id;
      t.parentNode.insertBefore(wrap, t);
      wrap.appendChild(t);
      var bar = document.createElement("div");
      bar.className = "asw-tilebar";
      bar.appendChild(statusBtn(id));
      bar.appendChild(epBtn(id));
      wrap.appendChild(bar);
    });
  }

  /* ---------- discover ---------- */
  function enhanceDiscover(){
    var el = document.getElementById("discover-scroll");
    if (!el) return;
    decorateTiles(document);
    var isForYou = (typeof cat === "undefined") || cat === "For You";
    if (!isForYou) return;
    if (el.querySelector(".asw-streak-card")) return;
    if (!el.children.length || el.querySelector("#boot")) return;
    var frag = document.createDocumentFragment();
    frag.appendChild(streakCard(false));
    frag.appendChild(picksSection());
    // Place right after the hero / character-of-the-day banner when there is one, otherwise at the top.
    var anchor = null;
    for (var i = 0; i < el.children.length && i < 3; i++) {
      var ch = el.children[i];
      if (ch.classList.contains("cotd") || /hero/.test(ch.className)) anchor = ch;
    }
    if (anchor && anchor.nextSibling) el.insertBefore(frag, anchor.nextSibling);
    else if (anchor) el.appendChild(frag);
    else el.insertBefore(frag, el.firstChild);
  }

  /* ---------- profile ---------- */
  function enhanceProfile(){
    var prof = document.getElementById("profile");
    if (!prof || typeof current === "undefined" || !current) return;
    var box = document.getElementById("asw-prof");
    if (!box) {
      box = document.createElement("div");
      box.id = "asw-prof"; box.className = "asw-prof";
      var chatBtn = document.getElementById("prof-chat");
      if (chatBtn && chatBtn.parentNode) chatBtn.parentNode.insertBefore(box, chatBtn.nextSibling);
      else prof.appendChild(box);
    }
    var id = current.id, e = entry(id);
    box.innerHTML = '<span class="asw-eptxt">Episode progress: <b>' + E(epLabel(e)) + '</b>' + (e ? ' · ' + E(LABEL[e.s]) : '') + '</span>' + (e ? progressBar(e) : '');
    if (e && totalOf(e)) { var pb = box.querySelector(".asw-bar"); if (pb) { pb.style.flex = "1 0 100%"; pb.style.marginTop = "0"; } }
    box.appendChild(statusBtn(id));
    if (e) box.appendChild(totalBtn(id));
    var minus = document.createElement("button");
    minus.type = "button"; minus.className = "asw-btn"; minus.textContent = "−1"; minus.title = "Undo one episode";
    minus.disabled = !(e && e.ep > 0);
    minus.onclick = function(){ addEpisode(id, -1); };
    box.appendChild(minus);
    box.appendChild(epBtn(id));
  }

  /* ---------- Me: watchlist ---------- */
  var wlTab = "all";
  function ensureMe(){
    var fav = document.getElementById("favorites");
    if (!fav) return null;
    var host = document.getElementById("asw-me");
    if (!host) {
      host = document.createElement("div");
      host.id = "asw-me";
      var title = fav.previousElementSibling;
      var before = (title && title.classList.contains("row-title")) ? title : fav;
      before.parentNode.insertBefore(host, before);
    }
    return host;
  }
  function renderMeWatch(){
    var host = ensureMe();
    if (!host) return;
    host.innerHTML = "";
    var sc = streakCard(false); sc.id = "asw-me-streak";
    host.appendChild(sc);
    host.appendChild(statsCard());
    var t = document.createElement("div"); t.className = "row-title"; t.style.marginTop = ".2rem"; t.textContent = "My Watchlist";
    host.appendChild(t);
    var w = wl();
    // drop entries whose character no longer exists
    var ids = Object.keys(w).filter(function(id){ return !!charOf(id); }).sort(function(a, b){ return (w[b].t || 0) - (w[a].t || 0); });
    var counts = { all: ids.length, plan: 0, watching: 0, done: 0 };
    ids.forEach(function(id){ counts[w[id].s] = (counts[w[id].s] || 0) + 1; });
    var tabs = document.createElement("div"); tabs.className = "asw-wl-tabs";
    [["all", "All"], ["plan", "Watchlist"], ["watching", "Watching"], ["done", "Completed"]].forEach(function(p){
      var b = document.createElement("button"); b.type = "button";
      b.className = wlTab === p[0] ? "on" : ""; b.dataset.aswTab = p[0];
      b.textContent = p[1] + " · " + (counts[p[0]] || 0);
      b.onclick = function(){ wlTab = p[0]; renderMeWatch(); };
      tabs.appendChild(b);
    });
    host.appendChild(tabs);
    var list = document.createElement("div"); list.className = "asw-wl"; list.id = "asw-watchlist";
    var show = ids.filter(function(id){ return wlTab === "all" || w[id].s === wlTab; });
    if (!show.length) {
      list.innerHTML = '<div class="asw-empty">' + (ids.length ? "Nothing here yet." : "Your watchlist is empty. Tap <b>+ Watchlist</b> on any character in Discover to add it.") + '</div>';
    }
    show.forEach(function(id){
      var c = charOf(id), e = w[id];
      var it = document.createElement("div"); it.className = "asw-wl-item"; it.dataset.aswItem = id;
      it.innerHTML = '<div class="asw-thumb">' + picOf(c) + '</div><div class="asw-meta"><b>' + E(c.short) + '</b><span>' + E(c.series || "AnimeSoul") + ' · ' + E(LABEL[e.s]) + (totalOf(e) ? ' · ' + Math.min(100, Math.round(((e.ep || 0) / totalOf(e)) * 100)) + '%' : '') + '</span>' + progressBar(e) + '</div>';
      it.querySelector(".asw-thumb").onclick = function(){ try { openProfile(id); } catch(_) {} };
      it.querySelector(".asw-meta b").onclick = function(){ try { openProfile(id); } catch(_) {} };
      var ctl = document.createElement("div"); ctl.className = "asw-ctl";
      var sel = document.createElement("select");
      sel.className = "asw-btn"; sel.setAttribute("aria-label", "Status for " + c.short);
      STATUS.forEach(function(s){ var o = document.createElement("option"); o.value = s; o.textContent = LABEL[s]; if (e.s === s) o.selected = true; sel.appendChild(o); });
      sel.onchange = function(){ setStatus(id, sel.value); };
      ctl.appendChild(sel);
      var minus = document.createElement("button"); minus.type = "button"; minus.className = "asw-btn"; minus.textContent = "−"; minus.disabled = !(e.ep > 0);
      minus.setAttribute("aria-label", "Undo one episode of " + c.short);
      minus.onclick = function(){ addEpisode(id, -1); };
      var epn = document.createElement("span"); epn.className = "asw-epn"; epn.textContent = epLabel(e);
      ctl.appendChild(minus); ctl.appendChild(epn); ctl.appendChild(epBtn(id)); ctl.appendChild(totalBtn(id));
      var watch = document.createElement("button"); watch.type = "button"; watch.className = "asw-btn pri"; watch.style.flex = "0 0 auto"; watch.textContent = "▶ Watch";
      watch.onclick = function(){ markActive(); if (e.s === "plan") setStatus(id, "watching"); try { openChat(id); } catch(_) {} };
      ctl.appendChild(watch);
      var rm = document.createElement("button"); rm.type = "button"; rm.className = "asw-btn"; rm.textContent = "✕"; rm.title = "Remove";
      rm.setAttribute("aria-label", "Remove " + c.short + " from watchlist");
      rm.onclick = function(){ removeItem(id); };
      ctl.appendChild(rm);
      it.appendChild(ctl);
      list.appendChild(it);
    });
    host.appendChild(list);
  }

  function refreshAll(){
    try { paintBadge(); } catch(_) {}
    try {
      // re-paint streak cards in place
      document.querySelectorAll(".asw-streak-card").forEach(function(old){
        var fresh = streakCard(false); if (old.id) fresh.id = old.id;
        old.parentNode.replaceChild(fresh, old);
      });
    } catch(_) {}
    try { enhanceProfile(); } catch(_) {}
    try { if (document.getElementById("asw-me")) renderMeWatch(); } catch(_) {}
    try {
      // update status buttons and pick badges without a full re-render
      document.querySelectorAll("[data-asw-status]").forEach(function(b){
        var nb = statusBtn(b.dataset.aswStatus, b.classList.contains("asw-ep") ? "asw-ep" : "");
        b.parentNode.replaceChild(nb, b);
      });
      document.querySelectorAll("[data-asw-pick]").forEach(function(p){
        var e = entry(p.dataset.aswPick), art = p.querySelector(".asw-art"), st = art && art.querySelector(".asw-st");
        if (!art) return;
        if (e && !st) { st = document.createElement("span"); st.className = "asw-st"; art.appendChild(st); }
        if (e) st.textContent = LABEL[e.s]; else if (st) st.remove();
        var pr = p.querySelector(".asw-prog");
        if (e && e.ep) { if (!pr) { pr = document.createElement("div"); pr.className = "asw-prog"; p.insertBefore(pr, p.querySelector(".asw-acts")); } pr.textContent = "Ep " + e.ep + " watched"; }
        else if (pr) pr.remove();
      });
    } catch(_) {}
  }

  /* ---------- hooks ---------- */
  function safeWrap(name, after){
    try {
      var orig = window[name];
      if (typeof orig !== "function") return;
      window[name] = function(){ var r = orig.apply(this, arguments); try { after(); } catch(e) { console.error("watch features", e); } return r; };
    } catch(e) { console.error("watch hook " + name, e); }
  }
  function boot(){
    try { markActive(); } catch(_) {}
    safeWrap("renderDiscover", function(){ enhanceDiscover(); paintBadge(); });
    safeWrap("renderMe", function(){ renderMeWatch(); paintBadge(); });
    safeWrap("openProfile", function(){ enhanceProfile(); });
    safeWrap("openChat", function(){ try { markActive(); paintBadge(); } catch(_) {} });
    try { enhanceDiscover(); } catch(e) { console.error(e); }
    try { paintBadge(); } catch(e) { console.error(e); }
    try { if (document.querySelector('.view[data-tab="me"].on')) renderMeWatch(); } catch(_) {}
    // late-rendered tiles (load more, search results)
    var pending = 0;
    var mo = new MutationObserver(function(){
      if (pending) return;
      pending = setTimeout(function(){ pending = 0; try { decorateTiles(document); } catch(_) {} }, 120);
    });
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch(_) {}
    document.addEventListener("visibilitychange", function(){ if (!document.hidden) { try { markActive(); refreshAll(); } catch(_) {} } });
    window.addEventListener("storage", function(ev){ if (ev.key === "as_" + WL_KEY || ev.key === "as_" + ST_KEY) refreshAll(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.AnimeSoulWatch = { wl: wl, streak: streak, addEpisode: addEpisode, setTotal: setTotal, watchStats: watchStats, cycleStatus: cycleStatus, topPicks: topPicks };
})();
