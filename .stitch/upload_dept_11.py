#!/usr/bin/env python3
"""Upload departments/11 page screenshots (+ HTML) to the Stitch admin project."""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent
MCP = pathlib.Path.home() / ".cursor" / "mcp.json"
SCRIPT = ROOT / "upload_to_stitch.py"
OUT = ROOT / "admin-redesign" / "departments-11"
PROJECT = "5238049012482412136"

SCREENS = [
    ("overview", "/departments/11"),
    ("assets", "/departments/11/assets"),
    ("members", "/departments/11/members"),
    ("grants", "/departments/11/grants"),
    ("extensions", "/departments/11/extensions"),
    ("settings", "/departments/11/settings"),
    ("activity", "/departments/11/activity"),
    ("reports", "/departments/11/reports"),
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
    if not SCRIPT.exists():
        print(f"missing {SCRIPT}")
        return 2
    if not OUT.exists():
        print(f"missing captures at {OUT}")
        return 2
    key = load_key()
    failures = 0
    for key_name, title in SCREENS:
        for ext in (".png", ".html"):
            path = OUT / f"{key_name}{ext}"
            if not path.exists():
                print(f"SKIP missing {path}")
                failures += 1
                continue
            code = upload(path, f"{title} ({'PNG' if ext == '.png' else 'HTML'})", key)
            if code != 0:
                print(f"FAIL {path} exit={code}")
                failures += 1
    print(json.dumps({"project": PROJECT, "failures": failures}, indent=2))
    return 0 if failures == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
