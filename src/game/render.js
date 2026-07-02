import { getCard } from './data/cards.js';
import { getEnemy } from './data/enemies.js';
import { getShopItem, getShopItems } from './data/shop.js';
import { getRelicRarityMeta, getRelicsByIds } from './data/relics.js';
import { getBiomeTheme } from './map.js';

function cardAsset(card) {
  const name = card.art ?? 'spell';
  return `./src/assets/cards/${name}.svg`;
}

function uniqueOwnedCards(cardIds) {
  const counts = new Map();
  cardIds.forEach((cardId) => counts.set(cardId, (counts.get(cardId) ?? 0) + 1));
  return [...counts.entries()];
}

function renderCard(cardId, index, state) {
  const card = getCard(cardId);
  const selected = state.ui.selectedCardIndex === index ? ' is-selected' : '';
  const playable = state.run.battle.energy >= card.cost ? '' : ' is-disabled';

  return `
    <button class="kob-card${selected}${playable}" data-action="select-card" data-index="${index}">
      <div class="kob-card-art" style="background-image:url('${cardAsset(card)}')"></div>
      <div class="kob-card-head">
        <strong>${card.name}</strong>
        <span class="kob-cost">${card.cost}</span>
      </div>
      <div class="kob-card-type">${card.type}</div>
      <p>${card.text}</p>
    </button>
  `;
}

function renderMenu() {
  return `
    <section class="kob-shell kob-menu">
      <div class="kob-hero">
        <div class="kob-logo">Kingdom of Beasts</div>
        <h1>Animal deckbuilding, roguelike runs, and summon-driven battles.</h1>
        <p>Choose a beast leader, build a board of companions, and hunt through a branching map.</p>
        <button class="kob-primary" data-action="goto-leaders">Start Run</button>
      </div>
    </section>
  `;
}

function renderDeckStrip(cardIds, compact = false) {
  return cardIds.slice(0, compact ? 8 : cardIds.length).map((cardId, index) => {
    const card = getCard(cardId);
    return `
      <div class="kob-mini-card${compact ? ' is-compact' : ''}" data-card-id="${cardId}" data-index="${index}">
        <div class="kob-mini-art" style="background-image:url('${cardAsset(card)}')"></div>
        <strong>${card.name}</strong>
        <span>${card.cost}</span>
      </div>
    `;
  }).join('');
}

function renderDeckListRow(card, metaText, actionText, actionAttributes) {
  return `
    <button class="kob-list-row kob-list-card" ${actionAttributes}>
      <div class="kob-list-card-main">
        <div class="kob-mini-art kob-list-card-art" style="background-image:url('${cardAsset(card)}')"></div>
        <div class="kob-list-card-copy">
          <strong>${card.name}</strong>
          <span>${metaText}</span>
        </div>
      </div>
      <span class="kob-list-card-action">${actionText}</span>
    </button>
  `;
}

function renderRevealCard(cardId) {
  const card = getCard(cardId);
  return `
    <div class="kob-opened-card">
      <div class="kob-mini-art" style="background-image:url('${cardAsset(card)}')"></div>
      <strong>${card.name}</strong>
      <span>${card.type}</span>
    </div>
  `;
}

function renderShopRevealModal(reveal) {
  return `
    <div class="kob-modal-backdrop">
      <section class="kob-modal-window kob-pack-reveal-modal">
        <div class="kob-hub-card-head">
          <h3>${reveal.title} Opened</h3>
          <button class="kob-secondary" data-action="close-shop-reveal">Done</button>
        </div>
        <p class="kob-message">Added to Inventory</p>
        <div class="kob-mini-card-row kob-opened-grid">
          ${reveal.cards.map((cardId) => renderRevealCard(cardId)).join('')}
        </div>
        <div class="kob-shop-pack-actions">
          <button class="kob-primary" data-action="view-shop-collection">View Collection</button>
        </div>
      </section>
    </div>
  `;
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

function nodeTypeMeta(type) {
  const meta = {
    battle: { icon: '⚔', label: 'Battle', className: 'is-battle' },
    campfire: { icon: '🏕', label: 'Camp', className: 'is-campfire' },
    shop: { icon: '🛒', label: 'Shop', className: 'is-shop' },
    event: { icon: '❓', label: 'Mystery', className: 'is-event' },
    elite: { icon: '💀', label: 'Elite', className: 'is-elite' },
    boss: { icon: '👑', label: 'Boss', className: 'is-boss' },
  };
  return meta[type] ?? meta.battle;
}

function difficultyStars(level = 1) {
  return `${'★'.repeat(level)}${'☆'.repeat(Math.max(0, 5 - level))}`;
}

function previewRunEnergy(run) {
  const relics = run.relics ?? [];
  const relicBonus = (relics.includes('traveler-boots') ? 1 : 0)
    + (relics.includes('mana-crystal') ? 1 : 0)
    + (relics.includes('royal-banner') ? 2 : 0);
  const modifierBonus = run.modifier?.id === 'moon-blessing' ? 1 : 0;
  return 3 + relicBonus + modifierBonus;
}

function renderMapNodePreview(node) {
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const enemy = getEnemy(node.enemyId);
    const rewardMin = enemy ? Math.max(10, enemy.gold - 4) : 10;
    const rewardMax = enemy ? enemy.gold + 8 : 20;
    return `
      <div class="kob-run-node-preview">
        <span>Enemies: ${enemy?.name ?? 'Unknown foe'}</span>
        <span>Reward: ${rewardMin}-${rewardMax} Gold</span>
        <span>1 Card • 10 XP</span>
      </div>
    `;
  }

  if (node.type === 'campfire') {
    return `
      <div class="kob-run-node-preview">
        <span>Heal 25 HP</span>
        <span>Upgrade 1 card</span>
        <span>Remove 1 card</span>
      </div>
    `;
  }

  if (node.type === 'shop') {
    return `
      <div class="kob-run-node-preview">
        <span>3 Relics</span>
        <span>2 Packs</span>
        <span>1 Spell</span>
      </div>
    `;
  }

  return `
    <div class="kob-run-node-preview">
      <span>Merchant, shrine, or treasure</span>
      <span>Bonus gold or relic chance</span>
    </div>
  `;
}

function renderRoutePreview(nodes) {
  if (!nodes.length) {
    return '';
  }

  return `
    <div class="kob-route-preview">
      ${nodes.map((node) => {
        const meta = nodeTypeMeta(node.type);
        return `
          <article class="kob-route-preview-card">
            <div class="kob-run-node-head">
              <span class="kob-run-node-icon">${meta.icon}</span>
              <div>
                <strong>${node.label}</strong>
                <span>${meta.label} - ${difficultyStars(node.difficulty ?? 1)}</span>
              </div>
            </div>
            ${renderMapNodePreview(node)}
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderBossPreview(run) {
  const bossNode = run.map.find((node) => node.type === 'boss');
  const biomeTheme = run.biomeTheme ?? getBiomeTheme(run.biome);
  const bossName = bossNode?.label ?? biomeTheme.nodeLabels?.[6] ?? 'Sunken Throne';
  const bossEnemy = bossNode ? getEnemy(bossNode.enemyId) : null;

  return `
    <div class="kob-topline">Boss Preview</div>
    <h3>👑 ${bossName}</h3>
    <div class="kob-run-stat-list">
      <span>Difficulty ${difficultyStars(bossNode?.difficulty ?? 4)}</span>
      <span>Enemy ${bossEnemy?.name ?? biomeTheme.bossEnemyName ?? 'Unknown ruler'}</span>
      <span>Reward ${biomeTheme.bossReward ?? 'Legendary Relic'}</span>
      <span>Reward ${biomeTheme.bossGold ?? 400} Gold</span>
      <span>Reward ${biomeTheme.bossCard ?? 'Rare Card'}</span>
    </div>
  `;
}

function renderRunModifierSelection(run, message) {
  return `
    <section class="kob-shell">
      <div class="kob-topbar">
        <div>
          <div class="kob-topline">Run Modifier</div>
          <h2>Choose Run Modifier</h2>
        </div>
        <div class="kob-meters">
          <span>Wave 1</span>
          <span>Seed ${run.seed}</span>
        </div>
      </div>
      <div class="kob-modifier-grid">
        ${run.availableModifiers.map((modifier) => `
          <button class="kob-modifier-card" data-action="choose-run-modifier" data-id="${modifier.id}">
            <div class="kob-modifier-icon">${modifier.icon}</div>
            <strong>${modifier.name}</strong>
            <span>${modifier.text}</span>
            <p>${modifier.detail}</p>
          </button>
        `).join('')}
      </div>
      <p class="kob-message">${message ?? ''}</p>
    </section>
  `;
}

function renderRunPathLines(map) {
  return map.flatMap((node) => {
    const fromDepth = node.depth ?? 0;
    const fromLane = node.lane ?? 0;
    return (node.next ?? []).map((nextId) => {
      const nextNode = map.find((entry) => entry.id === nextId);
      if (!nextNode) {
        return '';
      }
      const toDepth = nextNode.depth ?? 0;
      const toLane = nextNode.lane ?? 0;
      const deltaDepth = toDepth - fromDepth;
      const deltaLane = toLane - fromLane;
      const angle = Math.atan2(deltaLane, deltaDepth) * (180 / Math.PI);
      const length = Math.sqrt(deltaDepth ** 2 + deltaLane ** 2);
      const isActiveRoute = node.isActiveRoute || nextNode.isActiveRoute;
      return `
        <div
          class="kob-run-line${isActiveRoute ? ' is-active' : ''}"
          style="left:${fromDepth * 124 + 62}px; top:${fromLane * 116 + 52}px; width:${length * 124}px; transform:rotate(${angle}deg);"
        ></div>
      `;
    });
  }).join('');
}

function renderRelicMeta(relic) {
  const rarity = getRelicRarityMeta(relic.rarity);
  return `
    <div class="kob-relic-meta-row">
      <span class="kob-relic-rarity ${rarity.className}">${rarity.label} Relic</span>
      <div class="kob-tag-row">
        ${relic.tags.map((tag) => `<span class="kob-tag-pill">${tag}</span>`).join('')}
      </div>
    </div>
  `;
}

function renderShopItem(item) {
  if (item.kind === 'pack') {
    return `
      <article class="kob-shop-pack-card">
        <div class="kob-shop-pack-art" style="background-image:url('${item.art}')"></div>
        <strong>${item.name}</strong>
        <span>${item.description}</span>
        <span>${item.price} ${item.currency === 'gems' ? 'Gems' : 'Gold'}</span>
        <div class="kob-shop-pack-actions">
          <button class="kob-primary" data-action="buy-shop-item" data-item="${item.id}">Open</button>
          <button class="kob-secondary" data-action="show-pack-odds" data-item="${item.id}">See Odds</button>
        </div>
      </article>
    `;
  }

  return `
    <article class="kob-shop-item-card">
      <div class="kob-shop-item-art" style="background-image:url('${item.art}')"></div>
      <strong>${item.name}</strong>
      ${item.kind === 'relic' ? renderRelicMeta(item) : ''}
      <span>${item.description}</span>
      <span>${item.price} ${item.currency === 'gems' ? 'Gems' : 'Gold'}</span>
      <button class="kob-primary kob-shop-buy" data-action="buy-shop-item" data-item="${item.id}">
        ${item.kind === 'relic' ? 'Unlock' : 'Buy'}
      </button>
    </article>
  `;
}

function renderHubMain(state) {
  const profile = state.profile;
  const leader = state.leaders.find((entry) => entry.id === profile.selectedLeaderId) ?? state.leaders[0];
  const progress = profile.leaderProgress[leader.id];
  const deck = profile.decksByLeader[leader.id] ?? [];
  const hubTab = state.ui.hubTab ?? 'home';
  const ownedCards = uniqueOwnedCards(profile.ownedCards);

  if (hubTab === 'deck') {
    return `
      <section class="kob-hub-card">
        <div class="kob-hub-card-head">
          <h2>Deck Builder</h2>
          <span>${deck.length} cards</span>
        </div>
        <div class="kob-deck-editor">
          <div class="kob-deck-column">
            <div class="kob-deck-list-header">
              <div class="kob-topline">Current Deck</div>
            </div>
            <div class="kob-deck-list">
              ${deck.map((cardId, index) => {
                const card = getCard(cardId);
                return renderDeckListRow(card, `${card.type} - Cost ${card.cost}`, 'Remove', `data-action="remove-deck-card" data-index="${index}"`);
              }).join('')}
            </div>
          </div>
          <div class="kob-deck-column">
            <div class="kob-deck-list-header">
              <div class="kob-topline">Owned Cards</div>
            </div>
            <div class="kob-deck-list">
              ${ownedCards.map(([cardId, count]) => {
                const card = getCard(cardId);
                return renderDeckListRow(card, `${card.type} - Owned x${count}`, 'Add', `data-action="add-deck-card" data-card-id="${cardId}"`);
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (hubTab === 'collection') {
    return `
      <section class="kob-hub-card">
        <div class="kob-hub-card-head">
          <h2>Collection</h2>
          <span>${ownedCards.length} unique cards</span>
        </div>
        <div class="kob-collection-grid">
          ${ownedCards.map(([cardId, count]) => {
            const card = getCard(cardId);
            return `
              <div class="kob-collection-card">
                <div class="kob-mini-art" style="background-image:url('${cardAsset(card)}')"></div>
                <strong>${card.name}</strong>
                <span>${card.type}</span>
                <span>Owned x${count}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  if (hubTab === 'shop') {
    const shopItems = getShopItems(profile);
    const goldItems = shopItems.filter((item) => item.currency === 'gold');
    const premiumItems = shopItems.filter((item) => item.currency === 'gems');
    const oddsItem = state.ui.shopOddsItemId ? getShopItem(state.ui.shopOddsItemId, profile) : null;
    return `
      <section class="kob-hub-card">
        <div class="kob-hub-card-head">
          <h2>Shop</h2>
          <span>Spend permanent gold and gems</span>
        </div>
        <div class="kob-shop-sections">
          <div class="kob-shop-section">
            <div class="kob-topline">Gold Shop</div>
            <div class="kob-shop-grid">
              ${goldItems.map((item) => renderShopItem(item)).join('')}
            </div>
          </div>
          <div class="kob-shop-section">
            <div class="kob-topline">Premium Packs</div>
            <div class="kob-shop-pack-grid">
              ${premiumItems.map((item) => renderShopItem(item)).join('')}
            </div>
          </div>
          ${oddsItem ? `
            <aside class="kob-odds-panel">
              <div class="kob-hub-card-head">
                <h3>${oddsItem.name} Odds</h3>
                <button class="kob-secondary" data-action="hide-pack-odds">Close</button>
              </div>
              <div class="kob-odds-list">
                <div class="kob-reward-row"><span>Common</span><strong>${oddsItem.odds.common}%</strong></div>
                <div class="kob-reward-row"><span>Rare</span><strong>${oddsItem.odds.rare}%</strong></div>
                <div class="kob-reward-row"><span>Epic</span><strong>${oddsItem.odds.epic}%</strong></div>
                <div class="kob-reward-row"><span>Legendary</span><strong>${oddsItem.odds.legendary}%</strong></div>
              </div>
            </aside>
          ` : ''}
        </div>
      </section>
    `;
  }

  if (hubTab === 'leaders') {
    return `
      <section class="kob-hub-card">
        <div class="kob-hub-card-head">
          <h2>Leaders</h2>
          <span>Select your expedition leader</span>
        </div>
        <div class="kob-leaders">
          ${state.leaders.map((entry) => {
            const progress = profile.leaderProgress[entry.id];
            return `
              <button class="kob-leader-card" data-action="select-hub-leader" data-id="${entry.id}">
                <div class="kob-leader-badge tribe-${entry.tribe}"></div>
                <h2>${entry.name}</h2>
                <p>${entry.passive}</p>
                <div class="kob-leader-meta">Level ${progress.level}</div>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  if (hubTab === 'relics' || hubTab === 'quests') {
    const title = hubTab === 'relics' ? 'Relics' : 'Quests';
    const relics = getRelicsByIds(profile.relics ?? []);
    const items = hubTab === 'relics' ? relics : [profile.dailyChallenge.title];
    return `
      <section class="kob-hub-card">
        <div class="kob-hub-card-head">
          <h2>${title}</h2>
          <span>${items.length} entries</span>
        </div>
        ${hubTab === 'relics' ? `
          <div class="kob-relic-grid">
            ${items.map((relic) => {
              const rarity = getRelicRarityMeta(relic.rarity);
              return `
                <article class="kob-relic-card">
                  <div class="kob-shop-item-art" style="background-image:url('${relic.art}')"></div>
                  <div class="kob-relic-card-copy">
                    <strong>${relic.name}</strong>
                    <span class="kob-relic-rarity ${rarity.className}">${rarity.label}</span>
                    <p>${relic.text}</p>
                    <div class="kob-tag-row">
                      ${relic.tags.map((tag) => `<span class="kob-tag-pill">${tag}</span>`).join('')}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="kob-deck-list">
            ${items.map((item) => `<div class="kob-list-row is-static"><span>${item}</span><span>Active</span></div>`).join('')}
          </div>
        `}
      </section>
    `;
  }

  return `
    <section class="kob-hub-main-grid">
      <div class="kob-expedition-panel">
        <div class="kob-hub-card-head">
          <div>
            <div class="kob-topline">Kingdom Hub</div>
            <h2>Forest Expedition</h2>
          </div>
          <div class="kob-best-badge">
            <span class="kob-topline">Personal Best</span>
            <strong>Wave ${profile.bestExpedition.endlessWave}</strong>
          </div>
        </div>
        <div class="kob-expedition-map">
          <div class="kob-expedition-preview">
            <div class="kob-topline">Endless Expedition</div>
            <h3>Difficulty: Hard</h3>
            <p>Enemies: Wolves, brambles, spiders, and corrupted spirits.</p>
            <div class="kob-enemy-preview">
              <span>Wolf</span>
              <span>Boar</span>
              <span>Thorn</span>
              <span>Spirit</span>
            </div>
            <div class="kob-run-stats">
              <div><span class="kob-topline">Leader</span><strong>${leader.name} Lv ${progress.level}</strong></div>
              <div><span class="kob-topline">Current Deck</span><strong>${deck.length} Cards</strong></div>
              <div><span class="kob-topline">Estimated Time</span><strong>12-18 mins</strong></div>
              <div><span class="kob-topline">Boss Timer</span><strong>Boss in 4 milestones</strong></div>
            </div>
          </div>
        </div>
        <div class="kob-progress-card">
          <div class="kob-hub-card-head">
            <h3>Progress Path</h3>
            <span>Current route</span>
          </div>
          <div class="kob-progress-path">
            <div class="kob-progress-node is-complete"><strong>Start</strong></div>
            <div class="kob-progress-link is-complete"></div>
            <div class="kob-progress-node is-current"><strong>10</strong></div>
            <div class="kob-progress-link"></div>
            <div class="kob-progress-node"><strong>20</strong></div>
            <div class="kob-progress-link"></div>
            <div class="kob-progress-node"><strong>30</strong></div>
            <div class="kob-progress-link"></div>
            <div class="kob-progress-node is-boss"><strong>Boss</strong></div>
          </div>
        </div>
        <button class="kob-primary kob-start-run kob-start-run-strong" data-action="start-expedition">Start Expedition</button>
      </div>
      <div class="kob-side-stack">
        <section class="kob-hub-card">
          <div class="kob-hub-card-head">
            <h2>Possible Rewards</h2>
          </div>
          <div class="kob-reward-row"><span>Gold</span><strong>200-1200</strong></div>
          <div class="kob-reward-row"><span>Cards</span><strong>1-4</strong></div>
          <div class="kob-reward-row"><span>Leader XP</span><strong>50+</strong></div>
          <div class="kob-reward-row"><span>Rare Drop</span><strong>5%</strong></div>
        </section>
        <section class="kob-hub-card">
          <div class="kob-hub-card-head">
            <h2>Daily Challenge</h2>
          </div>
          <div class="kob-reward-row"><span>Enemy</span><strong>+25% HP</strong></div>
          <div class="kob-reward-row"><span>Movement</span><strong>+1 SPD</strong></div>
          <div class="kob-reward-row"><span>Reward</span><strong>200 Gold</strong></div>
          <div class="kob-reward-row"><span>Bonus Card</span><strong>1 Card</strong></div>
        </section>
        <section class="kob-hub-card">
          <div class="kob-hub-card-head">
            <h2>After Run Rewards</h2>
          </div>
          <div class="kob-reward-row"><span>Gold</span><strong>+${profile.lastRunRewards.gold}</strong></div>
          <div class="kob-reward-row"><span>Leader XP</span><strong>+${profile.lastRunRewards.xp}</strong></div>
          <div class="kob-reward-row"><span>Cards</span><strong>+${profile.lastRunRewards.cards}</strong></div>
          <div class="kob-reward-row"><span>Highest Wave</span><strong>${profile.bestExpedition.endlessWave}</strong></div>
        </section>
      </div>
      <section class="kob-hub-card kob-current-deck">
        <div class="kob-hub-card-head">
          <h2>Current Deck</h2>
          <button class="kob-secondary" data-action="hub-tab" data-tab="deck">Edit Deck</button>
        </div>
        <div class="kob-mini-card-row">${renderDeckStrip(deck, true)}</div>
      </section>
    </section>
  `;
}

function renderHub(state) {
  const profile = state.profile;
  const leader = state.leaders.find((entry) => entry.id === profile.selectedLeaderId) ?? state.leaders[0];
  const progress = profile.leaderProgress[leader.id];
  const deck = profile.decksByLeader[leader.id] ?? [];

  return `
    <section class="kob-shell kob-hub-shell">
      <header class="kob-hub-topbar">
        <div class="kob-currency-pill"><span>🪙 Gold</span><strong>${formatNumber(profile.gold)}</strong></div>
        <div class="kob-currency-pill"><span>💎 Gems</span><strong>${formatNumber(profile.gems)}</strong></div>
        <div class="kob-currency-pill"><span>👑 Kingdom</span><strong>${formatNumber(profile.kingdomPoints)}</strong></div>
      </header>
      <div class="kob-hub-layout">
        <aside class="kob-hub-sidebar">
          <div class="kob-kingdom-title">Kingdom Hub</div>
          <div class="kob-sidebar-card">
            <div class="kob-leader-badge tribe-${leader.tribe}"></div>
            <h2>${leader.name}</h2>
            <p>Level ${progress.level}</p>
            <div class="kob-xp-bar"><span style="width:${Math.min(100, (progress.xp / progress.xpToNext) * 100)}%"></span></div>
            <p>${leader.passive}</p>
          </div>
          <nav class="kob-sidebar-nav">
            ${[
              ['home', 'Home'],
              ['deck', 'Deck'],
              ['collection', 'Collection'],
              ['shop', 'Shop'],
              ['leaders', 'Leaders'],
              ['relics', 'Relics'],
              ['quests', 'Quests'],
            ].map(([tab, label]) => `
              <button class="kob-side-link${(state.ui.hubTab ?? 'home') === tab ? ' is-active' : ''}" data-action="hub-tab" data-tab="${tab}">
                <span>${label}</span>
              </button>
            `).join('')}
          </nav>
          <div class="kob-sidebar-footer">Deck Size ${deck.length}</div>
        </aside>
        <main class="kob-hub-content">
          ${renderHubMain(state)}
          <p class="kob-message">${state.ui.message ?? ''}</p>
        </main>
      </div>
      ${state.ui.shopReveal ? renderShopRevealModal(state.ui.shopReveal) : ''}
    </section>
  `;
}

function renderLeaders(state) {
  return `
    <section class="kob-shell">
      <div class="kob-topline">Choose Your Leader</div>
      <div class="kob-leaders">
        ${state.leaders.map((leader) => `
          <button class="kob-leader-card" data-action="pick-leader" data-id="${leader.id}">
            <div class="kob-leader-badge tribe-${leader.tribe}"></div>
            <h2>${leader.name}</h2>
            <p>${leader.passive}</p>
            <div class="kob-leader-meta">HP ${leader.hp}</div>
          </button>
        `).join('')}
      </div>
      <button class="kob-secondary" data-action="goto-menu">Back</button>
    </section>
  `;
}

function renderMap(state) {
  const { run } = state;
  if (!run.modifier && (run.availableModifiers ?? []).length) {
    return renderRunModifierSelection(run, state.ui.message);
  }
  const available = run.availableNodeIds
    .map((id) => run.map.find((node) => node.id === id))
    .filter(Boolean);
  const mapWithRoute = run.map.map((node) => ({
    ...node,
    isActiveRoute: available.some((entry) => entry.id === node.id) || run.visitedNodeIds.includes(node.id),
  }));
  const progressCurrent = Math.min(run.visitedNodeIds.length + 1, run.map.length);
  const progressPercent = Math.round((progressCurrent / Math.max(1, run.map.length)) * 100);
  const buffs = [
    ...(run.modifier ? [`${run.modifier.icon} ${run.modifier.name}`] : []),
    ...getRelicsByIds(run.relics ?? []).slice(0, 3).map((relic) => `✨ ${relic.name}`),
  ];

  return `
    <section class="kob-shell kob-run-shell biome-${(run.biome ?? 'forest').toLowerCase()}">
      <div class="kob-run-topbar">
        <div>
          <div class="kob-topline">Act 1</div>
          <h2>${run.biome ?? 'Forest'} Expedition</h2>
        </div>
        <div class="kob-run-progress-top">
          <span>Node ${progressCurrent} / ${run.map.length}</span>
          <div class="kob-run-progress-bar"><span style="width:${progressPercent}%"></span></div>
        </div>
      </div>
      <div class="kob-run-layout">
        <aside class="kob-run-side-card">
          <div class="kob-topline">Run Summary</div>
          <h3>${run.leader.name}</h3>
          <div class="kob-run-stat-list">
            <span>Wave ${run.wave ?? 1}</span>
            <span>❤️ ${run.leader.hp}/${run.leader.maxHp}</span>
            <span>🪙 ${run.gold}</span>
            <span>🃏 ${run.deck.length} Cards</span>
            <span>✨ ${(run.relics ?? []).length} Relics</span>
            <span>⚡ ${previewRunEnergy(run)} Energy</span>
          </div>
          <div class="kob-run-mini-column">
            ${run.map.map((node) => {
              const meta = nodeTypeMeta(node.type);
              const statusClass = run.visitedNodeIds.includes(node.id)
                ? ' is-done'
                : available.some((entry) => entry.id === node.id)
                  ? ' is-active'
                  : '';
              return `<div class="kob-mini-node ${meta.className}${statusClass}">${meta.icon}</div>`;
            }).join('')}
          </div>
          <div class="kob-run-seed">Run Seed <strong>${run.seed}</strong></div>
        </aside>
        <main class="kob-run-board-card">
          <div class="kob-hub-card-head">
            <div>
              <div class="kob-topline">Path</div>
              <h3>Choose Your Route</h3>
            </div>
            <div class="kob-run-buffs">
              ${buffs.map((buff) => `<span class="kob-tag-pill">${buff}</span>`).join('')}
            </div>
          </div>
          <div class="kob-run-map-grid">
            <div class="kob-run-map-lines">${renderRunPathLines(mapWithRoute)}</div>
            ${mapWithRoute.map((node) => {
              const meta = nodeTypeMeta(node.type);
              const isDone = run.visitedNodeIds.includes(node.id);
              const isActive = available.some((entry) => entry.id === node.id);
              const isLocked = !isDone && !isActive;
              const actionLabel = node.type === 'battle' || node.type === 'elite' || node.type === 'boss'
                ? '▶ Begin Battle'
                : node.type === 'shop'
                  ? '🛒 Visit Shop'
                  : node.type === 'campfire'
                    ? '🏕 Visit Camp'
                    : '❓ Explore';
              return `
                <article
                  class="kob-run-node ${meta.className}${isDone ? ' is-done' : ''}${isActive ? ' is-active' : ''}${isLocked ? ' is-locked' : ''}"
                  style="grid-column:${(node.depth ?? 0) + 1}; grid-row:${(node.lane ?? 0) + 1};"
                >
                  <div class="kob-run-node-head">
                    <span class="kob-run-node-icon">${meta.icon}</span>
                    <div>
                      <strong>${node.label}</strong>
                      <span>${meta.label}</span>
                    </div>
                  </div>
                  ${isActive ? `<button class="kob-primary" data-action="choose-node" data-id="${node.id}">${actionLabel}</button>` : ''}
                </article>
              `;
            }).join('')}
          </div>
          ${renderRoutePreview(available)}
        </main>
        <aside class="kob-run-side-card">
          ${renderBossPreview(run)}
          <div class="kob-topline">Current Buffs</div>
          <div class="kob-run-buff-list">
            ${buffs.map((buff) => `<span>${buff}</span>`).join('')}
          </div>
        </aside>
      </div>
      <p class="kob-message">${state.ui.message}</p>
    </section>
  `;
}

function renderBattle(state) {
  const battle = state.run.battle;
  const ui = state.ui ?? { selectedCardIndex: null };
  const selectedCardId = battle.hand[ui.selectedCardIndex];
  const selectedCard = selectedCardId ? getCard(selectedCardId) : null;
  const leaderHp = battle.runLeaderHp ?? state.run.leader.hp ?? 0;
  const leaderMaxHp = battle.maxLeaderHp ?? state.run.leader.maxHp ?? 0;
  const slotHint = selectedCard?.type === 'companion'
    ? 'Select an empty slot to summon.'
    : selectedCard?.type === 'equipment'
      ? 'Select an ally slot to equip.'
      : '';

  return `
    <section class="kob-shell kob-battle">
      <div class="kob-clean-battle">
        <section class="kob-sts-enemy">
          <div class="kob-topline">Enemy</div>
          <h2>${battle.enemy.name}</h2>
          <p class="kob-sts-stat">HP ${Math.max(0, battle.enemy.hp)}/${battle.enemy.maxHp}</p>
          <div class="kob-sts-intent">
            <div class="kob-topline">Intent</div>
            <p>${battle.enemy.intent.label} (${battle.enemy.intent.value})</p>
          </div>
          <p class="kob-sts-status">Bleed ${battle.enemy.bleed ?? 0} | Poison ${battle.enemy.poison ?? 0}</p>
        </section>

        <div class="kob-sts-divider"></div>

        <section class="kob-sts-field">
          <div class="kob-topline">Your Battlefield</div>
          <div class="kob-sts-slots">
            ${battle.allies.map((ally, slot) => ally ? `
              <button class="kob-sts-unit tribe-${ally.tribe}" data-action="place-slot" data-slot="${slot}">
                <div class="kob-slot-art"></div>
                <strong>${ally.name}</strong>
                <span>HP ${ally.hp}/${ally.maxHp}</span>
                <span>ATK ${ally.attack + (ally.temporaryAttack ?? 0)}</span>
              </button>
            ` : `
              <button class="kob-sts-unit kob-slot-empty" data-action="place-slot" data-slot="${slot}">
                <strong>Empty Slot</strong>
                ${selectedCard?.type === 'companion' ? '<span>Put card here</span>' : '<span>Open</span>'}
              </button>
            `).join('')}
          </div>
        </section>

        <div class="kob-sts-divider"></div>

        <section class="kob-sts-hand">
          <div class="kob-topline">Hand</div>
          <div class="kob-hand">${battle.hand.map((cardId, index) => renderCard(cardId, index, { ...state, ui })).join('')}</div>
        </section>

        <section class="kob-sts-sidebar">
          <div class="kob-sts-meta">
            <span>Leader HP ${leaderHp}/${leaderMaxHp}</span>
            <span>Energy ${battle.energy}/${battle.maxEnergy}</span>
          </div>
          <div class="kob-controls kob-controls-clean">
            <button class="kob-primary" data-action="end-turn">End Turn</button>
            <button class="kob-secondary" data-action="auto-turn">Auto Turn</button>
            <button class="kob-secondary" data-action="toggle-mode">Mode: ${battle.mode}</button>
          </div>
          ${slotHint ? `<p class="kob-hint">${slotHint}</p>` : ''}
          <p class="kob-message">${battle.message ?? state.ui?.message ?? ''}</p>
        </section>
      </div>
    </section>
  `;
}

function renderRewards(state) {
  return `
    <section class="kob-shell">
      <div class="kob-topline">Choose A Reward</div>
      <div class="kob-hand">
        ${state.run.rewards.map((cardId) => {
          const card = getCard(cardId);
          return `
            <button class="kob-card" data-action="claim-reward" data-id="${cardId}">
              <div class="kob-card-art" style="background-image:url('${cardAsset(card)}')"></div>
              <div class="kob-card-head"><strong>${card.name}</strong><span class="kob-cost">${card.cost}</span></div>
              <div class="kob-card-type">${card.type}</div>
              <p>${card.text}</p>
            </button>
          `;
        }).join('')}
      </div>
      <button class="kob-secondary" data-action="skip-reward">Skip Reward</button>
    </section>
  `;
}

function renderResult(state) {
  const won = state.run.result === 'victory';
  return `
    <section class="kob-shell kob-menu">
      <div class="kob-hero">
        <div class="kob-topline">${won ? 'Victory' : 'Defeat'}</div>
        <h1>${won ? 'The throne room is yours.' : 'The wilds win this run.'}</h1>
        <p>${won ? 'Your pack conquered the Eclipse Lion.' : 'Take what you learned and hunt again.'}</p>
        <button class="kob-primary" data-action="restart">New Run</button>
      </div>
    </section>
  `;
}

export function renderScreen(state) {
  if (state.screen === 'hub') {
    return renderHub(state);
  }
  if (state.screen === 'menu') {
    return renderMenu();
  }
  if (state.screen === 'leaders') {
    return renderLeaders(state);
  }
  if (state.screen === 'map') {
    return renderMap(state);
  }
  if (state.screen === 'battle') {
    return renderBattle(state);
  }
  if (state.screen === 'rewards') {
    return renderRewards(state);
  }
  if (state.screen === 'result') {
    return renderResult(state);
  }
  return '<main class="kob-shell"><p>Screen missing.</p></main>';
}
