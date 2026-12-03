import { attackWithAlly, createBattleState, endTurn, playCard, runAutoTurn } from './game/engine.js';
import { getCard } from './game/data/cards.js';
import { getRunModifierById } from './game/data/modifiers.js';
import { getShopItem, openShopPack } from './game/data/shop.js';
import { renderScreen } from './game/render.js';
import { applyProfileReward, createDefaultProfile, addCardToDeck, normalizeProfile, removeCardFromDeck, spendProfileCurrency } from './game/profile.js';
import { createInitialAppState, createRunFromLeader, createRunFromProfile } from './game/state.js';
import { getBiomeTheme, getNodeById } from './game/map.js';

const PROFILE_STORAGE_KEY = 'kingdom-of-beasts-profile-v1';
const app = document.querySelector('#app');
let state = {
  ...createInitialAppState(),
  profile: loadProfile(),
};

function loadProfile() {
  try {
    const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    return saved ? normalizeProfile(JSON.parse(saved)) : createDefaultProfile();
  } catch {
    return createDefaultProfile();
  }
}

function profileHasRelic(profile, relicId) {
  return (profile.relics ?? []).includes(relicId);
}

function buildRunReward(profile, run) {
  const luckyCoinGold = profileHasRelic(profile, 'lucky-coin') ? 15 : 0;
  return {
    gold: (run.expeditionGold ?? 0) + luckyCoinGold,
    cards: run.earnedCards ?? [],
    xp: Math.ceil((run.expeditionGold ?? 0) / 2),
  };
}

function getRunVictoryGold(run, enemyGold) {
  return Math.ceil(enemyGold * (run.modifier?.id === 'cursed-woods' ? 1.2 : 1));
}

function buildLuckyWindRewards(baseRewards) {
  const upgradedReward = 'alpha-leader';
  const filtered = baseRewards.filter((cardId) => cardId !== upgradedReward);
  return [upgradedReward, ...filtered].slice(0, 3);
}

function setState(nextState) {
  state = nextState;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state.profile));
  } catch {
    // Ignore storage write failures in the local prototype.
  }
  render();
}

function enterNode(nodeId) {
  const run = { ...state.run };
  const node = getNodeById(run.map, nodeId);
  if (!node || !run.availableNodeIds.includes(nodeId)) return;

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    run.currentNodeId = nodeId;
    run.battle = createBattleState(run, node.enemyId);
    setState({ ...state, screen: 'battle', run, ui: { ...state.ui, selectedCardIndex: null } });
    return;
  }

  if (node.type === 'shop' && run.gold < 10) {
    setState({ ...state, screen: 'map', ui: { ...state.ui, message: 'Not enough gold to enter Root Market.' } });
    return;
  }

  run.currentNodeId = nodeId;
  run.visitedNodeIds = [...run.visitedNodeIds, nodeId];
  run.availableNodeIds = node.next;

  if (node.type === 'campfire') {
    const healAmount = 12 + (profileHasRelic(state.profile, 'camp-ember') ? 5 : 0);
    run.leader.hp = Math.min(run.leader.maxHp, run.leader.hp + healAmount);
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: `Campfire healed your leader for ${healAmount}.` } });
    return;
  }

  if (node.type === 'shop') {
    run.gold -= 10;
    run.deck = [...run.deck, 'moon-shard'];
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: 'Root Market sold you a Moon Shard for 10 gold.' } });
    return;
  }

  if (node.type === 'event') {
    run.gold += 25;
    const eventMessage = run.biomeTheme?.eventText ?? getBiomeTheme(run.biome).eventText;
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: eventMessage } });
  }
}

function finishBattle(updatedBattle) {
  const run = { ...state.run, battle: updatedBattle, leader: { ...state.run.leader, hp: updatedBattle.runLeaderHp } };
  if (updatedBattle.result === 'victory') {
    const victoryGold = getRunVictoryGold(run, run.battle.enemy.gold);
    run.gold += victoryGold;
    run.expeditionGold = (run.expeditionGold ?? 0) + victoryGold;
    run.rewards = run.modifier?.id === 'lucky-wind' && !run.upgradedRewardPending
      ? buildLuckyWindRewards(updatedBattle.rewards)
      : updatedBattle.rewards;
    run.upgradedRewardPending = run.modifier?.id === 'lucky-wind' ? true : run.upgradedRewardPending;
    run.battle = null;
    run.wave = (run.wave ?? 1) + 1;
    const node = getNodeById(run.map, run.currentNodeId);
    if (!run.visitedNodeIds.includes(run.currentNodeId)) run.visitedNodeIds = [...run.visitedNodeIds, run.currentNodeId];
    run.availableNodeIds = node?.next ?? [];
    if (node?.type === 'boss') {
      run.result = 'victory';
      run.pendingHubReturn = true;
      setState({ ...state, screen: 'rewards', run, ui: { ...state.ui, selectedCardIndex: null, message: 'Boss defeated. Claim your final reward.' } });
      return;
    }
    setState({ ...state, screen: 'rewards', run, ui: { ...state.ui, selectedCardIndex: null } });
    return;
  }

  if (updatedBattle.result === 'defeat') {
    const profile = applyProfileReward(state.profile, buildRunReward(state.profile, run));
    setState({
      ...state,
      screen: 'hub',
      profile,
      run: null,
      ui: {
        ...state.ui,
        hubTab: 'home',
        message: `Expedition ended. Banked ${run.expeditionGold ?? 0} gold and ${(run.earnedCards ?? []).length} cards.`,
      },
    });
    return;
  }

  setState({ ...state, screen: 'battle', run, ui: { ...state.ui, selectedCardIndex: null } });
}

function handleBattlePlay(cardIndex, slot) {
  const updatedBattle = playCard(state.run.battle, cardIndex, slot != null ? { slot } : {});
  finishBattle(updatedBattle);
}

function render() {
  app.innerHTML = renderScreen(state);
}

function openAndRevealShopPack(item, profileAfterSpend) {
  const opened = openShopPack(item.id);
  const profile = applyProfileReward(profileAfterSpend, { gold: 0, cards: opened.cards });
  const foundNames = opened.cards.map((cardId) => getCard(cardId).name).join(', ');
  setState({
    ...state,
    profile,
    ui: {
      ...state.ui,
      hubTab: 'shop',
      shopOddsItemId: null,
      shopReveal: { title: item.name, cards: opened.cards },
      message: `Opened ${item.name}: ${foundNames}.`,
    },
  });
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'exit-battle') {
    if (state.run && state.screen === 'battle') {
      const run = { ...state.run, battle: null };
      setState({ ...state, screen: 'map', run, ui: { ...state.ui, selectedCardIndex: null, message: 'Battle abandoned. The node remains available.' } });
    }
    return;
  }

  if (action === 'goto-menu') setState({ ...state, screen: 'menu' });
  if (action === 'hub-tab') setState({ ...state, screen: 'hub', ui: { ...state.ui, hubTab: target.dataset.tab } });
  if (action === 'select-hub-leader') {
    const profile = { ...state.profile, selectedLeaderId: target.dataset.id };
    setState({ ...state, screen: 'hub', profile, ui: { ...state.ui, hubTab: 'home', message: `Selected ${state.leaders.find((leader) => leader.id === target.dataset.id)?.name}.` } });
  }
  if (action === 'start-expedition') {
    const run = createRunFromProfile(state.profile, state.profile.selectedLeaderId);
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: 'Choose a run modifier.' } });
  }
  if (action === 'choose-run-modifier') {
    const modifier = getRunModifierById(target.dataset.id);
    if (!modifier || !state.run) return;
    const run = { ...state.run, modifier, availableModifiers: [] };
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: `${modifier.name} is active for this expedition.` } });
  }
  if (action === 'add-deck-card') {
    const profile = addCardToDeck(state.profile, state.profile.selectedLeaderId, target.dataset.cardId);
    setState({ ...state, profile, ui: { ...state.ui, hubTab: 'deck', message: 'Card added to deck.' } });
  }
  if (action === 'remove-deck-card') {
    const profile = removeCardFromDeck(state.profile, state.profile.selectedLeaderId, Number(target.dataset.index));
    setState({ ...state, profile, ui: { ...state.ui, hubTab: 'deck', message: profile === state.profile ? 'Deck must contain at least 8 cards.' : 'Card removed from deck.' } });
  }
  if (action === 'buy-shop-item') {
    const item = getShopItem(target.dataset.item, state.profile);
    if (!item) return;
    if (item.kind === 'pack') {
      const profileAfterSpend = spendProfileCurrency(state.profile, item.currency, item.price);
      if (!profileAfterSpend) {
        setState({ ...state, ui: { ...state.ui, hubTab: 'shop', message: item.currency === 'gems' ? 'Not enough gems.' : 'Not enough gold.' } });
        return;
      }
      openAndRevealShopPack(item, profileAfterSpend);
      return;
    }
    if (item.id === 'moon-shard') {
      const profileAfterSpend = spendProfileCurrency(state.profile, 'gold', item.price);
      if (!profileAfterSpend) {
        setState({ ...state, ui: { ...state.ui, hubTab: 'shop', message: 'Not enough gold.' } });
        return;
      }
      const profile = applyProfileReward(profileAfterSpend, { gold: 0, cards: ['moon-shard'] });
      setState({ ...state, profile, ui: { ...state.ui, hubTab: 'shop', message: 'Bought Moon Shard.' } });
      return;
    }
    if (item.kind === 'relic') {
      if (profileHasRelic(state.profile, item.id)) {
        setState({ ...state, ui: { ...state.ui, hubTab: 'shop', message: `${item.name} is already in your relic collection.` } });
        return;
      }
      const profileAfterSpend = spendProfileCurrency(state.profile, 'gold', item.price);
      if (!profileAfterSpend) {
        setState({ ...state, ui: { ...state.ui, hubTab: 'shop', message: 'Not enough gold.' } });
        return;
      }
      const profile = normalizeProfile({
        ...profileAfterSpend,
        relics: [...profileAfterSpend.relics, item.id],
        dailyRelicOffers: (profileAfterSpend.dailyRelicOffers ?? []).filter((relicId) => relicId !== item.id),
      });
      setState({ ...state, profile, ui: { ...state.ui, hubTab: 'shop', message: `Unlocked ${item.name}.` } });
      return;
    }
  }
  if (action === 'show-pack-odds') setState({ ...state, ui: { ...state.ui, hubTab: 'shop', shopOddsItemId: target.dataset.item } });
  if (action === 'hide-pack-odds') setState({ ...state, ui: { ...state.ui, hubTab: 'shop', shopOddsItemId: null } });
  if (action === 'close-shop-reveal') setState({ ...state, ui: { ...state.ui, hubTab: 'shop', shopReveal: null } });
  if (action === 'view-shop-collection') setState({ ...state, ui: { ...state.ui, hubTab: 'collection', shopReveal: null, message: 'Newest cards added to your inventory.' } });
  if (action === 'goto-leaders') setState({ ...state, screen: 'leaders' });
  if (action === 'pick-leader') {
    const run = createRunFromLeader(target.dataset.id);
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: 'Choose a run modifier.' } });
  }
  if (action === 'choose-node') enterNode(Number(target.dataset.id));
  if (action === 'select-card') {
    const index = Number(target.dataset.index);
    const cardId = state.run?.battle?.hand[index];
    const card = cardId ? getCard(cardId) : null;
    if (card && (card.type === 'attack' || card.type === 'spell') && card.type !== 'equipment') {
      handleBattlePlay(index);
      return;
    }
    setState({ ...state, ui: { ...state.ui, selectedCardIndex: index } });
  }
  if (action === 'place-slot') {
    const selected = state.ui.selectedCardIndex;
    const slot = Number(target.dataset.slot);
    if (selected == null) {
      const updatedBattle = attackWithAlly(state.run.battle, slot);
      finishBattle(updatedBattle);
      return;
    }
    const cardId = state.run?.battle?.hand[selected];
    const card = cardId ? getCard(cardId) : null;
    const ally = state.run?.battle?.allies[slot];
    if (!card || (card.type === 'companion' && ally) || (card.type === 'equipment' && !ally)) return;
    handleBattlePlay(selected, slot);
  }
  if (action === 'end-turn') finishBattle(endTurn(state.run.battle));
  if (action === 'auto-turn') finishBattle(runAutoTurn({ ...state.run.battle, mode: 'auto' }));
  if (action === 'toggle-mode') {
    const battle = {
      ...state.run.battle,
      mode: state.run.battle.mode === 'manual' ? 'auto' : 'manual',
      message: `Mode set to ${state.run.battle.mode === 'manual' ? 'auto' : 'manual'}.`,
    };
    setState({ ...state, run: { ...state.run, battle } });
  }
  if (action === 'claim-reward') {
    let run = {
      ...state.run,
      deck: [...state.run.deck, target.dataset.id],
      earnedCards: [...(state.run.earnedCards ?? []), target.dataset.id],
      rewards: [],
    };
    if (run.pendingHubReturn) {
      const profile = applyProfileReward(state.profile, buildRunReward(state.profile, run));
      setState({ ...state, screen: 'hub', profile, run: null, ui: { ...state.ui, hubTab: 'home', message: 'Expedition complete. Rewards added to your kingdom.' } });
      return;
    }
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: 'Reward claimed.' } });
  }
  if (action === 'skip-reward') {
    const run = { ...state.run, rewards: [] };
    if (run.pendingHubReturn) {
      const profile = applyProfileReward(state.profile, buildRunReward(state.profile, run));
      setState({ ...state, screen: 'hub', profile, run: null, ui: { ...state.ui, hubTab: 'home', message: 'Expedition complete. Rewards banked to your kingdom.' } });
      return;
    }
    setState({ ...state, screen: 'map', run, ui: { ...state.ui, message: 'Reward skipped.' } });
  }
  if (action === 'restart') setState({ ...createInitialAppState(), profile: loadProfile() });
});

render();
