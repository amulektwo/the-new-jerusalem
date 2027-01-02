#!/usr/bin/env bash
# Writes SHA256SUMS over every file in this design folder except itself.
set -euo pipefail
cd "$(dirname "$0")/.."
find . -type f ! -path ./SHA256SUMS ! -path '*/__pycache__/*' -printf '%P\0' | LC_ALL=C sort -z | xargs -0 sha256sum > SHA256SUMS
echo "$(wc -l < SHA256SUMS) files"
