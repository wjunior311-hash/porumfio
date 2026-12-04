// Sangue espirrando na tela inteira (TV e projetor): a mancha do golpe, gotas que caem longe, um pouco escorre, e some devagar.
export function espirrar({ x = 0.5, y = 0.45, forte = 1 } = {}) {
  const cv = document.createElement('canvas');
  const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio;
  Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: 9999, pointerEvents: 'none', transition: 'opacity 2.4s' });
  document.body.appendChild(cv);
  const g = cv.getContext('2d'), U = Math.min(W, H) / 900 * 1.5;
  const cx = x * W, cy = y * H, rnd = (a, b) => a + Math.random() * (b - a);
  const cor = (k = 1) => `rgba(${rnd(120, 165) * k | 0},${rnd(2, 12) | 0},${rnd(8, 18) | 0},${rnd(.9, .98)})`;
  const ang0 = rnd(-0.5, 0.5); // o jato tem uma direção principal
  function borrao(px, py, R, c = cor()) {
    g.fillStyle = c; g.beginPath();
    const n = 34; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = R * (0.78 + 0.35 * Math.random()); g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }
  function gota(px, py, r, ang, c) { // gota alongada na direção em que voou, com rabicho
    g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = c;
    g.beginPath(); g.ellipse(0, 0, r * rnd(1.3, 2.4), r, 0, 0, 7); g.fill();
    for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(-r * (1.6 + k * 1.3), rnd(-1, 1) * r * .3, r * (0.5 - k * 0.1), 0, 7); g.fill(); }
    g.restore();
  }
  const evs = [];
  evs.push({ t: 0, f: () => { borrao(cx, cy, 64 * U * forte); for (let i = 0; i < 9; i++) borrao(cx + rnd(-70, 70) * U, cy + rnd(-50, 50) * U, rnd(12, 34) * U); } });
  for (let i = 0; i < 120 * forte; i++) {
    const a = Math.random() < .65 ? ang0 + rnd(-0.9, 0.9) : rnd(-Math.PI, Math.PI);
    const d = Math.pow(Math.random(), 1.6) * 620 * U + 50 * U, r = Math.max(1.2 * U, (14 - d / (48 * U)) * U * rnd(.4, 1));
    const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d;
    evs.push({ t: d / (2600 * U) * 1000, f: () => { const c = cor(); gota(px, py, r, a, c); if (r > 5 * U && Math.random() < .5) escorre.push({ x: px, y: py + r * .5, r: r * .5, v: rnd(.3, 1.1) * U, len: rnd(30, 180) * U, c }); } });
  }
  for (let i = 0; i < 220; i++) { const a = ang0 + rnd(-1.2, 1.2), d = rnd(60, 520) * U; evs.push({ t: d / (2600 * U) * 1000, f: () => { g.fillStyle = cor(); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd(.6, 2.2) * U, 0, 7); g.fill(); } }); }
  evs.sort((a, b) => a.t - b.t);
  const escorre = [], t0 = performance.now();
  let i = 0;
  (function quadro(now) {
    const t = now - t0;
    while (i < evs.length && evs[i].t <= t) evs[i++].f();
    for (const e of escorre) { if (e.len <= 0) continue; g.strokeStyle = e.c; g.lineCap = 'round'; g.lineWidth = e.r * 2; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x, e.y + e.v); g.stroke(); e.y += e.v; e.len -= e.v; e.r *= .996; }
    if (t < 5000) requestAnimationFrame(quadro);
  })(t0);
  setTimeout(() => { cv.style.opacity = '0'; }, 7000);
  setTimeout(() => cv.remove(), 9800);
}
