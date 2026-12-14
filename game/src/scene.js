// Risograph noon scene: pale mint sky, coral sun, halftone dots, teal
// water bands, a small angler left and one huge named fish centre frame.
export const W = 1280;
export const H = 800;
export const RAIL_X = 962;

export function drawScene(ctx, state, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#fdf6d8');
  sky.addColorStop(0.55, '#cdeac0');
  sky.addColorStop(1, '#9fd8c9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, RAIL_X, H);
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath(); ctx.arc(820, 150, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,107,74,0.25)';
  ctx.beginPath(); ctx.arc(820, 150, 104, 0, Math.PI * 2); ctx.fill();
  halftone(ctx, 40, 90, 420, 210, 'rgba(23,64,84,0.16)');
  clouds(ctx);
  hills(ctx);
  water(ctx, t);
  dockAndAngler(ctx, state);
  if (state.fish) {
    const fx = 545, fy = 415 + Math.sin(t * 2) * 8;
    drawFish(ctx, fx, fy, state.fish, 1.28, -0.3);
    // The line ends at the mouth: same len/hgt/tilt math as drawFish,
    // mouth local point (-len*0.47, hgt*0.06) rotated by the tilt.
    const len = (150 + state.fish.kg * 9) * 1.28;
    const hgt = len * 0.42;
    const mx = -len * 0.47, my = hgt * 0.06;
    const mouthX = fx + mx * Math.cos(-0.3) - my * Math.sin(-0.3);
    const mouthY = fy + mx * Math.sin(-0.3) + my * Math.cos(-0.3);
    lineToFish(ctx, mouthX, mouthY, state);
    ctx.strokeStyle = '#173f57'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mouthX, mouthY, 9, 0, Math.PI * 2); ctx.stroke();
    splash(ctx, fx, 478, t);
  } else {
    lineToFish(ctx, 620, 470, state);
    splash(ctx, 620, 478, t);
  }
  underwater(ctx, t);
}

function halftone(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  for (let row = 0; row < h / 18; row++) {
    for (let col = 0; col < w / 18; col++) {
      if ((row + col) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x + col * 18, y + row * 18, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
function clouds(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y, s] of [[180, 120, 1], [520, 84, 0.8], [700, 210, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 86 * s, 26 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 54 * s, y + 8 * s, 62 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function hills(ctx) {
  ctx.fillStyle = '#5fa88f';
  ctx.beginPath();
  ctx.moveTo(0, 430); ctx.quadraticCurveTo(220, 330, 470, 424);
  ctx.quadraticCurveTo(700, 350, RAIL_X, 430); ctx.lineTo(RAIL_X, 470); ctx.lineTo(0, 470);
  ctx.fill();
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath();
  ctx.moveTo(0, 452); ctx.quadraticCurveTo(330, 386, 640, 448);
  ctx.quadraticCurveTo(830, 404, RAIL_X, 448); ctx.lineTo(RAIL_X, 480); ctx.lineTo(0, 480);
  ctx.fill();
}
function water(ctx, t) {
  const g = ctx.createLinearGradient(0, 462, 0, H);
  g.addColorStop(0, '#37b6a4');
  g.addColorStop(0.5, '#17809b');
  g.addColorStop(1, '#0d4f6e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 462, RAIL_X, H - 462);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 486 + i * 34;
    ctx.beginPath();
    for (let x = 0; x <= RAIL_X; x += 32) {
      const yy = y + Math.sin(x / 54 + t * 1.6 + i) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}
function dockAndAngler(ctx, state) {
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(0, 452, 238, 22);
  for (const x of [28, 104, 196]) ctx.fillRect(x, 452, 16, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 12; x < 238; x += 38) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x, 474); ctx.stroke(); }
  // Angler leaning back against the pull.
  ctx.strokeStyle = '#173f57'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(128, 452); ctx.lineTo(104, 392); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(128, 452); ctx.lineTo(168, 452); ctx.stroke();
  ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(104, 392); ctx.lineTo(82, 330); ctx.stroke();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(76, 310, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.ellipse(76, 296, 36, 10, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#173f57'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(84, 340); ctx.lineTo(150, 362); ctx.stroke();
  // Bent rod to the line origin.
  ctx.strokeStyle = '#173f57'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(118, 372); ctx.quadraticCurveTo(250, 250, 368, 286); ctx.stroke();
  ctx.fillStyle = '#173f57';
  ctx.beginPath(); ctx.arc(368, 286, 6, 0, Math.PI * 2); ctx.fill();
}
function lineToFish(ctx, x, y, state) {
  ctx.strokeStyle = state.tension > 80 ? '#e63946' : '#173f57';
  ctx.lineWidth = state.tension > 80 ? 5 : 4;
  ctx.beginPath();
  ctx.moveTo(368, 286);
  ctx.quadraticCurveTo((368 + x) / 2, Math.min(286, y) - 46, x, y);
  ctx.stroke();
}
export function drawFish(ctx, x, y, species, scale = 1, tilt = 0) {
  const len = (150 + species.kg * 9) * scale;
  const hgt = len * 0.42;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = species.hue;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.12, -hgt * 0.72, len * 0.34, -hgt * 0.34);
  ctx.quadraticCurveTo(len / 2, -hgt * 0.08, len / 2, 0);
  ctx.quadraticCurveTo(len / 2, hgt * 0.1, len * 0.34, hgt * 0.36);
  ctx.quadraticCurveTo(-len * 0.12, hgt * 0.72, -len / 2, 0);
  ctx.fill();
  // Tail, fins, belly, scales, eye, mouth at the line.
  ctx.beginPath();
  ctx.moveTo(len * 0.42, 0); ctx.lineTo(len * 0.66, -hgt * 0.52); ctx.lineTo(len * 0.62, 0);
  ctx.lineTo(len * 0.66, hgt * 0.52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-len * 0.05, hgt * 0.2, len * 0.34, hgt * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(23,63,87,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(-len * 0.28 + i * len * 0.11, 0, hgt * 0.3, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#173f57';
  ctx.beginPath();
  ctx.moveTo(-len * 0.02, -hgt * 0.42); ctx.lineTo(len * 0.14, -hgt * 0.78); ctx.lineTo(len * 0.24, -hgt * 0.36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-len * 0.36, -hgt * 0.14, 13 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#173f57';
  ctx.beginPath(); ctx.arc(-len * 0.38, -hgt * 0.14, 6.5 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#173f57'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-len * 0.47, hgt * 0.06, 17 * scale, 0.4, 2.4); ctx.stroke();
  if (species.boss) {
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.3 + i * len * 0.14, -hgt * 0.44);
      ctx.lineTo(-len * 0.25 + i * len * 0.14, -hgt * 0.72);
      ctx.lineTo(-len * 0.2 + i * len * 0.14, -hgt * 0.42);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
function splash(ctx, x, y, t) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
  for (const r of [54, 96, 142]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI - Math.PI;
    const d = 70 + ((i * 37) % 90) + Math.sin(t * 3 + i) * 6;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55, 4 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
}
function underwater(ctx, t) {
  ctx.fillStyle = 'rgba(9,48,72,0.5)';
  for (const [x, y, s] of [[210, 640, 0.5], [430, 700, 0.65], [760, 650, 0.55], [860, 724, 0.45]]) {
    ctx.save(); ctx.translate(x + Math.sin(t + x) * 8, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 62, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(54, 0); ctx.lineTo(92, -24); ctx.lineTo(92, 24); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(46,160,120,0.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const x of [70, 320, 690, 905]) {
    ctx.beginPath(); ctx.moveTo(x, 800);
    ctx.quadraticCurveTo(x + 22, 720, x - 8, 656); ctx.stroke();
  }
}
