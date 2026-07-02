const relics = {
  'lucky-coin': {
    id: 'lucky-coin',
    name: 'Lucky Coin',
    rarity: 'common',
    price: 120,
    tags: ['Economy'],
    art: './src/assets/relics/lucky-coin.svg',
    text: 'Gain +15 gold after every expedition.',
  },
  'traveler-boots': {
    id: 'traveler-boots',
    name: 'Traveler Boots',
    rarity: 'common',
    price: 140,
    tags: ['Leader'],
    art: './src/assets/relics/traveler-boots.svg',
    text: 'Start every battle with +1 Energy.',
  },
  'leather-satchel': {
    id: 'leather-satchel',
    name: 'Leather Satchel',
    rarity: 'common',
    price: 160,
    tags: ['Deck'],
    art: './src/assets/relics/leather-satchel.svg',
    text: 'Maximum deck size +2.',
  },
  'camp-ember': {
    id: 'camp-ember',
    name: 'Camp Ember',
    rarity: 'common',
    price: 180,
    tags: ['Leader'],
    art: './src/assets/relics/camp-ember.svg',
    text: 'Resting heals an extra 5 HP.',
  },
  'iron-ring': {
    id: 'iron-ring',
    name: 'Iron Ring',
    rarity: 'common',
    price: 150,
    tags: ['Leader'],
    art: './src/assets/relics/iron-ring.svg',
    text: 'Gain 3 Armor at battle start.',
  },
  'merchant-token': {
    id: 'merchant-token',
    name: 'Merchant Token',
    rarity: 'common',
    price: 170,
    tags: ['Economy'],
    art: './src/assets/relics/merchant-token.svg',
    text: 'Shop prices reduced by 10%.',
  },
  'sharp-whetstone': {
    id: 'sharp-whetstone',
    name: 'Sharp Whetstone',
    rarity: 'common',
    price: 160,
    tags: ['Beast'],
    art: './src/assets/relics/sharp-whetstone.svg',
    text: 'Your first attack each battle deals +2 damage.',
  },
  'beast-whistle': {
    id: 'beast-whistle',
    name: 'Beast Whistle',
    rarity: 'common',
    price: 180,
    tags: ['Beast'],
    art: './src/assets/relics/beast-whistle.svg',
    text: 'Beast summons cost 1 less on the first turn.',
  },
  'beast-collar': {
    id: 'beast-collar',
    name: 'Beast Collar',
    rarity: 'uncommon',
    price: 260,
    tags: ['Beast'],
    art: './src/assets/relics/beast-collar.svg',
    text: 'All Beast summons gain +1 Attack.',
  },
  'moon-shard-relic': {
    id: 'moon-shard-relic',
    name: 'Moon Shard',
    rarity: 'uncommon',
    price: 250,
    tags: ['Deck'],
    art: './src/assets/relics/moon-shard-relic.svg',
    text: 'Start battle with one random Neutral Spell.',
  },
  'mana-crystal': {
    id: 'mana-crystal',
    name: 'Mana Crystal',
    rarity: 'uncommon',
    price: 300,
    tags: ['Leader'],
    art: './src/assets/relics/mana-crystal.svg',
    text: 'Maximum Energy +1.',
  },
  'royal-banner': {
    id: 'royal-banner',
    name: 'Royal Banner',
    rarity: 'rare',
    price: 450,
    tags: ['Leader'],
    art: './src/assets/relics/royal-banner.svg',
    text: 'Leader starts with +2 Armor and +2 Energy.',
  },
  'beast-kings-fang': {
    id: 'beast-kings-fang',
    name: "Beast King's Fang",
    rarity: 'rare',
    price: 450,
    tags: ['Beast'],
    art: './src/assets/relics/beast-kings-fang.svg',
    text: 'Every Beast summoned gains +2 Attack and +2 HP.',
  },
};

const relicOrder = Object.keys(relics);

const rarityMeta = {
  common: { label: 'Common', className: 'is-common' },
  uncommon: { label: 'Uncommon', className: 'is-uncommon' },
  rare: { label: 'Rare', className: 'is-rare' },
  epic: { label: 'Epic', className: 'is-epic' },
  legendary: { label: 'Legendary', className: 'is-legendary' },
};

export function getRelicRarityMeta(rarity) {
  return rarityMeta[rarity] ?? { label: 'Common', className: 'is-common' };
}

export function getRelicById(relicId) {
  if (relicId === 'campfire-ember') {
    return relics['camp-ember'];
  }
  return relics[relicId] ?? null;
}

export function getRelicsByIds(relicIds) {
  return relicIds.map((relicId) => getRelicById(relicId)).filter(Boolean);
}

export function getDailyRelicOffers(profile) {
  return getRelicsByIds(profile.dailyRelicOffers ?? []);
}

export function getAllRelics() {
  return relicOrder.map((relicId) => relics[relicId]);
}
