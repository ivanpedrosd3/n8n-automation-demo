# Validation record — 2026-12-19
Candidate; not a release.

- Workspace baseline and public repo list reviewed.
- Local lint, syntax/workflow JSON validation and seven Node unit/HTTP tests passed using the package versions already available in the prior local demo (copied ignored dependency directory; not a clean install).
- Offline fresh npm ci failed due to an uncached registry tarball; local npm audit and clean install not verified.
- Docker socket OrbStack permission denied in Codex. Compose, actual MySQL integration, n8n import/publish, scheduler and dashboard screenshot not yet executed. CI definition and reproducible validation script provided.
- No real WhatsApp service or credential used. No real recipient. No screenshot or CI pass claimed.
- Pending: successful clean install, dependency audit, Docker integration, screenshot review, source/historical secret scan, public repository and release.

## Follow-up
Online clean npm ci subsequently succeeded (170 packages installed, npm audit zero vulnerabilities), lint/build and all seven Node tests passed again. Compose config validated with generated local environment. Public candidate commit 7dbfbef, CI 50486700128: MySQL integration passed; n8n import failed with "No active encryption key found". Commit 2526152 corrects bootstrap to initialize n8n via a real server start/readiness before importing credentials. Corrected CI 50486939469 is in progress; release remains blocked.

Corrected run 50486939469 succeeded in 3m25s (clean install, audits, MySQL test, n8n webhook and scheduled follow-up/retries, screenshot). Screenshot visually reviewed; table wrapping improvement planned.
