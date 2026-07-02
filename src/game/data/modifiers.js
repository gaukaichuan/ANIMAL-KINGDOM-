const runModifiers = [
  {
    id: 'moon-blessing',
    icon: '🌙',
    name: 'Moon Blessing',
    text: '+1 starting Energy',
    detail: 'Your leader begins every battle with one extra Energy.',
  },
  {
    id: 'cursed-woods',
    icon: '🔥',
    name: 'Cursed Woods',
    text: 'Enemies have +10% HP. Gold rewards +20%',
    detail: 'Dangerous enemies, but the forest pays better for every victory.',
  },
  {
    id: 'lucky-wind',
    icon: '🍀',
    name: 'Lucky Wind',
    text: 'First card reward is upgraded',
    detail: 'The first reward screen in this run offers a stronger lead card.',
  },
];

export function getRunModifiers() {
  return runModifiers.map((modifier) => ({ ...modifier }));
}

export function getRunModifierById(modifierId) {
  const modifier = runModifiers.find((entry) => entry.id === modifierId);
  return modifier ? { ...modifier } : null;
}
