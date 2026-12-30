import * as auroraFjord from "ascii.rest/pieces/aurora-fjord";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { EMAIL, LINKEDIN } from "../lit/content";
import AsciiScene from "./AsciiScene";
import BuildMask from "./BuildMask";
import ProjectShot from "./ProjectShot";
import PixelIcon from "./PixelIcon";
import PixelDuck from "./PixelDuck";
import { LANGUAGES, PLATFORMS } from "./tools";
import { Scramble, reducedMotion, useActiveSection, useScrollProgress, useScrollReveal, useTrail } from "./motion";
import { shots } from "./projects";
import "./dawn.scss";

const GITHUB = 'https://github.com/gavenrobertson';

const FACTS = [
    ['now', 'Software Developer, BESPIN'],
    ['clearance', 'Active TS/SCI'],
    ['studying', 'M.S. Computer Science, ASU'],
];

// Newest first, then C++ and Rust, then the full-stack apps; Dragon Warriors sits in the middle.
// Projects from private repositories have no source link.
const WORK = [
    {
        id: 'still-in-book',
        tag: 'Chess · Full stack',
        status: 'Live',
        tone: 'pink',
        title: 'Still in Book',
        text: 'A chess openings site: play moves on a board and it names the opening as you go, across 103 openings and 3,865 named lines. Filter every line, watch any of them play itself, then practice from memory, with optional accounts that sync across devices.',
        stack: ['Astro', 'TypeScript', 'chess.js', 'Cloudflare D1'],
        shot: shots.stillInBook,
        alt: 'Still in Book: "How long can you stay in book?" beside a chess board and the first moves in the book',
        links: [['Live', 'https://still-in-book.gaven-robertson.workers.dev'], ['Source', 'https://github.com/gavenrobertson/Still_In_Book']],
    },
    {
        id: 'frontend-sugar',
        tag: 'Developer tool · Web',
        status: 'Live',
        tone: 'blue',
        title: 'Frontend Sugar',
        text: 'A searchable, growing library of UI and web tricks, each in three designs with a live demo, adjustable values and code to copy. AI coding agents can read it too, and use it to judge which tricks a site actually needs.',
        stack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare'],
        shot: shots.frontendSugar,
        alt: 'Frontend Sugar: categories down the side and live demos of UI tricks such as an origin-aware menu and a number odometer',
        links: [['Live', 'https://frontend-sugar.gaven-robertson.workers.dev']],
    },
    {
        id: 'tessera',
        tag: 'Open source · C++20',
        status: 'Live',
        tone: 'blue',
        title: 'Tessera',
        text: 'A C++20 library and CLI for Cursor on Target, the XML that ATAK and TAK Server share for every position and alert. It parses, validates and writes CoT, sends it over multicast or mutual TLS, is fuzzed and sanitized in CI, and runs in the browser as WebAssembly.',
        stack: ['C++20', 'CMake', 'OpenSSL', 'WebAssembly'],
        shot: shots.tessera,
        alt: 'The Tessera project page: "Check every tablet." beside friend, hostile, neutral and unknown symbol frames',
        links: [['Live', 'https://tessera.gaven-robertson.workers.dev'], ['Source', 'https://github.com/gavenrobertson/Tessera']],
    },
    {
        id: 'cosmoscope',
        tag: '3D · Web',
        status: 'In development',
        tone: 'pink',
        title: 'Cosmoscope',
        text: "The solar system in real-time 3D, with every planet where it is this second. Distance and light time tick live, a time ruler scrubs the planets along their orbits, and each planet wears NASA textures on its real IAU pole.",
        stack: ['React', 'Three.js', 'TypeScript', 'Cloudflare'],
        shot: shots.cosmoscope,
        alt: 'Cosmoscope showing the inner planets around the Sun, Mars selected 97.4 million miles from Earth, and a large UTC clock',
        links: [['Source', 'https://github.com/gavenrobertson/Cosmoscope']],
    },
    {
        id: 'avaldur',
        tag: 'Game engine · C++20',
        status: 'In development',
        tone: 'pink',
        title: 'Avaldur',
        text: 'A deep colony simulation built from scratch: a deterministic, multithreaded simulation core with a chunked 3D world, region-graph pathfinding and sandboxed Luau mods, verified on MSVC, GCC and Clang with 1,100+ tests and sanitizers.',
        stack: ['C++20', 'CMake', 'Luau', 'HLSL'],
        shot: shots.avaldur,
        alt: 'Pixel art from Avaldur',
        pixelated: true,
    },
    {
        id: 'dragon-warriors',
        tag: 'Guild hub · Full stack',
        status: 'Live',
        tone: 'blue',
        title: 'Dragon Warriors',
        text: 'A guild site for Dragon Warriors on WoW Forever. Members sign in with Battle.net, rosters and characters sync from the Blizzard API on a schedule, and it runs raid signups, loot priority, a best-in-slot planner and 3D character models, with every permission checked on the server.',
        stack: ['Next.js', 'TypeScript', 'Cloudflare D1', 'Blizzard API'],
        shot: shots.dragonWarriors,
        alt: 'Dragon Warriors home page: the guild crest, "Raids open December 9" with a countdown, and raid readiness for Onyxia\'s Lair, Hyjal Summit and Barrow Deeps',
        links: [['Live', 'https://dragonwarriors.app'], ['Source', 'https://github.com/gavenrobertson/WoWDragonWarriors']],
    },
    {
        id: 'linewise',
        tag: 'Open source · Desktop',
        status: 'Released',
        tone: 'blue',
        title: 'LineWise',
        text: 'Offline network diagrams for Windows and macOS where every icon is a real device: interfaces, IPs, VLANs and links, L1/L2/L3 views, validation as you draw, and import straight from Cisco show commands.',
        stack: ['Rust', 'Tauri', 'React', 'TypeScript'],
        shot: shots.linewise,
        alt: 'LineWise showing a collapsed-core campus network diagram with a firewall, two core switches and three access switches',
        links: [['Download', 'https://gavenrobertson.github.io/LineWise/'], ['Source', 'https://github.com/gavenrobertson/linewise']],
    },
    {
        id: 'skill-issue',
        tag: 'Education · Web',
        status: 'Live',
        tone: 'blue',
        title: 'skill::issue',
        text: 'An interactive C++ course from "what is a compiler" to concurrency: 18 modules, an in-browser editor, and real GCC compiles auto-graded against test cases, with no backend of its own.',
        stack: ['React', 'CodeMirror', 'Vite', 'Cloudflare'],
        shot: shots.skillIssue,
        alt: 'skill::issue, an interactive C++ course with an in-browser code editor',
        links: [['Live', 'https://skill-issue.gaven-robertson.workers.dev'], ['Source', 'https://github.com/gavenrobertson/skill-issue']],
    },
    {
        id: 'bankwise',
        tag: 'Full stack · Finance',
        status: 'In development',
        tone: 'pink',
        title: 'BankWise',
        text: 'A budget that keeps itself current: it reads military pay from an LES PDF right in the browser, links banks through Plaid, and pushes new purchases live over WebSockets for one-tap sorting.',
        stack: ['Next.js', 'TypeScript', 'Cloudflare D1', 'Plaid'],
        shot: shots.bankwise,
        alt: 'BankWise home screen with monthly spending, budget rings and recent purchases (sample data)',
    },
    {
        id: 'meal',
        tag: 'AI · Full stack',
        status: 'Prototype',
        tone: 'blue',
        title: 'Meal at a Glance',
        text: 'Describe your week and Claude plans seven days of meals, merges every ingredient into one shopping list, and prices it against real Walmart, Kroger and Instacart products side by side.',
        stack: ['React', 'Hono', 'Claude API', 'TypeScript'],
        shot: shots.meal,
        alt: 'Meal at a Glance weekly meal plan in demo mode',
        links: [['Source', 'https://github.com/gavenrobertson/MealAtAGlance']],
    },
];

// Smaller projects, listed without pictures.
const MORE = [
    ['Quest to Caidengrail', 'Godot · GDScript', 'A dark-fantasy roguelike deckbuilder headed for Steam.'],
    ['Classroom Polling Software', 'MySQL · API · UI', "Polling for Oregon State's Physics Department, with authenticated student and professor logins.", 'https://github.com/gavenrobertson/Open-Source-Polling-Software'],
    ['Reliable Data Transmission', 'Python · Networking', 'A reliable transport layer over a lossy channel: segmentation, flow-control windows and retransmission.', 'https://github.com/gavenrobertson/Python-Reliable-Data-Transmission'],
];

// Oldest first: the trail fills as you scroll, so the story ends at the current job.
const EXPERIENCE = [
    ['2021 — 2025', 'IT Technician · Oregon State University', 'Resolved hardware, software and account issues for 45,000+ students and faculty, and trained new technicians.'],
    ['Jun — Aug 2023', 'Software Developer · Siten JSC, Hanoi', 'Full-stack work on the production team: better API error handling and efficiency in internal web apps, and reusable site templates.'],
    ['Jan — Jun 2024', 'Software Developer · Oregon State University', 'Built the core functionality and style architecture of an AI chatbot for the College of Business, full stack, on an 11-person Agile team competing against a second team.'],
    ['On the side', 'Founder · Webfoot Software Studio', 'A small web studio I run as a side business: websites for local businesses and organizations, from design through build and hosting.'],
    ['Feb 2025 — now', 'Software Developer · BESPIN', 'Air Force Special Warfare Operations Integrator supporting AFSOC at Maxwell AFB. Rust and C++ development; a field hub that unifies operators\' on-body equipment; CI/CD and DevSecOps in every Agile sprint.'],
    ['Education', 'M.S. Computer Science · Arizona State University', 'In progress, 2026 — 2028: software security, applied cryptography, network security, and software verification and testing. B.S. Computer Science, Oregon State University, 2024 (Bernie Reed Scholarship).'],
];

const PRACTICE = [
    ['delivery', 'CI/CD, DevSecOps, Agile'],
    ['backend', 'REST APIs, auth, SQL'],
    ['quality', 'Unit and integration tests, sanitizers'],
];

const CERTS = [
    ['clearance', 'Active TS/SCI'],
    ['certified', 'CJIS'],
    ['in progress', 'Security+, Network+'],
];

const svg = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const Icon = {
    Down: () => <svg {...svg} width="16" height="16"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>,
    Arrow: () => <svg {...svg} width="14" height="14"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>,
    Github: () => (
        <svg {...svg} width="18" height="18">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    ),
    Copy: () => <svg {...svg} width="16" height="16"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></svg>,
    Check: () => <svg {...svg} width="16" height="16"><path d="m5 12 5 5 9-10" /></svg>,
    Out: () => <svg {...svg} width="16" height="16"><path d="M7 17 17 7" /><path d="M8 7h9v9" /></svg>,
    Mail: () => <svg {...svg} width="18" height="18"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>,
    Linkedin: () => (
        <svg {...svg} width="18" height="18">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect x="2" y="9" width="4" height="12" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    ),
};

function ToolTile({ t, i }) {
    const [ref, active, handlers] = useReveal();
    return (
        <li ref={ref} className={`dawn-glass dawn-tool${active ? ' is-active' : ''}`} style={{ '--c': t.color, '--i': i % 4 }} data-reveal="rise" {...handlers}>
            <PixelIcon path={t.path} color={t.color} active={active} />
            <span>{t.label}</span>
        </li>
    );
}

function WebfootPond() {
    const [ref, active, handlers] = useReveal();
    return (
        <div ref={ref} className={`dawn-pond${active ? ' is-active' : ''}`} {...handlers}>
            <PixelDuck active={active} />
        </div>
    );
}

// The scenes, from ascii.rest, in the order they rotate through the top of the page.
// ax/ay is the point of the piece (0-1 across, 0-1 down) kept in view when the band
// crops it (axSm on phones); glow is the pair of colours the rest of the page takes on.
const SCENES = [
    { slug: 'aurora-fjord', ground: '#05080f', name: 'aurora fjord', piece: auroraFjord, ax: .5, axSm: .66, ay: .45, glow: ['#4FE3A0', '#A98BFF'], label: 'Aurora curtains rippling over a fjord, a cabin lit on the shore' },
    { slug: 'alpine-dawn', ground: '#090c18', name: 'alpine dawn', load: () => import('ascii.rest/pieces/alpine-dawn'), ax: .5, axSm: .64, ay: .58, fy: .62, glow: ['#F2A08F', '#FFC887'], label: 'Snow peaks catching first light above a still mountain lake' },
    { slug: 'earthrise', ground: '#030408', name: 'earthrise', load: () => import('ascii.rest/pieces/earthrise'), ax: .5, axSm: .7, ay: .45, glow: ['#6FA8FF', '#D6E4FF'], label: 'The Earth rising over the grey, cratered surface of the moon' },
    { slug: 'night-highway', ground: '#07080f', name: 'night highway', load: () => import('./pieces/night-highway'), ax: .5, axSm: .55, ay: .45, glow: ['#E0766A', '#FFC477'], label: 'A desert highway at dusk, rushing toward the mountains and last light' },
    { slug: 'night-coast', ground: '#080b12', name: 'night coast', load: () => import('ascii.rest/pieces/night-coast'), ax: .5, axSm: .3, ay: .5, glow: ['#8FB4FF', '#FFE08A'], label: 'A lighthouse turning its beam under moonlit clouds over a dark sea' },
    { slug: 'volcano-night', ground: '#070405', name: 'volcano night', load: () => import('./pieces/volcano-night'), ax: .5, axSm: .5, ay: .5, glow: ['#F77A18', '#FFB244'], label: 'A volcano erupting at night, lava rivers and an ash plume full of lightning' },
    { slug: 'lantern-lake', ground: '#04060d', name: 'lantern lake', load: () => import('ascii.rest/pieces/lantern-lake'), ax: .5, axSm: .5, ay: .5, glow: ['#FFA84D', '#FFD98A'], label: 'Sky lanterns rising over a still mountain lake' },
];
const ROTATE_MS = 14000;

// Covers the band like a background photo, keeping the scene's (ax, ay) at the
// band's centre across and fy of the way down, without showing past its edges.
const W = 'max(100cqw, 200cqh)';
const COVER = {
    width: W,
    left: `clamp(calc(100cqw - ${W}), calc(50cqw - var(--ax) * ${W}), 0px)`,
    top: `clamp(calc(100cqh - 0.5 * ${W}), calc(var(--fy) * 100cqh - var(--ay) * 0.5 * ${W}), 0px)`,
};

const MASK = { ...COVER, aspectRatio: '2 / 1' };
const stillPlease = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Once nothing is leaving, a loaded scene that is waiting can start to build.
function advance(ls) {
    if (ls.some((l) => l.phase === 'leaving')) return ls;
    return ls.map((l) => (l.phase === 'waiting' && l.ready ? { ...l, phase: 'building' } : l));
}

// The band across the top of the page. Changing scene takes the showing one down
// into its ground, then builds the next one up in its place (see BuildMask); at
// most two scenes run at once.
function HeroScenes({ index, bandRef }) {
    const [layers, setLayers] = useState(() => [{ id: 0, i: index, phase: 'waiting', ready: false }]);
    const nextId = useRef(1);
    const [still] = useState(stillPlease);

    useEffect(() => {
        setLayers((ls) => {
            if (ls[ls.length - 1].i === index) return ls;
            const leaving = ls.filter((l) => l.phase === 'leaving');
            const current = ls.filter((l) => l.phase === 'shown' || l.phase === 'building').pop();
            if (current) leaving.push({ ...current, phase: 'leaving' });
            return [...leaving, { id: nextId.current++, i: index, phase: 'waiting', ready: false }];
        });
    }, [index]);

    const ready = useCallback((id) => setLayers((ls) => advance(ls.map((l) => (l.id === id ? { ...l, ready: true } : l)))), []);
    const finished = useCallback((id, phase) => setLayers((ls) => (phase === 'leaving'
        ? advance(ls.filter((l) => l.id !== id))
        : ls.map((l) => (l.id === id ? { ...l, phase: 'shown' } : l)))), []);

    return (
        <div className="dawn-band" ref={bandRef}>
            {layers.map((l) => {
                const s = SCENES[l.i];
                return (
                    <div
                        key={l.id}
                        className={`dawn-band-layer is-${l.phase}`}
                        style={{ '--ax-wide': s.ax, '--ax-sm': s.axSm, '--ay': s.ay, '--fy': s.fy ?? .55 }}
                    >
                        <AsciiScene
                            piece={s.piece}
                            load={s.load}
                            onReady={l.ready ? undefined : () => ready(l.id)}
                            className="dawn-band-canvas"
                            style={COVER}
                            label={`Animated ASCII art: ${s.label}`}
                        />
                        {l.phase !== 'shown' && (
                            <BuildMask
                                phase={l.phase}
                                ground={s.ground}
                                glow={s.glow}
                                style={MASK}
                                instant={still}
                                onDone={() => finished(l.id, l.phase)}
                            />
                        )}
                    </div>
                );
            })}
            <div className="dawn-bloom" aria-hidden="true" />
        </div>
    );
}

const Chevron = ({ flip }) => (
    <svg viewBox="0 0 24 72" width="18" height="54" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
        <path d="M17 6 L6 36 L17 66" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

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

// A project card. Its picture starts as the scene-style dot grid and clears
// while the card is hovered or focused; on touch screens, while the card is
// near the middle of the view.
// Pixel art on this page goes clear while the mouse is over it or it has focus.
// Touch screens have no hover, so there it goes clear while it sits in the
// middle band of the screen.
function useReveal() {
    const ref = useRef(null);
    const [hover, setHover] = useState(false);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || !window.matchMedia?.('(hover: none)').matches || !('IntersectionObserver' in window)) return undefined;
        const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const handlers = {
        onPointerEnter: (e) => { if (e.pointerType === 'mouse') setHover(true); },
        onPointerLeave: () => setHover(false),
        onFocus: () => setHover(true),
        onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHover(false); },
    };
    return [ref, hover || seen, handlers];
}

function ProjectCard({ w, i }) {
    const [ref, active, handlers] = useReveal();

    return (
        <article ref={ref} className="dawn-glass dawn-card dawn-glow" style={{ '--i': i % 2 }} data-reveal="panel" {...handlers}>
            {w.shot && (
                <div className={`dawn-card-shot${w.pixelated ? ' is-pixel-art' : ''}`}>
                    <ProjectShot src={w.shot} alt={w.alt} active={active} />
                </div>
            )}
            <div className="dawn-card-body">
                <div className="dawn-card-top dawn-mono">
                    <span>{w.tag}</span>
                    <span className={`dawn-status dawn-status--${w.tone}`}>{w.status}</span>
                </div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <ul className="dawn-tags dawn-mono">
                    {w.stack.map((t) => <li key={t}>{t}</li>)}
                </ul>
                {w.links && (
                    <div className="dawn-card-links dawn-mono">
                        {w.links.map(([label, href]) => (
                            <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
                        ))}
                    </div>
                )}
            </div>
        </article>
    );
}

// The header sits still at the top of the page, then follows as a compact bar
// once the page scrolls. On phones its links and the scene picker live in a menu.
function useHeader() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('.dawn-burger')?.focus(); } };
        const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
        const wide = window.matchMedia('(min-width: 641px)');
        const onWide = () => { if (wide.matches) setOpen(false); };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDown);
        wide.addEventListener?.('change', onWide);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onDown);
            wide.removeEventListener?.('change', onWide);
        };
    }, [open]);

    return { scrolled, open, setOpen, ref };
}

// The contact section's ways to reach me, as rows: email first, with a copy
// button beside it.
const CHANNELS = [
    { id: 'email', label: 'email', value: EMAIL, href: `mailto:${EMAIL}`, icon: 'Mail' },
    { id: 'linkedin', label: 'linkedin', value: 'in/gaven-robertson', href: LINKEDIN, icon: 'Linkedin', out: true },
    { id: 'github', label: 'github', value: 'gavenrobertson', href: GITHUB, icon: 'Github', out: true },
];

function CopyEmail() {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return undefined;
        const t = setTimeout(() => setCopied(false), 1800);
        return () => clearTimeout(t);
    }, [copied]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL);
            setCopied(true);
        } catch (e) {
            window.location.href = `mailto:${EMAIL}`; // no clipboard: open the mail app instead
        }
    };
    return (
        <button type="button" className={`dawn-copy${copied ? ' is-copied' : ''}`} onClick={copy} aria-label={copied ? 'Email address copied' : 'Copy email address'}>
            {copied ? <Icon.Check /> : <Icon.Copy />}
            <span className="dawn-mono" aria-hidden="true">{copied ? 'copied' : 'copy'}</span>
            <span className="dawn-sr" role="status">{copied ? 'Copied' : ''}</span>
        </button>
    );
}

const NAV = [['#work', 'work'], ['#experience', 'experience'], ['#stack', 'stack']];
const SECTIONS = ['work', 'experience', 'webfoot', 'stack', 'contact'];

// The header's links, with a pill that slides to whichever section is on
// screen. Between linked sections (the hero, Webfoot) it fades out.
function HeaderNav({ active, onPick }) {
    const navRef = useRef(null);
    const [pill, setPill] = useState(null);
    useLayoutEffect(() => {
        const place = () => {
            const link = active && navRef.current?.querySelector(`a.dawn-navlink[href="#${active}"]`);
            // Coming back from hidden, it appears in place rather than sliding over.
            setPill((p) => (link ? { x: link.offsetLeft, w: link.offsetWidth, jump: !p || p.off } : p && { ...p, off: true }));
        };
        place();
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [active]);
    const style = pill ? { '--x': `${pill.x}px`, '--w': `${pill.w}px` } : undefined;
    return (
        <nav ref={navRef} aria-label="Primary" className="dawn-nav dawn-mono">
            <span className={`dawn-nav-pill${pill && !pill.off ? ' is-on' : ''}${pill?.jump ? ' is-jump' : ''}`} style={style} aria-hidden="true" />
            {NAV.map(([href, label]) => (
                <a key={href} href={href} className="dawn-navlink" aria-current={active === href.slice(1) ? 'location' : undefined} onClick={onPick}>{label}</a>
            ))}
            <a href="#contact" className="dawn-btn dawn-btn--ghost dawn-btn--sm" aria-current={active === 'contact' ? 'location' : undefined} onClick={onPick}>contact</a>
        </nav>
    );
}

// The scene band drifts up slower than the page and fades as it goes.
function useParallax(ref) {
    useEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return undefined;
        let raf = 0;
        const update = () => {
            raf = 0;
            const y = window.scrollY;
            const h = el.offsetHeight || 1;
            if (y > h * 1.2) return;
            el.style.transform = y > 0 ? `translate3d(0, ${(y * 0.35).toFixed(1)}px, 0)` : '';
            el.style.opacity = y > 0 ? Math.max(0, 1 - y / (h * 1.1)).toFixed(3) : '';
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
    }, [ref]);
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
// On a laptop-sized window the intro card, which starts partway down the scene,
// can run off the bottom of the first screen. Lift it just enough to end above
// the fold, but never up under the header. Phones scroll the card in as usual.
const HERO_MIN_TOP = 156;
function useHeroFit() {
    const hero = useRef(null);
    const intro = useRef(null);
    useLayoutEffect(() => {
        const fit = () => {
            const h = hero.current;
            const card = intro.current;
            if (!h || !card) return;
            if (window.innerWidth <= 640) { h.style.removeProperty('--hero-top'); return; }
            const natural = Math.min(window.innerWidth * 0.5, 860) * 0.5; // --band * --start
            const room = window.innerHeight - card.offsetHeight - 32;
            h.style.setProperty('--hero-top', `${Math.round(Math.max(HERO_MIN_TOP, Math.min(natural, room)))}px`);
        };
        fit();
        const ro = new ResizeObserver(fit);
        if (intro.current) ro.observe(intro.current);
        window.addEventListener('resize', fit);
        return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
    }, []);
    return [hero, intro];
}

export default function DawnSite() {
    const [index, pick, bandRef] = useRotation(SCENES.length);
    const scene = SCENES[index];
    const header = useHeader();
    const [heroRef, introRef] = useHeroFit();
    const active = useActiveSection(SECTIONS);
    const rootRef = useScrollReveal();
    const progressRef = useScrollProgress();
    const trailRef = useTrail();
    useParallax(bandRef);

    // Tell the time machine which colours to wear.
    useEffect(() => {
        window.__dawnGlow = scene.glow;
        window.dispatchEvent(new CustomEvent('dawn:glow', { detail: scene.glow }));
    }, [scene]);
    const close = () => header.setOpen(false);

    return (
        <div ref={rootRef} id="top" className="dawn" style={{ '--glow-a': scene.glow[0], '--glow-b': scene.glow[1] }} onPointerMove={trackGlow}>
            <div className="dawn-aura" aria-hidden="true" />
            <div ref={progressRef} className="dawn-progress" aria-hidden="true" />

            <header ref={header.ref} className={`dawn-header${header.scrolled ? ' is-scrolled' : ''}${header.open ? ' is-open' : ''}`}>
                <div className="dawn-scrim" aria-hidden="true" onClick={close} />
                <div className="dawn-wrap">
                    {/* On phones this is one glass pill that drops open into the menu. */}
                    <div className="dawn-bar">
                        <div className="dawn-header-in">
                            <a href="#top" className="dawn-brand" aria-label="gavenrobertson.dev, back to top" onClick={close}>
                                <span className="dawn-logo dawn-mono" aria-hidden="true">gavenrobertson<span>.dev</span></span>
                            </a>
                            <HeaderNav active={active} onPick={close} />
                            <button type="button" className="dawn-burger dawn-mono" aria-expanded={header.open} aria-controls="dawn-menu"
                                onClick={() => header.setOpen((o) => !o)}>
                                {header.open ? 'close' : 'menu'}
                                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                            </button>
                        </div>
                        <div id="dawn-menu" className="dawn-menu">
                            <div className="dawn-menu-in">
                                <nav aria-label="Menu" className="dawn-menu-links">
                                    {NAV.map(([href, label]) => {
                                        const here = active === href.slice(1);
                                        return (
                                            <a key={href} href={href} aria-current={here ? 'location' : undefined} onClick={close}>
                                                {label}
                                                {here && <span className="dawn-here dawn-mono" aria-hidden="true">you're here</span>}
                                            </a>
                                        );
                                    })}
                                </nav>
                                <div className="dawn-menu-scenes" role="group" aria-labelledby="dawn-menu-bg">
                                    <p id="dawn-menu-bg" className="dawn-mono">scene</p>
                                    {SCENES.map((s, i) => (
                                        <button key={s.slug} type="button" aria-label={s.name} aria-pressed={i === index} onClick={() => pick(i)}>
                                            <span className="dawn-swatch" style={{ '--a': s.glow[0], '--b': s.glow[1] }} aria-hidden="true" />
                                        </button>
                                    ))}
                                </div>
                                <a href="#contact" className="dawn-btn dawn-btn--solid" onClick={close}>
                                    Get in touch
                                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main>
                <section ref={heroRef} aria-labelledby="hero-title" className="dawn-hero">
                    <HeroScenes index={index} bandRef={bandRef} />
                    <button type="button" className="dawn-arrow dawn-arrow--prev" aria-label={`Previous scene: ${SCENES[(index + SCENES.length - 1) % SCENES.length].name}`} onClick={() => pick((index + SCENES.length - 1) % SCENES.length)}>
                        <Chevron />
                    </button>
                    <button type="button" className="dawn-arrow dawn-arrow--next" aria-label={`Next scene: ${SCENES[(index + 1) % SCENES.length].name}`} onClick={() => pick((index + 1) % SCENES.length)}>
                        <Chevron flip />
                    </button>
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
                        <div ref={introRef} className="dawn-glass dawn-intro" data-reveal="panel">
                            <a href="#contact" className="dawn-mono dawn-open"><span aria-hidden="true" />open to new opportunities<Icon.Arrow /></a>
                            <Scramble className="dawn-mono dawn-kicker" text="> software engineer · ts/sci" />
                            <h1 id="hero-title">Hi, I'm Gaven. <span>I build software.</span></h1>
                            <p className="dawn-lede">I'm a software engineer at BESPIN, working in Rust and C++. This is my portfolio: the projects I've built, from C++ engines to open-source network tools and web apps, and where I've worked.</p>
                            <div className="dawn-actions">
                                <a href="#work" className="dawn-btn dawn-btn--solid">See my projects<Icon.Down /></a>
                                <a href={GITHUB} className="dawn-btn dawn-btn--ghost" target="_blank" rel="noopener noreferrer"><Icon.Github />github.com/gavenrobertson</a>
                            </div>
                        </div>
                        <dl className="dawn-facts dawn-mono">
                            {FACTS.map(([k, v], i) => (
                                <div key={k} className="dawn-glass dawn-glow" style={{ '--i': i + 2 }} data-reveal="rise">
                                    <dt>{k}</dt>
                                    <dd>{v}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="work" data-reveal="line" aria-labelledby="work-title" className="dawn-wrap dawn-section">
                    <div className="dawn-head" data-reveal="rise">
                        <Scramble className="dawn-mono dawn-kicker" text="01 / selected work" />
                        <h2 id="work-title">What I'm building.</h2>
                    </div>
                    <div className="dawn-cards dawn-work">
                        {WORK.map((w, i) => <ProjectCard key={w.id} w={w} i={i} />)}
                    </div>
                    <div className="dawn-more" data-reveal="panel">
                        <h3 className="dawn-mono">more projects</h3>
                        <ul>
                            {MORE.map(([name, tech, text, href]) => (
                                <li key={name}>
                                    <span className="dawn-more-name">{href ? <a href={href} target="_blank" rel="noopener noreferrer">{name}</a> : name}</span>
                                    <span className="dawn-mono dawn-more-tech">{tech}</span>
                                    <span className="dawn-soft">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="experience" data-reveal="line" aria-labelledby="exp-title" className="dawn-wrap dawn-section">
                    <div className="dawn-glass dawn-panel dawn-exp dawn-glow" data-reveal="panel">
                        <div className="dawn-head">
                            <Scramble className="dawn-mono dawn-kicker" text="02 / experience" />
                            <h2 id="exp-title">Where I've worked.</h2>
                            <p className="dawn-soft">From help desk to Rust and C++, with frontend work and a studio of my own along the way.</p>
                        </div>
                        <ol ref={trailRef} className="dawn-timeline">
                            {EXPERIENCE.map(([when, role, text], i) => (
                                <li key={role} style={{ '--i': i + 2 }} data-reveal="rise">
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

                <section id="webfoot" data-reveal="line" aria-labelledby="webfoot-title" className="dawn-wrap dawn-section">
                    <div className="dawn-glass dawn-panel dawn-wf dawn-glow" data-reveal="panel">
                        <WebfootPond />
                        <div className="dawn-wf-body">
                            <Scramble className="dawn-mono dawn-kicker" text="03 / on the side" />
                            <h2 id="webfoot-title">Webfoot Software Studio.</h2>
                            <p className="dawn-wf-tag">Hand-built websites, on the side.</p>
                            <p className="dawn-soft">Webfoot is a small studio I run as a side business: websites for local businesses and organizations, from the first design through build and hosting. It keeps my design and full-stack skills sharp, but it's a hobby, not my career. Engineering is my full-time focus.</p>
                            <a href="https://webfootsoftware.com" className="dawn-btn dawn-btn--ghost" target="_blank" rel="noopener noreferrer">webfootsoftware.com <span aria-hidden="true">↗</span></a>
                        </div>
                    </div>
                </section>

                <section id="stack" data-reveal="line" aria-labelledby="stack-title" className="dawn-wrap dawn-section">
                    <div className="dawn-head" data-reveal="rise">
                        <Scramble className="dawn-mono dawn-kicker" text="04 / stack" />
                        <h2 id="stack-title">Tools of the trade.</h2>
                    </div>
                    <div className="dawn-kit">
                        <div>
                            <h3 className="dawn-mono dawn-label">languages</h3>
                            <ul className="dawn-tools">
                                {LANGUAGES.map((t, i) => <ToolTile key={t.id} t={t} i={i} />)}
                            </ul>
                            <h3 className="dawn-mono dawn-label">frameworks & platforms</h3>
                            <ul className="dawn-tools">
                                {PLATFORMS.map((t, i) => <ToolTile key={t.id} t={t} i={i} />)}
                            </ul>
                        </div>
                        <div>
                            <h3 className="dawn-mono dawn-label">practice</h3>
                            <dl className="dawn-rows" data-reveal="rise">
                                {PRACTICE.map(([k, v]) => <div key={k}><dt className="dawn-mono">{k}</dt><dd>{v}</dd></div>)}
                            </dl>
                            <h3 className="dawn-mono dawn-label">clearance & certs</h3>
                            <dl className="dawn-rows" data-reveal="rise">
                                {CERTS.map(([k, v]) => <div key={k}><dt className="dawn-mono">{k}</dt><dd>{v}</dd></div>)}
                            </dl>
                        </div>
                    </div>
                </section>

                <section id="contact" data-reveal="line" aria-labelledby="contact-title" className="dawn-wrap dawn-section">
                    <div className="dawn-glass dawn-panel dawn-contact dawn-glow" data-reveal="panel">
                        <div className="dawn-contact-main">
                            <Scramble className="dawn-mono dawn-kicker" text="05 / contact" />
                            <h2 id="contact-title">Open to new <span className="dawn-gradient">opportunities.</span></h2>
                            <p className="dawn-soft dawn-contact-lede">I'm open to full-time software engineering roles anywhere: remote, on-site in the Huntsville area, or wherever the right team is. I work mostly in C++ and Rust. Reach out and let's talk.</p>
                            <div className="dawn-actions">
                                <a href={`mailto:${EMAIL}`} className="dawn-btn dawn-btn--solid">Email me<Icon.Arrow /></a>
                            </div>
                        </div>
                        <ul className="dawn-channels">
                            {CHANNELS.map((c, i) => {
                                const Glyph = Icon[c.icon];
                                return (
                                    <li key={c.id} className="dawn-channel" style={{ '--i': i + 1 }} data-reveal="rise">
                                        <a href={c.href} {...(c.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                                            <span className="dawn-channel-icon"><Glyph /></span>
                                            <span className="dawn-channel-text">
                                                <span className="dawn-mono dawn-channel-label">{c.label}</span>
                                                <span className="dawn-channel-value">{c.id === 'email' ? <>{EMAIL.split('@')[0]}@<wbr />{EMAIL.split('@')[1]}</> : c.value}</span>
                                            </span>
                                            <span className="dawn-channel-go">{c.out ? <Icon.Out /> : <Icon.Arrow />}</span>
                                        </a>
                                        {c.id === 'email' && <CopyEmail />}
                                    </li>
                                );
                            })}
                        </ul>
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
