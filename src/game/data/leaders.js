export const LEADERS = [
  {
    id: 'wolf-alpha',
    name: 'Wolf Alpha',
    tribe: 'wolf',
    hp: 60,
    passive: 'Pack summons empower other Wolves.',
    starterDeck: [
      'young-wolf',
      'young-wolf',
      'bite',
      'bite',
      'howl',
      'blood-hunt',
      'forest-blessing',
      'alpha-leader',
    ],
  },
  {
    id: 'fox-elder',
    name: 'Fox Elder',
    tribe: 'fox',
    hp: 54,
    passive: 'Trick cards chip away at the enemy.',
    starterDeck: [
      'sneaky-fox',
      'poison-fang',
      'poison-fang',
      'illusion',
      'confuse',
      'pickpocket',
      'forest-blessing',
      'fox-elder',
    ],
  },
  {
    id: 'owl-sage',
    name: 'Owl Sage',
    tribe: 'owl',
    hp: 52,
    passive: 'Spells build Wisdom and restore energy.',
    starterDeck: [
      'wise-owl',
      'wise-owl',
      'ancient-knowledge',
      'arcane-feather',
      'night-vision',
      'wind-gust',
      'forest-blessing',
      'owl-sage',
    ],
  },
];

export function getLeaderById(leaderId) {
  return LEADERS.find((leader) => leader.id === leaderId);
}
