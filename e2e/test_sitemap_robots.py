"""E2E: sitemap.xml and robots.txt generation + admin exclusions."""
import asyncio, os, re, sys
import urllib.request
from pathlib import Path

BASE = os.environ.get("BASE_URL", "http://localhost:8080")


def fetch(path: str) -> tuple[int, str, dict]:
    req = urllib.request.Request(f"{BASE}{path}")
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.status, r.read().decode("utf-8", errors="replace"), dict(r.headers)


def main():
    failures = []

    # --- robots.txt ---
    status, body, headers = fetch("/robots.txt")
    assert status == 200, f"robots.txt status {status}"
    for needed in ["User-agent: *", "Disallow: /admin", "Disallow: /auth", "Disallow: /api/"]:
        if needed not in body:
            failures.append(f"robots.txt missing: {needed!r}")
    # Must NOT accidentally block the whole site.
    if re.search(r"^\s*Disallow:\s*/\s*$", body, re.MULTILINE):
        failures.append("robots.txt blocks entire site with 'Disallow: /'")
    print("robots.txt OK")

    # --- sitemap.xml ---
    status, body, headers = fetch("/sitemap.xml")
    assert status == 200, f"sitemap.xml status {status}"
    ct = headers.get("Content-Type", "") or headers.get("content-type", "")
    assert "xml" in ct.lower(), f"sitemap.xml content-type not xml: {ct}"
    assert "<urlset" in body and "</urlset>" in body, "sitemap.xml missing <urlset>"

    # Extract loc entries.
    locs = re.findall(r"<loc>([^<]*)</loc>", body)
    assert locs, "sitemap.xml has no <loc> entries"
    paths = [l.replace(BASE, "") or "/" for l in locs]

    # Expected public routes present.
    for expected in ["/", "/our-story", "/our-work", "/news", "/transparency", "/volunteer", "/donate", "/contact"]:
        if expected not in paths:
            failures.append(f"sitemap missing public route {expected}")

    # Admin / auth / api routes must be EXCLUDED.
    forbidden = ["/admin", "/auth", "/reset-password", "/api", "/_authenticated"]
    for p in paths:
        for f in forbidden:
            if p == f or p.startswith(f + "/"):
                failures.append(f"sitemap leaks non-public route: {p}")

    print(f"sitemap.xml OK — {len(paths)} URLs, admin/auth excluded")

    # --- stability across refreshes: same URL set on second fetch ---
    _, body2, _ = fetch("/sitemap.xml")
    locs2 = re.findall(r"<loc>([^<]*)</loc>", body2)
    if set(locs) != set(locs2):
        failures.append("sitemap.xml URL set changed between refreshes")
    else:
        print("sitemap.xml stable across refreshes")

    if failures:
        print("\nFAILED:")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("\nPASS sitemap + robots + admin exclusions")


if __name__ == "__main__":
    main()
