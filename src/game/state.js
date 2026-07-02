import { getLeaderById, LEADERS } from './data/leaders.js';
import { getRunModifiers } from './data/modifiers.js';
import { createMap, getBiomeTheme } from './map.js';
import { createDefaultProfile, getDeckForLeader } from './profile.js';

function cloneArray(values) {
  return values.slice();
}

function pickBiomeForLeader(leaderId) {
  const biomeByLeader = {
    'wolf-alpha': 'Forest',
    'fox-elder': 'Desert',
    'owl-sage': 'Snow',
  };

  return biomeByLeader[leaderId] ?? 'Castle';
}

function createRunSeed() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 7 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

export function createInitialAppState() {
  return {
    screen: 'hub',
    leaders: LEADERS,
    profile: createDefaultProfile(),
    run: null,
    ui: {
      selectedCardIndex: null,
      selectedSlot: null,
      hubTab: 'home',
      message: 'Welcome back to the Beast Kingdom.',
    },
  };
}

export function createRunFromLeader(leaderId) {
  const leader = getLeaderById(leaderId);
  const biome = pickBiomeForLeader(leaderId);
  const map = createMap(biome);
  const biomeTheme = getBiomeTheme(biome);

  return {
    leader: {
      id: leader.id,
      name: leader.name,
      tribe: leader.tribe,
      passive: leader.passive,
      hp: leader.hp,
      maxHp: leader.hp,
    },
    deck: cloneArray(leader.starterDeck),
    discard: [],
    gold: 40,
    seed: createRunSeed(),
    biome,
    biomeTheme,
    wave: 1,
    map,
    availableNodeIds: [0],
    visitedNodeIds: [],
    availableModifiers: getRunModifiers(),
    modifier: null,
    upgradedRewardPending: false,
    currentNodeId: null,
    battle: null,
    rewards: [],
    result: null,
  };
}

export function createRunFromProfile(profile, leaderId = profile.selectedLeaderId) {
  const leader = getLeaderById(leaderId);
  const run = createRunFromLeader(leaderId);

  return {
    ...run,
    leader: {
      ...run.leader,
      hp: leader.hp,
      maxHp: leader.hp,
    },
    deck: getDeckForLeader(profile, leaderId),
    relics: (profile.relics ?? []).slice(),
    expeditionGold: 0,
    earnedCards: [],
  };
}
