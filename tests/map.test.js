import test from 'node:test';
import assert from 'node:assert/strict';
import { createMap } from '../src/game/map.js';
import { createRunFromLeader } from '../src/game/state.js';
import { getBiomeRewardPool } from '../src/game/data/cards.js';

test('map contains battles and ends with a boss node', () => {
  const map = createMap();
  assert.ok(map.length >= 5);
  assert.equal(map.at(-1).type, 'boss');
  assert.ok(map.some((node) => node.type === 'campfire'));
  assert.ok(map.some((node) => node.type === 'shop'));
});

test('leader runs can start in different biome themes', () => {
  const wolfRun = createRunFromLeader('wolf-alpha');
  const foxRun = createRunFromLeader('fox-elder');
  const owlRun = createRunFromLeader('owl-sage');

  assert.equal(wolfRun.biome, 'Forest');
  assert.equal(foxRun.biome, 'Desert');
  assert.equal(owlRun.biome, 'Snow');
});

test('map labels adapt to the biome theme', () => {
  const desertMap = createMap('Desert');
  const snowMap = createMap('Snow');

  assert.equal(desertMap[0].label, 'Dust Trail');
  assert.equal(desertMap.at(-1).label, 'Scorpion Crown');
  assert.equal(snowMap[0].label, 'Frost Pass');
  assert.equal(snowMap.at(-1).label, 'Winter Crown');
});

test('map enemy ids adapt to biome encounters', () => {
  const desertMap = createMap('Desert');
  const snowMap = createMap('Snow');

  assert.equal(desertMap[0].enemyId, 'sand-sprinter');
  assert.equal(desertMap[4].enemyId, 'dune-hydra');
  assert.equal(desertMap.at(-1).enemyId, 'scorpion-king');
  assert.equal(snowMap[0].enemyId, 'ice-wolf');
  assert.equal(snowMap[4].enemyId, 'frost-guardian');
  assert.equal(snowMap.at(-1).enemyId, 'winter-queen');
});

test('reward pools can adapt to biome themes', () => {
  const desertRewards = getBiomeRewardPool('Desert');
  const snowRewards = getBiomeRewardPool('Snow');

  assert.ok(desertRewards.includes('poison-fang'));
  assert.ok(desertRewards.includes('sun-bark-talisman'));
  assert.ok(snowRewards.includes('wind-gust'));
  assert.ok(snowRewards.includes('arcane-feather'));
});
