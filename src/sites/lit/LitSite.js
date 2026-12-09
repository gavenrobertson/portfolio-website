import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../shared/motion";
import { useActiveSection } from "../shared/ux";
import PointerLight from "./PointerLight";
import Backdrop from "./backdrop/Backdrop";
import BackdropPicker from "./backdrop/BackdropPicker";
import { savedBackground, saveBackground } from "./backdrop/backgrounds";
import { ICONS } from "./icons";
import {
    EMAIL, GITHUB, LINKEDIN, NAV, PROJECTS, CLIENTS, STATEMENT, KEYS, HOW, EXPERIENCE, EDUCATION, TOOLS, FACTS,
} from "./content";
import "./lit.scss";

const WORDS = STATEMENT.split(' ');

function BrandIcon({ name, decorative }) {
    const icon = ICONS[name];
    if (!icon) return null;
    return (
        <svg className="lit-ico" viewBox="0 0 24 24" {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': icon.title })}>
            <path fill={icon.color} d={icon.path} />
        </svg>
    );
}

function Nav({ active }) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <header className="lit-nav">
            <nav className="lit-wrap lit-nav-in" aria-label="Main">
                <a className="lit-brand" href="#top" onClick={() => setOpen(false)}>
                    <span className="lit-mark" aria-hidden="true">G</span>
                    <span>Gaven Robertson</span>
                </a>
                <div className={`lit-nav-links${open ? ' is-open' : ''}`} id="lit-menu">
                    {NAV.map((item) => (
                        <a
                            key={item.id}
                            className={`lit-nl${active === item.id ? ' is-active' : ''}`}
                            href={`#${item.id}`}
                            aria-current={active === item.id ? 'true' : undefined}
                            onClick={() => setOpen(false)}
                        >
                            {item.label}
                        </a>
                    ))}
                </div>
                <div className="lit-nav-end">
                    <a className="lit-btn lit-btn--solid lit-btn--sm" href={`mailto:${EMAIL}`}>Email me</a>
                    <button
                        type="button"
                        className="lit-menu-btn"
                        aria-expanded={open}
                        aria-controls="lit-menu"
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        onClick={() => setOpen((o) => !o)}
                    >
                        <span aria-hidden="true" />
                    </button>
                </div>
            </nav>
        </header>
    );
}

const NODE_ICONS = {
    cloud: <path d="M7 18a4 4 0 0 1-.6-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18Z" />,
    router: <><circle cx="12" cy="12" r="8" /><path d="M8 12h8M13 9l3 3-3 3" /></>,
    switch: <><rect x="3" y="7" width="18" height="10" rx="2" /><path d="M7 12h10" /></>,
    pc: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
    server: <><rect x="4" y="3" width="16" height="7" rx="1.5" /><rect x="4" y="14" width="16" height="7" rx="1.5" /></>,
    ap: <><path d="M5 10a10 10 0 0 1 14 0M8 13.5a5.5 5.5 0 0 1 8 0" /><circle cx="12" cy="17" r="1.2" /></>,
};

const NODES = [
    { x: 50, y: 8, icon: 'cloud', label: 'ISP' },
    { x: 50, y: 21, icon: 'router', label: 'R1 · Router', lit: true },
    { x: 25, y: 35, icon: 'switch', label: 'SW1 · VLAN 10', lit: true },
    { x: 75, y: 35, icon: 'switch', label: 'SW2 · VLAN 20', lit: true, sel: true },
    { x: 13, y: 51, icon: 'pc', label: 'PC-1' },
    { x: 36, y: 51, icon: 'pc', label: 'PC-2' },
    { x: 64, y: 51, icon: 'server', label: 'SRV-1' },
    { x: 87, y: 51, icon: 'ap', label: 'AP-1' },
];
const LINKS = ['M50 8 L50 21', 'M50 21 L25 35', 'M50 21 L75 35', 'M25 35 L13 51', 'M25 35 L36 51', 'M75 35 L64 51', 'M75 35 L87 51'];
const PULSES = [
    { dur: '2.8s', begin: '0s', path: 'M50 8 L50 21 L75 35 L64 51' },
    { dur: '3.2s', begin: '1s', path: 'M13 51 L25 35 L50 21 L50 8' },
    { dur: '2.6s', begin: '.5s', path: 'M87 51 L75 35 L50 21 L25 35 L36 51' },
];

// The hero shows real work: LineWise drawing a small office network, with traffic on the links.
function LineWiseFrame() {
    const [still] = useState(prefersReducedMotion);
    return (
        <div className="lit-frame" role="img" aria-label="LineWise showing an office network: an ISP, a router, two switches, two PCs, a server and an access point">
            <div className="lit-bar"><i /><i /><i /><span className="lit-mono">LineWise — office-network.lw</span></div>
            <div className="lit-stage">
                <svg className="lit-links" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                    <g stroke="rgba(255,255,255,.22)" strokeWidth="1.2" fill="none">
                        {LINKS.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
                    </g>
                    {!still && (
                        <g fill="#DAFA9C">
                            {PULSES.map((p) => (
                                <circle key={p.path} r=".7">
                                    <animateMotion dur={p.dur} begin={p.begin} repeatCount="indefinite" path={p.path} />
                                </circle>
                            ))}
                        </g>
                    )}
                </svg>
                {NODES.map((n) => (
                    <div key={n.label} className={`lit-node${n.sel ? ' is-sel' : ''}`} style={{ left: `${n.x}%`, top: `${(n.y / 60) * 100}%` }} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke={n.lit ? '#DAFA9C' : '#9A9A9A'} strokeWidth="1.8" strokeLinecap="round">{NODE_ICONS[n.icon]}</svg>
                        {n.label}
                    </div>
                ))}
            </div>
            <div className="lit-sbar lit-mono"><span>8 devices · 7 links</span><span>Saved · works offline</span></div>
        </div>
    );
}

function Hero() {
    return (
        <section id="top" className="lit-hero">
            <div className="lit-wrap lit-split">
                <div data-enter>
                    <p className="lit-mono lit-kicker"><span className="lit-live" aria-hidden="true" />Software engineer · Montgomery, Alabama</p>
                    <h1 className="lit-disp lit-h1">Software engineer who ships <span className="lit-glow">web apps</span> and desktop tools end to end</h1>
                    <p className="lit-lede">I'm Gaven Robertson. I take software from the first sketch to production: front ends people enjoy using, offline-first desktop apps, and websites for small businesses through my studio, Webfoot.</p>
                    <div className="lit-actions">
                        <a className="lit-btn lit-btn--solid" href="#projects">See selected work</a>
                        <a className="lit-textlink lit-ul" href={`mailto:${EMAIL}`}>or email me</a>
                    </div>
                    <dl className="lit-facts">
                        {FACTS.map(([k, v]) => (
                            <div key={k}><dt className="lit-mono">{k}</dt><dd>{v}</dd></div>
                        ))}
                    </dl>
                </div>
                <div data-enter>
                    <LineWiseFrame />
                </div>
            </div>
        </section>
    );
}

// Small app screens on the project cards. Each loops every 3.2 s.
function Fragment({ kind }) {
    if (kind === 'roster') {
        const rows = [['#C69B6D', 'Warrior', 'Tank', 60], ['#FFFFFF', 'Priest', 'Healer', 60], ['#3FC7EB', 'Mage', 'Damage', 58], ['#AAD372', 'Hunter', 'Damage', 60], ['#F48CBA', 'Paladin', 'Healer', 59]];
        return (
            <div className="lit-frag" aria-hidden="true">
                <div className="lit-row lit-row--head lit-mono"><span>Guild roster · Battle.net</span>
                    <span className="lit-sync"><svg className="lit-spin" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4" /></svg>Syncing</span>
                </div>
                {rows.map(([c, cls, role, lvl], i) => (
                    <div key={cls} className={`lit-row lit-row--roster${i === 1 ? ' lit-flash' : ''}`}>
                        <span className="lit-dot" style={{ background: c }} /><span>{cls}</span><span className="lit-pill">{role}</span><span className="lit-mono lit-muted">{lvl}</span>
                    </div>
                ))}
            </div>
        );
    }
    if (kind === 'router') {
        const rows = [['Hostname', 'R1'], ['Gi0/0', '10.0.10.1 /24'], ['Gi0/1', '10.0.20.1 /24'], ['Uplink', 'ISP · DHCP']];
        return (
            <div className="lit-frag lit-mono" aria-hidden="true">
                <div className="lit-row lit-row--head"><span>Properties · R1</span><span className="lit-pill lit-pill--accent">Router</span></div>
                {rows.map(([k, v], i) => (
                    <div key={k} className={`lit-row lit-row--kv${i === 1 ? ' lit-flash' : ''}`}><span className="lit-muted">{k}</span><span>{v}</span></div>
                ))}
                <div className="lit-row lit-row--kv"><span className="lit-muted">Export</span><span className="lit-pills"><span className="lit-pill">PNG</span><span className="lit-pill">SVG</span><span className="lit-pill">PDF</span></span></div>
            </div>
        );
    }
    if (kind === 'grocery') {
        const rows = [['Chicken thighs, 2 lb', '$7.18', 1], ['Jasmine rice', '$3.49', 2], ['Broccoli crowns', '$2.98', 3], ['Eggs, dozen', '$3.29', 0]];
        return (
            <div className="lit-frag" aria-hidden="true">
                <div className="lit-row lit-row--head lit-mono"><span>Grocery list · this week</span><span>4 meals</span></div>
                {rows.map(([item, price, t]) => (
                    <div key={item} className="lit-row lit-row--grocery">
                        <span className={`lit-check${t ? ` lit-tick lit-tick--${t}` : ''}`} /><span>{item}</span><span className="lit-mono lit-muted">{price}</span>
                    </div>
                ))}
                <div className="lit-row lit-row--total"><span>Estimated total</span><span className="lit-mono">$16.94</span></div>
            </div>
        );
    }
    return (
        <div className="lit-frag lit-chat" aria-hidden="true">
            <p className="lit-mono lit-muted">College of Business assistant</p>
            <div className="lit-bubble lit-bubble--me">Where do I find the advising page for my major?</div>
            <div className="lit-bubble">Here's the advising page for your major, plus how to book a meeting with an advisor.</div>
            <div className="lit-pills"><span className="lit-pill">Advising page</span><span className="lit-pill">Book a meeting</span></div>
            <div className="lit-bubble lit-typing"><i /><i /><i /></div>
        </div>
    );
}

function Projects() {
    return (
        <section id="projects" className="lit-screen lit-ruled">
            <div className="lit-wrap">
                <h2 className="lit-disp lit-h2">Selected work</h2>
                <p className="lit-lead">Four builds, each starting from a real problem: a live guild site, an offline desktop app, an AI meal planner and a university chatbot I worked on with a team of 11.</p>
                <div className="lit-cards">
                    {PROJECTS.map((p, i) => (
                        <a key={p.name} className="lit-card" href={p.url} target="_blank" rel="noreferrer">
                            {p.frag && <Fragment kind={p.frag} />}
                            <div className="lit-card-body">
                                <div className="lit-card-head"><h3><span className="lit-mono lit-num" aria-hidden="true">0{i + 1}</span>{p.name}</h3><span className="lit-mono lit-muted">{p.status ? `${p.status} · ` : ''}{p.year}</span></div>
                                <dl className="lit-pr">
                                    <div><dt className="lit-mono">Problem</dt><dd>{p.problem}</dd></div>
                                    {p.did && <div><dt className="lit-mono">Built</dt><dd>{p.did}</dd></div>}
                                    {p.result && <div><dt className="lit-mono lit-accent">Result</dt><dd>{p.result}</dd></div>}
                                </dl>
                                <div className="lit-card-foot">
                                    <span className="lit-icons">{p.icons.map((i) => <BrandIcon key={i} name={i} />)}</span>
                                    <span className="lit-ul lit-accent">{p.cta} <span aria-hidden="true">↗</span></span>
                                </div>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Duck() {
    return (
        <svg className="lit-duck" viewBox="0 0 64 64" role="img" aria-label="The Webfoot duck">
            <path d="M6 30 C10 34 14 35 20 35 L40 35 C50 35 56 40 56 46 C56 53 49 57 40 57 L22 57 C13 57 7 51 7 42 C7 37 6 33 6 30 Z" fill="#0C0B06" stroke="#FFE45E" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M22 43 C28 47 36 47 42 42" fill="none" stroke="#FFE45E" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="40" cy="24" r="12" fill="#0C0B06" stroke="#FFE45E" strokeWidth="1.5" />
            <path d="M50 21.5 C56 20.5 61.5 22.5 61.5 25.5 C61.5 28.5 56 29.5 50 28.5 Z" fill="#0C0B06" stroke="#FF8A3D" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="43.5" cy="21" r="1.8" fill="#FFE45E" />
        </svg>
    );
}

function Webfoot() {
    return (
        <section id="webfoot" className="lit-screen lit-wf" data-pond>
            <div className="lit-wrap lit-split">
                <div className="lit-pond">
                    <span className="lit-rip" aria-hidden="true" /><span className="lit-rip lit-rip--b" aria-hidden="true" /><span className="lit-rip lit-rip--c" aria-hidden="true" />
                    <Duck />
                </div>
                <div>
                    <p className="lit-mono lit-wf-kicker">My studio · Montgomery, Alabama</p>
                    <h2 className="lit-disp lit-h2 lit-wf-title">Webfoot Software Studio</h2>
                    <p className="lit-wf-tag">Hand-built websites for people doing good work.</p>
                    <p className="lit-wf-text">Webfoot is my one-person studio. I design and build custom websites, web apps and tools for small businesses, churches and nonprofits all over the USA.</p>
                    <div className="lit-clients">
                        {CLIENTS.map((c) => (
                            <a key={c.name} className="lit-client" href={c.url} target="_blank" rel="noreferrer">
                                <span>
                                    <span className="lit-client-name">{c.name}</span>
                                    <span className="lit-mono lit-client-meta">{c.place} · {c.text}</span>
                                </span>
                                <span className="lit-client-arr" aria-hidden="true">↗</span>
                            </a>
                        ))}
                    </div>
                    <a className="lit-btn lit-btn--duck" href="https://webfootsoftware.com" target="_blank" rel="noreferrer">Visit webfootsoftware.com</a>
                </div>
            </div>
        </section>
    );
}

// The About statement: its words light up, in order, as the section scrolls up the screen.
function Statement() {
    const ref = useRef(null);
    const [lit, setLit] = useState(() => (prefersReducedMotion() ? WORDS.length : 0));

    useEffect(() => {
        if (prefersReducedMotion()) return undefined;
        let raf = 0;
        const measure = () => {
            raf = 0;
            const el = ref.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height * 0.8)));
            setLit(Math.round(p * WORDS.length));
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
        measure();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <section id="about" className="lit-screen lit-statement" ref={ref}>
            <div className="lit-wrap">
                <h2 className="lit-mono lit-label">About me</h2>
                <p className="lit-disp lit-words">
                    {WORDS.map((w, i) => (
                        <span key={i} className={`lit-w${KEYS.has(w) ? ' is-key' : ''}${i < lit ? ' is-on' : ''}`}>{w} </span>
                    ))}
                </p>
            </div>
        </section>
    );
}

function Details() {
    return (
        <section className="lit-screen lit-ruled">
            <div className="lit-wrap">
                <h2 className="lit-disp lit-h2 lit-h2--sm">How I work, and what with</h2>
                <ol className="lit-how">
                    {HOW.map((h, i) => (
                        <li key={h.t}><span className="lit-mono lit-accent">0{i + 1}</span><h3>{h.t}</h3><p>{h.b}</p></li>
                    ))}
                </ol>
                <div className="lit-cols">
                    <div>
                        <h3 className="lit-mono lit-label">Experience</h3>
                        <dl className="lit-list">
                            {EXPERIENCE.map((x) => (
                                <div key={x.role + x.when} className="lit-xp"><dt className="lit-mono lit-muted">{x.when}</dt><dd><b>{x.role}</b>, {x.where}</dd></div>
                            ))}
                        </dl>
                    </div>
                    <div>
                        <h3 className="lit-mono lit-label">Education and clearance</h3>
                        <dl className="lit-list">
                            {EDUCATION.map((x) => (
                                <div key={x.role} className="lit-xp"><dt className="lit-mono lit-muted">{x.when}</dt><dd><b>{x.role}</b>, {x.where}</dd></div>
                            ))}
                        </dl>
                    </div>
                    <div>
                        <h3 className="lit-mono lit-label">Tools I use</h3>
                        <ul className="lit-tools">
                            {TOOLS.map(([icon, label]) => (
                                <li key={icon} className="lit-tool"><BrandIcon name={icon} decorative />{label}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}

const clockFormat = (() => {
    try {
        return new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
    } catch (e) {
        return null;
    }
})();

function useMontgomeryTime() {
    const read = () => (clockFormat ? clockFormat.format(new Date()) : null);
    const [time, setTime] = useState(read);
    useEffect(() => {
        const id = setInterval(() => setTime(read()), 20000);
        return () => clearInterval(id);
    }, []);
    return time;
}

function Contact() {
    const time = useMontgomeryTime();
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return undefined;
        const id = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(id);
    }, [copied]);
    const copy = () => {
        const done = () => setCopied(true);
        try {
            navigator.clipboard.writeText(EMAIL).then(done, () => {});
        } catch (e) { /* no clipboard: the address is right there to select */ }
    };
    return (
        <section id="contact" className="lit-screen lit-ruled lit-contact">
            <div className="lit-wrap">
                <h2 className="lit-disp lit-h-close">Email me about a job or a <span className="lit-glow">website</span></h2>
                <a className="lit-mail lit-ul" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                {time && <p className="lit-mono lit-muted lit-time">It's {time} in Montgomery right now.</p>}
                <p className="lit-sr" role="status">{copied ? 'Email address copied' : ''}</p>
                <div className="lit-actions">
                    <a className="lit-btn lit-btn--solid" href={`mailto:${EMAIL}`}>Email me</a>
                    <button type="button" className={`lit-btn lit-btn--ghost${copied ? ' is-done' : ''}`} onClick={copy}>
                        <svg className="lit-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {copied ? <path d="M5 12.5 10 17 19 7" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></>}
                        </svg>
                        {copied ? 'Copied' : 'Copy email'}
                    </button>
                    <a className="lit-btn lit-btn--ghost" href={GITHUB} target="_blank" rel="noreferrer"><BrandIcon name="github" decorative />See my GitHub</a>
                    <a className="lit-btn lit-btn--ghost" href={LINKEDIN} target="_blank" rel="noreferrer">See my LinkedIn</a>
                </div>
            </div>
        </section>
    );
}

// Card borders light up on the side nearest the mouse.
function useLitCards(rootRef) {
    useEffect(() => {
        const root = rootRef.current;
        if (!root || prefersReducedMotion()) return undefined;
        let raf = 0;
        let x = 0;
        let y = 0;
        const paint = () => {
            raf = 0;
            root.querySelectorAll('.lit-card').forEach((card) => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--x', `${x - r.left}px`);
                card.style.setProperty('--y', `${y - r.top}px`);
            });
        };
        const onMove = (e) => {
            if (e.pointerType !== 'mouse') return;
            x = e.clientX;
            y = e.clientY;
            if (!raf) raf = requestAnimationFrame(paint);
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('scroll', onScroll);
            cancelAnimationFrame(raf);
        };
    }, [rootRef]);
}

// variant names the design (it keys the saved background); hero, className and palette let
// another design reuse this page with its own opening screen and colors (see src/sites/dawn).
export default function LitSite({ variant = 'lit', hero = <Hero />, className = '', palette, accent }) {
    const rootRef = useRef(null);
    const active = useActiveSection(['top', ...NAV.map((n) => n.id)]);
    const [background, setBackground] = useState(() => savedBackground(variant));
    useLitCards(rootRef);

    const chooseBackground = (key) => {
        setBackground(key);
        saveBackground(variant, key);
    };

    return (
        <div className={`lit-site ${className}`.trim()} ref={rootRef}>
            {background !== 'off' && <Backdrop effect={background} palette={palette} />}
            <a className="lit-skip" href="#lit-main">Skip to content</a>
            <Nav active={active} />
            <main id="lit-main">
                {hero}
                <Projects />
                <Webfoot />
                <Statement />
                <Details />
                <Contact />
            </main>
            <footer className="lit-footer">
                <div className="lit-wrap lit-footer-in">
                    <span>© {new Date().getFullYear()} Gaven Robertson · Montgomery, Alabama</span>
                    <span className="lit-footer-links">
                        <a className="lit-ul" href={`mailto:${EMAIL}`}>Email</a>
                        <a className="lit-ul" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
                        <a className="lit-ul" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
                        <a className="lit-ul" href="#top">Back to top</a>
                    </span>
                </div>
            </footer>
            <PointerLight quiet={background !== 'off'} accent={accent} />
            <BackdropPicker value={background} onChange={chooseBackground} />
        </div>
    );
}
