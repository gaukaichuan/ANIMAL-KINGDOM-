# Premium Shop Packs Design

## Goal

Add premium card packs to the `Kingdom Hub` shop that use gems instead of gold, show cute pack artwork, and let the player inspect rarity odds before opening.

## Scope

This change only affects the permanent `Kingdom Hub` shop flow.

Included:
- New premium gem packs in the shop
- Cute visual pack cards with pack art
- An in-shop `See Odds` button
- Permanent card rewards added to the profile collection
- Clear gem/gold spending feedback

Not included:
- New battle mechanics
- Animation-heavy pack opening scenes
- Duplicate protection
- Separate inventory items for unopened packs

## Player Experience

Inside the `Shop` tab, the player will see:

- Existing gold purchases, including the basic `Beast Pack`
- A new premium section with multiple gem packs
- Each pack shown as a visual shop card with:
  - Pack name
  - Short description
  - Price
  - Picture
  - `Open` button
  - `See Odds` button

When the player clicks `See Odds`, a compact in-shop odds panel appears and shows the rarity chances for that pack.

When the player opens a premium pack:

- Gems are deducted from the permanent profile
- The pack grants multiple permanent cards
- A message confirms what was opened and what was earned

## Recommended Pack Lineup

### 1. Beast Pack

Existing basic pack.

- Currency: Gold
- Price: 150
- Reward: 1 random card
- Position: Basic pack area

### 2. Moonlit Pack

Entry premium pack.

- Currency: Gems
- Price: 80
- Reward: 2 random cards
- Odds:
  - Common: 65%
  - Rare: 25%
  - Epic: 8%
  - Legendary: 2%

### 3. Royal Pack

Mid-tier premium pack.

- Currency: Gems
- Price: 160
- Reward: 3 random cards
- Odds:
  - Common: 45%
  - Rare: 35%
  - Epic: 15%
  - Legendary: 5%

### 4. Mythic Pack

High-tier premium pack.

- Currency: Gems
- Price: 260
- Reward: 4 random cards
- Odds:
  - Common: 30%
  - Rare: 40%
  - Epic: 20%
  - Legendary: 10%

## Reward Model

The current prototype does not yet have full rarity-tagged card data, so the first implementation should support rarity odds at the shop-data level without requiring the whole card database to be redesigned.

Implementation behavior:

- Each premium pack defines weighted reward pools internally
- Rewards are sampled from currently implemented cards
- Higher-tier packs bias toward stronger and rarer-feeling cards
- All rewards are added directly to `profile.ownedCards`

For the prototype, rarity is a shop-opening concept, not yet a universal card property shown across the full game UI.

## UI Design

### Shop Layout

The shop screen should be split into two groups:

- `Gold Shop`
- `Premium Packs`

Each premium pack should look richer than the plain gold items:

- Pack art tile at the top
- Name and description under it
- Price row with gem label
- Primary `Open` button
- Secondary `See Odds` button

### Odds Panel

The odds display should stay on the same screen.

Recommended presentation:

- A compact card or modal-like panel inside the shop area
- Title with the pack name
- Rarity table or stacked rows
- Close button

This should be lightweight and not require a new screen or routing flow.

## Data Design

Add a shop-pack data source that defines:

- `id`
- `name`
- `description`
- `currency`
- `price`
- `cardCount`
- `art`
- `odds`
- weighted reward buckets or reward pool logic

The render layer should read from this data rather than hardcoding each pack in the shop template.

## State Changes

Add small UI state for the shop:

- currently viewed odds pack id, or `null`

No large state-machine change is needed.

## Error Handling

If the player does not have enough currency:

- Do not open the pack
- Keep them on the shop tab
- Show a clear message:
  - `Not enough gems.`
  - `Not enough gold.`

If a pack reward pool is missing or empty:

- Do not crash
- Show a fallback message

## Testing

Add tests for:

- Shop render includes premium packs
- Shop render includes odds button and odds panel content
- Opening a gem pack spends gems
- Opening a gem pack adds permanent cards
- Insufficient gems blocks purchase cleanly

## Files Expected To Change

- `src/game/render.js`
- `src/main.js`
- `src/game/profile.js` if needed for gem spending helpers
- `src/styles.css`
- new shop data file, likely under `src/game/data/`
- tests in `tests/`

## Notes

This design keeps the feature prototype-friendly:

- It makes the shop feel more complete now
- It introduces premium monetization-style packs without overbuilding
- It prepares a future path for full rarity metadata later
