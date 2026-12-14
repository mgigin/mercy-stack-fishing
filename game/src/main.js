// MERCY STACK entry: cast, read the intent, land or release, build the
// stack, bank the boss. Keyboard and mouse both play; ?shot= presets are
// the maker's screenshot states, drawn by the same code as live play.
import { SPECIES, SPOTS, TOOLS } from './config.js';
import { landFish, newGame, releaseFish, speciesAtSpot, tickDay } from './state.js';
import { INTENTS, answerIntent, hookFish, tickFight } from './fight.js';
import { drawScene } from './scene.js';
import { drawHud } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let rngState = Number(params.get('seed') || 7) >>> 0;
function rng() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}

const state = newGame(rngState);
applyShotPreset(params.get('shot'));

function applyShotPreset(shot) {
  if (shot === 'cover') {
    hookFish(state, SPECIES[16], rng);
    state.tension = 91;
    state.distance = 14;
    state.intent = INTENTS[0];
    state.message = 'S release line now!';
  } else if (shot === 'log') {
    hookFish(state, SPECIES[16], rng);
    state.tension = 64;
    state.distance = 22;
    state.intent = INTENTS[1];
    state.mode = 'log';
  } else if (shot === 'shop') {
    hookFish(state, SPECIES[13], rng);
    state.tension = 38;
    state.distance = 26;
    state.intent = INTENTS[2];
    state.mode = 'shop';
  } else if (shot === 'won') {
    // Honest winning chain: 320 ledger + Saint 605 + 3 releases + Mother 781.
    state.log.push(
      { name: 'Saint Brine Sturgeon', kg: 24.8, banked: 605, action: 'LANDED x1.95' },
      { name: 'Iron Catfish', kg: 14.4, banked: 0, action: 'RELEASED x1.25' },
      { name: 'Golden Marlin', kg: 16.0, banked: 0, action: 'RELEASED x1.56' },
      { name: 'Reef Grouper', kg: 17.6, banked: 0, action: 'RELEASED x1.95' },
      { name: 'Mother of Currents', kg: 32.0, banked: 781, action: 'LANDED x1.95' },
    );
    state.coins = 1706;
    state.dayWorth = 1706;
    state.caught = 12;
    state.released = 6;
    state.stack = 0;
    state.minutesLeft = 41;
    hookFish(state, SPECIES[17], rng);
    state.tension = 57;
    state.distance = 9;
    state.intent = INTENTS[3];
    state.mode = 'won';
    state.won = true;
    state.message = 'Day won: 1706c of 1500c goal';
  }
}

function cast() {
  if (state.mode !== 'ready' || state.minutesLeft <= 0) return;
  const pool = speciesAtSpot(state.spot);
  const lureBoost = state.lure === 3 ? 0.35 : state.lure * 0.08;
  const roll = Math.min(0.999, rng() * (1 - lureBoost) + lureBoost * rng());
  const species = pool[Math.floor(roll * pool.length) % pool.length];
  hookFish(state, species, rng);
  state.message = `${species.name} hooked at ${SPOTS[state.spot].name}!`;
}

function buyTool(index) {
  const tool = TOOLS[index];
  if (!tool || state.toolsOwned[index] || state.coins < tool.price || state.minutesLeft <= 0) return;
  state.coins -= tool.price;
  state.toolsOwned[index] = true;
  if (tool.dayBonus) { state.minutesLeft += tool.dayBonus; state.dayLength += tool.dayBonus; }
  state.message = `${tool.name} bought: ${tool.effect}`;
}

function choose(land) {
  if (state.mode !== 'choice' || !state.fish) return;
  const species = state.fish;
  if (land) {
    const banked = landFish(state, species);
    state.message = `Landed ${species.name}: banked +${banked}c, stack reset`;
  } else {
    const stack = releaseFish(state, species);
    state.message = `Released ${species.name}: next fish x${Math.pow(1.25, stack).toFixed(2)}`;
  }
  state.fish = null;
  state.mode = state.won ? 'won' : 'ready';
  state.tension = 0;
}

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'tab') { event.preventDefault(); state.mode = state.mode === 'log' ? 'ready' : 'log'; return; }
  if (key === 'b') { state.mode = state.mode === 'shop' ? 'ready' : 'shop'; return; }
  if (state.mode === 'shop' && key >= '1' && key <= '5') { buyTool(Number(key) - 1); return; }
  if (key >= '1' && key <= '5' && state.mode === 'ready') { state.spot = Number(key) - 1; return; }
  if (key === 'q') { state.lure = (state.lure + 1) % 4; return; }
  if (key === ' ') { event.preventDefault(); if (state.mode === 'ready') cast(); else answerIntent(state, 'HOLD REEL'); return; }
  if (key === 's') answerIntent(state, 'RELEASE LINE');
  if (key === 'a') answerIntent(state, 'LEAN LEFT');
  if (key === 'd') answerIntent(state, 'LEAN RIGHT');
  if (key === 'e') answerIntent(state, 'EASE OFF');
  if (key === 'l') choose(true);
  if (key === 'r') choose(false);
});
canvas.addEventListener('pointerdown', () => {
  if (state.mode === 'ready') cast();
  else if (state.mode === 'fight') answerIntent(state, 'HOLD REEL');
  else if (state.mode === 'choice') choose(true);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!params.get('shot')) { tickDay(state, dt); tickFight(state, dt, rng); }
  drawScene(ctx, state, now / 1000);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
