"""E2E: successful editor sign-in lands on /admin."""
import asyncio, os
from pathlib import Path
from playwright.async_api import async_playwright

SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)
BASE = os.environ.get("BASE_URL", "http://localhost:8080")


async def main():
    email = os.environ.get("TEST_USER")
    password = os.environ.get("TEST_PASS")
    if not email or not password:
        print("SKIP: TEST_USER / TEST_PASS not set")
        return

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()

        await page.goto(f"{BASE}/auth", wait_until="domcontentloaded")
        await page.fill('input[type=email]', email)
        await page.fill('input[type=password]', password)
        await page.screenshot(path=str(SHOTS / "login_1_filled.png"))
        await page.click('button[type=submit]')
        await page.wait_for_url("**/admin", timeout=10_000)
        await page.screenshot(path=str(SHOTS / "login_2_admin.png"))
        assert "/admin" in page.url, f"expected /admin, got {page.url}"
        print("PASS login → /admin:", page.url)
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
