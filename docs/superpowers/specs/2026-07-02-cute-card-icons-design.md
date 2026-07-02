# Cute Card Icons Design

## Goal
Update the card art in Kingdom of Beasts so all cards use cute sticker-style icons instead of the current sharper placeholder art.

## Visual Direction
The new icons should feel like clean kawaii stickers:

- rounded animal faces
- simple eyes and small smiles
- soft blush cheeks
- thick outlines
- pastel-friendly color shapes
- tiny decorative accents like sparkles, leaves, stars, or hearts

The icons should stay readable at small card sizes during battle.

## Scope
Version one uses one main icon per tribe or card family, not a unique illustration for every single card.

### Tribe Icons
- Wolf: cute grey wolf pup face with cream muzzle
- Fox: orange smiling fox face with fluffy cheeks
- Owl: round sleepy owl face with big eyes

### Non-Tribe Icons
- Spell: cute magic star or swirl sticker
- Equipment: cute charm, fang, or ribbon sticker

## Usage
These icons should replace the current SVG card art files in `src/assets/cards/`.

The rest of the card layout stays the same:
- same card frame structure
- same card text layout
- same tribe color family

## Design Rules
- Keep the icons centered and large inside the card art area
- Prefer simple layered shapes over detailed illustration
- Use high contrast so icons still read against the gradient backgrounds
- Keep all SVGs in a matching style so the deck feels unified

## Success Criteria
The update is successful if:
1. All current card families show cute sticker-style art.
2. The card icons are readable in the battle hand.
3. Wolf, Fox, Owl, Spell, and Equipment art feel like one visual set.
