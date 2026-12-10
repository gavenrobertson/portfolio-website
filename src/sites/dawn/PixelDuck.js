import { useEffect, useRef } from 'react';

// The Webfoot duck, drawn as glowing dots like the scenes. When it becomes
// active the dots dissolve, cell by cell, into the clear logo.

const G = 44; // cells across
const MS = 650;

// The duck from the Lit site, as markup so it can be rasterised. `w` is the
// line weight: thicker for the dot version so thin lines still light cells.
const duck = (w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<path d="M6 30 C10 34 14 35 20 35 L40 35 C50 35 56 40 56 46 C56 53 49 57 40 57 L22 57 C13 57 7 51 7 42 C7 37 6 33 6 30 Z" fill="#0C0B06" stroke="#FFE45E" stroke-width="${w}" stroke-linejoin="round"/>
<path d="M22 43 C28 47 36 47 42 42" fill="none" stroke="#FFE45E" stroke-width="${w}" stroke-linecap="round"/>
<circle cx="40" cy="24" r="12" fill="#0C0B06" stroke="#FFE45E" stroke-width="${w}"/>
<path d="M50 21.5 C56 20.5 61.5 22.5 61.5 25.5 C61.5 28.5 56 29.5 50 28.5 Z" fill="#0C0B06" stroke="#FF8A3D" stroke-width="${w}" stroke-linejoin="round"/>
<circle cx="43.5" cy="21" r="1.8" fill="#FFE45E"/>
</svg>`;
const CLEAR_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(duck(1.5))}`;
const DOT_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(duck(2.6))}`;

function noise(i) {
    let x = (i + 1) * 2654435761;
    x ^= x >>> 13; x = Math.imul(x, 1274126177); x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
}

export default function PixelDuck({ active }) {
    const wrap = useRef(null);
    const canvas = useRef(null);
    const clear = useRef(null);
    const cells = useRef(null); // [index, x, y, r, g, b] for each lit cell
    const progress = useRef(0);

    const draw = () => {
        const c = canvas.current;
        const el = wrap.current;
        if (!c || !el || !cells.current) return;
        const size = el.clientWidth;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (c.width !== Math.round(size * dpr)) { c.width = Math.round(size * dpr); c.height = c.width; }
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        const cell = size / G;
        const p = progress.current;
        const span = 0.1;
        cells.current.forEach(([i, x, y, r, g, b]) => {
            const t = Math.min(1, Math.max(0, 1 - (p * (1 + span) - noise(i)) / span));
            if (t <= 0) return;
            ctx.globalAlpha = t;
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.beginPath();
            ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, cell * 0.42, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
        if (clear.current) clear.current.style.opacity = String(Math.min(1, p * 1.15));
    };

    // Sample the duck into cells once, and redraw when the box changes size.
    useEffect(() => {
        let alive = true;
        const img = new Image();
        img.onload = () => {
            if (!alive) return;
            const t = document.createElement('canvas');
            t.width = G;
            t.height = G;
            const tctx = t.getContext('2d', { willReadFrequently: true });
            tctx.drawImage(img, 0, 0, G, G);
            const d = tctx.getImageData(0, 0, G, G).data;
            const lit = [];
            for (let i = 0; i < G * G; i += 1) {
                const [r, g, b, a] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]];
                // Keep the bright lines, not the dark fill inside them.
                if (a > 60 && r + g > 220) lit.push([i, i % G, Math.floor(i / G), r, g, b]);
            }
            cells.current = lit;
            draw();
        };
        img.src = DOT_SRC;
        const ro = new ResizeObserver(() => draw());
        if (wrap.current) ro.observe(wrap.current);
        return () => { alive = false; ro.disconnect(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const target = active ? 1 : 0;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            progress.current = target;
            draw();
            return undefined;
        }
        let raf = 0;
        let last = performance.now();
        const step = (now) => {
            const dt = (now - last) / MS;
            last = now;
            const p = progress.current;
            progress.current = target > p ? Math.min(target, p + dt) : Math.max(target, p - dt * 1.4);
            draw();
            if (progress.current !== target) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active]);

    return (
        <div ref={wrap} className="dawn-duck">
            <img ref={clear} src={CLEAR_SRC} alt="The Webfoot Software Studio duck" style={{ opacity: 0 }} />
            <canvas ref={canvas} aria-hidden="true" />
        </div>
    );
}
