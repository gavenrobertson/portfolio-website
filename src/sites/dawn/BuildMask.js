import { useEffect, useRef } from "react";

// Covers a scene cell by cell, on the same 200 x 100 grid as the ascii.rest piece
// under it, to take it down and build it back up:
//   'leaving'  the scene scatters away into its ground, top first
//   'waiting'  fully covered, while the next scene loads and the last one leaves
//   'building' the scene is built up from the bottom, behind a glowing front
// Calls onDone when a 'leaving' or 'building' run finishes.
const COLS = 200;
const ROWS = 100;
const PX = 4; // canvas pixels per cell: room for a dot inside each one
const MS = { leaving: 650, building: 1900 };
const FRONT = .045; // how far ahead of the build the glowing front runs

function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

// One random number per cell, fixed for the page, so the edge looks hand-laid.
let noise;
function cellNoise() {
    if (!noise) {
        noise = new Float32Array(COLS * ROWS);
        let s = 0x2f6b3a1d;
        for (let k = 0; k < noise.length; k++) {
            s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
            noise[k] = ((s >>> 0) % 10000) / 10000;
        }
    }
    return noise;
}

// When each cell goes (0 first, 1 last).
function order(phase, x, y, r) {
    const up = 1 - y / (ROWS - 1); // 1 at the top
    if (phase === 'leaving') return .55 * (1 - up) + .45 * r; // the sky falls away first
    return .74 * up + .26 * r; // the shore comes back first, then peaks and sky
}

export default function BuildMask({ phase, ground, glow, style, instant, onDone }) {
    const ref = useRef(null);
    const doneRef = useRef(onDone);
    doneRef.current = onDone;

    useEffect(() => {
        const c = ref.current;
        if (!c) return undefined;
        const ctx = c.getContext('2d');
        if (!ctx) { doneRef.current?.(); return undefined; }
        const n = cellNoise();
        const [a, b] = glow.map(hexToRgb);

        const paint = (p) => {
            ctx.fillStyle = ground;
            if (phase === 'waiting') { ctx.fillRect(0, 0, c.width, c.height); return; }
            ctx.clearRect(0, 0, c.width, c.height);
            for (let y = 0; y < ROWS; y++) {
                let run = -1;
                for (let x = 0; x <= COLS; x++) {
                    let covered = false;
                    let t = 0;
                    if (x < COLS) {
                        t = order(phase, x, y, n[y * COLS + x]);
                        covered = phase === 'leaving' ? t < p : t >= p;
                    }
                    // Join covered cells in a row into one rectangle.
                    if (covered && run < 0) run = x;
                    if (!covered && run >= 0) {
                        ctx.fillRect(run * PX, y * PX, (x - run) * PX, PX);
                        run = -1;
                    }
                    if (x === COLS) break;
                    // The front: bright dots on the cells about to change, a warm
                    // wash on the ones that just did.
                    const ahead = t - p;
                    if (ahead >= 0 && ahead < FRONT) {
                        const k = 1 - ahead / FRONT;
                        ctx.fillStyle = `rgba(${b}, ${.25 + .75 * k})`;
                        ctx.fillRect(x * PX + 1, y * PX + 1, PX - 2, PX - 2);
                        ctx.fillStyle = `rgba(${a}, ${.35 * k})`;
                        ctx.fillRect(x * PX, y * PX, PX, PX);
                        ctx.fillStyle = ground;
                    } else if (phase === 'building' && ahead < 0 && ahead > -FRONT) {
                        ctx.fillStyle = `rgba(${a}, ${.28 * (1 + ahead / FRONT)})`;
                        ctx.fillRect(x * PX, y * PX, PX, PX);
                        ctx.fillStyle = ground;
                    }
                }
            }
        };

        if (phase === 'waiting') { paint(0); return undefined; }
        if (instant) { doneRef.current?.(); return undefined; }

        let frame;
        const t0 = performance.now();
        const ms = MS[phase];
        const tick = (now) => {
            const lin = Math.min(1, (now - t0) / ms);
            const p = phase === 'building' ? 1 - Math.pow(1 - lin, 2.2) : lin * lin;
            paint(p * (1 + FRONT)); // run past 1 so the front clears the last cells
            if (lin < 1) frame = requestAnimationFrame(tick);
            else doneRef.current?.();
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [phase, ground, glow, instant]);

    return <canvas ref={ref} className="dawn-mask" width={COLS * PX} height={ROWS * PX} style={style} aria-hidden="true" />;
}
