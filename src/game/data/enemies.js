export const ENEMIES = [
  {
    id: 'boar-brute',
    name: 'Ashfang Brute',
    tier: 'normal',
    hp: 34,
    gold: 18,
    intents: [
      { label: 'Heavy Swing', value: 8 },
      { label: 'Tusks', value: 10 },
    ],
  },
  {
    id: 'snake-charmer',
    name: 'Vine Snake',
    tier: 'normal',
    hp: 28,
    gold: 16,
    intents: [
      { label: 'Poison Spit', value: 6, poison: 2 },
      { label: 'Coil Strike', value: 7 },
    ],
  },
  {
    id: 'bandit-raven',
    name: 'Bandit Raven',
    tier: 'normal',
    hp: 26,
    gold: 15,
    intents: [
      { label: 'Peck', value: 5 },
      { label: 'Swoop', value: 8 },
    ],
  },
  {
    id: 'stone-bear',
    name: 'Stone Bear',
    tier: 'elite',
    hp: 48,
    gold: 28,
    intents: [
      { label: 'Crush', value: 12 },
      { label: 'Wallop', value: 14 },
    ],
  },
  {
    id: 'marsh-stalker',
    name: 'Marsh Stalker',
    tier: 'elite',
    hp: 42,
    gold: 30,
    intents: [
      { label: 'Ambush', value: 11 },
      { label: 'Drain Bite', value: 9 },
    ],
  },
  {
    id: 'eclipse-lion',
    name: 'Eclipse Lion',
    tier: 'boss',
    hp: 78,
    gold: 60,
    intents: [
      { label: 'Solar Rake', value: 12 },
      { label: 'Moon Pounce', value: 15 },
      { label: 'Royal Roar', value: 10 },
    ],
  },
  {
    id: 'sand-sprinter',
    name: 'Sand Sprinter',
    tier: 'normal',
    hp: 30,
    gold: 19,
    intents: [
      { label: 'Dust Dash', value: 7 },
      { label: 'Claw Flurry', value: 9 },
    ],
  },
  {
    id: 'dune-hydra',
    name: 'Dune Hydra',
    tier: 'elite',
    hp: 50,
    gold: 31,
    intents: [
      { label: 'Searing Coil', value: 11 },
      { label: 'Venom Sand', value: 13 },
    ],
  },
  {
    id: 'scorpion-king',
    name: 'Scorpion King',
    tier: 'boss',
    hp: 82,
    gold: 64,
    intents: [
      { label: 'Royal Sting', value: 13 },
      { label: 'Burrow Ambush', value: 15 },
      { label: 'Dune Command', value: 11 },
    ],
  },
  {
    id: 'ice-wolf',
    name: 'Ice Wolf',
    tier: 'normal',
    hp: 32,
    gold: 18,
    intents: [
      { label: 'Frost Bite', value: 7 },
      { label: 'Snow Pounce', value: 9 },
    ],
  },
  {
    id: 'frost-guardian',
    name: 'Frost Guardian',
    tier: 'elite',
    hp: 51,
    gold: 30,
    intents: [
      { label: 'Glacier Slam', value: 12 },
      { label: 'Crystal Roar', value: 13 },
    ],
  },
  {
    id: 'winter-queen',
    name: 'Winter Queen',
    tier: 'boss',
    hp: 80,
    gold: 63,
    intents: [
      { label: 'Blizzard Veil', value: 12 },
      { label: 'Ice Spear', value: 14 },
      { label: 'Frozen Decree', value: 11 },
    ],
  },
];

export function getEnemy(enemyId) {
  return ENEMIES.find((enemy) => enemy.id === enemyId);
}

export function getEnemiesByTier(tier) {
  return ENEMIES.filter((enemy) => enemy.tier === tier);
}
