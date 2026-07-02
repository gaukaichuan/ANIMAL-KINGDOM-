# Cute Card Icons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current placeholder card art with cute sticker-style SVG icons for Wolf, Fox, Owl, Spell, and Equipment cards.

**Architecture:** Keep the existing card rendering system and swap only the art assets plus the one equipment card mapping that still points at the spell icon. Use simple SVG sticker illustrations with thick outlines and soft shapes so the deck looks unified without changing card layout logic.

**Tech Stack:** SVG assets, vanilla JavaScript card data, Node test runner for regression verification

---

### Task 1: Replace Sticker Art Assets

**Files:**
- Modify: `src/assets/cards/wolf.svg`
- Modify: `src/assets/cards/fox.svg`
- Modify: `src/assets/cards/owl.svg`
- Modify: `src/assets/cards/spell.svg`
- Create: `src/assets/cards/equipment.svg`
- Modify: `src/game/data/cards.js`
- Test: `tests/*.test.js`

- [ ] **Step 1: Replace the tribe and spell SVGs with cute sticker-style icons**

Update the four existing SVG files so each uses:
- rounded face-centered composition
- thick dark outline
- blush cheeks
- soft decorative accents

- [ ] **Step 2: Add a dedicated cute equipment icon**

Create `src/assets/cards/equipment.svg` as a sticker-style charm or fang icon with the same visual family.

- [ ] **Step 3: Point equipment cards at the new equipment asset**

Change `sun-bark-talisman` in `src/game/data/cards.js` from `art: 'spell'` to `art: 'equipment'`.

- [ ] **Step 4: Run regression tests**

Run: `node --test tests/*.test.js`
Expected: PASS

- [ ] **Step 5: Refresh the running local server page and visually verify**

Check that:
- Wolf, Fox, Owl, Spell, and Equipment cards all show cute icons
- icons are readable in the hand
- no card art is missing
