import React, { useCallback, useEffect, useRef, useState } from "react";
import { SITES } from "../siteConfig";
import { createPortalScene } from "./portalScene";
import PixelOrb from "./PixelOrb";
import "./portal.scss";

const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
// Wait for the incoming site to finish its first heavy setup (e.g. building the 3D scene)
// so the reveal animation doesn't stutter.
const idle = () => new Promise((resolve) => (
    window.requestIdleCallback ? window.requestIdleCallback(resolve, { timeout: 600 }) : setTimeout(resolve, 150)
));
const preload = (key) => SITES[key].load().catch(() => null);

// Dawn's first scene, until the page says which one is showing.
const DAWN_GLOW = ['#F2A08F', '#FFC887'];
const DEFAULT_COLORS = { ring: '#B4F25A', bright: '#B4F25A', deep: '#2E8BA8', core: '#F4FFE0' };
// Mix two #RRGGBB colours, `t` of the way from a to b.
const mix = (a, b, t) => {
    const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return `#${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
};

// One glyph per version, drawn in the version's accent color.
const GLYPHS = {
    dawn: <><path d="M2 19 8.5 9l4 6 3-4L22 19Z" /><path d="M14 6.5a3 3 0 0 1 6 0" /><path d="M17 1.5v1" /></>,
    lit: <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />,
    workstation: <><rect x="3" y="4" width="13" height="10" rx="1.5" /><path d="M7 18h5M9.5 14v4" /><rect x="18" y="4" width="3" height="14" rx="1" /></>,
    toybox: <><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
    gavennet: <><rect x="4" y="4" width="16" height="5" rx="1" /><rect x="4" y="11" width="16" height="5" rx="1" /><path d="M7 6.5h.01M7 13.5h.01M8 20h8" /></>,
    classic: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" /><path d="M3 4v4h4M12 8v4l3 2" /></>,
};

// Where each version sits: on a circle around the button, from straight left up to
// 75 degrees. They're spaced evenly in height, not angle, so the labels (to the left
// of each orb) never stack on top of each other near the top of the arc.
const SPAN = 75;
function layout(count) {
    const r = window.innerWidth < 640 ? 190 : 250;
    const top = r * Math.sin((SPAN * Math.PI) / 180);
    const points = Array.from({ length: count }, (_, i) => {
        const y = count > 1 ? (i * top) / (count - 1) : 0;
        return { x: Math.round(-Math.sqrt(r * r - y * y)), y: Math.round(-y) };
    });
    return { r, points };
}

// A point on the dial, for drawing the arc and its ticks.
const at = (r, deg) => {
    const t = (deg * Math.PI) / 180;
    return `${(-r * Math.cos(t)).toFixed(1)} ${(-r * Math.sin(t)).toFixed(1)}`;
};

// The time machine in the bottom-right corner. Clicking it fans out every version of
// the site; picking one floods the screen in that version's colors, swaps sites
// underneath, then shrinks back into the machine.
export default function SitePortal({ versions, current, onTravel }) {
    const canvasRef = useRef(null);
    const buttonRef = useRef(null);
    const warpRef = useRef(null);
    const sceneRef = useRef(null);
    const itemRefs = useRef([]);
    const busyRef = useRef(false);
    const [webgl, setWebgl] = useState(true);
    const [warping, setWarping] = useState(false);
    const [open, setOpen] = useState(false);
    const [geo, setGeo] = useState(() => layout(versions.length));
    // On Dawn, the colours of the scene showing now: [a, b].
    const [glow, setGlow] = useState(() => window.__dawnGlow || DAWN_GLOW);
    const dawn = current === 'dawn';

    useEffect(() => {
        if (!dawn) return undefined;
        setGlow(window.__dawnGlow || DAWN_GLOW);
        const onGlow = (e) => setGlow(e.detail);
        window.addEventListener('dawn:glow', onGlow);
        return () => window.removeEventListener('dawn:glow', onGlow);
    }, [dawn]);

    useEffect(() => {
        const scene = createPortalScene(canvasRef.current, { still: reducedMotion() });
        if (!scene) {
            setWebgl(false);
            return undefined;
        }
        sceneRef.current = scene;
        return () => {
            scene.dispose();
            sceneRef.current = null;
        };
    }, []);

    // The Dawn site draws the machine in pixels and in the colours of whichever
    // scene is showing; every other version keeps the original lime vortex.
    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return undefined;
        if (current !== 'dawn') {
            scene.setPixels(0);
            scene.setColors(DEFAULT_COLORS, true);
            return undefined;
        }
        scene.setPixels(window.innerWidth < 640 ? 2.5 : 3);
        return undefined;
    }, [current, webgl]);

    const instantColors = useRef(true);
    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene || !dawn) return;
        const [a, b] = glow;
        scene.setColors({ ring: b, bright: a, deep: mix(a, '#090C18', 0.55), core: mix(b, '#FFFFFF', 0.55) }, instantColors.current);
        instantColors.current = false;
    }, [dawn, glow, webgl]);

    const setHover = (on) => sceneRef.current && sceneRef.current.setHover(on);

    const close = useCallback((refocus) => {
        setOpen(false);
        setHover(false);
        if (refocus && buttonRef.current) buttonRef.current.focus();
    }, []);

    // While open: Escape closes, arrows walk along the arc, and the layout follows the window size.
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                close(true);
                return;
            }
            const items = itemRefs.current.filter(Boolean);
            const at = items.indexOf(document.activeElement);
            let next = null;
            if (at < 0) {
                // Opened with the mouse: the first arrow press steps onto the dial.
                if (/^Arrow/.test(e.key)) {
                    e.preventDefault();
                    const first = versions.findIndex((k) => k !== current);
                    items[first < 0 ? 0 : first].focus();
                }
                return;
            }
            if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (at + 1) % items.length;
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (at - 1 + items.length) % items.length;
            if (e.key === 'Home') next = 0;
            if (e.key === 'End') next = items.length - 1;
            if (next !== null) {
                e.preventDefault();
                items[next].focus();
            }
        };
        const onResize = () => setGeo(layout(versions.length));
        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', onResize);
        return () => {
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onResize);
        };
    }, [open, close, versions, current]);

    const toggle = (e) => {
        if (busyRef.current) return;
        if (open) {
            close(false);
            return;
        }
        setGeo(layout(versions.length));
        setOpen(true);
        setHover(true);
        // From the keyboard, focus lands on the first version that isn't the one already showing.
        if (e.detail !== 0) return;
        requestAnimationFrame(() => {
            const first = versions.findIndex((k) => k !== current);
            const el = itemRefs.current[first < 0 ? 0 : first];
            if (el) el.focus({ preventScroll: true });
        });
    };

    const travel = async (key) => {
        close(true);
        if (key === current || busyRef.current) return;
        busyRef.current = true;
        const loading = preload(key);
        const warp = warpRef.current;

        if (reducedMotion() || !warp || !warp.animate) {
            await loading;
            onTravel(key);
            busyRef.current = false;
            return;
        }

        const r = buttonRef.current.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const [ground, accent, second] = SITES[key].swatch || SITES.classic.swatch;
        warp.style.setProperty('--warp-x', `${x}px`);
        warp.style.setProperty('--warp-y', `${y}px`);
        warp.style.setProperty('--warp-ground', ground);
        warp.style.setProperty('--warp-accent', accent);
        warp.style.setProperty('--warp-second', second);
        const closed = `circle(0px at ${x}px ${y}px)`;
        const full = `circle(150vmax at ${x}px ${y}px)`;

        let arrived = false;
        const animations = [];
        try {
            if (sceneRef.current) sceneRef.current.setSurge(true);
            setWarping(true);
            await nextFrame();
            animations.push(warp.animate([{ clipPath: closed }, { clipPath: full }], {
                duration: 750, easing: 'cubic-bezier(.7, 0, .84, 0)', fill: 'forwards',
            }));
            await Promise.all([animations[0].finished, loading]);
            onTravel(key);
            arrived = true;
            await nextFrame();
            await idle();
            animations.push(warp.animate([{ clipPath: full }, { clipPath: closed }], {
                duration: 650, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards',
            }));
            await animations[1].finished;
        } catch (e) {
            // An interrupted animation still has to land on the chosen site.
            if (!arrived) onTravel(key);
        } finally {
            animations.forEach((a) => a.cancel());
            setWarping(false);
            if (sceneRef.current) sceneRef.current.setSurge(false);
            busyRef.current = false;
        }
    };

    const { r, points } = geo;
    const ticks = Array.from({ length: 19 }, (_, i) => -5 + i * 5);
    const tint = dawn ? { '--tm-a': glow[0], '--tm-b': glow[1] } : undefined;
    const dot = (rad, deg) => at(rad, deg).split(' ').map(Number);

    return (
        <>
            <div className={`tm-scrim${open ? ' is-open' : ''}${dawn ? ' is-dawn' : ''}`} style={tint} aria-hidden="true" onClick={() => close(false)}/>
            <div className={`site-portal${open ? ' is-open' : ''}${dawn ? ' is-dawn' : ''}`} style={tint}>
                <span className="site-portal__label" aria-hidden="true">Time machine</span>
                <div className="site-portal__dock">
                    <div
                        className="tm-menu"
                        id="time-machine-menu"
                        role="menu"
                        aria-label="Versions of this site"
                        onBlur={(e) => {
                            // Tabbing out of the menu closes it.
                            const to = e.relatedTarget;
                            if (open && to && !e.currentTarget.contains(to) && to !== buttonRef.current) close(false);
                        }}
                    >
                        {dawn ? (
                            // Dawn: the dial in dots, like the scenes behind it.
                            <svg className="tm-arc tm-arc--dots" width="1" height="1" aria-hidden="true" shapeRendering="crispEdges">
                                <path d={`M ${at(r, -12)} A ${r} ${r} 0 0 1 ${at(r, 92)}`} />
                                <g className="tm-ticks">
                                    {ticks.map((d) => {
                                        const big = d % 25 === 0;
                                        const [x, y] = dot(r - (big ? 41 : 38), d);
                                        const s = big ? 4 : 3;
                                        return <rect key={d} x={Math.round(x - s / 2)} y={Math.round(y - s / 2)} width={s} height={s} />;
                                    })}
                                </g>
                            </svg>
                        ) : (
                            <svg className="tm-arc" width="1" height="1" aria-hidden="true">
                                <path d={`M ${at(r, -12)} A ${r} ${r} 0 0 1 ${at(r, 92)}`} pathLength="1" />
                                <g className="tm-ticks">
                                    {ticks.map((d) => (
                                        <path key={d} d={`M ${at(r - 34, d)} L ${at(r - (d % 25 === 0 ? 48 : 41), d)}`} />
                                    ))}
                                </g>
                            </svg>
                        )}
                        {versions.map((key, i) => {
                            const site = SITES[key];
                            const here = key === current;
                            const p = points[i] || { x: 0, y: 0 };
                            const [ground, accent] = site.swatch || SITES.classic.swatch;
                            return (
                                <button
                                    key={key}
                                    ref={(el) => { itemRefs.current[i] = el; }}
                                    type="button"
                                    role="menuitem"
                                    className={`tm-item${here ? ' is-here' : ''}`}
                                    style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--i': i, '--n': versions.length }}
                                    tabIndex={-1}
                                    aria-label={here ? `${site.label}, you are here` : `Go to the ${site.label} version`}
                                    onClick={() => travel(key)}
                                    onPointerEnter={() => preload(key)}
                                    onFocus={() => preload(key)}
                                >
                                    <span className="tm-row">
                                        <span className="tm-text">
                                            <span className="tm-name">{site.label}</span>
                                            <span className="tm-blurb">{here ? 'You are here' : site.blurb}</span>
                                        </span>
                                        {dawn ? (
                                            <span className="tm-orb tm-orb--pixel">
                                                <PixelOrb name={key} color={here ? glow[0] : glow[1]} />
                                            </span>
                                        ) : (
                                            <span className="tm-orb" style={{ '--ground': ground, '--accent': accent }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                    {GLYPHS[key] || GLYPHS.classic}
                                                </svg>
                                            </span>
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <button
                        ref={buttonRef}
                        type="button"
                        className="site-portal__button"
                        aria-label="Time machine: choose a version of this site"
                        aria-haspopup="menu"
                        aria-expanded={open}
                        aria-controls="time-machine-menu"
                        title="Time machine"
                        onClick={toggle}
                        onPointerEnter={() => setHover(true)}
                        onPointerLeave={() => { if (!open) setHover(false); }}
                        onFocus={() => setHover(true)}
                        onBlur={() => { if (!open) setHover(false); }}
                    >
                        <canvas ref={canvasRef} className="site-portal__canvas" aria-hidden="true" hidden={!webgl}/>
                        {!webgl && <span className="site-portal__fallback" aria-hidden="true"/>}
                    </button>
                </div>
            </div>
            <div ref={warpRef} className="site-portal__warp" aria-hidden="true" hidden={!warping}/>
        </>
    );
}
