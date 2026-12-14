// The fight: read the fish intent, then answer it. NEXT is what the fish
// does in two seconds, THEN is the move after; each answer changes real
// numbers (tension, pull, distance), never just the label.
import { LURES, RULE } from './config.js';
import { releaseDrop, snapLimit, snapLine } from './state.js';

export const INTENTS = [
  { next: 'SURGE', then: 'DART LEFT', answer: 'RELEASE -34', thenAnswer: 'LEAN RIGHT x1.6' },
  { next: 'DART LEFT', then: 'SURGE', answer: 'LEAN RIGHT x1.6', thenAnswer: 'RELEASE -34' },
  { next: 'DIVE', then: 'SURGE', answer: 'HOLD -6m', thenAnswer: 'RELEASE -34' },
  { next: 'SHAKE', then: 'DIVE', answer: 'EASE -18', thenAnswer: 'HOLD -6m' },
];

export function pickIntent(rng) {
  return INTENTS[Math.floor(rng() * INTENTS.length) % INTENTS.length];
}

export function hookFish(state, species, rng) {
  state.fish = species;
  state.mode = 'fight';
  state.tension = 42 + Math.round(species.kg);
  state.distance = 18 + Math.round(species.kg / 2);
  state.intent = pickIntent(rng);
  state.intentTimer = 2.0;
  return state;
}

export function reelPull(state) {
  const lure = LURES[state.lure].pull;
  const tool = state.toolsOwned[2] ? 1.25 : 1;
  return lure * tool;
}

export function answerIntent(state, answer) {
  if (state.mode !== 'fight' || !state.intent) return state;
  if (answer === 'RELEASE LINE') {
    state.tension = Math.max(0, state.tension - releaseDrop(state));
    state.distance += 4;
  } else if (answer === 'LEAN RIGHT' || answer === 'LEAN LEFT') {
    state.distance = Math.max(0, state.distance - 6 * RULE.dartLeanPull);
    state.tension += 6;
  } else if (answer === 'HOLD REEL') {
    state.distance = Math.max(0, state.distance - 6 * reelPull(state));
    state.tension += 11;
  } else if (answer === 'EASE OFF') {
    state.tension = Math.max(0, state.tension - 18);
    state.distance += 2;
  }
  if (state.tension >= snapLimit(state)) return snapLine(state);
  if (state.distance <= 0) state.mode = 'choice';
  return state;
}

export function tickFight(state, dt, rng) {
  if (state.mode !== 'fight') return state;
  state.intentTimer -= dt;
  state.tension += dt * 2.2;
  if (state.intentTimer <= 0) {
    const hit = state.intent.next;
    if (hit === 'SURGE') state.tension += 16;
    if (hit === 'DART LEFT') state.distance += 5;
    if (hit === 'DIVE') state.tension += 9;
    if (hit === 'SHAKE') state.tension += 7;
    state.intent = pickIntent(rng);
    state.intentTimer = 2.0;
  }
  if (state.tension >= snapLimit(state)) return snapLine(state);
  return state;
}
