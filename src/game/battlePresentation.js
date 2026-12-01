const ENEMY_PORTRAITS = {
  'boar-brute': '🐗',
  'snake-charmer': '🐍',
  'bandit-raven': '🐦‍⬛',
  'stone-bear': '🐻',
  'marsh-stalker': '🐊',
  'eclipse-lion': '🦁',
  'sand-sprinter': '🦊',
  'dune-hydra': '🐉',
  'scorpion-king': '🦂',
  'ice-wolf': '🐺',
  'frost-guardian': '🧊',
  'winter-queen': '👑',
};

const EFFECTS = {
  bite: { animation: 'bite', icon: '🦷', label: 'BITE!' },
  'blood-hunt': { animation: 'slash', icon: '🩸', label: 'BLOOD HUNT!' },
  'poison-fang': { animation: 'poison', icon: '☠️', label: 'POISON FANG!' },
  'wind-gust': { animation: 'gust', icon: '🌪️', label: 'WIND GUST!' },
  'moon-shard': { animation: 'arcane', icon: '🌙', label: 'MOON SHARD!' },
};

const TYPE_EFFECTS = {
  attack: { animation: 'slash', icon: '⚔️', label: 'STRIKE!' },
  spell: { animation: 'arcane', icon: '✨', label: 'SPELL!' },
  companion: { animation: 'summon', icon: '🐾', label: 'SUMMON!' },
  equipment: { animation: 'equip', icon: '🛡️', label: 'EQUIPPED!' },
};

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

function renderEnemyCard(enemy, section) {
  const tier = enemy.tier ?? 'normal';
  const hp = Math.max(0, enemy.hp);
  const maxHp = Math.max(1, enemy.maxHp);
  const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const card = makeElement('article', `kob-enemy-card is-${tier}`);
  card.setAttribute('aria-label', `${enemy.name}, ${hp} of ${maxHp} health`);

  const header = makeElement('div', 'kob-enemy-card-header');
  const title = makeElement('div', 'kob-enemy-card-title');
  title.append(makeElement('span', 'kob-enemy-tier', `${tier} foe`));
  title.append(makeElement('h2', '', enemy.name));
  header.append(title, makeElement('span', 'kob-enemy-crown', tier === 'boss' ? '👑' : '⚔️'));

  const art = makeElement('div', 'kob-enemy-card-art');
  art.setAttribute('aria-hidden', 'true');
  art.append(makeElement('span', 'kob-enemy-portrait', ENEMY_PORTRAITS[enemy.id] ?? '🐾'));
  art.append(makeElement('span', 'kob-enemy-art-glow'));

  const health = makeElement('div', 'kob-enemy-health');
  const healthLabels = makeElement('div', 'kob-enemy-health-labels');
  healthLabels.append(makeElement('span', '', 'HEALTH'), makeElement('strong', '', `${hp} / ${maxHp}`));
  const track = makeElement('div', 'kob-enemy-health-track');
  const fill = makeElement('span', 'kob-enemy-health-fill');
  fill.style.width = `${hpPercent}%`;
  track.append(fill);
  health.append(healthLabels, track);

  const intent = makeElement('div', 'kob-enemy-intent-card');
  intent.append(makeElement('span', 'kob-enemy-intent-icon', '⚡'));
  const intentCopy = makeElement('span', 'kob-enemy-intent-copy');
  intentCopy.append(makeElement('small', '', 'NEXT MOVE'), makeElement('strong', '', `${enemy.intent.label} · ${enemy.intent.value}`));
  intent.append(intentCopy);

  const status = makeElement('div', 'kob-enemy-status');
  status.append(
    makeElement('span', '', `🩸 Bleed ${enemy.bleed ?? 0}`),
    makeElement('span', '', `☠️ Poison ${enemy.poison ?? 0}`),
  );
  card.append(header, art, health, intent, status);
  section.replaceChildren(makeElement('div', 'kob-topline', 'Opposing Beast'), card);
  return card;
}

export function getCardPlayEffect(card) {
  if (!card) return null;
  const effect = EFFECTS[card.id] ?? TYPE_EFFECTS[card.type] ?? TYPE_EFFECTS.spell;
  return { ...effect, cardName: card.name, cardType: card.type };
}

export function enhanceBattlePresentation(app, state) {
  const battle = state.run?.battle;
  const enemySection = app.querySelector('.kob-sts-enemy');
  const battleBoard = app.querySelector('.kob-clean-battle');
  if (!battle || !enemySection || !battleBoard) return;

  const enemyCard = renderEnemyCard(battle.enemy, enemySection);
  const effect = state.ui?.battleEffect;
  if (!effect) return;

  const effectOverlay = makeElement('div', `kob-combat-effect effect-${effect.animation}`);
  effectOverlay.setAttribute('aria-hidden', 'true');
  effectOverlay.append(
    makeElement('span', 'kob-combat-effect-icon', effect.icon),
    makeElement('strong', '', effect.label),
  );
  battleBoard.append(effectOverlay);

  if (['bite', 'slash', 'poison', 'gust', 'arcane'].includes(effect.animation)) {
    enemyCard.classList.add('is-hit', `hit-${effect.animation}`);
  }
}
