#!/usr/bin/env bash
# Install and start CS288 Quest on a Raspberry Pi (or any Debian/Ubuntu machine) that is on your Tailscale network.
#   git clone https://github.com/odiferr/CS-288.git && bash CS-288/deploy/pi-setup.sh
# Safe to run again: it keeps your password, refreshes packages and the service, and restarts it.
#   --verify   also run the long content verifier (checks every exercise and answer key on THIS cpu; takes 10+ minutes on a Pi)
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="$REPO_DIR/app"
PORT="${PORT:-3000}"
ENV_DIR="$HOME/.config/cs288"
ENV_FILE="$ENV_DIR/env"
VERIFY=0; [[ "${1:-}" == "--verify" ]] && VERIFY=1

say() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

[[ -f "$APP/server.js" ]] || die "run this from a checkout of the repository (app/server.js not found next to deploy/)"
command -v tailscale >/dev/null || die "tailscale is not installed. Install it first: https://tailscale.com/download"
tailscale ip -4 >/dev/null 2>&1 || die "tailscale is installed but not connected. Run: sudo tailscale up"

say "Installing packages (needs sudo)"
sudo apt-get update -y
sudo apt-get install -y bubblewrap gcc make gdb valgrind openmpi-bin libopenmpi-dev curl python3 python3-bs4 git nodejs
node_major="$(node -p 'process.versions.node.split(".")[0]')"
(( node_major >= 18 )) || die "Node $(node -v) is too old; this needs Node 18 or newer (see https://github.com/nodesource/distributions)"

say "Checking that the sandbox works on this kernel"
if ! bwrap --unshare-all --ro-bind / / --dev /dev true 2>/tmp/cs288-bwrap.err; then
  cat /tmp/cs288-bwrap.err >&2
  die "bubblewrap cannot create a sandbox here. On Ubuntu 23.10+ run:  sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0
(and make it permanent in /etc/sysctl.d/), then run this script again."
fi
echo "sandbox OK"

say "Writing $ENV_FILE"
mkdir -p "$ENV_DIR"
ts_json="$(tailscale status --json)"
short="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["HostName"])' <<<"$ts_json")"
dns="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))' <<<"$ts_json")"
ip="$(tailscale ip -4 | head -1)"
if [[ -f "$ENV_FILE" ]] && grep -q '^CS288_PASSWORD=' "$ENV_FILE"; then
  password="$(grep '^CS288_PASSWORD=' "$ENV_FILE" | cut -d= -f2-)"; new_pw=0
else
  password="$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-20)"; new_pw=1
fi
umask 077
cat > "$ENV_FILE" <<ENV
# CS288 Quest settings (read by the systemd service). Keep this file private.
HOST=tailscale
PORT=$PORT
CS288_ALLOWED_HOSTS=$short,$dns,$ip,localhost
CS288_PASSWORD=$password
# a Raspberry Pi is slower than a laptop: give every time limit twice as long
CS288_TIME_SCALE=2
ENV
chmod 600 "$ENV_FILE"

say "Running the platform self-test on this machine"
selftest_log="$HOME/cs288-selftest.log"
( cd "$APP" && node tools/selftest.js ) >"$selftest_log" 2>&1 || true
grep -E 'passed,' "$selftest_log" || true
if grep -q 'FAIL' "$selftest_log"; then
  printf '\n\033[33mThese checks failed on this machine (full log: %s):\033[0m\n' "$selftest_log"
  grep -A2 'FAIL' "$selftest_log" | cut -c1-300
  printf '\033[33mInstalling anyway. Failures on a Raspberry Pi usually mean an ARM difference (see the README), not a broken install.\033[0m\n'
fi

say "Installing the systemd service"
sudo tee /etc/systemd/system/cs288.service >/dev/null <<UNIT
[Unit]
Description=CS288 Quest (study site, listens on the Tailscale address only)
After=network-online.target tailscaled.service
Wants=network-online.target

[Service]
User=$USER
WorkingDirectory=$APP
EnvironmentFile=$ENV_FILE
ExecStart=$(command -v node) server.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable cs288.service >/dev/null
sudo systemctl restart cs288.service

say "Waiting for it to answer"
for _ in $(seq 1 40); do
  if curl -fsS -u "u:$password" "http://$ip:$PORT/api/health" 2>/dev/null | grep -q '"ok":true'; then up=1; break; fi
  sleep 1
done
[[ "${up:-0}" == 1 ]] || { sudo journalctl -u cs288 -n 20 --no-pager; die "the service did not come up; see the log above"; }

if (( VERIFY )); then
  say "Verifying every exercise and answer key on this CPU (long)"
  ( cd "$APP" && node tools/verify.js | tail -15; node tools/verify-bank.js | tail -8 ) || true
fi

cat <<DONE

  CS288 Quest is running.

    open     http://$short:$PORT      (from any device signed in to your tailnet)
    or       http://$ip:$PORT
    user     anything
    password $( ((new_pw)) && echo "$password   <- shown once; it is saved in $ENV_FILE" || echo "(unchanged, see $ENV_FILE)" )

  update later:   bash $REPO_DIR/deploy/update.sh
  logs:           journalctl -u cs288 -f
  stop:           sudo systemctl stop cs288

DONE
