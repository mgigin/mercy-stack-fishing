// MERCY STACK data: every number on screen comes from these tables.
// One economy path only: landing a fish banks coins at once; the log is a
// record of what was banked, never sold a second time. Releasing a landed
// fish banks nothing and raises the mercy stack; a snapped line pays 0
// and erases the stack.
export const RULE = {
  mercyStep: 1.25,
  mercyMax: 5,
  pricePerKg: 12.5,
  snapTension: 100,
  surgeReleaseDrop: 34,
  dartLeanPull: 1.6,
  goalCoins: 1500,
  dayMinutes: 480,
};

export const SPECIES = [
  { name: 'Glass Minnow', kg: 0.8, spot: 0, hue: '#7fd4c1' },
  { name: 'Paper Perch', kg: 1.6, spot: 0, hue: '#f2c14e' },
  { name: 'Mint Darter', kg: 2.4, spot: 0, hue: '#58b09c' },
  { name: 'Coral Bream', kg: 3.2, spot: 1, hue: '#ff7a59' },
  { name: 'Salt Koi', kg: 4.0, spot: 1, hue: '#f6f1e3' },
  { name: 'Amber Trout', kg: 4.8, spot: 1, hue: '#e09f3e' },
  { name: 'Velvet Pike', kg: 6.4, spot: 2, hue: '#335c67' },
  { name: 'Lantern Cod', kg: 7.2, spot: 2, hue: '#ffd166' },
  { name: 'Brine Eel', kg: 8.0, spot: 2, hue: '#4a7c59' },
  { name: 'Pearl Sturgeon', kg: 9.6, spot: 3, hue: '#e8e3d9' },
  { name: 'Copper Salmon', kg: 11.2, spot: 3, hue: '#c96f4a' },
  { name: 'Moon Halibut', kg: 12.8, spot: 3, hue: '#a8c3cf' },
  { name: 'Iron Catfish', kg: 14.4, spot: 4, hue: '#5a6c7d' },
  { name: 'Golden Marlin', kg: 16.0, spot: 4, hue: '#f4b942' },
  { name: 'Reef Grouper', kg: 17.6, spot: 4, hue: '#bc4749' },
  { name: 'Tide Tuna', kg: 19.2, spot: 4, hue: '#38618c' },
  { name: 'Saint Brine Sturgeon', kg: 24.8, spot: 4, hue: '#ff5d47', boss: true },
  { name: 'Mother of Currents', kg: 32.0, spot: 4, hue: '#7b2d8b', boss: true },
];

export const SPOTS = [
  { name: 'Shallows', depth: '0-3 m', bite: 0.9 },
  { name: 'Coral Shelf', depth: '4-9 m', bite: 0.8 },
  { name: 'Kelp Wall', depth: '10-18 m', bite: 0.7 },
  { name: 'Pearl Trench', depth: '19-30 m', bite: 0.6 },
  { name: 'Saint Brine Deep', depth: '31-45 m', bite: 0.5 },
];

export const LURES = [
  { name: 'Bread Crumb', pull: 1.0, note: 'small fish bite fast' },
  { name: 'Copper Spoon', pull: 1.15, note: 'pull x1.15' },
  { name: 'Glow Shrimp', pull: 1.3, note: 'pull x1.30, deep bite' },
  { name: 'Saint Feather', pull: 1.5, note: 'pull x1.50, boss bite' },
];

export const TOOLS = [
  { name: 'Braided Line', price: 180, effect: 'snap at 115 tension', snapBonus: 15 },
  { name: 'Mercy Gloves', price: 240, effect: 'release drop 44 not 34', releaseBonus: 10 },
  { name: 'Coral Reel', price: 320, effect: 'reel pull x1.25', pullMul: 1.25 },
  { name: 'Tide Clock', price: 260, effect: 'day +120 minutes', dayBonus: 120 },
  { name: 'Saint Net', price: 450, effect: 'mercy max 6 not 5', mercyBonus: 1 },
];

export function baseCoins(species) {
  return Math.round(species.kg * RULE.pricePerKg);
}
export function mercyMul(stack) {
  return Math.pow(RULE.mercyStep, stack);
}
export function bankValue(species, stack) {
  return Math.floor(baseCoins(species) * mercyMul(stack));
}
export function footerLine() {
  const bosses = SPECIES.filter((s) => s.boss).length;
  return `${SPECIES.length} SPECIES · ${bosses} BOSSES · ${SPOTS.length} SPOTS · ${LURES.length} LURES · ${TOOLS.length} TOOLS`;
}
