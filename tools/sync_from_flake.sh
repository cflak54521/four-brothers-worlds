#!/bin/bash
# © 2026 Isaac Flake. All Rights Reserved.
# Copies the 4 Brothers Worlds games (V1-V4) and the shared files they need from a clone of the Flake Games repo
# (TheDothOfYak/Dya-Akara-mbarutatu.3) into this site, so the site plays the newest versions.
#   bash tools/sync_from_flake.sh /path/to/Dya-Akara-mbarutatu.3
set -e
SRC=${1:?path to the Flake Games clone}
cd "$(dirname "$0")/.."
mkdir -p js/core js/flake
cp "$SRC/js/core/broadcast.js" js/core/
# this site has no accounts: no cloud settings, so the games save in the browser (playing together still works by room code)
cat > js/config.js <<'JS'
// © 2026 Isaac Flake. All Rights Reserved.
// This site has no accounts: games save in the browser only.
window.DYA_CONFIG = window.DYA_CONFIG || {};
JS
for f in account mobile fbw_touch lutut_pixels; do cp "$SRC/js/flake/$f.js" js/flake/; done
# this site has no Flake Games sign-in page: let everyone play as a guest (saves stay in the browser)
cat >> js/flake/account.js <<'JS'

/* This site: no sign-in here, so the games never send you away to sign in */
if (window.FLAKE) window.FLAKE.gate = function () { return Promise.resolve(window.FLAKE.session ? window.FLAKE.session() : null); };
JS
for v in four-brothers-world four-brothers-world-v2 four-brothers-world-v3 four-brothers-world-v4; do
  mkdir -p "$v"; (cd "$SRC/$v" && tar --exclude=./art-wip --exclude=./CLAUDE.md -cf - .) | (cd "$v" && tar -xf -)
done
# fresh copies: version tags on the site's own files and on the Play links, so browsers never use an old copy
ha=$(sha256sum js/flake/account.js | cut -c1-10); hc=$(sha256sum js/config.js | cut -c1-10)
for v in four-brothers-world four-brothers-world-v2 four-brothers-world-v3 four-brothers-world-v4; do
  sed -i -E "s#\.\./js/config\.js(\?v=[0-9a-f]+)?\"#../js/config.js?v=$hc\"#; s#\.\./js/flake/account\.js(\?v=[0-9a-f]+)?\"#../js/flake/account.js?v=$ha\"#" "$v/index.html"
done
stamp=$(date +%s)
sed -i -E "s#(href=\"four-brothers-world(-v[0-9])?/index\.html)(\?s=[0-9]+)?\"#\1?s=$stamp\"#g" index.html
echo "synced from $SRC"
