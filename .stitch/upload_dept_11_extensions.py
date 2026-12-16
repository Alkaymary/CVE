#!/usr/bin/env python3
"""Upload departments/11 extensions subpages to Stitch."""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent
MCP = pathlib.Path.home() / ".cursor" / "mcp.json"
SCRIPT = ROOT / "upload_to_stitch.py"
OUT = ROOT / "admin-redesign" / "departments-11-extensions"
PROJECT = "5238049012482412136"

SCREENS = [
    ("policy", "/departments/11/extensions#policy"),
    ("transports", "/departments/11/extensions#transports"),
    ("webhook", "/departments/11/extensions#webhook"),
    ("email", "/departments/11/extensions#email"),
    ("telegram", "/departments/11/extensions#telegram"),
    ("ai", "/departments/11/extensions#ai"),
    ("health", "/departments/11/extensions#health"),
    ("telegram-new", "/departments/11/extensions/telegram/new"),
    ("email-new", "/departments/11/extensions/email/new"),
]


def load_key() -> str:
    data = json.loads(MCP.read_text(encoding="utf-8"))
    return data["mcpServers"]["stitch"]["headers"]["X-Goog-Api-Key"]


def upload(path: pathlib.Path, title: str, key: str) -> int:
    cmd = [
        sys.executable,
        str(SCRIPT),
        "--project-id",
        PROJECT,
        "--file-path",
        str(path),
        "--api-key",
        key,
        "--title",
        title,
        "--generated-by",
        "stitch::extract-static-html" if path.suffix == ".html" else "stitch::screenshot",
        "--create-screen-instances",
    ]
    print(f"UPLOAD {title} <- {path.name}")
    return subprocess.call(cmd)


def main() -> int:
    if not OUT.exists():
        print(f"missing captures at {OUT}")
        return 2
    key = load_key()
    failures = 0
    for key_name, title in SCREENS:
        for ext in (".png", ".html"):
            path = OUT / f"{key_name}{ext}"
            if not path.exists():
                # edit forms are optional
                if key_name.endswith("-new") or key_name.startswith(("telegram-", "email-")):
                    print(f"SKIP optional {path.name}")
                    continue
                print(f"SKIP missing {path}")
                failures += 1
                continue
            code = upload(path, f"{title} ({'PNG' if ext == '.png' else 'HTML'})", key)
            if code != 0:
                print(f"FAIL {path} exit={code}")
                failures += 1
    # Also upload any captured edit forms not in the fixed list.
    for path in sorted(OUT.glob("telegram-*.png")) + sorted(OUT.glob("email-*.png")):
        stem = path.stem
        if stem in {name for name, _ in SCREENS}:
            continue
        title = f"/departments/11/extensions/{stem.replace('-', '/', 1)}"
        for ext in (".png", ".html"):
            file_path = OUT / f"{stem}{ext}"
            if not file_path.exists():
                continue
            code = upload(file_path, f"{title} ({'PNG' if ext == '.png' else 'HTML'})", key)
            if code != 0:
                failures += 1
    print(json.dumps({"project": PROJECT, "failures": failures}, indent=2))
    return 0 if failures == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
