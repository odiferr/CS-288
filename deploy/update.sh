#!/usr/bin/env bash
# Pull the latest version from git and restart the service.
set -euo pipefail
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
git -C "$REPO_DIR" pull --ff-only
sudo systemctl restart cs288.service
sleep 2
systemctl is-active cs288.service
