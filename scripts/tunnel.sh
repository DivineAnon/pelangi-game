#!/bin/sh
# Puts the production build and the API on one public address through the Cloudflare tunnel "pelangi".
# Needs the API on port 4000 (npm run db, npm run dev:api) and `cloudflared tunnel login` done once.
set -e
cd "$(dirname "$0")/.."
export PUBLIC_HOST="${PUBLIC_HOST:-pelangi.andrianus.web.id}"
curl -sf -m 5 http://localhost:4000/api/v1/health >/dev/null || { echo 'API belum berjalan: npm run dev:api'; exit 1; }
NEXT_PUBLIC_API_URL="https://$PUBLIC_HOST" npm run build
rm -rf apps/web/out-public && cp -R apps/web/out apps/web/out-public # its own copy: tests rebuild out/
npx vite preview --config scripts/tunnel.vite.mjs & web=$!
trap 'kill $web $tun 2>/dev/null' EXIT
trap 'exit 0' INT TERM
cloudflared tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:3200 run pelangi & tun=$!
wait $tun
