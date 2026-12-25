#!/usr/bin/env python3
"""Fail the Pages build if the generated site is incomplete or stale.

The site ships bundled (tools/bundle.mjs): all game code and three.js in one minified file at src/game/main.js,
index.html pointing at it and no import map. Asset URLs in the sources are written relative to depth 2
(new URL('../../assets/...', import.meta.url)), which is why the bundle sits at src/game/.
"""
import os
import re
import sys

ROOT = "dist"
BUNDLE = "src/game/main.js"
required = [
    "index.html",
    BUNDLE,
    "styles/ui.css",
    "styles/hud.css",
    "assets/fonts/TitanOne-latin.woff2",
]
missing = [p for p in required if not os.path.isfile(os.path.join(ROOT, p))]
if missing:
    sys.exit("Missing generated files: " + ", ".join(missing))

html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
if './' + BUNDLE not in html:
    sys.exit("Generated index.html does not load the bundled game (./" + BUNDLE + ")")
if 'type="importmap"' in html:
    sys.exit("Generated index.html still carries the import map (the bundle needs none)")

bundle = open(os.path.join(ROOT, BUNDLE), encoding="utf-8").read()
size = len(bundle.encode("utf-8"))
if size < 1_000_000:
    sys.exit(f"Bundle is suspiciously small ({size} bytes)")
# One file: no bare 'three' import and no relative module imports left to fetch at run time.
left = re.findall(r"""(?:from\s*|import\s*\()(['"])((?:\.{1,2}/|three)[^'"]*)\1""", bundle)
if left:
    sys.exit("Bundle still imports modules at run time: " + ", ".join(sorted({x[1] for x in left})[:10]))
if os.path.isdir(os.path.join(ROOT, "vendor")):
    sys.exit("dist/vendor should be gone after bundling")

# Ensure the uploaded styles are the exact snapshot built by this job.
for rel in required:
    if rel.startswith("styles/"):
        if open(rel, "rb").read() != open(os.path.join(ROOT, rel), "rb").read():
            sys.exit(f"Stale or modified build output: {rel}")

print(f"GUERRILLA bundle verified: {BUNDLE} {size / 1048576:.2f} MB, {len(required)} required files.")
