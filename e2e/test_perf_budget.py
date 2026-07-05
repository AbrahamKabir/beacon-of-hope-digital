"""CI perf budget: fail if key CMS/preview routes regress in load time.

Measures wall-clock HTTP response time (server-render + payload) for a set
of routes and asserts each stays under its budget. Budgets are intentionally
generous for sandbox variance; tighten in CI when you have baselines.

Env overrides:
  PERF_BASE       — base URL (default http://localhost:8080)
  PERF_SAMPLES    — samples per route (default 5, uses median)
  PERF_BUDGET_MS  — global override, applies to every route if set
"""
import os, sys, time, statistics
import urllib.request

BASE = os.environ.get("PERF_BASE", "http://localhost:8080")
SAMPLES = int(os.environ.get("PERF_SAMPLES", "5"))
GLOBAL = os.environ.get("PERF_BUDGET_MS")

# path -> budget in ms (median). Public routes are strictest.
ROUTES = {
    "/": 1500,
    "/our-work": 1500,
    "/news": 1500,
    "/our-story": 1500,
    "/sitemap.xml": 800,
    "/robots.txt": 400,
    "/api/public/media/definitely-missing.png": 800,  # 404 path
}


def timed_get(url):
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(url, timeout=15) as r:
            r.read()
            status = r.status
    except urllib.error.HTTPError as e:  # 404s still measured
        status = e.code
        e.read()
    return status, (time.perf_counter() - t0) * 1000


def main():
    print(f"perf budget @ {BASE} — {SAMPLES} samples per route")
    failures = []
    for path, budget in ROUTES.items():
        if GLOBAL:
            budget = float(GLOBAL)
        # Warm up once (cold worker) then take samples.
        timed_get(f"{BASE}{path}")
        samples = []
        last_status = None
        for _ in range(SAMPLES):
            s, ms = timed_get(f"{BASE}{path}")
            samples.append(ms)
            last_status = s
        med = statistics.median(samples)
        p95 = max(samples)
        marker = "OK " if med <= budget else "FAIL"
        print(f"  [{marker}] {path:<48} status={last_status} med={med:6.1f}ms p95={p95:6.1f}ms budget={budget}ms")
        if med > budget:
            failures.append((path, med, budget))

    if failures:
        print("\nBUDGET EXCEEDED:")
        for p, m, b in failures:
            print(f"  {p}: median {m:.1f}ms > budget {b}ms")
        sys.exit(1)
    print("\nAll routes within perf budget.")


if __name__ == "__main__":
    main()
