#!/bin/bash
# © 2026 Isaac Flake. All Rights Reserved.
# Copies the 4 Brothers Worlds games (V1-V4) and the shared files they need from a clone of the Flake Games repo
# (TheDothOfYak/Dya-Akara-mbarutatu.3) into this site, so the site plays the newest versions.
#   bash tools/sync_from_flake.sh /path/to/Dya-Akara-mbarutatu.3
set -e
SRC=${1:?path to the Flake Games clone}
cd "$(dirname "$0")/.."
mkdir -p js/core js/flake
cp "$SRC/js/config.js" js/; cp "$SRC/js/core/broadcast.js" js/core/
for f in account mobile fbw_touch lutut_pixels; do cp "$SRC/js/flake/$f.js" js/flake/; done
for v in four-brothers-world four-brothers-world-v2 four-brothers-world-v3 four-brothers-world-v4; do
  mkdir -p "$v"; (cd "$SRC/$v" && tar --exclude=./art-wip --exclude=./CLAUDE.md -cf - .) | (cd "$v" && tar -xf -)
done
echo "synced from $SRC"
