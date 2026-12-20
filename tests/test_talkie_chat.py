"""Static checks for the Talkie-style chat screen (1.2.11)."""
from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class TalkieChatTests(unittest.TestCase):
    def test_stage_elements(self):
        for needle in ('id="chat-backdrop"', 'id="chat-av"', 'id="chat-tag"', 'id="suggest"', "function paintChatStage"):
            self.assertIn(needle, HTML)

    def test_glass_bubbles_and_stage_css(self):
        self.assertIn("rgba(15,17,26,.74)", HTML)
        self.assertIn("object-position:center 20%", HTML)
        self.assertIn(".vf-say", HTML)
        self.assertIn(".bubble-regen", HTML)

    def test_action_and_speech_formatting(self):
        self.assertRegex(HTML, r"vf-act")
        self.assertIn("function meHtml", HTML)

    def test_quick_chips(self):
        self.assertIn('"*smiles*","*looks at you*","Continue"', HTML)

    def test_subpath_safe_and_cache_bumped(self):
        self.assertNotRegex(SW, r'CACHE = "animesoul-v20261220pages1"')
        self.assertIn("talkie", SW)
        self.assertIn("https://lumenaiassistant.com/animesoul/keypad", HTML)


if __name__ == "__main__":
    unittest.main()
