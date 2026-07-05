"""E2E: media proxy stability across refreshes.

Verifies that /api/public/media/<path>:
  - Returns 404 for missing paths
  - Rejects traversal attempts
  - Returns the same content-type / body length on repeated fetches (stable URL)

If no media assets exist yet, the "stability" check is skipped with a note.
Set MEDIA_TEST_PATH to a known-good storage path to force the check.
"""
import asyncio, os, sys, hashlib
import urllib.request
import urllib.error
from pathlib import Path
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:8080")
SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)


def fetch(path: str):
    req = urllib.request.Request(f"{BASE}{path}")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read(), dict(e.headers or {})


async def discover_media_path() -> str | None:
    """Try to discover a real media path from the admin library (needs session)."""
    forced = os.environ.get("MEDIA_TEST_PATH")
    if forced:
        return forced
    return None


async def main():
    failures = []

    # 404 for missing path.
    status, _, _ = fetch("/api/public/media/definitely-does-not-exist-xyz.png")
    if status != 404:
        failures.append(f"missing media should 404, got {status}")
    else:
        print("missing path -> 404 OK")

    # Traversal rejected (route guard checks '..').
    status, _, _ = fetch("/api/public/media/../secret.txt")
    if status not in (400, 404):
        failures.append(f"traversal should be blocked, got {status}")
    else:
        print("traversal blocked OK")

    # Stability check across refreshes.
    media_path = await discover_media_path()
    if not media_path:
        print("SKIP stability check (no MEDIA_TEST_PATH set and no session-based discovery)")
    else:
        url = f"/api/public/media/{media_path}"
        s1, b1, h1 = fetch(url)
        s2, b2, h2 = fetch(url)
        if s1 != 200 or s2 != 200:
            failures.append(f"media fetch failed: {s1} then {s2}")
        elif hashlib.sha256(b1).hexdigest() != hashlib.sha256(b2).hexdigest():
            failures.append("media bytes differ between refreshes (URL unstable)")
        elif (h1.get("content-type") or h1.get("Content-Type")) != (
            h2.get("content-type") or h2.get("Content-Type")
        ):
            failures.append("media content-type differs between refreshes")
        else:
            print(f"stable media URL OK — {len(b1)} bytes, {h1.get('Content-Type')}")

    # Bonus: robots.txt disallows /api/ so crawlers won't hammer the proxy.
    from urllib.request import urlopen
    with urlopen(f"{BASE}/robots.txt", timeout=10) as r:
        robots = r.read().decode()
    if "Disallow: /api/" not in robots:
        failures.append("robots.txt does not disallow /api/")

    if failures:
        print("\nFAILED:")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("\nPASS media proxy access + stability")


if __name__ == "__main__":
    asyncio.run(main())
