# Kingdom Hub Build Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the prototype into a persistent Kingdom Hub game loop with saved profile data, hub navigation, saved decks per leader, and expeditions launched from the hub.

**Architecture:** Add a persistent profile layer alongside the active expedition state. Keep battle logic mostly intact, but load decks from profile state and route end-of-run progression back into the hub. Persist the profile in browser storage and keep the pure progression helpers testable from Node.

**Tech Stack:** Vanilla JavaScript ES modules, localStorage, Node test runner

---

### Task 1: Add Persistent Profile State

**Files:**
- Create: `src/game/profile.js`
- Modify: `src/game/state.js`
- Modify: `tests/engine.test.js`

- [ ] Add pure helpers for default profile creation, saved decks, owned card tracking, and reward application.
- [ ] Change initial app state so the game opens on the hub with a profile object instead of the old menu-first flow.
- [ ] Verify with a failing-then-passing test that runs can load decks from profile data.

### Task 2: Build The Hub Screens

**Files:**
- Modify: `src/game/render.js`
- Modify: `src/styles.css`
- Modify: `tests/smoke.test.js`

- [ ] Add a Kingdom Hub home screen with top currencies, left nav, center expedition panel, right-side info cards, and bottom deck strip.
- [ ] Add simple deck, collection, leaders, shop, relics, and quests screens or panels with enough structure to make the hub usable.
- [ ] Verify render output includes the new hub labels and deck management sections.

### Task 3: Connect Hub Flow To Expeditions

**Files:**
- Modify: `src/main.js`
- Modify: `src/game/state.js`
- Modify: `src/game/engine.js`
- Modify: `tests/engine.test.js`

- [ ] Start expeditions from the hub using the selected leader’s saved deck.
- [ ] Apply gold and claimed cards back into the persistent profile.
- [ ] Return to the hub on expedition completion instead of resetting to a temporary menu flow.
- [ ] Save profile changes to browser storage after interactions.

### Task 4: Verify

**Files:**
- Test: `tests/*.test.js`

- [ ] Run the full test suite.
- [ ] Refresh the local server page and verify the hub opens first, expeditions still run, and rewards persist after the run.
