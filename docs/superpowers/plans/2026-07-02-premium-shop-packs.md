# Premium Shop Packs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add gem-based premium packs with pack art, rarity odds, and permanent collection rewards to the Kingdom Hub shop.

**Architecture:** Introduce a dedicated shop data module that owns pack definitions and reward rolling so the UI and click handlers can stay simple. Update the hub shop renderer to show gold items separately from premium packs, add an in-shop odds panel, and wire purchases through the existing permanent profile flow.

**Tech Stack:** Vanilla JavaScript modules, template-string rendering, CSS, Node test runner

---

### Task 1: Add tests for premium shop rendering and pack reward logic

**Files:**
- Modify: `tests/smoke.test.js`
- Modify: `tests/engine.test.js`
- Test: `tests/smoke.test.js`
- Test: `tests/engine.test.js`

- [ ] **Step 1: Write the failing smoke test for premium shop UI**

```js
test('shop render shows premium gem packs and odds controls', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'shop';

  const html = renderScreen(state);

  assert.match(html, /Premium Packs/i);
  assert.match(html, /Moonlit Pack/i);
  assert.match(html, /Royal Pack/i);
  assert.match(html, /Mythic Pack/i);
  assert.match(html, /See Odds/i);
});
```

- [ ] **Step 2: Write the failing logic tests for premium pack opening**

```js
import { openShopPack } from '../src/game/data/shop.js';

test('opening a premium pack spends gems and grants multiple cards', () => {
  const opened = openShopPack('moonlit-pack', () => 0.01);
  assert.equal(opened.cards.length, 2);
  assert.equal(opened.currency, 'gems');
  assert.equal(opened.price, 80);
});

test('opening a mythic pack can expose rarity odds metadata', () => {
  const opened = openShopPack('mythic-pack', () => 0.95);
  assert.equal(opened.odds.legendary, 10);
  assert.equal(opened.cards.length, 4);
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `node --test tests/smoke.test.js tests/engine.test.js`
Expected: FAIL because premium shop packs and `openShopPack` do not exist yet.

- [ ] **Step 4: Commit the failing tests checkpoint**

```bash
git add tests/smoke.test.js tests/engine.test.js
git commit -m "test: cover premium shop packs"
```

### Task 2: Create shop pack data and reward rolling helpers

**Files:**
- Create: `src/game/data/shop.js`
- Modify: `src/game/data/cards.js`
- Test: `tests/engine.test.js`

- [ ] **Step 1: Add a dedicated shop data module**

```js
const shopItems = [
  { id: 'pack', kind: 'pack', currency: 'gold', price: 150, cardCount: 1 },
  { id: 'moonlit-pack', kind: 'pack', currency: 'gems', price: 80, cardCount: 2 },
];
```

- [ ] **Step 2: Add rarity buckets and weighted rolling**

```js
function rollRarity(odds, random = Math.random) {
  const roll = random() * 100;
  if (roll < odds.common) return 'common';
}
```

- [ ] **Step 3: Export helpers the UI can consume**

```js
export function getShopItems() {
  return shopItems.slice();
}

export function getShopItem(itemId) {
  return shopItems.find((item) => item.id === itemId);
}

export function openShopPack(itemId, random = Math.random) {
  return { cards, currency: item.currency, price: item.price, odds: item.odds };
}
```

- [ ] **Step 4: Run the targeted tests**

Run: `node --test tests/engine.test.js`
Expected: PASS for the new pack-opening logic tests

- [ ] **Step 5: Commit**

```bash
git add src/game/data/shop.js src/game/data/cards.js tests/engine.test.js
git commit -m "feat: add premium pack reward data"
```

### Task 3: Render premium pack cards and the odds panel in the shop

**Files:**
- Modify: `src/game/render.js`
- Modify: `src/styles.css`
- Test: `tests/smoke.test.js`

- [ ] **Step 1: Replace hardcoded shop buttons with data-driven sections**

```js
const goldItems = shopItems.filter((item) => item.currency === 'gold');
const premiumItems = shopItems.filter((item) => item.currency === 'gems');
```

- [ ] **Step 2: Render a premium card layout with pack art**

```js
<div class="kob-shop-pack-art" style="background-image:url('${item.art}')"></div>
<button data-action="buy-shop-item" data-item="${item.id}">Open</button>
<button data-action="show-pack-odds" data-item="${item.id}">See Odds</button>
```

- [ ] **Step 3: Add a compact odds panel inside the shop**

```js
${oddsItem ? `
  <aside class="kob-odds-panel">
    <h3>${oddsItem.name} Odds</h3>
  </aside>
` : ''}
```

- [ ] **Step 4: Add CSS for pack art cards and the odds panel**

```css
.kob-shop-pack-card { display: grid; }
.kob-shop-pack-art { height: 120px; }
.kob-odds-panel { border-radius: 20px; }
```

- [ ] **Step 5: Run the targeted UI tests**

Run: `node --test tests/smoke.test.js`
Expected: PASS for premium shop rendering assertions

- [ ] **Step 6: Commit**

```bash
git add src/game/render.js src/styles.css tests/smoke.test.js
git commit -m "feat: render premium shop packs"
```

### Task 4: Wire pack buying, gem spending, and odds toggling into app state

**Files:**
- Modify: `src/main.js`
- Modify: `src/game/profile.js`
- Test: `tests/engine.test.js`
- Test: `tests/smoke.test.js`

- [ ] **Step 1: Add small UI state for odds visibility**

```js
setState({ ...state, ui: { ...state.ui, hubTab: 'shop', shopOddsItemId: itemId } });
```

- [ ] **Step 2: Add reusable currency spending helpers if needed**

```js
export function spendProfileCurrency(profile, currency, amount) {
  if ((profile[currency] ?? 0) < amount) return null;
}
```

- [ ] **Step 3: Wire `buy-shop-item`, `show-pack-odds`, and `hide-pack-odds`**

```js
if (action === 'show-pack-odds') { ... }
if (action === 'hide-pack-odds') { ... }
if (action === 'buy-shop-item') { ...openShopPack(...) }
```

- [ ] **Step 4: Ensure messages distinguish gold vs gem failures**

```js
message: item.currency === 'gems' ? 'Not enough gems.' : 'Not enough gold.'
```

- [ ] **Step 5: Run the full suite**

Run: `node --test tests/*.test.js`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/main.js src/game/profile.js tests/engine.test.js tests/smoke.test.js
git commit -m "feat: enable premium gem packs"
```
