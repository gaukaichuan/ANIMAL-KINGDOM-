import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createInitialAppState } from '../src/game/state.js';
import { renderScreen } from '../src/game/render.js';

test('initial app state opens on main menu', () => {
  const state = createInitialAppState();
  assert.equal(state.screen, 'hub');
  assert.equal(state.run, null);
  assert.ok(state.profile);
});

test('renderScreen returns a clean battle layout with battlefield and hand labels', () => {
  const html = renderScreen({
    screen: 'battle',
    run: {
      leader: { name: 'Wolf Alpha', hp: 60, maxHp: 60 },
      deck: [],
      discard: [],
      battle: {
        hand: [],
        allies: [null, null, null],
        enemy: { name: 'Boar', hp: 24, maxHp: 24, intent: { label: 'Strike', value: 6 } },
        energy: 3,
        maxEnergy: 3,
        turn: 1,
        mode: 'manual',
      },
    },
  });

  assert.match(html, /Hand/i);
  assert.match(html, /Your Battlefield/i);
  assert.match(html, /Intent/i);
});

test('renderScreen returns a kingdom hub with currencies and expedition entry', () => {
  const state = createInitialAppState();
  const html = renderScreen(state);

  assert.match(html, /Kingdom Hub/i);
  assert.match(html, /🪙/u);
  assert.match(html, /💎/u);
  assert.match(html, /👑/u);
  assert.match(html, /Start Expedition/i);
  assert.match(html, /Current Deck/i);
});

test('home hub render shows roguelike expedition details and progression widgets', () => {
  const state = createInitialAppState();

  const html = renderScreen(state);

  assert.match(html, /Possible Rewards/i);
  assert.match(html, /Personal Best/i);
  assert.match(html, /Daily Challenge/i);
  assert.match(html, /Forest Expedition/i);
  assert.match(html, /Wave 47/i);
  assert.match(html, /Boss in 4 milestones/i);
  assert.match(html, /kob-progress-path/i);
});

test('deck builder rows show card art previews for deck and owned cards', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'deck';

  const html = renderScreen(state);

  assert.match(html, /Deck Builder/i);
  assert.match(html, /kob-list-card/i);
  assert.match(html, /kob-mini-art/i);
  assert.match(html, /young-wolf\.svg/i);
});

test('deck builder render groups each card row into organized columns', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'deck';

  const html = renderScreen(state);

  assert.match(html, /kob-deck-column/i);
  assert.match(html, /kob-deck-list-header/i);
  assert.match(html, /kob-list-card-action/i);
});

test('global stylesheet uses Arial and deck builder polish classes', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.match(css, /font-family:\s*Arial,\s*sans-serif;/i);
  assert.match(css, /\.kob-deck-column\b/);
  assert.match(css, /\.kob-list-card-action\b/);
});

test('shop render shows premium gem packs and odds controls', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'shop';

  const html = renderScreen(state);

  assert.match(html, /Premium Packs/i);
  assert.match(html, /Moonlit Pack/i);
  assert.match(html, /Royal Pack/i);
  assert.match(html, /Mythic Pack/i);
  assert.match(html, /See Odds/i);
  assert.match(html, /kob-shop-pack-art/i);
  assert.match(html, /Moon Shard/i);
  assert.match(html, /Traveler Boots/i);
  assert.match(html, /Lucky Coin/i);
  assert.match(html, /kob-shop-item-art/i);
  assert.match(html, /Common Relic/i);
  assert.match(html, /Economy/i);
});

test('shop render can show a rarity odds panel for the selected pack', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'shop';
  state.ui.shopOddsItemId = 'mythic-pack';

  const html = renderScreen(state);

  assert.match(html, /Mythic Pack Odds/i);
  assert.match(html, /Legendary/i);
  assert.match(html, /10%/i);
});

test('shop render can show a pack opening reveal with cards added to inventory', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'shop';
  state.ui.shopReveal = {
    title: 'Moonlit Pack',
    cards: ['moon-shard', 'young-wolf'],
  };

  const html = renderScreen(state);

  assert.match(html, /Moonlit Pack Opened/i);
  assert.match(html, /Added to Inventory/i);
  assert.match(html, /kob-modal-backdrop/i);
  assert.match(html, /kob-modal-window/i);
  assert.match(html, /moon-shard\.svg/i);
  assert.match(html, /young-wolf\.svg/i);
  assert.match(html, /View Collection/i);
});

test('relics tab render shows owned relic cards with rarity info', () => {
  const state = createInitialAppState();
  state.ui.hubTab = 'relics';

  const html = renderScreen(state);

  assert.match(html, /Relics/i);
  assert.match(html, /Camp Ember/i);
  assert.match(html, /Common/i);
  assert.match(html, /kob-relic-card/i);
});

test('map render shows run modifier choice before the first battle', () => {
  const state = createInitialAppState();
  state.screen = 'map';
  state.run = {
    leader: { id: 'wolf-alpha', name: 'Wolf Alpha', hp: 54, maxHp: 54 },
    gold: 40,
    deck: ['young-wolf', 'young-wolf', 'bite', 'bite', 'howl', 'blood-hunt', 'forest-blessing', 'alpha-leader'],
    relics: ['camp-ember'],
    map: [],
    availableNodeIds: [0],
    visitedNodeIds: [],
    availableModifiers: [
      { id: 'moon-blessing', name: 'Moon Blessing', icon: '🌙', text: '+1 starting Energy' },
      { id: 'cursed-woods', name: 'Cursed Woods', icon: '🔥', text: 'Enemies have +10% HP. Gold rewards +20%' },
      { id: 'lucky-wind', name: 'Lucky Wind', icon: '🍀', text: 'First card reward is upgraded' },
    ],
    modifier: null,
    seed: 'X83KD91',
  };

  const html = renderScreen(state);

  assert.match(html, /Choose Run Modifier/i);
  assert.match(html, /Moon Blessing/i);
  assert.match(html, /Cursed Woods/i);
  assert.match(html, /Lucky Wind/i);
});

test('map render shows connected path, run status, and node previews after modifier selection', () => {
  const state = createInitialAppState();
  state.screen = 'map';
  state.run = {
    leader: { id: 'fox-elder', name: 'Fox Elder', hp: 54, maxHp: 54 },
    gold: 40,
    deck: ['sneaky-fox', 'poison-fang', 'illusion', 'pickpocket', 'fox-elder', 'poison-fang', 'confuse', 'moon-shard'],
    relics: ['lucky-coin', 'camp-ember'],
    map: [
      { id: 0, type: 'battle', label: 'Forest Edge', enemyId: 'boar-brute', next: [1, 2], depth: 0, lane: 1 },
      { id: 1, type: 'battle', label: 'Bramble Trail', enemyId: 'bandit-raven', next: [3], depth: 1, lane: 1 },
      { id: 2, type: 'campfire', label: 'Moon Camp', next: [3], depth: 1, lane: 0 },
      { id: 3, type: 'shop', label: 'Root Market', next: [4, 5], depth: 2, lane: 1 },
      { id: 4, type: 'elite', label: 'Stone Pass', enemyId: 'stone-bear', next: [6], depth: 3, lane: 1 },
      { id: 5, type: 'event', label: 'Whisper Shrine', next: [6], depth: 3, lane: 2 },
      { id: 6, type: 'boss', label: 'Sunken Throne', enemyId: 'eclipse-lion', next: [], depth: 4, lane: 1 },
    ],
    availableNodeIds: [0],
    visitedNodeIds: [],
    availableModifiers: [],
    modifier: { id: 'moon-blessing', name: 'Moon Blessing', icon: '🌙', text: '+1 starting Energy' },
    seed: 'X83KD91',
  };

  const html = renderScreen(state);

  assert.match(html, /Run Seed/i);
  assert.match(html, /Wave 1/i);
  assert.match(html, /✨ 2 Relics/i);
  assert.match(html, /⚡ 4 Energy/i);
  assert.match(html, /kob-run-map-grid/i);
  assert.match(html, /biome-forest/i);
  assert.match(html, /kob-run-line/i);
  assert.match(html, /kob-run-node is-battle/i);
  assert.match(html, /kob-run-node is-shop/i);
  assert.match(html, /kob-run-node is-boss/i);
  assert.match(html, /Forest Edge/i);
  assert.match(html, /Sunken Throne/i);
  assert.match(html, /Begin Battle/i);
});

test('run map stylesheet includes pulse and biome atmosphere classes', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.match(css, /@keyframes\s+kobPulseGlow/i);
  assert.match(css, /@keyframes\s+kobPathFlow/i);
  assert.match(css, /\.biome-forest\b/);
  assert.match(css, /\.biome-desert\b/);
  assert.match(css, /\.biome-snow\b/);
  assert.match(css, /\.biome-volcano\b/);
  assert.match(css, /\.biome-castle\b/);
  assert.match(css, /\.kob-run-node\.is-active\b/);
  assert.match(css, /\.kob-run-line\b/);
});

test('run map stylesheet keeps the board from overflowing side panels', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.match(css, /\.kob-run-side-card,\s*\n\.kob-run-board-card[\s\S]*?min-width:\s*0;/i);
  assert.match(css, /\.kob-run-map-grid[\s\S]*?grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\);/i);
  assert.match(css, /\.kob-route-preview\b/);
});

test('run map render switches biome class and heading for non-forest expeditions', () => {
  const state = createInitialAppState();
  state.screen = 'map';
  state.run = {
    leader: { id: 'owl-sage', name: 'Owl Sage', hp: 42, maxHp: 42 },
    gold: 55,
    deck: ['wise-owl', 'ancient-knowledge', 'arcane-feather', 'wind-gust', 'owl-sage', 'night-vision', 'moon-shard', 'forest-blessing'],
    relics: ['traveler-boots'],
    biome: 'Desert',
    wave: 3,
    map: [
      { id: 0, type: 'battle', label: 'Dust Trail', enemyId: 'sand-sprinter', next: [], depth: 0, lane: 1, difficulty: 2 },
    ],
    availableNodeIds: [0],
    visitedNodeIds: [],
    availableModifiers: [],
    modifier: { id: 'moon-blessing', name: 'Moon Blessing', icon: '🌙', text: '+1 starting Energy' },
    seed: 'D3S3RT1',
  };

  const html = renderScreen(state);

  assert.match(html, /biome-desert/i);
  assert.match(html, /Desert Expedition/i);
  assert.match(html, /Dust Trail/i);
  assert.match(html, /Scorpion Crown/i);
  assert.match(html, /Sand Sprinter/i);
});

test('render deployment config publishes the static site from the repo root', async () => {
  const renderYaml = await readFile(new URL('../render.yaml', import.meta.url), 'utf8');

  assert.match(renderYaml, /env:\s*static/i);
  assert.match(renderYaml, /buildCommand:\s*["']{2}/i);
  assert.match(renderYaml, /staticPublishPath:\s*\.\/?/i);
});
