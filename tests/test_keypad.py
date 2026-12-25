"""Focused tests for AnimeSoul keypad / button-phone mode."""
from __future__ import annotations

import http.client
import os
import re
import sys
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "tts"))

import server as tts_server  # noqa: E402


class _NoRedirectClient:
    def __init__(self, port: int) -> None:
        self.port = port

    def request(
        self,
        method: str,
        path: str,
        body: bytes | None = None,
        headers: dict[str, str] | None = None,
    ) -> tuple[int, dict[str, str], bytes]:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        try:
            conn.request(method, path, body=body, headers=headers or {})
            resp = conn.getresponse()
            data = resp.read()
            hdrs = {k.lower(): v for k, v in resp.getheaders()}
            return resp.status, hdrs, data
        finally:
            conn.close()


class KeypadTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        os.environ["ANIMESOUL_ROOT"] = str(ROOT)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), tts_server.Handler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.client = _NoRedirectClient(cls.port)

    @classmethod
    def tearDownClass(cls) -> None:
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def test_keypad_and_lite_directory_zero_js_and_lightweight(self) -> None:
        for route in ("/keypad", "/lite"):
            status, hdrs, raw = self.client.request("GET", route)
            self.assertEqual(status, 200, route)
            self.assertIn("text/html", hdrs.get("content-type", ""))
            html = raw.decode("utf-8")
            self.assertLess(len(raw), 10_000, f"{route} payload too large: {len(raw)}B")
            self.assertNotIn("<script", html.lower(), f"{route} must not require JS")
            self.assertIn('accesskey="1"', html)
            self.assertIn('accesskey="8"', html)
            self.assertIn("https://zylosstrikes.github.io/pixalpulsestudio/keypad/", html)
            self.assertIn('href="/"', html)
            self.assertIn("as_kp=", hdrs.get("set-cookie", ""))
            # No AI provider branding
            for bad in ("grok", "xai", "gemini", "google"):
                self.assertNotIn(bad, html.lower(), f"provider branding {bad} leaked in {route}")

    def test_head_requests(self) -> None:
        for route in ("/keypad", "/lite", "/health"):
            status, _, _ = self.client.request("HEAD", route)
            self.assertEqual(status, 200, route)

    def test_search_category_series_and_pagination(self) -> None:
        status, _, raw = self.client.request("GET", "/keypad?q=vesper")
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertIn("Vesper", html)
        self.assertIn("/keypad/chat?id=vesper", html)

        # Empty search result
        status, _, raw = self.client.request("GET", "/keypad?q=zzqxqzz999")
        self.assertEqual(status, 200)
        self.assertIn("No characters matched", raw.decode("utf-8"))

        # Category filter
        status, _, raw = self.client.request("GET", "/keypad?cat=fantasy")
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertIn("Vesper", html)
        self.assertIn("Page 1/", html)

        # Pagination page 1 vs page 2
        _, _, r1 = self.client.request("GET", "/keypad?p=1")
        _, _, r2 = self.client.request("GET", "/keypad?p=2")
        h1, h2 = r1.decode("utf-8"), r2.decode("utf-8")
        self.assertIn("Page 1/", h1)
        self.assertIn("Page 2/", h2)
        self.assertIn("[#]Next", h1)
        self.assertIn("[*]Prev", h2)
        self.assertNotEqual(h1, h2)

        # Out-of-range page clamps cleanly
        status, _, r_big = self.client.request("GET", "/keypad?p=999999")
        self.assertEqual(status, 200)
        self.assertIn("of 9,928 characters", r_big.decode("utf-8"))

    def test_chat_send_and_clear_with_cookie(self) -> None:
        # Open chat
        status, hdrs, raw = self.client.request("GET", "/keypad/chat?id=vesper")
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertIn("Vesper", html)
        self.assertIn('method="POST"', html)
        self.assertIn('action="/keypad/chat"', html)
        cookie = hdrs["set-cookie"].split(";", 1)[0]

        # Send a message via POST
        form = urlencode({"id": "vesper", "msg": "Tell me about the library"}).encode("utf-8")
        status, hdrs, _ = self.client.request(
            "POST",
            "/keypad/chat",
            body=form,
            headers={"Content-Type": "application/x-www-form-urlencoded", "Cookie": cookie},
        )
        self.assertEqual(status, 303)
        self.assertEqual(hdrs.get("location"), "/keypad/chat?id=vesper")

        # Follow redirect and verify both user message and character reply appear
        status, _, raw = self.client.request("GET", hdrs["location"], headers={"Cookie": cookie})
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertIn("Tell me about the library", html)
        self.assertIn("rescued once", html)  # Vesper's customVoice keyword reply for "library"

        # Directory shows active chat link
        status, _, raw = self.client.request("GET", "/keypad", headers={"Cookie": cookie})
        self.assertEqual(status, 200)
        self.assertIn("Active chat:", raw.decode("utf-8"))

        # Clear chat via POST
        form = urlencode({"id": "vesper"}).encode("utf-8")
        status, hdrs, _ = self.client.request(
            "POST",
            "/keypad/clear",
            body=form,
            headers={"Content-Type": "application/x-www-form-urlencoded", "Cookie": cookie},
        )
        self.assertEqual(status, 303)
        status, _, raw = self.client.request("GET", hdrs["location"], headers={"Cookie": cookie})
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertNotIn("Tell me about the library", html)
        self.assertIn("Vesper:", html)

    def test_lite_alias_and_cookieless_fallback(self) -> None:
        status, _, raw = self.client.request("GET", "/lite/chat?id=vesper")
        self.assertEqual(status, 200)
        html = raw.decode("utf-8")
        self.assertIn('action="/lite/chat"', html)
        m = re.search(r'name="s" value="([0-9a-f]{16})"', html)
        self.assertIsNotNone(m, "cookieless session fallback field missing")
        sid = m.group(1)

        # POST without Cookie header, using only hidden s field
        form = urlencode({"id": "vesper", "s": sid, "msg": "Hello there!"}).encode("utf-8")
        status, hdrs, _ = self.client.request(
            "POST",
            "/lite/chat",
            body=form,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        self.assertEqual(status, 303)
        loc = hdrs.get("location", "")
        self.assertIn(f"s={sid}", loc)
        status, _, raw = self.client.request("GET", loc)
        self.assertEqual(status, 200)
        self.assertIn("Hello there!", raw.decode("utf-8"))

    def test_health_and_main_page_keypad_link(self) -> None:
        status, _, raw = self.client.request("GET", "/health")
        self.assertEqual(status, 200)
        self.assertIn(b'"ok": true', raw)

        idx = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="https://lumenaiassistant.com/animesoul/keypad"', idx)


if __name__ == "__main__":
    unittest.main()


class KeypadScanFixes(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        KeypadTests.setUpClass.__func__(cls)

    @classmethod
    def tearDownClass(cls) -> None:
        KeypadTests.tearDownClass.__func__(cls)

    def test_hidden_franchise_characters_not_reachable_by_id(self) -> None:
        import keypad
        app = keypad.get_keypad_app()
        app.catalog.ensure_loaded()
        hidden = [c["id"] for c in app.catalog.all_chars if keypad._is_third_party(c)]
        self.assertTrue(hidden)
        for cid in hidden[:5]:
            for base in ("/keypad", "/lite"):
                status, hdrs, _ = self.client.request("GET", f"{base}/chat?id={cid}")
                self.assertEqual(status, 302, f"{cid} on {base}")
            form = urlencode({"id": cid, "msg": "hello"}).encode()
            status, _, _ = self.client.request("POST", "/keypad/chat", body=form,
                                               headers={"Content-Type": "application/x-www-form-urlencoded"})
            self.assertEqual(status, 303)
        status, _, _ = self.client.request("GET", "/keypad/chat?id=vesper")
        self.assertEqual(status, 200)

    def test_cross_site_post_blocked_same_site_allowed(self) -> None:
        form = urlencode({"id": "vesper", "msg": "cross site"}).encode()
        ct = {"Content-Type": "application/x-www-form-urlencoded"}
        status, hdrs, _ = self.client.request("POST", "/keypad/chat", body=form, headers={**ct, "Origin": "https://evil.example"})
        self.assertEqual(status, 403)
        for origin in ("https://animesoul.onrender.com", "null"):
            status, hdrs, _ = self.client.request("POST", "/keypad/chat", body=form, headers={**ct, "Origin": origin})
            self.assertEqual(status, 303, origin)
        status, _, _ = self.client.request("POST", "/keypad/clear", body=urlencode({"id": "vesper"}).encode(),
                                           headers={**ct, "Origin": "https://evil.example"})
        self.assertEqual(status, 403)

    def test_unissued_session_id_is_not_adopted(self) -> None:
        for kw in ({"url": "/keypad?s=aaaaaaaaaaaaaaaa"},):
            status, hdrs, _ = self.client.request("GET", kw["url"])
            self.assertEqual(status, 200)
            self.assertNotIn("aaaaaaaaaaaaaaaa", hdrs.get("set-cookie", ""))
        status, hdrs, _ = self.client.request("GET", "/keypad", headers={"Cookie": "as_kp=bbbbbbbbbbbbbbbb"})
        self.assertNotIn("bbbbbbbbbbbbbbbb", hdrs.get("set-cookie", ""))
        # A real cookieless session keeps working across links.
        status, hdrs, body = self.client.request("GET", "/keypad")
        sid = hdrs["set-cookie"].split("as_kp=")[1].split(";")[0]
        status, hdrs, body = self.client.request("GET", f"/keypad?s={sid}&p=2")
        self.assertEqual(status, 200)
        self.assertIn(f"as_kp={sid}", hdrs.get("set-cookie", ""))


if __name__ == "__main__":
    unittest.main()
