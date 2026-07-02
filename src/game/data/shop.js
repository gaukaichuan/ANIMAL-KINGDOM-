import { getDailyRelicOffers } from './relics.js';

const rarityPools = {
  common: [
    'young-wolf',
    'bite',
    'howl',
    'sneaky-fox',
    'poison-fang',
    'wise-owl',
    'ancient-knowledge',
    'forest-blessing',
    'moon-shard',
  ],
  rare: [
    'blood-hunt',
    'illusion',
    'confuse',
    'pickpocket',
    'fox-elder',
    'arcane-feather',
    'wind-gust',
    'night-vision',
  ],
  epic: [
    'alpha-leader',
    'full-moon',
    'owl-sage',
    'sun-bark-talisman',
  ],
  legendary: [
    'alpha-leader',
    'fox-elder',
    'owl-sage',
  ],
};

const baseShopItems = [
  {
    id: 'pack',
    kind: 'pack',
    name: 'Beast Pack',
    description: 'Random card reward',
    currency: 'gold',
    price: 150,
    cardCount: 1,
    art: './src/assets/shop/beast-pack.svg',
    odds: { common: 72, rare: 20, epic: 7, legendary: 1 },
  },
  {
    id: 'moonlit-pack',
    kind: 'pack',
    name: 'Moonlit Pack',
    description: 'Gentle premium pack with 2 cards',
    currency: 'gems',
    price: 80,
    cardCount: 2,
    art: './src/assets/shop/moonlit-pack.svg',
    odds: { common: 65, rare: 25, epic: 8, legendary: 2 },
  },
  {
    id: 'royal-pack',
    kind: 'pack',
    name: 'Royal Pack',
    description: 'Balanced premium pack with 3 cards',
    currency: 'gems',
    price: 160,
    cardCount: 3,
    art: './src/assets/shop/royal-pack.svg',
    odds: { common: 45, rare: 35, epic: 15, legendary: 5 },
  },
  {
    id: 'mythic-pack',
    kind: 'pack',
    name: 'Mythic Pack',
    description: 'Top-tier premium pack with 4 cards',
    currency: 'gems',
    price: 260,
    cardCount: 4,
    art: './src/assets/shop/mythic-pack.svg',
    odds: { common: 30, rare: 40, epic: 20, legendary: 10 },
  },
  {
    id: 'moon-shard',
    kind: 'single',
    name: 'Moon Shard',
    description: 'Reliable neutral spell',
    currency: 'gold',
    price: 120,
    art: './src/assets/cards/moon-shard.svg',
  },
];

function hasRelic(profile, relicId) {
  return (profile?.relics ?? []).includes(relicId);
}

function applyPriceModifiers(item, profile) {
  const discountMultiplier = hasRelic(profile, 'merchant-token') ? 0.9 : 1;
  return {
    ...item,
    price: Math.max(1, Math.round(item.basePrice * discountMultiplier)),
  };
}

function createRelicShopItem(relic, profile) {
  return applyPriceModifiers({
    id: relic.id,
    kind: 'relic',
    name: relic.name,
    description: relic.text,
    currency: 'gold',
    basePrice: relic.price,
    price: relic.price,
    rarity: relic.rarity,
    tags: relic.tags.slice(),
    art: relic.art,
  }, profile);
}

function rollRarity(odds, random = Math.random) {
  const roll = random() * 100;
  let threshold = odds.common;
  if (roll < threshold) {
    return 'common';
  }
  threshold += odds.rare;
  if (roll < threshold) {
    return 'rare';
  }
  threshold += odds.epic;
  if (roll < threshold) {
    return 'epic';
  }
  return 'legendary';
}

function pickFromPool(pool, random = Math.random) {
  return pool[Math.floor(random() * pool.length)];
}

export function getShopItems(profile = null) {
  const relicItems = getDailyRelicOffers(profile ?? { dailyRelicOffers: [] }).map((relic) =>
    createRelicShopItem(relic, profile)
  );

  return [
    ...baseShopItems.map((item) => applyPriceModifiers({
      ...item,
      basePrice: item.price,
    }, profile)),
    ...relicItems,
  ];
}

export function getShopItem(itemId, profile = null) {
  return getShopItems(profile).find((item) => item.id === itemId) ?? null;
}

export function openShopPack(itemId, random = Math.random) {
  const item = getShopItem(itemId);
  if (!item || item.kind !== 'pack') {
    throw new Error(`Unknown pack: ${itemId}`);
  }

  const cards = Array.from({ length: item.cardCount }, () => {
    const rarity = rollRarity(item.odds, random);
    return pickFromPool(rarityPools[rarity], random);
  });

  return {
    itemId: item.id,
    name: item.name,
    cards,
    currency: item.currency,
    price: item.price,
    odds: { ...item.odds },
  };
}
