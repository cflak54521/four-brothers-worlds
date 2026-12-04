© 2026 Isaac Flake. All Rights Reserved.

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
- Next: 2b (crafting), then 2c (menus).
