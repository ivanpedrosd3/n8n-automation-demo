# Threat model and operating limits
Scope: disposable local development stack with synthetic leads. Trust boundary: authenticated n8n workflow/editor and API; MySQL and mock provider on project network. Read-only monitor bound to loopback; users on the same machine may view synthetic records.

| Threat | Control | Verification |
|---|---|---|
| Unauthorized webhook/write | Generated shared header credential; constant-time comparison at API; n8n Header Auth | HTTP tests; real webhook smoke pending gate |
| Replay/conflicting payload | Unique event key and canonical hash; atomic lead/job transaction | Concurrent MySQL integration passed |
| SQL injection | zod strict bounded object; parameterized SQL | Input/HTTP tests |
| Lost provider response | Mock receipt keyed by job UUID; bounded lease and fenced update | MySQL unit/integration; provider is simulated |
| Duplicate execution | MySQL SKIP LOCKED, leases, attempts and fencing | MySQL integration passed |
| Credential exposure | Generated .env and credential import ignored, secrets not echoed, no external token; editor access local only | Staged files and git ignore inspected |
| Sensitive data | Synthetic input only; no phone numbers, no external endpoint accepted; log event IDs/state rather than request payload | Manual review |
| Browser XSS | Render text via textContent; no dynamic HTML | Source review |
| Provider failure | Timeout, retry/backoff, maximum three, terminal dead | Unit/HTTP and SQL tests; n8n smoke pending gate |
| Public exposure | Loopback binding; do not deploy a mutable public instance; no open webhook/monitor outside local computer | Compose configuration review |

Production gaps: TLS, role-based read dashboard access, rate limiting, request retention, backups/restore, rotating credential store, observability and real external provider requirements. Do not publish the stack as a production service. n8n external dependencies have their own licensing/security lifecycle. npm audit covers Node project dependencies, not Docker image OS or n8n dependencies.
