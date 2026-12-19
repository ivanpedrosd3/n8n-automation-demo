# Acceptance checklist and evidence
Validated source: ed70a0a — [CI 50487352215](https://github.com/ivanpedrosd3/n8n-automation-demo/actions/runs/50487352215), succeeded 19 Dec 2026.

| Criterion | Evidence/status |
|---|---|
| A1 real webhook validation/routing | passed: actual n8n webhook and MySQL lead |
| A2 replay and conflict, concurrency | passed: HTTP, MySQL concurrent ingest and workflow |
| A3 actual scheduler/follow-up | passed: actual n8n scheduled processing |
| A4 failure/retry and fencing | passed: domain/HTTP/MySQL, transient recovery and permanent terminal failure through n8n |
| A5 restart persistence | passed: actual API/mock/database restart and persisted lead/job IDs |
| A6 screenshot live monitor | passed: [real screenshot](screenshots/dashboard.png), visually reviewed, no secrets |
| A7 reproducible install | passed: clean npm ci, lint/build, 7 Node tests, SQL integration, zero npm vulnerabilities, n8n import/publish and Docker smoke |
| A8 synthetic providers | passed: source review, MOCK labels; no Meta credentials used |
| A9 docs/MIT | bilingual README, API, specification, threat model, MIT, screenshot and release record |

The release documentation commit only updates Markdown and adds the verified screenshot. Executable sources are identical to the validated commit. No production deployment; no real WhatsApp delivery. No Docker OS/n8n vulnerability scan or full accessibility certification claimed.
