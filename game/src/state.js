// Game state and the day ledger. Coins only ever enter through landFish;
// releaseFish and snapLine bank nothing, exactly as the banner says.
import { RULE, SPECIES, baseCoins, bankValue } from './config.js';

export function newGame(seed = 7) {
  return {
    seed,
    mode: 'ready',
    coins: 320,
    dayWorth: 320,
    caught: 7,
    released: 3,
    stack: 3,
    spot: 4,
    lure: 3,
    toolsOwned: [false, false, false, false, false],
    minutesLeft: 173,
    dayLength: 480,
    log: [
      { name: 'Coral Bream', kg: 3.2, banked: 40, action: 'LANDED' },
      { name: 'Amber Trout', kg: 4.8, banked: 60, action: 'LANDED' },
      { name: 'Velvet Pike', kg: 6.4, banked: 80, action: 'LANDED' },
      { name: 'Copper Salmon', kg: 11.2, banked: 140, action: 'LANDED' },
      { name: 'Lantern Cod', kg: 7.2, banked: 0, action: 'RELEASED x1.25' },
      { name: 'Brine Eel', kg: 8.0, banked: 0, action: 'RELEASED x1.56' },
      { name: 'Pearl Sturgeon', kg: 9.6, banked: 0, action: 'RELEASED x1.95' },
    ],
    fish: null,
    tension: 0,
    distance: 0,
    intent: null,
    message: 'SPACE cast · 1-5 spot · Q lure · B shop',
    won: false,
  };
}

export function snapLimit(state) {
  return RULE.snapTension + (state.toolsOwned[0] ? 15 : 0);
}
export function releaseDrop(state) {
  return RULE.surgeReleaseDrop + (state.toolsOwned[1] ? 10 : 0);
}
export function mercyCap(state) {
  return RULE.mercyMax + (state.toolsOwned[4] ? 1 : 0);
}

export function landFish(state, species) {
  const banked = bankValue(species, state.stack);
  state.coins += banked;
  state.dayWorth += banked;
  state.caught += 1;
  state.log.push({ name: species.name, kg: species.kg, banked, action: 'LANDED' });
  state.stack = 0;
  state.won = state.dayWorth >= RULE.goalCoins;
  return banked;
}

export function releaseFish(state, species) {
  state.caught += 1;
  state.released += 1;
  state.stack = Math.min(mercyCap(state), state.stack + 1);
  state.log.push({ name: species.name, kg: species.kg, banked: 0, action: `RELEASED x${Math.pow(1.25, state.stack).toFixed(2)}` });
  return state.stack;
}

export function snapLine(state) {
  const lost = state.fish ? bankValue(state.fish, state.stack) : 0;
  state.stack = 0;
  state.fish = null;
  state.mode = 'ready';
  state.message = `SNAP! Paid 0c, stack erased (lost ${lost}c plan)`;
  return lost;
}

// The day clock is real: one game minute burns per real second of live
// play, and at zero the day ends. Tide Clock adds 120 minutes to both
// minutesLeft and dayLength, so it truly extends the end of the day.
export function tickDay(state, dt) {
  if (state.mode === 'won' || state.mode === 'dayend') return state;
  state.minutesLeft = Math.max(0, state.minutesLeft - dt);
  if (state.minutesLeft <= 0) {
    state.mode = state.won ? 'won' : 'dayend';
    state.fish = null;
    state.message = state.won ? 'Day won' : 'Day over: goal missed';
  }
  return state;
}

export function ledgerTotal(state) {
  return state.log.reduce((sum, row) => sum + row.banked, 0);
}
export function speciesAtSpot(spot) {
  return SPECIES.filter((s) => s.spot === spot);
}
export { baseCoins };
