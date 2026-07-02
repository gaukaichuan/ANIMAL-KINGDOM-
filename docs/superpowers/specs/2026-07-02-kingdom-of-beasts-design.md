# Kingdom of Beasts Design

## Goal
Build a 2D animal-themed roguelike deckbuilder prototype with a complete first playable loop: leader selection, branching map, battle screen, post-fight rewards, and a boss encounter. The game should feel readable and visual-first, with picture-style cards instead of plain text-only card boxes.

## Product Summary
Kingdom of Beasts is a run-based card battler where the player chooses a beast leader and fights through a branching map. The player does not attack directly. Instead, they play cards to summon allied beasts, cast spells, and equip units. Allied beasts hold the board and fight the enemy side after the player's card phase.

The first version is intentionally scoped to ship a real playable run, not just a battle sandbox. It should feel like a light-content vertical slice of a larger roguelike deckbuilder.

## Core Pillars
1. Easy-to-read 2D combat presentation.
2. Distinct leader identities with different card styles.
3. A full roguelike run structure with branching choices.
4. Manual and auto play modes on the same battle system.
5. Card visuals that feel like illustrated animal cards, not spreadsheet boxes.

## Run Structure
The game uses a Slay the Spire style branching map for version one.

The player flow is:
1. Open the game.
2. Choose a leader.
3. Start a run on a branching map.
4. Enter battles, campfires, shops, elites, and a boss.
5. Improve the deck through rewards and upgrades.
6. Defeat the boss or lose the run.

## Leaders
Version one ships with three leaders.

### Wolf Alpha
- Theme: aggression and pack synergy
- Style: cheap summons, bleed, scaling through multiple Wolves
- Passive: Wolves gain a small attack bonus when another Wolf is summoned

### Fox Elder
- Theme: trickery and disruption
- Style: poison, steal/copy effects, debuffs, card manipulation
- Passive: rewards sequencing and dirty tricks over raw stats

### Owl Sage
- Theme: magic and knowledge
- Style: draw, spell support, cost reduction, wisdom-based value
- Passive: improves spell efficiency and support play

## Combat Model
Combat uses a single enemy target structure for the first version. The enemy side may include a main enemy plus optional supporting minions, but the system should stay visually simple and readable.

The player side has up to three beast slots. Played companion cards summon beasts into those slots. The player chooses which open slot receives a newly summoned beast. Summoned beasts persist on the board until defeated or removed.

The player does not manually order every unit attack in version one. Manual mode is still card-driven. Slot choice matters for ally synergies and card conditions, but version one does not use front-row or back-row targeting.

### Turn Flow
1. Start turn.
2. Draw cards.
3. Gain energy.
4. Player chooses cards in manual mode, or the game chooses cards in auto mode.
5. End player phase.
6. Allied beasts attack and triggered effects resolve.
7. Enemy actions resolve.
8. Check win or loss conditions.
9. Begin next turn if battle continues.

### Manual Mode
- The player chooses which cards to play.
- The player decides when to end turn.
- The player places summoned beasts into available slots.
- The player does not micro-command each beast attack in version one.

### Auto Mode
- The game plays cards automatically using simple priority rules.
- Priority should favor summoning into empty slots, then efficient attacks, then useful support cards.
- The player can toggle between manual and auto during battle if the implementation remains simple and stable.

## Card Types
Version one includes four card types.

### Companion
Summons an animal onto the board with attack, health, and sometimes a tribe or keyword ability.

### Attack
Deals direct damage, bleed, poison, or other immediate offensive effects.

### Spell
Applies support effects such as healing, buffs, draw, or cost reduction.

### Equipment
Attaches to an allied beast and improves its combat value.

## Slot Rules
The player board uses three slots in a single line. These slots are not separate attack lanes, but they still create tactical choices.

- The player chooses the slot for each summoned beast.
- Some passives and card effects can care about adjacent allies or whether a beast is alone.
- Enemy attacks do not use row logic in version one.
- Position-heavy tribe ideas should be converted into slot-based synergy checks for the first build.

Examples:
- Bear support effects can protect adjacent allies.
- Tiger cards can gain bonuses when they have no adjacent allies.
- Fox and Owl support cards can reward careful placement for combo setup.

## Content Scope
Version one should stay small but complete.

### Player Content
- 3 leaders
- roughly 20 to 24 total player cards
- starter decks for each leader
- a small reward pool that still makes choices feel meaningful

### Enemy Content
- roughly 12 to 15 total enemies
- normal encounter enemies
- elite enemies
- 1 boss encounter

### Map Nodes
- Battle
- Elite
- Campfire
- Shop
- Boss

## Screen Set
The first playable version should include these screens.

### Main Menu
- Start run button
- Short title presentation
- Clear entry into the prototype

### Leader Select
- Select Wolf Alpha, Fox Elder, or Owl Sage
- Show a portrait, theme summary, and passive

### Map Screen
- Show branching nodes
- Let the player choose the next node when branches are available
- Show run progress toward the boss

### Battle Screen
- Enemy area at the top
- Player beast line in the middle
- Hand, energy, end turn, and auto/manual toggle at the bottom
- Leader HP, draw pile, discard pile, and passive in a side panel or header panel

### Reward Screen
- Show card reward choices and other rewards after battle
- Let the player add one card or skip if supported

### Shop Screen
- Buy cards, relic-like upgrades, or remove weak cards if removal is implemented in version one

### Campfire Screen
- Heal or upgrade one card

### Boss Result / Run End
- Win or lose summary
- Return to menu or start a new run

## Visual Direction
The game is 2D. It should not aim for a plain debug interface.

### Card Visual Direction
- Cards should include large picture areas for creature art, painted emblems, or framed animal portraits from the first playable build onward
- Cards should feel like collectible fantasy animal cards
- Text remains important, but the art panel should be visually dominant enough that the player can identify cards quickly

### World Style
- Forest-kingdom fantasy tone
- Warm earth colors, mossy greens, bark browns, ember oranges, moonlit owl purples
- Soft painted or painterly-fantasy direction is preferred over sterile UI blocks

### UX Priorities
- Readable combat board
- Clear cost and stat markers
- Easy understanding of whose turn it is
- Quick visual recognition of leader identity and tribe identity

## First Battle Example
A Wolf Alpha battle should be understandable in a few seconds.

Example board:
- Enemy: one boar brute with a visible intent
- Player beasts: Young Wolf, Trick Fox, Night Owl
- Hand: mix of summon, attack, and support cards
- Manual/auto toggle visible at all times

This battle should demonstrate the game's core promise:
play cards, build a beast line, and watch the line fight for you.

## Non-Goals For Version One
- Full tribe roster from the original idea
- Deep deck archetype branching for every tribe
- Complex lane-based combat
- Heavy animation production
- Networked or online features
- Account systems

## Technical Direction
The prototype should be built as a local browser game that can later be pushed to GitHub. The implementation should favor small, understandable files and avoid over-engineering.

The first coding milestone should produce a playable local build with:
- a working menu
- a leader select screen
- a map screen
- one or more functioning battles
- visible picture-style cards
- manual and auto battle flow

## Success Criteria
The version one prototype is successful if:
1. A player can start a run from the menu.
2. The player can choose among three leaders.
3. The player can play through multiple node types on a branching map.
4. Battles support manual and auto play.
5. Cards look visual-first, with picture panels rather than text-only boxes.
6. The prototype can be run locally and later pushed to GitHub.
