import * as alpineDawn from "ascii.rest/pieces/alpine-dawn";
import { useCallback, useEffect, useRef, useState } from "react";
import { EMAIL, LINKEDIN } from "../lit/content";
import AsciiScene from "./AsciiScene";
import "./dawn.scss";

const GITHUB = 'https://github.com/gavenrobertson';

const FACTS = [
    ['now', 'Software Developer, BESPIN'],
    ['studying', 'M.S. Computer Science, ASU'],
    ['certs', 'Network+ · Security+ (in progress)'],
];

const WORK = [
    {
        tag: '[01] BESPIN · AFSOC',
        status: 'Professional',
        tone: 'gold',
        title: 'Sortie router configuration tooling',
        text: 'Configuration tooling for sortie routers, built on an Agile team with CI/CD pipelines and DevSecOps practices from day one.',
        stack: ['Rust', 'C++', 'Go', 'DevSecOps'],
    },
    {
        tag: '[02] Open source · Desktop',
        status: 'In development',
        tone: 'pink',
        title: 'LineWise',
        text: 'A network diagramming app for Windows and macOS, made for drawing Cisco-style network architectures quickly and cleanly.',
        stack: ['Desktop', 'Networking', 'Open source'],
    },
    {
        tag: '[03] Open source · GPL-3.0',
        status: 'In development',
        tone: 'pink',
        title: 'RedemptionView',
        text: 'A free, cross-platform live presentation app for churches, conferences and events: production-grade, yet easy enough for volunteers.',
        stack: ['Electron', 'React', 'TypeScript'],
    },
    {
        tag: '[04] Web platform',
        status: 'In design',
        tone: 'blue',
        title: 'KingCoda',
        text: 'A competitive-programming practice platform with a real reward loop: XP, streaks, badges, leaderboards and contests.',
        stack: ['Full stack', 'Gamification'],
    },
];

const EXPERIENCE = [
    ['Feb 2025 — now', 'Software Developer · BESPIN', 'Air Force Special Warfare Operations Integrator supporting AFSOC at Maxwell AFB. Rust, C++ and Go with CI/CD, Agile and DevSecOps.'],
    ['Ongoing', 'Founder · Webfoot Software Studio', 'Websites and software for churches and organizations, from design direction through implementation.'],
    ['2021 — 2025', 'IT Support · Oregon State University', 'Supported students, faculty and staff across campus systems.'],
    ['2023', 'Frontend Developer · Siten JSC, Hanoi', 'Built product frontends with an international team in Vietnam.'],
    ['Education', 'M.S. Computer Science · Arizona State University', '2026 — 2028. Previously B.S. Computer Science, Oregon State University, 2024.'],
];

const STACK = [
    ['languages', ['C++ · Rust · Go', 'Python · TypeScript']],
    ['practice', ['CI/CD · DevSecOps', 'Agile · Open source']],
    ['learning now', ['Modern C++ · Networking', 'Cloud & DevOps']],
];

const svg = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const Icon = {
    Down: () => <svg {...svg} width="16" height="16"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>,
    Github: () => (
        <svg {...svg} width="18" height="18">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    ),
    Mail: () => <svg {...svg} width="18" height="18"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>,
    Linkedin: () => (
        <svg {...svg} width="18" height="18">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect x="2" y="9" width="4" height="12" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    ),
};

// The scenes, from ascii.rest, in the order they rotate through the top of the page.
// ax/ay is the point of the piece (0-1 across, 0-1 down) kept in view when the band
// crops it (axSm on phones); glow is the pair of colours the rest of the page takes on.
const SCENES = [
    { slug: 'alpine-dawn', name: 'alpine dawn', piece: alpineDawn, ax: .5, axSm: .64, ay: .58, fy: .62, glow: ['#F2A08F', '#FFC887'], label: 'Snow peaks catching first light above a still mountain lake' },
    { slug: 'kyoto-dusk', name: 'kyoto dusk', load: () => import('ascii.rest/pieces/kyoto-dusk'), ax: .5, axSm: .3, ay: .56, glow: ['#E58FB8', '#FFB36B'], label: 'A pagoda at dusk behind a cherry tree lit by a stone lantern' },
    { slug: 'lantern-lake', name: 'lantern lake', load: () => import('ascii.rest/pieces/lantern-lake'), ax: .5, axSm: .5, ay: .5, glow: ['#FFA84D', '#FFD98A'], label: 'Sky lanterns rising over a still mountain lake' },
    { slug: 'aurora-fjord', name: 'aurora fjord', load: () => import('ascii.rest/pieces/aurora-fjord'), ax: .5, axSm: .66, ay: .45, glow: ['#4FE3A0', '#A98BFF'], label: 'Aurora curtains rippling over a fjord, a cabin lit on the shore' },
    { slug: 'night-coast', name: 'night coast', load: () => import('ascii.rest/pieces/night-coast'), ax: .5, axSm: .3, ay: .5, glow: ['#8FB4FF', '#FFE08A'], label: 'A lighthouse turning its beam under moonlit clouds over a dark sea' },
];
const ROTATE_MS = 14000;
const FADE_MS = 1600;

// Covers the band like a background photo, keeping the scene's (ax, ay) at the
// band's centre across and fy of the way down, without showing past its edges.
const W = 'max(100cqw, 200cqh)';
const COVER = {
    width: W,
    left: `clamp(calc(100cqw - ${W}), calc(50cqw - var(--ax) * ${W}), 0px)`,
    top: `clamp(calc(100cqh - 0.5 * ${W}), calc(var(--fy) * 100cqh - var(--ay) * 0.5 * ${W}), 0px)`,
};

// The band across the top of the page. A new scene mounts under the old one, fades
// in once it has drawn, and the old one is then stopped, so at most two run at once.
function HeroScenes({ index, bandRef }) {
    const [layers, setLayers] = useState(() => [{ id: 0, i: index, shown: true }]);
    const nextId = useRef(1);

    useEffect(() => {
        setLayers((ls) => (ls[ls.length - 1].i === index ? ls : [...ls.slice(-1), { id: nextId.current++, i: index, shown: false }]));
    }, [index]);

    const ready = useCallback((id) => {
        setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, shown: true } : l)));
        setTimeout(() => setLayers((ls) => {
            const k = ls.findIndex((l) => l.id === id);
            return k > 0 ? ls.slice(k) : ls;
        }), FADE_MS + 100);
    }, []);

    return (
        <div className="dawn-band" ref={bandRef}>
            {layers.map((l) => {
                const s = SCENES[l.i];
                return (
                    <div
                        key={l.id}
                        className={`dawn-band-layer${l.shown ? ' is-shown' : ''}`}
                        style={{ '--ax-wide': s.ax, '--ax-sm': s.axSm, '--ay': s.ay, '--fy': s.fy ?? .55 }}
                    >
                        <AsciiScene
                            piece={s.piece}
                            load={s.load}
                            onReady={l.shown ? undefined : () => ready(l.id)}
                            className="dawn-band-canvas"
                            style={COVER}
                            label={`Animated ASCII art: ${s.label}`}
                        />
                    </div>
                );
            })}
        </div>
    );
}

// Moves the next scene in every so often, but only while the band is on screen and
// the tab is visible, and never on its own for visitors who prefer reduced motion.
function useRotation(count) {
    const [index, setIndex] = useState(0);
    const bandRef = useRef(null);
    const onScreen = useRef(true);

    useEffect(() => {
        const el = bandRef.current;
        if (!el || !('IntersectionObserver' in window)) return undefined;
        const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        const next = SCENES[(index + 1) % count];
        if (next.load) next.load().catch(() => {}); // fetch the next scene ahead of time
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
        let t;
        const arm = () => {
            t = setTimeout(() => {
                if (document.hidden || !onScreen.current) arm();
                else setIndex((i) => (i + 1) % count);
            }, ROTATE_MS);
        };
        arm();
        return () => clearTimeout(t);
    }, [index, count]);

    return [index, setIndex, bandRef];
}

// Cards light up where the pointer is, in the current scene's colour.
function trackGlow(e) {
    const card = e.target.closest?.('.dawn-glow');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
}

// Dawn: ascii.rest scenes take turns across the top of the page, and the glows
// through the rest of it take on the colours of whichever one is showing.
export default function DawnSite() {
    const [index, pick, bandRef] = useRotation(SCENES.length);
    const scene = SCENES[index];

    return (
        <div id="top" className="dawn" style={{ '--glow-a': scene.glow[0], '--glow-b': scene.glow[1] }} onPointerMove={trackGlow}>
            <div className="dawn-aura" aria-hidden="true" />

            <header className="dawn-wrap dawn-header">
                <a href="#top" className="dawn-brand">
                    <span className="dawn-mark dawn-mono">gr_</span>
                    <span>Gaven Robertson</span>
                </a>
                <nav aria-label="Primary" className="dawn-nav dawn-mono">
                    <a href="#work" className="dawn-navlink">work</a>
                    <a href="#experience" className="dawn-navlink">experience</a>
                    <a href="#stack" className="dawn-navlink">stack</a>
                    <a href="#contact" className="dawn-btn dawn-btn--ghost dawn-btn--sm">contact</a>
                </nav>
            </header>

            <main>
                <section aria-labelledby="hero-title" className="dawn-hero">
                    <HeroScenes index={index} bandRef={bandRef} />
                    <div className="dawn-wrap dawn-hero-in">
                        <div className="dawn-scenes dawn-mono">
                            <a href={`https://ascii.rest/${scene.slug}/`} target="_blank" rel="noopener noreferrer" className="dawn-scene-name">{scene.name}</a>
                            <div className="dawn-dots" role="group" aria-label="Background scene">
                                {SCENES.map((s, i) => (
                                    <button key={s.slug} type="button" className="dawn-dot" aria-label={`Show ${s.name}`} aria-pressed={i === index} onClick={() => pick(i)}>
                                        <span />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="dawn-glass dawn-intro">
                            <p className="dawn-mono dawn-kicker">&gt; software engineer · montgomery, al</p>
                            <h1 id="hero-title">Systems software, built to hold up.</h1>
                            <p className="dawn-lede">I build mission tooling in C++, Rust and Go at BESPIN in support of AFSOC, and ship open-source desktop software through my own studio, Webfoot.</p>
                            <div className="dawn-actions">
                                <a href="#work" className="dawn-btn dawn-btn--solid">See selected work<Icon.Down /></a>
                                <a href={GITHUB} className="dawn-btn dawn-btn--ghost" target="_blank" rel="noopener noreferrer"><Icon.Github />github.com/gavenrobertson</a>
                            </div>
                        </div>
                        <dl className="dawn-facts dawn-mono">
                            {FACTS.map(([k, v]) => (
                                <div key={k} className="dawn-glass dawn-glow">
                                    <dt>{k}</dt>
                                    <dd>{v}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="work" aria-labelledby="work-title" className="dawn-wrap dawn-section">
                    <div className="dawn-head">
                        <p className="dawn-mono dawn-kicker">01 / selected work</p>
                        <h2 id="work-title">What I'm building.</h2>
                    </div>
                    <div className="dawn-cards">
                        {WORK.map((w) => (
                            <article key={w.title} className="dawn-glass dawn-card dawn-glow">
                                <div className="dawn-card-top dawn-mono">
                                    <span>{w.tag}</span>
                                    <span className={`dawn-status dawn-status--${w.tone}`}>{w.status}</span>
                                </div>
                                <h3>{w.title}</h3>
                                <p>{w.text}</p>
                                <ul className="dawn-tags dawn-mono">
                                    {w.stack.map((t) => <li key={t}>{t}</li>)}
                                </ul>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="experience" aria-labelledby="exp-title" className="dawn-wrap dawn-section">
                    <div className="dawn-glass dawn-panel dawn-exp dawn-glow">
                        <div className="dawn-head">
                            <p className="dawn-mono dawn-kicker">02 / experience</p>
                            <h2 id="exp-title">Where I've worked.</h2>
                            <p className="dawn-soft">From help desk to mission software, with frontend work and a studio of my own along the way.</p>
                        </div>
                        <ol className="dawn-timeline">
                            {EXPERIENCE.map(([when, role, text]) => (
                                <li key={role}>
                                    <span className="dawn-mono dawn-when">{when}</span>
                                    <div>
                                        <h3>{role}</h3>
                                        <p className="dawn-soft">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="stack" aria-labelledby="stack-title" className="dawn-wrap dawn-section">
                    <div className="dawn-head">
                        <p className="dawn-mono dawn-kicker">03 / stack</p>
                        <h2 id="stack-title">Tools of the trade.</h2>
                    </div>
                    <div className="dawn-cards">
                        {STACK.map(([k, lines]) => (
                            <div key={k} className="dawn-glass dawn-stack dawn-glow">
                                <h3 className="dawn-mono">{k}</h3>
                                <p>{lines[0]}<br />{lines[1]}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="contact" aria-labelledby="contact-title" className="dawn-wrap dawn-section">
                    <div className="dawn-glass dawn-panel dawn-contact dawn-glow">
                        <p className="dawn-mono dawn-kicker">04 / contact</p>
                        <h2 id="contact-title">Let's build something that holds up.</h2>
                        <p className="dawn-soft dawn-contact-lede">Happy to talk about systems software, C++ and Python work, and tooling for defense programs.</p>
                        <div className="dawn-links dawn-mono">
                            <a href={`mailto:${EMAIL}`} className="dawn-link"><Icon.Mail />{EMAIL}</a>
                            <a href={GITHUB} className="dawn-link" target="_blank" rel="noopener noreferrer"><Icon.Github />github.com/gavenrobertson</a>
                            <a href={LINKEDIN} className="dawn-link" target="_blank" rel="noopener noreferrer"><Icon.Linkedin />LinkedIn</a>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="dawn-wrap dawn-footer dawn-mono">
                <span>© {new Date().getFullYear()} Gaven Robertson · gavenrobertson.dev</span>
                <span>
                    scenes:{' '}
                    {SCENES.map((s, i) => (
                        <span key={s.slug}>
                            <a href={`https://ascii.rest/${s.slug}/`} target="_blank" rel="noopener noreferrer">{s.name}</a>{i < SCENES.length - 1 ? ', ' : ''}
                        </span>
                    ))}
                    {' '}by @bas3line · MIT
                </span>
            </footer>
        </div>
    );
}
