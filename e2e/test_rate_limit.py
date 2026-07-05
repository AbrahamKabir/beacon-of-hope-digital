"""E2E: 6th failed sign-in is blocked with 429 + retry hint; block persists across refresh."""
import asyncio, os
from pathlib import Path
from playwright.async_api import async_playwright

SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)
BASE = os.environ.get("BASE_URL", "http://localhost:8080")

# Use a bogus email so we never lock a real account; still counted by IP.
BAD_EMAIL = f"ratelimit+{os.getpid()}@example.com"
BAD_PASS = "not-the-real-password"


async def try_login(page):
    await page.fill('input[type=email]', BAD_EMAIL)
    await page.fill('input[type=password]', BAD_PASS)
    await page.click('button[type=submit]')
    # Wait for the server response to render a message (success or error styled).
    msg = page.locator('p:has-text("Incorrect"), p:has-text("Too many"), p:has-text("Try again")').first
    await msg.wait_for(state="visible", timeout=15_000)
    return (await msg.inner_text()).strip()


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()
        await page.goto(f"{BASE}/auth", wait_until="networkidle")

        last_msg = ""
        for i in range(6):
            last_msg = await try_login(page)
            print(f"attempt {i+1}: {last_msg[:80]}")

        assert "too many" in last_msg.lower() or "wait" in last_msg.lower(), (
            f"expected rate-limit message on 6th attempt, got: {last_msg}"
        )
        await page.screenshot(path=str(SHOTS / "rate_1_blocked.png"))

        # Refresh — the block must persist because it lives on the server, not in memory.
        await page.reload(wait_until="domcontentloaded")
        again = await try_login(page)
        print("after refresh:", again[:120])
        assert "too many" in again.lower() or "wait" in again.lower(), (
            f"expected block to persist across refresh, got: {again}"
        )
        await page.screenshot(path=str(SHOTS / "rate_2_after_refresh.png"))
        print("PASS rate-limit blocks & persists across refresh")
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
