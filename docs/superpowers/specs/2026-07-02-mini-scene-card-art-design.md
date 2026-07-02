# Mini Scene Card Art Design

## Goal
Replace repeated tribe-shared card art with unique mini-scene illustrations for each currently implemented card in Kingdom of Beasts.

## Direction
Each card should have its own small, readable illustration instead of reusing one tribe face icon.

The style should remain:
- cute
- soft
- sticker-friendly
- readable at small size

But each card image should now communicate the specific card action, mood, or identity.

## Visual Rules
- Keep the same rounded card art panel shape
- Use simple scene composition with 1 main focus
- Prefer big shapes and clear silhouettes over tiny details
- Keep outlines thick enough to read at collection and deck-preview sizes
- Stay in the same cozy fantasy color language already used by the game

## Card Art Approach

### Wolf Cards
- `Young Wolf`: a small wolf pup standing proudly
- `Bite`: wolf lunging or open-mouth bite moment
- `Howl`: wolf howling toward moonlight
- `Blood Hunt`: intense glowing eyes or tracking scene
- `Alpha Leader`: crowned wolf portrait with leader energy
- `Full Moon`: moonlit wolf pack scene

### Fox Cards
- `Sneaky Fox`: sly fox peeking or creeping
- `Poison Fang`: fox attack with green poison accent
- `Illusion`: mirrored or double-image fox magic
- `Confuse`: dizzy swirl or mischievous fox trick scene
- `Pickpocket`: fox stealing a shiny item or card
- `Fox Elder`: wiser, decorated fox portrait

### Owl Cards
- `Wise Owl`: calm owl perched and watching
- `Ancient Knowledge`: owl with glowing book, scroll, or runes
- `Arcane Feather`: magical feather with spell glow
- `Night Vision`: moonlit owl eyes scanning darkness
- `Wind Gust`: owl wing sweep or wind spiral scene
- `Owl Sage`: elder owl with magical symbols

### Neutral Cards
- `Forest Blessing`: leaves, healing light, and forest magic
- `Moon Shard`: glowing crystal fragment
- `Sun Bark Talisman`: cute charm or carved relic object

## Scope
Version one of this art pass should cover the currently playable and visible card set in the prototype:

- Young Wolf
- Bite
- Howl
- Blood Hunt
- Alpha Leader
- Full Moon
- Sneaky Fox
- Poison Fang
- Illusion
- Confuse
- Pickpocket
- Fox Elder
- Wise Owl
- Ancient Knowledge
- Arcane Feather
- Night Vision
- Wind Gust
- Owl Sage
- Forest Blessing
- Moon Shard
- Sun Bark Talisman

## Technical Direction
- Each card should point to its own SVG art file instead of sharing a tribe-wide asset
- Art files should live under `src/assets/cards/`
- The card data table should map every implemented card to its specific art asset

## Success Criteria
This update is successful if:
1. Collection cards no longer look repeated within the same tribe.
2. Each currently implemented card has its own distinct picture.
3. The art remains cute and readable at small sizes.
4. The battle, collection, and deck previews all show the new per-card scenes correctly.
