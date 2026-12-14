import { useEffect, useRef, useState } from 'react';

// A project image shown the way the scenes are drawn: a grid of dots, each one
// the colour of the picture beneath it. The dots sweep in the first time it
// scrolls into view. Hovering the card (or, on a touch screen, scrolling it
// into the middle of the view) dissolves the dots cell by cell and leaves the
// clear image.

const CELL = 7; // CSS pixels per dot
const MS = 650;
const INTRO_MS = 1300;
const GROUND = '#090c18';

// Fixed per-cell noise, so the dots always dissolve in the same order.
function noise(i) {
    let x = (i + 1) * 2654435761;
    x ^= x >>> 13; x = Math.imul(x, 1274126177); x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
}

export default function ProjectShot({ src, alt, position = 'center top', active }) {
    const wrap = useRef(null);
    const canvas = useRef(null);
    const img = useRef(null);
    const grid = useRef(null); // { cols, rows, colours (rgb per cell), dpr, w, h }
    const progress = useRef(0); // 0 = all dots, 1 = clear
    const intro = useRef(0); // 0 = no dots yet, 1 = every dot in place
    const [ready, setReady] = useState(false);

    // Sample the image into one colour per cell, matching object-fit: cover.
    useEffect(() => {
        const el = wrap.current;
        const image = img.current;
        if (!el || !image) return undefined;
        let raf = 0;

        const build = () => {
            const c = canvas.current;
            if (!c || !image.naturalWidth) return;
            const w = el.clientWidth;
            const h = el.clientHeight;
            if (!w || !h) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cols = Math.ceil(w / CELL);
            const rows = Math.ceil(h / CELL);
            const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
            const sw = cols / scale;
            const sh = rows / scale;
            const [px, py] = position.split(' ').map((p) => (p === 'top' || p === 'left' ? 0 : p === 'bottom' || p === 'right' ? 1 : 0.5));
            const sx = (image.naturalWidth - sw) * (Number.isNaN(px) ? 0.5 : px);
            const sy = (image.naturalHeight - sh) * (Number.isNaN(py) ? 0 : py);
            const small = document.createElement('canvas');
            small.width = cols;
            small.height = rows;
            const sctx = small.getContext('2d', { willReadFrequently: true });
            sctx.drawImage(image, sx, sy, sw, sh, 0, 0, cols, rows);
            let data;
            try { data = sctx.getImageData(0, 0, cols, rows).data; } catch { return; }
            const lums = [];
            for (let i = 0; i < data.length; i += 4) lums.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
            lums.sort((a, b) => a - b);
            const light = (lums[Math.floor(lums.length / 2)] || 0) > 170;
            // Lift dark pictures so their dots read: scale so the brighter
            // cells land near full brightness.
            const high = lums[Math.floor(lums.length * 0.97)] || 255;
            const gain = light ? 1 : Math.min(2.6, Math.max(1.1, 225 / Math.max(high, 1)));
            const colours = new Uint8ClampedArray(cols * rows * 3);
            for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
                let r = data[i] * gain;
                let g = data[i + 1] * gain;
                let b = data[i + 2] * gain;
                if (light) {
                    // A light-themed screenshot would be a wall of white dots on
                    // this dark page, so draw it in dark mode: grey cells swap
                    // light for dark (white paper goes dim, dark text goes
                    // bright), and coloured cells keep their colour.
                    const v = 0.299 * r + 0.587 * g + 0.114 * b;
                    const n = 24 + (255 - v) * 0.8;
                    const w = Math.min(1, (Math.max(r, g, b) - Math.min(r, g, b)) / 70);
                    r = n * 0.86 * (1 - w) + r * w;
                    g = n * 0.92 * (1 - w) + g * w;
                    b = n * (1 - w) + b * w;
                }
                colours[j] = r; colours[j + 1] = g; colours[j + 2] = b;
            }
            c.width = Math.round(w * dpr);
            c.height = Math.round(h * dpr);
            grid.current = { cols, rows, colours, dpr, w, h };
            draw();
            setReady(true);
        };

        const draw = () => {
            const c = canvas.current;
            const g = grid.current;
            if (!c || !g) return;
            const ctx = c.getContext('2d');
            const { cols, rows, colours, dpr } = g;
            const p = progress.current;
            const k = intro.current;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, g.w, g.h);
            const span = 0.08; // how long each cell takes to clear, as a share of the sweep
            for (let y = 0; y < rows; y += 1) {
                for (let x = 0; x < cols; x += 1) {
                    const i = y * cols + x;
                    // 1 while the cell is a dot, falling to 0 once it has cleared.
                    const t = Math.min(1, Math.max(0, 1 - (p * (1 + span) - noise(i) * 1) / span));
                    if (t <= 0) continue;
                    const r = colours[i * 3];
                    const gg = colours[i * 3 + 1];
                    const b = colours[i * 3 + 2];
                    const lum = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
                    ctx.globalAlpha = t;
                    ctx.fillStyle = GROUND;
                    ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
                    // On the way in, dots arrive in a sweep from the top left,
                    // each popping up to a touch past its size and settling.
                    let grow = 1;
                    if (k < 1) {
                        const at = ((x / cols) * 0.55 + (y / rows) * 0.45) * 0.72 + noise(i + 7919) * 0.2;
                        const u = Math.min(1, Math.max(0, (k - at) / 0.08));
                        if (u <= 0) continue;
                        grow = u < 0.7 ? (u / 0.7) * 1.25 : 1.25 - ((u - 0.7) / 0.3) * 0.25;
                    }
                    // Brighter cells get bigger dots, like the scenes' glyphs.
                    const rad = (CELL / 2) * (0.38 + 0.6 * Math.sqrt(lum)) * grow;
                    ctx.fillStyle = `rgb(${r},${gg},${b})`;
                    ctx.beginPath();
                    ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
        };

        grid.current = null;
        el.redraw = draw;
        if (image.complete && image.naturalWidth) build();
        else image.addEventListener('load', build, { once: true });
        const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(build); });
        ro.observe(el);
        return () => { ro.disconnect(); cancelAnimationFrame(raf); image.removeEventListener('load', build); };
    }, [src, position]);

    // Sweep the dots in once the picture first scrolls into view.
    useEffect(() => {
        const el = wrap.current;
        if (!el || !ready) return undefined;
        if (intro.current >= 1) return undefined;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
            intro.current = 1;
            el.redraw?.();
            return undefined;
        }
        let raf = 0;
        const run = () => {
            const start = performance.now();
            const tick = (now) => {
                intro.current = Math.min(1, (now - start) / INTRO_MS);
                el.redraw?.();
                if (intro.current < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
        };
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            run();
        }, { threshold: 0.25 });
        io.observe(el);
        return () => { io.disconnect(); cancelAnimationFrame(raf); };
    }, [ready]);

    // Run the dissolve towards clear (active) or back to dots.
    useEffect(() => {
        const el = wrap.current;
        if (!el || !ready) return undefined;
        const target = active ? 1 : 0;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            progress.current = target;
            el.redraw?.();
            return undefined;
        }
        let raf = 0;
        let last = performance.now();
        const step = (now) => {
            const dt = (now - last) / MS;
            last = now;
            const p = progress.current;
            const next = target > p ? Math.min(target, p + dt) : Math.max(target, p - dt * 1.4);
            progress.current = next;
            el.redraw?.();
            if (next !== target) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [active, ready]);

    return (
        <div ref={wrap} className="dawn-shot">
            <img ref={img} src={src} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: position }} />
            <canvas ref={canvas} className={ready ? 'is-ready' : ''} aria-hidden="true" />
        </div>
    );
}
