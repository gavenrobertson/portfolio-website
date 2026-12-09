import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../shared/motion";

const TRAIL_MS = 420;
const LIME = [218, 250, 156];
const DUCK = [255, 228, 94];
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;

// One full-window canvas over the page: a lime light trail behind the mouse, a ring on every
// click, and yellow ripples when the click lands in the Webfoot pond ([data-pond]).
// It ignores the pointer (pointer-events: none) and draws only while something is moving.
// With `quiet` on (a background is running and reacts to the mouse itself), only the pond ripples remain.
export default function PointerLight({ quiet = false, accent = LIME }) {
    const canvasRef = useRef(null);
    const quietRef = useRef(quiet);
    quietRef.current = quiet;

    useEffect(() => {
        const ACCENT = accent;
        const canvas = canvasRef.current;
        if (!canvas || prefersReducedMotion()) return undefined;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        let dpr = 1;
        let raf = 0;
        let pts = [];
        let bursts = [];
        let head = null;

        const size = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(window.innerWidth * dpr);
            canvas.height = Math.round(window.innerHeight * dpr);
        };

        const draw = () => {
            raf = 0;
            const now = performance.now();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            pts = pts.filter((p) => now - p.t < TRAIL_MS);
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1];
                const b = pts[i];
                const k = 1 - (now - b.t) / TRAIL_MS;
                ctx.strokeStyle = rgba(ACCENT, 0.85 * k);
                ctx.lineWidth = 0.8 + 4 * k;
                ctx.shadowColor = rgba(ACCENT, 0.9);
                ctx.shadowBlur = 14 * k;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }

            if (head) {
                const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 160);
                glow.addColorStop(0, rgba(ACCENT, 0.1));
                glow.addColorStop(1, rgba(ACCENT, 0));
                ctx.shadowBlur = 0;
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(head.x, head.y, 160, 0, Math.PI * 2);
                ctx.fill();
            }

            bursts = bursts.filter((b) => now - b.t < (b.pond ? 1500 : 800));
            bursts.forEach((b) => {
                const life = b.pond ? 1060 : 690;
                (b.pond ? [0, 220, 440] : [0, 110]).forEach((delay) => {
                    const p = (now - b.t - delay) / life;
                    if (p < 0 || p > 1) return;
                    const e = 1 - Math.pow(1 - p, 3);
                    const color = b.pond ? DUCK : ACCENT;
                    ctx.strokeStyle = rgba(color, (b.pond ? 0.9 : 1) * (1 - p));
                    ctx.shadowColor = rgba(color, 0.9);
                    ctx.shadowBlur = 16;
                    ctx.lineWidth = b.pond ? 1.6 : 2 - p;
                    ctx.beginPath();
                    if (b.pond) ctx.ellipse(b.x, b.y, 10 + e * 110, 4 + e * 34, 0, 0, Math.PI * 2);
                    else ctx.arc(b.x, b.y, 6 + e * 64, 0, Math.PI * 2);
                    ctx.stroke();
                });
                if (!b.pond) {
                    const p = Math.min(1, (now - b.t) / 360);
                    const r1 = 8 + p * 26;
                    const r2 = 14 + p * 40;
                    ctx.strokeStyle = rgba(ACCENT, 1 - p);
                    ctx.lineWidth = 1.5;
                    for (let k = 0; k < 4; k++) {
                        const an = k * Math.PI / 2 + Math.PI / 4;
                        ctx.beginPath();
                        ctx.moveTo(b.x + Math.cos(an) * r1, b.y + Math.sin(an) * r1);
                        ctx.lineTo(b.x + Math.cos(an) * r2, b.y + Math.sin(an) * r2);
                        ctx.stroke();
                    }
                }
            });

            if (pts.length > 1 || bursts.length) raf = requestAnimationFrame(draw);
        };

        const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

        const onMove = (e) => {
            if (e.pointerType !== 'mouse' || quietRef.current) { head = null; return; }
            head = { x: e.clientX, y: e.clientY };
            pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
            if (pts.length > 40) pts = pts.slice(-40);
            kick();
        };
        const onDown = (e) => {
            if (e.button !== 0) return;
            const pond = !!(e.target && e.target.closest && e.target.closest('[data-pond]'));
            if (quietRef.current && !pond) return;
            bursts.push({ x: e.clientX, y: e.clientY, t: performance.now(), pond });
            if (bursts.length > 12) bursts = bursts.slice(-12);
            kick();
        };
        const onLeave = (e) => {
            if (!e.relatedTarget) { head = null; kick(); }
        };

        size();
        window.addEventListener('resize', size);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown, { passive: true });
        document.addEventListener('pointerout', onLeave);
        return () => {
            window.removeEventListener('resize', size);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onDown);
            document.removeEventListener('pointerout', onLeave);
            cancelAnimationFrame(raf);
        };
        // The color is fixed for a design, so the canvas is set up once.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <canvas ref={canvasRef} className="lit-fx" aria-hidden="true" />;
}
