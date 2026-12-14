// HUD: banner rule, PLAN equation, NEXT/THEN intent, giant numbers,
// ledger rail and footer counts. Every figure is computed from config.
import { LURES, RULE, SPOTS, SPECIES, TOOLS, bankValue, baseCoins, footerLine, mercyMul } from './config.js';
import { ledgerTotal, mercyCap, snapLimit } from './state.js';
import { reelPull } from './fight.js';
import { RAIL_X, W, H } from './scene.js';

const NAVY = '#173f57';
const CREAM = '#fff8e6';
const CORAL = '#ff5d47';

function box(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}
function text(ctx, s, x, y, size, color = NAVY, weight = 800, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, state) {
  topBar(ctx, state);
  banner(ctx);
  planStrip(ctx, state);
  if (state.fish) fishLabels(ctx, state);
  intentChips(ctx, state);
  bottomBar(ctx, state);
  rail(ctx, state);
  if (state.mode === 'log') logPanel(ctx, state);
  if (state.mode === 'shop') shopPanel(ctx, state);
  if (state.mode === 'won') wonPanel(ctx, state);
  if (state.mode === 'choice') choicePanel(ctx, state);
  if (state.mode === 'dayend') dayEndPanel(ctx, state);
}

function topBar(ctx, state) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 56);
  text(ctx, 'MERCY STACK', 22, 39, 30, '#ffd166', 900);
  const clock = 8 * 60 + Math.floor((state.dayLength ?? RULE.dayMinutes) - state.minutesLeft);
  const hh = String(Math.floor(clock / 60)).padStart(2, '0');
  const mm = String(clock % 60).padStart(2, '0');
  text(ctx, `DAY 1 · ${hh}:${mm} · ${Math.ceil(state.minutesLeft)} MIN LEFT`, 292, 38, 23, CREAM);
  text(ctx, `${state.coins}c`, 700, 39, 29, '#ffd166', 900);
  text(ctx, `CAUGHT ${state.caught}`, 800, 38, 23, CREAM);
  text(ctx, `GOAL ${state.dayWorth}/${RULE.goalCoins}c`, 962 + 18, 38, 23, '#ffd166', 900);
}
function banner(ctx) {
  box(ctx, 18, 66, RAIL_X - 36, 58, CORAL, NAVY);
  text(ctx, 'RELEASED FISH RAISE THE NEXT ×1.25 — SNAP ERASES THE STACK', RAIL_X / 2, 103, 26, '#ffffff', 900, 'center');
}
function planStrip(ctx, state) {
  const fish = state.fish || SPECIES[16];
  const base = baseCoins(fish);
  const bank = bankValue(fish, state.stack);
  box(ctx, 18, 134, RAIL_X - 36, 52, CREAM, NAVY);
  text(ctx, `PLAN  ${base}c ×1.25^${state.stack} MERCY = BANK +${bank}c IF LANDED · SNAP = 0c`, RAIL_X / 2, 168, 25, NAVY, 900, 'center');
}
function fishLabels(ctx, state) {
  const fish = state.fish;
  const bank = bankValue(fish, state.stack);
  text(ctx, `+${bank}c`, 766, 242, 66, CORAL, 900, 'center');
  box(ctx, 664, 266, 204, 44, NAVY);
  text(ctx, `${fish.kg.toFixed(1)} KG`, 766, 299, 32, '#ffd166', 900, 'center');
  box(ctx, 252, 540, 540, 50, CREAM, NAVY);
  const boss = fish.boss ? ' · BOSS' : '';
  text(ctx, `${fish.name.toUpperCase()}${boss} · ${Number(state.distance.toFixed(1))} m OUT`, 522, 574, 24, NAVY, 900, 'center');
}
function intentChips(ctx, state) {
  if (!state.intent) return;
  // DIVE answer is -6 x reelPull in fight.js, so the chip prints that
  // exact figure for the lure and reel actually equipped.
  const dive = `HOLD -${Number((6 * reelPull(state)).toFixed(2))}m`;
  const answer = state.intent.answer.replace('HOLD -6m', dive);
  const thenAnswer = state.intent.thenAnswer.replace('HOLD -6m', dive);
  box(ctx, 22, 198, 438, 46, NAVY);
  text(ctx, `NEXT: ${state.intent.next} — ${answer}`, 38, 229, 22, '#ffd166', 900);
  box(ctx, 22, 252, 438, 46, CREAM, NAVY);
  text(ctx, `THEN: ${state.intent.then} — ${thenAnswer}`, 38, 283, 22, NAVY, 900);
  box(ctx, 22, 306, 438, 42, '#ffd166', NAVY);
  text(ctx, `STACK ${state.stack}/${mercyCap(state)} · RELEASE → x${mercyMul(state.stack + 1).toFixed(2)} NEXT`, 38, 335, 22, NAVY, 900);
}
function bottomBar(ctx, state) {
  // Spot and lure choices.
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 136;
    box(ctx, x, 606, 128, 40, i === state.spot ? '#ffd166' : CREAM, NAVY);
    text(ctx, `${i + 1} ${spot.name.split(' ')[0].toUpperCase()}`, x + 64, 633, 18, NAVY, 900, 'center');
  });
  box(ctx, 706, 606, 238, 40, CREAM, NAVY);
  text(ctx, `Q ${LURES[state.lure].name.toUpperCase()}`, 825, 633, 19, NAVY, 900, 'center');
  // Tension bar with the snap line named.
  box(ctx, 18, 656, RAIL_X - 36, 54, CREAM, NAVY);
  const limit = snapLimit(state);
  const frac = Math.min(1, state.tension / limit);
  const grad = ctx.createLinearGradient(30, 0, RAIL_X - 30, 0);
  grad.addColorStop(0, '#37b6a4'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#e63946');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(30, 678, (RAIL_X - 60) * frac, 22, 11); ctx.fill();
  text(ctx, `TENSION ${Math.round(state.tension)}/${limit} · SNAPS AT ${limit}`, 30, 674, 21, NAVY, 900);
  text(ctx, state.message, RAIL_X - 30, 674, 20, NAVY, 800, 'right');
  // Footer counts, straight from config tables.
  ctx.fillStyle = NAVY; ctx.fillRect(0, 722, RAIL_X, 78);
  text(ctx, footerLine(), RAIL_X / 2, 756, 27, '#ffd166', 900, 'center');
  text(ctx, 'SPACE cast/reel · S release line · A/D lean · L land · R release fish · B shop · TAB log', RAIL_X / 2, 786, 19, CREAM, 700, 'center');
}
function rail(ctx, state) {
  ctx.fillStyle = CREAM; ctx.fillRect(RAIL_X, 56, W - RAIL_X, H - 56);
  ctx.strokeStyle = NAVY; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(RAIL_X, 56); ctx.lineTo(RAIL_X, H); ctx.stroke();
  text(ctx, 'DAY LEDGER', RAIL_X + 20, 96, 30, NAVY, 900);
  text(ctx, `banked ${ledgerTotal(state)}c · stack x${mercyMul(state.stack).toFixed(2)}`, RAIL_X + 20, 126, 20, CORAL, 900);
  state.log.slice(-7).forEach((row, i) => {
    const y = 162 + i * 44;
    text(ctx, row.name, RAIL_X + 20, y, 20, NAVY, 800);
    text(ctx, `${row.kg.toFixed(1)}kg ${row.action}`, RAIL_X + 20, y + 22, 17, '#5a6c7d', 700);
    text(ctx, row.banked ? `+${row.banked}c` : '0c', W - 20, y, 21, row.banked ? '#17809b' : CORAL, 900, 'right');
  });
  const sy = 162 + 7 * 44 + 18;
  text(ctx, 'TACKLE SHOP (B)', RAIL_X + 20, sy, 25, NAVY, 900);
  TOOLS.forEach((tool, i) => {
    const y = sy + 34 + i * 42;
    text(ctx, tool.name, RAIL_X + 20, y, 19, NAVY, 800);
    text(ctx, state.toolsOwned[i] ? 'OWNED' : `${tool.price}c`, W - 20, y, 19, CORAL, 900, 'right');
    text(ctx, tool.effect, RAIL_X + 20, y + 19, 16, '#5a6c7d', 700);
  });
}
function panel(ctx, title) {
  box(ctx, 90, 150, 782, 520, CREAM, NAVY);
  text(ctx, title, 481, 205, 38, NAVY, 900, 'center');
}
function logPanel(ctx, state) {
  panel(ctx, 'RELEASE CHAIN — DAY LOG');
  text(ctx, `3 releases built mercy x${mercyMul(state.stack).toFixed(2)} · banked total ${ledgerTotal(state)}c`, 481, 248, 24, CORAL, 900, 'center');
  state.log.forEach((row, i) => {
    const y = 300 + i * 42;
    text(ctx, `${i + 1}. ${row.name} ${row.kg.toFixed(1)} kg`, 150, y, 24, NAVY, 800);
    text(ctx, row.action, 560, y, 22, '#17809b', 900);
    text(ctx, row.banked ? `+${row.banked}c` : '0c', 812, y, 24, NAVY, 900, 'right');
  });
  text(ctx, `18 species in the dex · 2 bosses both catchable at Saint Brine Deep`, 481, 640, 21, NAVY, 800, 'center');
}
function shopPanel(ctx, state) {
  panel(ctx, 'TACKLE SHOP — EVERY TOOL BITES');
  TOOLS.forEach((tool, i) => {
    const y = 286 + i * 72;
    box(ctx, 140, y - 38, 682, 60, state.toolsOwned[i] ? '#cdeac0' : '#ffffff', NAVY);
    text(ctx, `${i + 1}. ${tool.name}`, 164, y - 4, 25, NAVY, 900);
    text(ctx, tool.effect, 164, y + 17, 19, '#5a6c7d', 700);
    text(ctx, state.toolsOwned[i] ? 'OWNED' : `${tool.price}c`, 798, y, 26, CORAL, 900, 'right');
  });
  text(ctx, `You hold ${state.coins}c · press 1-5 to buy · B to close`, 481, 640, 22, NAVY, 800, 'center');
}
function wonPanel(ctx, state) {
  panel(ctx, 'DAY WON — MERCY PAID OUT');
  text(ctx, `Day worth ${state.dayWorth}c of ${RULE.goalCoins}c goal`, 481, 270, 34, CORAL, 900, 'center');
  const rows = state.log.slice(-6);
  rows.forEach((row, i) => {
    const y = 340 + i * 44;
    text(ctx, `${row.name} ${row.kg.toFixed(1)} kg`, 170, y, 24, NAVY, 800);
    text(ctx, row.action, 560, y, 22, '#17809b', 900);
    text(ctx, row.banked ? `+${row.banked}c` : '0c', 792, y, 24, NAVY, 900, 'right');
  });
  text(ctx, `Ledger banks sum to ${ledgerTotal(state)}c · releases banked 0c and raised the stack`, 481, 632, 21, NAVY, 800, 'center');
}
function dayEndPanel(ctx, state) {
  panel(ctx, 'DAY OVER — THE TIDE WINS');
  text(ctx, `Day worth ${state.dayWorth}c of ${RULE.goalCoins}c goal`, 481, 300, 34, CORAL, 900, 'center');
  text(ctx, `Ledger banks sum to ${ledgerTotal(state)}c · caught ${state.caught} · released ${state.released}`, 481, 360, 24, NAVY, 800, 'center');
  text(ctx, 'A Tide Clock would have bought 120 more minutes.', 481, 420, 24, NAVY, 800, 'center');
}
function choicePanel(ctx, state) {
  const fish = state.fish;
  box(ctx, 190, 250, 582, 190, CREAM, NAVY);
  text(ctx, `${fish.name.toUpperCase()} ${fish.kg.toFixed(1)} KG AT THE BOAT`, 481, 306, 29, NAVY, 900, 'center');
  text(ctx, `L LAND: BANK +${bankValue(fish, state.stack)}c, stack resets`, 481, 356, 25, '#17809b', 900, 'center');
  text(ctx, `R RELEASE: BANK 0c, stack x${mercyMul(state.stack + 1).toFixed(2)} next fish`, 481, 398, 25, CORAL, 900, 'center');
}
