import { getBiomeRewardPool, getCard, getRewardPool, getStolenCardPool } from './data/cards.js';
import { getEnemy } from './data/enemies.js';

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function shuffle(values) {
  const next = values.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}
function drawCards(battle, count) {
  const next = clone(battle);
  for (let i = 0; i < count; i += 1) {
    if (!next.drawPile.length) {
      if (!next.discardPile.length) break;
      next.drawPile = shuffle(next.discardPile);
      next.discardPile = [];
    }
    next.hand.push(next.drawPile.shift());
  }
  return next;
}
function hasRelic(source, relicId) { return (source.relics ?? []).includes(relicId); }
function hasModifier(source, modifierId) { return source.modifier?.id === modifierId; }
function getIntent(enemy, turn) { return { ...enemy.intents[(turn - 1) % enemy.intents.length] }; }
function createUnit(cardId) {
  const card = getCard(cardId);
  return { cardId, name: card.name, tribe: card.tribe, attack: card.attack, hp: card.health, maxHp: card.health, armor: 0, temporaryAttack: 0, hasAttacked: false };
}
function countAlliesByTribe(allies, tribe) { return allies.filter((ally) => ally && ally.tribe === tribe).length; }
function hasAdjacentAlly(allies, slot) { return Boolean(allies[slot - 1] || allies[slot + 1]); }
function recalcAllies(battle) {
  const next = clone(battle);
  const wolfCount = countAlliesByTribe(next.allies, 'wolf');
  const alphaCount = next.allies.filter((ally) => ally?.cardId === 'alpha-leader').length;
  const beastCollarBonus = hasRelic(next, 'beast-collar') ? 1 : 0;
  const beastKingFangAttack = hasRelic(next, 'beast-kings-fang') ? 2 : 0;
  next.allies = next.allies.map((ally, slot) => {
    if (!ally) return null;
    const baseCard = getCard(ally.cardId);
    let attack = baseCard.attack ?? ally.attack;
    if (ally.cardId === 'young-wolf') attack += Math.max(0, wolfCount - 1);
    if (ally.tribe === 'wolf') attack += alphaCount * 2;
    if (ally.cardId === 'sneaky-fox') attack += ally.stolenBonus ?? 0;
    if (ally.cardId === 'owl-sage') attack += Math.floor((next.wisdom ?? 0) / 5);
    if (ally.cardId === 'tiger-king' && !hasAdjacentAlly(next.allies, slot)) attack += 2;
    return { ...ally, attack: attack + beastCollarBonus + beastKingFangAttack };
  });
  return next;
}
function damageEnemy(battle, amount) {
  const next = clone(battle);
  const armorSpent = Math.min(next.enemy.armor, amount);
  next.enemy.armor -= armorSpent;
  next.enemy.hp -= amount - armorSpent;
  return next;
}
function healAllies(battle, amount) {
  const next = clone(battle);
  next.allies = next.allies.map((ally) => ally ? { ...ally, hp: Math.min(ally.maxHp, ally.hp + amount) } : null);
  return next;
}
function spendEnergy(battle, card) {
  const next = clone(battle);
  const spellDiscount = card.type === 'spell' ? next.nextSpellDiscount ?? 0 : 0;
  const beastWhistleDiscount = next.turn === 1 && card.type === 'companion' && hasRelic(next, 'beast-whistle') ? 1 : 0;
  next.energy -= Math.max(0, card.cost - spellDiscount - beastWhistleDiscount);
  if (card.type === 'spell') next.nextSpellDiscount = 0;
  return next;
}
function triggerSpellSynergies(battle, card) {
  let next = clone(battle);
  const isTrick = ['illusion', 'confuse', 'pickpocket'].includes(card.id);
  if (card.type === 'spell') {
    const owlCount = next.allies.filter((ally) => ally?.cardId === 'owl-sage').length;
    if (owlCount > 0) {
      const previousWisdom = next.wisdom ?? 0;
      next.wisdom = previousWisdom + owlCount;
      if (Math.floor(next.wisdom / 5) > Math.floor(previousWisdom / 5)) {
        next.energy = Math.min(next.maxEnergy + 1, next.energy + 1);
      }
    }
  }
  if (isTrick) next = damageEnemy(next, next.allies.filter((ally) => ally?.cardId === 'fox-elder').length * 4);
  return recalcAllies(next);
}
function resolveCardEffect(battle, card, options = {}) {
  let next = spendEnergy(battle, card);
  next.message = `${card.name} played.`;
  if (card.type === 'companion') {
    const slot = options.slot;
    if (slot == null || next.allies[slot]) return battle;
    next.allies[slot] = createUnit(card.id);
    next.hand.splice(options.handIndex, 1);
    return recalcAllies(next);
  }
  next.hand.splice(options.handIndex, 1);
  next.discardPile.push(card.id);
  if (card.type === 'attack' || card.damage) {
    let damage = card.damage ?? 0;
    if (next.firstAttackBonus && card.type === 'attack') { damage += next.firstAttackBonus; next.firstAttackBonus = 0; }
    if (card.id === 'blood-hunt' && (next.enemy.bleed ?? 0) > 0) { damage += card.bonusVsBleed; next.energy += card.gainEnergy; }
    next = damageEnemy(next, damage);
    if (card.bleed && countAlliesByTribe(next.allies, 'wolf') > 0) next.enemy.bleed = (next.enemy.bleed ?? 0) + card.bleed;
    if (card.poison) next.enemy.poison = (next.enemy.poison ?? 0) + card.poison;
  }
  if (card.type === 'equipment') {
    const slot = options.slot ?? next.allies.findIndex(Boolean);
    if (slot >= 0 && next.allies[slot]) {
      next.allies[slot].maxHp += card.healthBuff;
      next.allies[slot].hp += card.healthBuff;
      next.allies[slot].attack += card.attackBuff;
    }
  }
  if (card.effect === 'howl') {
    next.allies = next.allies.map((ally) => ally?.tribe === 'wolf' ? { ...ally, temporaryAttack: (ally.temporaryAttack ?? 0) + 2 } : ally);
    next = drawCards(next, 1);
  }
  if (card.effect === 'full-moon') {
    next.fullMoon = true;
    next = resolveAlliedAttacks(next, true);
  }
  if (card.effect === 'illusion') next.copyNextAttack = true;
  if (card.effect === 'confuse') next.enemy.intent.value = Math.max(1, next.enemy.intent.value - 4);
  if (card.effect === 'pickpocket') {
    const stolenId = getStolenCardPool()[Math.floor(Math.random() * getStolenCardPool().length)];
    next.hand.push(stolenId);
    next.stolenZeroCost = next.stolenZeroCost ?? {};
    next.stolenZeroCost[stolenId] = true;
  }
  if (card.effect === 'ancient-knowledge') {
    next = drawCards(next, 3);
    if (next.hand.length > 0) next.discardPile.push(next.hand.splice(next.hand.length - 1, 1)[0]);
  }
  if (card.effect === 'arcane-feather') next.nextSpellDiscount = 2;
  if (card.effect === 'night-vision') { next.revealedIntent = true; next = drawCards(next, 2); }
  if (card.effect === 'forest-blessing') {
    next = healAllies(next, 3);
    next.allies = next.allies.map((ally) => ally ? { ...ally, temporaryAttack: (ally.temporaryAttack ?? 0) + 1 } : null);
  }
  if (card.weaken) next.enemy.intent.value = Math.max(1, next.enemy.intent.value - card.weaken);
  if (card.draw) next = drawCards(next, card.draw);
  next = triggerSpellSynergies(next, card);
  if (next.copyNextAttack && card.type === 'attack') { next.copyNextAttack = false; next = damageEnemy(next, card.damage ?? 0); }
  return recalcAllies(next);
}

function resolveAlliedAttacks(battle, immediate = false) {
  let next = clone(battle);
  next.allies.forEach((ally, index) => {
    if (!ally || next.enemy.hp <= 0 || (!immediate && ally.hasAttacked)) return;
    next = damageEnemy(next, ally.attack + (ally.temporaryAttack ?? 0));
    next.allies[index].hasAttacked = true;
    if (ally.cardId === 'sneaky-fox') next.allies[index].stolenBonus = (next.allies[index].stolenBonus ?? 0) + 1;
    if (next.fullMoon && ally.tribe === 'wolf') next.enemy.bleed = (next.enemy.bleed ?? 0) + 1;
  });
  if (!immediate) {
    next.allies = next.allies.map((ally) => ally ? { ...ally, temporaryAttack: 0 } : null);
    next.fullMoon = false;
  }
  return recalcAllies(next);
}

function resolveEnemyStatuses(battle) {
  let next = clone(battle);
  if (next.enemy.poison) { next.enemy.hp -= next.enemy.poison; next.enemy.poison = Math.max(0, next.enemy.poison - 1); }
  if (next.enemy.bleed) next.enemy.hp -= next.enemy.bleed;
  if (next.runLeaderPoison) {
    next.runLeaderHp -= next.runLeaderPoison;
    next.runLeaderPoison = Math.max(0, next.runLeaderPoison - 1);
  }
  return next;
}
function resolveEnemyAttack(battle) {
  let next = clone(battle);
  if (next.enemy.hp <= 0) return next;
  const targetIndex = next.allies.findIndex(Boolean);
  const damage = next.enemy.intent.value;
  if (targetIndex >= 0) {
    const target = next.allies[targetIndex];
    const armorSpent = Math.min(target.armor ?? 0, damage);
    target.armor = Math.max(0, (target.armor ?? 0) - armorSpent);
    target.hp -= damage - armorSpent;
    if (target.hp <= 0) next.allies[targetIndex] = null;
  } else {
    const armorSpent = Math.min(next.runLeaderArmor ?? 0, damage);
    next.runLeaderArmor = Math.max(0, (next.runLeaderArmor ?? 0) - armorSpent);
    next.runLeaderHp -= damage - armorSpent;
    if (next.enemy.intent.poison) {
      next.runLeaderPoison = (next.runLeaderPoison ?? 0) + next.enemy.intent.poison;
    }
  }
  next.turn += 1;
  next.enemy.intent = getIntent(next.enemy, next.turn);
  next.allies = next.allies.map((ally) => ally ? { ...ally, hasAttacked: false } : null);
  return recalcAllies(next);
}

export function createBattleState(run, enemyId) {
  const enemyBase = getEnemy(enemyId);
  const enemyHpModifier = hasModifier(run, 'cursed-woods') ? 1.1 : 1;
  const extraEnergy = (hasRelic(run, 'traveler-boots') ? 1 : 0)
    + (hasRelic(run, 'mana-crystal') ? 1 : 0)
    + (hasRelic(run, 'royal-banner') ? 2 : 0)
    + (hasModifier(run, 'moon-blessing') ? 1 : 0);
  const leaderArmor = (hasRelic(run, 'iron-ring') ? 3 : 0) + (hasRelic(run, 'royal-banner') ? 2 : 0);
  let battle = {
    enemy: { ...clone(enemyBase), hp: Math.ceil(enemyBase.hp * enemyHpModifier), maxHp: Math.ceil(enemyBase.hp * enemyHpModifier), armor: 0, poison: 0, bleed: 0, intent: getIntent(enemyBase, 1) },
    leaderId: run.leader.id, leaderName: run.leader.name, biome: run.biome,
    runLeaderHp: run.leader.hp, maxLeaderHp: run.leader.maxHp, runLeaderArmor: leaderArmor,
    runLeaderPoison: 0,
    drawPile: run.deck.slice(), discardPile: [], hand: [], allies: [null, null, null],
    energy: 3 + extraEnergy, maxEnergy: 3 + extraEnergy, turn: 1, wisdom: 0,
    mode: 'manual', result: null, rewards: [], message: 'Play your first card.',
    relics: (run.relics ?? []).slice(), firstAttackBonus: hasRelic(run, 'sharp-whetstone') ? 2 : 0,
  };
  battle = drawCards(battle, 5);
  if (hasRelic(run, 'moon-shard-relic')) battle.hand.push('moon-shard');
  return battle;
}

export function playCard(battle, handIndex, options = {}) {
  const cardId = battle.hand[handIndex];
  if (!cardId) return battle;
  const card = getCard(cardId);
  const zeroCost = battle.stolenZeroCost?.[cardId] ? 0 : card.cost;
  const beastWhistleDiscount = battle.turn === 1 && card.type === 'companion' && hasRelic(battle, 'beast-whistle') ? 1 : 0;
  const effectiveCost = card.type === 'spell'
    ? Math.max(0, zeroCost - (battle.nextSpellDiscount ?? 0))
    : Math.max(0, zeroCost - beastWhistleDiscount);
  if (battle.energy < effectiveCost) return { ...battle, message: 'Not enough energy.' };
  return resolveCardEffect(battle, { ...card, cost: zeroCost }, { ...options, handIndex });
}

export function attackWithAlly(battle, slot) {
  const ally = battle.allies[slot];
  if (!ally) return { ...battle, message: 'There is no ally in that slot.' };
  if (ally.hasAttacked) return { ...battle, message: `${ally.name} has already attacked this turn.` };
  if (battle.enemy.hp <= 0) return battle;
  let next = clone(battle);
  next = damageEnemy(next, ally.attack + (ally.temporaryAttack ?? 0));
  next.allies[slot].hasAttacked = true;
  if (ally.cardId === 'sneaky-fox') next.allies[slot].stolenBonus = (next.allies[slot].stolenBonus ?? 0) + 1;
  if (next.fullMoon && ally.tribe === 'wolf') next.enemy.bleed = (next.enemy.bleed ?? 0) + 1;
  next.message = `${ally.name} attacks for ${ally.attack + (ally.temporaryAttack ?? 0)} damage.`;
  return recalcAllies(next);
}

export function endTurn(battle) {
  let next = clone(battle);
  next = resolveAlliedAttacks(next);
  next = resolveEnemyStatuses(next);
  if (next.enemy.hp > 0) next = resolveEnemyAttack(next);
  next.energy = next.maxEnergy;
  next = drawCards(next, 5 - next.hand.length);
  next = next.allies.some((ally) => ally?.drawEndTurn)
    ? drawCards(next, next.allies.filter((ally) => ally?.drawEndTurn).length)
    : next;
  return resolveBattleOutcome(next);
}

function autoPlayableIndices(battle) {
  return battle.hand.map((cardId, index) => ({ card: getCard(cardId), index })).filter(({ card }) => {
    const effectiveCost = card.type === 'spell' ? Math.max(0, card.cost - (battle.nextSpellDiscount ?? 0)) : card.cost;
    return effectiveCost <= battle.energy;
  });
}

export function runAutoTurn(battle) {
  let next = clone(battle);
  let safety = 0;
  while (safety < 10) {
    safety += 1;
    const playable = autoPlayableIndices(next);
    if (!playable.length) break;
    const openSlot = next.allies.findIndex((slot) => slot === null);
    const summon = playable.find(({ card }) => card.type === 'companion' && openSlot >= 0);
    const attack = playable.find(({ card }) => card.type === 'attack');
    const spell = playable.find(({ card }) => card.type === 'spell' || card.type === 'equipment');
    const pick = summon ?? attack ?? spell;
    if (!pick) break;
    next = playCard(next, pick.index, openSlot >= 0 ? { slot: openSlot } : {});
  }
  for (let slot = 0; slot < next.allies.length; slot += 1) {
    if (next.enemy.hp <= 0) break;
    next = attackWithAlly(next, slot);
  }
  return endTurn(next);
}

export function resolveBattleOutcome(battle) {
  if (battle.enemy.hp <= 0) {
    const rewardPool = battle.biome ? getBiomeRewardPool(battle.biome) : getRewardPool();
    return { ...battle, result: 'victory', rewards: rewardPool.slice(0, 3), message: 'Victory! Choose a reward.' };
  }
  if (battle.runLeaderHp <= 0) return { ...battle, result: 'defeat', rewards: [], message: 'Your leader has fallen.' };
  return battle;
}
