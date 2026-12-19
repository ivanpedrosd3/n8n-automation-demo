# Lead Operations — specification (SDD)
Business case: a fictional services company receives inbound sales/support requests; classify and route leads, maintain traceability and schedule a follow-up without real contact.

## Functional scope
Ingest webhook events with stable event and lead IDs; schema validation, whitespace normalization, classify sales/support/other, call an independent mock enrichment API; upsert lead and queue initial WhatsApp acknowledgement plus later follow-up; deduplicate events and reject conflicting replays. Scheduler drives queued actions through bounded retries, persistent lease, dead state and audit. Mock provider implements WhatsApp Cloud API-shaped contract and idempotency; no real Meta requests. n8n receives webhook and invokes the ingest API; separate schedule trigger dispatches due work. Export JSON workflows with credentials configured by local setup; import and activate through documented CLI/editor. Monitor lead, routing, queue and attempt history in local dashboard. No external network required after setup.

## Architecture
n8n webhook -> HTTP POST Node API -> enrichment mock -> atomic MySQL lead/event/jobs transaction.
n8n schedule -> Node dispatcher claims due jobs -> WhatsApp-shaped mock API -> attempt/state update.
Dashboard -> read-only API; localhost only. MySQL is business DB, n8n keeps its own SQLite state.

## Model
lead(id, name, channel, category, route, updated_at); event(id, hash, lead_id); job(id, kind, lead_id, state, attempts, due_at, lease_until, lease_token, payload); attempt(job_id, attempt, result, created_at); provider_receipt(idempotency_key, message_id). FK and unique event/job constraints. UTC. Jobs pending/running/sent/dead; lease recovery with fencing token; exponential backoff, three attempts, terminal dead. Mock uses stable key; no claim of exactly-once Meta delivery.

## Contracts
POST /api/events {eventId,leadId,name,subject,channel:"whatsapp",scenario?} => accepted/replay; 400 malformed / 409 conflict. POST /api/dispatch (credentials) => processed count; GET /api/dashboard => read model. Mock GET /enrichment/:leadId; POST /v1/messages WhatsApp-shaped payload with idempotency key; failure injection only mock scenarios. HTTP timeouts; strict payloads; no user-provided URLs or real numbers.

## Acceptance
A1 valid normalized event through actual n8n webhook; routing/upsert + two persisted jobs. A2 exact replay deduped and conflict rejected, including concurrency. A3 schedule workflow actually dispatches; follow-up due in future. A4 transient errors retry and succeed; permanent failure terminal; expired lease recoverable with fencing. A5 restart retains DB records. A6 local monitor real data and screenshot; no credentials in image/logs. A7 clean Docker Compose init + import/publish, smoke and integration/tests; lint, dependency audit and CI. A8 no network providers or commercial credentials; mock visibly labeled. A9 bilingual README, docs/API/runbook, license, screenshot and verified release.

## Security
Loopback ports, protected editor account, internal service network, generated secrets for DB and authenticated writes; no external calls; parameterized SQL; input size limits; sanitized logs; no personal data; synthetic lead IDs. No unrestricted tool/URL injection. Local demo only; public hosting would require hardened auth, rate limits, TLS, secret rotation, monitoring and retention policy. n8n external software has separate license from original MIT source.

## Delivery increments
1 schema/domain/contract + tests; 2 persistent repo/worker + fault tests; 3 n8n import and scheduled execution; 4 dashboard, docs and CI; 5 evidence/gate, public release.
