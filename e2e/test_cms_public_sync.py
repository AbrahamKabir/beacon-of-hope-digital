"""End-to-end: CMS content in Supabase renders on the public homepage.

Reads the published `proverb` section title straight from the Data API,
then loads the homepage in a headless browser and asserts the DOM
contains that same title. Also verifies /admin/preview is auth-gated.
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


def fetch_proverb() -> dict | None:
    url = (
        f"{SUPABASE_URL}/rest/v1/home_sections"
        "?section_key=eq.proverb&is_published=eq.true&select=title,body,eyebrow"
    )
    req = urllib.request.Request(url, headers={"apikey": ANON, "Authorization": f"Bearer {ANON}"})
    with urllib.request.urlopen(req, timeout=10) as r:
        rows = json.loads(r.read())
    return rows[0] if rows else None


async def main() -> int:
    proverb = fetch_proverb()
    if not proverb:
        print("SKIP: no published proverb section in database")
        return 0

    title = proverb.get("title") or ""
    print(f"expected proverb title: {title!r}")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
            page = await ctx.new_page()

            # 1. Public homepage renders published section content
            await page.goto(f"{BASE}/", wait_until="networkidle")
            await page.screenshot(path=str(SCREENSHOTS / "cms_1_home.png"))
            body = (await page.locator("body").inner_text()).lower()
            if title.lower() not in body:
                print(f"FAIL: proverb title not rendered on / — searched for {title!r}")
                return 1
            print("PASS: proverb title rendered on public homepage")

            # 2. /admin/preview is auth-gated → redirects to /auth
            await page.goto(f"{BASE}/admin/preview", wait_until="networkidle")
            final = page.url
            await page.screenshot(path=str(SCREENSHOTS / "cms_2_preview_gate.png"))
            if "/auth" not in final:
                print(f"FAIL: /admin/preview did not redirect to /auth (got {final})")
                return 1
            print("PASS: /admin/preview redirects unauthenticated visitors to /auth")

            # 3. Robots + sitemap don't leak the preview surface
            r = await page.request.get(f"{BASE}/robots.txt")
            robots = await r.text()
            if "/admin" not in robots:
                print("FAIL: robots.txt does not disallow /admin")
                return 1
            print("PASS: robots.txt disallows /admin (covers /admin/preview)")

            return 0
        finally:
            await browser.close()


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
