#!/usr/bin/env python3
"""Download Plans screens (list + new + edit) from Stitch project 5238049012482412136."""
from __future__ import annotations

import base64
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "admin-redesign"
MCP = pathlib.Path.home() / ".cursor" / "mcp.json"
API = "https://stitch.googleapis.com"
PROJECT = "5238049012482412136"

SCREENS = {
    "plans": "node_936d55f7317d43d7bb3ac3a4819b731e",  # /plans (Redesigned)
    "plans-legacy": "node_5685949378325934888",  # /plans
    "plans-new": "node_9650167580204293594",  # /plans/new (Redesigned)
    "plans-edit": "node_3106683890325379239",  # /plans/edit (Redesigned)
}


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


def save_payload(slug: str, payload: dict) -> None:
    if payload.get("html") or payload.get("dataString"):
        html = payload.get("html") or payload.get("dataString") or ""
        path = OUT / f"{slug}.html"
        path.write_text(html, encoding="utf-8")
        print(f"ok html {slug} {path.stat().st_size}")
        return
    if payload.get("image") or payload.get("data"):
        raw = payload.get("image") or payload.get("data")
        data = base64.b64decode(raw) if isinstance(raw, str) else bytes(raw)
        path = OUT / f"{slug}.png"
        path.write_bytes(data)
        print(f"ok img {slug} {path.stat().st_size}")
        return
    print(f"empty {slug} keys={list(payload.keys())[:12]}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    screens = get(f"projects/{PROJECT}/screens").get("screens") or []
    by_id = {s["id"]: s for s in screens}

    for slug, sid in SCREENS.items():
        screen = by_id.get(sid)
        if not screen:
            print(f"missing screen {slug} {sid}")
            continue
        print(f"\n== {slug} title={screen.get('title')} ==")
        print("keys", list(screen.keys()))
        file_name = (screen.get("htmlCode") or {}).get("name")
        screenshot = (screen.get("screenshot") or {}).get("name") or (
            screen.get("thumbnailScreenshot") or {}
        ).get("name")

        if file_name:
            try:
                save_payload(slug, download(file_name))
            except Exception as e:  # noqa: BLE001
                print(f"FAIL html file {file_name}: {e}")
                # try get screen then download
                try:
                    detail = get(screen["name"])
                    print("detail keys", list(detail.keys())[:20])
                    fc = (detail.get("htmlCode") or {}).get("name") or file_name
                    save_payload(slug, download(fc))
                except Exception as e2:  # noqa: BLE001
                    print(f"FAIL detail {e2}")

        # screenshot variants
        for label, resource in (
            ("shot", screenshot),
            ("shot-screen", f"{screen['name']}/screenshots/default"),
        ):
            if not resource:
                continue
            try:
                save_payload(f"{slug}-{label}" if label != "shot" else f"{slug}", download(resource))
            except Exception as e:  # noqa: BLE001
                print(f"skip {label}: {e}")


if __name__ == "__main__":
    main()
