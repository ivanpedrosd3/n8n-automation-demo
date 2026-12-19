#!/bin/sh
set -eu
# Run once for a fresh demo volume. Import and publish using n8n's server CLI.
docker compose stop n8n
docker compose run -T --rm --no-deps n8n import:credentials --input=/dev/stdin < .local/credentials.json
docker compose run --rm --no-deps n8n import:workflow --input=/workflows/lead-intake.json
docker compose run --rm --no-deps n8n import:workflow --input=/workflows/follow-up.json
docker compose run --rm --no-deps n8n publish:workflow --id=LeadIntakeDemo01
docker compose run --rm --no-deps n8n publish:workflow --id=LeadDispatch0001
docker compose up -d n8n
