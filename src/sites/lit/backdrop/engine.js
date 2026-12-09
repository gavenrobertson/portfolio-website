// Animated backgrounds for the Lit design, drawn on one full-window canvas.
// Three are ASCII (jellyfish, duck pond, contours) and three are line art (dot grid,
// network, circuit). They react to the mouse and to clicks, run at about 30 frames a
// second, and pause while the tab is hidden.
/* eslint-disable no-mixed-operators */
const FONT = '13px "DM Mono", ui-monospace, monospace';
const LINE = 15;
const RAMP = ' .:-=+*#%@';
// lime, pale mint, duck yellow, bill orange, water grey
export const TINTS = ['218,250,156', '226,255,240', '255,228,94', '255,138,61', '170,192,198'];
export const VECTOR = { dots: 1, network: 1, circuit: 1 };
export const LIME = '218,250,156';
const DUCK_BODY = 'M6 30 C10 34 14 35 20 35 L40 35 C50 35 56 40 56 46 C56 53 49 57 40 57 L22 57 C13 57 7 51 7 42 C7 37 6 33 6 30 Z';
const DUCK_BILL = 'M50 21.5 C56 20.5 61.5 22.5 61.5 25.5 C61.5 28.5 56 29.5 50 28.5 Z';
const DUCK_WING = 'M22 43 C28 47 36 47 42 42';

function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { return noise(x, y) * 0.57 + noise(x * 2.03, y * 2.03) * 0.29 + noise(x * 4.1, y * 4.1) * 0.14; }

export default class Backdrop {
  // tints: five 'r,g,b' strings for accent, highlight, duck, bill and water; lime: the line-art color.
  constructor(canvas, { effect = 'jellyfish', strength = 1, still = false, tints = TINTS, lime = LIME } = {}) {
    this.can = canvas;
    this.tints = tints;
    this.lime = lime;
    this.effect = effect;
    this.strength = strength;
    this.still = still;
    this.t = 0;
    this.last = 0;
    this.mx = null;
    this.my = null;
    this.rings = [];
  }

  fx() { return this.effect; }
  setEffect(k) {
    this.effect = k;
    this.rings = [];
    if (this.still && this.ctx) this.frame(performance.now(), true);
  }

  // ---------- grid
  resize = () => {
    if (!this.can) return;
    const W = window.innerWidth, H = window.innerHeight;
    if (!W || !H) return;
    // Phones resize the window as the address bar slides; don't restart the scene for that.
    if (this.ctx && W === this.W && Math.abs(H - this.H) < 160 && !(document.fonts && this.fontsPending)) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = W; this.H = H;
    this.can.width = Math.round(W * dpr); this.can.height = Math.round(H * dpr);
    this.ctx = this.can.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.font = FONT;
    this.cw = this.ctx.measureText('M').width || 7.8;
    this.cols = Math.ceil(W / this.cw); this.rows = Math.ceil(H / LINE);
    const n = this.cols * this.rows;
    this.val = new Float32Array(n); this.tint = new Uint8Array(n); this.chr = new Array(n).fill(' ');
    this.buckets = Array.from({ length: TINTS.length * 10 }, () => []);
    this.buildDuck();
    this.seed();
    if (this.still) this.frame(performance.now(), true);
  };

  put(c, r, v, tint, ch) {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows || v <= 0) return;
    const i = r * this.cols + c;
    if (v <= this.val[i]) return;
    this.val[i] = v > 1 ? 1 : v;
    this.tint[i] = tint;
    this.chr[i] = ch || RAMP[Math.min(9, 1 + Math.floor(v * 9))];
  }

  // ---------- scene setup
  seed() {
    const W = this.W, H = this.H;
    this.jellies = [[0.62, 0.35, 120], [0.86, 0.72, 96], [0.78, 0.08, 70], [0.95, 0.3, 60], [0.55, 0.95, 82]].map(([fx, fy, R], k) => ({
      x: W * fx, y: H * fy, R, ph: k * 1.7, sp: 10 + (k % 3) * 5, sway: k * 2.1,
    }));
    this.snow = Array.from({ length: 140 }, (_, k) => ({ x: hash(k, 1) * W, y: hash(k, 2) * H, s: 4 + hash(k, 3) * 10, a: 0.08 + hash(k, 4) * 0.16 }));
    this.duck = { x: W * 0.8, y: H * 0.22, tx: W * 0.8, ty: H * 0.22, face: -1, wake: 0 };
    this.rings = [];
    this.nextDrop = 0;
    this.seedVec();
  }

  // ---------- computer effects (drawn as lines and dots, not characters)
  seedVec() {
    const W = this.W, H = this.H;
    this.nodes = Array.from({ length: Math.max(24, Math.round((W * H) / 15000)) }, (_, k) => ({
      x: hash(k, 11) * W, y: hash(k, 12) * H, vx: (hash(k, 13) - 0.5) * 16, vy: (hash(k, 14) - 0.5) * 16,
    }));
    this.packets = [];
    this.gp = Array.from({ length: 7 }, () => this.newGp());
    this.buildBoard();
  }

  newGp() {
    const S = 26, W = this.W, H = this.H;
    const horiz = Math.random() < 0.6;
    const x = S / 2 + S * Math.floor(Math.random() * (W / S)), y = S / 2 + S * Math.floor(Math.random() * (H / S));
    const sgn = Math.random() < 0.5 ? -1 : 1;
    return { x, y, dx: horiz ? sgn : 0, dy: horiz ? 0 : sgn, run: 0, trail: [[x, y]] };
  }

  buildBoard() {
    const W = this.W, H = this.H, step = 32;
    const snap = (v) => Math.round(v / step) * step;
    this.traces = [];
    const n = Math.round((W * H) / 30000);
    for (let k = 0; k < n; k++) {
      let x = snap(W * (0.35 + 0.65 * hash(k, 21))), y = snap(H * hash(k, 22));
      const pts = [[x, y]];
      const hx = hash(k, 23) < 0.5 ? -1 : 1;
      const segs = 3 + Math.floor(hash(k, 24) * 4);
      for (let i = 0; i < segs; i++) {
        const diag = i % 2 === 1;
        const len = step * (diag ? 1 + Math.floor(hash(k, 30 + i) * 3) : 2 + Math.floor(hash(k, 40 + i) * 6));
        const dy = diag ? (hash(k, 50 + i) < 0.5 ? -1 : 1) : 0;
        x += hx * len; y += dy * len;
        pts.push([x, y]);
      }
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      this.traces.push({ pts, cum, len: cum[cum.length - 1], pulses: [hash(k, 60) * cum[cum.length - 1]], speed: 90 + hash(k, 61) * 90, lit: 0 });
    }
    // The resting board is drawn once and copied each frame.
    const off = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    off.width = Math.round(W * dpr); off.height = Math.round(H * dpr);
    const g = off.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const tr of this.traces) {
      g.strokeStyle = 'rgba(' + this.lime + ',.1)'; g.lineWidth = 1.5;
      g.beginPath(); tr.pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
      const [sx, sy] = tr.pts[0], [ex, ey] = tr.pts[tr.pts.length - 1];
      g.strokeStyle = 'rgba(' + this.lime + ',.18)';
      g.beginPath(); g.arc(sx, sy, 4.5, 0, 6.283); g.stroke();
      g.fillStyle = 'rgba(' + this.lime + ',.18)';
      g.beginPath(); g.arc(ex, ey, 3, 0, 6.283); g.fill();
    }
    this.board = off;
  }

  // Draw the part of a trace between distances a and b along it.
  sub(g, tr, a, b) {
    a = Math.max(0, a); b = Math.min(tr.len, b);
    if (b <= a) return;
    g.beginPath();
    let started = false;
    for (let i = 1; i < tr.pts.length; i++) {
      const s0 = tr.cum[i - 1], s1 = tr.cum[i];
      if (s1 < a || s0 > b) continue;
      const [x0, y0] = tr.pts[i - 1], [x1, y1] = tr.pts[i];
      const u0 = Math.max(0, (a - s0) / (s1 - s0)), u1 = Math.min(1, (b - s0) / (s1 - s0));
      if (!started) { g.moveTo(x0 + (x1 - x0) * u0, y0 + (y1 - y0) * u0); started = true; }
      g.lineTo(x0 + (x1 - x0) * u1, y0 + (y1 - y0) * u1);
    }
    g.stroke();
  }

  dots(t, dt) {
    const { ctx, W, H } = this, S = 26, mx = this.mx, my = this.my;
    this.rings = this.rings.filter((g) => t - g.t0 < 2.4);
    for (let y = S / 2; y < H; y += S) for (let x = S / 2; x < W; x += S) {
      let a = 0.1, r = 1;
      if (mx != null) { const d = Math.hypot(x - mx, y - my); if (d < 170) { const q = (1 - d / 170) ** 2; a += 0.65 * q; r += 1.7 * q; } }
      for (const g of this.rings) {
        const age = t - g.t0, dd = Math.abs(Math.hypot(x - g.x, y - g.y) - age * 280);
        if (dd < 34) { const q = (1 - dd / 34) * (1 - age / 2.4); a += 0.7 * q; r += 1.5 * q; }
      }
      ctx.fillStyle = 'rgba(' + this.lime + ',' + Math.min(1, a).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    ctx.lineCap = 'round';
    for (let k = 0; k < this.gp.length; k++) {
      const p = this.gp[k];
      const mv = 150 * dt;
      p.x += p.dx * mv; p.y += p.dy * mv; p.run += mv;
      if (p.run >= S) {
        p.run -= S;
        p.x = S / 2 + Math.round((p.x - S / 2) / S) * S; p.y = S / 2 + Math.round((p.y - S / 2) / S) * S;
        p.trail.push([p.x, p.y]); if (p.trail.length > 7) p.trail.shift();
        if (Math.random() < 0.22) { const s = Math.random() < 0.5 ? -1 : 1; const ndx = p.dy * s, ndy = p.dx * s; p.dx = ndx; p.dy = ndy; }
      }
      if (p.x < -S || p.y < -S || p.x > W + S || p.y > H + S) { this.gp[k] = this.newGp(); continue; }
      const pts = p.trail.concat([[p.x, p.y]]);
      for (let i = 1; i < pts.length; i++) {
        ctx.strokeStyle = 'rgba(' + this.lime + ',' + (0.75 * i / pts.length).toFixed(3) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(' + this.lime + ',.2)'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(' + this.lime + ',1)'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 6.283); ctx.fill();
    }
  }

  network(t, dt) {
    const { ctx, W, H } = this, nodes = this.nodes, mx = this.mx, my = this.my, LINK = 170, REACH = 210;
    for (const n of nodes) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
    }
    ctx.lineWidth = 1;
    const nb = nodes.map(() => []);
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < LINK) {
        nb[i].push(j); nb[j].push(i);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 * (1 - d / LINK)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
      }
    }
    const lit = new Set();
    if (mx != null) {
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.hypot(nodes[i].x - mx, nodes[i].y - my);
        if (d < REACH) {
          lit.add(i);
          ctx.strokeStyle = 'rgba(' + this.lime + ',' + (0.55 * (1 - d / REACH)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(nodes[i].x, nodes[i].y); ctx.stroke();
        }
      }
    }
    while (this.packets.length < 9) {
      const a = Math.floor(Math.random() * nodes.length);
      if (!nb[a].length) break;
      this.packets.push({ a, b: nb[a][Math.floor(Math.random() * nb[a].length)], u: 0 });
    }
    this.packets = this.packets.filter((p) => {
      const A = nodes[p.a], B = nodes[p.b];
      const d = Math.hypot(B.x - A.x, B.y - A.y);
      if (d > LINK * 1.3) return false;
      p.u += (170 * dt) / Math.max(1, d);
      if (p.u >= 1) {
        lit.add(p.b);
        const next = nb[p.b].filter((k) => k !== p.a);
        if (!next.length || Math.random() < 0.08) return false;
        p.a = p.b; p.b = next[Math.floor(Math.random() * next.length)]; p.u = 0;
        return true;
      }
      const x = A.x + (B.x - A.x) * p.u, y = A.y + (B.y - A.y) * p.u;
      ctx.fillStyle = 'rgba(' + this.lime + ',.22)'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(' + this.lime + ',1)'; ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.283); ctx.fill();
      return true;
    });
    if (this.packets.length > 40) this.packets.splice(0, this.packets.length - 40);
    this.nb = nb;
    for (let i = 0; i < nodes.length; i++) {
      const on = lit.has(i);
      ctx.fillStyle = on ? 'rgba(' + this.lime + ',.95)' : 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, on ? 2.8 : 1.6, 0, 6.283); ctx.fill();
    }
    this.drawVecRings(t, 260, 2);
  }

  circuit(t, dt) {
    const { ctx } = this, mx = this.mx, my = this.my;
    ctx.drawImage(this.board, 0, 0, this.W, this.H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const tr of this.traces) {
      let near = false;
      if (mx != null) {
        for (let i = 1; i < tr.pts.length && !near; i++) {
          const [x0, y0] = tr.pts[i - 1], [x1, y1] = tr.pts[i];
          const L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 || 1;
          const u = Math.max(0, Math.min(1, ((mx - x0) * (x1 - x0) + (my - y0) * (y1 - y0)) / L2));
          near = Math.hypot(x0 + (x1 - x0) * u - mx, y0 + (y1 - y0) * u - my) < 60;
        }
      }
      tr.lit += ((near ? 1 : 0) - tr.lit) * Math.min(1, dt * 6);
      if (tr.lit > 0.02) {
        ctx.strokeStyle = 'rgba(' + this.lime + ',' + (0.45 * tr.lit).toFixed(3) + ')'; ctx.lineWidth = 1.5;
        this.sub(ctx, tr, 0, tr.len);
        const [ex, ey] = tr.pts[tr.pts.length - 1];
        ctx.fillStyle = 'rgba(' + this.lime + ',' + (0.8 * tr.lit).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, 6.283); ctx.fill();
      }
      tr.pulses = tr.pulses.map((s) => s + tr.speed * dt * (1 + tr.lit)).filter((s) => s - 80 < tr.len);
      if (!tr.pulses.length) tr.pulses.push(-Math.random() * tr.len);
      for (const s of tr.pulses) {
        ctx.strokeStyle = 'rgba(' + this.lime + ',.16)'; ctx.lineWidth = 6; this.sub(ctx, tr, s - 70, s);
        ctx.strokeStyle = 'rgba(' + this.lime + ',.9)'; ctx.lineWidth = 1.8; this.sub(ctx, tr, s - 40, s);
      }
    }
    this.drawVecRings(t, 300, 1.6);
  }

  drawVecRings(t, speed, life) {
    const { ctx } = this;
    this.rings = this.rings.filter((g) => t - g.t0 < life);
    for (const g of this.rings) {
      const age = t - g.t0;
      ctx.strokeStyle = 'rgba(' + this.lime + ',' + (0.6 * (1 - age / life)).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(g.x, g.y, age * speed, 0, 6.283); ctx.stroke();
    }
  }

  buildDuck() {
    // Rasterize the Webfoot duck straight onto the character grid: one pixel per cell.
    const S = Math.min(200, Math.max(120, this.W * 0.16));
    const bw = Math.max(8, Math.round(S / this.cw)), bh = Math.max(8, Math.round(S / LINE));
    const off = document.createElement('canvas');
    off.width = bw; off.height = bh;
    const g = off.getContext('2d');
    const read = (draw) => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bw, bh);
      g.setTransform(bw / 64, 0, 0, bh / 64, 0, 0);
      draw(g);
      return g.getImageData(0, 0, bw, bh).data;
    };
    const body = read((c) => {
      c.fillStyle = '#fff';
      c.fill(new Path2D(DUCK_BODY));
      c.beginPath(); c.arc(40, 24, 12, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.arc(43.5, 21, 3.2, 0, Math.PI * 2); c.fill();
      c.lineWidth = 3.4; c.stroke(new Path2D(DUCK_WING));
      c.globalCompositeOperation = 'source-over';
    });
    const bill = read((c) => { c.fillStyle = '#fff'; c.fill(new Path2D(DUCK_BILL)); });
    const mask = new Uint8Array(bw * bh);
    for (let i = 0; i < bw * bh; i++) mask[i] = bill[i * 4 + 3] > 110 ? 2 : body[i * 4 + 3] > 110 ? 1 : 0;
    this.dm = { mask, bw, bh, line: Math.round(bh * 57 / 64) };
  }

  // ---------- effects
  ring(x, y, color, flat) { this.rings.push({ x, y, t0: this.t, color, flat }); if (this.rings.length > 14) this.rings.shift(); }

  drawRings(speed, life, width) {
    const cw = this.cw;
    this.rings = this.rings.filter((g) => this.t - g.t0 < life);
    for (const g of this.rings) {
      const age = this.t - g.t0, rad = age * speed, fade = 1 - age / life;
      const sy = g.flat ? 0.42 : 1;
      const c0 = Math.floor((g.x - rad - width) / cw), c1 = Math.ceil((g.x + rad + width) / cw);
      const r0 = Math.floor((g.y - (rad + width) * sy) / LINE), r1 = Math.ceil((g.y + (rad + width) * sy) / LINE);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const dx = c * cw + cw / 2 - g.x, dy = (r * LINE + LINE / 2 - g.y) / sy;
        const d = Math.abs(Math.sqrt(dx * dx + dy * dy) - rad);
        if (d < width) this.put(c, r, fade * (1 - d / width) * 0.8, g.color, g.flat ? '~' : null);
      }
    }
  }

  jellyfish(t, dt) {
    const { cw, W, H } = this;
    for (const s of this.snow) {
      s.y += s.s * dt; s.x += Math.sin(t * 0.4 + s.y * 0.01) * 4 * dt;
      if (s.y > H) { s.y = -10; s.x = Math.random() * W; }
      this.put(Math.floor(s.x / cw), Math.floor(s.y / LINE), s.a, 1, '.');
    }
    for (const j of this.jellies) {
      const p = Math.sin(t * 1.5 + j.ph);
      j.y -= j.sp * (0.45 + 0.75 * Math.max(0, p)) * dt;
      j.x += Math.sin(t * 0.25 + j.sway) * 9 * dt;
      if (this.mx != null) {
        const dx = j.x - this.mx, dy = j.y - this.my, d = Math.hypot(dx, dy);
        if (d < j.R * 2.4 && d > 1) { j.x += (dx / d) * 70 * dt; j.y += (dy / d) * 70 * dt; }
      }
      if (j.y < -j.R * 1.2) { j.y = H + j.R; j.x = W * (0.48 + Math.random() * 0.48); }
      const R = j.R, bw = 0.95 + 0.1 * p, bh = 0.95 - 0.1 * p;
      const near = this.mx != null ? Math.max(0, 1 - Math.hypot(j.x - this.mx, j.y - this.my) / (R * 3)) : 0;
      const glow = 0.85 + 0.35 * near;
      const c0 = Math.floor((j.x - R * 1.7) / cw), c1 = Math.ceil((j.x + R * 1.7) / cw);
      const r0 = Math.floor((j.y - R * 1.1) / LINE), r1 = Math.ceil((j.y + R * 2.7) / LINE);
      for (let r = r0; r <= r1; r++) {
        const v = (r * LINE + LINE / 2 - j.y) / R;
        for (let c = c0; c <= c1; c++) {
          const u = (c * cw + cw / 2 - j.x) / R;
          let I = 0, tint = 0;
          if (v < 0) {
            const e = (u / bw) * (u / bw) + (v / bh) * (v / bh);
            if (e < 1) {
              const rim = Math.max(0, (e - 0.72) / 0.28);
              const ribs = Math.pow(0.5 + 0.5 * Math.cos(Math.atan2(v, u) * 9 + p * 0.6), 6);
              I = Math.max(rim * 0.95, 0.12 + 0.35 * ribs * (1 - e * 0.6));
              tint = rim > 0.7 ? 1 : 0;
            }
          }
          let ch = null;
          if (v > 0.02 && v < 2.6) {
            const L = 2.6, fall = 1 - v / L, half = (0.6 * cw) / R;
            for (let k = 0; k < 5; k++) {
              const base = (k / 4 - 0.5) * 1.5 * bw * (1 - 0.35 * v / L);
              const ph = v * 2.4 - t * 2 + k * 1.3 + j.ph;
              const tx = base + Math.sin(ph) * 0.16 * v;
              const d = Math.abs(u - tx);
              if (d < half && fall * 0.7 > I) {
                I = fall * 0.7;
                const slope = Math.cos(ph) * 2.4 * 0.16 * v + Math.sin(ph) * 0.16;
                ch = slope > 0.35 ? '\\' : slope < -0.35 ? '/' : (fall > 0.5 ? '|' : ':');
              }
            }
            if (v < 1.4) {
              const ax = Math.sin(v * 3.2 - t * 1.6 + j.ph) * 0.1 * v;
              const fr = 0.11 + 0.05 * Math.sin(v * 14 - t * 3);
              const d = Math.abs(u - ax);
              if (d < fr) { const a2 = (1 - v / 1.4) * 0.8 * (1 - d / fr) + 0.12; if (a2 > I) { I = a2; ch = null; } }
            }
          }
          if (v >= 0 && v < 0.09 && Math.abs(u) < bw * 1.02) { I = Math.max(I, 0.75); tint = 1; ch = Math.abs(Math.sin(u * 10 + t * 3)) > 0.5 ? '~' : '-'; }
          if (I > 0.04) this.put(c, r, I * glow, tint, ch);
        }
      }
    }
    this.drawRings(170, 2.2, 9);
  }

  pond(t, dt) {
    const { cw, cols, rows, W, H } = this;
    for (let r = 0; r < rows; r++) {
      const py = r * LINE, depth = 0.45 + 0.55 * (py / H);
      for (let c = 0; c < cols; c++) {
        const px = c * cw;
        const w = 0.5 + 0.5 * Math.sin(px * 0.011 + t * 0.9 + Math.sin(py * 0.021 + t * 0.35) * 1.8 + r * 0.6);
        if (w > 0.62) this.put(c, r, (0.07 + 0.16 * (w - 0.62) / 0.38) * depth, 4, w > 0.86 ? '~' : '-');
      }
    }
    const d = this.duck;
    const dx = d.tx - d.x, dy = d.ty - d.y, dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const sp = Math.min(70, dist * 1.2) * dt;
      d.x += (dx / dist) * sp; d.y += (dy / dist) * sp;
      if (Math.abs(dx) > 6) d.face = dx > 0 ? 1 : -1;
      d.wake -= dt;
      if (d.wake <= 0) { d.wake = 0.3; this.ring(d.x - d.face * this.dm.bw * this.cw * 0.3, d.y + this.dm.bh * LINE * 0.35, 4, true); }
    }
    if (t > this.nextDrop) { this.nextDrop = t + 0.9 + Math.random() * 1.4; this.ring(W * (0.45 + Math.random() * 0.5), H * (0.2 + Math.random() * 0.75), 4, true); }
    this.drawRings(80, 3, 8);
    const { mask, bw, bh, line } = this.dm;
    const bob = Math.sin(t * 2.2) * 3;
    const oc = Math.round((d.x - (bw * cw) / 2) / cw), or = Math.round((d.y + bob - (bh * LINE) / 2) / LINE);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const mx = d.face > 0 ? x : bw - 1 - x;
      const m = mask[y * bw + mx];
      if (!m) continue;
      const shade = 0.78 + 0.22 * (1 - y / bh);
      this.put(oc + x, or + y, shade, m === 2 ? 3 : 2, m === 2 ? '=' : (y < bh * 0.45 ? '@' : '#'));
      const ry = line + (line - y);
      if (y <= line && ry < bh * 1.6) {
        const jit = Math.round(Math.sin(ry * 0.9 + t * 3));
        this.put(oc + x + jit, or + ry, 0.22 * (1 - (ry - line) / (bh * 0.7)), m === 2 ? 3 : 2, '~');
      }
    }
  }

  contours(t) {
    const { cw, cols, rows } = this;
    const sc = 0.0032, mx = this.mx, my = this.my;
    this.rings = this.rings.filter((g) => t - g.t0 < 2.5);
    const rings = this.rings;
    // One field sample per cell corner; neighbours give the slope, so nothing is computed twice.
    const fc = cols + 1, fr = rows + 1;
    if (!this.field || this.field.length !== fc * fr) this.field = new Float32Array(fc * fr);
    const F = this.field;
    const tx = t * 0.03, ty = t * 0.02;
    for (let r = 0; r < fr; r++) {
      const py = r * LINE + LINE / 2;
      for (let c = 0; c < fc; c++) {
        const px = c * cw + cw / 2;
        let n = fbm(px * sc + tx, py * sc * 1.15 - ty);
        if (mx != null) { const ddx = px - mx, ddy = py - my; n += 0.32 * Math.exp(-(ddx * ddx + ddy * ddy) / 28800); }
        for (let i = 0; i < rings.length; i++) {
          const g = rings[i], age = t - g.t0, dd = Math.hypot(px - g.x, py - g.y) - age * 220;
          if (dd > -90 && dd < 90) n += 0.06 * Math.exp(-dd * dd / 900) * (1 - age / 2.5);
        }
        F[r * fc + c] = n * 8;
      }
    }
    for (let r = 0; r < rows; r++) {
      const py = r * LINE + LINE / 2;
      for (let c = 0; c < cols; c++) {
        const px = c * cw + cw / 2;
        const k = F[r * fc + c];
        const gx = (F[r * fc + c + 1] - k) / cw, gy = (F[(r + 1) * fc + c] - k) / LINE;
        const gm = Math.hypot(gx, gy) || 1e-6;
        const f = k - Math.floor(k), dist = Math.min(f, 1 - f) / gm;
        const near = mx != null ? Math.exp(-((px - mx) ** 2 + (py - my) ** 2) / 51200) : 0;
        if (dist < 5.5) {
          let a = Math.atan2(gx, -gy);
          if (a < 0) a += Math.PI;
          const ch = a < Math.PI / 8 || a > 7 * Math.PI / 8 ? '-' : a < 3 * Math.PI / 8 ? '\\' : a < 5 * Math.PI / 8 ? '|' : '/';
          const index = Math.round(k) % 5 === 0;
          this.put(c, r, (index ? 0.62 : 0.34) * (1 - dist / 9) + 0.4 * near, near > 0.5 ? 1 : 0, ch);
        } else if (hash(c, r) > 0.985) {
          this.put(c, r, 0.1 + 0.2 * near, 0, '.');
        }
      }
    }
  }

  // ---------- loop
  frame = (now, force) => {
    if (!force) this.raf = requestAnimationFrame(this.frame);
    if (!this.ctx || (!force && document.hidden)) { this.last = now; return; }
    if (!force && this.last && now - this.last < this.gap) return;
    const began = performance.now();
    const dt = Math.min(0.1, this.last ? (now - this.last) / 1000 : 0.033);
    this.last = now;
    this.t = (this.t || 0) + (force ? 0 : dt);
    if (force && !this.t) this.t = 2;
    const fx = this.fx();
    if (VECTOR[fx]) {
      const k = this.strength;
      this.ctx.clearRect(0, 0, this.W, this.H);
      this.ctx.globalAlpha = Math.min(1, k);
      if (fx === 'dots') this.dots(this.t, dt); else if (fx === 'network') this.network(this.t, dt); else this.circuit(this.t, dt);
      this.ctx.globalAlpha = 1;
      this.pace(began);
      return;
    }
    this.val.fill(0);
    if (fx === 'pond') this.pond(this.t, dt); else if (fx === 'contours') this.contours(this.t); else this.jellyfish(this.t, dt);
    this.paint();
    this.pace(began);
  };

  // Aim for 30 frames a second, and back off on slow machines so scrolling stays smooth.
  pace(began) {
    const cost = performance.now() - began;
    this.cost = this.cost ? this.cost * 0.9 + cost * 0.1 : cost;
    this.gap = Math.max(33, Math.min(100, this.cost * 3));
  }

  paint() {
    const { ctx, cols, cw, val, tint, chr, buckets } = this;
    const k = this.strength;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.font = FONT; ctx.textBaseline = 'top';
    for (const b of buckets) b.length = 0;
    for (let i = 0; i < val.length; i++) {
      const v = val[i];
      if (v < 0.05) continue;
      buckets[tint[i] * 10 + Math.min(9, Math.floor(v * 10))].push(i);
    }
    for (let b = 0; b < buckets.length; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      const lvl = b % 10, a = Math.min(1, (0.1 + 0.9 * (lvl + 0.5) / 10) * k);
      ctx.fillStyle = 'rgba(' + this.tints[(b / 10) | 0] + ',' + a.toFixed(3) + ')';
      for (const i of list) { const c = i % cols, r = (i / cols) | 0; ctx.fillText(chr[i], c * cw, r * LINE); }
    }
  }

  // ---------- input (viewport coordinates)
  move(x, y, mouse) {
    if (!mouse) return;
    if (this.fx() === 'pond' && this.mx != null && Math.hypot(x - this.mx, y - this.my) > 40 && this.t - (this.lastTrail || 0) > 0.18) {
      this.lastTrail = this.t; this.ring(x, y, 4, true);
    }
    this.mx = x; this.my = y;
  }

  leave() { this.mx = null; this.my = null; }

  click(x, y) {
    if (!this.ctx) return;
    const fx = this.fx();
    if (fx === 'pond') { this.duck.tx = x; this.duck.ty = Math.max(this.H * 0.2, y); this.ring(x, y, 4, true); return; }
    if (fx === 'network' && this.nodes && this.nb) {
      let best = -1, bd = 1e9;
      this.nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) this.nb[best].forEach((b) => this.packets.push({ a: best, b, u: 0 }));
    }
    if (fx === 'circuit' && this.traces) {
      for (const tr of this.traces) {
        const [sx, sy] = tr.pts[0];
        if (Math.hypot(sx - x, sy - y) < 260 || tr.pts.some(([px, py]) => Math.hypot(px - x, py - y) < 120)) tr.pulses.push(0);
      }
    }
    this.ring(x, y, fx === 'contours' ? 0 : 1, false);
  }

  start() {
    this.gap = 33;
    this.resize();
    if (document.fonts && document.fonts.ready) {
      this.fontsPending = true;
      document.fonts.ready.then(() => { this.resize(); this.fontsPending = false; });
    }
    window.addEventListener('resize', this.resize);
    if (this.still) this.frame(performance.now(), true);
    else this.raf = requestAnimationFrame(this.frame);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
  }
}
