# End-to-end auth tests

Python + Playwright scripts covering:

- `test_login.py` — successful sign-in redirects to `/admin`.
- `test_reset_password.py` — forgot-password flow shows the success confirmation.
- `test_rate_limit.py` — the 6th failed attempt returns 429 and surfaces the retry hint; the block survives a page refresh.

## Prerequisites

- The dev server must be running on `http://localhost:8080`.
- `TEST_USER` / `TEST_PASS` env vars set to a real editor account for the login test.

## Run

```bash
# All tests
python3 e2e/run_all.py

# Individual
python3 e2e/test_login.py
python3 e2e/test_reset_password.py
python3 e2e/test_rate_limit.py
```

Screenshots are written next to each script under `e2e/screenshots/`.
