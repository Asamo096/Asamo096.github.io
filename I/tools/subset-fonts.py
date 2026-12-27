#!/usr/bin/env python3
"""Rebuild the two subset webfonts used by the card.

Google Fonts is asked for a tiny woff2 containing only the characters that
actually appear in index.html / main.js, so the whole page stays lightweight.

Usage (from anywhere):
    python tools/subset-fonts.py

Requires: Python 3, curl, and network access to fonts.googleapis.com.
"""

from __future__ import annotations

import pathlib
import re
import subprocess
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "fonts"

FAMILIES = {
    "mashanzheng-subset.woff2": "Ma Shan Zheng",
    "lxgwwenkaitc-subset.woff2": "LXGW WenKai TC",
}

# Always keep basic Latin, digits, and common punctuation available.
EXTRA = (
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    ".,:;!?·—…「」《》♡，。；：？！、（）()+-*/%'\""
)

UA = (
    "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36"
)


def collect_glyphs() -> str:
    text = ""
    for name in ("index.html", "main.js"):
        text += (ROOT / name).read_text(encoding="utf-8")
    chars = {c for c in text if ord(c) > 127 and not c.isspace()}
    chars |= set(EXTRA)
    chars.discard("\u200b")
    chars.discard("\ufeff")
    return "".join(sorted(chars))


def curl(args: list[str]) -> str:
    result = subprocess.run(
        ["curl", "-sL", "--max-time", "60", *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode != 0:
        raise RuntimeError(f"curl failed ({result.returncode}): {result.stderr.strip()}")
    return result.stdout


def main() -> int:
    glyphs = collect_glyphs()
    query = urllib.parse.quote(glyphs, safe="")
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for filename, family in FAMILIES.items():
        url = (
            "https://fonts.googleapis.com/css2"
            f"?family={urllib.parse.quote(family)}&text={query}"
        )
        css = curl(["-H", f"User-Agent: {UA}", url])
        match = re.search(r"url\((https://[^)]+)\)", css)
        if not match:
            raise RuntimeError(f"No font file returned for {family}:\n{css[:300]}")
        out_path = OUT_DIR / filename
        curl(["-o", str(out_path), match.group(1)])
        print(f"{filename}: {out_path.stat().st_size} bytes ({len(glyphs)} requested glyphs)")

    print("Done. Refresh the page to pick up the new subsets.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
