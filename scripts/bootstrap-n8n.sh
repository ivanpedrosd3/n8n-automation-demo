#!/bin/sh
set -eu
# Run once for a fresh demo volume. Import and publish using n8n's server CLI.
docker compose up -d n8n
# n8n 3.x initializes its active encryption key on server startup.
i=0
until docker compose exec -T n8n node -e 'fetch("http://127.0.0.1:5678/healthz/readiness").then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))'; do
  i=$((i+1))
  if [ "$i" -ge 60 ]; then echo "n8n did not become ready"; exit 1; fi
  sleep 2
done
docker compose stop n8n
docker compose run -T --rm --no-deps n8n import:credentials --input=/dev/stdin < .local/credentials.json
docker compose run --rm --no-deps n8n import:workflow --input=/workflows/lead-intake.json
docker compose run --rm --no-deps n8n import:workflow --input=/workflows/follow-up.json
docker compose run --rm --no-deps n8n publish:workflow --id=LeadIntakeDemo01
docker compose run --rm --no-deps n8n publish:workflow --id=LeadDispatch0001
docker compose up -d n8n
