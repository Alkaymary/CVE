#!/usr/bin/env python3
"""Download redesigned departments/11 screens from Stitch project 5238049012482412136."""
from __future__ import annotations

import base64
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "admin-redesign" / "departments-11-redesigned"
MCP = pathlib.Path.home() / ".cursor" / "mcp.json"
API = "https://stitch.googleapis.com"
PROJECT = "5238049012482412136"

SCREENS = {
    "overview": "node_4626554870002840998",
    "assets": "node_13850696291336944665",
    "members": "node_7170706678303349858",
    "grants": "node_14029490031252465120",
    "activity": "node_14465906564075771855",
    "activity-incident": "node_3569057711859186479",
    "reports": "node_9919836849843158893",
    "settings": "node_7100771333159401975",
    "ext-policy": "node_15315332355680257410",
    "ext-transports": "node_11081282331726888228",
    "ext-webhook": "node_16124956756773043655",
    "ext-email": "node_1071565279053124677",
    "ext-telegram": "node_6313954478044620442",
    "ext-ai": "node_733026456783408938",
    "ext-health": "node_8002297718048421247",
    "ext-telegram-new": "node_16990432517120726155",
    "ext-email-new": "node_15933778941756780399",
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
    with urllib.request.urlopen(req, timeout=180) as resp:
        return json.loads(resp.read().decode("utf-8"))


def save_payload(slug: str, payload: dict, kind: str) -> None:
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
        print(f"ok img {slug} {path.stat().st_size} ({kind})")
        return
    print(f"empty {slug}/{kind} keys={list(payload.keys())[:12]}")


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
        file_name = (screen.get("htmlCode") or {}).get("name")
        screenshot = (screen.get("screenshot") or {}).get("name") or (
            screen.get("thumbnailScreenshot") or {}
        ).get("name")
        if file_name:
            try:
                save_payload(slug, download(file_name), "html")
            except Exception as exc:  # noqa: BLE001
                print(f"FAIL html {slug}: {exc}")
        else:
            print(f"no htmlCode for {slug}")
        if screenshot:
            try:
                save_payload(slug, download(screenshot), "shot")
            except Exception as exc:  # noqa: BLE001
                print(f"FAIL shot {slug}: {exc}")
        else:
            print(f"no screenshot for {slug}")


if __name__ == "__main__":
    main()
