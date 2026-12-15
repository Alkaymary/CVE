#!/usr/bin/env python3
"""List screens in a Stitch project and optionally download plans-related ones."""
from __future__ import annotations

import base64
import json
import pathlib
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "admin-redesign"
MCP = pathlib.Path.home() / ".cursor" / "mcp.json"
API = "https://stitch.googleapis.com"
PROJECT = sys.argv[1] if len(sys.argv) > 1 else "5238049012482412136"


def api_key() -> str:
    data = json.loads(MCP.read_text(encoding="utf-8"))
    return data["mcpServers"]["stitch"]["headers"]["X-Goog-Api-Key"]


def get(path: str) -> dict:
    url = f"{API}/v1/{path}"
    req = urllib.request.Request(url, headers={"X-Goog-Api-Key": api_key()})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download(name: str) -> dict:
    url = f"{API}/v1/{name}:download"
    req = urllib.request.Request(url, headers={"X-Goog-Api-Key": api_key()})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def slugify(title: str) -> str:
    out = []
    for ch in title.lower():
        if ch.isalnum():
            out.append(ch)
        elif ch in (" ", "-", "_", "/", ":"):
            out.append("-")
    slug = "".join(out)
    while "--" in slug:
        slug = slug.replace("--", "-")
    return slug.strip("-") or "screen"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    project_path = f"projects/{PROJECT}"
    try:
        project = get(project_path)
    except urllib.error.HTTPError as exc:
        print(f"project GET failed: {exc.code} {exc.read()[:500]}")
        # try listScreens style endpoints
        for alt in (
            f"projects/{PROJECT}/screens",
            f"projects/{PROJECT}:getScreens",
        ):
            try:
                data = get(alt)
                print(f"OK alt {alt} keys={list(data.keys())[:12]}")
                print(json.dumps(data, indent=2)[:4000])
                return
            except Exception as e:  # noqa: BLE001
                print(f"FAIL {alt}: {e}")
        return

    print("project keys:", list(project.keys())[:20])
    print(json.dumps({k: project.get(k) for k in list(project.keys())[:15]}, indent=2)[:3000])

    screens = project.get("screens") or project.get("screen") or []
    if not screens:
        for path in (
            f"projects/{PROJECT}/screens",
            f"projects/{PROJECT}/files",
        ):
            try:
                data = get(path)
                print(f"\nLIST {path} keys={list(data.keys())[:12]}")
                print(json.dumps(data, indent=2)[:5000])
                screens = data.get("screens") or data.get("files") or data.get("screenSummaries") or []
                if screens:
                    break
            except Exception as e:  # noqa: BLE001
                print(f"FAIL list {path}: {e}")

    print(f"\nfound {len(screens)} items")
    plans_hits = []
    for item in screens:
        title = item.get("title") or item.get("name") or item.get("displayName") or ""
        name = item.get("name") or item.get("resourceName") or ""
        print(f"- {title!r} :: {name}")
        if "plan" in title.lower() or "plan" in name.lower():
            plans_hits.append(item)

    if not plans_hits:
        print("No plan* titles; downloading nothing yet.")
        return

    for item in plans_hits:
        title = item.get("title") or item.get("name") or "plans"
        slug = slugify(title)
        name = item.get("name") or ""
        # Prefer screen html/screenshot fileEntries if present
        candidates = []
        for key in ("htmlFileEntry", "screenshotFileEntry", "fileEntries"):
            val = item.get(key)
            if isinstance(val, str):
                candidates.append(("html" if "html" in key.lower() else "shot", val))
            elif isinstance(val, dict):
                for k, v in val.items():
                    if isinstance(v, str):
                        candidates.append((k, v))
            elif isinstance(val, list):
                for entry in val:
                    if isinstance(entry, str):
                        candidates.append(("entry", entry))
                    elif isinstance(entry, dict):
                        candidates.append((entry.get("id") or "entry", entry.get("name") or ""))

        if name and "/screens/" in name:
            candidates.extend(
                [
                    ("html", f"{name}/fileEntries/html"),
                    ("screenshot", f"{name}/fileEntries/screenshot"),
                ]
            )

        for kind, resource in candidates:
            if not resource:
                continue
            try:
                payload = download(resource)
            except Exception as e:  # noqa: BLE001
                print(f"  FAIL download {kind} {resource}: {e}")
                continue
            if payload.get("html"):
                path = OUT / f"{slug}.html"
                path.write_text(payload["html"], encoding="utf-8")
                print(f"  ok html {path} {path.stat().st_size}")
            elif payload.get("image"):
                raw = payload["image"]
                data = base64.b64decode(raw) if isinstance(raw, str) else bytes(raw)
                path = OUT / f"{slug}.png"
                path.write_bytes(data)
                print(f"  ok img {path} {path.stat().st_size}")
            else:
                print(f"  empty {kind} keys={list(payload.keys())[:8]}")


if __name__ == "__main__":
    main()
