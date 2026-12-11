// The time machine's teleport, drawn in big square pixels. One canvas pixel is
// one cell on screen (CSS scales it up with image-rendering: pixelated), so a
// frame is only a few thousand cells. A ragged disc of cells grows out of (or
// shrinks back into) a point, coloured in dithered rings from a bright core
// out to the page's ground colour, with a lit rim on its edge.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const BANDS = 12; // colour steps from the core to the ground

function noise(i) {
    let x = (i + 1) * 2654435761;
    x ^= x >>> 13; x = Math.imul(x, 1274126177); x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
}

function rgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Gradient stops as [position 0..1, colour], core first and ground last.
function gradient(stops) {
    return (f) => {
        if (f <= stops[0][0]) return stops[0][1];
        for (let i = 1; i < stops.length; i++) {
            if (f <= stops[i][0]) {
                const [p0, c0] = stops[i - 1];
                const [p1, c1] = stops[i];
                return mix(c0, c1, (f - p0) / (p1 - p0));
            }
        }
        return stops[stops.length - 1][1];
    };
}

export const easeIn = (t) => t * t * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 4);

// canvas: the fixed, full-viewport canvas. x, y: the origin in CSS pixels.
// stops: the colour rings as [position 0..1 of the way to the farthest corner,
// '#hex'], core first and ground last; the rim takes the second stop's colour.
// grow: true to cover the page, false to
// uncover it. Returns { finished, cancel } like a Web Animation.
export function pixelWarp(canvas, { x, y, stops, grow, duration, ease }) {
    const cell = window.innerWidth < 640 ? 10 : 14;
    const cols = Math.ceil(window.innerWidth / cell);
    const rows = Math.ceil(window.innerHeight / cell);
    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = `${cols * cell}px`;
    canvas.style.height = `${rows * cell}px`;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(cols, rows);
    const d = img.data;

    const cx = x / cell;
    const cy = y / cell;
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(cols - cx, cy), Math.hypot(cx, rows - cy), Math.hypot(cols - cx, rows - cy));
    const shade = gradient(stops.map(([p, c]) => [p, rgb(c)]));
    const accent = rgb(stops[1][1]);
    const RAG = 3; // how ragged the edge is, in cells
    const RIM = 1.6; // how thick the lit rim is, in cells

    // Per cell: distance from the origin (with a fixed jitter for the ragged
    // edge) and its dithered colour, worked out once.
    const n = cols * rows;
    const dist = new Float32Array(n);
    const base = new Uint8ClampedArray(n * 3);
    const rim = new Uint8ClampedArray(n * 3);
    for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
            const dd = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
            dist[i] = dd + (noise(i) - 0.5) * RAG;
            const f = (dd / far) * BANDS;
            const lo = Math.floor(f);
            const step = (f - lo > BAYER[(r & 3) * 4 + (c & 3)] ? lo + 1 : lo) / BANDS;
            const col = shade(step);
            const lit = mix(col, accent, 0.9); // nearly the glow itself, so it never browns over the ground
            base.set(col, i * 3);
            rim.set(lit, i * 3);
        }
    }

    const draw = (p) => {
        const radius = p * (far + RAG + RIM);
        for (let i = 0, j = 0, k = 0; i < n; i++, j += 4, k += 3) {
            const inside = radius - dist[i];
            if (inside < 0) { d[j + 3] = 0; continue; }
            const src = inside < RIM && p < 1 ? rim : base;
            d[j] = src[k]; d[j + 1] = src[k + 1]; d[j + 2] = src[k + 2]; d[j + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    };

    let raf = 0;
    let cancelled = false;
    let resolve;
    let reject;
    const finished = new Promise((res, rej) => { resolve = res; reject = rej; });
    finished.catch(() => {}); // a cancel nobody is waiting on is not an error
    const start = performance.now();
    const tick = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / duration);
        const e = ease(t);
        draw(grow ? e : 1 - e);
        if (t < 1) raf = requestAnimationFrame(tick);
        else resolve();
    };
    draw(grow ? 0 : 1);
    raf = requestAnimationFrame(tick);

    return {
        finished,
        cancel() {
            if (cancelled) return;
            cancelled = true;
            cancelAnimationFrame(raf);
            reject(new Error('cancelled'));
        },
    };
}
