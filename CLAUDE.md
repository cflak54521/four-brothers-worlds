© 2026 Isaac Flake. All Rights Reserved.

# The 4 Brothers Worlds site

- This repo is the public website for the game (Caleb's site, account cflak54521). Put no person's name on the site's pages (Caleb, 2026-12-03). The games themselves are built in the Flake Games repo
  (TheDothOfYak/Dya-Akara-mbarutatu.3, folders `four-brothers-world*/`; V4 notes in `four-brothers-world-v4/CLAUDE.md` there).
- After changing a game there, copy it here with `bash tools/sync_from_flake.sh <path to that clone>`, commit and push `main`.
- Every new file starts with `© <year> Isaac Flake. All Rights Reserved.` in its comment style. Never rewrite or delete git history.
- The rules from the game notes apply: ask lots of questions; send previews before art changes.
- The site has no accounts: `tools/sync_from_flake.sh` writes an empty `js/config.js` and makes `FLAKE.gate` let everyone in, so games save in the browser and never send you away to sign in.
