/* AnimeSoul: Tier List Maker & Watch-Party sharing.
   Rank anime into S / A / B / C / D with drag-and-drop (desktop) or tap-to-select + tap-a-tier (phones).
   Starter pool of worldwide anime titles with colour badges, custom titles, editable list title,
   automatic localStorage save (as_tierlist_v1) with Reset, a branded 1080px PNG (download + share),
   and a shareable link (?tierlist=...) that friends can open, view and "Remix / Make mine".
   100% static: everything runs in this browser. No backend, no paid hosting. */
(function () {
  "use strict";
  if (window.__asTier) return; window.__asTier = true;

  var KEY = "as_tierlist_v1";
  var SITE = "zylosstrikes.github.io/animesoul";
  var TIERS = ["S", "A", "B", "C", "D"];
  var POOL = "pool";
  var TIER_COLORS = { S: "#ff5c6c", A: "#ff9f43", B: "#ffd166", C: "#3ecf8e", D: "#5aa9ff" };
  var BADGE_COLORS = ["#ff5c8a", "#7c5cff", "#ff9f43", "#3ecf8e", "#5aa9ff", "#e056fd", "#f368e0", "#00c2a8", "#ff6b6b", "#f7b731", "#4b7bec", "#26de81"];
  var DEFAULT_TITLE = "My Anime Tier List";
  var MAX_ITEMS = 150, MAX_TITLE = 60, MAX_NAME = 60;

  /* Starter pool: worldwide anime titles (same title bank as the Daily Guess the Anime challenge). */
  var STARTER = ["Naruto", "One Piece", "Dragon Ball Z", "Attack on Titan", "Demon Slayer", "Jujutsu Kaisen", "My Hero Academia", "Death Note", "Fullmetal Alchemist: Brotherhood", "Hunter x Hunter", "Bleach", "Sword Art Online", "Tokyo Ghoul", "One Punch Man", "Spy x Family", "Chainsaw Man", "Haikyu!!", "Slam Dunk", "Sailor Moon", "Pokémon", "Digimon Adventure", "Yu-Gi-Oh!", "Cowboy Bebop", "Neon Genesis Evangelion", "Code Geass", "Steins;Gate", "Mob Psycho 100", "JoJo's Bizarre Adventure", "Fairy Tail", "Black Clover", "Blue Lock", "Solo Leveling", "Frieren: Beyond Journey's End", "Vinland Saga", "Tokyo Revengers", "Dr. Stone", "The Promised Neverland", "Your Name", "Spirited Away", "My Neighbor Totoro", "Princess Mononoke", "Howl's Moving Castle", "Akira", "Ghost in the Shell", "Violet Evergarden", "Your Lie in April", "Kaguya-sama: Love Is War", "Re:Zero", "That Time I Got Reincarnated as a Slime", "Overlord", "Black Butler", "Soul Eater", "Assassination Classroom", "Naruto Shippuden", "Boruto", "Inuyasha"];

  function fresh() {
    return { v: 1, title: DEFAULT_TITLE, tiers: { S: [], A: [], B: [], C: [], D: [] }, pool: STARTER.slice(), party: [], custom: [] };
  }
  function cleanName(s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME); }
  function cleanTitle(s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_TITLE); }
  function norm(st) {
    var out = fresh();
    if (!st || typeof st !== "object") return out;
    out.title = cleanTitle(st.title) || DEFAULT_TITLE;
    var seen = {};
    TIERS.forEach(function (t) {
      var arr = st.tiers && Array.isArray(st.tiers[t]) ? st.tiers[t] : [];
      arr.forEach(function (n) { n = cleanName(n); var k = n.toLowerCase(); if (n && !seen[k] && count(out) < MAX_ITEMS) { seen[k] = 1; out.tiers[t].push(n); } });
    });
    out.pool = [];
    (Array.isArray(st.pool) ? st.pool : []).forEach(function (n) { n = cleanName(n); var k = n.toLowerCase(); if (n && !seen[k] && count(out) < MAX_ITEMS) { seen[k] = 1; out.pool.push(n); } });
    var all = allNames(out).map(function (n) { return n.toLowerCase(); });
    out.party = [];
    (Array.isArray(st.party) ? st.party : []).forEach(function (n) { n = cleanName(n); if (n && all.indexOf(n.toLowerCase()) >= 0 && out.party.indexOf(n) < 0) out.party.push(n); });
    out.custom = [];
    (Array.isArray(st.custom) ? st.custom : []).forEach(function (n) { n = cleanName(n); if (n && all.indexOf(n.toLowerCase()) >= 0 && out.custom.indexOf(n) < 0) out.custom.push(n); });
    return out;
  }
  function count(st) { var n = st.pool.length; TIERS.forEach(function (t) { n += st.tiers[t].length; }); return n; }
  function allNames(st) { var a = []; TIERS.forEach(function (t) { a = a.concat(st.tiers[t]); }); return a.concat(st.pool); }
  function rankedCount(st) { var n = 0; TIERS.forEach(function (t) { n += st.tiers[t].length; }); return n; }

  var state = load();
  var shared = null; // tier list opened from a friend's link (view mode until "Remix / Make mine")
  function load() { try { var raw = localStorage.getItem(KEY); if (raw) return norm(JSON.parse(raw)); } catch (_) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); setSaved("Saved ✓"); } catch (_) { setSaved("Couldn't save"); } }

  /* ---------- share-link encoding (URL-safe base64 of compact JSON, UTF-8 safe) ---------- */
  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encodeList(st) {
    var o = { t: st.title, s: TIERS.map(function (t) { return st.tiers[t]; }) };
    if (st.party.length) o.p = st.party;
    return b64urlEncode(JSON.stringify(o));
  }
  function decodeList(code) {
    try {
      var o = JSON.parse(b64urlDecode(code));
      if (!o || !Array.isArray(o.s)) return null;
      var st = { title: o.t, tiers: {}, pool: [], party: o.p || [], custom: [] };
      TIERS.forEach(function (t, i) { st.tiers[t] = Array.isArray(o.s[i]) ? o.s[i] : []; });
      // Watch-party picks that were never ranked still travel with the link: show them as unranked.
      var known = allNames({ tiers: st.tiers, pool: [] }).map(function (n) { return cleanName(n).toLowerCase(); });
      (Array.isArray(o.p) ? o.p : []).forEach(function (n) { n = cleanName(n); if (n && known.indexOf(n.toLowerCase()) < 0) { known.push(n.toLowerCase()); st.pool.push(n); } });
      return norm(st);
    } catch (_) { return null; }
  }
  function shareUrl(st) {
    var base = location.origin + location.pathname.replace(/index\.html$/, "");
    return base + "?tierlist=" + encodeList(st);
  }
  function codeFromUrl() {
    try {
      var q = new URLSearchParams(location.search).get("tierlist");
      if (q) return q;
      var m = /(?:^|[#&])tierlist=([^&]+)/.exec(location.hash || "");
      return m ? decodeURIComponent(m[1]) : null;
    } catch (_) { return null; }
  }

  /* ---------- styles ---------- */
  var css = document.createElement("style");
  css.id = "ast-css";
  css.textContent = [
    ".ast-card{border:1px solid var(--line);border-radius:1.25rem;padding:.85rem .95rem;margin:0 0 .9rem;background:linear-gradient(135deg,rgba(255,92,108,.16),rgba(255,209,102,.12) 55%,rgba(90,169,255,.14));display:flex;align-items:center;gap:.8rem;cursor:pointer}",
    ".ast-card .ast-ico{font-size:1.9rem;line-height:1}",
    ".ast-card .ast-txt{flex:1;min-width:0}",
    ".ast-card h3{margin:0;font-size:.98rem;font-weight:800}",
    ".ast-card p{margin:.15rem 0 0;font-size:.72rem;color:var(--muted);line-height:1.35}",
    ".ast-card .ast-go{border:0;border-radius:999px;padding:.5rem .9rem;font-weight:800;font-size:.78rem;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--accent),var(--accent2));white-space:nowrap}",
    ".ast-ov{position:fixed;inset:0;z-index:121;background:rgba(5,5,10,.8);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:stretch;justify-content:center;padding:max(.5rem,env(safe-area-inset-top)) .5rem max(.5rem,env(safe-area-inset-bottom))}",
    ".ast-ov.on{display:flex}",
    ".ast-panel{width:100%;max-width:980px;display:flex;flex-direction:column;background:#12121c;color:var(--text);border:1px solid var(--line);border-radius:1.2rem;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden;min-width:0}",
    ".ast-head{display:flex;align-items:center;gap:.5rem;padding:.7rem .8rem .5rem;border-bottom:1px solid var(--line)}",
    ".ast-head .ast-brand{font-weight:800;font-size:.95rem;white-space:nowrap;background:linear-gradient(90deg,var(--accent),var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent}",
    ".ast-head .ast-htitle{flex:1;min-width:0;font-size:.8rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".ast-saved{font-size:.68rem;color:#3ecf8e;white-space:nowrap}",
    ".ast-x{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--text);border-radius:999px;width:2rem;height:2rem;cursor:pointer;font-size:.9rem;flex-shrink:0}",
    ".ast-body{overflow:auto;overflow-x:hidden;padding:.7rem .8rem 1rem;-webkit-overflow-scrolling:touch}",
    ".ast-title-row{display:flex;gap:.4rem;align-items:center;margin-bottom:.55rem}",
    ".ast-title-row label{font-size:.7rem;color:var(--muted);white-space:nowrap}",
    ".ast-input{flex:1;min-width:0;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:.8rem;padding:.5rem .7rem;font-size:.9rem;font-weight:700}",
    ".ast-tools{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem}",
    ".ast-btn{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--text);border-radius:999px;padding:.45rem .8rem;font-size:.76rem;font-weight:700;cursor:pointer;white-space:nowrap}",
    ".ast-btn.pri{border-color:transparent;color:#fff;background:linear-gradient(135deg,var(--accent),var(--accent2))}",
    ".ast-btn.danger{color:#ff9aa8}",
    ".ast-btn:disabled{opacity:.5;cursor:default}",
    ".ast-hint{font-size:.72rem;color:var(--muted);margin:0 0 .55rem;line-height:1.4}",
    ".ast-shared{border:1px solid rgba(255,209,102,.45);background:rgba(255,209,102,.1);border-radius:1rem;padding:.6rem .75rem;margin-bottom:.6rem;display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}",
    ".ast-shared p{margin:0;flex:1 1 220px;font-size:.8rem;line-height:1.4}",
    ".ast-pick{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;border:1px dashed var(--line);border-radius:1rem;padding:.45rem .55rem;margin-bottom:.6rem;min-height:2.4rem}",
    ".ast-pick.over{border-color:var(--accent);background:rgba(255,92,138,.08)}",
    ".ast-pick b{font-size:.78rem;margin-right:.2rem}",
    ".ast-pick .ast-empty,.ast-zone .ast-empty{font-size:.72rem;color:var(--muted)}",
    ".ast-rows{display:flex;flex-direction:column;gap:.4rem}",
    ".ast-row{display:flex;border:1px solid var(--line);border-radius:.9rem;overflow:hidden;background:rgba(255,255,255,.025);min-height:4.2rem}",
    ".ast-lab{flex:0 0 3.2rem;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:900;color:#14141c;border:0;cursor:pointer;padding:0}",
    ".ast-lab.pick{outline:3px solid #fff;outline-offset:-3px}",
    ".ast-zone{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:.4rem;align-content:flex-start;align-items:flex-start;padding:.45rem;transition:background .15s}",
    ".ast-zone.over,.ast-row.over .ast-zone{background:rgba(255,255,255,.08)}",
    ".ast-zone .ast-empty{align-self:center;padding:.3rem}",
    ".ast-poolwrap{margin-top:.7rem;border:1px solid var(--line);border-radius:.9rem;background:rgba(255,255,255,.025)}",
    ".ast-poolhead{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;padding:.5rem .6rem .2rem}",
    ".ast-poolhead b{font-size:.82rem;flex:1 0 auto;white-space:nowrap}",
    ".ast-add{display:flex;gap:.35rem;flex:1 1 220px;min-width:0}",
    ".ast-add input{flex:1;min-width:0;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:999px;padding:.42rem .75rem;font-size:.8rem}",
    ".ast-tile{position:relative;display:inline-flex;align-items:center;gap:.35rem;max-width:100%;border:1px solid var(--line);background:#1b1b28;color:var(--text);border-radius:.7rem;padding:.25rem .5rem .25rem .25rem;font-size:.78rem;font-weight:700;cursor:grab;user-select:none;-webkit-user-select:none;text-align:left;line-height:1.2}",
    ".ast-tile .ast-badge{flex-shrink:0;width:1.7rem;height:1.7rem;border-radius:.5rem;display:inline-flex;align-items:center;justify-content:center;font-size:.62rem;font-weight:900;color:#fff;letter-spacing:.02em;text-shadow:0 1px 2px rgba(0,0,0,.35)}",
    ".ast-tile .ast-name{overflow-wrap:anywhere;min-width:0}",
    ".ast-tile.sel{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.55)}",
    ".ast-tile.dragging{opacity:.45}",
    ".ast-tile .ast-star{color:#ffd166;font-size:.8rem}",
    ".ast-tile .ast-del{border:0;background:rgba(255,255,255,.1);color:var(--text);border-radius:999px;width:1.2rem;height:1.2rem;font-size:.65rem;cursor:pointer;padding:0;line-height:1}",
    ".ast-assign{position:sticky;bottom:0;display:none;flex-wrap:wrap;gap:.35rem;align-items:center;margin-top:.6rem;padding:.5rem;border:1px solid var(--line);border-radius:1rem;background:#1a1a27;box-shadow:0 -6px 20px rgba(0,0,0,.35);z-index:2}",
    ".ast-assign.on{display:flex}",
    ".ast-assign .ast-selname{flex:1 1 100%;font-size:.76rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".ast-assign .ast-selname b{color:var(--text)}",
    ".ast-tb{border:0;border-radius:.6rem;min-width:2.3rem;height:2.3rem;font-weight:900;font-size:.95rem;color:#14141c;cursor:pointer;padding:0 .55rem}",
    ".ast-tb.pool{background:rgba(255,255,255,.12);color:var(--text);font-size:.74rem;font-weight:700}",
    ".ast-tb.star{background:rgba(255,209,102,.18);color:#ffd166;font-size:.78rem;font-weight:700}",
    ".ast-preview{display:none;width:100%;height:auto;border-radius:.9rem;border:1px solid var(--line);margin-top:.7rem}",
    ".ast-preview.on{display:block}",
    ".ast-linkbox{display:none;gap:.35rem;margin-top:.5rem}",
    ".ast-linkbox.on{display:flex}",
    ".ast-linkbox input{flex:1;min-width:0;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:999px;padding:.4rem .7rem;font-size:.72rem}",
    ".ast-msg{font-size:.74rem;color:#ffd166;min-height:1rem;margin:.35rem 0 0}",
    "@media (max-width:480px){.ast-lab{flex-basis:2.5rem;font-size:1.25rem}.ast-tile{font-size:.74rem}.ast-head .ast-brand{font-size:.88rem}}",
    "@media (min-width:361px) and (max-width:430px){.view[data-tab=\"discover\"] .top{gap:.4rem;padding-left:.8rem;padding-right:.8rem}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- DOM ---------- */
  var ov, body, selected = null, dragName = null, lastFocus = null;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function initials(n) {
    var words = n.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
    if (!words.length) return n.slice(0, 2).toUpperCase();
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  function cur() { return shared || state; }
  function readonly() { return !!shared; }

  function build() {
    if (ov) return;
    ov = document.createElement("div");
    ov.className = "ast-ov"; ov.id = "ast-ov";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "AnimeSoul Tier List Maker");
    ov.innerHTML = '<div class="ast-panel"><div class="ast-head"><span class="ast-brand">AnimeSoul</span><span class="ast-htitle">Tier List Maker &amp; Watch-Party</span><span class="ast-saved" id="ast-saved" aria-live="polite"></span><button type="button" class="ast-x" aria-label="Close tier list">✕</button></div><div class="ast-body" id="ast-body"></div></div>';
    document.body.appendChild(ov);
    body = ov.querySelector("#ast-body");
    ov.querySelector(".ast-x").onclick = close;
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov.classList.contains("on")) close(); });
  }
  var savedT = 0;
  function setSaved(t) { var el = ov && ov.querySelector("#ast-saved"); if (!el) return; el.textContent = t; clearTimeout(savedT); savedT = setTimeout(function () { el.textContent = ""; }, 1600); }
  function msg(t) { var el = body && body.querySelector("#ast-msg"); if (el) el.textContent = t || ""; }

  function tileHtml(n, where) {
    var st = cur();
    var col = BADGE_COLORS[hash(n) % BADGE_COLORS.length];
    var star = st.party.indexOf(n) >= 0;
    var isCustom = st.custom.indexOf(n) >= 0;
    var ro = readonly();
    return '<div class="ast-tile' + (selected === n ? " sel" : "") + '" data-name="' + esc(n) + '" data-where="' + where + '"' + (ro ? "" : ' draggable="true" tabindex="0" role="button" aria-pressed="' + (selected === n ? "true" : "false") + '"') + ' aria-label="' + esc(n) + (where === POOL ? ", unranked" : ", tier " + where) + (star ? ", watch-party pick" : "") + '">' +
      '<span class="ast-badge" style="background:' + col + '" aria-hidden="true">' + esc(initials(n)) + '</span><span class="ast-name">' + esc(n) + '</span>' +
      (star ? '<span class="ast-star" aria-hidden="true">★</span>' : "") +
      (!ro && isCustom ? '<button type="button" class="ast-del" data-del="' + esc(n) + '" aria-label="Remove ' + esc(n) + '">✕</button>' : "") +
      '</div>';
  }
  function zoneHtml(st, t) {
    var items = st.tiers[t];
    return '<div class="ast-row" data-tier="' + t + '"><button type="button" class="ast-lab" data-tier="' + t + '" style="background:' + TIER_COLORS[t] + '" aria-label="' + (readonly() ? "Tier " + t : "Move selected anime to tier " + t) + '">' + t + '</button>' +
      '<div class="ast-zone" data-zone="' + t + '">' + (items.length ? items.map(function (n) { return tileHtml(n, t); }).join("") : '<span class="ast-empty">' + (readonly() ? "—" : "Drop here or tap an anime, then tap " + t) + '</span>') + '</div></div>';
  }

  function render() {
    var st = cur(), ro = readonly();
    var h = "";
    if (ro) {
      h += '<div class="ast-shared"><p>👀 A friend shared this tier list with you. Look through their ranking, then make it your own.</p><button type="button" class="ast-btn pri" id="ast-remix">Remix / Make mine</button><button type="button" class="ast-btn" id="ast-mine">Open my tier list</button></div>';
    }
    h += '<div class="ast-title-row"><label for="ast-title">Title</label><input class="ast-input" id="ast-title" maxlength="' + MAX_TITLE + '" value="' + esc(st.title) + '"' + (ro ? " readonly" : "") + ' aria-label="Tier list title" placeholder="e.g. My 2026 Top Anime"></div>';
    h += '<div class="ast-tools">' +
      '<button type="button" class="ast-btn pri" id="ast-dl">⬇ Download PNG</button>' +
      '<button type="button" class="ast-btn" id="ast-share">⇪ Share</button>' +
      '<button type="button" class="ast-btn" id="ast-link">🔗 ' + (ro ? "Copy link" : "Watch-party link") + '</button>' +
      (ro ? "" : '<button type="button" class="ast-btn danger" id="ast-reset">↺ Reset</button>') +
      '</div>';
    h += '<div class="ast-linkbox" id="ast-linkbox"><input id="ast-linkval" readonly aria-label="Shareable tier list link"><button type="button" class="ast-btn" id="ast-linkcopy">Copy</button></div>';
    if (!ro) h += '<p class="ast-hint">Drag anime into a tier, or tap an anime and then tap S / A / B / C / D. Tap ★ to add it to your Watch-Party picks. Everything saves automatically on this device.</p>';
    var party = st.party;
    h += '<div class="ast-pick" data-zone="party" id="ast-party"><b>🍿 Watch-Party picks</b>' + (party.length ? party.map(function (n) { return '<span class="ast-tile" data-party="' + esc(n) + '"><span class="ast-star" aria-hidden="true">★</span><span class="ast-name">' + esc(n) + '</span>' + (ro ? "" : '<button type="button" class="ast-del" data-unparty="' + esc(n) + '" aria-label="Remove ' + esc(n) + ' from watch-party picks">✕</button>') + '</span>'; }).join("") : '<span class="ast-empty">' + (ro ? "No watch-party picks" : "Star anime you want to watch together with friends") + '</span>') + '</div>';
    h += '<div class="ast-rows">' + TIERS.map(function (t) { return zoneHtml(st, t); }).join("") + '</div>';
    if (!ro) {
      h += '<div class="ast-poolwrap"><div class="ast-poolhead"><b>Unranked anime (' + st.pool.length + ')</b><form class="ast-add" id="ast-addform"><input id="ast-add" maxlength="' + MAX_NAME + '" placeholder="Add any anime title…" aria-label="Add a custom anime title"><button type="submit" class="ast-btn">+ Add</button></form></div>' +
        '<div class="ast-zone" data-zone="pool" id="ast-pool" style="min-height:3.4rem">' + (st.pool.length ? st.pool.map(function (n) { return tileHtml(n, POOL); }).join("") : '<span class="ast-empty">All anime are ranked. Drag one back here to unrank it.</span>') + '</div></div>';
      h += '<div class="ast-assign" id="ast-assign" role="toolbar" aria-label="Move selected anime"><span class="ast-selname" id="ast-selname"></span>' +
        TIERS.map(function (t) { return '<button type="button" class="ast-tb" data-move="' + t + '" style="background:' + TIER_COLORS[t] + '" aria-label="Move to tier ' + t + '">' + t + '</button>'; }).join("") +
        '<button type="button" class="ast-tb pool" data-move="pool">Unranked</button><button type="button" class="ast-tb star" id="ast-star">★ Watch-party</button><button type="button" class="ast-tb pool" id="ast-unsel" aria-label="Cancel selection">✕</button></div>';
    } else if (st.pool.length) {
      h += '<div class="ast-poolwrap"><div class="ast-poolhead"><b>Unranked</b></div><div class="ast-zone">' + st.pool.map(function (n) { return tileHtml(n, POOL); }).join("") + '</div></div>';
    }
    h += '<p class="ast-msg" id="ast-msg" aria-live="polite"></p><img class="ast-preview" id="ast-preview" alt="Preview of your tier list image">';
    var scroll = body.scrollTop;
    body.innerHTML = h;
    body.scrollTop = scroll;
    wire();
    updateAssign();
  }

  function findWhere(st, n) {
    for (var i = 0; i < TIERS.length; i++) if (st.tiers[TIERS[i]].indexOf(n) >= 0) return TIERS[i];
    return st.pool.indexOf(n) >= 0 ? POOL : null;
  }
  function removeFrom(st, n) {
    TIERS.forEach(function (t) { var i = st.tiers[t].indexOf(n); if (i >= 0) st.tiers[t].splice(i, 1); });
    var j = st.pool.indexOf(n); if (j >= 0) st.pool.splice(j, 1);
  }
  function moveTo(n, dest, before) {
    if (readonly()) return;
    if (allNames(state).indexOf(n) < 0) return;
    removeFrom(state, n);
    var arr = dest === POOL ? state.pool : state.tiers[dest];
    if (!arr) return;
    var idx = before ? arr.indexOf(before) : -1;
    if (idx >= 0) arr.splice(idx, 0, n); else arr.push(n);
    save(); render();
  }
  function toggleParty(n) {
    if (readonly()) return;
    var i = state.party.indexOf(n);
    if (i >= 0) state.party.splice(i, 1); else state.party.push(n);
    save(); render();
  }

  function wire() {
    var ro = readonly();
    var t = body.querySelector("#ast-title");
    if (t && !ro) {
      t.oninput = function () { state.title = t.value.slice(0, MAX_TITLE); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };
      t.onchange = function () { state.title = cleanTitle(t.value) || DEFAULT_TITLE; t.value = state.title; save(); refreshCards(); };
    }
    body.querySelector("#ast-dl").onclick = downloadPng;
    body.querySelector("#ast-share").onclick = shareList;
    body.querySelector("#ast-link").onclick = showLink;
    body.querySelector("#ast-linkcopy").onclick = function () { copyText(shareUrl(cur()), "Link copied! Send it to your watch party"); };
    if (ro) {
      body.querySelector("#ast-remix").onclick = remix;
      body.querySelector("#ast-mine").onclick = function () { shared = null; selected = null; clearUrl(); render(); };
      return;
    }
    body.querySelector("#ast-reset").onclick = function () {
      if (!confirm("Reset your tier list? All anime go back to Unranked and the title is cleared.")) return;
      state = fresh(); selected = null; save(); render(); refreshCards(); msg("Tier list reset");
    };
    var form = body.querySelector("#ast-addform");
    form.onsubmit = function (e) {
      e.preventDefault();
      var inp = body.querySelector("#ast-add");
      var n = cleanName(inp.value);
      if (!n) return;
      var exists = allNames(state).some(function (x) { return x.toLowerCase() === n.toLowerCase(); });
      if (exists) { msg('"' + n + '" is already on your list'); return; }
      if (count(state) >= MAX_ITEMS) { msg("Your list is full (" + MAX_ITEMS + " anime)"); return; }
      state.pool.unshift(n); state.custom.push(n); save(); render();
      var again = body.querySelector("#ast-add"); if (again) again.focus();
      msg('Added "' + n + '" to Unranked');
    };
    body.querySelectorAll(".ast-del[data-del]").forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var n = b.getAttribute("data-del");
        removeFrom(state, n);
        state.custom = state.custom.filter(function (x) { return x !== n; });
        state.party = state.party.filter(function (x) { return x !== n; });
        if (selected === n) selected = null;
        save(); render();
      };
    });
    body.querySelectorAll("[data-unparty]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); toggleParty(b.getAttribute("data-unparty")); }; });

    // Tap / click to select a tile (works on phones where HTML5 drag-and-drop does not).
    body.querySelectorAll(".ast-tile[data-name]").forEach(function (el) {
      var n = el.getAttribute("data-name");
      el.onclick = function (e) { if (e.target.closest(".ast-del")) return; selected = selected === n ? null : n; render(); };
      el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selected = selected === n ? null : n; render(); } };
      el.addEventListener("dragstart", function (e) {
        dragName = n; el.classList.add("dragging");
        try { e.dataTransfer.setData("text/plain", n); e.dataTransfer.effectAllowed = "move"; } catch (_) {}
      });
      el.addEventListener("dragend", function () { dragName = null; el.classList.remove("dragging"); body.querySelectorAll(".over").forEach(function (z) { z.classList.remove("over"); }); });
    });
    // Tap a tier label (or an empty part of a row) to place the selected anime there.
    body.querySelectorAll(".ast-lab").forEach(function (b) {
      b.onclick = function () { if (selected) { var n = selected; selected = null; moveTo(n, b.getAttribute("data-tier")); } };
    });
    body.querySelectorAll("[data-zone]").forEach(function (z) {
      var zone = z.getAttribute("data-zone");
      var dz = z.closest(".ast-row") || z; // the whole row, including the tier letter, accepts drops
      z.addEventListener("click", function (e) {
        if (e.target.closest(".ast-tile") || e.target.closest("button") || e.target.closest("input")) return;
        if (selected && zone !== "party") { var n = selected; selected = null; moveTo(n, zone); }
      });
      dz.addEventListener("dragover", function (e) { if (!dragName) return; e.preventDefault(); try { e.dataTransfer.dropEffect = "move"; } catch (_) {} dz.classList.add("over"); });
      dz.addEventListener("dragleave", function () { dz.classList.remove("over"); });
      dz.addEventListener("drop", function (e) {
        e.preventDefault(); dz.classList.remove("over");
        var n = dragName; try { n = e.dataTransfer.getData("text/plain") || n; } catch (_) {}
        dragName = null;
        if (!n) return;
        if (zone === "party") { if (state.party.indexOf(n) < 0) toggleParty(n); return; }
        var target = e.target.closest(".ast-tile[data-name]");
        var before = target && target.getAttribute("data-name") !== n ? target.getAttribute("data-name") : null;
        selected = null;
        moveTo(n, zone, before);
      });
    });
    body.querySelectorAll("[data-move]").forEach(function (b) { b.onclick = function () { if (!selected) return; var n = selected; selected = null; moveTo(n, b.getAttribute("data-move")); }; });
    body.querySelector("#ast-star").onclick = function () { if (selected) toggleParty(selected); };
    body.querySelector("#ast-unsel").onclick = function () { selected = null; render(); };
  }
  function updateAssign() {
    var bar = body.querySelector("#ast-assign"); if (!bar) return;
    bar.classList.toggle("on", !!selected);
    if (selected) {
      body.querySelector("#ast-selname").innerHTML = 'Selected: <b>' + esc(selected) + '</b> — tap a tier';
      body.querySelector("#ast-star").textContent = state.party.indexOf(selected) >= 0 ? "★ Unstar" : "★ Watch-party";
      body.querySelectorAll(".ast-lab").forEach(function (b) { b.classList.add("pick"); });
    }
  }

  function remix() {
    if (!shared) return;
    state = norm(JSON.parse(JSON.stringify(shared)));
    // Put the starter titles that the friend didn't rank into the unranked pool so the remixer can keep ranking.
    STARTER.forEach(function (n) { if (allNames(state).indexOf(n) < 0 && count(state) < MAX_ITEMS) state.pool.push(n); });
    shared = null; selected = null; save(); clearUrl(); render(); refreshCards();
    msg("Remixed! This is your tier list now — move anything you like.");
  }
  function clearUrl() {
    try { var u = new URL(location.href); if (u.searchParams.has("tierlist")) { u.searchParams.delete("tierlist"); history.replaceState(null, "", u.pathname + (u.search || "") + u.hash); } } catch (_) {}
  }

  /* ---------- link + share ---------- */
  function showLink() {
    var box = body.querySelector("#ast-linkbox"), inp = body.querySelector("#ast-linkval");
    var url = shareUrl(cur());
    inp.value = url; box.classList.add("on");
    copyText(url, "Watch-party link copied! Friends can open it and remix your list");
  }
  function summaryText(st) {
    var lines = ["AnimeSoul · " + st.title];
    TIERS.forEach(function (t) { if (st.tiers[t].length) lines.push(t + ": " + st.tiers[t].join(", ")); });
    if (st.party.length) lines.push("🍿 Watch-party picks: " + st.party.join(", "));
    lines.push(shareUrl(st));
    return lines.join("\n");
  }
  function copyText(text, ok) {
    var done = function () { msg(ok || "Copied!"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    try { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); done(); }
    catch (_) { msg("Copy failed. Link: " + text); }
  }
  function shareList() {
    var st = cur(), text = summaryText(st), url = shareUrl(st);
    var fallback = function () { copyText(text, "Sharing isn't available here, so your tier list and link were copied"); };
    try {
      var cv = makeCanvas(st);
      if (cv.toBlob && navigator.canShare && window.File) {
        cv.toBlob(function (blob) {
          try {
            var file = blob && new File([blob], "animesoul-tier-list.png", { type: "image/png" });
            if (file && navigator.canShare({ files: [file] }) && navigator.share) {
              navigator.share({ title: "AnimeSoul · " + st.title, text: text, files: [file] }).catch(function (e) { if (!e || e.name !== "AbortError") shareText(); });
              return;
            }
          } catch (_) {}
          shareText();
        }, "image/png");
        return;
      }
    } catch (_) {}
    shareText();
    function shareText() {
      if (navigator.share) navigator.share({ title: "AnimeSoul · " + st.title, text: text, url: url }).catch(function (e) { if (!e || e.name !== "AbortError") fallback(); });
      else fallback();
    }
  }

  /* ---------- branded PNG, 1080px wide ---------- */
  function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function fitText(x, s, max) { s = String(s); if (x.measureText(s).width <= max) return s; while (s.length > 1 && x.measureText(s + "…").width > max) s = s.slice(0, -1); return s + "…"; }
  var FONT = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  function layout(st) {
    var m = document.createElement("canvas").getContext("2d");
    var W = 1080, pad = 48, labW = 130, gap = 16, tileH = 64, innerW = W - pad * 2 - labW - 24;
    m.font = "700 28px " + FONT;
    function rowsFor(items) {
      var rows = [[]], x = 0;
      items.forEach(function (n) {
        var w = Math.min(innerW, Math.ceil(m.measureText(fitText(m, n, 420)).width) + 64 + 28);
        if (x + w > innerW && rows[rows.length - 1].length) { rows.push([]); x = 0; }
        rows[rows.length - 1].push({ n: n, w: w }); x += w + gap;
      });
      return rows;
    }
    var tiers = TIERS.map(function (t) { var r = rowsFor(st.tiers[t]); return { t: t, rows: r, h: Math.max(120, r.length * tileH + (r.length - 1) * gap + 36) }; });
    var partyRows = st.party.length ? rowsFor(st.party) : null;
    var partyH = partyRows ? 50 + partyRows.length * tileH + (partyRows.length - 1) * gap + 30 : 0;
    var top = 300;
    var H = top + tiers.reduce(function (a, r) { return a + r.h + 14; }, 0) + (partyH ? partyH + 14 : 0) + 110;
    return { W: W, H: H, pad: pad, labW: labW, gap: gap, tileH: tileH, tiers: tiers, partyRows: partyRows, partyH: partyH, top: top };
  }
  function drawTiles(x, rows, x0, y0, L, star) {
    rows.forEach(function (row, ri) {
      var xx = x0, y = y0 + ri * (L.tileH + L.gap);
      row.forEach(function (it) {
        x.fillStyle = "#1d1d2b"; roundRect(x, xx, y, it.w, L.tileH, 16); x.fill();
        x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2; x.stroke();
        var col = BADGE_COLORS[hash(it.n) % BADGE_COLORS.length];
        x.fillStyle = col; roundRect(x, xx + 8, y + 8, 48, 48, 12); x.fill();
        x.fillStyle = "#fff"; x.font = "900 20px " + FONT; x.textAlign = "center"; x.textBaseline = "middle";
        x.fillText(initials(it.n), xx + 32, y + 25);
        x.fillStyle = "#f3f3fa"; x.font = "700 28px " + FONT; x.textAlign = "left";
        x.fillText(fitText(x, it.n, 420), xx + 68, y + 33);
        xx += it.w + L.gap;
      });
    });
  }
  function drawCard(cv, st) {
    var L = layout(st);
    cv.width = L.W; cv.height = L.H;
    var x = cv.getContext("2d"), W = L.W, H = L.H;
    var bg = x.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0a0a12"); bg.addColorStop(0.55, "#1a1230"); bg.addColorStop(1, "#2a1230");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(255,92,138,.16)"; x.beginPath(); x.arc(W * 0.88, 90, 240, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(124,92,255,.18)"; x.beginPath(); x.arc(W * 0.08, H - 60, 260, 0, Math.PI * 2); x.fill();
    x.textBaseline = "alphabetic";
    x.textAlign = "center";
    x.fillStyle = "#ff5c8a"; x.font = "800 58px " + FONT; x.fillText("AnimeSoul", W / 2, 100);
    x.fillStyle = "#b9bcd0"; x.font = "700 30px " + FONT; x.fillText("TIER LIST  ·  WATCH-PARTY", W / 2, 146);
    x.fillStyle = "#ffffff"; x.font = "800 56px " + FONT; x.fillText(fitText(x, st.title, W - 120), W / 2, 222);
    x.fillStyle = "#d9dbe8"; x.font = "600 28px " + FONT; x.fillText(rankedCount(st) + " anime ranked", W / 2, 268);
    var y = L.top;
    L.tiers.forEach(function (r) {
      var x0 = L.pad;
      x.fillStyle = "rgba(255,255,255,.04)"; roundRect(x, x0, y, W - L.pad * 2, r.h, 22); x.fill();
      x.fillStyle = TIER_COLORS[r.t]; roundRect(x, x0, y, L.labW, r.h, 22); x.fill();
      x.fillStyle = TIER_COLORS[r.t]; x.fillRect(x0 + L.labW - 22, y, 22, r.h);
      x.fillStyle = "#14141c"; x.font = "900 72px " + FONT; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(r.t, x0 + L.labW / 2, y + r.h / 2 + 2);
      x.textBaseline = "alphabetic";
      if (st.tiers[r.t].length) drawTiles(x, r.rows, x0 + L.labW + 18, y + 18, L);
      else { x.fillStyle = "rgba(255,255,255,.28)"; x.font = "600 26px " + FONT; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("—", x0 + L.labW + 24, y + r.h / 2); x.textBaseline = "alphabetic"; }
      y += r.h + 14;
    });
    if (L.partyRows) {
      x.fillStyle = "rgba(255,209,102,.08)"; roundRect(x, L.pad, y, W - L.pad * 2, L.partyH, 22); x.fill();
      x.strokeStyle = "rgba(255,209,102,.4)"; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#ffd166"; x.font = "800 30px " + FONT; x.textAlign = "left"; x.fillText("★ Watch-Party picks", L.pad + 22, y + 38);
      drawTiles(x, L.partyRows, L.pad + 22, y + 56, L, true);
      y += L.partyH + 14;
    }
    x.textAlign = "center";
    x.fillStyle = "#ffd166"; x.font = "700 34px " + FONT; x.fillText(SITE, W / 2, H - 48);
  }
  function makeCanvas(st) { var cv = document.createElement("canvas"); drawCard(cv, st); return cv; }
  function downloadPng() {
    try {
      var st = cur(), cv = makeCanvas(st);
      var slug = (st.title || "tier-list").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "tier-list";
      var name = "animesoul-" + slug + ".png";
      var saveIt = function (href) { var a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); msg("Tier list image saved (" + cv.width + "×" + cv.height + " PNG)"); };
      if (cv.toBlob) cv.toBlob(function (blob) { if (!blob) return saveIt(cv.toDataURL("image/png")); var u = URL.createObjectURL(blob); saveIt(u); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, "image/png");
      else saveIt(cv.toDataURL("image/png"));
      var prev = body.querySelector("#ast-preview");
      if (prev) { prev.src = cv.toDataURL("image/png"); prev.classList.add("on"); }
    } catch (e) { msg("Couldn't create the tier list image"); }
  }

  /* ---------- open / close ---------- */
  function open(opts) {
    build();
    lastFocus = document.activeElement;
    if (!(opts && opts.keepShared)) { shared = null; state = load(); }
    selected = null;
    render();
    ov.classList.add("on");
    document.documentElement.style.overflow = "hidden";
    try { ov.querySelector(".ast-x").focus({ preventScroll: true }); } catch (_) {}
  }
  function close() {
    if (!ov) return;
    ov.classList.remove("on");
    document.documentElement.style.overflow = "";
    if (shared) { shared = null; clearUrl(); }
    refreshCards();
    try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  function openShared(code) {
    var st = decodeList(code);
    build();
    if (!st) { open(); msg("That tier list link couldn't be read."); return false; }
    shared = st; open({ keepShared: true });
    return true;
  }

  /* ---------- entry cards on Discover and Me ---------- */
  function cardEl() {
    var c = document.createElement("div");
    c.className = "ast-card";
    var n = rankedCount(state);
    c.innerHTML = '<div class="ast-ico" aria-hidden="true">🏆</div><div class="ast-txt"><h3>Tier List Maker &amp; Watch-Party</h3><p>' + (n ? n + " anime ranked · " + esc(state.title) : "Rank anime S / A / B / C / D · download a PNG · share with friends") + '</p></div>';
    var b = document.createElement("button");
    b.type = "button"; b.className = "ast-go"; b.textContent = n ? "Open" : "Make one";
    b.setAttribute("aria-label", "Open the AnimeSoul Tier List Maker");
    b.onclick = function (e) { e.stopPropagation(); open(); };
    c.appendChild(b);
    c.onclick = function () { open(); };
    return c;
  }
  function refreshCards() {
    state = shared ? state : load();
    document.querySelectorAll(".ast-card").forEach(function (old) { var n = cardEl(); n.id = old.id; old.replaceWith(n); });
  }
  function placeDiscover() {
    var el = document.getElementById("discover-scroll");
    if (!el || el.querySelector("#ast-discover-card")) return;
    if (!el.children.length || el.querySelector("#boot")) return;
    var isForYou = (typeof cat === "undefined") || cat === "For You";
    if (!isForYou) return;
    var c = cardEl(); c.id = "ast-discover-card";
    var guess = el.querySelector("#asg-discover-card");
    var picks = el.querySelector(".asw-picks");
    var streak = el.querySelector(".asw-streak-card");
    if (guess && guess.nextSibling) el.insertBefore(c, guess.nextSibling);
    else if (guess) el.appendChild(c);
    else if (picks && picks.nextSibling) el.insertBefore(c, picks.nextSibling);
    else if (picks) el.appendChild(c);
    else if (streak && streak.nextSibling) el.insertBefore(c, streak.nextSibling);
    else if (streak) el.appendChild(c);
    else el.insertBefore(c, el.firstChild);
  }
  function placeMe() {
    if (document.getElementById("ast-me-card")) return;
    var host = document.getElementById("asw-me");
    var c = cardEl(); c.id = "ast-me-card";
    if (host) {
      var g = host.querySelector("#asg-me-card") || host.querySelector(".asw-streak-card");
      if (g && g.nextSibling) host.insertBefore(c, g.nextSibling); else if (g) host.appendChild(c); else host.insertBefore(c, host.firstChild);
      return;
    }
    var fav = document.getElementById("favorites");
    if (!fav) return;
    var g2 = document.getElementById("asg-me-card");
    if (g2) g2.parentNode.insertBefore(c, g2.nextSibling); else fav.parentNode.insertBefore(c, fav);
  }
  function wrap(name, after) {
    try {
      var orig = window[name];
      if (typeof orig !== "function") return;
      window[name] = function () { var r = orig.apply(this, arguments); try { after(); } catch (e) { console.error("tier list", e); } return r; };
    } catch (_) {}
  }
  function boot() {
    wrap("renderDiscover", placeDiscover);
    wrap("renderMe", placeMe);
    try { placeDiscover(); } catch (_) {}
    try { if (document.querySelector('.view[data-tab="me"].on')) placeMe(); } catch (_) {}
    var pend = 0;
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; try { placeDiscover(); } catch (_) {} try { if (document.querySelector('.view[data-tab="me"].on')) placeMe(); } catch (_) {} }, 150);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (_) {}
    var code = codeFromUrl();
    if (code) setTimeout(function () { try { openShared(code); } catch (e) { console.error("tier list link", e); } }, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.AnimeSoulTierList = { open: open, close: close, openShared: openShared, encode: encodeList, decode: decodeList, shareUrl: function () { return shareUrl(cur()); }, state: function () { return JSON.parse(JSON.stringify(cur())); }, draw: drawCard, starter: STARTER.slice() };
})();
