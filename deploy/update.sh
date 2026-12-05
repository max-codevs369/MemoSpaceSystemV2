#!/usr/bin/env bash
set -euo pipefail
cd /opt/memospace/app
sudo -u memospace git pull --ff-only
sudo -u memospace /opt/memospace/venv/bin/pip install -q -r requirements.txt
sudo systemctl restart memospace
sleep 2
curl -fsS -o /dev/null -w "memospace %{http_code}\n" -H "Host: memospace.mibersduoanam.my.id" http://127.0.0.1:8095/onboarding
