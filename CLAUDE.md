© 2026 Isaac Flake. All Rights Reserved.

# The 4 Brothers Worlds site

- START HERE in a new chat: `notes/handoff-2026-12-29.md` on the branch `wip/batch2-bag` (where everything stands; the game is being changed into a monster hunting game).
  All of Caleb's answers: `notes/handoff-2026-12-21.md` (BOX n). `notes/surprises.md` holds surprises: never tell him.

- Caleb's own site (account cflak54521), its own thing now, separate from Flake Games, Isaac and McKay (Caleb, 2026-12-03).
  Put no person's name on the pages. Don't add links to, or accounts/services from, the Flake Games sites.
- The games live here (`four-brothers-world*/`); work on them here. `tools/standalone.py` keeps game pages free of outside accounts,
  admin messages, studio names and outside links. `tools/sync_from_flake.sh <clone>` (pull newer games from the Flake Games repo)
  is only used if Caleb asks for it; it runs standalone.py afterwards. WARNING: it would overwrite Stalagmere's own changes in
  four-brothers-world-v4/ (below), so never run it on V4 without carrying them over.
- V4 here is Stalagmere (Caleb 2026-12-03): Rock World only, rock heroes only (old heroes still load), no town portal, Field Guide
  shows Rock World. Site-only files in four-brothers-world-v4/: `v4load.js` (loading screens + the painted scene, V4Load),
  `v4site.js` (name, title menu over the in-game-style town, stone menu panels, rock-only, loading hooks: V4Site.wire is called
  by main.js just before boot), `v4sky.js` (sky, sea, far cave walls, blue light from the ocean above, drips, wave sound, depth
  meter). Small edits for lag/look marked "(this site)" in index.html, v3s37/v3s40/v3s41/v3s52/v3s57/v3s59/v3s60.
  Settings > Performance has 'Moss and cave decorations' and 'Water' (Performance mode sets them fast); resolution defaults to Medium.
- No accounts: games save in the browser (no js/config.js, so the games' cloud saves are off); multiplayer by room code (PeerJS).
- Keep the existing copyright lines (`© 2026 Isaac Flake. All Rights Reserved.`) as they are; new files get the same line. Never rewrite or delete git history.
- PERMANENT (Caleb 2026-12-03): ask a lot more questions about every small thing (looks, sizes, timings, names, what happens when), before and while building; re-ask anything left unanswered. Send previews before art changes. (Caleb said it again 2026-12-12: "permanently ask more questions".)
  NEVER stop asking (Caleb 2026-12-17: "dont ever stop asking questions i should come back and have multiple questions queued up"):
  keep working on sensible guesses, but always end with several questions waiting for him (and re-ask unanswered ones).
  Ask them with the question boxes (AskUserQuestion), not typed out in the reply (Caleb 2026-12-17).
  TENS of questions (Caleb 2026-12-18: "ask questions about every single thing i shouldnt need to tell you have tens of
  questions"): several boxes of up to 8, about everything (looks, motion, trails, sounds, numbers, other systems), not just the current thing.
  Clarify everything before making anything live, and even when something seems fine ask if he wants it differently (2026-12-18).
  Ask while it is still only an IDEA, before building it or showing a picture, not just afterwards; never a single question, always many,
  and again before anything goes live (Caleb 2026-12-25: "ask more dang questions ... consistantly").
  Pass nothing by without asking whether it should be changed; keep several full boxes lined up, one right after the other, even while
  one is still open (Caleb 2026-12-26: "ask more questions, dont pass anything without asking me if there should be changes made,
  constantly ask them and also build up questions even if one is still active").
