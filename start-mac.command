#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Download the LTS version from https://nodejs.org"
  open "https://nodejs.org"
  read -n 1
  exit 1
fi
node server.js --open
