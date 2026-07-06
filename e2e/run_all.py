"""Run all e2e auth tests sequentially."""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
TESTS = [
    "test_login.py",
    "test_reset_password.py",
    "test_rate_limit.py",
    "test_sitemap_robots.py",
    "test_media_proxy.py",
    "test_media_stability.py",
    "test_cms_public_sync.py",
    "test_cms_content_previews.py",
    "test_perf_budget.py",
    "test_rbac_flow.py",
    "test_home_reorder.py",
]

failed = []
for t in TESTS:
    print(f"\n=== {t} ===")
    r = subprocess.run([sys.executable, str(HERE / t)])
    if r.returncode != 0:
        failed.append(t)

if failed:
    print("\nFAILED:", ", ".join(failed))
    sys.exit(1)
print("\nAll e2e auth tests passed.")
