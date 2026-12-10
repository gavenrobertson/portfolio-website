import { useEffect, useRef, useState } from 'react';

// A brand mark drawn in a few big square pixels. When it becomes active it
// sharpens in steps (11, 16, 22 pixels across) and then swaps to the clear
// vector mark; when it goes inactive it steps back down.

const LEVELS = [11, 16, 22];
const STEP_MS = 70;

export default function PixelIcon({ path, color, active }) {
    const canvas = useRef(null);
    const [level, setLevel] = useState(0); // index into LEVELS; LEVELS.length = clear

    useEffect(() => {
        const target = active ? LEVELS.length : 0;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            setLevel(target);
            return undefined;
        }
        const id = setInterval(() => {
            setLevel((l) => {
                if (l === target) { clearInterval(id); return l; }
                return l + Math.sign(target - l);
            });
        }, STEP_MS);
        return () => clearInterval(id);
    }, [active]);

    useEffect(() => {
        const c = canvas.current;
        if (!c || level >= LEVELS.length) return;
        const n = LEVELS[level];
        c.width = n;
        c.height = n;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.setTransform(n / 24, 0, 0, n / 24, 0, 0);
        ctx.fillStyle = color;
        ctx.fill(new Path2D(path));
        // Hard pixels: a cell is either lit in full or empty.
        const img = ctx.getImageData(0, 0, n, n);
        const d = img.data;
        for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 100 ? 255 : 0;
        ctx.putImageData(img, 0, 0);
    }, [level, path, color]);

    const clear = level >= LEVELS.length;
    return (
        <span className={`dawn-pixicon${clear ? ' is-clear' : ''}`} aria-hidden="true">
            <canvas ref={canvas} width={LEVELS[0]} height={LEVELS[0]} />
            <svg viewBox="0 0 24 24"><path fill={color} d={path} /></svg>
        </span>
    );
}
