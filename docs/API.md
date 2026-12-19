# HTTP contract (local MOCK)
Content-Type application/json. Authenticated writes and n8n webhook require x-demo-key from generated .env; never transmit it outside the local environment.

- POST http://127.0.0.1:5678/webhook/lead-intake : JSON `{"eventId":"example-1","leadId":"lead-1","name":"Fictional Studio","subject":"Sales quote","channel":"whatsapp","scenario":"normal"}`. n8n returns the last HTTP node response; transport error semantics may differ from underlying API; do not assume status preservation.
- POST /api/events (API port 3005): 202 accepted, 200 identical replay, 409 conflicting key, 400 invalid schema, 401 missing key, 503 transient failure. scenario normal/transient/permanent (default normal); subject classifies sales/support/other.
- POST /api/dispatch: bounded batch (10); returns {processed}; triggered by n8n schedule. Jobs due after 0/60 seconds. No credentials to real external services.
- GET /api/dashboard: read-only mode, leads, jobs, attempts, counts. GET /health: basic liveness. No real PII.
- Mock-only /enrichment/:id and /v1/messages: fixed destination derived from fictional lead ID, idempotency key and attempt metadata; 503 first attempt for transient and 422 permanent failures.
