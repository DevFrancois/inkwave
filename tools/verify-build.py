#!/usr/bin/env python3
"""Fail the Pages build if the generated site is incomplete or stale."""
import os
import re
import sys

ROOT = "dist"
required = [
    "index.html",
    "src/main.js",
    "src/ui/menus.js",
    "src/ui/hud.js",
    "src/game/character.js",
    "src/world/paint.js",
    "src/world/levelMaterial.js",
    "styles/ui.css",
    "styles/hud.css",
    "vendor/three/build/three.module.js",
]
missing = [p for p in required if not os.path.isfile(os.path.join(ROOT, p))]
if missing:
    sys.exit("Missing generated files: " + ", ".join(missing))

html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
if './src/main.js' not in html or 'type="importmap"' not in html:
    sys.exit("Generated index.html is missing the game entry point or Three.js import map")

# Check every relative JS import resolves in the published directory.
unresolved = []
for base, _, files in os.walk(os.path.join(ROOT, "src")):
    for name in files:
        if not name.endswith(".js"):
            continue
        path = os.path.join(base, name)
        source = open(path, encoding="utf-8").read()
        for spec in re.findall(r"""(?:from\\s*|import\\s*\\()(['"])(\\.{1,2}/[^'"]+)\\1""", source):
            rel = spec[1]
            target = os.path.normpath(os.path.join(base, rel))
            if not os.path.isfile(target):
                unresolved.append(f"{path}: {rel}")
if unresolved:
    sys.exit("Unresolved relative imports:\\n" + "\\n".join(unresolved))

# Ensure the uploaded bundle is the exact source snapshot built by this job.
for rel in required:
    if rel.startswith(("src/", "styles/")):
        source_path = rel
        built_path = os.path.join(ROOT, rel)
        if open(source_path, "rb").read() != open(built_path, "rb").read():
            sys.exit(f"Stale or modified build output: {rel}")

print(f"GUERRILLA bundle verified: {len(required)} required files; relative imports resolved.")
