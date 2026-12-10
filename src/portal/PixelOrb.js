import React, { useEffect, useRef } from "react";

// A time machine orb drawn in chunky pixels, for the Dawn site: a stepped ring
// on a dark ground with the version's glyph drawn cell by cell in the middle.
// The canvas holds one pixel per cell and CSS scales it up with
// image-rendering: pixelated.

const N = 17; // cells across
const GROUND = '#090C18';

// 9x9 pixel versions of the menu's glyphs (# = lit).
const GLYPHS = {
    dawn: [
        '.........',
        '......#..',
        '.....#.#.',
        '.........',
        '...#.....',
        '..###..#.',
        '.#####.##',
        '#########',
        '.........',
    ],
    lit: [
        '....#....',
        '....#....',
        '....#....',
        '...###...',
        '#########',
        '...###...',
        '....#....',
        '....#....',
        '....#....',
    ],
    workstation: [
        '.........',
        '######.##',
        '#....#.##',
        '#....#.##',
        '#....#.##',
        '######.##',
        '..##...##',
        '.####..##',
        '.........',
    ],
    toybox: [
        '....#....',
        '..##.##..',
        '##.....##',
        '#.##.##.#',
        '#...#...#',
        '#...#...#',
        '#...#...#',
        '.##.#.##.',
        '...###...',
    ],
    gavennet: [
        '#########',
        '#.#.....#',
        '#########',
        '.........',
        '#########',
        '#.#.....#',
        '#########',
        '.........',
        '..#####..',
    ],
    classic: [
        '..#####..',
        '.#.....#.',
        '#...#...#',
        '#...#...#',
        '#...###.#',
        '#.......#',
        '#.......#',
        '.#.....#.',
        '..#####..',
    ],
};

export default function PixelOrb({ name, color }) {
    const canvas = useRef(null);

    useEffect(() => {
        const c = canvas.current;
        if (!c || !color) return;
        const ctx = c.getContext('2d');
        const mid = N / 2;
        ctx.clearRect(0, 0, N, N);
        for (let y = 0; y < N; y += 1) {
            for (let x = 0; x < N; x += 1) {
                const d = Math.hypot(x + 0.5 - mid, y + 0.5 - mid);
                if (d > mid - 0.2) continue;
                ctx.fillStyle = d > mid - 1.35 ? color : GROUND;
                ctx.fillRect(x, y, 1, 1);
            }
        }
        const rows = GLYPHS[name] || GLYPHS.classic;
        const off = (N - rows.length) / 2;
        ctx.fillStyle = color;
        rows.forEach((row, y) => {
            [...row].forEach((ch, x) => { if (ch === '#') ctx.fillRect(off + x, off + y, 1, 1); });
        });
    }, [name, color]);

    return <canvas ref={canvas} className="tm-pixel-orb" width={N} height={N} aria-hidden="true" />;
}
