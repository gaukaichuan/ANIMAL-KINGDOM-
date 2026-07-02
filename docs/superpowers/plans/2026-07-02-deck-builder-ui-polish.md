# Deck Builder UI Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the deck builder screen feel more organized and switch the game UI font to Arial.

**Architecture:** Keep the existing hub and deck-builder structure, but introduce a little more semantic grouping in the deck builder markup so CSS can align headers, card details, and actions more cleanly. Apply the font change globally at the stylesheet root so every screen inherits the same readable typeface.

**Tech Stack:** Vanilla HTML rendering via template strings, CSS, Node test runner

---

### Task 1: Lock the requested UI behavior in tests

**Files:**
- Modify: `tests/smoke.test.js`
- Test: `tests/smoke.test.js`

- [ ] **Step 1: Write the failing tests**

```js
test('deck builder render groups each card row into organized columns', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'deck';

  const html = renderScreen(state);

  assert.match(html, /kob-deck-column/i);
  assert.match(html, /kob-list-card-action/i);
});

test('global stylesheet uses Arial and deck builder polish classes', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.match(css, /font-family:\s*Arial,\s*sans-serif;/i);
  assert.match(css, /\.kob-deck-column\b/);
  assert.match(css, /\.kob-list-card-action\b/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/smoke.test.js`
Expected: FAIL because the new deck-builder structure/classes and Arial font rule do not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
// render.js
<div class="kob-deck-column">...</div>
<span class="kob-list-card-action">Remove</span>
```

```css
body {
  font-family: Arial, sans-serif;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/smoke.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/smoke.test.js src/game/render.js src/styles.css docs/superpowers/plans/2026-07-02-deck-builder-ui-polish.md
git commit -m "feat: polish deck builder layout"
```

### Task 2: Refine spacing and hierarchy for the deck builder

**Files:**
- Modify: `src/game/render.js`
- Modify: `src/styles.css`
- Test: `tests/smoke.test.js`

- [ ] **Step 1: Keep the deck builder markup focused**

```js
<div class="kob-deck-column">
  <div class="kob-deck-list-header">...</div>
  <div class="kob-deck-list">...</div>
</div>
```

- [ ] **Step 2: Add the CSS that organizes the columns and rows**

```css
.kob-deck-column {
  display: grid;
  gap: 12px;
}

.kob-list-card {
  align-items: center;
}
```

- [ ] **Step 3: Improve action alignment and metadata readability**

```css
.kob-list-card-copy strong {
  font-size: 1.05rem;
}

.kob-list-card-action {
  min-width: 72px;
  text-align: right;
}
```

- [ ] **Step 4: Run the full suite**

Run: `node --test tests/*.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/smoke.test.js src/game/render.js src/styles.css
git commit -m "style: organize deck builder rows"
```
