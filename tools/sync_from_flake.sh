#!/bin/bash
# © 2026 Isaac Flake. All Rights Reserved.
# Optional: copies newer 4 Brothers Worlds games (V1-V4) and the small helper files they need from a clone of the
# Flake Games repo, then makes them stand on their own (tools/standalone.py). The site does not need this to run.
#   bash tools/sync_from_flake.sh /path/to/that/clone
set -e
SRC=${1:?path to the clone}
cd "$(dirname "$0")/.."
mkdir -p js/lib
for f in mobile fbw_touch lutut_pixels; do cp "$SRC/js/flake/$f.js" js/lib/; done
for v in four-brothers-world four-brothers-world-v2 four-brothers-world-v3 four-brothers-world-v4; do
  mkdir -p "$v"; (cd "$SRC/$v" && tar --exclude=./art-wip --exclude=./CLAUDE.md -cf - .) | (cd "$v" && tar -xf -)
done
python3 tools/standalone.py
# fresh copies: a version tag on the Play links, so browsers never use an old copy of a game page
stamp=$(date +%s)
sed -i -E "s#(href=\"four-brothers-world(-v[0-9])?/index\.html)(\?s=[0-9]+)?\"#\1?s=$stamp\"#g" index.html
echo "synced from $SRC"
