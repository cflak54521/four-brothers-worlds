© 2026 Isaac Flake. All Rights Reserved.

## DO FIRST (Caleb 2026-12-17, for 2026-12-18), before the temple
DONE 2026-12-18 (on wip): hits follow the blade, trail under the blade and softer, old crescents off for this sword, idle held
up in front, ring after the wide swing, bolts toward the mouse then home, oval (long toward the mouse) with 3/5/8 swords,
throw a set 170 px toward the mouse.
1. Fix the sword sync (his words: "fix the sword sync"): check the held blade lines up with the swing/trail and the hits,
   and that other players in a room see the combo, throw, ghosts and parry.
2. Fix the projectile aiming: the homing void bolts, the throw and the ghost-sword circle should go where you aim.
3. Fix the sword lighting: the swing light is too bright, so you can't see the blade (tone the trail/glow down).
   Caleb's details: sync = the blade doesn't line up with the swing trail, hits land at the wrong moment, and the held
   sword sits wrong in the hand. Aiming = all three are off (homing bolts, throw, ghost-sword circle).
4. Charge attack: make the ghost swords' path an oval (not a circle), and space the swords slightly further apart.
   Answers: the oval is long toward the mouse and thin sideways; fewer swords with more space between them; the homing
   bolts fly toward the mouse first, then home in; the throw goes a set distance toward the mouse.


# Stalagmere: to-do list batch 2 (bag, crafting, menus): Caleb's answers and progress

Saved 2026-12-03. The list is the doc "V3 Quality of Life & Progression List" (Inventory and crafting, Menus).

## Caleb's answers
- Bag keys: Q quick-stack, R sort (while the bag is open); also buttons for sort and the rest, with their keys on them.
- Sort order: by type (tools/weapons, armour, blocks, ores/bars, food, other), then name.
- Stacks: blocks and ores 999, bars and materials 250.
- Trash: click the trash to get the last item back; rare items ask "Are you sure?" first.
- Gear sets: F1, F2, F3 switch between three sets of armour and trinkets.
- Crafting from chests: within 10 blocks, show how many come from chests.
- Pinned recipe: next to the hotbar.
- Craft queue: Craft 5 / max takes a moment each, small progress bar, keeps going if you walk away.
- Big menu: each key opens its own tab (E Bag, M Map, G Guide, O Settings), Tab = next tab, Esc closes.
- Crafting stays beside the bag; the Crafting tab shows the full recipe book.
- Menu sounds: soft stone clicks (pebble tick on hover, stone knock on click), with a volume slider.
- Menu animation: quick fade + small grow, 0.1 s.
- Character screen: inside the Bag tab (your rock wearing its gear, stats).
- Tooltips: main stats only (damage, defence, speed, mining), green/red against what you wear.
- Shops: the townsfolk who already trade get Buy/Sell tabs, "Sell junk", buy-back of the last 5.
- Junk: items you mark as junk (right-click > Mark as junk) AND plain blocks/minerals with no use.
- UI size: Small / Normal / Large / Huge, plus Auto (default).
- Pause menu: world name, time played, depth, bosses beaten, deepest you've been, deaths.
- Lock a bag slot: middle click (padlock in the corner).
- "New" mark: small yellow sparkle in the corner, gone when you point at the item.
- Search box: top right of the bag and every chest; non-matching things go dim.
- Chest names: click the chest window's title, type, Enter; shown when you hover the chest.
- Main menu world pictures: a little map of what you've explored.

## FIRST THING next session (Caleb 2026-12-03 18:11, before anything else)
1. Towns made of one small block thick (walls, floors and roofs of the hanging houses), not three (a whole big block).
2. A more compact inventory with more accessory (trinket) slots.
3. Redesign the armour.
Ask Caleb lots of questions about each first, and send previews.

## Water (Caleb 2026-12-03 23:07): more realistic, chunky pixels, all water, goes live with batch 2
- `four-brothers-world-v4/v4water.js` (on this branch): deeper = darker blue-green per small block, drifting murk,
  two layers of rippling light (caustics) and light rays near the top fading with depth, bubbles from deep water, sparkles
  on the surface, foam where streams land. Settings > Performance > Water: Simple turns it off.
- Caleb's changes (2026-12-04): rippling light stronger, more bubbles and floating specks, deep colour as is, water tinted
  per layer (Coral pink, Kelp green, Scald orange, Bone milky, Void purple), gentle wobble behind the water (off in Performance mode). Done; preview sent.
- Then (Caleb): tint as is; thin edges tinted too (also blocks that are part rock, part water); faint purple glow on Void
  water (drawn over the darkness); steam wisps off Scald water. Done. A few small blue squares remain where plants or
  falling streams sit in water.
- Then (Caleb 2026-12-04): the thin light lines looked like electricity -> soft wobbly light patches. Waterfalls: one
  continuous column with streaks sliding down (gaps between falling chunks filled), thin trickles drip, white churn +
  splash drops + mist where it lands, soft rushing sound within 25 blocks. Done; preview sent.
- Then: light wider and more majestic (bigger soft patches, broad swaying light shafts, reaching deeper); waterfall
  faster streaks, softer see-through edges, more foam and mist; rushing sound louder, heard within 40 blocks.
- Then (Caleb 2026-12-04 17:00): waterfalls only, not plain blue: shimmering pale crystal blue-white mixed with the
  layer's crystal colour, rainbow glints, a wide see-through veil (3 small blocks each side), streaks racing down,
  crystal dust falling with the water that glows in the dark and partly drifts off into the cave, a sparkling cloud
  where it lands, a soft glow round the fall. Done; preview sent.
- Then: less dust, wider veil (5 small blocks each side), less shimmer; no bands between rows.
- Big waterfalls (Caleb): only in the Hollow (the top rock layer; Stalagmere is the town in it). `v4falls.js`: 3-4 per
  new world from the seed, a Crystal Spring (`v4spring`) in a cave roof over a 26+ block drop, a pool with a Sinkhole
  (`v4sink`) under it; the spring pours forever (pauses if the pool is full), the sinkhole drains; v4water draws the full
  column while it pours (`meta.v4falls`, `f.pour`).
- Caleb: "mostly make the part that's not the surface look less bland".

## Part 2b (crafting): Caleb's answers (2026-12-03)
- Bag-only sort; quick-stack and "Put everything in" skip the hotbar; pressing F1 on set 1 saves it (as built).
- All of batch 2 goes live together, not part by part.
- Recipe book: only recipes you've discovered (once you've held any of its parts); the rest show as '???'.
- Where to get a missing part: the layer it comes from, and only for things you've seen (unknown sources '???').
- Pinned recipes beside the hotbar: up to 3.
- Craft time with Craft 5 / max: cheap things faster (blocks about 0.15 s each, tools and armour about 1 s each).
- 2026-12-08: pins in a small stone box left of the hotbar (gold when you can make one); queue bar above the hotbar;
  Craft max uses bag + chests. (Riddle hints were tried, then dropped: Caleb wants no riddles, just have/need numbers.)
- 2026-12-08 (after the first preview): the recipe list is an icon grid like Terraria; hover shows the tooltip (tags
  'Material' / 'Can be placed', stats, flavour line in italics) plus its parts; click to pick, the box under the grid
  has parts and Craft / x5 / Max / pin. Double-click a craftable icon makes one.
- Menus (2c): a row of stone tabs across the top; the game keeps running while the menu is open.
- 2026-12-08 (second preview): no '???' silhouettes, just a small line 'N recipes still to find'. Categories: four big
  icon tabs (word on hover) plus Everything: Building (Blocks, Platforms, Furniture, Light, Stations), Gear (Weapons,
  Tools, Armour, Trinkets), Supplies (Healing, Fishing, Other), Materials (Bars, Keys & other), each with 'All'.
  Less rigid look: chipped rounded corners, slots grow and bob on hover, icons sit on uneven pebbles, soft glow instead of
  hard borders. Caleb wants that soft look on EVERY menu (do it in 2c).
- 2026-12-08 (third preview): less realistic AND less cartoony, more pixelated: flat muted stone, stepped pixel corners
  (2-3 steps of 2px, each slot chipped a bit differently), 2px pixel outlines instead of glows (green = can make,
  gold = picked), no tilt, moves in 2px steps. Then: chunkier (4px corner steps) and darker. Caleb OK'd this look for every menu. Shared class `.v4px` + `cpOf()` in v4craft.js (reuse for every menu in 2c).

## Later (Caleb's order after batch 2)
- New creatures: 5 random ones per layer.
- More towns: one in each deep layer, more in the top layer, a floating one in the sea, abandoned ones to explore.
  Worlds must stay randomly generated.
- Sounds and music.

## Progress
- Part 2a (the bag) written in `four-brothers-world-v4/v4bag.js`, on branch `wip/batch2-bag`, being tested:
  sort (R/button), quick-stack (Q/button; Q still switches spells when no chest is near), "Put everything in" for chests,
  right-click splits plain stacks, middle-click locks, trash slot with undo and a warning for rare things, search boxes,
  bigger stacks, new-item sparkles, F1/F2/F3 gear sets.
- 2a tested headless: sort (locked slot stays), quick-stack into a chest, toolbar, padlock on the right slot, gear-set buttons.
  Layout fixed (crafting list no longer squeezed). Waiting for Caleb's OK on the preview before it goes to main.
- Part 2b (crafting) written in `four-brothers-world-v4/v4craft.js` (2026-12-08), tested headless: chests within 10 blocks
  ("N from chests" on parts), Craft / ×5 / Max, queue with bar above the hotbar (× stops it), recipe book (held a part
  = known, the rest '▸ N recipes not found yet'), icon grid with a picked-recipe box, Terraria-style tooltips,
  pins (📌, up to 3; click a pin to make one), "Used in" on tooltips.
- 2c started (2026-12-08), `four-brothers-world-v4/v4menus.js`. Caleb: crafting inside the bag, most of the screen clear like
  Terraria: bag top-left under the health bars, crafting under it, armour/trinkets/sets top-right (stats behind a Stats
  button), no dimming, walk and mine with it open, hotbar stays at the bottom (click its slots to move things).
  Pixel look on everything incl. the game screen; keep the rune frame but pixel/darker; pebble tick on hover, stone
  knock on click.
- 2026-12-08: bag smaller and see-through (about half), search/sort inside the bag box, side buttons hidden while open,
  stats (plus health, stamina, armour) when you point at your rock, clicking the world with a held item throws it.
  Crafting 'Near' line and 'Not yet' label hidden. Top buttons (Solo world, Full screen, Sound, Menu) move into the
  Esc menu (to do). Health: one big red diamond crystal left of the hotbar (`v4hud.js`), drains from the top and goes
  dark, stamina is a yellow ring around it, numbers on hover, white flash + tiny shake when hurt. Rock base health 100.
  Then: about 2x bigger (190 px), cut-diamond facets; rings inside-out stamina (yellow), air (white, only when losing air);
  mana is its own smaller blue diamond beside it (only with magic). Pinned recipes moved above the crystal.
  Then: heart inside that beats (faster when low); mana shifts blue-purple with a rune, orbiting sparkles, floats.
  Then: rings don't move (only the diamond beats/shakes), more detail (more facets, inner fire, rim light, outlined heart).
  Esc menu: buttons first, stats at the bottom; centred rune-frame panel, darker pixel style, game dimmed; pauses in solo.
  Only rupees stay on screen; Solo world / Full screen / Sound / Menu go into the Esc menu.
  Then (2026-12-08 23:25): heart removed (beating is enough), mana rune is a crescent moon, more mana sparkles (7).
  Esc menu buttons: Resume, Settings, Controls, Full screen, Sound, Save & quit; stats below: world, time played,
  depth, deepest, deaths. NO bosses in the stats.
  2026-12-09: Esc menu built (bigger panel, small centred buttons, no key hints, softer 2px corners, all other UI
  hidden while open, pauses solo). Crystals are now real little 3D gems (six sides) that slowly spin, strong light
  and shadow on the faces, a shadow under them; glint, fire, sparkles and red glow kept (Caleb: "i meant 3d").
  Gems then: diamond outline (points top and bottom), 14 sides, rough-cut uneven corners (Caleb: "not perfect", hand-carved
  feel), a little smaller. Rune corners slightly larger, darker.
  Tooltips compare (Caleb picked it next; style not answered, so: always on, green +n / red -n line under the stats;
  armour vs worn same slot, weapons vs the one in your hand; mining not compared since runes decide it).
  Gems: even rougher, bigger flat faces with dark/light edges (Caleb: "make the facets more obvious").
  Settings (`v4opts.js`): five tabs (Game, Controls, Video, Sound, Performance), wider, two columns; key rebinding
  already existed, now in Controls in two columns. Sound: Everything, Music, Sound effects, Menu clicks sliders + mute.
  Menu sounds: pebble tick on hover, stone knock on click (through the Menu clicks volume).
  2026-12-09 later: gems more faces + more pixelated (48 px drawn, bigger pixels). Settings: rock controls only, pixel
  stone switch checkboxes, sections as separate cards, tabs that look like real tabs joined to the panel (not yet previewed).
  2026-12-11: BATCH 2 IS LIVE (merged to main 775491c). Then: settings as parchment-like dark cards with a thin gold
  edge, one column; gems with more faces and 'less pure' (tinted faces, cloudy patches, dark flecks). On wip, not live yet.
  Then: settings cards are ancient scrolls; health gem 4x the pixels, fully even with many faces at full health and
  more chipped/cloudy as health drops; minimap top-right with a chipped pixel frame, a bit see-through (rupees moved
  top-left); hotbar slots see-through with no bar, selected slot gold outline and a bit bigger. Caleb: small fixes go
  live after each OK from now on.
  Then: gems set into a carved stone corner piece (bottom-left), mana in its own hollow to the right.
  UI size (Settings > Video): Auto (by screen size), Small 75%, Normal 100%, Large 130%, Huge 160%; scales everything
  on screen but the game world (CSS zoom on #ui and the minimap; tooltips/held item counter-scaled; layout math / Z).
  2026-12-11: LIVE again (main 74e5d5c): scrolls, gem, corner, minimap, hotbar, UI size (sizes a step smaller: Normal 85%).
  Main menu worlds (`v4worlds.js`): 160x100 picture of the game where you last stood (taken every ~25 s, on Esc and on
  leaving), last played, time played, deepest point per world; rock-world wording on the character/world screens.
  World/character windows: rune-frame stone window, each row a pixel-art boulder (chunky 5px pixels, grain, pebbles,
  layers, moss), small pixel stone buttons. Not live yet.
  ARMOUR PLAN (Caleb 2026-12-11): slots Head, Body, Legs, Boots + 5 trinkets; every set gets Legs and Boots at half the
  materials; defense split Body 40 / Head 25 / Legs 25 / Boots 10 (same total); each piece drawn on the rock (helmet on
  top, chest plate, leg plates, boots); new pixel icons per piece type coloured per set; set bonus for all 4 pieces,
  STRONGER than: Hide +10% run, Scale swim faster, Iron +3 armour, Bronze +10% mining, Platinum +15% health, Stygian glow,
  Coralite bleed, Verdigrite heal in water, Cindrite hot water safe, Fossilite +5 armour/less knockback, Nullstone +20% dmg,
  Abyssite +25% mining. Compact bag: smaller slots, less gap, armour+trinkets in one thin column beside the bag, icon-only
  Sort/Quick-stack buttons.
  2026-12-11: armour step 1 in `v4armour.js` (not live): Legs and Boots for 12 sets (half materials), defense split
  25/40/25/10, 5 trinket slots (v3s7/v3s10/v3s34/v3s62 lists extended, marked '(this site)'), set bonuses (Caleb: even
  stronger than the list; using hide +40% run & higher jump, scale swim x3, iron +12, bronze +50% mining, platinum +60% hp,
  stygian glow, reef bleed 8/s 5s, frond heal 5/s in water, scald heat half, grave +18 & no knockback, null +60% dmg,
  abyssite +90% mining +30% dmg), new helm/chest/legs/boots icons, leg plates and boots drawn on the rock.
  Armour look: knight helm with visor slit (eyes glow through), chest plate with shoulders, trousers with belt, leg tubes
  and knee pads (rock stands 3 px taller with trousers on), bigger boots with cuff/strap/toe/sole; more detailed icons.
  Compact bag: 30 px slots, 1 px gaps, armour + 5 trinkets + sets in one thin column beside the bag, icon-only
  sort/quick-stack/close buttons, set bonus note beside the column. Caleb: armour + compact bag go live together.
  2026-12-12: Caleb OK'd the armour look. Set bonuses 1.5x stronger again (hide +60% run & 1.5x jump, scale swim x4,
  iron +18, bronze +75% mining, platinum +90% hp, reef bleed 12/s 6s, frond heal 8/s, scald heat x0.25, grave +27,
  null +90% dmg, abyssite +135% mining +45% dmg). Bag top row: pixel stone search box with a magnifier and pixel-icon
  buttons (sort, quick-stack, trash, close). Not live yet: waiting for Caleb's OK on the bag.
  Bag (2026-12-12): armour row + trinket row UNDER the bag, slots a little uneven, no box/labels, empty trinket slots hidden
  until you own a trinket, F1-F3 in the bag's top row; crafting part smaller and more see-through.
  CREATURES PLAN (Caleb): 15 a layer: 10 made-up per world (fully random looks) + 5 existing; made-up ones: 4 harmless,
  6 attack (keep his 2:3 mix); each drops its own material that is used for ALL of: a trinket, a potion, a dye/decoration.
  2026-12-12: armour + compact bag LIVE (main d635f79). Creatures (`v4beasts.js`, not live): per world, 10 made-up creatures
  per layer (6 layers: Hollow, Coral, Kelp, Scald, Bone, Void) with made-up names, random looks/sizes up to huge,
  walk/swim/fly/ceiling-cling (new v4climber), 4 harmless + 6 attack, + 5 existing creatures per layer picked by seed.
  Each drops its own part -> Charm (random stat), Tonic (heals), Dyed Stone x4 (12 dye colours, new tiles v4dye_0..11).
  Item/species ids fixed (v4b_L_K, v4bm_, v4bt_, v4bp_); names/looks/stats change per world seed.
  Creatures redone twice: 25 body plans (+frog, turtle, lizard, scorpion, angler, seahorse, urchin, shroom, bird), flat
  shading like the game's own fish (body/belly/dark rim/highlight), many more colours, big ones drawn at 1/2 or 1/3 size
  and scaled up (pixelated). Field Guide should show them (rock species). Not live yet.
  ## 2026-12-12: creatures fight, colours, flyers, small-block fixes (LIVE), biomes started (not live)
- Creatures (v4beasts.js): chase from their own distance (4-16 blocks), harmless ones run away. Attacks by size: small one
  repeated attack, medium two close attacks, big a spit and a close one (some small/medium spit). Bite, pounce, spit globs;
  some poison or burn. Red flash + crouch before every attack. 4-step walk/swim/flap, breathing, hurt squash, lunge stretch.
  Drops: own part, sometimes a layer ore or gem, rarely its own charm. Field Guide text says how it fights.
- New flyers: floating eye, winged drake, ghostly wraith. Colours copied from real animals (tiger, koi, ladybug...), muted,
  1 in 3 bright, leaning toward the layer's colours. Chunkier pixels.
- Layer seals and the shell core are small blocks now (v3s57). Title screen rock and bridges drawn at small-block size (v4site).
- Water: narrow gaps deep under water no longer drawn as waterfalls (v4water), which made pale boxes and sparkles everywhere.
- Play page pinned to Caleb's sidebar (an artifact with a Play button to the site).
- Biomes (v4biomes.js): 6 per layer planned (36), fixed names, each with a 30-90% chance per world, a crafting stand-in
  for its gem. Built: Amethyst Geode (Hollow), Sunken Lagoon (Coral). OFF on the live site until Caleb says they're ready
  (turn on for a look: localStorage v4biomesPreview=1). Next: fewer sparkles check, then the other 34, themed creatures
  (mostly pretty harmless, 1-2 tough guards), mini-bosses in biomes with structures, hum + tune fading in over the music.

## 2026-12-12 evening
- LIVE: zoomed-out glitch fixed (pixel mode covers every zoom; it drew the world as a box in the corner); zoom keeps you
  centred; bridge stairs are real steps you stand on (stairs in the middle of new worlds' bridges); softer health gem;
  F8 problem box (screen/canvas sizes, Copy).
- Test copy only: geodes (Amethyst + Pearl, Jade, Ember, Marrow, Null) with crystal overlay drawn in small-block pixels,
  muted, lit by the cave, clusters, see-through ones, moving ripples under water. Biomes are still off live
  (localStorage v4biomesPreview=1 to see them).
- Started the bigger world (new worlds only, flag v4_big@w<id>, store rockv7_): 2560 wide, deep layers 1.5x taller
  (tops 452,692,980,1325,1739,2236, H 2474), Hollow same height but twice as wide, town in the middle, caves, ores,
  towns, shafts, ribcages scaled. Loads in about 8 s (normal 4 s). TODO: second town far away, more boss lairs,
  more waterfalls, world-list note for old worlds, then ask Caleb before going live.

## 2026-12-17: bigger worlds LIVE
- New worlds (flag v4_big@w<id>): 2560 wide, deep layers 1.5x taller, ~20 waterfalls (v4falls), towns random lived-in or
  abandoned (6-10), 10 mini-boss lairs (v4minis.js: 2 per deep layer, a 2.4x copy of a layer creature, same health,
  chest, stays beaten per world store key v4minibeat@<store>:<li>_<k>), biomes on (only in big worlds; 7 built of 36).
- Older worlds: unchanged, world list shows "Made before worlds got bigger".
- NEXT: the other 29 biomes (mushroom groves, lakes, lava/ash/ice, ruins, webs, falls, fossils), biome creatures
  (mostly pretty, 1-2 tough guards), biome hum + tunes, then shops / chest names / sounds from the old list.

- 2026-12-17 (wip, not live): mini-boss arenas for worlds made from now on (v4_arena@w): colosseum, pit, bone den, crystal
  dome, each built at random, about 50 wide; stone seals slam shut when you walk in, open slowly when it's beaten; die or get
  out and it goes away (full health next time). Older big worlds keep their lairs. Mini-bosses: finer pixels (3 not 4).
  Every creature: two colour patterns each (bands, patches, other-coloured legs, other-coloured head, front/back split).
- 2026-12-17 PLAN (Caleb's answers, previews sent, nothing built yet): each mini-boss's special material makes one weapon class
  (8 classes: melee, ranged, magic, healer, summoner, tank, trapper, thrower; several weapons each, Terraria-like but distinct;
  powers from the mini-boss: poison/burn, stomp shockwave, lunge/dash), about 15% stronger than the layer's best gear. Names: mix
  of the mini-boss's name and made-up. Armour: one piece per mini-boss (10). Rune upgrade: +10% mining each, up to 10.
  Building blocks from the materials too. Crafted at a layer forge: 2 boss material + 8 layer bars (option A).
  Forge chain: Coral 'Wreck Forge' from a sunken wreck, found by a mysterious note in the first arena chest you open (riddle
  only, no map mark). Each deeper forge is an upgrade of the one before (it changes, still makes older weapons), done with a
  strange living part grown from a seed planted only in the right biome (10 minutes, visible stages): Heart of Tides (Kelp),
  Ashborn Seed (Scald), Ossuary Root (Boneyard), Voidbloom (Hollow Dark). Seeds come from 'another way' (still to decide).
  Forges look like a normal forge in the layer's rock and colours. Arena fight tune: fades in/out over 2 s (done).
- 2026-12-17 WEAPONS REDO (Caleb's answers, replaces the earlier weapon plan): 3 mini-bosses per layer (15 arenas), one weapon
  each (15), about 2 per class across the 8 classes, random layer. Terraria-sized sprites. Ammo crafted (stone/wood, layer
  ores and bars, creature parts); thrown weapons never used up; mana = the blue crystal. Each weapon its own swing and speed.
  Only real bosses glow. Looks: a mix (some from the mini-boss's body, some forged); colours and name follow that world's
  mini-boss. Tooltip: damage/speed/knockback, a story line, the power in another colour. Recipe at that layer's forge (or
  deeper): 6 main-boss material (Fangstone, Leafscale, Magmashell, Gravesteel; Hollow Dark: the Leviathan's drop) + 1 of each
  of the layer's 3 mini-boss materials + 10 of the layer's own bars. Upgradeable (+1, +2) with more of the same materials.
  Mini-bosses: 2.5x size; about 3 copies of each, each with its own chamber (45 a world), chambers rougher and natural
  (rough cave walls, moss, roots, dripping water).
  HEIRLOOM: you start with an empty locket (5 slots). After one of each of a layer's mini-bosses, take it to a sunken temple
  (old stone, pillars and steps under coral, in a trench off to one side); it fills that layer's slot and opens that layer's
  main-boss gate (a huge carved face whose mouth opens) and gives a bubble shield in that fight (refills every 30 s). Weak
  until the end: the Leviathan drops its heart; combine it with the full locket into a legendary weapon you pick from the 8.
- 2026-12-17 heirloom answers: weapons and shapes hard-edged, not round/organic; gems cut (one shape per layer); locket smaller;
  temple bigger, more ruined, sunk into the floor, leaning walls; gates scarier, in each layer's rock and colours; legendary
  forms darker/abyss, more legendary, ancient names ('... of the Drowned King'); the temple voice is your ancestor who owned the
  locket; setting the locket = a short cutscene (temple lights up) + the voice hints at the next layer. Preview v3 sent.
- 2026-12-17 gates: ~10 blocks tall; no straight lines; monstrous (not human), flatter shading, big horns, glowing cracks,
  interlocking teeth when shut; opening = eyes light first, then the mouth opens. Ancestor = the founder of Stalagmere, shown
  as floating words in the water, never named. Temple: walk in, a few rooms; an altar for the locket, statues of the
  ancestor, old murals telling the story, fallen treasure/chests. Art: build pixel by pixel, more detail, nothing round and
  blobby on weapons.
- 2026-12-17 gates v8: demon not ogre; sharper (angled brow and cheeks); not a triangle (strong jaw, short pointed chin);
  longer horns curving back; a different demon per layer; stays still while shut. SPELL WHEEL: hold a key, a wheel menu to pick
  spells (for magic weapons) - to design.
- 2026-12-17 legendary sprites: Terraria-like item sprites (about 40x40), readable at inventory size, outlined in their own dark
  colour, few flat tones. Sword like the Terraria Excalibur in spirit (straight broad blade, fuller, winged guard, gem pommel);
  short arrow on the bow; lots of small varied details down the staff. Fewer straight lines where it fits. Preview v7.
- 2026-12-17 legendary v8 answers: shield like Terraria's Paladin's Shield, smooth dark abyss purple, few lines, ~28 px, a
  realistic Leviathan heart in the middle; every legendary has a real heart shape with veins, glowing red; sword and staff ~48 px;
  healer = a lantern flail (lantern ball on a chain); trapper = a mine bag (drops spiky mines behind you); thrower = a shuriken;
  summoner = a worn crown-helm that gives summons (armour slot).
- 2026-12-17 legendary v9 answers: little gold, abyssal look (dark violet metal, teal glow, bone); shield round like Terraria's
  Cobalt Shield, no cross; a realistic animal heart (not a love heart); flail chain obvious and coiled; mine bag: 8 mines out at
  once, each goes off after 20 s or when touched; crown-helm gives 1 strong helper; shuriken special: bursts into 8 fangs that fan
  out and curl back. Legendaries grander. The 15 mini-boss weapons drawn in the same style (previews/minis15.html).
- 2026-12-17 weapon art direction (Caleb's sword-sheet reference): bold, colourful, ornate Terraria-style shapes, curling guards,
  no plain sticks for shafts, fewer/chunkier pixels (~26-36 px sprites). Previews legend10.html, minis16.html.
- 2026-12-17 weapons: more detail and NOT just two colours: each item uses 4-6 hues (blade, guard metal, grip, gems, trim, glow).
- 2026-12-17 colour rule (updated: 'the whole abyss is just black with blue specks'): near-black metal, thin cold-blue edges,
  scattered blue specks of light, the red heart the only warm colour. Earlier wording: ABYSSAL, NOT CANDY: dark cold steel, black-violet, verdigris, old bone, a dim teal deep-sea glow, deep red;
  many hues but dark and muted, glows small. The main sword = an abyss take on Terraria's Excalibur (our own art).
- 2026-12-17 'look at Terraria's sprites': draw like Terraria item sprites: ~28 art pixels shown 2x, blade 3-4 px in flat light/mid/dark
  bands with a dark outline, a short thick guard, a few-pixel grip, a 2x2 pommel, no noise (previews/sword17.html).
- 2026-12-17 legendary sword direction (v29): drawn standing up and exactly mirror-symmetrical (shown tilted in slots like
  Terraria), straight 13-wide blade with a glowing core then a short point, a heavy guard with three talons per side curving
  down and out (from Caleb's sword picture), spikes up beside the blade, a diamond heart mount, a wrapped grip, a spiked pommel.
- 2026-12-17 legendary sword moves: a 3-hit combo (overhead, back-swing, spinning slash); hold to charge (3 levels), release
  ghost copies of the sword that fly out weaving like the Zenith; on hit: a void burst that hurts nearby enemies, pulls them in a
  little, leaves a void rift for a second, and the heart heals you a little. Preview: previews/sword-anim.html.
- 2026-12-17 sword VFX answers: much larger held sword, lots of particles, smooth glowing trails; the 3rd (spin) swing leaves a
  lingering ring; very very little screen shake on hits; the swing trail hurts enemies it passes through.
- 2026-12-17 sword answers: size right; the spin ring hurts while it lasts; full charge = hero glows violet + raises the sword
  in a pose + a flash and a sound; ghost swords 3/5/8 by charge level and they curve back like the Zenith; full charge ~2 s;
  the heart heals ~5% of damage dealt; ALL legendaries get this level of effects.
- 2026-12-17: ghost swords spin and fly loops out and back like the Zenith (not straight projectiles); sword colours a bit less
  bright; ghost glow softer; the blade lights up mid-swing; smooth (not jagged) turning.
NEXT (old list): preview settings + gems, then pixel minimap, see-through hotbar, UI size, shops, chest names, guide pictures,
  main-menu world pictures, then merge batch 2 to main.
  RESUME HERE (older note): build the Esc menu (v4menus.js), move top buttons into it (only rupees stay), pixel minimap frame,
  see-through pixel hotbar, then the rest of 2c (sounds, tooltip compare, UI size, settings tabs, shops, chest names...).
  Minimap: chipped pixel frame, a bit see-through (to do). Hotbar: same see-through pixel slots as the bag (to do).
- Next in 2c: pixel look on the game screen and the other menus, click sounds + volume, tabs for Map/Guide/Settings,
  tooltips green/red vs worn, UI size, settings split + key rebinding, pause stats, shops, chest names, guide pictures,
  world pictures on the main menu.

- 2026-12-17 legendary sword in the game (four-brothers-world-v4/v4heirloom.js, F9 > Legendary sword): Ark-of-the-Cosmos combo
  (small upward slash, wide circle swing + 6 homing void bolts + ring, again, then a throw); hold right click 2 s to charge
  4/8/12 full-size see-through ghost swords that fly round one set circle (you to the mouse) twice and shatter into void
  sparks; hits heal 5%. Camera zoom-out only in the preview (Caleb). Next: the ocean temple, 4 rooms.
- 2026-12-17 parry: left + right click together, 0.35 s window, 2.5 s cooldown (Caleb: longer). Blocks, void shockwave,
  enemies slow for 0.6 s with a flash, charge filled.
- Ocean temple (next), 4 rooms in order: hall (drowned guard statues by the door, glowing floor runes leading in,
  skeletons of old explorers, broken pillars and coral), murals (founding of Stalagmere / the Drowned King and his sword /
  the Leviathan rising, one per wall), statues (the old kings of Stalagmere), altar. Ancestor's words ghostly white-blue.
- Temple answers (2026-12-17): every room huge (about 2 screens), open archways between rooms, the explorers' skeletons
  are only spooky (nothing on them), the drowned guard statues' eyes glow and follow you.
- More temple answers: black stone with violet glowing cracks; half flooded; 5 old kings (one per layer); at the altar
  the room goes dark first, then the ancestor's words. NEXT: make the temple preview (paused by Caleb 2026-12-17).
- 2026-12-18 more like the Ark of the Cosmos (Caleb): a fast void needle at the mouse on each of the first 4 swings; the
  throw is tied to you by a constellation chain that hurts; click again while it's out to snap it (star blast). Hidden
  until you swing; pictures pre-shrunk with smoothing and drawn smoothed; trail a bit stronger; oval thinner (0.28).
  Not live yet (Caleb said no for now).
- 2026-12-18 (Caleb): the right-click ability is now exactly like the Zenith (to change later): hold for a stream of
  swords, each looping out to the mouse and back on its own oval, with afterimages. The blade stretches mid-swing; stars
  twinkle along swings, the chain, the snap and the Zenith swords; the snap blast is bigger (110 px, 1.6x). Preview has
  twice the frames. Parry now makes the Zenith stream twice as fast for 1.5 s. Not live yet.
- 2026-12-18 zoom fixed (v4sky.js): Rock World's backdrop skipped the step that sizes the canvas for the zoom, so zooming
  changed the view but not the canvas (hero off screen zoomed out, world in a corner zoomed in). Now sized every frame.
- Sword details (Caleb): trail = several thin streaks, only half the swing long (never a full circle); faint hero
  afterimages while swinging or using right click; lean into each swing, small step forward on the wide swing; Zenith
  afterimages violet fading to deep blue; ~11 Zenith swords a second; hits show a slash mark + small star burst + numbers;
  quiet own sounds: deep whoosh (wide swings), chime (needles), soft hum (Zenith swords), glass shatter (snap).
- Ring after the wide swing removed (Caleb). Streaks drawn unstretched with the blade's length as their radius, so they line
  up behind it. Zoom glides smoothly between steps (keys only, - and =), the middle of the screen stays still.
- Streaks closer together; zoom glide about 0.7 s. Zoom fix and sword changes put live (Caleb: both).
- Zenith void twist: hits tug enemies toward the middle of the loop (not bosses). Right click stays free. Multiplayer effects later.
- Swings: no needles/bolts, 3x damage, each centred on the mouse; throw chain = real links of starlight (Caleb).
- 2026-12-18 Leviathan (Caleb): turns at 55% of the old rate everywhere (RW.v3levTurnK) so it doesn't coil into a clutter;
  10x health (BASE_HP 400000); the blue glow of the cold-light/bone stages is a wide soft pulsing glow flowing along the
  body, with the hard seams dimmed. Still to do: cleaner movement overall, grander attacks (asking what).
- Leviathan answers 2026-12-18 (Caleb): cleaner movement = smooth curves (no snaps), body never crosses itself, steady speed
  (no jitter); turning 40%; keep the fight long. Grand attacks, one new per stage, no warnings, big shakes, about every
  40 s, about half your health, music goes quiet then a big hit:
  stage 1 beam (black core, violet edge, one slow 6 s sweep across the chamber); stage 2 whirlpool (5 s, strong pull, just
  ends); stage 3 bone rain (lines of bone spears falling for a few seconds); stage 4 wall dive (dives into a wall, bursts
  out: rocks fly, the wall stays broken forever, lunges straight at you, shockwave).
  Legendary sword: half damage to the Leviathan; resonates (glows brighter) near it. Death: the heart drops glowing.
  Big grand boss bar at the bottom; grand title card with big letters and a roar. Lag: fewer particles first.
  Next after this: the other 7 legendaries one at a time with previews. Temple later. Mini-bosses stay simple.
- Built (wip, not live): four-brothers-world-v4/v4levgrand.js, the 4 grand attacks (aimed at you: the beam sweeps through
  where you are, the whirlpool circles you and closes in, spears fall in lines above you, the wall dive goes into the
  nearest wall and bursts out by you), steady speed + steering away from its own body, turn 40%, sword half damage +
  resonance glow. Hits use src 'leviathan_grand' (v3s38 drops plain 'leviathan' hits that aren't from the head).
  Caleb 2026-12-18: clarify everything before making anything live, and ask even when something seems fine.
  New asks: more natural light in all layers; all fights much scarier and faster paced.
- Answers 2026-12-18 (round 2, Caleb):
  Beam sweeps the whole chamber floor; width and colours good. Whirlpool: spiral lines + bubbles/swirling sand + darker
  water in the middle + glow on its jaws; escape only with a dash. Bone spears: 16 per line, bigger; they stay stuck and
  block your way; 20% a hit. Wall dive: huge crater, no hint while it's underground (total surprise), one lunge.
  Turning 30%. Boss bar: bone-white with its name carved, no stage marks. New name: THE ABYSSAL SOVEREIGN; title card
  shows until it roars (at its first roar; bosses appear without warning).
  Natural light in all layers, a little brighter (still dark and scary), warm near Stalagmere and colder deeper: lots of
  glowing moss and fungi (glowing caves), light shafts from cracks above in every layer (fainter deeper), glowing crystals
  in walls, bioluminescent water, new small glowing fish/bugs.
  Scarier: creepy sounds (distant roars before a boss, whispers in dark places, heartbeat in the Heart Chamber, rumbling in
  fights), screen edges darken below 50% health (darker as it drops). Faster: the Leviathan and the ring bosses ~50%
  more often attacks / shorter pauses.
  Gem guardians redo: small gem-studded serpents (~1/10 the Leviathan), 4 at once (ruby, sapphire, emerald, amethyst), shoot
  a fan of 5 crystal shards, coil then shoot straight at you. PREVIEW SHEET FIRST.
- Boss bar moved to the top of the screen (Caleb). Gem guardians: first preview sheet previews/guardians.html.
- Gem guardians v2 preview: glassy see-through gem bodies, big gems, dragon heads with crystal fangs and gem eyes, jagged shards; ~20x hero length; coil ~1 s; they fight with the Leviathan (guarding it); drop their gem + gem scales for armour.
- Gem guardians v3/v4: darker abyssal gems, more horns, longer snout, more jagged shards, transparent bodies (rims and gems solid). Health 1/20 of the Leviathan each, gone when killed, heal the Leviathan slowly while alive, dart quickly; gem-scale armour helmet/chest/legs + gem-colour set bonus.
- Guardians: more transparent (ghostly); build them in game now; set bonus Ruby damage / Sapphire defence / Emerald regen / Amethyst mana; heal beam = thin gem-coloured beam; on death the Leviathan roars; replace the old guardians fully. Next after: natural light. Leviathan changes put live (Caleb: yes).
- Gem guardians built in game (v4guardians.js): serpents replace the crystal knights/archer/mage/healer, still hold the shield; 20000 hp each (1/20); heal beams; shard fans; coil + strike; drops Heartgem + Gem Scales. Not live.
- Runes (Caleb 2026-12-18): change how you get them (a mix: Rune Keeper, found in vaults/temples, dropped by bosses), more
  runes with smaller steps, costs stay the same, rune marks show on your hero's body, build the mini-boss rune upgrades
  (mine a bit faster each time, max 10). Said both "change what they do" and "mining only": asking which.
- Gem guardians put live (Caleb: yes).
- Runes round 2: mining plus small extras; about 20 runes; any rune can be found anywhere (random); marks = glowing carved
  lines on the body, more as you level, each rune's own colour, always bright; upgrades +10% each; "change the whole
  rune keeper thing" (asking what instead).
- Runes round 3: a RUNE FORGE in each layer replaces the Rune Keeper; extras = a little more light around you, mining
  reach +1, ore sense (ores glow nearby), faster block placing; deeper layers give stronger runes; found in rock (mined
  out), boss drops, vaults/temples, chests; activating a rune needs progression; only your best rune counts; a found rune
  is a carved stone tablet; ring seals still need the ring runes. PREVIEW the rune marks on the hero first.
- Runes round 4: marks bolder, pattern-like, real carved rune symbols; tablet with broken/chipped edges; rune forge =
  black stone anvil with a glowing rune pit, in a hidden cave in each layer; the forge activates tablets (progression
  needed), upgrades them with mini-boss materials (+10%), breaks spare tablets into materials; ore sense grows with each
  rune. On "what counts as progression" Caleb wrote "more ores per a layer" (asking what he means).
- Runes round 5: each layer should have more kinds of ore (separate ask); covered at rune 20 is good; 20 different
  symbols; tablet good; marks pulse slowly; BUILD FIRST: the new rune system (forges, tablets, marks); names = keep the 14
  material names + 6 new; old saves start fresh (rune 0).
- Runes round 6 (changes earlier answers): runes are earned through QUESTS ONLY (not found in rock); activating at the
  forge needs the layer's boss beaten + the layer's ore bars + quests; the 6 new runes go some between the old ones and
  some after Abyssite; forge caves are found by exploring; the Rune Keeper stays and tells you about the forges; 3 ores
  per layer (for rune activation, weapons/armour, building blocks, selling); preview the rune forge first.
- Rune quests: given by the ancestor's voice; kinds: beat a creature/mini-boss, bring materials, find a hidden place,
  solve a riddle; more quests for later runes; reward = a tablet you activate at the forge; quest list in the bag/menu;
  strictly one after another. Forge preview to show: the forge in its hidden cave, the forge's menu window, and activating
  a tablet (frames). Each layer's forge looks completely different.
- Forges: Coral = a sunken ship's furnace; for Kelp Caleb wrote 'make them all similar anvils' (so: similar anvils, asking if Coral stays a ship furnace); about 3 blocks wide; the ancestor speaks in ghostly white-blue floating words. Skipped: Scald/Boneyard/Hollow Dark/first-layer forge looks (re-ask).
- Forge round 2 (Caleb): all forges are anvils (no ship furnace); the forge caverns look ancient and majestic but perfectly
  silent except your footsteps echoing through the smooth chamber; anvils differ by the layer's glow colour, the layer's
  stone and decorations (coral, kelp, bones...); anvil bigger and more detailed; forge window in the stone-panel style of
  the other menus; activation about 4 s, dramatic; ancestor's words only for big runes; coins stay in the cost.
  NEXT: one more forge preview round (majestic smooth cavern, bigger detailed anvils per layer, stone-panel window).
- Forge round 3 asks (Caleb): more runes in the cavern; each layer's cavern fully themed to its layer; improve the Coral
  and Kelp anvils first; anvils: more decorations, bigger glow, shapes differ more per layer; the stone window less
  perfect (rougher, chipped); footsteps loud and eerie; music fades out completely in the cavern; entrance = a sealed
  door that opens when you get close.
- Forge round 3 preview (previews/forge3.html): themed caverns (Coral drowned temple, Kelp curtains, Scald basalt + lava channels, Boneyard ribcage, Hollow Dark floating stone), rune-covered anvils with their own shapes, rough chipped window, round rune door.
- Forge round 4 asks done (previews/forge4.html): caverns enclosed in rock, taller with background depth and wall detail, more kelp (roof and floor), even more runes on anvils, big carved round door with rim runes. Build Coral first, then the rest.
- Forge round 4 answers: build them; fixes: Boneyard real ribs, Scald columns less plain, more coral, more floating pieces
  in Hollow Dark; door even bigger; cavern size 200x200 blocks (!); random, deep in each layer; found by a deep hum when
  near; not on the map (remember it); safe (no creatures). Build Coral first.
- Forge build answers: "make all worlds much much much larger" (asking how much; save size/lag matter); new worlds only;
  the anvil sits on a floating island of stone; the cavern is a dry air pocket; walls unbreakable ancient stone; build the
  WHOLE rune system together (not the forge alone); the hum is clearly audible from about 100 blocks.
  World sizes now: normal 1280x1879, big 2560x2474 (layers Coral 240, Kelp 288, Scald 345, Bone 414, Void 497 tall).
- PLAN agreed (Caleb 2026-12-18): Huge worlds first (10000x10000-ish, the faster way: blocks in memory, smoothing layers
  worked out near the camera in chunks, explored map in bits, generation in strips; Small/Big/Huge, Big the default; Huge
  shows a "needs a strong computer" note and offers Big on weak computers; painted loading scene with progress + tips and
  lore; 6 mini-boss arenas per layer, twice as many towns, more biomes/ores/caves; Small stays 1280 wide). Full chunk
  rewrite only later if it still lags. THEN the rune system as planned (see the plan message 2026-12-18).
- Built (wip, not live) 2026-12-18: Small / Medium (was Big) / Huge (10240 x 7826) picker when making a world (Medium
  default, Huge note, offers Medium on weak computers), v4_size@w shown on the world list; Huge = 6 arenas a layer, biomes
  up to 4x (18), towns 24, loading line warns it takes a minute or two. Measured: Huge makes in ~73 s (2-core test
  machine), runs ~58 fps (Medium 60), uses ~1.6 GB (Medium ~190 MB). Memory savings still to do (smoothing layers sparse:
  ~480 MB -> ~130 MB; explored map in bits).
- Huge worlds put live (Caleb: cut memory later); top part and Heart Chamber stay as they are; name Huge; make the loading bar move during making (to do); travel answer mixed (more waystones + long shafts + 'the journey is the point': asking).
- Travel in Huge: waystones + long shafts, but they must be found; shafts rare and hidden. Huge loading bar steps: lore lines. NEXT: the rune system.
- RUNE LADDER approved (Caleb 2026-12-18): 1 Flint 2 Stone 3 Iron 4 Bronze 5 Platinum 6 Stygian 7 Soulsteel 8 Duat |
  9 Coralite* 10 Fangstone | 11 Verdigrite* 12 Leafscale | 13 Cindrite* 14 Magmashell | 15 Fossilite* 16 Gravesteel |
  17 Voidglass* 18 Nullstone | 19 Abyssite 20 Sovereign* (*new). Each layer: first rune mines its 3 ores + digs faster,
  second (ring rune) opens the next seal. Runes 1-8 at a forge in Stalagmere near the Rune Keeper (old dwarven stone hall).
  Quests: 1 each for runes 1-8, 2 for layer runes, 3 for the last two; first quest = bring 3 flint and 6 rubble; quest
  list = a 'Runes' tab in the bag; the ancestor's voice gives the next quest when you visit a forge; Sovereign needs the
  Leviathan's heart + every gem guardian's heartgem. Old saves start at rune 0.
- Leviathan drops (Caleb 2026-12-18): many drops, enough to craft almost all endgame gear for ONE class from a single kill (asking details).
- Leviathan drops answers: you craft the class weapon from the drops (any class); one kill covers the class's endgame
  weapon + full armour (helmet, chest, legs) + ammo/mana items + accessories, except a little that needs layer bars and
  mini-boss materials; its heart opens and the items float out; each multiplayer friend gets their own; names like
  Sovereign Scale, Abyssal Fang, Drowned Heart. (Needs the endgame class gear, not built yet: do with the weapons work.)
- Rune powers (v4runes.js): 0 bare 1 | Flint 2 Stone 3 Iron 4 Bronze 5 Platinum 6 Stygian 7 Soulsteel 8 Duat 9 (Coral
  seal/rock 9) | Coralite 10 (Coral ores -> 10) Fangstone 11 (Kelp seal/rock 11) | Verdigrite 12 (Kelp ores -> 12) Leafscale
  13 (Scald 13) | Cindrite 14 (Scald ores -> 14) Magmashell 15 (Bone 15) | Fossilite 16 (Bone ores -> 16) Gravesteel 17
  (Void 17) | Voidglass 18 (Void ores -> 18) Nullstone 19 (Heart seal 19; Abyssite ore 7 -> 19) | Abyssite 22 Sovereign 26.
  New save key P.flags.v4rune (old P.flags.rune ignored: everyone starts at 0).
- Rune system part A built (v4runes.js, not live): 20-rune ladder in P.flags.v4rune, powers, ore hardness, reach (RW.v4reach in 7 places), rune light, ore sense, place cooldown hook, marks baked on your own hero with a slow pulse; F9 picks 0-20. NEXT: part B quests + ancestor voice + Runes tab + tablets; part C forges; part D 3 ores per layer; Rune Keeper talk.
- Part A answers: fewer marks at mid levels (count = n*n/20: 5->1, 12->7, 20->20); ore sense and rune light good.
  Part B answers: quest text in ghostly white-blue writing (like the voice) in the Runes tab; reward is just the tablet;
  riddles are answered by finding the place/thing; hidden-place quests end at a glowing rune on the wall you touch; no map
  marks, only hints.
- Quest answers: early quests (runes 1-8) mostly bring materials (teaching mining); beat creatures early, mini-bosses in
  the layers; quests made fresh from each world (different places); the ancestor speaks in one short line with a low
  whisper sound; all old quest lines can be re-read in the Runes tab. NEXT: build part B (quests, voice, Runes tab, tablets).
- Sword (Caleb 2026-12-18): drawn from the rock's body centre (own frame, facing your way), twice as large (92 px), glowing (violet halo + bright copy), lights the cave, 4 sparks/stars a frame while swinging, bigger hit bursts; sounds: a swish every swing (whoosh on wide ones), an impact thump+ring on hits. Not live.
- Sword (Caleb 2026-12-18 answers): size/grip/glow/particles good; added dark void wisps + glowing rune symbols; sounds deeper and heavier. Caleb said put live.
- Rune part B answers (Caleb 2026-12-18): Runes tab = bag-header button AND R key; tab shows current rune + its powers;
  ancestor's words at the bottom like subtitles, 3 s; tablets = dark slab with a glowing violet rune; wall runes deep in each
  layer off paths, seen as a faint glow through rock; touching one = the ancestor speaks one line.
- Rune part B answers (Caleb 2026-12-18): U is fine; WAIT FOR THE FORGES before the rune system goes live (Keeper stand-in
  stays only for testing); old saves still start at 0; wall glow faint as now; Runes window = only rune + powers (quest and
  words removed from it); the voice waits until windows close. NEXT: part C, the forges.
- Forge answers (Caleb 2026-12-18): the quest + ancestor's words live in a second 'Quest' tab of the Runes window; runes
  19-20 are woken at the Hollow Dark forge; the Stalagmere hall is small (1 screen), carved into the cliff beside town;
  build all forges at once; waking = tablet floats over the anvil + wall runes light up + the ancestor speaks + flash and
  shake, with hammer strikes on the anvil; PREVIEW the forges first. Voice hides while a window is open.
- Forge preview answers (Caleb 2026-12-18): Stalagmere hall = open arch with two statues; inside pillars, old dwarven
  statues, fire braziers, wall carvings of runes 1-8; grey stone with warm fire light; waking hammer is invisible (sound +
  sparks), 3 strikes; the Hollow Dark forge much grander than the others. NEXT: forge previews (all at once), then build.
- Forge round 5 answers (Caleb 2026-12-18):
  * Caverns: the Rune Keeper hints at each forge; never on the map; the round door opens when you TOUCH it and splits
    into 4 pieces that slide away; no building or torches inside (sacred); no respawn point; you heal slowly inside;
    floating stepping stones up to the anvil island.
  * Window: CLICK the anvil. Upgrades: +10% each to mining speed, reach, ore sense and light; 5 upgrades per rune; cost
    mini-boss materials + that layer's bars + rune dust + coins; each new rune starts at 0 upgrades. 'Break down' removed
    (there are no spare tablets). Waking can't be cancelled; afterwards a big banner AND the rune name burns onto the
    wall; your rune marks flash bright then settle.
  * Wall runes: a glowing carving on bare rock; stays (dimmer) after you touch it. Mini-boss quests name a specific
    mini-boss. Multiplayer: each player does their own quests.
  * After the forges: natural light + scarier, faster fights.
- Follow-up answers (Caleb 2026-12-18): rune dust REMOVED entirely (upgrades cost mini-boss materials + layer bars +
  coins); the voice names the mini-boss by its creature name; natural light = glowing plants/coral + light shafts from
  cracks above + glowing crystals in walls + a little brighter overall ("a little"); scarier fights = dark screen edges
  when hurt, creatures +25% faster, creepier creature sounds, creatures that ambush from walls; forge previews as both
  still pictures and short animations (door, waking).
- More answers (Caleb 2026-12-18): light shafts pale blue-white everywhere; wall ambushers give NO warning; dark screen
  edges below 50% health, with a heartbeat sound; forge cavern heals you fully in 10 s; the rune name burned onto the
  wall stays forever; anvil stepping stones bob gently; next legendary after light + fights = a staff.
  ORDER: forge previews (stills + animations) -> build forges -> rune system live -> natural light + scarier fights -> legendary staff.
- Forge look answers (Caleb 2026-12-18): Hollow Dark forge twice as tall, a giant ancestor statue over the anvil, many
  floating islands, a ring of huge runes circling; Scald columns with glowing lava cracks, some broken and leaning;
  Boneyard ribs from a giant ancient beast; anvils flicker like fire when idle.
- Forge preview round 5 made (previews/forge5.html + forge-preview5.png, previews/forge5anim.html + forge-anim5.gif):
  Stalagmere cliff hall, all 5 caverns with floating islands + bobbing stepping stones, Hollow Dark grand (ancestor
  statue, rune ring, islands), Wake/Upgrade window, door splitting in 4; animation of the door and the waking.
- Forges built (v4forges.js, wip, NOT live): Stalagmere hall beside town (runes 1-8, fire light, quests given there),
  5 layer chambers (~200x200, Hollow Dark 200x400), dry still air water can't enter, unbreakable ancient stone, round
  door that splits in 4 when touched (2.6 s, rumble), hum within 100 blocks, never on the map, music fades, echoing
  steps, heal in 10 s, no creatures, no building; click the anvil: Wake (4 s: 3 strikes, tablet floats, wall runes,
  voice, flash+shake, banner, name burned above the anvil forever) / Upgrade x5 (+10% mining speed, reach, ore sense,
  light; costs mini-boss material + bars + coins; resets each rune); bring-quests are laid on the anvil; the Rune
  Keeper now only points the way. 60 fps inside at normal zoom.
- Caleb 2026-12-18 21:40: "remake all the chambers to massive pitch black rooms with a anvil at the edge furthest away
  from the enterance" -> done for the 5 layer chambers: no island, steps, themed walls or extra light; pitch black,
  no back wall; anvil on the floor at the far wall (still glows and flickers). The hall kept as is (asking).
- Chamber answers (Caleb 2026-12-18): hall stays warm; chambers 300 wide; the Hollow Dark the same height as the others
  (roof never in sight); truly nothing visible inside but the anvil, hidden until you're within ~30 blocks; flat floor;
  silence (no hum inside); then put the forges and the whole rune system live. Done, 60 fps inside.
- Chamber follow-ups (Caleb 2026-12-18): a slight outline of the ground around you in the dark (added, wip); anvil seen from 30 blocks is right; keep the echoing steps. NEXT: natural light + scarier fights.
- Light + fights built (v4mood.js, wip, NOT live): glow crystals in cave walls in each layer's colour (~1 per 3000
  blocks), glowcaps (glowing mushrooms) on dry floors, pale blue-white light shafts from cracks in cave roofs with
  drifting dust (also through water), everything a little brighter (ambient x1.12 + 0.015); dark screen edges below 50%
  health with a quickening heartbeat; creatures 25% faster (not bosses); a growl or hiss when each creature first comes
  within 11 blocks; far-off moans and clicks every 18-48 s in the deep; every 60-150 s in the deep (not in towns or
  forges) a creature of a nearby kind bursts out of the cave wall beside you with no warning. Ring bosses +50% not done (ask).
- Answers (Caleb 2026-12-18): chamber floor perfectly flat (done: round top, straight walls, flat floor wall to wall;
  wip); light + fights live: yes; crystals right; shafts "more realistic" (done: soft spreading layered light, shifting
  inner rays, a pool of light where it lands, dust); ambushes as now; ring bosses +25% like creatures (done, not the
  Leviathan); far sounds right; next: the legendary staff.
- Chambers floor + outline put live (Caleb yes).
- LEGENDARY STAFF (Caleb 2026-12-18): ancient rune magic; tall as the hero with a floating orb at the top; violet like
  the sword; normal mana. Left click: "as grand as the Terraprisma" but MAGICAL, not summoner-like: orbs of rune light.
  Right click: click -> a rune circle 10 blocks across appears on the floor, then a pillar of void light falls on it.
  GETTING IT: the heirloom (legendary sword) can be combined with ANY of the Leviathan's drops to make the legendary
  weapon for ANY class (this staff = the mage's); made at the Hollow Dark forge. PREVIEW first (pictures + animation).
- Staff preview made (previews/staff.html + staff-anim.gif): orbs of rune light bloom around the orb then arc out at enemies with trails and rune bursts; right click: a 10-block rune circle draws itself on the floor, then a pillar of void light (black core, violet edges, white heart) falls, shockwave, enemies thrown up.
- Staff answers (Caleb 2026-12-18): "more orbs" + 3 per click -> 3 orbs per cast, casting every 0.24 s while held;
  aim, then curve onto enemies; pillar bigger and darker; huge hit, 6 s cooldown; sounds: chimes as orbs bloom, deep
  whoosh as they fly, low choir hum while the circle draws, thunder boom when the pillar lands; idle runes good; next
  class legendary: the archer's bow.
- Staff built (v4staff.js, wip, NOT live; F9 > Legendary staff): Staff of the First Runes, orbs 120 dmg each (4 mana
  per cast of 3), pillar 2600 dmg to everything in the 10-block circle and up, thrown up, 40 mana, 6 s cooldown.
- Staff: renamed Staff of the Drowned King; thicker, more detailed (4 wide, bands, pulsing inlays, wrapped grip, bigger
  cradle); put live (F9 only). Bow answers: theme "makes stars rain"; grand = a charged shot that pierces everything.
- BOW answers (Caleb 2026-12-18): stars rain down on whatever the charged shot pierces; charge longer = stronger, up to
  3 s; the charged shot is a comet with a long tail; it pierces enemies but stops at walls; the bow is dark with a
  constellation along it; deep blue and white; uses any arrows; preview first.
- Bow preview (previews/bow.html + bow-anim.gif): normal arrow shot; hold to charge up to 3 s while the constellation's 7
  stars light one by one; release: a comet with one long blue-white tail piercing every enemy, stopping at the wall;
  then stars rain down on each pierced enemy.
- 3D fix (Caleb 2026-12-18 "fix all of the 3d things ... not overlap but easy to tell they're 3d, like the staff circle"):
  the staff's rune circle and its shockwave are split: the far half behind the creatures (thin, dim), the near half in
  front (thick, bright, its runes casting thin standing lights); both clipped to the floor they lie on (stop where it
  ends or a wall rises); the pillar starts at the roof, not through it. Light-shaft pools are clipped to their floor.
  (wip; staff is live, so asking before the fix goes live)
- 3D answers (Caleb 2026-12-18): not live yet; the near half must NOT cover the ground -> the circle is lifted so its near
  edge rests on the floor line, nothing drawn on the ground (wip). Bow: change its design (asking how); charged shot at
  full 3 s does a huge hit (like the pillar); 5 stars per pierced enemy; name: The Last Constellation.
- Bow design answers (Caleb 2026-12-18): The Last Constellation = two wings of starlight, night-sky glass with stars
  inside, the string a chain of tiny stars, as tall as the hero; while charging the ARROW glows brighter and brighter in
  bursts every second. Staff circle on top of the floor: "still not right" (mocking up options).
- Circle answer (Caleb 2026-12-18): "same as Terraria magic circles" -> the staff's rune circle is now a flat circle facing
  you (like Terraria's), standing on the floor (bottom on the floor line, nothing on the ground), turning, three rings,
  rim runes, a star inside, a ring of light bursting out when the pillar lands; it shrinks to fit low rooms; light pools
  stay above the floor line. Everything on-the-floor follows this. Put live "when it's right" (asking).
- Bow preview redesigned (bow-anim.gif): two wings of night-sky glass with stars inside and feather-tips, a string that is a chain of tiny stars; charging: the arrow glows brighter in a burst every second (1, 2, 3 s), 'full' at 3 s.
- Circle put live (Caleb yes). Bow: wings good, build it; bursts bigger + a sound each burst; sounds: rising shimmer while charging, sharp crack on release, whistle as stars fall, small booms as they land.
- Bow built (v4bow.js, wip, NOT live; F9 > Legendary bow): The Last Constellation. Click: starlight shot (140); hold to
  charge (after 0.2 s) up to 3 s: arrow brighter each second with a big burst + chime, rising shimmer; release: comet
  (crack sound) piercing every enemy, stopping at walls, 280 -> 2600 dmg by charge; then 5 stars fall on each pierced
  enemy (18% of the comet each, whistle + boom). NO ARROWS needed: the game has no arrow items (asking).
- Bow: bigger (1.5x) and brighter (soft glow + light); put live (F9). Arrows: Caleb wants arrows added to the game (asking how; earlier plan: ammo crafted from stone/wood, layer ores and bars, creature parts). Caleb asked 'what happened to the other classes': 8 classes / 8 legendaries per the 2026-12-17 plan (sword, shield, staff, bow, lantern flail, mine bag, shuriken, crown-helm).
- Answers (Caleb 2026-12-18): the HEALER class becomes RADIANT damage "like Calamity" (that's Thorium's healer: radiant
  damage that also heals allies; asking); arrows: the Dec 17 plan (crafted from stone/wood, layer ores and bars, creature
  parts); ALL bows use arrows; special arrows too (fire, poison).
- Arrows built (v4arrows.js, wip, NOT live): Wooden (wood 5), Stone (wood 3 + stone 5, +3 dmg), Fire (wood 3 + ember gland,
  burns), Poison (wood 3 + scorpion stinger, poisons), 25 per craft at a Fletcher's Table (made at a knapping stone/
  workbench: wood 12 + flint 2), where ALL bows are now made; every bow uses one arrow a shot (the legendary too: shot or
  comet); never picked back up; ammo slot: an Ammo row in the bag (or right-click arrows), falls back to the next kind;
  an ammo counter by the hotbar while holding a bow. Radiant healer: like Thorium's healer (radiant damage + heals allies).
- Answers: "fix the trail" -> the comet's tail redrawn as one smooth tapering streak (soft blue glow, ice middle, white
  core), quick shots get smooth trails too (wip). Arrow recipes right; table recipe right. Next legendary: the SHIELD.
- Trail + arrows put live (Caleb yes). SHIELD: Dec 17 look (round like Terraria's Cobalt Shield, smooth dark abyss purple, a real glowing Leviathan heart in the middle); a tank/guardian class; left click bashes forward; right click: the heart pulses, healing you and hurting enemies near; preview first.
- Shield preview (previews/shield.html + shield-anim.gif): round abyss-purple shield with a beating, veined Leviathan heart; left click bash forward (lunge, arc, knockback); right click heart pulse (3 rings, +8 heal each, hurts enemies the ring passes; kept above the floor).
- Shield answers (Caleb 2026-12-19): bigger heart with more veins, more rim detail, and the shield FACING A DIRECTION (seen
  at an angle, turned the way you face); bigger bash shockwave; the heart keeps pulsing while right click is held; heal
  5% of your health per pulse; 6 s cooldown; while holding the shield, hits from the front do less damage; name: The
  Abyssal Aegis; one more preview before building.
- Shield preview v2: turned to face a direction (oval at an angle, thick edge showing), engraved rim with rivets and runes, bigger veined heart; bash = three big arcs (wider reach); pulses every 0.8 s while held, then 6 s to recharge.
- Shield built and put live (F9 > Legendary shield): The Abyssal Aegis, turned more (oval at sx 0.45), bash = lunge + 3 huge arcs (260, throws enemies), hold right click = pulse every 0.45 s up to 4 s then 6 s rest (heal 5% each, ring 150 px hurting 240), front hits halved, rings kept above your floor. Caleb 2026-12-19: 'add much more unnecessary vfx to all the weapons' (doing next).
- VFX layer built (v4vfx.js, wip): on all 4 legendaries in their own colours: aura, 6 orbiting motes with lightning crackles, rising sparks, ground glow (kept to the floor line), afterimages when fast; attack flash + burst + ring; hit bursts, 2 rings, glyph pops, shake, crit flash; kill explosions + shockwave + spark column. ~54 fps casting nonstop on the test machine.
- VFX v2 (Caleb 'more realistic vfx and even more'; bigger kills, hits, aura, crackles; normal weapons get smaller ones): sparks arc and fall (gravity), embers float, smoke puffs, falling debris on kills, light flashes light the cave, soft glowing waves, flickering tongues of aura, branching lightning between motes and bolts to the ground, mote streaks; normal weapons at 0.45 scale in their fx colour (fire/poison/lightning/plain). ~58 fps casting. wip. Next legendary: the crown-helm.
- VFX round 3 (Caleb 'more realistic': streak sparks bouncing off the floor, bloom, no floating glyphs, heat shimmer, light
  on walls/floor, lightning that flickers and lingers, dust from the ground; colours stay strong): done (wip). ~45 fps
  casting nonstop on the 2-core test machine (was 58; the heat shimmer costs most).
- Crown-helm answers: the helper is a floating crown of blades; it orbits you and strikes what comes close; look: a bone
  crown with a heart gem; just wear it (always there); preview first.
- VFX put live with a setting (Settings > Performance > Weapon effects: Full / Less (faster) / Off); the heat shimmer is off in Performance mode and in Less. Crown of blades: 12 blades; the bone crown with a heart gem is small and sits on the cap.
- Crown-helm preview (previews/crown.html + crown-anim.gif): small bone crown with a beating heart gem on the cap; 12 blades orbit on a tilted ring (back ones behind you), the near ones dart at an enemy within ~3 blocks, strike, and return, with pink-white trails.
- Crown-helm built + live (F9 > Legendary crown-helm): Crown of the Drowned King, head slot, def 6, small bone crown with a beating heart gem drawn on the cap (the game's helmet hidden under it), 12 abyss-purple blades on a tilted ring (back ones behind you), the nearest dart at enemies within 3 blocks (90 each), full weapon effects while worn. VFX: back-to-back hits (<130 ms apart) get small effects, no flash/shake, so rapid hitters don't white out the screen.
- Caleb 2026-12-19: crown blades above the head and larger (done: ring 16 px above the head, 30 wide, blades 1.7x);
  'what do you mean the sword and the knight's sword' -> there's one sword (the heirloom = knight); 5 legendaries done,
  3 left; send previews of them all; next: the SHURIKEN. Radiant healer: radiant hits heal nearby friends, holy light
  beams, a halo that heals over time, revive fallen friends. Real recipe (heirloom + Leviathan drop) after the last ones.
- 'fix all the shockwaves, make them look less bland on all weapons' -> every wave: soft fill, colour bands, a jagged
  bright 3-stroke edge, an echo ring, sparks riding out with it, a ripple; the shield's bash = glowing wedges with jagged
  edges, its pulses layered with a jagged edge. F9 bow gives 250 wooden + 100 fire + 100 poison arrows. Pillar: sparks
  spiralling up, lightning down its sides, a ring of energy at its foot, embers and dust from its foot. (wip)
- Put live (Caleb yes): shockwaves, crown blades above the head, F9 bow arrows, bigger pillar. SHURIKEN answers: blood red like the heart; left click throws a fan of 3; special = bursts into 8 fangs that fan out and curl back (Dec 17 plan); 6 points; preview first.
- Shuriken preview (previews/shuriken.html + shuriken-anim.gif): blood-red 6-point shuriken with a bone ring and a beating heart core; left click fan of 3 spinning; special: one big shuriken bursts into 8 fangs that fan out and curl back to you (kept above the floor).
- Heartrender preview v2: sharper hooked points thinning to needle tips; the fan of 3 bounces from enemy to enemy (3 each); throws 1-4 are fans, every 5th throw is the special (8 fangs that curl back). Name: The Heartrender. Caleb wants one more preview round before building.
- Heartrender v3: each of the 3 hunts a different enemy first, 3 bounces, then vanishes in a red spark; keep the fast-spin blur.
- Heartrender answers: 140 per hit; 2 fans a second; sounds: whirring spin, metal ting each bounce, a heartbeat on the 5th throw, a wet tearing sound for the fangs; 'more changes first' (asking which).
- Heartrender v4: bone blades with red edges round a heart core; longer trails + red sparks on every throw; the special: a huge heart-shaped shockwave at the burst, bigger fangs like real teeth (bone white, red root) leaving blood-red streaks.
- Heartrender built (v4heartrender.js, wip, NOT live; F9 > Legendary shuriken): fans of 3 (2/s) hunting different enemies, 140 a hit, 3 bounces then a red spark, whirring spin + ting; every 5th throw: big one bursts (heartbeat + wet tear) into 8 tooth fangs with blood-red streaks that curl back; full weapon effects in blood red. Caleb 2026-12-19: 'make the heart burst just a circle' -> the burst is now a big round jagged shockwave (game + preview). Next: the mine bag.
- Heartrender put live (Caleb yes). MINE BAG answers: Dec 17 plan (up to 8 mines out, each goes off after 20 s or when touched); thrown where you aim; dark abyss orbs with runes; explosion = a void implosion that pulls enemies in; preview first.
- Fix (Caleb's screenshot 2026-12-19: hero lost in the glow while wearing the crown underwater): the effects' aura and its tongues of light are drawn BEHIND the hero now, the orbiting motes' glows are smaller (wip, asking before live).

## 2026-12-19 (evening)
- Live: water fix (ocean light only over open space), sea beams, water more see-through, Performance mode keeps its lights and is as bright as normal, no delete box for worlds/characters (until Caleb says), own aura + extras per legendary (faint normally, full in fights), weapon glow edges (legendaries thick, element weapons faint), smooth light (setting, on by default), Blood Orbit (hold right click: 4 to 12 blades, full = flash, thrum, fang bursts), lamps flicker like a candle.
- Aura extras: sword ghost blades (swing after you), staff drowned hands (grab: enemies at 40% speed for 0.6 s), bow shooting stars, shield cracks of light, Heartrender veins + blood mist, crown ghost king (faint) + petals.
- Balance: Terraria-like curve. Steps = the mini bosses we talked about + the normal layer bosses. Legendaries endgame only (after the Leviathan). A few big new bosses wanted. Sheet "Stalagmere balance numbers" (Claude Sheet): Claude fills the New columns first, Caleb checks. Shuriken weakening: decide in the rebalance.
- Still to do: mine bag preview, lantern flail preview, real legendary recipe, rebalance.
- Rebalance answers (2026-12-19): normal enemies 3x health per layer (sort by where they spawn), 2 to 3 hits with the layer's
  gear; mini bosses stay random per world (suggested values in the sheet are each layer's middle); weapons 2x per layer;
  death drops 50% of rupees, pick them back up; legendaries stay in F9. Mini bosses = the 2 (planned 3) per deep layer
  arenas (v4minis); layer bosses = the Fangstone/Leafscale/Magmashell/Gravesteel bosses (planned, not built) + Leviathan.
- Crystal Spider Queen (first new big boss): a huge web cave (crystal webs, eggs, hidden layer-3 cavern); 3 phases: webs,
  then eggs that hatch, then shatters her crystal shell and gets fast; 5+ minutes with good gear; own theme.
- Spider Queen details: glassy crystal shell, a cluster of glowing eyes, crystal-spike legs (preview first). Phase 2: a few
  babies, 3 hits each. Phase 3 shatter: shards fly everywhere, the cave lights up from inside her, music changes, webs burn
  away. Drops: weapon material, a wing-like web glider, silk for armor. Death rupees: a glowing pile that stays forever.
  Aura extras: all fine as they are.
- 2026-12-20 (all live): bag (hotbar as top row, 40 bag slots, same-size slots, gear sets labelled, armour + ammo framed box right
  of the bag, real drag and drop, let go over the world to throw, right-drag spread, double-click gather (bag only), shift-click
  bag<->hotbar); legendary controls card (bottom right, 6 s then one line; normal weapons only once found); admin dummy (F9:
  normal / big / boss-sized 8x, stays where placed per world, DPS + total); grander shield (1.8x, rune ring, louder heart,
  giant ghost shield, crater on bash) that aims at the mouse; bow charge bursts kept; quick clicks always shoot; clear ripple
  shockwaves (sword none; pillar floor ring + dust + pull; comet sonic boom + ripple trail + star rings + push; bash cone +
  dust + push; clear pulse; shuriken burst ripple + red fangs; crown tiny; normal weapons faint, bigger on crits); bigger
  glowing projectiles shaped like themselves; smaller hit sparks; normal arrows stay plain.
- Next: legendary sprites (looks) with previews first; then chests like the bag; then balance sheet, Spider Queen.
- 2026-12-20 sword (live): symmetrical, original head, straight 5 px handle from the gem with its decorated end, a constant
  stream of small 3-shade runes down two side channels (slower), fuller, feathered guard, chevron grip, 35% bigger. Side
  zigzag straightened (test branch). Chests next: under the bag like Terraria, 60 slots, drag/spread/gather, shift-click,
  Take all / Put all / Quick stack / Sort, rename by clicking the title, crafting moves to the right while a chest is open.
- 2026-12-20 later (all live): chests under the bag (60 slots, drag/spread/gather, shift-click, Take all / Put all / Quick
  stack / Sort, rename, name on hover, lid creak); hotbar returns after the bag's X; admin dummy hitbox matches its drawing;
  god mode = endless mana; staff circle: hold right to charge (up to 3 s: grows, spins, glows, shakes, rising hum), let go:
  pillar 800-4000 with a bigger impact; sword normal swing x5 (Zenith unchanged); shield: right click = ground slam (leap ~8
  blocks, slam, huge shockwave, heals 10%, stronger from higher), perfect block = front hit within 0.3 s of a bash (no
  damage + counter), bash 1.5x far / 2x damage, ghost-shield trail, beating heart veins, orbiting runes, block sparks.
- Unsolved: hero invisible once after a comet while flying in noclip + god mode (could not reproduce).
- To do: other legendaries symmetrical/detailed like the sword; staff rune stream around the orb.

## Answers 2026-12-20 (bow v3, next steps)
- Blood Orbit enhancement: live.
- Bow v3 (ornate crystal): change the shape more; colours deep night blue; string a chain of tiny stars; gem bigger and
  brighter while charging; fins glow while charging, twinkle always, spread out at full charge; covering the hero is fine;
  keep the light arrow; add a whoosh to the shot sound.
- Next legendary: Crown. After the bow: mine bag / lantern flail.
- Legendaries obtained: a combo of the heirloom and a boss drop.
- Every legendary gets a right-click charge. Holding a legendary makes the hero's eyes glow.
- Not tried yet: Blood Orbit strength, invisible hero after a comet. Staff "and also" still unanswered.
- Bow shape A (wing of blades), stays 2 heroes; spinning star ring behind the gem; curled tips with stars drifting off;
  gem darker with other colours; crystal shards floating round it; tiny orbiting stars; lines join the fin tips at full
  charge; faint star trail as you aim; fins spread a lot and turn white-hot at full charge; whoosh bigger with charge.
- Mushroom head: players choose in hero selection (default not mushroom); existing mushroom heroes change to the new default;
  mushroom stays a choice.
- Eyes glow in the weapon's colour while holding a legendary.
- Crown is armour: no abilities, insane passives instead.
- Legendaries: the heirloom awakens on the boss kill.
- Mine bag: Caleb asked "?" (explain what it was).
- Lantern flail: lights up as you swing, burns what it hits, lights the cave when held, spins round you on right click, radiant damage.
- Staff (14:20): the falling magic beam much much more insane, with bigger sounds and screen shake.
- LIVE 2026-12-20: staff v4 (beam from the sky through every layer; charge float 1 block; rocks fall back down).
- Hero maker: Caleb first said make me pick everything, then "dont make it so you have to choose": live version only
  starts new heroes with no head (bare); nothing is forced; Randomize counts. Old mushroom heroes turned bare once.
- Mine bag = a landmine bag for bombs.
- LIVE 2026-12-20 15:xx: screen-goes-wrong fix (canvas state reset each frame; Caleb: whole screen went wrong after any
  star rain, zooming fixed it); staff 9 s charge, less shake, more sounds, beam continues down through open air.
- Bow A v2: Caleb wants the fins smaller but more detailed and constellation themed (not live yet).
- Crown passives: enemies near you get weaker; its ghost blades hit by themselves.
- Lantern flail: more healing themed look; holy white-gold fire.
- Landmine bag: implosion 8 blocks; breaks only dirt and stone; glowing rune mines; big boom; a little self damage;
  heirloom + boss drop; (Dec 17/19: up to 8 out, 20 s or touched, thrown where you aim, void implosion pulls in).
- LIVE 2026-12-20 ~16:00: the grand bow (shape A, 3.5 heroes, constellation themed, black space crystal + silver plates
  (every other segment) + starlight veins + silver-blue crescent moon tips, white-blue at full charge) and its right
  click (hold 3 s: 5-20 stars; flies flat; hangs 0.5 s; all burst with a deep thump; homing stars 2x; 6 s cooldown; 1 arrow).
- Crown passives: enemies near you 40% weaker; ghost blades hit by themselves for 100.
- Lantern flail heals: its light heals friends nearby, each hit heals you a bit, right-click spin heals over time, kills drop healing motes.
- Mine bag extras: mines visible to other players; mines pulse faster before going off.
- LIVE: crown passives. Landmine answers: rune more detailed; implosion a pure black hole; then an extremely short massive
  flash; 1000 damage; 1 s pull; thrown to the mouse, any distance on screen. Next: lantern flail, then the rune chambers
  (Caleb 15:55: "after this we need to work on the rune chambers").
- Caleb 15:54 "wheres the minimap": it shows top right in a fresh game (dark box, 'Hide minimap (N)'); asked where it's missing.
- RUNE CHAMBERS redesign (Caleb 2026-12-20): the entrance (the big round rune door, now) teleports you to a separate empty
  chamber so it doesn't take up space in the world. Found by the deep hum (now) + the rune keeper gives a hint + a faint
  blue light leaks from the door. Teleport: the screen ripples like water. A long hall, 1000 blocks long. Everything
  black with the glossy look of marble; no light source (a small blue light makes everything seem like marble).
  Traps (spikes from the floor, swinging blades, falling floor tiles, sweeping rune beams), very rare so they surprise;
  they do damage. No puzzles. Anvil at the far end: wakes your rune, upgrades your rune, upgrades weapons. A door appears
  after you finish to get out. Solved once for good. The Stalagmere hall by town stays as it is but only for simpler things.
- Minimap: works; make it bigger with a round frame.
- Lantern flail: a glass orb lantern with a heart inside, on a chain of light.
- Caleb 15:58: make all the text in the game pixelated.
- LIVE 2026-12-20 ~18:10: pixel text (outline everywhere, menus too).
- Rune chamber more answers: you can't see the roof; no minimap or map in there and no GUI at all on screen; floor has a
  shine line, no reflection; nothing along the way, empty and eerie (only the rare traps, ~6, random each visit).
  Weapon upgrades: 10 levels, a new move at max; cost: ore for early levels, a boss drop for the last. Rune shards:
  "think of a new unique mechanic" (to propose).
- Rune shards (Caleb's idea): a pillar of light that has to be uncovered, then a minigame is played (details asked).
- Chamber: no GUI; the screen edge goes red when hurt; die -> start of the chamber again; alone only (no multiplayer);
  normal walking speed; sound = echoing footsteps, otherwise total silence; the floor shine line faint blue; when you
  finish, the exit door rises from the floor in front of you.
- Plan: entering swaps the world for a separate 1000-block hall built for the visit (the world untouched, restored
  exactly on leaving); saving, map and minimap pause inside.
- Pillars of light: buried in each layer's rock, 12 per layer, a crystal column glowing inside, "they are what give the
  runes" (to clarify: replace the tablets?), rhythm minigame (hit keys as rings reach the pillar), 1 shard each, once
  only. Shards for rune upgrades and weapon upgrades.
- Hall v1 feedback: make everything glow slightly blue incl. the background; "stop making things not pixelated, it's not
  good, just make a simple door" (keep everything pixel art: no smooth shapes/gradients); quest text only near the anvil;
  pillars give rune shards; rhythm minigame = arrow keys, 4 lanes; a miss = try again right away; old caverns removed: yes;
  finish traps and looks before live.
- 18:53-18:57 Caleb: attacks should go where the cursor is, not the way you walk -> it's the legendary sword: its swing
  hits on the walking side (clicking once or holding while walking). (Right-click facing fix also on wip.)
- Staff: head = stone rings orbiting the orb, bigger more detailed head, more glow and runes, much more legendary and
  ancient; orbs bigger and brighter, explode (2 blocks), chain 2 jumps; circle more runes and detail; beam more detail
  inside; bigger impact; sound; a little less shake.
- ALL charge-up attacks (all weapons): make it much more obvious when charging; make cooldowns more obvious.
- Auras: the flat-bottom ones (rely less on the ground), brighter, more particles, different per weapon: show options first.
- Bow left-click charge: the rain from the sky much much more arrows, not completely accurate, like rain, for crowd control.
- Rune hall: weapon upgrades at the anvil: yes, go ahead.
- 19:00-19:03 Caleb: the sword's throw at the sword's real size (done, wip); the normal swing's impact grander (done, wip);
  ALL legendary right clicks as grand as the staff's; the shield still needs much more work.
- Answers 19:05: put live the facing fixes, star rain, full-size thrown sword, grander impacts. Shield: look (bigger, more
  detail), bash, ground slam, blocking/perfect block, more mechanics; all these weapons should work better in the air (not
  touching the ground); shield left click aimed above 90 degrees left or right gives weird white lines (bug). Shield slam
  grand: pillars of stone burst up, a huge leap with a charge-up, the ground cracks in a wide circle. Sword right click:
  keep the parry, make it grander. Blood Orbit: a giant blood heart forms while charging, the screen pulses red with the
  heartbeat, blades become huge on release, a blood explosion at the end. Bow constellation: the sky goes dark and stars
  appear, a giant constellation figure drawn in the sky, much bigger explosions, time slows as it lands, constellations
  look much more like real stars. Charging (all weapons): the weapon glows brighter and shakes, a rising sound, a flash +
  sound when full. Cooldowns: the weapon greys out until ready, a 'ready' chime and sparkle.
- 19:15 answers: live only the fixes (shield white lines, rings in the air). Specials as grand as the beam; charge time
  different per weapon; screen take-over only at full charge; cooldowns 10-30 s; each special its own cost (mana, health,
  arrows...); legendaries way stronger (end-game); every legendary a passive but not as insane as the crown's.
  Shield: bash dashes further and stuns; blocking stays always-front; new: protect allies behind you + taunt; look: 2x the
  hero, a beating heart that pulses, spikes and runes round the rim, a glowing abyss eye in the middle; slam leap grows
  with charge up to 30 blocks, or stops 5 blocks below a roof; no stone pillars; from the air the slam dives straight
  down. Sword parry grander: time slows, a huge counter-slash, a ring of ghost swords bursts out, a ring of light + big sound.
  (Staff/shuriken/bow question box failed: re-ask.)
- 19:18 "make sure all the weapons work very well under water": tested every legendary attack on land vs under water
  (pinned, camera snapped): all hit with similar damage (sword 3664/4512, staff orbs 2377/2446, beam 1490/1424, bow click
  539/692, comet 5812/2643 (random rain), bash 1953/2751, shuriken 695/679, orbit 851/872). Under water the hero is hard to
  see in deep dark water behind effects (asked).
- 19:21 Caleb: after it's all made, make a spreadsheet explaining all the attacks and ultimates.
- 19:30 answers: water feels fine, no look change. Staff: 5 orbs per cast, chain = a beam of void light. Shuriken left
  click: bounce between more enemies. Blood heart: behind the hero, huge. Bow slow-mo: half speed for 0.5 s. Real
  constellations: all of them (real ones).
- 19:33 sword combo: three different swings then the throw (done on wip: rising slash, wide spin, heavy overhead chop
  that shocks the ground, throw) -> Caleb: show me first.
- 19:34 bug: with nothing equipped, clicking empty air or hitting a block spawns a coloured shockwave.
- 19:35 test arena from F9: all zones side by side (flat stone, platforms at heights, a pool, walls); scenarios: 1 / 5 /
  20 enemies, flying enemies, a real boss, admin dummies in a row (sizes); enemies harmless; extras: DPS readout, give all
  legendaries, reset arena, slow-motion toggle; back: F9 button returns you to where you were.
- 19:45 answers: sword combo live; crown click-shockwave fix live; staff orbs: less screen shake and the void beam even
  more powerful, then live. Arena: 400 wide, plain grey test blocks, slow-mo half speed, flying admin dummies, the biggest boss.
- 19:42 Caleb: the bow still does an effect when things run into it (ask what); the shield jump much much higher and the
  dash further. 19:43: after making all this live: add more trinkets (movement speed and much more) and more random
  structures underground.
- 19:45 Caleb sent a 'weird water bug' screenshot (dark cave, odd water surface lines) - asked for details.
- 19:49 Caleb: work on the Leviathan after the next thing.
- Shield (wip): slam = hold right to charge 2 s, leap 8-30 blocks (5 below a roof), from the air straight down, lands
  harder from higher with cracks in a wider circle; bash: 14 blocks (held at speed 0.24 s), stuns 1.2 s (not big ones).
  Found: the rock's 'full stop when you let go' cancelled every weapon dash unless a direction was held: fixed with a
  short dash window (P.v4dashUntil).
- 19:55 answers: shield: carry more and jump higher; roof: jump till 5 blocks under the top, then crash back down.
  Water bug: water not filling a gap, by Stalagmere. Bow: when an enemy touches you holding the bow, sparks/flash ->
  should do nothing at all. Next thing = finishing the shield, then the Leviathan: its attacks, its arena, a bit more
  visible and on your screen more, hitboxes especially need changing, 1/4 of the current health (Caleb 19:52).
- 19:53 Caleb: fewer arrows in the star rain (now 60-160).
- 19:54 Caleb: the constellation attacks need much more finesse; work on all that now and add it (sky darkens + stars appear, a giant constellation figure in the sky, bigger explosions, half-speed 0.5 s as it lands, real constellations).
- 20:00 answers: shield = just a heart, no eye; fewer bigger spikes plus spikes on all sides; 2.5 heroes. Constellation:
  lines draw star to star one after another, stars glide smoothly into shape, exact real star positions and brightness,
  soft sparkle and twinkle (not chunky), more grand; the giant figure fills the whole sky behind; everything dims except
  stars and enemies; each real constellation its own effect (option B) for Caleb to test and choose.
- 20:05 answers: constellations: scroll picks while holding right click (then: plain scroll with the bow out); all seven
  about equal; sky copy 80%, faint; no name under it; dim as is; cooldown 3-15 s by size; live.
- 20:14 Caleb: all weapons clearly visible underwater. Answers: live; auras same as on land; enemies and players clear
  too; lots of bubbles when swinging; attacks the same as on land; rain amount right.
- Constellation wheel: bottom left by the mana crystal; a polygon with as many sides as constellations, a selector,
  scroll to switch; hover = summary in the bottom-right help box. Then: part of the rock, black space crystal like
  the bow, chosen one bigger in the middle, plain scrolling with the bow out, soft star chime; live.
- 23:00 Caleb: the sword's third swing repeats the second in the air. Answer: an X cross-slash (two quick cuts); live.
- Shield answers: real beating heart (faster when hurt), 12 medium spikes (then smaller), dark purple stone, tall oval,
  spikes glow red on a bash; cover allies 6 blocks behind (75% less damage, faint pink dome); taunt always while
  holding it, 20 blocks; small red heart only over enemies chasing you; no passive. All live 23:20 (with the X cut,
  the charge/cooldown cues and no aura flare on touch).
- Next: sword parry / shuriken specials. Leviathan later: keep its look, just fix it.
- 23:22 Caleb: the constellation tip always shown (not only on hover), obviously tied to its constellation.
- 23:24-00:02 answers: bow right click = four combos (Orion homing+bursts, Scorpius sting+poison stars, Cassiopeia
  freeze+shatter beams, Leo lion charge+roar), each its own colour; 3 s charge (weaker early), screen darkens, stars
  appear, figure draws itself, choir + shake; falls from the sky, cinematic, screen shockwave; 5x, 15 s; comet = ~5
  heavenly rods (through the rock above). Live. Arena: Rivals look (light grey grid, bright, ramps/platforms; same
  layout), small pool, all bosses list, fight-back toggle (not below 1), damage log, others can join, upbeat music;
  dummies instead of enemies (1/5/20); F9 opens the menu; only long cooldowns cleared; less idle shake.
  Staff right click: less shake, a better full-charge sound.
- 00:02 falling constellations: rods = crystal spear with a star core ("shooting star mod"); figure fills the screen;
  stars leave long trails, the sky cracks open (deep space inside), growing rumble, zodiac target ring with symbol;
  landing: stars explode one after another, lines flash and shatter like glass, a huge column of starlight, the figure
  rises back and fades; each acts out its attack (Orion draws his bow then fires; Leo roars then charges; Scorpius
  claws pinch then sting; Cassiopeia's throne slams, ice spreads, then beams); deep boom + long echo; ~5 s; you keep
  playing; no camera moves.
- Shield: after the jump, slam straight down like a meteor; crater scales with height up to 4x; rocks fly, screen
  shockwave, enemies launched up, the heart pulses (heal); 2x slam damage; aggro mark = red horned skull; the cover
  dome only when an ally is inside (both see it).
- Character customization: some labels wrong (arms said long arms with pebble fists).
