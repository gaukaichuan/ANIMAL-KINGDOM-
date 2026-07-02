const biomeThemes = {
  Forest: {
    actTitle: 'Forest Expedition',
    nodeLabels: ['Forest Edge', 'Bramble Trail', 'Moon Camp', 'Root Market', 'Stone Pass', 'Whisper Shrine', 'Sunken Throne'],
    enemyIds: ['boar-brute', 'bandit-raven', null, null, 'stone-bear', null, 'eclipse-lion'],
    bossReward: 'Legendary Relic',
    bossGold: 400,
    bossCard: 'Rare Card',
    eventText: 'Whisper Shrine granted 25 bonus gold.',
    bossEnemyName: 'Eclipse Lion',
  },
  Desert: {
    actTitle: 'Desert Expedition',
    nodeLabels: ['Dust Trail', 'Scorch Ridge', 'Dune Camp', 'Nomad Bazaar', 'Sunfire Gate', 'Mirage Shrine', 'Scorpion Crown'],
    enemyIds: ['sand-sprinter', 'bandit-raven', null, null, 'dune-hydra', null, 'scorpion-king'],
    bossReward: 'Ancient Relic',
    bossGold: 420,
    bossCard: 'Rare Sand Card',
    eventText: 'Mirage Shrine revealed 25 bonus gold beneath the dunes.',
    bossEnemyName: 'Scorpion King',
  },
  Snow: {
    actTitle: 'Snow Expedition',
    nodeLabels: ['Frost Pass', 'Icicle Run', 'Aurora Camp', 'Glacier Market', 'Whitefang Rise', 'Echo Shrine', 'Winter Crown'],
    enemyIds: ['ice-wolf', 'bandit-raven', null, null, 'frost-guardian', null, 'winter-queen'],
    bossReward: 'Frozen Relic',
    bossGold: 410,
    bossCard: 'Rare Frost Card',
    eventText: 'Echo Shrine gifted 25 bonus gold from the frozen vault.',
    bossEnemyName: 'Winter Queen',
  },
  Volcano: {
    actTitle: 'Volcano Expedition',
    nodeLabels: ['Ash Trail', 'Magma Steps', 'Cinder Camp', 'Ember Market', 'Basalt Gate', 'Flare Shrine', 'Inferno Crown'],
    enemyIds: ['boar-brute', 'snake-charmer', null, null, 'stone-bear', null, 'eclipse-lion'],
    bossReward: 'Molten Relic',
    bossGold: 430,
    bossCard: 'Rare Flame Card',
    eventText: 'Flare Shrine erupted with 25 bonus gold.',
    bossEnemyName: 'Eclipse Lion',
  },
  Castle: {
    actTitle: 'Castle Expedition',
    nodeLabels: ['Castle Gate', 'Hall of Banners', 'Royal Camp', 'Court Market', 'Knightfall Bridge', 'Chapel of Echoes', 'Ivory Crown'],
    enemyIds: ['bandit-raven', 'snake-charmer', null, null, 'stone-bear', null, 'eclipse-lion'],
    bossReward: 'Royal Relic',
    bossGold: 440,
    bossCard: 'Rare Court Card',
    eventText: 'Chapel of Echoes yielded 25 bonus gold.',
    bossEnemyName: 'Eclipse Lion',
  },
};

const defaultTheme = biomeThemes.Forest;

export function getBiomeTheme(biome) {
  return biomeThemes[biome] ?? defaultTheme;
}

export function createMap(biome = 'Forest') {
  const theme = getBiomeTheme(biome);
  const labels = theme.nodeLabels;
  const enemyIds = theme.enemyIds;

  return [
    { id: 0, type: 'battle', label: labels[0], enemyId: enemyIds[0], next: [1, 2], depth: 0, lane: 1, difficulty: 2 },
    { id: 1, type: 'battle', label: labels[1], enemyId: enemyIds[1], next: [3], depth: 1, lane: 1, difficulty: 2 },
    { id: 2, type: 'campfire', label: labels[2], next: [3], depth: 1, lane: 0, difficulty: 1 },
    { id: 3, type: 'shop', label: labels[3], next: [4, 5], depth: 2, lane: 1, difficulty: 1 },
    { id: 4, type: 'elite', label: labels[4], enemyId: enemyIds[4], next: [6], depth: 3, lane: 1, difficulty: 4 },
    { id: 5, type: 'event', label: labels[5], next: [6], depth: 3, lane: 2, difficulty: 3 },
    { id: 6, type: 'boss', label: labels[6], enemyId: enemyIds[6], next: [], depth: 4, lane: 1, difficulty: 5 },
  ];
}

export function getNodeById(map, nodeId) {
  return map.find((node) => node.id === nodeId);
}
