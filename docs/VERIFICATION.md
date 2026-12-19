# Validation record — 2026-12-19

## Final validated source
Commit ed70a0a, [CI run 50487352215](https://github.com/ivanpedrosd3/n8n-automation-demo/actions/runs/50487352215): **success**.
- Clean install, lint, syntax/workflow JSON build, seven Node unit/HTTP tests, npm audit zero vulnerabilities.
- Actual MySQL integration: concurrent atomic ingest, conflicting replay, lease fencing, terminal retry.
- Actual n8n 3.6.8 import and published workflow execution: authenticated webhook, deduplication, routing, scheduled follow-up, transient retry and permanent failure.
- Lead and job persistence verified after API, mock and database restart.
- [Dashboard screenshot](screenshots/dashboard.png) from pipeline artifact, reviewed visually: synthetic leads, message queue and counts, no credentials.
- Local Docker daemon inaccessible to Codex; runtime verification was done in GitHub Actions' isolated runner, not the Mac.
- No real WhatsApp service, credentials or recipients. npm audit covers project dependencies, not container OS/n8n.
- Release documentation-only commit preserves the exact executable source tested by CI; no additional code change.

## History
Initial offline clean install failed; online clean install succeeded, 170 packages. Initial CI 50486700128 passed MySQL but n8n import failed because no active encryption key existed. Commit 2526152 initialized a server instance first; CI 50486939469 passed. Commit e3efc59 added explicit persistence and permanent failure checks; CI 50487063530 passed. Commit ed70a0a improved table readability and restored fixture scheduling; CI 50487352215 passed.
