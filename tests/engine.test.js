import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProfile, applyProfileReward, addCardToDeck, spendProfileCurrency } from '../src/game/profile.js';
import { createRunFromLeader, createRunFromProfile } from '../src/game/state.js';
import { openShopPack } from '../src/game/data/shop.js';
import { getRelicById } from '../src/game/data/relics.js';
import {
  createBattleState,
  playCard,
  runAutoTurn,
  resolveBattleOutcome,
} from '../src/game/engine.js';

test('creating a wolf run from a profile uses the saved deck and leader stats', () => {
  const rewarded = applyProfileReward(createDefaultProfile(), { gold: 0, cards: ['moon-shard'] });
  const profile = addCardToDeck(rewarded, 'wolf-alpha', 'moon-shard');
  const run = createRunFromProfile(profile, 'wolf-alpha');
  assert.equal(run.leader.id, 'wolf-alpha');
  assert.ok(run.deck.length >= 8);
  assert.ok(run.deck.includes('moon-shard'));
});

test('playing a companion card places it into the chosen open slot', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const wolfIndex = battle.hand.findIndex((cardId) => cardId === 'young-wolf');

  const nextBattle = playCard(battle, wolfIndex, { slot: 2 });

  assert.equal(nextBattle.allies[2]?.cardId, 'young-wolf');
});

test('auto turn fills empty slots before using attack cards', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');

  const nextBattle = runAutoTurn(battle);

  assert.ok(nextBattle.allies.some(Boolean));
});

test('winning a battle returns a reward choice screen', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const finished = resolveBattleOutcome({
    ...battle,
    enemy: { ...battle.enemy, hp: 0 },
  });

  assert.equal(finished.result, 'victory');
  assert.ok(finished.rewards.length > 0);
});

test('winning a battle uses the current biome reward pool', () => {
  const run = createRunFromLeader('fox-elder');
  const battle = createBattleState(run, 'sand-sprinter');
  const finished = resolveBattleOutcome({
    ...battle,
    enemy: { ...battle.enemy, hp: 0 },
  });

  assert.deepEqual(finished.rewards, ['poison-fang', 'sun-bark-talisman', 'moon-shard']);
});

test('applying profile rewards increases gold and stores earned cards permanently', () => {
  const profile = createDefaultProfile();
  const updated = applyProfileReward(profile, { gold: 45, cards: ['moon-shard'] });

  assert.equal(updated.gold, profile.gold + 45);
  assert.ok(updated.ownedCards.includes('moon-shard'));
});

test('opening a premium pack spends gems and grants multiple cards', () => {
  const opened = openShopPack('moonlit-pack', () => 0.01);

  assert.equal(opened.cards.length, 2);
  assert.equal(opened.currency, 'gems');
  assert.equal(opened.price, 80);
});

test('opening a mythic pack exposes rarity odds metadata', () => {
  const opened = openShopPack('mythic-pack', () => 0.95);

  assert.equal(opened.odds.legendary, 10);
  assert.equal(opened.cards.length, 4);
});

test('spending profile gems fails cleanly when currency is insufficient', () => {
  const profile = createDefaultProfile();
  const result = spendProfileCurrency(profile, 'gems', profile.gems + 1);

  assert.equal(result, null);
});

test('traveler boots increases battle starting energy', () => {
  const profile = createDefaultProfile();
  profile.relics.push('traveler-boots');
  const run = createRunFromProfile(profile, 'wolf-alpha');

  const battle = createBattleState(run, 'boar-brute');

  assert.equal(battle.energy, 4);
  assert.equal(battle.maxEnergy, 4);
});

test('iron ring grants armor at battle start', () => {
  const profile = createDefaultProfile();
  profile.relics.push('iron-ring');
  const run = createRunFromProfile(profile, 'wolf-alpha');

  const battle = createBattleState(run, 'boar-brute');

  assert.equal(battle.runLeaderArmor, 3);
});

test('moon blessing adds starting energy for the run', () => {
  const run = createRunFromLeader('wolf-alpha');
  run.modifier = { id: 'moon-blessing' };

  const battle = createBattleState(run, 'boar-brute');

  assert.equal(battle.energy, 4);
  assert.equal(battle.maxEnergy, 4);
});

test('cursed woods increases enemy hp for the run', () => {
  const run = createRunFromLeader('wolf-alpha');
  run.modifier = { id: 'cursed-woods' };

  const battle = createBattleState(run, 'boar-brute');

  assert.equal(battle.enemy.maxHp, Math.ceil(34 * 1.1));
});

test('relic data exposes rarity, tags, and price for shop rendering', () => {
  const relic = getRelicById('beast-collar');

  assert.equal(relic.rarity, 'uncommon');
  assert.ok(relic.tags.includes('Beast'));
  assert.equal(relic.price, 260);
});
