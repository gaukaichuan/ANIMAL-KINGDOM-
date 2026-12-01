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

const app = document.querySelector('#app');
let draggedCardIndex = null;
let effectTimer = null;
let enhancementFrame = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function readEnemy(section) {
  const name = section.querySelector('h2')?.textContent?.trim() ?? 'Unknown foe';
  const meta = ENEMIES[name] ?? { id: 'unknown', portrait: '🐾', tier: 'normal' };
  const hpText = section.querySelector('.kob-sts-stat')?.textContent ?? '';
  const [, hp = '0', maxHp = '1'] = hpText.match(/(\d+)\s*\/\s*(\d+)/) ?? [];
  const intent = section.querySelector('.kob-sts-intent p')?.textContent?.trim() ?? 'Waiting';
  const status = section.querySelector('.kob-sts-status')?.textContent ?? '';
  return {
    ...meta, name, hp: Number(hp), maxHp: Number(maxHp), intent,
    bleed: status.match(/Bleed\s+(\d+)/)?.[1] ?? '0',
    poison: status.match(/Poison\s+(\d+)/)?.[1] ?? '0',
  };
}

function buildEnemyCard(enemy) {
  const card = el('article', `kob-enemy-card is-${enemy.tier}`);
  card.dataset.enemyId = enemy.id;
  card.dataset.snapshot = [enemy.hp, enemy.maxHp, enemy.intent, enemy.bleed, enemy.poison].join('|');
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
  intentCopy.append(el('small', '', 'NEXT MOVE'), el('strong', '', enemy.intent));
  intent.append(intentCopy);

  const status = el('div', 'kob-enemy-status');
  status.append(el('span', '', `🩸 Bleed ${enemy.bleed}`), el('span', '', `☠️ Poison ${enemy.poison}`));
  card.append(header, art, health, intent, status);
  return card;
}

function enhanceEnemy(section) {
  if (!section) return null;
  const enemy = readEnemy(section);
  const snapshot = [enemy.hp, enemy.maxHp, enemy.intent, enemy.bleed, enemy.poison].join('|');
  let card = section.querySelector('.kob-enemy-card');
  if (!card || card.dataset.snapshot !== snapshot || card.dataset.enemyId !== enemy.id) {
    card = buildEnemyCard(enemy);
    section.replaceChildren(el('div', 'kob-topline', 'Opposing Beast'), card);
  }
  return card;
}

function addExitButton() {
  const board = app.querySelector('.kob-clean-battle');
  if (!board || board.querySelector('[data-action="exit-battle"]')) return;
  const toolbar = el('div', 'kob-battle-toolbar');
  const exit = el('button', 'kob-secondary', '← Exit Battle');
  exit.type = 'button';
  exit.dataset.action = 'exit-battle';
  toolbar.append(exit);
  board.prepend(toolbar);
}

function prepareBattleView() {
  const section = app.querySelector('.kob-sts-enemy');
  if (section) enhanceEnemy(section);
  addExitButton();
  app.querySelectorAll('.kob-sts-hand .kob-card').forEach((card) => { card.draggable = true; });
}

function renderEffect(effect) {
  const board = app.querySelector('.kob-clean-battle');
  const enemySection = app.querySelector('.kob-sts-enemy');
  if (!effect || !board || !enemySection) return;
  const enemyCard = enhanceEnemy(enemySection);
  const overlay = el('div', `kob-combat-effect effect-${effect.animation}`);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.append(el('span', 'kob-combat-effect-icon', effect.icon), el('strong', '', effect.label));
  board.append(overlay);
  window.setTimeout(() => overlay.remove(), 1000);
  if (effect.hitsEnemy && enemyCard) {
    enemyCard.classList.remove('is-hit', 'hit-bite', 'hit-slash', 'hit-poison', 'hit-gust', 'hit-arcane');
    void enemyCard.offsetWidth;
    enemyCard.classList.add('is-hit', `hit-${effect.animation}`);
  }
}

function effectForButton(button) {
  const art = button.querySelector('.kob-card-art')?.style.backgroundImage ?? '';
  const cardId = art.match(/\/([^/]+)\.svg/i)?.[1];
  const type = button.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  const effect = CARD_EFFECTS[cardId] ?? TYPE_EFFECTS[type] ?? TYPE_EFFECTS.spell;
  const hitsEnemy = ['bite', 'blood-hunt', 'poison-fang', 'wind-gust', 'moon-shard'].includes(cardId) || type === 'attack';
  return { ...effect, hitsEnemy };
}

function handleClickCapture(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  let card = target.matches('.kob-card') ? target : null;
  if (target.dataset.action === 'place-slot') card = app.querySelector('.kob-card.is-selected');
  else if (target.dataset.action !== 'select-card') return;
  if (!card) return;
  const type = card.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  if (target.dataset.action === 'select-card' && !['attack', 'spell'].includes(type)) return;
  const effect = effectForButton(card);
  window.clearTimeout(effectTimer);
  effectTimer = window.setTimeout(() => renderEffect(effect), 60);
}

function onDragStart(event) {
  const card = event.target.closest('.kob-sts-hand .kob-card');
  if (!card || card.classList.contains('is-disabled')) { event.preventDefault(); return; }
  draggedCardIndex = Number(card.dataset.index);
  card.classList.add('is-dragging');
  event.dataTransfer?.setData('text/plain', String(draggedCardIndex));
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(event) {
  event.target.closest('.kob-card')?.classList.remove('is-dragging');
  app.querySelectorAll('.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));
  draggedCardIndex = null;
}

function onDragOver(event) {
  const slot = event.target.closest('.kob-sts-unit');
  const enemy = event.target.closest('.kob-sts-enemy');
  if (!slot && !enemy) return;
  event.preventDefault();
  (slot ?? enemy).classList.add('is-drop-target');
}

function onDragLeave(event) {
  const zone = event.target.closest('.kob-sts-unit, .kob-sts-enemy');
  if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('is-drop-target');
}

function onDrop(event) {
  const slot = event.target.closest('.kob-sts-unit');
  const enemy = event.target.closest('.kob-sts-enemy');
  if ((!slot && !enemy) || draggedCardIndex == null) return;
  event.preventDefault();
  const card = app.querySelector(`.kob-sts-hand .kob-card[data-index="${draggedCardIndex}"]`);
  if (!card || card.classList.contains('is-disabled')) return;
  const type = card.querySelector('.kob-card-type')?.textContent?.trim()?.toLowerCase();
  if (slot) {
    const occupied = !slot.classList.contains('kob-slot-empty');
    if ((type === 'companion' && occupied) || (type === 'equipment' && !occupied)) return;
    card.click();
    window.setTimeout(() => app.querySelector(`.kob-sts-unit[data-slot="${slot.dataset.slot}"]`)?.click(), 0);
  } else if (type === 'attack' || type === 'spell') {
    card.click();
  }
}

function scheduleEnhancements() {
  if (enhancementFrame != null) return;
  enhancementFrame = window.requestAnimationFrame(() => {
    enhancementFrame = null;
    prepareBattleView();
  });
}

if (app) {
  app.addEventListener('click', handleClickCapture, true);
  app.addEventListener('dragstart', onDragStart);
  app.addEventListener('dragend', onDragEnd);
  app.addEventListener('dragover', onDragOver);
  app.addEventListener('dragleave', onDragLeave);
  app.addEventListener('drop', onDrop);
  new MutationObserver(scheduleEnhancements).observe(app, { childList: true, subtree: true });
  scheduleEnhancements();
}
