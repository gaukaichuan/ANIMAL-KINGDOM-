# Kingdom of Beasts Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable local browser prototype of Kingdom of Beasts with leader select, branching map, single-target battles, slot-based summoning, auto/manual play, picture-style cards, and starter deck content for Wolf, Fox, and Owl.

**Architecture:** Use a static browser app with small focused JavaScript modules. Keep rules logic in pure functions where possible so battle flow, map progression, and card effects can be tested with Node's built-in test runner. Render the game with DOM updates and styled picture-forward card components using local SVG or emblem art.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, Node built-in test runner

---

## File Structure

- `index.html`
  - App shell and mount points for menu, leader select, map, battle, and rewards.
- `src/styles.css`
  - Full visual system, layout, card art framing, tribe colors, buttons, and responsive styling.
- `src/main.js`
  - Bootstraps the app and wires rendering to state transitions.
- `src/game/state.js`
  - Creates initial run state, battle state, and immutable-like update helpers.
- `src/game/data/leaders.js`
  - Leader definitions and starter deck lists.
- `src/game/data/cards.js`
  - Card database for Wolf, Fox, Owl, plus a few neutral enemy-facing cards and reward pool metadata.
- `src/game/data/enemies.js`
  - Enemy definitions for normal, elite, and boss fights.
- `src/game/map.js`
  - Map generation and node progression helpers.
- `src/game/engine.js`
  - Turn flow, card play resolution, summon placement, auto-play logic, combat resolution, and reward generation.
- `src/game/render.js`
  - Screen rendering and event bindings.
- `src/assets/cards/*.svg`
  - Local picture-style card art assets or tribe emblems.
- `tests/map.test.js`
  - Map generation and progression tests.
- `tests/engine.test.js`
  - Battle, summon placement, auto-play, and reward flow tests.

### Task 1: Scaffold The Playable App Shell

**Files:**
- Create: `index.html`
- Create: `src/styles.css`
- Create: `src/main.js`

- [ ] **Step 1: Write the failing test for app bootstrap expectations**

Create `tests/smoke.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialAppState } from '../src/game/state.js';

test('initial app state opens on main menu', () => {
  const state = createInitialAppState();
  assert.equal(state.screen, 'menu');
  assert.equal(state.run, null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/smoke.test.js`
Expected: FAIL because `src/game/state.js` does not exist yet.

- [ ] **Step 3: Create the minimal app shell and state module**

Create `index.html` with a root container and module script:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kingdom of Beasts</title>
    <link rel="stylesheet" href="./src/styles.css" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./src/main.js"></script>
  </body>
  </html>
```

Create `src/game/state.js`:

```js
export function createInitialAppState() {
  return {
    screen: 'menu',
    run: null,
  };
}
```

Create `src/main.js`:

```js
import { createInitialAppState } from './game/state.js';

const app = document.querySelector('#app');
const state = createInitialAppState();

app.innerHTML = `<main><h1>Kingdom of Beasts</h1><button type="button">Start Run</button></main>`;

window.__kingdomOfBeasts = state;
```

Create `src/styles.css` with a visible prototype baseline:

```css
body {
  margin: 0;
  font-family: Georgia, serif;
  background: linear-gradient(180deg, #13261d, #2f4731 55%, #e0c38d);
  color: #f8f2de;
  min-height: 100vh;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/smoke.test.js`
Expected: PASS

### Task 2: Add Data Models For Leaders, Cards, And Enemies

**Files:**
- Create: `src/game/data/leaders.js`
- Create: `src/game/data/cards.js`
- Create: `src/game/data/enemies.js`
- Modify: `src/game/state.js`
- Test: `tests/engine.test.js`

- [ ] **Step 1: Write the failing test for starter deck creation**

Create `tests/engine.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRunFromLeader } from '../src/game/state.js';

test('creating a wolf run loads a starter deck and leader stats', () => {
  const run = createRunFromLeader('wolf-alpha');
  assert.equal(run.leader.id, 'wolf-alpha');
  assert.ok(run.deck.length >= 8);
  assert.ok(run.deck.includes('young-wolf'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/engine.test.js`
Expected: FAIL because `createRunFromLeader` is missing.

- [ ] **Step 3: Add leader, card, and enemy seed data with starter deck support**

Implement three leaders and an initial card set in data modules, then extend `src/game/state.js` with `createRunFromLeader(leaderId)`.

Required content:
- Wolf: `young-wolf`, `bite`, `howl`, `blood-hunt`, `alpha-leader`, `full-moon`
- Fox: `sneaky-fox`, `poison-fang`, `illusion`, `confuse`, `pickpocket`, `fox-elder`
- Owl: `wise-owl`, `ancient-knowledge`, `arcane-feather`, `night-vision`, `owl-sage`, one direct-damage spell adapted from `wind-gust`
- A few neutral support cards for rewards
- At least 3 normal enemies, 2 elites, 1 boss

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/engine.test.js`
Expected: PASS

### Task 3: Build Map Generation And Run Progression

**Files:**
- Create: `src/game/map.js`
- Modify: `src/game/state.js`
- Test: `tests/map.test.js`

- [ ] **Step 1: Write the failing test for branching map creation**

Create `tests/map.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMap } from '../src/game/map.js';

test('map contains battles and ends with a boss node', () => {
  const map = createMap();
  assert.ok(map.length >= 5);
  assert.equal(map.at(-1).type, 'boss');
  assert.ok(map.some((node) => node.type === 'campfire'));
  assert.ok(map.some((node) => node.type === 'shop'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/map.test.js`
Expected: FAIL because `src/game/map.js` does not exist yet.

- [ ] **Step 3: Implement map generation and run progression helpers**

Create `src/game/map.js` with deterministic-enough small-map helpers. Extend state creation so a new run contains a map, current node index, gold, and HP tracking.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/map.test.js`
Expected: PASS

### Task 4: Implement Battle Engine, Slot Summoning, And Auto Play

**Files:**
- Create: `src/game/engine.js`
- Modify: `src/game/state.js`
- Modify: `tests/engine.test.js`

- [ ] **Step 1: Write failing tests for summon placement and auto turn flow**

Append to `tests/engine.test.js`:

```js
import { createBattleState, playCard, runAutoTurn } from '../src/game/engine.js';

test('playing a companion card places it into the chosen open slot', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const wolfIndex = battle.hand.findIndex((cardId) => cardId === 'young-wolf');

  const nextBattle = playCard(battle, wolfIndex, { slot: 2 });

  assert.equal(nextBattle.allies[2]?.cardId, 'young-wolf');
});

test('auto turn fills empty slots before using attack cards', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');

  const nextBattle = runAutoTurn(battle);

  assert.ok(nextBattle.allies.some(Boolean));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/engine.test.js`
Expected: FAIL because battle helpers do not exist yet.

- [ ] **Step 3: Implement the minimal battle engine**

Implement:
- `createBattleState(run, enemyId)`
- `playCard(battle, handIndex, options)`
- `endTurn(battle)`
- `runAutoTurn(battle)`
- support for attack, spell, and companion cards
- three ally slots
- enemy intent and damage resolution
- simple bleed, poison, wisdom, and armor handling
- reward generation after a win

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/engine.test.js`
Expected: PASS

### Task 5: Render The Full Playable UI

**Files:**
- Create: `src/game/render.js`
- Modify: `src/main.js`
- Modify: `src/styles.css`
- Create: `src/assets/cards/wolf.svg`
- Create: `src/assets/cards/fox.svg`
- Create: `src/assets/cards/owl.svg`
- Create: `src/assets/cards/spell.svg`

- [ ] **Step 1: Write the failing test for battle render state**

Append to `tests/smoke.test.js`:

```js
import { renderScreen } from '../src/game/render.js';

test('renderScreen returns battle markup containing a hand area', () => {
  const html = renderScreen({
    screen: 'battle',
    run: {
      leader: { name: 'Wolf Alpha' },
      battle: { hand: [], allies: [null, null, null], enemy: { name: 'Boar' } },
    },
  });

  assert.match(html, /Hand/i);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/smoke.test.js`
Expected: FAIL because `renderScreen` does not exist yet.

- [ ] **Step 3: Implement render helpers and visual card layout**

Implement renderers for:
- main menu
- leader select
- map
- battle
- reward screen
- run-end summary

Visual requirements:
- picture-style cards with local art or emblem panels
- visible tribe colors
- enemy panel, ally slots, and card hand
- auto/manual toggle
- responsive layout that still works on smaller screens

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/smoke.test.js`
Expected: PASS

### Task 6: Wire Interactions Into A Complete Playable Loop

**Files:**
- Modify: `src/main.js`
- Modify: `src/game/state.js`
- Modify: `src/game/engine.js`
- Modify: `src/game/render.js`
- Modify: `tests/engine.test.js`

- [ ] **Step 1: Write the failing test for winning a battle and receiving rewards**

Append to `tests/engine.test.js`:

```js
import { resolveBattleOutcome } from '../src/game/engine.js';

test('winning a battle returns a reward choice screen', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const finished = resolveBattleOutcome({
    ...battle,
    enemy: { ...battle.enemy, hp: 0 },
  });

  assert.equal(finished.result, 'victory');
  assert.ok(finished.rewards.length > 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/engine.test.js`
Expected: FAIL because battle completion flow is incomplete.

- [ ] **Step 3: Implement the complete loop**

Wire the UI so the player can:
- start from menu
- choose a leader
- choose map nodes
- enter battles
- play cards manually
- toggle auto play
- win or lose
- claim a card reward
- continue to the next node
- reach and resolve a boss fight

- [ ] **Step 4: Run test suite to verify it passes**

Run: `node --test tests/*.test.js`
Expected: PASS

### Task 7: Final Verification And Local Deliverable Check

**Files:**
- Modify: `index.html`
- Modify: `src/styles.css`
- Modify: `src/main.js`
- Test: `tests/*.test.js`

- [ ] **Step 1: Perform a focused polish pass**

Check:
- buttons always visible
- card text readable
- summon slot selection understandable
- victory and defeat states clear
- no missing art panels

- [ ] **Step 2: Run full test suite**

Run: `node --test tests/*.test.js`
Expected: PASS

- [ ] **Step 3: Open the app locally for manual verification**

Open `index.html` in the browser or serve the workspace and verify:
- menu appears
- leader selection works
- one full run can be played
- auto and manual both function

- [ ] **Step 4: Record any last-minute fixes and keep the final app runnable without extra setup**

Ensure the user can run the prototype locally by opening `index.html` or serving the workspace with a simple local static server.
