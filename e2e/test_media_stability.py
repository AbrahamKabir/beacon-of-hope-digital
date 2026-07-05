"""E2E: media URL stability + same image renders on preview and production.

Reads a published Program with a hero_image_url via the Data API. Then:
  1. Fetches the image URL twice and asserts identical bytes + content-type.
  2. Loads the public `/our-work/$slug` page and confirms an <img> with that
     src is present (production render).
  3. Verifies `/admin/preview/our-work/$slug` is auth-gated, then (when a
     LOVABLE_BROWSER_SUPABASE_SESSION_JSON session is injected) restores the
     session and confirms the same <img src> is present on preview.

Passes as a partial when no signed-in session is available — the media-URL
stability + production check still runs. Preview parity is only asserted
when the session vars are present.
"""

import asyncio, json, os, sys, hashlib
import urllib.request
from pathlib import Path
from playwright.async_api import async_playwright

BASE = os.environ.get("PREVIEW_BASE", "http://localhost:8080")
SUPABASE_URL = "https://cmgztxbtsppbuyzwquod.supabase.co"
ANON = (
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."
    "eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtZ3p0eGJ0c3BwYnV5endxdW9kIiwicm9sZSI6ImFub24i"
    "LCJpYXQiOjE3ODMyMzg5MDIsImV4cCI6MjA5ODgxNDkwMn0."
    "wuFObN9jROS95Uc8hLV6QDNh9P-sLRFpLjhN9whnFHA"
)
SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)


def rest(path):
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{path}",
        headers={"apikey": ANON, "Authorization": f"Bearer {ANON}"},
    )
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read())


def fetch(url):
    with urllib.request.urlopen(url, timeout=20) as r:
        return r.status, r.read(), dict(r.headers)


async def main():
    programs = rest(
        "programs?is_published=eq.true&hero_image_url=not.is.null"
        "&select=slug,hero_image_url&order=order_index&limit=1"
    )
    if not programs:
        print("SKIP: no published program with hero_image_url")
        return 0

    p = programs[0]
    slug, hero = p["slug"], p["hero_image_url"]
    # Resolve relative URL against BASE for /api/public/media/* paths.
    full = hero if hero.startswith("http") else f"{BASE}{hero}"
    print(f"probing image {full}")

    s1, b1, h1 = fetch(full)
    s2, b2, h2 = fetch(full)
    if s1 != 200 or s2 != 200:
        print(f"FAIL: image status {s1}/{s2}")
        return 1
    if hashlib.sha256(b1).hexdigest() != hashlib.sha256(b2).hexdigest():
        print("FAIL: bytes differ between refreshes")
        return 1
    ct1 = h1.get("content-type") or h1.get("Content-Type")
    ct2 = h2.get("content-type") or h2.get("Content-Type")
    if ct1 != ct2:
        print(f"FAIL: content-type drift {ct1!r} vs {ct2!r}")
        return 1
    print(f"PASS: stable image URL ({len(b1)} bytes, {ct1})")

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        try:
            ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
            page = await ctx.new_page()

            # Production page must include the same image src.
            await page.goto(f"{BASE}/our-work/{slug}", wait_until="networkidle")
            await page.screenshot(path=str(SHOTS / "media_stability_prod.png"))
            prod_img = await page.locator(f'img[src="{hero}"]').count()
            if prod_img == 0:
                print(f"FAIL: production /our-work/{slug} missing <img src={hero!r}>")
                return 1
            print(f"PASS: production /our-work/{slug} renders the same image")

            # Preview must be auth-gated for anonymous visitors.
            await page.goto(f"{BASE}/admin/preview/our-work/{slug}", wait_until="networkidle")
            if "/auth" not in page.url:
                print(f"FAIL: preview did not redirect anon to /auth (got {page.url})")
                return 1
            print("PASS: preview page auth-gated for anon")

            # If a session is injected, verify preview renders the same img.
            status = os.environ.get("LOVABLE_BROWSER_AUTH_STATUS")
            sess_json = os.environ.get("LOVABLE_BROWSER_SUPABASE_SESSION_JSON")
            storage_key = os.environ.get("LOVABLE_BROWSER_SUPABASE_STORAGE_KEY")
            cookies_json = os.environ.get("LOVABLE_BROWSER_SUPABASE_COOKIES_JSON")
            if status == "injected" and sess_json and storage_key:
                if cookies_json:
                    cookies = json.loads(cookies_json)
                    for c in cookies:
                        c["url"] = BASE
                    await ctx.add_cookies(cookies)
                await page.goto(BASE)
                await page.evaluate(
                    f"window.localStorage.setItem({json.dumps(storage_key)}, {json.dumps(sess_json)})"
                )
                await page.goto(f"{BASE}/admin/preview/our-work/{slug}", wait_until="networkidle")
                await page.screenshot(path=str(SHOTS / "media_stability_preview.png"))
                preview_img = await page.locator(f'img[src="{hero}"]').count()
                if preview_img == 0:
                    print(f"FAIL: preview /admin/preview/our-work/{slug} missing same <img>")
                    return 1
                print("PASS: preview renders the same image as production")
            else:
                print("SKIP preview-parity render (no signed-in session)")

            return 0
        finally:
            await browser.close()


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
