"""E2E: forgot-password form shows the success confirmation."""
import asyncio, os
from pathlib import Path
from playwright.async_api import async_playwright

SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)
BASE = os.environ.get("BASE_URL", "http://localhost:8080")


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()

        await page.goto(f"{BASE}/auth", wait_until="networkidle")
        await page.locator('button:has-text("Forgot password?")').click()
        await page.wait_for_selector('input[type=email]')
        await page.fill('input[type=email]', "e2e-reset@example.com")
        await page.screenshot(path=str(SHOTS / "reset_1_filled.png"))
        await page.click('button[type=submit]')

        # Success is a generic "if an account exists..." message regardless of email.
        await page.wait_for_selector("text=reset link", timeout=10_000)
        await page.screenshot(path=str(SHOTS / "reset_2_confirmed.png"))
        print("PASS forgot-password confirmation shown")
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
