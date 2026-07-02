# Kingdom Hub Progression Design

## Goal
Transform Kingdom of Beasts from a run-only prototype into a progression-based deckbuilder with a persistent Kingdom Hub. Runs should reset battle progress only, while currencies, owned cards, deck building progress, unlocks, and upgrades persist between expeditions.

## Product Shift
The current prototype behaves like a light roguelike run. The new direction changes the game into a hub-and-expedition structure:

- the player returns to a home kingdom after every run
- gold and collection progress are permanent
- decks are built outside combat and reused in future runs
- expeditions are temporary, but progression is persistent

This creates a stronger long-term game loop and supports the cozy progression UI direction shown in the reference image.

## Core Loop
1. Open the game in the Kingdom Hub.
2. View currencies, leader progress, and deck state.
3. Edit deck, visit shop, unlock leaders, or upgrade cards.
4. Start an expedition using a saved deck.
5. Fight until the expedition ends.
6. Earn permanent gold, cards, and progression rewards.
7. Return to the Kingdom Hub.
8. Spend rewards and begin the next run.

## Persistence Rules
The following should persist between runs:

- gold
- owned cards
- unlocked leaders
- permanent deck lists
- relic unlocks
- card upgrades
- leader progression
- completed challenges or quests

The following should reset at the start of each expedition:

- current battle HP
- current map progress
- temporary battle effects
- current hand, draw pile, and discard state
- expedition-specific rewards not yet claimed

## Main Hub Screen
The new home screen should resemble a polished management hub with a cozy animal-fantasy tone.

### Top Bar
- permanent gold
- a second premium or crafting currency
- kingdom score, trophies, or progression points
- compact utility buttons on the right

### Left Sidebar
- current selected leader portrait and level/progress
- passive summary
- navigation buttons:
  - Deck
  - Collection
  - Shop
  - Leaders
  - Relics
  - Quests
  - Settings

### Center Panel
- expedition or mode card
- scenic map-style visual area
- run information such as highest wave or current difficulty
- large primary action button such as `Start Run`

### Right Panel
- after-run reward preview
- daily challenge or rotating objective
- event or notification card space

### Bottom Panel
- current deck strip
- visible card previews
- deck count
- `Edit Deck` entry point

## Systems

### Player Profile
Store all permanent progression in a single profile object.

Minimum fields:
- gold
- gems or crafting resource
- unlocked leaders
- owned cards
- saved decks by leader
- unlocked relics
- card upgrade levels
- best expedition progress

### Deck Builder
Each leader should have a saved deck outside runs.

Requirements:
- show owned cards
- show current deck
- support adding/removing cards within deck limits
- save per leader

### Collection
The collection screen should let the player browse all owned cards and eventually inspect stats, upgrades, and tribe identity.

### Shop
The shop should support persistent spending.

Version one shop options:
- buy card packs or simple card rewards
- buy relics or unlocks
- buy leader unlocks if desired

### Leader Hall
Show available leaders and their unlock state. The current prototype uses Wolf, Fox, and Owl content first, but the system should be shaped so future leaders can slot in cleanly.

### Relics
Relics become permanent account-level unlocks or leader-specific unlocks depending on future balance direction. For the first implementation pass, it is acceptable to present relic ownership and simple purchase state before deep relic mechanics.

### Quests / Daily Challenge
These can begin as simple non-interactive status cards in the UI, but the hub should reserve a clear space for them because they reinforce the progression structure.

## Expedition Flow
Expeditions should use the player’s saved deck instead of a temporary run-only starter deck that disappears afterward.

Each expedition:
- starts from the hub
- loads the selected leader’s saved deck
- progresses through battle encounters
- ends on defeat or completion
- pays permanent rewards back into the profile

The player then returns to the hub automatically.

## Reward Economy
Rewards earned from expeditions should feed the permanent loop.

Version one permanent reward categories:
- gold
- cards
- leader XP or progression points

Optional future categories:
- relic tokens
- crafting materials
- premium currency

## UI Style Direction
The hub should be warmer, richer, and more polished than the current battle-first prototype.

Visual direction:
- cozy kingdom management feel
- rounded panels
- soft fantasy UI framing
- cute animal portraits and card art
- readable but decorative typography
- layered screen composition instead of plain stacked sections

The goal is to approach the reference image’s clarity and friendliness without copying it exactly.

## Technical Direction
The game should remain a browser-based local app using the current lightweight architecture, but the state model needs to expand from temporary run state to persistent profile state plus active expedition state.

The next implementation should focus on:
- profile data structure
- hub screen rendering
- persistence in browser storage
- saved deck loading into expeditions
- reward payout back into the hub

## Phased Build Recommendation

### Phase 1
- add persistent profile state
- make Kingdom Hub the default home screen
- show currencies, current leader, and current deck

### Phase 2
- add deck builder and collection
- save deck changes per leader

### Phase 3
- connect expedition rewards back into permanent currencies and cards
- return to hub after run end

### Phase 4
- expand shop, relics, quests, and leader unlocks

## Success Criteria
This redesign is successful if:
1. The game opens into a Kingdom Hub instead of jumping directly into a run-only flow.
2. Gold and collection progress persist across expeditions.
3. The player can maintain a saved deck outside battles.
4. Expedition rewards return meaningful permanent progression.
5. The UI clearly separates persistent management from temporary battle progress.
