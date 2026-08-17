#!/usr/bin/env bash
# ============================================================
#  Ultimate Head Football — nisës për macOS / Linux
#  Ngre një server lokal dhe hap lojën në shfletues.
# ============================================================

PORT=8123
cd "$(dirname "$0")" || exit 1

echo ""
echo "  ULTIMATE HEAD FOOTBALL"
echo "  Duke nisur serverin lokal në portin $PORT ..."
echo ""

open_browser() {
  sleep 1
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "http://localhost:$PORT/index.html"
  elif command -v open >/dev/null 2>&1; then open "http://localhost:$PORT/index.html"
  fi
}

if command -v python3 >/dev/null 2>&1; then
  open_browser &
  python3 -m http.server "$PORT"
elif command -v npx >/dev/null 2>&1; then
  open_browser &
  npx --yes http-server -p "$PORT" -c-1
else
  echo "  [X] Nuk u gjet as Python 3 as Node.js."
  echo "      Instalo njërin prej tyre dhe provo sërish."
  exit 1
fi
