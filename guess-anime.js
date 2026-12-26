/* AnimeSoul: Daily "Guess the Anime" Challenge.
   5 rounds in 60 seconds, seeded by the UTC date so everyone worldwide gets the same daily puzzle.
   Practice / Endless mode, a Daily Challenge streak kept beside the existing Daily Watch Streak,
   and a shareable Wordle-style result card (copy, share, download PNG).
   Everything runs in this browser (localStorage key as_guessanime_v1). No backend, no paid hosting. */
(function () {
  "use strict";
  if (window.__asGuess) return; window.__asGuess = true;

  var KEY = "guessanime_v1";
  var SITE = "zylosstrikes.github.io/animesoul/";
  var ROUNDS = 5, LIMIT = 60, CLUE2_AT = 6;
  var EPOCH = Date.UTC(2026, 0, 1);

  /* ---------- curated bank of worldwide anime titles ----------
     g = genres, e = era, s = studio, c = clue (quote-style or synopsis, written for this game) */
  var BANK = [
    { t: "Naruto", g: "Action · Ninja", e: "2000s", s: "Studio Pierrot", c: "An outcast ninja boy dreams of becoming the leader of his hidden village." },
    { t: "One Piece", g: "Adventure · Pirates", e: "1990s", s: "Toei Animation", c: "A rubber-bodied boy sails the seas with his crew to find the ultimate treasure." },
    { t: "Dragon Ball Z", g: "Action · Martial arts", e: "1980s", s: "Toei Animation", c: "A Saiyan warrior trains beyond his limits to defend Earth from alien invaders." },
    { t: "Attack on Titan", g: "Dark fantasy · Action", e: "2010s", s: "Wit Studio / MAPPA", c: "Humanity hides behind huge walls to survive giant human-eating Titans." },
    { t: "Demon Slayer", g: "Action · Supernatural", e: "2010s", s: "ufotable", c: "A kind boy joins the Demon Slayer Corps to turn his demon sister back into a human." },
    { t: "Jujutsu Kaisen", g: "Action · Supernatural", e: "2020s", s: "MAPPA", c: "A teen swallows a cursed finger and enrolls in a school of sorcerers who fight curses." },
    { t: "My Hero Academia", g: "Superhero · School", e: "2010s", s: "Bones", c: "In a world where almost everyone has a Quirk, a powerless boy inherits a legendary power." },
    { t: "Death Note", g: "Psychological thriller", e: "2000s", s: "Madhouse", c: "A genius student finds a notebook that kills anyone whose name is written in it." },
    { t: "Fullmetal Alchemist: Brotherhood", g: "Adventure · Fantasy", e: "2000s", s: "Bones", c: "Two brothers use alchemy to try to bring back their mother, and pay a terrible price." },
    { t: "Hunter x Hunter", g: "Adventure · Shonen", e: "2010s", s: "Madhouse", c: "A cheerful boy takes a dangerous exam to become a Hunter and find his missing father." },
    { t: "Bleach", g: "Action · Supernatural", e: "2000s", s: "Studio Pierrot", c: "A teen who sees ghosts gains Soul Reaper powers and guides spirits to the afterlife." },
    { t: "Sword Art Online", g: "Sci-fi · Isekai", e: "2010s", s: "A-1 Pictures", c: "Players trapped inside a virtual reality game must clear every floor to escape." },
    { t: "Tokyo Ghoul", g: "Dark fantasy · Horror", e: "2010s", s: "Studio Pierrot", c: "After a transplant, a college student becomes half-ghoul and must live between two worlds." },
    { t: "One Punch Man", g: "Action · Comedy", e: "2010s", s: "Madhouse", c: "A bored hero who trained so hard he went bald can defeat any enemy with a single punch." },
    { t: "Spy x Family", g: "Comedy · Action", e: "2020s", s: "Wit Studio / CloverWorks", c: "A spy, an assassin and a telepathic girl pretend to be a family for a secret mission." },
    { t: "Chainsaw Man", g: "Action · Dark fantasy", e: "2020s", s: "MAPPA", c: "A poor devil hunter merges with his pet devil and gains chainsaw powers." },
    { t: "Haikyu!!", g: "Sports · Volleyball", e: "2010s", s: "Production I.G", c: "A short but determined boy joins his high school volleyball team to beat a rival." },
    { t: "Slam Dunk", g: "Sports · Basketball", e: "1990s", s: "Toei Animation", c: "A delinquent joins the basketball team to impress a girl and discovers a real talent." },
    { t: "Sailor Moon", g: "Magical girl", e: "1990s", s: "Toei Animation", c: "A clumsy schoolgirl learns she is a magical guardian destined to protect the Earth." },
    { t: "Pokémon", g: "Adventure · Kids", e: "1990s", s: "OLM", c: "A young trainer travels the regions catching creatures and aiming to be a champion." },
    { t: "Digimon Adventure", g: "Adventure · Kids", e: "1990s", s: "Toei Animation", c: "Seven kids are pulled into a digital world and partner with monster companions." },
    { t: "Yu-Gi-Oh!", g: "Adventure · Card games", e: "2000s", s: "Studio Gallop", c: "A boy solves an ancient puzzle and shares his body with a mysterious duelist spirit." },
    { t: "Cowboy Bebop", g: "Sci-fi · Space western", e: "1990s", s: "Sunrise", c: "Bounty hunters aboard the spaceship Bebop chase criminals across the solar system." },
    { t: "Neon Genesis Evangelion", g: "Mecha · Psychological", e: "1990s", s: "Gainax", c: "Teen pilots are chosen to control giant bio-machines against mysterious Angels." },
    { t: "Code Geass", g: "Mecha · Strategy", e: "2000s", s: "Sunrise", c: "An exiled prince gains the power to command anyone and leads a rebellion." },
    { t: "Steins;Gate", g: "Sci-fi · Time travel", e: "2010s", s: "White Fox", c: "A self-proclaimed mad scientist builds a microwave that can send messages to the past." },
    { t: "Mob Psycho 100", g: "Comedy · Supernatural", e: "2010s", s: "Bones", c: "A quiet middle schooler with immense psychic power tries to live an ordinary life." },
    { t: "JoJo's Bizarre Adventure", g: "Action · Supernatural", e: "2010s", s: "David Production", c: "Generations of the Joestar family battle enemies using stylish powers called Stands." },
    { t: "Fairy Tail", g: "Fantasy · Adventure", e: "2000s", s: "A-1 Pictures / Satelight", c: "A wizard guild takes on quests, with a fire dragon slayer and a celestial mage." },
    { t: "Black Clover", g: "Fantasy · Magic", e: "2010s", s: "Studio Pierrot", c: "A boy born without magic vows to become the Wizard King using anti-magic." },
    { t: "Blue Lock", g: "Sports · Football", e: "2020s", s: "8bit", c: "Hundreds of young strikers compete in a ruthless program to create the world's best." },
    { t: "Solo Leveling", g: "Action · Fantasy", e: "2020s", s: "A-1 Pictures", c: "The weakest hunter gains a mysterious system that lets him level up without limit." },
    { t: "Frieren: Beyond Journey's End", g: "Fantasy · Adventure", e: "2020s", s: "Madhouse", c: "An elf mage who outlived her hero party sets out to understand humans." },
    { t: "Vinland Saga", g: "Historical · Action", e: "2010s", s: "Wit Studio / MAPPA", c: "A young Viking seeks revenge on the mercenary who killed his father." },
    { t: "Tokyo Revengers", g: "Action · Time travel", e: "2020s", s: "LIDENFILMS", c: "A man leaps back to his middle school days to save his ex-girlfriend and change the future." },
    { t: "Dr. Stone", g: "Sci-fi · Adventure", e: "2010s", s: "TMS Entertainment", c: "After humanity is turned to stone, a science genius rebuilds civilization from scratch." },
    { t: "The Promised Neverland", g: "Thriller · Mystery", e: "2010s", s: "CloverWorks", c: "Orphans discover the dark truth about their loving orphanage and plan an escape." },
    { t: "Your Name", g: "Romance · Fantasy film", e: "2010s", s: "CoMix Wave Films", c: "A boy in Tokyo and a girl in the countryside mysteriously swap bodies." },
    { t: "Spirited Away", g: "Fantasy · Film", e: "2000s", s: "Studio Ghibli", c: "A girl wanders into a spirit world and must work in a bathhouse to save her parents." },
    { t: "My Neighbor Totoro", g: "Fantasy · Family film", e: "1980s", s: "Studio Ghibli", c: "Two sisters move to the countryside and befriend a gentle forest spirit." },
    { t: "Princess Mononoke", g: "Fantasy · Film", e: "1990s", s: "Studio Ghibli", c: "A cursed prince is caught between a forest of gods and a town of iron workers." },
    { t: "Howl's Moving Castle", g: "Fantasy · Film", e: "2000s", s: "Studio Ghibli", c: "A hat-maker cursed into old age finds refuge in a wizard's walking castle." },
    { t: "Akira", g: "Sci-fi · Cyberpunk film", e: "1980s", s: "Tokyo Movie Shinsha", c: "In neo-future Tokyo, a biker gang member gains uncontrollable psychic powers." },
    { t: "Ghost in the Shell", g: "Sci-fi · Cyberpunk", e: "1990s", s: "Production I.G", c: "A cyborg agent hunts a mysterious hacker in a future where minds can be hacked." },
    { t: "Violet Evergarden", g: "Drama · Fantasy", e: "2010s", s: "Kyoto Animation", c: "A former soldier learns about love by writing letters for others after a war." },
    { t: "Your Lie in April", g: "Drama · Music · Romance", e: "2010s", s: "A-1 Pictures", c: "A piano prodigy who lost his ability to hear his own playing meets a free-spirited violinist." },
    { t: "Kaguya-sama: Love Is War", g: "Romance · Comedy", e: "2010s", s: "A-1 Pictures", c: "Two proud student council members try to make the other confess love first." },
    { t: "Re:Zero", g: "Isekai · Dark fantasy", e: "2010s", s: "White Fox", c: "A boy transported to another world discovers he returns from death to a saved point." },
    { t: "That Time I Got Reincarnated as a Slime", g: "Isekai · Fantasy", e: "2010s", s: "8bit", c: "A man reborn as a slime builds a nation of monsters in a fantasy world." },
    { t: "Overlord", g: "Isekai · Dark fantasy", e: "2010s", s: "Madhouse", c: "A player is trapped in a game as an undead ruler and his loyal followers." },
    { t: "Black Butler", g: "Supernatural · Mystery", e: "2000s", s: "A-1 Pictures", c: "A young earl makes a contract with a demon butler who serves him perfectly." },
    { t: "Soul Eater", g: "Action · Supernatural", e: "2000s", s: "Bones", c: "Students at a weapon academy team up as meisters and living weapons to hunt evil souls." },
    { t: "Assassination Classroom", g: "Comedy · Action · School", e: "2010s", s: "Lerche", c: "A class of misfits is tasked with assassinating their tentacled teacher before graduation." },
    { t: "Naruto Shippuden", g: "Action · Ninja", e: "2000s", s: "Studio Pierrot", c: "A grown ninja returns home to rescue his best friend from a shadowy organization." },
    { t: "Boruto", g: "Action · Ninja", e: "2010s", s: "Studio Pierrot", c: "The son of a legendary village leader struggles to step out of his father's shadow." },
    { t: "Inuyasha", g: "Adventure · Romance", e: "2000s", s: "Sunrise", c: "A modern schoolgirl falls into feudal Japan and teams up with a half-demon." }
  ];

  /* ---------- helpers ---------- */
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function say(t) { try { toast(t); } catch (_) {} }
  function buzz_(n) { try { buzz(n); } catch (_) {} }
  function load() {
    var d = null;
    try { d = store.get(KEY, null); } catch (_) { try { d = JSON.parse(localStorage.getItem("as_" + KEY)); } catch (__) {} }
    if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    d.days = (d.days && typeof d.days === "object") ? d.days : {};
    d.streak = (d.streak && typeof d.streak === "object") ? d.streak : { cur: 0, best: 0, last: "" };
    d.practice = (d.practice && typeof d.practice === "object") ? d.practice : { played: 0, best: 0 };
    return d;
  }
  function save(d) {
    // keep the last 120 daily results
    var ks = Object.keys(d.days).sort();
    while (ks.length > 120) delete d.days[ks.shift()];
    try { store.set(KEY, d); } catch (_) { try { localStorage.setItem("as_" + KEY, JSON.stringify(d)); } catch (__) {} }
  }
  function utcKey(d) { d = d || new Date(); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); }
  function keyToUTC(k) { var p = k.split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function shiftUTC(k, n) { return utcKey(new Date(keyToUTC(k) + n * 864e5)); }
  function puzzleNo(k) { return Math.floor((keyToUTC(k) - EPOCH) / 864e5) + 1; }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* Build n rounds from a seed. Each round: answer, 4 options, clue 1 (genre/era/studio), clue 2 (quote/synopsis). */
  function buildRounds(seedText, n, avoid) {
    var r = rng(hashStr(seedText));
    var order = shuffle(BANK.map(function (_, i) { return i; }), r);
    if (avoid && avoid.length) {
      var fresh = order.filter(function (i) { return avoid.indexOf(BANK[i].t) < 0; });
      if (fresh.length >= n) order = fresh;
    }
    var out = [];
    for (var k = 0; k < n; k++) {
      var ans = BANK[order[k % order.length]];
      var pool = BANK.filter(function (b) { return b.t !== ans.t; });
      // prefer distractors from a different studio so the studio hint stays fair
      var diff = shuffle(pool.filter(function (b) { return b.s !== ans.s; }), r);
      var same = shuffle(pool.filter(function (b) { return b.s === ans.s; }), r);
      var wrong = diff.concat(same).slice(0, 3).map(function (b) { return b.t; });
      var opts = shuffle([ans.t].concat(wrong), r);
      out.push({
        answer: ans.t,
        options: opts,
        clue1: "Genre: " + ans.g + "  ·  Era: " + ans.e + "  ·  Studio: " + ans.s,
        clue2: ans.c
      });
    }
    return out;
  }
  function dailyRounds(k) { return buildRounds("animesoul-guess-" + (k || utcKey()), ROUNDS); }

  /* ---------- streak ---------- */
  function effStreak(d) {
    var s = d.streak, today = utcKey();
    if (!s.last) return 0;
    return (s.last === today || s.last === shiftUTC(today, -1)) ? (s.cur || 0) : 0;
  }
  function bumpStreak(d, today) {
    var s = d.streak;
    if (s.last === today) return;
    s.cur = (s.last === shiftUTC(today, -1)) ? (s.cur || 0) + 1 : 1;
    s.last = today;
    s.best = Math.max(s.best || 0, s.cur);
  }
  function watchStreak() {
    try { var w = window.AnimeSoulWatch; if (w && w.streak) { var s = w.streak(); return s ? (s.cur || 0) : 0; } } catch (_) {}
    return null;
  }

  /* ---------- styles ---------- */
  var css = document.createElement("style");
  css.id = "asg-css";
  css.textContent = [
    ".asg-card{border:1px solid var(--line);border-radius:1.25rem;padding:.85rem .95rem;margin:0 0 .9rem;background:linear-gradient(135deg,rgba(124,92,255,.18),rgba(255,92,138,.12) 60%,rgba(255,159,67,.10));display:flex;align-items:center;gap:.8rem}",
    ".asg-card .asg-ico{font-size:1.9rem;line-height:1}",
    ".asg-card .asg-txt{flex:1;min-width:0}",
    ".asg-card h3{margin:0;font-size:.98rem;font-weight:800}",
    ".asg-card p{margin:.15rem 0 0;font-size:.72rem;color:var(--muted);line-height:1.35}",
    ".asg-card .asg-go{border:0;border-radius:999px;padding:.5rem .9rem;font-weight:800;font-size:.78rem;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--accent),var(--accent2));white-space:nowrap}",
    ".asg-ov{position:fixed;inset:0;z-index:120;background:rgba(5,5,10,.78);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:max(.6rem,env(safe-area-inset-top)) .6rem max(.6rem,env(safe-area-inset-bottom))}",
    ".asg-ov.on{display:flex}",
    ".asg-panel{width:100%;max-width:520px;max-height:100%;overflow:auto;background:#13131d;color:var(--text);border:1px solid var(--line);border-radius:1.3rem;padding:1rem 1rem 1.1rem;box-shadow:0 20px 60px rgba(0,0,0,.5)}",
    ".asg-top{display:flex;align-items:center;gap:.5rem;margin-bottom:.6rem}",
    ".asg-top h2{margin:0;font-size:1.05rem;font-weight:800;flex:1}",
    ".asg-x{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--text);border-radius:999px;width:2rem;height:2rem;cursor:pointer;font-size:.9rem}",
    ".asg-modes{display:flex;gap:.35rem;margin-bottom:.7rem}",
    ".asg-modes button{flex:1;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--muted);border-radius:999px;padding:.4rem .6rem;font-size:.76rem;font-weight:700;cursor:pointer}",
    ".asg-modes button.on{color:#fff;border-color:transparent;background:linear-gradient(135deg,var(--accent),var(--accent2))}",
    ".asg-hud{display:flex;gap:.45rem;margin-bottom:.6rem}",
    ".asg-hud div{flex:1;border:1px solid var(--line);border-radius:.9rem;padding:.4rem;text-align:center;background:rgba(0,0,0,.2)}",
    ".asg-hud b{display:block;font-size:1.05rem;font-weight:800}",
    ".asg-hud span{font-size:.64rem;color:var(--muted)}",
    ".asg-hud b.low{color:#ff6b6b}",
    ".asg-bar{height:6px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:.8rem}",
    ".asg-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff9f43,var(--accent),var(--accent2));transition:width .25s linear}",
    ".asg-round{font-size:.72rem;color:var(--muted);margin:0 0 .35rem;font-weight:700;letter-spacing:.02em}",
    ".asg-clue{border:1px solid var(--line);border-radius:1rem;padding:.7rem .8rem;background:var(--card);margin-bottom:.5rem}",
    ".asg-clue small{display:block;font-size:.62rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.2rem}",
    ".asg-clue div{font-size:.9rem;line-height:1.4;font-weight:600}",
    ".asg-clue.q div{font-style:italic}",
    ".asg-more{border:1px dashed var(--line);background:transparent;color:var(--text);border-radius:999px;padding:.35rem .8rem;font-size:.72rem;cursor:pointer;margin:0 0 .6rem}",
    ".asg-opts{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}",
    ".asg-opt{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:1rem;padding:.75rem .6rem;font-size:.86rem;font-weight:700;cursor:pointer;text-align:center;line-height:1.25}",
    ".asg-opt:hover{background:rgba(255,255,255,.09)}",
    ".asg-opt.ok{border-color:rgba(80,220,150,.8);background:rgba(80,220,150,.22)}",
    ".asg-opt.bad{border-color:rgba(255,90,90,.8);background:rgba(255,90,90,.2)}",
    ".asg-opt:disabled{cursor:default}",
    ".asg-fb{min-height:1.2rem;text-align:center;font-size:.8rem;margin:.55rem 0 0;font-weight:700}",
    ".asg-intro{text-align:center;padding:.4rem 0}",
    ".asg-intro .big{font-size:2.6rem}",
    ".asg-intro p{color:var(--muted);font-size:.82rem;line-height:1.45;margin:.4rem auto .8rem;max-width:26rem}",
    ".asg-cta{border:0;border-radius:999px;padding:.7rem 1.3rem;font-weight:800;font-size:.9rem;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--accent),var(--accent2))}",
    ".asg-sec{border:1px solid var(--line);border-radius:999px;padding:.55rem 1rem;font-weight:700;font-size:.8rem;color:var(--text);cursor:pointer;background:rgba(255,255,255,.06)}",
    ".asg-res-grid{font-size:1.8rem;letter-spacing:.15em;text-align:center;margin:.3rem 0}",
    ".asg-stats3{display:grid;grid-template-columns:repeat(3,1fr);gap:.45rem;margin:.6rem 0}",
    ".asg-stats3 div{border:1px solid var(--line);border-radius:.9rem;padding:.45rem .3rem;text-align:center;background:rgba(0,0,0,.2)}",
    ".asg-stats3 b{display:block;font-size:1.1rem;font-weight:800}",
    ".asg-stats3 span{font-size:.64rem;color:var(--muted)}",
    ".asg-answers{list-style:none;padding:0;margin:.4rem 0 .7rem;font-size:.76rem}",
    ".asg-answers li{display:flex;gap:.4rem;padding:.22rem 0;border-bottom:1px solid rgba(255,255,255,.05)}",
    ".asg-answers li span:last-child{margin-left:auto;color:var(--muted)}",
    ".asg-share{display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center;margin:.4rem 0}",
    ".asg-share button{flex:1 1 30%;min-width:7rem}",
    ".asg-next{text-align:center;color:var(--muted);font-size:.7rem;margin:.5rem 0 0}",
    ".asg-prev{display:block;margin:.6rem auto 0;max-width:100%;border-radius:.8rem;border:1px solid var(--line)}",
    "@media (max-width:380px){.asg-opts{grid-template-columns:1fr}.asg-card{flex-wrap:wrap}.asg-card .asg-go{width:100%}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- overlay ---------- */
  var ov = null, body = null;
  function ensureOv() {
    if (ov) return;
    ov = document.createElement("div");
    ov.className = "asg-ov"; ov.id = "asg-ov";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Guess the Anime challenge");
    ov.innerHTML = '<div class="asg-panel"><div class="asg-top"><h2>🎯 Guess the Anime</h2><button type="button" class="asg-x" aria-label="Close">✕</button></div><div class="asg-modes" role="tablist"><button type="button" data-m="daily" role="tab">📅 Daily</button><button type="button" data-m="practice" role="tab">♾️ Practice / Endless</button></div><div class="asg-body"></div></div>';
    document.body.appendChild(ov);
    body = ov.querySelector(".asg-body");
    ov.querySelector(".asg-x").onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelectorAll(".asg-modes button").forEach(function (b) {
      b.onclick = function () { stopTimers(); G = null; showMode(b.dataset.m); };
    });
    document.addEventListener("keydown", function (e) {
      if (!ov.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (G && G.running && !G.locked && /^[1-4]$/.test(e.key)) { var b = body.querySelectorAll(".asg-opt")[+e.key - 1]; if (b) b.click(); }
    });
  }
  function setTab(m) { ov.querySelectorAll(".asg-modes button").forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); }); }
  function open(m) {
    ensureOv();
    ov.classList.add("on");
    document.documentElement.style.overflow = "hidden";
    var d = load();
    showMode(m || (d.days[utcKey()] ? "daily" : "daily"));
  }
  function close() {
    if (!ov) return;
    if (G && G.running && G.mode === "daily" && !confirmLeave()) return;
    stopTimers(); G = null;
    ov.classList.remove("on");
    document.documentElement.style.overflow = "";
    refreshCards();
  }
  function confirmLeave() { try { return window.confirm("Leave the daily challenge? Rounds you haven't answered will count as missed."); } catch (_) { return true; } }

  /* ---------- game state ---------- */
  var G = null, tickT = 0, clueT = 0, nextT = 0;
  function stopTimers() { clearInterval(tickT); clearTimeout(clueT); clearTimeout(nextT); tickT = clueT = nextT = 0; }

  function showMode(m) {
    setTab(m);
    var d = load(), today = utcKey();
    if (m === "daily" && d.days[today]) return showResult(d.days[today], "daily", true);
    if (m === "daily") {
      body.innerHTML = '<div class="asg-intro"><div class="big">🎯</div><h3 style="margin:.3rem 0">Daily Challenge #' + puzzleNo(today) + '</h3>'
        + '<p>5 rounds · 60 seconds. Each round starts with a genre, era and studio hint, then a quote or story clue appears. Pick the anime from 4 choices. Everyone worldwide gets the same puzzle today (' + E(today) + ' UTC).</p>'
        + '<div class="asg-stats3"><div><b>🔥 ' + effStreak(d) + '</b><span>challenge streak</span></div><div><b>' + (d.streak.best || 0) + '</b><span>best streak</span></div><div><b>' + Object.keys(d.days).length + '</b><span>dailies played</span></div></div>'
        + '<button type="button" class="asg-cta" id="asg-start">Start Daily Challenge</button></div>';
      body.querySelector("#asg-start").onclick = function () { startGame("daily"); };
    } else {
      body.innerHTML = '<div class="asg-intro"><div class="big">♾️</div><h3 style="margin:.3rem 0">Practice / Endless</h3>'
        + '<p>Play as many rounds as you like with random anime from the ' + BANK.length + '-title bank. No timer pressure unless you want it: each set of 5 rounds is a 60-second sprint. Practice does not change your daily result or streak.</p>'
        + '<div class="asg-stats3"><div><b>' + (d.practice.played || 0) + '</b><span>practice rounds</span></div><div><b>' + (d.practice.best || 0) + '</b><span>best sprint /5</span></div><div><b>' + BANK.length + '</b><span>anime in bank</span></div></div>'
        + '<button type="button" class="asg-cta" id="asg-pstart">Start Practice</button></div>';
      body.querySelector("#asg-pstart").onclick = function () { startGame("practice"); };
    }
  }

  function startGame(mode) {
    stopTimers();
    var today = utcKey();
    if (mode === "daily" && load().days[today]) return showMode("daily");
    G = { mode: mode, day: today, rounds: [], idx: 0, marks: [], answers: [], score: 0, start: Date.now(), running: true, locked: false, seen: [], setStart: 0, sprintScore: 0 };
    if (mode === "daily") G.rounds = dailyRounds(today);
    else addPracticeRounds();
    renderRound();
    tickT = setInterval(tick, 250);
  }
  function addPracticeRounds() {
    var more = buildRounds("practice-" + Date.now() + "-" + Math.random(), ROUNDS, G.seen.slice(-25));
    more.forEach(function (r) { G.seen.push(r.answer); });
    G.rounds = G.rounds.concat(more);
  }
  function elapsed() { return (Date.now() - G.start) / 1000; }
  function setElapsed() { return (Date.now() - G.setStart) / 1000; }
  function tick() {
    if (!G || !G.running) return;
    var left = Math.max(0, LIMIT - setElapsed());
    var t = body.querySelector("#asg-time");
    if (t) { t.textContent = Math.ceil(left) + "s"; t.classList.toggle("low", left <= 10); }
    var bar = body.querySelector("#asg-bar");
    if (bar) bar.style.width = (left / LIMIT * 100) + "%";
    if (left <= 0) timeUp();
  }
  function timeUp() {
    if (!G || !G.running) return;
    // remaining rounds in this set are missed
    var setEnd = Math.min(G.rounds.length, (Math.floor(G.idx / ROUNDS) + 1) * ROUNDS);
    while (G.idx < setEnd) { G.marks.push("t"); G.answers.push(null); G.idx++; }
    if (G.mode === "daily") return finish();
    sprintDone(true);
  }

  function renderRound() {
    if (!G) return;
    if (G.idx > 0 && G.idx % ROUNDS === 0 && G.mode === "practice" && G.idx === G.rounds.length - ROUNDS && G.sprintPause) { G.sprintPause = false; }
    if (G.idx % ROUNDS === 0) { G.setStart = Date.now(); G.sprintScore = 0; }
    if (G.mode === "practice" && G.idx >= G.rounds.length) addPracticeRounds();
    var r = G.rounds[G.idx];
    G.locked = false; G.roundStart = Date.now(); G.clue2 = false;
    var n = G.idx % ROUNDS + 1;
    var label = G.mode === "daily" ? "Daily #" + puzzleNo(G.day) + " · Round " + n + " of " + ROUNDS : "Practice · Round " + (G.idx + 1) + " · Set " + (Math.floor(G.idx / ROUNDS) + 1);
    body.innerHTML = '<div class="asg-hud"><div><b id="asg-time">' + LIMIT + 's</b><span>time left</span></div><div><b id="asg-score">' + G.score + '</b><span>correct</span></div><div><b>' + (G.mode === "daily" ? n + "/" + ROUNDS : (G.idx + 1)) + '</b><span>' + (G.mode === "daily" ? "round" : "rounds") + '</span></div></div>'
      + '<div class="asg-bar"><i id="asg-bar" style="width:100%"></i></div>'
      + '<p class="asg-round">' + E(label) + '</p>'
      + '<div class="asg-clue"><small>Clue 1 · Genre, era &amp; studio</small><div>' + E(r.clue1) + '</div></div>'
      + '<div class="asg-clue q" id="asg-clue2" hidden><small>Clue 2 · Quote / story clue</small><div>“' + E(r.clue2) + '”</div></div>'
      + '<button type="button" class="asg-more" id="asg-more">💡 Reveal story clue</button>'
      + '<div class="asg-opts">' + r.options.map(function (o, i) { return '<button type="button" class="asg-opt" data-o="' + E(o) + '"><span style="opacity:.55;font-size:.7rem">' + (i + 1) + '</span> ' + E(o) + '</button>'; }).join("") + '</div>'
      + '<p class="asg-fb" id="asg-fb" aria-live="polite"></p>'
      + (G.mode === "practice" ? '<div style="text-align:center;margin-top:.5rem"><button type="button" class="asg-sec" id="asg-end">Finish practice</button></div>' : "");
    body.querySelector("#asg-more").onclick = revealClue2;
    body.querySelectorAll(".asg-opt").forEach(function (b) { b.onclick = function () { answer(b.dataset.o); }; });
    var end = body.querySelector("#asg-end");
    if (end) end.onclick = function () { if (G && G.running) { G.running = false; stopTimers(); showResult(practiceResult(), "practice", false); } };
    clueT = setTimeout(revealClue2, CLUE2_AT * 1000);
    tick();
  }
  function revealClue2() {
    if (!G) return;
    var c = body.querySelector("#asg-clue2"), m = body.querySelector("#asg-more");
    if (c) c.hidden = false;
    if (m) m.hidden = true;
    G.clue2 = true;
  }
  function answer(pick) {
    if (!G || !G.running || G.locked) return;
    G.locked = true;
    clearTimeout(clueT);
    var r = G.rounds[G.idx];
    var ok = pick === r.answer;
    G.marks.push(ok ? "c" : "w");
    G.answers.push(pick);
    if (ok) { G.score++; G.sprintScore++; }
    body.querySelectorAll(".asg-opt").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.o === r.answer) b.classList.add("ok");
      else if (b.dataset.o === pick) b.classList.add("bad");
    });
    revealClue2();
    var fb = body.querySelector("#asg-fb");
    if (fb) fb.textContent = ok ? "✅ Correct!" : "❌ It was " + r.answer;
    var sc = body.querySelector("#asg-score"); if (sc) sc.textContent = G.score;
    buzz_(ok ? 20 : [30, 40, 30]);
    G.idx++;
    nextT = setTimeout(function () {
      if (!G || !G.running) return;
      if (G.mode === "daily" && G.idx >= ROUNDS) return finish();
      if (G.mode === "practice" && G.idx % ROUNDS === 0) return sprintDone(false);
      renderRound();
    }, ok ? 900 : 1500);
  }

  function grid(marks) { return marks.map(function (m) { return m === "c" ? "🟩" : m === "w" ? "🟥" : "⬛"; }).join(""); }

  function finish() {
    if (!G) return;
    G.running = false; stopTimers();
    while (G.marks.length < ROUNDS) { G.marks.push("t"); G.answers.push(null); }
    var time = Math.min(LIMIT, Math.round(elapsed()));
    var d = load();
    var res = { score: G.score, time: time, marks: G.marks.slice(0, ROUNDS), answers: G.answers.slice(0, ROUNDS), rounds: G.rounds.slice(0, ROUNDS).map(function (r) { return r.answer; }), at: Date.now(), no: puzzleNo(G.day) };
    if (!d.days[G.day]) { d.days[G.day] = res; bumpStreak(d, G.day); save(d); }
    showResult(d.days[G.day], "daily", false);
    refreshCards();
  }

  function practiceResult() {
    var d = load();
    return { score: G.score, total: G.marks.length, time: Math.round(elapsed()), marks: G.marks.slice(), answers: G.answers.slice(), rounds: G.rounds.slice(0, G.marks.length).map(function (r) { return r.answer; }), best: d.practice.best || 0 };
  }
  function sprintDone(timedOut) {
    if (!G) return;
    stopTimers();
    G.running = false;
    var d = load();
    d.practice.played = (d.practice.played || 0) + ROUNDS;
    d.practice.best = Math.max(d.practice.best || 0, G.sprintScore);
    save(d);
    var res = practiceResult();
    var setMarks = G.marks.slice(-ROUNDS);
    body.innerHTML = '<div class="asg-intro"><h3 style="margin:.2rem 0">' + (timedOut ? "⏰ Time's up for this set!" : "Set complete!") + '</h3>'
      + '<div class="asg-res-grid">' + grid(setMarks) + '</div>'
      + '<div class="asg-stats3"><div><b>' + G.sprintScore + '/' + ROUNDS + '</b><span>this set</span></div><div><b>' + G.score + '/' + G.marks.length + '</b><span>total correct</span></div><div><b>' + res.time + 's</b><span>time played</span></div></div>'
      + '<div class="asg-share"><button type="button" class="asg-cta" id="asg-cont">Next set ▶</button><button type="button" class="asg-sec" id="asg-fin">Finish &amp; share</button></div></div>';
    body.querySelector("#asg-cont").onclick = function () { if (!G) return; G.running = true; renderRound(); tickT = setInterval(tick, 250); };
    body.querySelector("#asg-fin").onclick = function () { if (G) showResult(practiceResult(), "practice", false); };
  }

  /* ---------- result + share ---------- */
  function shareText(res, mode) {
    var d = load();
    var lines = [];
    if (mode === "daily") {
      lines.push("AnimeSoul · Guess the Anime #" + (res.no || puzzleNo(utcKey())));
      lines.push(grid(res.marks) + "  " + res.score + "/" + ROUNDS + " · " + res.time + "s");
      lines.push("🔥 Challenge streak: " + effStreak(d));
    } else {
      lines.push("AnimeSoul · Guess the Anime (Practice)");
      var g = res.marks;
      for (var i = 0; i < g.length; i += ROUNDS) lines.push(grid(g.slice(i, i + ROUNDS)));
      lines.push(res.score + "/" + res.total + " · " + res.time + "s");
    }
    lines.push(SITE);
    return lines.join("\n");
  }

  function showResult(res, mode, already) {
    stopTimers();
    setTab(mode);
    var d = load();
    var total = mode === "daily" ? ROUNDS : res.total;
    var grids = "";
    if (mode === "daily") grids = '<div class="asg-res-grid">' + grid(res.marks) + '</div>';
    else { for (var i = 0; i < res.marks.length; i += ROUNDS) grids += '<div class="asg-res-grid">' + grid(res.marks.slice(i, i + ROUNDS)) + '</div>'; if (!res.marks.length) grids = '<p style="text-align:center;color:var(--muted)">No rounds answered.</p>'; }
    var title = mode === "daily" ? "Daily Challenge #" + (res.no || "") + (already ? " · already played" : " · complete!") : "Practice finished";
    var ws = watchStreak();
    var html = '<div class="asg-intro" style="padding-top:0"><h3 style="margin:.2rem 0 .1rem">' + E(title) + '</h3>' + grids
      + '<div class="asg-stats3"><div><b>' + res.score + '/' + total + '</b><span>score</span></div><div><b>' + res.time + 's</b><span>time taken</span></div>'
      + (mode === "daily" ? '<div><b>🔥 ' + effStreak(d) + '</b><span>challenge streak</span></div>' : '<div><b>' + (d.practice.best || 0) + '/5</b><span>best sprint</span></div>') + '</div>';
    if (mode === "daily") html += '<p class="asg-next" style="margin-top:0">Best challenge streak: ' + (d.streak.best || 0) + (ws != null ? ' · 🔥 Daily Watch Streak: ' + ws : '') + '</p>';
    html += '<ul class="asg-answers">' + res.rounds.map(function (a, i) {
      var m = res.marks[i], pick = res.answers[i];
      return '<li><span>' + (m === "c" ? "🟩" : m === "w" ? "🟥" : "⬛") + '</span><span>' + E(a) + '</span><span>' + (m === "c" ? "correct" : m === "w" ? "you picked " + E(pick) : "missed") + '</span></li>';
    }).join("") + '</ul>';
    html += '<div class="asg-share"><button type="button" class="asg-cta" id="asg-copy">📋 Copy Result</button><button type="button" class="asg-sec" id="asg-share">📤 Share</button><button type="button" class="asg-sec" id="asg-dl">🖼️ Download Card PNG</button></div>';
    html += '<div class="asg-share"><button type="button" class="asg-sec" id="asg-prac">' + (mode === "daily" ? "♾️ Play Practice / Endless" : "♾️ Play practice again") + '</button>' + (mode === "practice" && !d.days[utcKey()] ? '<button type="button" class="asg-sec" id="asg-godaily">📅 Play today\'s Daily</button>' : '') + '</div>';
    if (mode === "daily") html += '<p class="asg-next" id="asg-next"></p>';
    html += '<canvas class="asg-prev" id="asg-canvas" width="1080" height="1080" style="display:none" aria-label="Result card preview"></canvas></div>';
    body.innerHTML = html;
    var text = shareText(res, mode);
    body.querySelector("#asg-copy").onclick = function () { copyText(text); };
    body.querySelector("#asg-share").onclick = function () {
      if (navigator.share) {
        navigator.share({ title: "AnimeSoul · Guess the Anime", text: text }).catch(function (e) { if (!e || e.name !== "AbortError") copyText(text); });
      } else copyText(text, "Sharing isn't available here, so your result was copied");
    };
    body.querySelector("#asg-dl").onclick = function () { downloadCard(res, mode); };
    body.querySelector("#asg-prac").onclick = function () { G = null; showMode("practice"); };
    var gd = body.querySelector("#asg-godaily"); if (gd) gd.onclick = function () { G = null; showMode("daily"); };
    if (mode === "daily") countdown();
    G = null;
  }
  function countdown() {
    var el = body && body.querySelector("#asg-next");
    if (!el || !ov.classList.contains("on")) return;
    var now = new Date();
    var next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    var s = Math.max(0, Math.floor((next - now.getTime()) / 1000));
    el.textContent = "Next daily puzzle in " + String(Math.floor(s / 3600)).padStart(2, "0") + ":" + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") + " (new puzzle at 00:00 UTC)";
    nextT = setTimeout(countdown, 1000);
  }
  function copyText(text, msg) {
    var done = function () { say(msg || "Result copied! Paste it anywhere to share"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove(); done();
    } catch (_) { say("Copy failed. Your result: " + text.replace(/\n/g, " ")); }
  }

  function drawCard(cv, res, mode) {
    var d = load();
    var x = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var bg = x.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0a0a12"); bg.addColorStop(0.55, "#1a1230"); bg.addColorStop(1, "#2a1230");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(255,92,138,.18)"; x.beginPath(); x.arc(W * 0.85, H * 0.12, 260, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(124,92,255,.20)"; x.beginPath(); x.arc(W * 0.1, H * 0.9, 300, 0, Math.PI * 2); x.fill();
    x.textAlign = "center";
    x.fillStyle = "#ff5c8a"; x.font = "800 64px system-ui, -apple-system, Segoe UI, sans-serif";
    x.fillText("AnimeSoul", W / 2, 150);
    x.fillStyle = "#f5f5fa"; x.font = "700 52px system-ui, -apple-system, Segoe UI, sans-serif";
    x.fillText("Guess the Anime", W / 2, 225);
    x.fillStyle = "#b9bcd0"; x.font = "500 36px system-ui, -apple-system, Segoe UI, sans-serif";
    x.fillText(mode === "daily" ? "Daily Challenge #" + (res.no || "") + " · " + utcKey() + " UTC" : "Practice / Endless", W / 2, 285);
    var rows = [];
    if (mode === "daily") rows.push(res.marks);
    else for (var i = 0; i < res.marks.length; i += ROUNDS) rows.push(res.marks.slice(i, i + ROUNDS));
    rows = rows.slice(-6);
    var size = rows.length > 3 ? 70 : 96, gap = size * 0.22;
    var y0 = rows.length > 3 ? 350 : 400;
    rows.forEach(function (row, ri) {
      var total = row.length * size + (row.length - 1) * gap;
      var sx = (W - total) / 2, y = y0 + ri * (size + gap);
      row.forEach(function (m, ci) {
        x.fillStyle = m === "c" ? "#3ecf7a" : m === "w" ? "#e5484d" : "#3a3a4a";
        var xx = sx + ci * (size + gap);
        roundRect(x, xx, y, size, size, size * 0.18); x.fill();
      });
    });
    var yb = y0 + rows.length * (size + gap) + (rows.length > 3 ? 50 : 90);
    var total = mode === "daily" ? ROUNDS : res.total;
    x.fillStyle = "#ffffff"; x.font = "800 84px system-ui, -apple-system, Segoe UI, sans-serif";
    x.fillText(res.score + " / " + total, W / 2, yb);
    x.fillStyle = "#d9dbe8"; x.font = "600 40px system-ui, -apple-system, Segoe UI, sans-serif";
    var st = mode === "daily" ? "Time " + res.time + "s   ·   🔥 Streak " + effStreak(d) : "Time " + res.time + "s   ·   Best sprint " + (d.practice.best || 0) + "/5";
    x.fillText(st, W / 2, yb + 64);
    x.fillStyle = "#ffd166"; x.font = "700 40px system-ui, -apple-system, Segoe UI, sans-serif";
    x.fillText(SITE, W / 2, H - 70);
  }
  function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function downloadCard(res, mode) {
    try {
      var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1080;
      drawCard(cv, res, mode);
      var name = "animesoul-guess-the-anime-" + (mode === "daily" ? utcKey() : "practice") + ".png";
      var save = function (href) { var a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); say("Result card saved"); };
      if (cv.toBlob) cv.toBlob(function (blob) { if (!blob) return save(cv.toDataURL("image/png")); var u = URL.createObjectURL(blob); save(u); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, "image/png");
      else save(cv.toDataURL("image/png"));
      var prev = body.querySelector("#asg-canvas");
      if (prev) { drawCard(prev, res, mode); prev.style.display = "block"; }
    } catch (e) { say("Couldn't create the card image"); }
  }

  /* ---------- entry cards on Discover and Me ---------- */
  function cardEl() {
    var d = load(), today = utcKey(), done = d.days[today];
    var c = document.createElement("div");
    c.className = "asg-card";
    var sub = done ? "Today: " + grid(done.marks) + " " + done.score + "/5 · 🔥 " + effStreak(d) + " day streak" : "5 rounds · 60 seconds · same puzzle worldwide · 🔥 " + effStreak(d) + " day streak";
    c.innerHTML = '<div class="asg-ico" aria-hidden="true">🎯</div><div class="asg-txt"><h3>Daily Guess the Anime</h3><p>' + sub + '</p></div>';
    var b = document.createElement("button");
    b.type = "button"; b.className = "asg-go";
    b.textContent = done ? "View result" : "Play";
    b.setAttribute("aria-label", (done ? "View today's Guess the Anime result" : "Play the Daily Guess the Anime challenge"));
    b.onclick = function () { open("daily"); };
    c.appendChild(b);
    c.onclick = function (e) { if (e.target !== b) open("daily"); };
    return c;
  }
  function refreshCards() {
    document.querySelectorAll(".asg-card").forEach(function (old) { var n = cardEl(); n.id = old.id; old.replaceWith(n); });
  }
  function placeDiscover() {
    var el = document.getElementById("discover-scroll");
    if (!el || el.querySelector("#asg-discover-card")) return;
    if (!el.children.length || el.querySelector("#boot")) return;
    var isForYou = (typeof cat === "undefined") || cat === "For You";
    if (!isForYou) return;
    var c = cardEl(); c.id = "asg-discover-card";
    var picks = el.querySelector(".asw-picks");
    var streak = el.querySelector(".asw-streak-card");
    if (picks && picks.nextSibling) el.insertBefore(c, picks.nextSibling);
    else if (picks) el.appendChild(c);
    else if (streak && streak.nextSibling) el.insertBefore(c, streak.nextSibling);
    else if (streak) el.appendChild(c);
    else el.insertBefore(c, el.firstChild);
  }
  function placeMe() {
    var host = document.getElementById("asw-me");
    if (host) {
      if (host.querySelector("#asg-me-card")) return;
      var c = cardEl(); c.id = "asg-me-card";
      var sc = host.querySelector(".asw-streak-card");
      if (sc && sc.nextSibling) host.insertBefore(c, sc.nextSibling); else if (sc) host.appendChild(c); else host.insertBefore(c, host.firstChild);
      return;
    }
    var fav = document.getElementById("favorites");
    if (!fav || document.getElementById("asg-me-card")) return;
    var c2 = cardEl(); c2.id = "asg-me-card";
    fav.parentNode.insertBefore(c2, fav);
  }
  function wrap(name, after) {
    try {
      var orig = window[name];
      if (typeof orig !== "function") return;
      window[name] = function () { var r = orig.apply(this, arguments); try { after(); } catch (e) { console.error("guess anime", e); } return r; };
    } catch (_) {}
  }
  function boot() {
    wrap("renderDiscover", placeDiscover);
    wrap("renderMe", placeMe);
    try { placeDiscover(); } catch (_) {}
    try { if (document.querySelector('.view[data-tab="me"].on')) placeMe(); } catch (_) {}
    // Discover renders async after characters load; watch for it.
    var pend = 0;
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; try { placeDiscover(); } catch (_) {} }, 150);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (_) {}
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { try { refreshCards(); } catch (_) {} } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.AnimeSoulGuess = { open: open, dailyRounds: dailyRounds, buildRounds: buildRounds, utcKey: utcKey, puzzleNo: puzzleNo, bank: BANK, load: load, shareText: shareText, drawCard: drawCard };
})();
