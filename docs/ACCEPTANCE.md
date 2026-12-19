# Acceptance checklist and evidence
Candidate status (19 Dec 2026). Further evidence must be recorded after the corrected pipeline completes.

| Criterion | Evidence/status |
|---|---|
| A1 real webhook validation/routing | pending corrected n8n integration |
| A2 replay and conflict, concurrency | local HTTP + MySQL integration passed (run 50486700128) |
| A3 actual scheduler/follow-up | pending corrected n8n integration |
| A4 failure/retentativa and fencing | domain/HTTP/MySQL passed; full workflow pending |
| A5 restart persistence | persistent volume configured; explicit restart check pending |
| A6 screenshot live monitor | pending |
| A7 reproducible install | online clean local npm ci; lint/build/7 tests, zero npm vulnerabilities; remote MySQL passed; n8n import initially failed, corrected run 50486939469 ongoing |
| A8 synthetic providers | source review, MOCK labels; no Meta credentials used |
| A9 docs/MIT | EN/PT READMEs, API, architecture/spec, threat model and release checklist present; final CI/screenshot/release pending |

Publication checklist: clean staged diff, inspect secrets and original provenance; ensure CI green, inspect screenshot and verify real data, verify no public backend/deploy, update status/README, create tagged initial release only after all required criteria, then proceed to next project.
