#!/bin/sh
set -eu
npm ci --ignore-scripts
npm audit --audit-level=low
npm run lint
npm run build
npm test
npm run setup
docker compose config --quiet
docker compose up -d --build api
docker compose run --rm --no-deps -v "$PWD/tests:/app/tests:ro" api node --test tests/mysql.integration.js
./scripts/bootstrap-n8n.sh
node --env-file=.env scripts/smoke.js
node --env-file=.env scripts/persistence.js
