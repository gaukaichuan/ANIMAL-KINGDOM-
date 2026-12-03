import { LEADERS, getLeaderById } from './data/leaders.js';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function countCards(cardIds) {
  return cardIds.reduce((counts, cardId) => {
    counts[cardId] = (counts[cardId] ?? 0) + 1;
    return counts;
  }, {});
}

export function createDefaultProfile() {
  const unlockedLeaders = LEADERS.map((leader) => leader.id);
  const ownedCards = LEADERS.flatMap((leader) => leader.starterDeck);
  const decksByLeader = Object.fromEntries(
    LEADERS.map((leader) => [leader.id, leader.starterDeck.slice()])
  );

  return {
    gold: 3250,
    gems: 420,
    kingdomPoints: 12680,
    selectedLeaderId: 'wolf-alpha',
    unlockedLeaders,
    ownedCards,
    decksByLeader,
    relics: ['camp-ember'],
    dailyRelicOffers: ['lucky-coin', 'traveler-boots', 'merchant-token', 'beast-collar'],
    cardUpgrades: {},
    leaderProgress: Object.fromEntries(
      LEADERS.map((leader, index) => [
        leader.id,
        {
          level: index === 0 ? 6 : 1,
          xp: index === 0 ? 320 : 0,
          xpToNext: index === 0 ? 900 : 200,
        },
      ])
    ),
    bestExpedition: {
      endlessWave: 47,
      bossClears: 1,
    },
    dailyChallenge: {
      title: 'Daily Challenge',
      text: 'All Beasts have +1 SPD. Enemies have +25% HP.',
      rewardGold: 200,
      rewardCards: 1,
    },
    lastRunRewards: {
      gold: 450,
      xp: 120,
      cards: 4,
    },
  };
}

export function normalizeProfile(profile) {
  const base = createDefaultProfile();
  const next = {
    ...base,
    ...clone(profile),
  };

  next.relics = (next.relics ?? []).map((relicId) =>
    relicId === 'campfire-ember' ? 'camp-ember' : relicId
  );
  next.dailyRelicOffers = (next.dailyRelicOffers?.length ? next.dailyRelicOffers : base.dailyRelicOffers).slice();

  return next;
}

export function getSelectedLeader(profile) {
  return getLeaderById(profile.selectedLeaderId) ?? getLeaderById('wolf-alpha');
}

export function getDeckForLeader(profile, leaderId) {
  return (profile.decksByLeader[leaderId] ?? []).slice();
}

export function addCardToDeck(profile, leaderId, cardId) {
  const next = clone(profile);
  const ownedCounts = countCards(next.ownedCards);
  const currentDeck = next.decksByLeader[leaderId] ?? [];
  const currentCopies = currentDeck.filter((entry) => entry === cardId).length;

  if ((ownedCounts[cardId] ?? 0) <= currentCopies) {
    return profile;
  }

  next.decksByLeader[leaderId] = [...currentDeck, cardId];
  return next;
}

export function removeCardFromDeck(profile, leaderId, index) {
  const next = clone(profile);
  const currentDeck = next.decksByLeader[leaderId] ?? [];
  if (index < 0 || index >= currentDeck.length || currentDeck.length <= 8) {
    return profile;
  }
  next.decksByLeader[leaderId] = currentDeck.filter((_, entryIndex) => entryIndex !== index);
  return next;
}

export function spendProfileCurrency(profile, currency, amount) {
  if ((profile[currency] ?? 0) < amount) {
    return null;
  }

  const next = clone(profile);
  next[currency] -= amount;
  return next;
}

export function applyProfileReward(profile, reward) {
  const next = clone(profile);
  next.gold += reward.gold ?? 0;
  next.ownedCards.push(...(reward.cards ?? []));
  next.lastRunRewards = {
    gold: reward.gold ?? 0,
    xp: reward.xp ?? 0,
    cards: (reward.cards ?? []).length,
  };
  return next;
}

export function unlockLeader(profile, leaderId) {
  if (profile.unlockedLeaders.includes(leaderId)) {
    return profile;
  }
  const next = clone(profile);
  next.unlockedLeaders.push(leaderId);
  next.decksByLeader[leaderId] = getLeaderById(leaderId)?.starterDeck.slice() ?? [];
  return next;
}
