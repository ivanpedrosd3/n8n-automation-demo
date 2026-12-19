# n8n Automation Demo — Lead Operations
**Validated portfolio demo · MOCK only · not a production service.**

A fictional service company receives commercial and support requests, enriches and routes leads, and schedules acknowledgements and follow-ups. n8n coordinates ingestion and a scheduled dispatcher; a Node.js API handles validation and persistent MySQL transactions. WhatsApp Cloud API-shaped messages go to a local mock, never Meta or real recipients. The mock enrichment service is separate from the API.

## Architecture
```mermaid
flowchart LR
  A[Webhook caller] --> N[n8n intake]
  N --> API[Lead API]
  API --> M[Mock enrichment]
  API --> DB[(MySQL)]
  S[n8n schedule] --> API
  API --> W[WhatsApp-shaped mock]
  W --> DB
  DB --> UI[Read-only live monitor]
```

## Prerequisites and run
Node 26.5.0, npm, Docker Compose v2. First start downloads public dependencies and images. No paid services or external credentials.
```sh
npm ci --ignore-scripts
npm run setup
docker compose up -d --build api
./scripts/bootstrap-n8n.sh
```
Open http://127.0.0.1:5678 for n8n (create a local owner account) and http://127.0.0.1:3005 for the dashboard. Bootstrap is designed for a fresh project volume; do not repeat it on an instance with unrelated workflows. It imports two workflow JSON files and the generated header credential, then publishes both. If the CLI requires an owner first, start n8n, complete local owner setup, stop it and retry bootstrap. Credentials and .env are ignored and must never be shared.

```sh
node --env-file=.env scripts/smoke.js
```
This posts synthetic input to the n8n webhook, checks authentication and duplicates, then waits for acknowledgement and follow-up (60s delay, scheduled every 10s), including transient error retry. The monitor lists actual persisted records. See [API contract](docs/API.md) and [specification](docs/SPEC.md).

## Verification
`npm run lint && npm run build && npm test` checks syntax, workflow JSON, normalization, routing, mock provider boundary and HTTP flows. On a clean isolated Docker project run `./scripts/validate.sh`; this installs dependencies, audits, migrates/seeds, tests concurrent SQL behavior and actual n8n execution. Stop without deleting data with `docker compose down`. For a fresh disposable demo only, `docker compose down -v` deletes its local data. Never use it on unrelated stacks.

See [verification record](docs/VERIFICATION.md). [CI run 50487352215](https://github.com/ivanpedrosd3/n8n-automation-demo/actions/runs/50487352215) passed against source commit ed70a0a, including the real n8n workflows and database restart.

![Live dashboard captured in CI with synthetic records](docs/screenshots/dashboard.png)

## Limitations
No external WhatsApp credentials or live message delivery. Exactly-once delivery is not claimed for real providers. Local-only synthetic data; read-only dashboard without authentication must not be externally exposed. n8n itself is separate software under its own license; original project source is MIT. This is a portfolio demo, not a commissioned client project.

[Português](README.pt-BR.md)
