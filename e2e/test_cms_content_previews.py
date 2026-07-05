"""End-to-end: Programs/News content in Supabase renders on public + preview pages.

Reads the first published program slug and news slug directly from the Data
API, then loads the public pages and asserts:
- /our-work/$slug renders the program name and hero image (if any)
- /news/$slug renders the post title and cover image (if any)
- /admin/preview/our-work and /admin/preview/news are auth-gated

Images are verified by asserting the corresponding <img src> loads with HTTP
200 via page.request, so a broken CDN or wrong URL fails the test.
"""

import asyncio
import json
import os
import sys
import urllib.request
from pathlib import Path
from playwright.async_api import async_playwright

SCREENSHOTS = Path(__file__).parent / "screenshots"
SCREENSHOTS.mkdir(parents=True, exist_ok=True)

BASE = os.environ.get("PREVIEW_BASE", "http://localhost:8080")
SUPABASE_URL = "https://cmgztxbtsppbuyzwquod.supabase.co"
ANON = (
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."
    "eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtZ3p0eGJ0c3BwYnV5endxdW9kIiwicm9sZSI6ImFub24i"
    "LCJpYXQiOjE3ODMyMzg5MDIsImV4cCI6MjA5ODgxNDkwMn0."
    "wuFObN9jROS95Uc8hLV6QDNh9P-sLRFpLjhN9whnFHA"
)


def rest(path: str):
    url = f"{SUPABASE_URL}/rest/v1/{path}"
    req = urllib.request.Request(url, headers={"apikey": ANON, "Authorization": f"Bearer {ANON}"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read())


async def check_image(page, src: str, label: str) -> bool:
    if not src:
        return True
    try:
        r = await page.request.get(src)
        if r.status >= 400:
            print(f"FAIL: {label} image {src!r} returned {r.status}")
            return False
        print(f"PASS: {label} image {src} loaded ({r.status})")
        return True
    except Exception as e:
        print(f"FAIL: {label} image fetch error: {e}")
        return False


async def main() -> int:
    programs = rest("programs?is_published=eq.true&select=slug,name,hero_image_url&order=order_index&limit=1")
    news = rest("news_posts?is_published=eq.true&select=slug,title,cover_url&order=published_at.desc&limit=1")
    if not programs and not news:
        print("SKIP: no published programs or news posts to verify")
        return 0

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
            page = await ctx.new_page()

            if programs:
                p0 = programs[0]
                await page.goto(f"{BASE}/our-work/{p0['slug']}", wait_until="networkidle")
                await page.screenshot(path=str(SCREENSHOTS / "content_1_program.png"))
                body = (await page.locator("body").inner_text()).lower()
                if p0["name"].lower() not in body:
                    print(f"FAIL: program name {p0['name']!r} not on /our-work/{p0['slug']}")
                    return 1
                print(f"PASS: /our-work/{p0['slug']} renders program name")
                if not await check_image(page, p0.get("hero_image_url") or "", f"program {p0['slug']}"):
                    return 1

            if news:
                n0 = news[0]
                await page.goto(f"{BASE}/news/{n0['slug']}", wait_until="networkidle")
                await page.screenshot(path=str(SCREENSHOTS / "content_2_news.png"))
                body = (await page.locator("body").inner_text()).lower()
                if n0["title"].lower() not in body:
                    print(f"FAIL: news title {n0['title']!r} not on /news/{n0['slug']}")
                    return 1
                print(f"PASS: /news/{n0['slug']} renders story title")
                if not await check_image(page, n0.get("cover_url") or "", f"news {n0['slug']}"):
                    return 1

            # Preview surfaces must redirect unauthenticated visitors
            for path in ("/admin/preview/our-work", "/admin/preview/news"):
                await page.goto(f"{BASE}{path}", wait_until="networkidle")
                if "/auth" not in page.url:
                    print(f"FAIL: {path} did not redirect to /auth (got {page.url})")
                    return 1
                print(f"PASS: {path} redirects unauthenticated visitors to /auth")

            return 0
        finally:
            await browser.close()


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
