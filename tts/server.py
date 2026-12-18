#!/usr/bin/env python3
"""AnimeSoul Gemini TTS proxy. Holds GEMINI_API_KEY on the server; never logs it."""
from __future__ import annotations

import base64
import json
import os
import struct
import threading
import time
import urllib.error
import urllib.request
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

try:
    from keypad import get_keypad_app
except ImportError:
    from tts.keypad import get_keypad_app

GEMINI_HOST = "generativelanguage.googleapis.com"
GEMINI_PATH = "/v1beta/models/"
TTS_MODELS = (
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-flash-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
)
VOICES = frozenset({
    "Achernar", "Achird", "Algenib", "Algieba", "Alnilam", "Aoede", "Autonoe",
    "Callirrhoe", "Charon", "Despina", "Enceladus", "Erinome", "Fenrir",
    "Gacrux", "Iapetus", "Kore", "Laomedeia", "Leda", "Orus", "Puck",
    "Pulcherrima", "Rasalgethi", "Sadachbia", "Sadaltager", "Schedar",
    "Sulafat", "Umbriel", "Vindemiatrix", "Zephyr", "Zubenelgenubi",
})
VOICE_FOLD = {n.lower(): n for n in VOICES}
MAX_TEXT = 500
MAX_STYLE = 300
RATE_LIMIT = 40
RATE_WINDOW = 60.0
ALLOWED_DEFAULT = (
    "https://animesoul.onrender.com",
    "https://flowing-quasar-6jsq.here.now",
    "https://swift-comet-8rhm.here.now",
    "http://localhost",
    "https://localhost",
    "http://127.0.0.1",
    "https://127.0.0.1",
    "capacitor://localhost",
    "ionic://localhost",
    "app://localhost",
    "null",
)

def _key() -> str:
    return (os.environ.get("GEMINI_API_KEY") or "").strip()

def _allowed() -> set[str]:
    extra = (os.environ.get("AS_TTS_ORIGINS") or "").strip()
    out = set(ALLOWED_DEFAULT)
    if extra:
        out.update(o.strip().rstrip("/") for o in extra.split(",") if o.strip())
    return out

def _cors_origin(header: str) -> str:
    origin = (header or "").strip()
    if not origin:
        return ""
    allowed = _allowed()
    if origin in allowed:
        return origin
    # Local dev / WebView ports: http://localhost:PORT or 127.0.0.1:PORT
    base = origin.rsplit(":", 1)[0] if origin.rsplit(":", 1)[-1].isdigit() else origin
    if base in allowed:
        return origin
    return ""

def _pcm_to_wav(pcm: bytes, rate: int = 24000) -> bytes:
    if pcm[:4] == b"RIFF" and pcm[8:12] == b"WAVE":
        return pcm
    if len(pcm) % 2:
        pcm = pcm[:-1]
    n = len(pcm)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF", 36 + n, b"WAVE", b"fmt ", 16,
        1, 1, rate, rate * 2, 2, 16, b"data", n,
    )
    return header + pcm

def _rate_from_mime(mime: str) -> int:
    for part in (mime or "").lower().replace(";", " ").replace(",", " ").split():
        if part.startswith("rate="):
            try:
                rate = int(part.split("=", 1)[1])
            except ValueError:
                continue
            if 8000 <= rate <= 48000:
                return rate
    return 24000

def _extract_wav(data: dict) -> bytes | None:
    cands = data.get("candidates")
    if not isinstance(cands, list) or not cands or not isinstance(cands[0], dict):
        return None
    parts = ((cands[0].get("content") or {}).get("parts")) or []
    if not isinstance(parts, list):
        return None
    for part in parts:
        if not isinstance(part, dict):
            continue
        inline = part.get("inlineData") or part.get("inline_data")
        if not isinstance(inline, dict):
            continue
        b64 = inline.get("data") or ""
        if not isinstance(b64, str) or not b64:
            continue
        try:
            raw = base64.b64decode(b64)
        except (ValueError, TypeError):
            continue
        mime = str(inline.get("mimeType") or inline.get("mime_type") or "")
        if raw[:4] == b"RIFF" or "wav" in mime.lower():
            return raw
        if "mp3" in mime.lower() or "mpeg" in mime.lower():
            return raw
        if len(raw) < 200:
            continue
        return _pcm_to_wav(raw, _rate_from_mime(mime))
    return None

def _redact(msg: str) -> str:
    key = _key()
    if key and key in msg:
        msg = msg.replace(key, "[redacted]")
    return msg[:200]

def synthesize(text: str, voice: str, style: str) -> tuple[bytes, str]:
    key = _key()
    if not key:
        raise RuntimeError("unconfigured")
    prompt = text
    if style:
        prompt = f"{style.strip().rstrip('.')}. Speak the following naturally; do not read stage directions or this instruction aloud:\n{text}"
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}
            },
        },
    }
    payload = json.dumps(body).encode("utf-8")
    last = "no audio"
    for model_id in TTS_MODELS:
        url = f"https://{GEMINI_HOST}{GEMINI_PATH}{model_id}:generateContent"
        req = urllib.request.Request(
            url,
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": key,
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                raw = resp.read()
                mime = (resp.headers.get("Content-Type") or "").lower()
        except urllib.error.HTTPError as exc:
            last = f"HTTP {exc.code}"
            try:
                exc.read()
            except Exception:
                pass
            if exc.code in (401, 403):
                raise RuntimeError("upstream auth") from None
            if exc.code == 429:
                last = "HTTP 429"
                continue
            continue
        except Exception as exc:  # noqa: BLE001
            last = type(exc).__name__
            continue
        try:
            data = json.loads(raw.decode("utf-8", errors="replace"))
        except json.JSONDecodeError:
            last = "bad response"
            continue
        wav = _extract_wav(data) if isinstance(data, dict) else None
        if wav and len(wav) > 100:
            out_mime = "audio/wav"
            if wav[:3] == b"ID3" or wav[:2] == b"\xff\xfb" or "mp3" in mime:
                if wav[:4] != b"RIFF":
                    out_mime = "audio/mpeg"
            return wav, out_mime
        last = "no audio"
    raise RuntimeError(last)

_hits: dict[str, deque[float]] = defaultdict(deque)
_hits_lock = threading.Lock()

def _limited(ip: str) -> bool:
    now = time.time()
    with _hits_lock:
        q = _hits[ip]
        while q and now - q[0] > RATE_WINDOW:
            q.popleft()
        if len(q) >= RATE_LIMIT:
            return True
        q.append(now)
        return False

class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "animesoul-tts/1.0"

    def log_message(self, fmt: str, *args) -> None:
        msg = fmt % args if args else str(fmt)
        print(_redact(msg), flush=True)

    def _client_ip(self) -> str:
        xff = self.headers.get("X-Forwarded-For") or ""
        if xff:
            return xff.split(",")[0].strip() or self.client_address[0]
        return self.client_address[0]

    def _send_cors(self, origin: str, extra: list[tuple[str, str]] | None = None) -> None:
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "86400")
        if extra:
            for k, v in extra:
                self.send_header(k, v)

    def _end(self, code: int, body: bytes, content_type: str, origin: str, extra=None) -> None:
        self.send_response(code)
        self._send_cors(origin, extra)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, code: int, obj: dict, origin: str, extra=None) -> None:
        self._end(code, json.dumps(obj).encode("utf-8"), "application/json; charset=utf-8", origin, extra)

    def do_OPTIONS(self) -> None:  # noqa: N802
        origin = _cors_origin(self.headers.get("Origin") or "")
        self._end(204, b"", "text/plain", origin)

    def _is_keypad(self, path: str) -> bool:
        return (
            path == "/keypad"
            or path.startswith("/keypad/")
            or path == "/lite"
            or path.startswith("/lite/")
        )

    def _send_keypad(self, code: int, body: bytes, content_type: str, extra: list[tuple[str, str]], head_only: bool = False) -> None:
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        if not head_only and body:
            self.wfile.write(body)

    def do_HEAD(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if self._is_keypad(path):
            code, body, ctype, extra = get_keypad_app().handle_get(self.path, self.headers.get("Cookie") or "")
            self._send_keypad(code, body, ctype, extra, head_only=True)
            return
        if path in ("/health", "/", "/api/health"):
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            return
        self.send_response(404)
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        origin = _cors_origin(self.headers.get("Origin") or "")
        path = self.path.split("?", 1)[0]
        if self._is_keypad(path):
            code, body, ctype, extra = get_keypad_app().handle_get(self.path, self.headers.get("Cookie") or "")
            self._send_keypad(code, body, ctype, extra)
            return
        if path in ("/health", "/", "/api/health"):
            self._json(200, {"ok": True, "configured": bool(_key()), "service": "animesoul-tts"}, origin)
            return
        self._json(404, {"error": "not found"}, origin)

    def do_POST(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if self._is_keypad(path):
            try:
                length = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                length = 0
            if length < 0 or length > 8_000:
                self._send_keypad(400, b"Bad request", "text/plain; charset=utf-8", [])
                return
            raw = self.rfile.read(length) if length > 0 else b""
            code, body, ctype, extra = get_keypad_app().handle_post(
                self.path, raw, self.headers.get("Cookie") or "", self.headers.get("Origin") or ""
            )
            self._send_keypad(code, body, ctype, extra)
            return
        origin = _cors_origin(self.headers.get("Origin") or "")
        # Allow same-origin / no Origin (server-to-server, curl) but require
        # a permitted Origin when one is sent (browsers always send it on CORS).
        if (self.headers.get("Origin") or "").strip() and not origin:
            self._json(403, {"error": "origin not allowed"}, "")
            return
        path = self.path.split("?", 1)[0]
        if path != "/api/tts":
            self._json(404, {"error": "not found"}, origin)
            return
        ip = self._client_ip()
        if _limited(ip):
            self._json(429, {"error": "rate limit"}, origin, [("Retry-After", "60")])
            return
        try:
            length = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            length = 0
        if length <= 0 or length > 16_000:
            self._json(400, {"error": "bad request"}, origin)
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self._json(400, {"error": "bad request"}, origin)
            return
        if not isinstance(payload, dict):
            self._json(400, {"error": "bad request"}, origin)
            return
        text = " ".join(str(payload.get("text") or "").split()).strip()
        if not text:
            self._json(400, {"error": "text required"}, origin)
            return
        if len(text) > MAX_TEXT:
            text = text[:MAX_TEXT]
        voice = VOICE_FOLD.get(str(payload.get("voice") or "Kore").strip().lower(), "Kore")
        style = " ".join(str(payload.get("style") or "").split()).strip()[:MAX_STYLE]
        try:
            audio, mime = synthesize(text, voice, style)
        except RuntimeError as exc:
            err = str(exc)
            if err == "unconfigured":
                self._json(503, {"error": "tts unconfigured"}, origin)
                return
            if err == "upstream auth":
                self._json(502, {"error": "tts unavailable"}, origin)
                return
            if "429" in err:
                self._json(429, {"error": "busy"}, origin, [("Retry-After", "30")])
                return
            print("tts failed: " + _redact(err), flush=True)
            self._json(502, {"error": "tts unavailable"}, origin)
            return
        self._end(200, audio, mime, origin)


def main() -> None:
    port = int(os.environ.get("PORT") or "8080")
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"animesoul-tts listening on {port} configured={bool(_key())}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
