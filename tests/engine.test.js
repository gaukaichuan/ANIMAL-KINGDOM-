import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProfile, applyProfileReward, addCardToDeck, spendProfileCurrency, removeCardFromDeck } from '../src/game/profile.js';
import { createRunFromLeader, createRunFromProfile } from '../src/game/state.js';
import { openShopPack } from '../src/game/data/shop.js';
import { getRelicById } from '../src/game/data/relics.js';
import {
  attackWithAlly,
  createBattleState,
  endTurn,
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

test('an ally can attack once per turn', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  battle.allies[0] = { cardId: 'young-wolf', name: 'Young Wolf', tribe: 'wolf', attack: 2, hp: 50, maxHp: 50, armor: 0, temporaryAttack: 0, hasAttacked: false };
  const enemyHp = battle.enemy.hp;
  const attacked = attackWithAlly(battle, 0);
  assert.equal(attacked.enemy.hp, enemyHp - 2);
  assert.equal(attacked.allies[0].hasAttacked, true);
  assert.equal(attackWithAlly(attacked, 0).message, 'Young Wolf has already attacked this turn.');
});

test('allies attack automatically at the end of a manual turn', () => {
  const battle = createBattleState(createRunFromLeader('wolf-alpha'), 'boar-brute');
  battle.allies[0] = { cardId: 'young-wolf', name: 'Young Wolf', tribe: 'wolf', attack: 2, hp: 50, maxHp: 50, armor: 0, temporaryAttack: 0, hasAttacked: false };
  const ended = endTurn(battle);
  assert.equal(ended.enemy.hp, battle.enemy.hp - 2);
});

test('auto turn fills empty slots and attacks existing allies', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const nextBattle = runAutoTurn(battle);
  assert.ok(nextBattle.allies.some(Boolean) || nextBattle.enemy.hp < battle.enemy.hp);
});

test('winning a battle returns a reward choice screen', () => {
  const run = createRunFromLeader('wolf-alpha');
  const battle = createBattleState(run, 'boar-brute');
  const finished = resolveBattleOutcome({ ...battle, enemy: { ...battle.enemy, hp: 0 } });
  assert.equal(finished.result, 'victory');
  assert.ok(finished.rewards.length > 0);
});

test('winning a battle uses the current biome reward pool', () => {
  const run = createRunFromLeader('fox-elder');
  const battle = createBattleState(run, 'sand-sprinter');
  const finished = resolveBattleOutcome({ ...battle, enemy: { ...battle.enemy, hp: 0 } });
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

test('opening the basic beast pack uses its advertised weighted odds', () => {
  const opened = openShopPack('pack', () => 0.01);
  assert.equal(opened.cards.length, 1);
  assert.equal(opened.currency, 'gold');
  assert.equal(opened.price, 150);
  assert.equal(opened.odds.common, 72);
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

test('spells do not grant energy without an Owl Sage', () => {
  let battle = createBattleState(createRunFromLeader('wolf-alpha'), 'boar-brute');
  battle.hand = ['moon-shard'];
  battle.discardPile = [];
  battle.energy = 3;
  battle = playCard(battle, 0);
  assert.equal(battle.wisdom, 0);
  assert.equal(battle.energy, 2);
});

test('poison intent poisons the leader when no ally intercepts the attack', () => {
  let battle = createBattleState(createRunFromLeader('wolf-alpha'), 'snake-charmer');
  battle.enemy.intent = { label: 'Poison Spit', value: 6, poison: 2 };
  battle = endTurn(battle);
  assert.equal(battle.runLeaderPoison, 2);
  const hpAfterHit = battle.runLeaderHp;
  battle = endTurn(battle);
  assert.equal(battle.runLeaderHp, hpAfterHit - 2 - battle.enemy.intents[0].value);
});

test('poison intent does not poison the leader when an ally takes the hit', () => {
  let battle = createBattleState(createRunFromLeader('wolf-alpha'), 'snake-charmer');
  battle.enemy.intent = { label: 'Poison Spit', value: 6, poison: 2 };
  battle.allies[0] = { cardId: 'young-wolf', name: 'Young Wolf', tribe: 'wolf', attack: 2, hp: 50, maxHp: 50, armor: 0, temporaryAttack: 0, hasAttacked: false };
  battle = endTurn(battle);
  assert.equal(battle.runLeaderPoison, 0);
  assert.equal(battle.allies[0].hp, 44);
});

test('deck removal never reduces a deck below eight cards', () => {
  const profile = createDefaultProfile();
  profile.decksByLeader['wolf-alpha'] = profile.decksByLeader['wolf-alpha'].slice(0, 8);
  const result = removeCardFromDeck(profile, 'wolf-alpha', 0);
  assert.equal(result, profile);
  assert.equal(result.decksByLeader['wolf-alpha'].length, 8);
});

test('relic data exposes rarity, tags, and price for shop rendering', () => {
  const relic = getRelicById('beast-collar');
  assert.equal(relic.rarity, 'uncommon');
  assert.ok(relic.tags.includes('Beast'));
  assert.equal(relic.price, 260);
});
