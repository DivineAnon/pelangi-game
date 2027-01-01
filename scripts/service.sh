#!/bin/bash
# Keeps the public site running on this Mac without a terminal: launchd starts it at login and again after a crash.
#   scripts/service.sh install   copies the finished build (apps/web/out-public, apps/api/dist) and (re)starts all services
#   scripts/service.sh status | stop
# It does not build and does not migrate the database. Do both first.
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.orbstack/bin:/usr/bin:/bin:/usr/sbin:/sbin"
home="$HOME/Services/pelangi" # macOS keeps background services out of ~/Downloads
logs="$HOME/Library/Logs/pelangi"
agents="$HOME/Library/LaunchAgents"
domain="gui/$(id -u)"
names="api web tunnel"
label() { echo "id.petualanganpelangi.$1"; }

stop() {
  for n in $names; do launchctl bootout "$domain/$(label "$n")" 2>/dev/null || true; done
  for _ in $(seq 1 50); do
    launchctl list | grep -qE 'id\.petualanganpelangi\.(api|web|tunnel)$' || return 0
    sleep 0.2
  done
  echo 'Layanan lama belum berhenti.'; return 1
}

case "${1:-}" in
  run-api) # the database first: OrbStack does not start at login by itself
    container="${PELANGI_DB:-pelangi-db-1}"
    docker info >/dev/null 2>&1 || orbctl start || open -ga OrbStack
    for _ in $(seq 1 60); do docker info >/dev/null 2>&1 && break; sleep 1; done
    docker start "$container" >/dev/null
    for _ in $(seq 1 60); do docker exec "$container" pg_isready -q -U pelangi && break; sleep 1; done
    cd "$home/app/apps/api" && exec node --env-file=.env dist/apps/api/src/main.js ;;
  run-web) cd "$home/app" && PUBLIC_HOST="${PUBLIC_HOST:-pelangi.andrianus.web.id}" exec node node_modules/vite/bin/vite.js preview --config scripts/tunnel.vite.mjs ;;
  run-tunnel) exec cloudflared tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:3200 run pelangi ;;

  install)
    cd "$(dirname "$0")/.."
    for f in apps/web/out-public/index.html apps/api/dist/apps/api/src/main.js apps/api/.env; do [ -f "$f" ] || { echo "Belum ada: $f"; exit 1; }; done
    umask 077
    mkdir -p "$home" "$logs" "$agents"
    rm -rf "$home/app.new" && mkdir -p "$home/app.new/apps/api" "$home/app.new/apps/web"
    # -c: copies share their disk space with the originals
    cp -Rc node_modules packages scripts package.json "$home/app.new/"
    cp -Rc apps/api/dist apps/api/package.json apps/api/.env "$home/app.new/apps/api/"
    cp -Rc apps/web/out-public apps/web/package.json "$home/app.new/apps/web/"
    stop
    for port in 4000 3200; do ! lsof -tnP -iTCP:$port -sTCP:LISTEN >/dev/null || { echo "Port $port masih dipakai program lain. Hentikan dulu, lalu ulangi."; exit 1; }; done
    rm -rf "$home/app.old"; [ ! -d "$home/app" ] || mv "$home/app" "$home/app.old" # kept to go back to
    mv "$home/app.new" "$home/app"
    for n in $names; do
      cat > "$agents/$(label "$n").plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$(label "$n")</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$home/app/scripts/service.sh</string><string>run-$n</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$logs/$n.log</string>
  <key>StandardErrorPath</key><string>$logs/$n.log</string>
</dict></plist>
PLIST
      plutil -lint -s "$agents/$(label "$n").plist"
      launchctl bootstrap "$domain" "$agents/$(label "$n").plist"
    done
    echo "Terpasang. Log: $logs" ;;
  stop) stop; echo 'Berhenti sampai login berikutnya. Hapus berkas id.petualanganpelangi.{api,web,tunnel}.plist di ~/Library/LaunchAgents supaya tidak menyala lagi.' ;;
  status)
    for n in $names; do
      { launchctl print "$domain/$(label "$n")" 2>/dev/null || true; } | awk -v n="$n" '/^\tstate =/{s=$3" "$4} /^\tpid =/{p=$3} /^\truns =/{r=$3} END{print n": "(s?s"pid "p", dijalankan "r"x":"tidak terpasang")}'
    done ;;
  *) echo 'Pakai: scripts/service.sh install | status | stop'; exit 1 ;;
esac
