# Mini Scene Card Art Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current repeated tribe-shared card illustrations with unique mini-scene SVG art for every currently implemented card.

**Architecture:** Keep the existing card rendering system and collection UI intact, but move card art from shared tribe-level assets to per-card SVG assets. Update the card data table so each card points to its own scene file, then verify the collection, deck, battle, and reward cards all resolve the new assets cleanly.

**Tech Stack:** SVG assets, vanilla JavaScript card data, Node test runner

---

### Task 1: Add Per-Card Art Mapping

**Files:**
- Modify: `src/game/data/cards.js`
- Test: `tests/*.test.js`

- [ ] Add unique `art` ids for each currently implemented card instead of shared `wolf`, `fox`, or `owl` values.
- [ ] Keep the existing card behavior unchanged.
- [ ] Run `node --test tests/*.test.js` and confirm the suite still passes.

### Task 2: Create Mini-Scene SVG Assets

**Files:**
- Create: `src/assets/cards/young-wolf.svg`
- Create: `src/assets/cards/bite.svg`
- Create: `src/assets/cards/howl.svg`
- Create: `src/assets/cards/blood-hunt.svg`
- Create: `src/assets/cards/alpha-leader.svg`
- Create: `src/assets/cards/full-moon.svg`
- Create: `src/assets/cards/sneaky-fox.svg`
- Create: `src/assets/cards/poison-fang.svg`
- Create: `src/assets/cards/illusion.svg`
- Create: `src/assets/cards/confuse.svg`
- Create: `src/assets/cards/pickpocket.svg`
- Create: `src/assets/cards/fox-elder.svg`
- Create: `src/assets/cards/wise-owl.svg`
- Create: `src/assets/cards/ancient-knowledge.svg`
- Create: `src/assets/cards/arcane-feather.svg`
- Create: `src/assets/cards/night-vision.svg`
- Create: `src/assets/cards/wind-gust.svg`
- Create: `src/assets/cards/owl-sage.svg`
- Create: `src/assets/cards/forest-blessing.svg`
- Create: `src/assets/cards/moon-shard.svg`
- Create: `src/assets/cards/sun-bark-talisman.svg`

- [ ] Create one small cute mini-scene SVG per implemented card using the approved art direction.
- [ ] Keep scenes simple, readable, and stylistically matched.
- [ ] Avoid changing card frame layout during this pass.

### Task 3: Visual Verification Pass

**Files:**
- Modify: `src/styles.css` only if needed for readability polish
- Test: `tests/*.test.js`

- [ ] Run `node --test tests/*.test.js` again and confirm it still passes.
- [ ] Refresh the local app and verify:
  - collection cards no longer repeat art within the same tribe
  - battle hand shows different art for different cards
  - current deck strip uses the new assets
  - no broken or missing art panels appear

### Task 4: Small Readability Cleanup

**Files:**
- Modify: `src/styles.css` if needed

- [ ] If some mini scenes read poorly at small size, make only minimal visual adjustments such as icon scale, panel crop, or contrast.
- [ ] Do not redesign the overall card layout in this pass.
