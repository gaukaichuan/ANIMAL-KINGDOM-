const ENEMIES = {
  'Ashfang Brute': { id: 'boar-brute', portrait: '🐗', tier: 'normal' },
  'Vine Snake': { id: 'snake-charmer', portrait: '🐍', tier: 'normal' },
  'Bandit Raven': { id: 'bandit-raven', portrait: '🐦‍⬛', tier: 'normal' },
  'Stone Bear': { id: 'stone-bear', portrait: '🐻', tier: 'elite' },
  'Marsh Stalker': { id: 'marsh-stalker', portrait: '🐊', tier: 'elite' },
  'Eclipse Lion': { id: 'eclipse-lion', portrait: '🦁', tier: 'boss' },
  'Sand Sprinter': { id: 'sand-sprinter', portrait: '🦊', tier: 'normal' },
  'Dune Hydra': { id: 'dune-hydra', portrait: '🐉', tier: 'elite' },
  'Scorpion King': { id: 'scorpion-king', portrait: '🦂', tier: 'boss' },
  'Ice Wolf': { id: 'ice-wolf', portrait: '🐺', tier: 'normal' },
  'Frost Guardian': { id: 'frost-guardian', portrait: '🧊', tier: 'elite' },
  'Winter Queen': { id: 'winter-queen', portrait: '👑', tier: 'boss' },
};

const CARD_EFFECTS = {
  bite: { animation: 'bite', icon: '🦷', label: 'BITE!' },
  'blood-hunt': { animation: 'slash', icon: '🩸', label: 'BLOOD HUNT!' },
  'poison-fang': { animation: 'poison', icon: '☠️', label: 'POISON FANG!' },
  'wind-gust': { animation: 'gust', icon: '🌪️', label: 'WIND GUST!' },
  'moon-shard': { animation: 'arcane', icon: '🌙', label: 'MOON SHARD!' },
  howl: { animation: 'summon', icon: '🐺', label: 'HOWL!' },
  'full-moon': { animation: 'arcane', icon: '🌕', label: 'FULL MOON!' },
  'forest-blessing': { animation: 'arcane', icon: '🌿', label: 'FOREST BLESSING!' },
  'arcane-feather': { animation: 'arcane', icon: '✨', label: 'ARCANE FEATHER!' },
  'night-vision': { animation: 'arcane', icon: '🦉', label: 'NIGHT VISION!' },
  illusion: { animation: 'arcane', icon: '🪄', label: 'ILLUSION!' },
  confuse: { animation: 'arcane', icon: '💫', label: 'CONFUSE!' },
  pickpocket: { animation: 'arcane', icon: '🦊', label: 'PICKPOCKET!' },
  'ancient-knowledge': { animation: 'arcane', icon: '📜', label: 'ANCIENT KNOWLEDGE!' },
  'sun-bark-talisman': { animation: 'equip', icon: '🛡️', label: 'EQUIPPED!' },
};

const TYPE_EFFECTS = {
  attack: { animation: 'slash', icon: '⚔️', label: 'STRIKE!' },
  spell: { animation: 'arcane', icon: '✨', label: 'SPELL!' },
  companion: { animation: 'summon', icon: '🐾', label: 'SUMMON!' },
  equipment: { animation: 'equip', icon: '🛡️', label: 'EQUIPPED!' },
};

let dragCardIndex = null;
let effectTimer = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function readEnemyCard(section) {
  const name = section.querySelector('h2')?.textContent?.trim() ?? 'Unknown foe';
  const meta = ENEMIES[name] ?? { id: 'unknown', portrait: '🐾', tier: 'normal' };
  const hpText = section.querySelector('.kob-sts-stat')?.textContent ?? '';
  const [, hp = '0', maxHp = '1'] = hpText.match(/(\d+)\s*\/\s*(\d+)/) ?? [];
  const intentText = section.querySelector('.kob-sts-intent p')?.textContent?.trim() ?? 'Waiting';
  const statusText = section.querySelector('.kob-sts-status')?.textContent ?? '';
  const bleed = statusText.match(/Bleed\s+(\d+)/)?.[1] ?? '0';
  const poison = statusText.match(/Poison\s+(\d+)/)?.[1] ?? '0';
  return { ...meta, name, hp: Number(hp), maxHp: Number(maxHp), intentText, bleed, poison };
}

function renderEnemyCard(enemy) {
  const card = el('article', `kob-enemy-card is-${enemy.tier}`);
  card.dataset.enemyId = enemy.id;
  card.dataset.snapshot = [enemy.hp, enemy.maxHp, enemy.intentText, enemy.bleed, enemy.poison].join('|');
  card.setAttribute('aria-label', `${enemy.name}, ${enemy.hp} of ${enemy.maxHp} health`);
  const header = el('div', 'kob-enemy-card-header');
  const title = el('div', 'kob-enemy-card-title');
  title.append(el('span', 'kob-enemy-tier', `${enemy.tier} foe`), el('h2', '', enemy.name));
  header.append(title, el('span', 'kob-enemy-crown', enemy.tier === 'boss' ? '👑' : '⚔️'));
  const art = el('div', 'kob-enemy-card-art');
  art.setAttribute('aria-hidden', 'true');
  art.append(el('span', 'kob-enemy-portrait', enemy.portrait), el('span', 'kob-enemy-art-glow'));
  const health = el('div', 'kob-enemy-health');
  const labels = el('div', 'kob-enemy-health-labels');
  labels.append(el('span', '', 'HEALTH'), el('strong', '', `${enemy.hp} / ${enemy.maxHp}`));
  const track = el('div', 'kob-enemy-health-track');
  const fill = el('span', 'kob-enemy-health-fill');
  fill.style.width = `${Math.max(0, Math.min(100, (enemy.hp / Math.max(1, enemy.maxHp)) * 100))}%`;
  track.append(fill);
  health.append(labels, track);
  const intent = el('div', 'kob-enemy-intent-card');
  intent.append(el('span', 'kob-enemy-intent-icon', '⚡'));
  const intentCopy = el('span', 'kob-enemy-intent-copy');
  intentCopy.append(el('small', '', 'NEXT MOVE'), el('strong', '', enemy.intentText));
  intent.append(intentCopy);
  const status = el('div', 'kob-enemy-status');
  status.append(el('span', '', `🩸 Bleed ${enemy.bleed}`), el('span', '', `☠️ Poison ${enemy.poison}`));
  card.append(header, art, health, intent, status);
  return card;
}

function enhanceEnemy(section) {
  if (!section) return null;
  const enemy = readEnemyCard(section);
  const snapshot = [enemy.hp, enemy.maxHp, enemy.intentText, enemy.bleed, enemy.poison].join('|');
  let card = section.querySelector('.kob-enemy-card');
  if (!card || card.dataset.snapshot !== snapshot || card.dataset.enemyId !== enemy.id) {
    card = renderEnemyCard(enemy);
    section.replaceChildren(el('div', 'kob-topline', 'Opposing Beast'), card);
  }
  return card;
}

function animateCard(effect) {
  if (!effect) return;
  const board = document.querySelector('.kob-clean-battle');
  const enemySection = document.querySelector('.kob-sts-enemy');
  if (!board || !enemySection) return;
  const enemyCard = enhanceEnemy(enemySection);
  const overlay = el('div', `kob-combat-effect effect-${effect.animation}`);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.append(el('span', 'kob-combat-effect-icon', effect.icon), el('strong', '', effect.label));
  board.append(overlay);
  window.setTimeout(() => overlay.remove(), 1000);
  if (effect.hitsEnemy) {
    enemyCard.classList.remove('is-hit', 'hit-bite', 'hit-slash', 'hit-poison', 'hit-gust', 'hit-arcane');
    void enemyCard.offsetWidth;
    enemyCard.classList.add('is-hit', `hit-${effect.animation}`);
  }
}

function cardIdFromButton(button) {
  const art = button.querySelector('.kob-card-art')?.style.backgroundImage ?? '';
  const file = art.match(/\/([^/]+)\.svg/i)?.[1];
  return file && file !== 'spell' ? file : null;
}

function effectForButton(button) {
  const cardId = cardIdFromButton(button);
  const type = button.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  const effect = CARD_EFFECTS[cardId] ?? TYPE_EFFECTS[type] ?? TYPE_EFFECTS.spell;
  return { ...effect, hitsEnemy: ['bite', 'blood-hunt', 'poison-fang', 'wind-gust', 'moon-shard'].includes(cardId) || type === 'attack' };
}

function handleClickCapture(event) {
  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  let cardButton = actionTarget.matches('.kob-card') ? actionTarget : null;
  if (action === 'place-slot') cardButton = document.querySelector('.kob-card.is-selected');
  else if (action !== 'select-card') return;
  if (!cardButton) return;
  const type = cardButton.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  if (action === 'select-card' && !['attack', 'spell'].includes(type)) return;
  const effect = effectForButton(cardButton);
  window.clearTimeout(effectTimer);
  effectTimer = window.setTimeout(() => animateCard(effect), 60);
}

function setupMapLayout() {
  const grid = app.querySelector('.kob-run-map-grid');
  if (!grid || grid.dataset.layoutPolished) return;
  grid.dataset.layoutPolished = 'true';
  grid.querySelectorAll('.kob-run-line').forEach((line) => {
    const left = Number.parseFloat(line.style.left) || 0;
    const top = Number.parseFloat(line.style.top) || 0;
    const depth = Math.max(0, Math.round((left - 62) / 124));
    const lane = Math.max(0, Math.round((top - 52) / 116));
    const from = grid.querySelector(`.kob-run-node[style*="grid-column:${depth + 1};"][style*="grid-row:${lane + 1};"]`);
    const nextDepth = depth + 1;
    const destinations = [...grid.querySelectorAll(`.kob-run-node[style*="grid-column:${nextDepth + 1};"]`)];
    const to = destinations.sort((a, b) => {
      const aLane = Number.parseInt(a.style.gridRow, 10) || 1;
      const bLane = Number.parseInt(b.style.gridRow, 10) || 1;
      return Math.abs(aLane - (lane + 1)) - Math.abs(bLane - (lane + 1));
    })[0];
    if (!from || !to) return;
    const gridRect = grid.getBoundingClientRect();
    const fromRect = from.getBoundingClientRect();
    const toRect = to.getBoundingClientRect();
    const x1 = fromRect.left + fromRect.width / 2 - gridRect.left;
    const y1 = fromRect.top + fromRect.height / 2 - gridRect.top;
    const x2 = toRect.left + toRect.width / 2 - gridRect.left;
    const y2 = toRect.top + toRect.height / 2 - gridRect.top;
    const dx = x2 - x1;
    const dy = y2 - y1;
    line.style.left = `${x1}px`;
    line.style.top = `${y1}px`;
    line.style.width = `${Math.hypot(dx, dy)}px`;
    line.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`;
  });
}

function installBattleExit() {
  const board = app.querySelector('.kob-clean-battle');
  if (!board || board.querySelector('.kob-battle-toolbar')) return;
  const toolbar = el('div', 'kob-battle-toolbar');
  const exit = el('button', 'kob-secondary', '← Exit Battle');
  exit.type = 'button';
  exit.dataset.action = 'exit-battle';
  toolbar.append(exit);
  board.prepend(toolbar);
}

function setCardsDraggable() {
  app.querySelectorAll('.kob-sts-hand .kob-card').forEach((card) => {
    card.draggable = true;
  });
}

function handleDragStart(event) {
  const card = event.target.closest('.kob-sts-hand .kob-card');
  if (!card || card.classList.contains('is-disabled')) return;
  dragCardIndex = Number(card.dataset.index);
  card.classList.add('is-dragging');
  event.dataTransfer?.setData('text/plain', String(dragCardIndex));
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(event) {
  event.target.closest('.kob-card')?.classList.remove('is-dragging');
  app.querySelectorAll('.is-drop-target').forEach((target) => target.classList.remove('is-drop-target'));
  dragCardIndex = null;
}

function handleDragOver(event) {
  const slot = event.target.closest('.kob-sts-unit');
  const enemy = event.target.closest('.kob-sts-enemy');
  if (!slot && !enemy) return;
  event.preventDefault();
  (slot ?? enemy).classList.add('is-drop-target');
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
}

function handleDragLeave(event) {
  const zone = event.target.closest('.kob-sts-unit, .kob-sts-enemy');
  if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('is-drop-target');
}

function handleDrop(event) {
  const slot = event.target.closest('.kob-sts-unit');
  const enemy = event.target.closest('.kob-sts-enemy');
  if ((!slot && !enemy) || dragCardIndex == null) return;
  event.preventDefault();
  const card = app.querySelector(`.kob-sts-hand .kob-card[data-index="${dragCardIndex}"]`);
  const cardType = card?.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  if (!card || card.classList.contains('is-disabled')) return;

  if (slot) {
    const isOccupied = !slot.classList.contains('kob-slot-empty');
    if ((cardType === 'companion' && isOccupied) || (cardType === 'equipment' && !isOccupied)) return;
    card.click();
    window.setTimeout(() => {
      app.querySelector(`.kob-sts-unit[data-slot="${slot.dataset.slot}"]`)?.click();
    }, 0);
  } else if (cardType === 'attack' || cardType === 'spell') {
    card.click();
  }
}

const app = document.querySelector('#app');
if (app) {
  app.addEventListener('click', handleClickCapture, true);
  app.addEventListener('dragstart', handleDragStart);
  app.addEventListener('dragend', handleDragEnd);
  app.addEventListener('dragover', handleDragOver);
  app.addEventListener('dragleave', handleDragLeave);
  app.addEventListener('drop', handleDrop);
  const observer = new MutationObserver(() => {
    const enemySection = app.querySelector('.kob-sts-enemy');
    if (enemySection && !enemySection.querySelector('.kob-enemy-card')) enhanceEnemy(enemySection);
    setupMapLayout();
    installBattleExit();
    setCardsDraggable();
  });
  observer.observe(app, { childList: true, subtree: true });
  renderEnhancements();
}

function renderEnhancements() {
  const enemySection = app.querySelector('.kob-sts-enemy');
  if (enemySection && !enemySection.querySelector('.kob-enemy-card')) enhanceEnemy(enemySection);
  setupMapLayout();
  installBattleExit();
  setCardsDraggable();
}
