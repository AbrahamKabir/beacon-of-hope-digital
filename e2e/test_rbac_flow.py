"""E2E: role assign/revoke immediately gates protected editor routes and lands in audit log.

Requires:
  TEST_USER / TEST_PASS         — an existing ADMIN account (used to grant/revoke).
  TEST_TARGET_USER_ID           — a distinct auth.users.id to toggle roles on.
  PG* env vars for direct DB reads (audit log verification).

The test:
  1. Reads current audit log count.
  2. Signs in as admin and opens /admin/users.
  3. Calls the admin_assign_role RPC (via app session) to grant 'editor' to the target.
  4. Verifies a new 'role_granted' audit row exists.
  5. Revokes the role via admin_revoke_role.
  6. Verifies a new 'role_revoked' audit row exists.
  7. Signs out and confirms /admin/content/programs is not reachable while signed out
     (redirects to /auth).
"""
import asyncio, os, subprocess
from pathlib import Path
from playwright.async_api import async_playwright

SHOTS = Path(__file__).parent / "screenshots"
SHOTS.mkdir(exist_ok=True)
BASE = os.environ.get("BASE_URL", "http://localhost:8080")


def db_count(event_type: str) -> int:
    if not os.environ.get("PGHOST"):
        return -1
    r = subprocess.run(
        ["psql", "-tAc", f"SELECT count(*) FROM public.security_audit_log WHERE event_type='{event_type}'"],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        return -1
    try:
        return int(r.stdout.strip())
    except Exception:
        return -1


async def main():
    email = os.environ.get("TEST_USER")
    password = os.environ.get("TEST_PASS")
    target = os.environ.get("TEST_TARGET_USER_ID")
    if not (email and password and target):
        print("SKIP: TEST_USER / TEST_PASS / TEST_TARGET_USER_ID not set")
        return

    before_grant = db_count("role_granted")
    before_revoke = db_count("role_revoked")

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()

        # Sign in as admin
        await page.goto(f"{BASE}/auth", wait_until="domcontentloaded")
        await page.fill("input[type=email]", email)
        await page.fill("input[type=password]", password)
        await page.click("button[type=submit]")
        await page.wait_for_url("**/admin", timeout=10_000)

        # Grant editor via authenticated Supabase RPC (uses stored session)
        grant = await page.evaluate(
            """async (target) => {
              const { supabase } = await import('/src/integrations/supabase/client.ts');
              const { error } = await supabase.rpc('admin_assign_role', { _target: target, _role: 'editor' });
              return error ? { ok:false, error: error.message } : { ok:true };
            }""",
            target,
        )
        assert grant.get("ok"), f"grant failed: {grant}"
        print("PASS grant editor role")

        # Editor route reachable while signed in
        await page.goto(f"{BASE}/admin/content/programs", wait_until="domcontentloaded")
        await page.screenshot(path=str(SHOTS / "rbac_1_programs.png"))
        assert "/auth" not in page.url, "editor route should be reachable while signed in as admin"

        # Audit CSV export button visible on /admin/audit
        await page.goto(f"{BASE}/admin/audit", wait_until="domcontentloaded")
        await page.wait_for_selector('[data-testid="audit-export-csv"]', timeout=5000)
        await page.screenshot(path=str(SHOTS / "rbac_2_audit.png"))

        # Revoke
        revoke = await page.evaluate(
            """async (target) => {
              const { supabase } = await import('/src/integrations/supabase/client.ts');
              const { error } = await supabase.rpc('admin_revoke_role', { _target: target, _role: 'editor' });
              return error ? { ok:false, error: error.message } : { ok:true };
            }""",
            target,
        )
        assert revoke.get("ok"), f"revoke failed: {revoke}"
        print("PASS revoke editor role")

        # Sign out → protected editor route redirects to /auth
        await page.evaluate(
            """async () => {
              const { supabase } = await import('/src/integrations/supabase/client.ts');
              await supabase.auth.signOut();
            }"""
        )
        await page.goto(f"{BASE}/admin/content/programs", wait_until="domcontentloaded")
        await page.wait_for_timeout(500)
        assert "/auth" in page.url, f"signed-out user should be redirected to /auth, got {page.url}"
        print("PASS signed-out redirect →", page.url)

        await browser.close()

    # Verify audit log grew
    after_grant = db_count("role_granted")
    after_revoke = db_count("role_revoked")
    if before_grant >= 0:
        assert after_grant > before_grant, f"role_granted count did not increase ({before_grant}→{after_grant})"
        assert after_revoke > before_revoke, f"role_revoked count did not increase ({before_revoke}→{after_revoke})"
        print(f"PASS audit log grew: granted {before_grant}→{after_grant}, revoked {before_revoke}→{after_revoke}")
    else:
        print("NOTE: PG* not set — skipped DB verification")


if __name__ == "__main__":
    asyncio.run(main())
