"""Ultra-lightweight server-rendered keypad / button-phone mode for AnimeSoul.

Designed for basic feature phones (itel 5626, Opera Mini, KaiOS, WAP/HTML
browsers, 128x160 to 240x320 screens) with zero JavaScript required.
"""
from __future__ import annotations

import hashlib
import html
import json
import os
import re
import secrets
import threading
import time
from http.cookies import SimpleCookie
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, quote, urlencode

STORE_KEYPAD_URL = "https://zylosstrikes.github.io/pixalpulsestudio/keypad/"
FULL_APP_URL = "/"
ALL_KEYPAD_URL = "https://lumenaiassistant.com/keypad/apps"
PER_PAGE = 8
MAX_MSG_LEN = 400
MAX_HISTORY = 30
MAX_CHATS_PER_SESSION = 12
MAX_SESSIONS = 2000
SESSION_TTL = 86400.0
SID_RE = re.compile(r"^[0-9a-f]{16}$")

THIRD_PARTY_SERIES = frozenset({
    "One Piece", "Jujutsu Kaisen", "Demon Slayer", "Attack on Titan",
    "My Hero Academia", "Dragon Ball", "Fullmetal Alchemist", "Cowboy Bebop",
    "Re:Zero", "Chainsaw Man", "Hunter x Hunter", "Frieren", "Death Note",
    "Sword Art Online", "Black Clover",
    "That Time I Got Reincarnated as a Slime", "One Punch Man",
    "Mob Psycho 100", "Spy x Family", "Dr. Stone", "Vinland Saga",
    "Steins;Gate", "Tokyo Ghoul", "Solo Leveling", "My Dress-Up Darling",
    "The Apothecary Diaries", "JoJo's Bizarre Adventure", "Violet Evergarden",
    "Naruto", "Bleach", "Sailor Moon", "Evangelion",
    "Neon Genesis Evangelion", "Haikyuu", "Blue Lock", "Oshi no Ko",
    "Bocchi the Rock",
})

CSS = (
    "body{margin:0;padding:4px;background:#0a0a10;color:#fff;"
    "font:14px/1.35 sans-serif;word-wrap:break-word}"
    "a{color:#ffd166;text-decoration:none}"
    "a:focus,input:focus,select:focus,button:focus{outline:3px solid #fff;outline-offset:1px}"
    "html,body{max-width:100%;overflow-x:hidden}img,pre,table{max-width:100%}"
    "input[type=text],select{max-width:100%;box-sizing:border-box}"
    ".e{color:#ffb4ae;font-weight:bold}"
    "@media (max-width:260px){body{font-size:13px;padding:3px}.bx{padding:4px;margin:4px 0}"
    "input[type=submit],button{padding:5px 8px;font-size:13px}.hd b{font-size:14px}}"
    ".lbl{display:block;font-size:12px;color:#b8b8cc;margin-top:2px}"
    ".hd{background:#181826;border-bottom:2px solid #ff5c8a;padding:5px;margin:-4px -4px 6px}"
    ".hd{margin-left:0;margin-right:0}"  # 20261219a: header negative margins caused 1px sideways scroll at 240px
    ".hd b{color:#ff5c8a;font-size:15px}"
    ".nav{font-size:12px;margin-top:3px}"
    ".nav a{margin-right:6px}"
    ".bx{background:#141420;border:1px solid #333;padding:5px;margin:5px 0}"
    ".it{border-bottom:1px solid #2a2a3d;padding:5px 0}"
    ".it:last-child{border-bottom:0}"
    ".k{display:inline-block;background:#ff5c8a;color:#000;font-weight:bold;"
    "padding:0 4px;margin-right:4px;font-size:12px}"
    ".m{color:#b8b8cc;font-size:12px}"
    "input[type=text],select{width:96%;padding:4px;margin:3px 0;"
    "background:#0a0a10;color:#fff;border:1px solid #666;font-size:14px}"
    "input[type=submit],button{background:#ff5c8a;color:#000;border:0;"
    "padding:5px 10px;font-weight:bold;font-size:14px;cursor:pointer;margin:2px 2px 2px 0}"
    ".btn2{background:#2c2c42;color:#fff;border:1px solid #666}"
    ".me{background:#2a1428;border-left:3px solid #ff5c8a;padding:4px 6px;margin:4px 0}"
    ".ch{background:#161b2e;border-left:3px solid #ffd166;padding:4px 6px;margin:4px 0}"
    ".pg{margin:6px 0;font-size:13px}"
    ".ft{border-top:1px solid #333;margin-top:8px;padding-top:5px;font-size:12px;color:#b8b8cc}"
)


def _repo_root() -> Path:
    env = (os.environ.get("ANIMESOUL_ROOT") or "").strip()
    if env:
        return Path(env)
    here = Path(__file__).resolve().parent.parent
    if (here / "characters.json").exists():
        return here
    return Path.cwd()


def _is_third_party(c: dict[str, Any]) -> bool:
    if c.get("original") or c.get("custom"):
        return False
    cid = str(c.get("id") or "")
    if cid.startswith(("gen_", "c_")):
        return False
    return str(c.get("series") or "") in THIRD_PARTY_SERIES


def _clean_spoken(text: str) -> str:
    s = str(text or "").strip()
    s = re.sub(r"^\s*\[[^\]]{1,24}\]\s*", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


class Catalog:
    def __init__(self, root: Path | None = None) -> None:
        self.root = root or _repo_root()
        self._lock = threading.Lock()
        self._loaded = False
        self.all_chars: list[dict[str, Any]] = []
        self.pub_chars: list[dict[str, Any]] = []
        self.by_id: dict[str, dict[str, Any]] = {}
        self.search_blob: list[str] = []
        self.categories: list[tuple[str, str, int]] = []
        self.top_series: list[tuple[str, int]] = []

    def ensure_loaded(self) -> None:
        if self._loaded:
            return
        with self._lock:
            if self._loaded:
                return
            chars_path = self.root / "characters.json"
            raw = json.loads(chars_path.read_text(encoding="utf-8"))
            chars = raw.get("characters", raw) if isinstance(raw, dict) else raw
            if not isinstance(chars, list):
                chars = []

            place_names: dict[str, str] = {}
            places_path = self.root / "places.json"
            if places_path.exists():
                pdata = json.loads(places_path.read_text(encoding="utf-8"))
                for p in (pdata.get("places") or []):
                    if isinstance(p, dict) and p.get("id"):
                        place_names[str(p["id"])] = str(p.get("name") or p["id"])

            self.all_chars = chars
            self.by_id = {str(c.get("id")): c for c in chars if c.get("id")}
            pub = [c for c in chars if c.get("id") and not _is_third_party(c)]
            self.pub_chars = pub

            blobs: list[str] = []
            cat_counts: dict[str, int] = {}
            ser_counts: dict[str, int] = {}
            for c in pub:
                parts = [
                    str(c.get("short") or ""),
                    str(c.get("name") or ""),
                    str(c.get("series") or ""),
                    str(c.get("blurb") or ""),
                    str(c.get("tagline") or ""),
                    str(c.get("archetype") or ""),
                    str(c.get("place") or ""),
                    " ".join(str(t) for t in (c.get("tags") or [])),
                ]
                blobs.append(" ".join(parts).lower())
                pl = str(c.get("place") or "").strip().lower()
                if pl:
                    cat_counts[pl] = cat_counts.get(pl, 0) + 1
                sr = str(c.get("series") or "").strip()
                if sr:
                    ser_counts[sr] = ser_counts.get(sr, 0) + 1

            self.search_blob = blobs
            self.categories = sorted(
                [(cid, place_names.get(cid, cid.title()), cnt) for cid, cnt in cat_counts.items()],
                key=lambda x: (-x[2], x[1]),
            )
            self.top_series = sorted(ser_counts.items(), key=lambda x: (-x[1], x[0]))[:25]
            self._loaded = True

    def query(self, q: str = "", cat: str = "", series: str = "") -> list[dict[str, Any]]:
        self.ensure_loaded()
        qn = " ".join(q.lower().split())
        catn = cat.strip().lower()
        sern = series.strip().lower()
        if not qn and not catn and not sern:
            return self.pub_chars
        tokens = qn.split() if qn else []
        out: list[dict[str, Any]] = []
        for c, blob in zip(self.pub_chars, self.search_blob):
            if catn and str(c.get("place") or "").lower() != catn:
                continue
            if sern and str(c.get("series") or "").lower() != sern:
                continue
            if tokens and not all(tok in blob for tok in tokens):
                continue
            out.append(c)
        return out

    def get(self, cid: str) -> dict[str, Any] | None:
        """Public characters only: franchise characters hidden from the app's lists stay hidden here too."""
        self.ensure_loaded()
        c = self.by_id.get(cid)
        if c is None or _is_third_party(c):
            return None
        return c


class SessionStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._sessions: dict[str, dict[str, Any]] = {}

    def _prune(self, now: float) -> None:
        expired = [k for k, v in self._sessions.items() if now - v["ts"] > SESSION_TTL]
        for k in expired:
            self._sessions.pop(k, None)
        if len(self._sessions) > MAX_SESSIONS:
            oldest = sorted(self._sessions.items(), key=lambda kv: kv[1]["ts"])
            for k, _ in oldest[: len(self._sessions) - MAX_SESSIONS]:
                self._sessions.pop(k, None)

    def get_or_create(self, sid: str | None) -> tuple[str, dict[str, Any]]:
        now = time.time()
        with self._lock:
            self._prune(now)
            if sid and SID_RE.match(sid) and sid in self._sessions:
                sess = self._sessions[sid]
                sess["ts"] = now
                return sid, sess
            # Never adopt a client-supplied id that the server did not issue (session fixation).
            new_sid = secrets.token_hex(8)
            sess = {"ts": now, "active": "", "chats": {}}
            self._sessions[new_sid] = sess
            return new_sid, sess

    def get_history(self, sid: str, cid: str) -> list[dict[str, str]]:
        with self._lock:
            sess = self._sessions.get(sid)
            if not sess:
                return []
            sess["ts"] = time.time()
            return list(sess["chats"].get(cid, []))

    def append_turn(self, sid: str, cid: str, user_msg: str, bot_reply: str) -> None:
        with self._lock:
            sess = self._sessions.get(sid)
            if not sess:
                sess = {"ts": time.time(), "active": cid, "chats": {}}
                self._sessions[sid] = sess
            sess["ts"] = time.time()
            sess["active"] = cid
            chats = sess["chats"]
            if cid not in chats and len(chats) >= MAX_CHATS_PER_SESSION:
                first_key = next(iter(chats))
                chats.pop(first_key, None)
            hist = chats.setdefault(cid, [])
            hist.append({"w": "me", "t": user_msg})
            hist.append({"w": "them", "t": bot_reply})
            if len(hist) > MAX_HISTORY * 2:
                del hist[: len(hist) - MAX_HISTORY * 2]

    def clear_chat(self, sid: str, cid: str) -> None:
        with self._lock:
            sess = self._sessions.get(sid)
            if not sess:
                return
            sess["ts"] = time.time()
            sess["chats"].pop(cid, None)

    def active_char(self, sid: str) -> str:
        with self._lock:
            sess = self._sessions.get(sid)
            return str(sess.get("active") or "") if sess else ""


_ARCH_OPENERS: dict[str, list[str]] = {
    "stoic": ["*nods once*", "*glances up calmly*", "*sets down a cup*"],
    "gentle": ["*smiles warmly*", "*tilts head softly*", "*listens closely*"],
    "flirty": ["*grins lightly*", "*leans in with a smirk*", "*raises an eyebrow*"],
    "hotblooded": ["*grins wide*", "*pumps a fist*", "*leans forward eagerly*"],
    "coach": ["*nods firmly*", "*claps once*", "*checks in with a steady gaze*"],
    "mentor": ["*thinks for a quiet beat*", "*smiles knowingly*", "*folds hands calmly*"],
}

_ARCH_FALLBACKS: dict[str, list[str]] = {
    "stoic": [
        "Go on. I'm listening.",
        "Noted. Tell me the part you haven't said yet.",
        "Fair enough. What happens next?",
    ],
    "gentle": [
        "I'm really glad you told me that. How are you feeling about it?",
        "That sounds meaningful. Want to tell me more?",
        "I'm here with you. What's on your mind next?",
    ],
    "flirty": [
        "Oh? You always know how to keep things interesting. Tell me more.",
        "Is that right? Now I'm curious what you'll say next.",
        "You've got my full attention. Keep going.",
    ],
    "hotblooded": [
        "Now you're talking! What's our next move?",
        "I like that energy! Tell me everything!",
        "Let's go! What do you want to tackle next?",
    ],
    "coach": [
        "Good start. Break it down for me: what's the first step?",
        "Solid point. What's the goal you're aiming for?",
        "Keep pushing. What's the toughest part right now?",
    ],
    "mentor": [
        "Interesting perspective. What led you there?",
        "Take your time with it. What stands out most to you?",
        "Every good story starts with a question like that. Tell me more.",
    ],
}


def _pick(items: list[str], seed: str) -> str:
    h = int(hashlib.md5(seed.encode("utf-8", errors="ignore")).hexdigest()[:8], 16)
    return items[h % len(items)]


def generate_reply(char: dict[str, Any], user_msg: str, turn_count: int = 0) -> str:
    """Fast, in-character, zero-dependency reply generator for keypad mode."""
    text = " ".join(str(user_msg or "").split()).strip()
    low = text.lower()
    cid = str(char.get("id") or "char")
    short = str(char.get("short") or char.get("name") or "Friend")
    series = str(char.get("series") or "").strip()
    arch = str(char.get("archetype") or "gentle").lower()
    if arch not in _ARCH_FALLBACKS:
        arch = "gentle"

    # 1. Character-specific keyword replies
    cv = char.get("customVoice")
    if isinstance(cv, dict):
        for r in (cv.get("rep") or []):
            if isinstance(r, dict) and any(str(k).lower() in low for k in (r.get("k") or [])):
                return _clean_spoken(str(r.get("t") or ""))

    seed = f"{cid}:{turn_count}:{low}"
    act = _pick(_ARCH_OPENERS[arch], seed + ":act")

    # 2. Conversational intent replies
    if re.search(r"\b(hi|hello|hey|good morning|good evening|good afternoon|yo|sup|hola|bonjour)\b", low):
        if char.get("tagline"):
            return f"{act} Hey there! {char['tagline']} How is your day going?"
        return f"{act} Hey! Good to see you. What's on your mind today?"

    if re.search(r"\b(how are you|how's it going|how r u|doing ok|you okay)\b", low):
        where = f" over in {series}" if series else ""
        return f"{act} Doing well{where}, and even better now that you stopped by. How about you?"

    if re.search(r"\b(who are you|your name|about yourself|tell me about you|introduce)\b", low):
        blurb = str(char.get("blurb") or char.get("tagline") or "").strip()
        where = f" from {series}" if series else ""
        return f"{act} I'm {short}{where}. {blurb} What should I call you?".strip()

    if re.search(r"\b(sad|tired|stressed|lonely|anxious|upset|bad day|exhausted|hurt|cry)\b", low):
        return (
            f"{act} I hear you. That sounds heavy, and you don't have to rush through it. "
            "Want to vent about what happened, or talk about something lighter?"
        )

    if re.search(r"\b(happy|excited|great|awesome|good news|won|passed|proud)\b", low):
        return f"{act} That's wonderful news! Tell me everything — what made it so good?"

    if re.search(r"\b(thank|thanks|thx|appreciate)\b", low):
        return f"{act} Anytime. I'm always glad to chat with you. What's next?"

    if re.search(r"\b(bye|goodbye|see you|good night|goodnight|gn|later|gotta go)\b", low):
        return f"{act} Take care out there! Come back and talk whenever you want."

    if re.search(r"\b(secret|story|lore|past)\b", low):
        prolog = str(char.get("prolog") or char.get("blurb") or "").strip()
        if prolog:
            snippet = prolog[:180].rsplit(" ", 1)[0] + ("..." if len(prolog) > 180 else "")
            return f"{act} Alright, just between us: {snippet} What do you want to know more about?"
        return f"{act} Every place has its quiet stories. Ask me anything you're curious about."

    if "?" in text:
        q_replies = [
            f"{act} Good question. If you ask me, it depends on what matters most to you right now. What do you think?",
            f"{act} Honestly? I'd go with the bold choice. Would you do the same?",
            f"{act} Let me think... yes, I think it's worth a shot. What made you ask?",
        ]
        return _pick(q_replies, seed + ":q")

    # 3. Character fallback or archetype fallback
    if isinstance(cv, dict) and cv.get("fb"):
        fb_list = [str(x) for x in cv["fb"] if x]
        if fb_list:
            return _clean_spoken(_pick(fb_list, seed + ":fb"))

    return f"{act} {_pick(_ARCH_FALLBACKS[arch], seed + ':af')}"


def _e(s: Any) -> str:
    return html.escape(str(s or ""), quote=True)


def _page(title: str, body: str, base: str, active_id: str = "", sid_param: str = "") -> bytes:
    sp = f"&amp;s={_e(sid_param)}" if sid_param else ""
    sp_q = f"?s={_e(sid_param)}" if sid_param else ""
    resume = ""
    if active_id:
        resume = f'<a href="{_e(base)}/chat?id={quote(active_id)}{sp}">Chat</a> '
    doc = (
        "<!DOCTYPE html>"
        '<html lang="en"><head>'
        '<meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="HandheldFriendly" content="true"><meta name="MobileOptimized" content="240">'
        f"<title>{_e(title)}</title>"
        f"<style>{CSS}</style>"
        "</head><body>"
        '<div class="hd">'
        f'<b>AnimeSoul Keypad</b>'
        '<div class="nav">'
        f'<a href="{_e(base)}{sp_q}" accesskey="0">[0]Home</a> '
        f"{resume}"
        f'<a href="{STORE_KEYPAD_URL}" accesskey="9">[9]Store</a> '
        f'<a href="{FULL_APP_URL}">Full App</a>'
        "</div></div>"
        f"{body}"
        '<div class="ft">'
        f'<a href="{_e(base)}{sp_q}">Directory</a> | '
        f'<a href="{STORE_KEYPAD_URL}">Pixal Pulse Keypad Store</a> | '
        f'<a href="{FULL_APP_URL}">Full AnimeSoul</a><br>'
        f'<a href="{ALL_KEYPAD_URL}" accesskey="9">[9] All keypad apps</a> | '
        '<a href="https://lumenaiassistant.com/keypad">Nova Linx</a> | '
        '<a href="https://lumenaiassistant.com/novacode/keypad">Nova Code</a> | '
        '<a href="https://lumenaiassistant.com/keypad/keys">API keys</a>'
        "</div>"
        "</body></html>"
    )
    return doc.encode("utf-8")


def _parse_cookie_sid(cookie_header: str) -> str:
    if not cookie_header:
        return ""
    c = SimpleCookie()
    try:
        c.load(cookie_header)
    except Exception:
        return ""
    m = c.get("as_kp")
    val = m.value if m else ""
    return val if SID_RE.match(val) else ""


class KeypadApp:
    def __init__(self, root: Path | None = None) -> None:
        self.catalog = Catalog(root)
        self.sessions = SessionStore()

    def _resolve_session(self, cookie_header: str, params: dict[str, list[str]]) -> tuple[str, bool]:
        cookie_sid = _parse_cookie_sid(cookie_header)
        if cookie_sid:
            sid, _ = self.sessions.get_or_create(cookie_sid)
            return sid, True
        param_sid = (params.get("s") or [""])[0].strip()
        sid, _ = self.sessions.get_or_create(param_sid or None)
        return sid, False

    def _cookie_header(self, sid: str) -> tuple[str, str]:
        return ("Set-Cookie", f"as_kp={sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400")

    def handle_get(
        self, raw_path: str, cookie_header: str = ""
    ) -> tuple[int, bytes, str, list[tuple[str, str]]]:
        if "?" in raw_path:
            path, qs = raw_path.split("?", 1)
        else:
            path, qs = raw_path, ""
        params = parse_qs(qs, keep_blank_values=False)

        base = "/lite" if path.startswith("/lite") else "/keypad"
        sub = path[len(base):].rstrip("/")

        sid, has_cookie = self._resolve_session(cookie_header, params)
        sid_param = "" if has_cookie else sid
        headers = [self._cookie_header(sid), ("Cache-Control", "no-store")]

        if sub == "":
            return self._render_directory(base, params, sid, sid_param, headers)
        if sub == "/chat":
            return self._render_chat(base, params, sid, sid_param, headers)

        # Fallback to directory
        headers.append(("Location", base))
        return 302, b"", "text/html; charset=utf-8", headers

    def handle_post(
        self, raw_path: str, body_bytes: bytes, cookie_header: str = "", origin: str = ""
    ) -> tuple[int, bytes, str, list[tuple[str, str]]]:
        path = raw_path.split("?", 1)[0]
        base = "/lite" if path.startswith("/lite") else "/keypad"
        sub = path[len(base):].rstrip("/")

        form = parse_qs(body_bytes.decode("utf-8", errors="replace"), keep_blank_values=True)
        sid, has_cookie = self._resolve_session(cookie_header, form)
        sid_param = "" if has_cookie else sid
        headers = [self._cookie_header(sid), ("Cache-Control", "no-store")]

        # Block cross-site form posts (they would write into this visitor's chat).
        # Browsers send Origin on POST; "null" appears when a no-referrer policy hides it,
        # which is also what our own pages send, so only a foreign http(s) origin is refused.
        o = (origin or "").strip().rstrip("/")
        if o and o.lower() != "null":
            host = o.split("://", 1)[-1].lower()
            if host not in KEYPAD_POST_HOSTS and not host.startswith(("localhost", "127.0.0.1")):
                return 403, b"Cross-site request blocked", "text/plain; charset=utf-8", [("Cache-Control", "no-store")]

        cid = (form.get("id") or [""])[0].strip()
        char = self.catalog.get(cid) if cid else None
        if not char:
            headers.append(("Location", base + (f"?s={sid_param}" if sid_param else "")))
            return 303, b"", "text/html; charset=utf-8", headers

        if sub == "/clear":
            self.sessions.clear_chat(sid, cid)
            loc = f"{base}/chat?id={quote(cid)}" + (f"&s={sid_param}" if sid_param else "")
            headers.append(("Location", loc))
            return 303, b"", "text/html; charset=utf-8", headers

        if sub == "/chat":
            msg = " ".join((form.get("msg") or [""])[0].split()).strip()[:MAX_MSG_LEN]
            if msg:
                hist = self.sessions.get_history(sid, cid)
                reply = generate_reply(char, msg, turn_count=len(hist) // 2)
                self.sessions.append_turn(sid, cid, msg, reply)
            else:
                # Empty send: stay on the chat and say why nothing was sent.
                p2 = {"id": [cid]}
                if sid_param:
                    p2["s"] = [sid_param]
                return self._render_chat(base, p2, sid, sid_param, headers, notice="Type a message first, then press Send.")
            loc = f"{base}/chat?id={quote(cid)}" + (f"&s={sid_param}" if sid_param else "")
            headers.append(("Location", loc))
            return 303, b"", "text/html; charset=utf-8", headers

        headers.append(("Location", base))
        return 303, b"", "text/html; charset=utf-8", headers

    def _render_directory(
        self,
        base: str,
        params: dict[str, list[str]],
        sid: str,
        sid_param: str,
        headers: list[tuple[str, str]],
    ) -> tuple[int, bytes, str, list[tuple[str, str]]]:
        self.catalog.ensure_loaded()
        q = (params.get("q") or [""])[0].strip()[:80]
        cat = (params.get("cat") or [""])[0].strip().lower()[:32]
        series = (params.get("series") or [""])[0].strip()[:80]
        try:
            page = max(1, int((params.get("p") or ["1"])[0]))
        except ValueError:
            page = 1

        matches = self.catalog.query(q=q, cat=cat, series=series)
        total = len(matches)
        total_pages = max(1, (total + PER_PAGE - 1) // PER_PAGE)
        if page > total_pages:
            page = total_pages
        start = (page - 1) * PER_PAGE
        slice_chars = matches[start : start + PER_PAGE]

        cat_opts = ['<option value="">All categories</option>']
        for cid_k, cname, cnt in self.catalog.categories:
            sel = " selected" if cid_k == cat else ""
            cat_opts.append(f'<option value="{_e(cid_k)}"{sel}>{_e(cname)} ({cnt})</option>')

        ser_opts = ['<option value="">All series</option>']
        for sname, cnt in self.catalog.top_series:
            sel = " selected" if sname.lower() == series.lower() else ""
            ser_opts.append(f'<option value="{_e(sname)}"{sel}>{_e(sname)} ({cnt})</option>')

        sid_hidden = f'<input type="hidden" name="s" value="{_e(sid_param)}">' if sid_param else ""
        parts: list[str] = [
            f'<form class="bx" method="GET" action="{_e(base)}">'
            f"{sid_hidden}"
            f'<label class="lbl" for="kpq">Search characters</label>'
            f'<input id="kpq" type="text" name="q" value="{_e(q)}" placeholder="Search characters...">'
            f'<label class="lbl" for="kpcat">Category</label>'
            f'<select id="kpcat" name="cat">{"".join(cat_opts)}</select>'
            f'<label class="lbl" for="kpser">Series</label>'
            f'<select id="kpser" name="series">{"".join(ser_opts)}</select>'
            '<input type="submit" value="Search">'
            + (f' <a href="{_e(base)}{"?s=" + _e(sid_param) if sid_param else ""}">Reset</a>' if (q or cat or series) else "")
            + "</form>"
        ]

        active_id = self.sessions.active_char(sid)
        active_char = self.catalog.get(active_id) if active_id else None
        if active_char:
            sp = f"&amp;s={_e(sid_param)}" if sid_param else ""
            parts.append(
                f'<div class="bx">Active chat: '
                f'<a href="{_e(base)}/chat?id={quote(active_id)}{sp}">'
                f'<b>{_e(active_char.get("short") or active_char.get("name"))}</b></a></div>'
            )

        parts.append(
            f'<div class="m">Showing {len(slice_chars)} of {total:,} characters '
            f"(Page {page}/{total_pages}) · Press 1-{len(slice_chars) or 1} to chat</div>"
        )

        if not slice_chars:
            parts.append(
                '<div class="bx">No characters matched'
                + (f' "{_e(q)}"' if q else "")
                + '. '
                f'<a href="{_e(base)}{"?s=" + _e(sid_param) if sid_param else ""}">Show all</a></div>'
            )
        else:
            rows = ['<div class="bx">']
            for idx, c in enumerate(slice_chars, 1):
                cid_c = str(c.get("id") or "")
                short = str(c.get("short") or c.get("name") or cid_c)
                ser = str(c.get("series") or "")
                arch = str(c.get("archetype") or "")
                blurb = str(c.get("blurb") or c.get("tagline") or "")[:90]
                sp = f"&amp;s={_e(sid_param)}" if sid_param else ""
                rows.append(
                    '<div class="it">'
                    f'<a href="{_e(base)}/chat?id={quote(cid_c)}{sp}" accesskey="{idx}">'
                    f'<span class="k">{idx}</span><b>{_e(short)}</b></a>'
                    f'<div class="m">{_e(ser)}{" · " + _e(arch) if arch else ""}</div>'
                    + (f'<div class="m">{_e(blurb)}</div>' if blurb else "")
                    + "</div>"
                )
            rows.append("</div>")
            parts.append("".join(rows))

        def _page_url(pnum: int) -> str:
            qp: dict[str, str] = {"p": str(pnum)}
            if q:
                qp["q"] = q
            if cat:
                qp["cat"] = cat
            if series:
                qp["series"] = series
            if sid_param:
                qp["s"] = sid_param
            return f"{base}?{urlencode(qp)}"

        nav_bits: list[str] = []
        if page > 1:
            nav_bits.append(f'<a href="{_e(_page_url(page - 1))}" accesskey="*">[*]Prev</a>')
        nav_bits.append(f"Page {page}/{total_pages}")
        if page < total_pages:
            nav_bits.append(f'<a href="{_e(_page_url(page + 1))}" accesskey="#">[#]Next</a>')
        parts.append(f'<div class="pg">{" | ".join(nav_bits)}</div>')

        body = _page("AnimeSoul Keypad", "".join(parts), base, active_id=active_id, sid_param=sid_param)
        return 200, body, "text/html; charset=utf-8", headers

    def _render_chat(
        self,
        base: str,
        params: dict[str, list[str]],
        sid: str,
        sid_param: str,
        headers: list[tuple[str, str]],
        notice: str = "",
    ) -> tuple[int, bytes, str, list[tuple[str, str]]]:
        cid = (params.get("id") or [""])[0].strip() or self.sessions.active_char(sid)
        char = self.catalog.get(cid) if cid else None
        if not char:
            headers.append(("Location", base + (f"?s={sid_param}" if sid_param else "")))
            return 302, b"", "text/html; charset=utf-8", headers

        short = str(char.get("short") or char.get("name") or cid)
        ser = str(char.get("series") or "")
        arch = str(char.get("archetype") or "")
        place = str(char.get("place") or "")
        greeting = _clean_spoken(
            str(char.get("greeting") or (char.get("customVoice") or {}).get("hi") or char.get("tagline") or f"Hey! I'm {short}.")
        )
        hist = self.sessions.get_history(sid, cid)

        sp = f"&amp;s={_e(sid_param)}" if sid_param else ""
        sp_q = f"?s={_e(sid_param)}" if sid_param else ""
        switch_url = f"{base}?cat={quote(place)}{sp}" if place else f"{base}{sp_q}"

        parts: list[str] = [
            '<div class="bx">'
            f'<b>{_e(short)}</b>'
            f'<div class="m">{_e(ser)}{" · " + _e(arch) if arch else ""}</div>'
            '<div class="nav">'
            f'<a href="{_e(base)}{sp_q}" accesskey="1">[1]Directory</a> '
            f'<a href="{_e(switch_url)}" accesskey="2">[2]Switch</a>'
            "</div></div>"
        ]

        # Messages
        msgs_html = [f'<div class="ch"><b>{_e(short)}:</b> {_e(greeting)}</div>']
        for m in hist[-20:]:
            if m["w"] == "me":
                msgs_html.append(f'<div class="me"><b>You:</b> {_e(m["t"])}</div>')
            else:
                msgs_html.append(f'<div class="ch"><b>{_e(short)}:</b> {_e(m["t"])}</div>')
        parts.append("".join(msgs_html))

        sid_hidden = f'<input type="hidden" name="s" value="{_e(sid_param)}">' if sid_param else ""
        parts.append(
            f'<form class="bx" method="POST" action="{_e(base)}/chat">'
            f'<input type="hidden" name="id" value="{_e(cid)}">'
            f"{sid_hidden}"
            '<label class="lbl" for="kpmsg">Your message</label>'
            '<input id="kpmsg" type="text" name="msg" maxlength="400" placeholder="Type a message..." autofocus>'
            '<input type="submit" value="[5]Send" accesskey="5">'
            "</form>"
        )
        if notice:
            parts.insert(len(parts) - 1, f'<div class="bx e">{_e(notice)}</div>')

        # Clear chat form
        parts.append(
            f'<form method="POST" action="{_e(base)}/clear" style="margin:4px 0">'
            f'<input type="hidden" name="id" value="{_e(cid)}">'
            f"{sid_hidden}"
            '<button type="submit" class="btn2" accesskey="8">[8]Clear chat</button>'
            "</form>"
        )

        body = _page(f"{short} - AnimeSoul Keypad", "".join(parts), base, active_id=cid, sid_param=sid_param)
        return 200, body, "text/html; charset=utf-8", headers


KEYPAD_POST_HOSTS = frozenset({"animesoul.onrender.com", "animesoul-tts.onrender.com"})

_DEFAULT_APP: KeypadApp | None = None


def get_keypad_app() -> KeypadApp:
    global _DEFAULT_APP
    if _DEFAULT_APP is None:
        _DEFAULT_APP = KeypadApp()
    return _DEFAULT_APP
