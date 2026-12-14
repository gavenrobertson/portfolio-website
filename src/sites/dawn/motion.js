import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Scroll motion for Dawn: which section is on screen (for the nav pill), how
// far down the page we are (for the dotted progress bar), and content that
// resolves out of dots as it scrolls into view. All of it stands down for
// visitors who prefer reduced motion.

export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The id of the section crossing the middle band of the window, or null.
export function useActiveSection(ids) {
    const [active, setActive] = useState(null);
    const key = ids.join(' ');
    useEffect(() => {
        if (!('IntersectionObserver' in window)) return undefined;
        const seen = new Map();
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
            const on = key.split(' ').find((id) => seen.get(id));
            setActive(on || null);
        }, { rootMargin: '-45% 0px -50% 0px' });
        key.split(' ').forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
        return () => io.disconnect();
    }, [key]);
    return active;
}

// Writes the scroll position (0 to 1) to --progress on the element.
export function useScrollProgress() {
    const ref = useRef(null);
    useEffect(() => {
        let raf = 0;
        const update = () => {
            raf = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            if (ref.current) ref.current.style.setProperty('--progress', p.toFixed(4));
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);
    return ref;
}

// Everything marked data-reveal inside the root waits, hidden, until it scrolls
// into view, then plays its entrance once (see .has-reveal in dawn.scss).
// Nothing is hidden until this runs, so the page reads fine without it.
export function useScrollReveal() {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const root = ref.current;
        if (!root || reducedMotion() || !('IntersectionObserver' in window)) return undefined;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                e.target.classList.add('is-in');
                io.unobserve(e.target);
            });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
        const done = (e) => {
            if (e.animationName === 'dawn-dots' && e.target.dataset.reveal === 'dots') e.target.classList.add('is-done');
        };
        root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
        root.addEventListener('animationend', done);
        root.classList.add('has-reveal');
        return () => { io.disconnect(); root.removeEventListener('animationend', done); root.classList.remove('has-reveal'); };
    }, []);
    return ref;
}

// True once the element has scrolled into view.
export function useInView(options = { rootMargin: '0px 0px -10% 0px' }) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || !('IntersectionObserver' in window)) { setInView(true); return undefined; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, options);
        io.observe(el);
        return () => io.disconnect();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return [ref, inView];
}

// Text that decodes from random glyphs, left to right, when it scrolls into
// view, like a line landing in a terminal. Screen readers get the plain text.
const GLYPHS = '!<>-_/[]{}=+*^?#░▒▓01';
export function Scramble({ text, className, ms = 650 }) {
    const [ref, inView] = useInView();
    const [shown, setShown] = useState(text);
    useEffect(() => {
        if (!inView || reducedMotion()) { setShown(text); return undefined; }
        let raf = 0;
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - start) / ms);
            const done = Math.floor(t * text.length);
            let s = text.slice(0, done);
            for (let i = done; i < text.length; i++) {
                s += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
            }
            setShown(s);
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [inView, text, ms]);
    return (
        <p ref={ref} className={className}>
            <span className="dawn-sr">{text}</span>
            <span aria-hidden="true">{shown}</span>
        </p>
    );
}

// The experience timeline's trail: a dotted rail through a node at each entry,
// filled down to the point that's 60% of the way down the window, so the line
// follows you through your career as you scroll. Entries the fill has reached
// light up. Writes --rail-top, --rail-len and --fill (px) on the list.
export function useTrail() {
    const ref = useRef(null);
    useEffect(() => {
        const ol = ref.current;
        if (!ol) return undefined;
        let raf = 0;
        const update = () => {
            raf = 0;
            const items = ol.children;
            if (!items.length) return;
            const ny = parseFloat(getComputedStyle(ol).getPropertyValue('--node-y')) || 36;
            const first = items[0].offsetTop + ny;
            const len = items[items.length - 1].offsetTop + ny - first;
            const reach = window.innerHeight * 0.6 - ol.getBoundingClientRect().top - first;
            const fill = Math.min(len, Math.max(0, reach));
            ol.style.setProperty('--rail-top', `${first}px`);
            ol.style.setProperty('--rail-len', `${len}px`);
            ol.style.setProperty('--fill', `${fill.toFixed(1)}px`);
            for (const li of items) li.classList.toggle('is-lit', li.offsetTop + ny - first <= fill + 1);
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        const ro = 'ResizeObserver' in window ? new ResizeObserver(onScroll) : null;
        if (ro) ro.observe(ol);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(raf);
            if (ro) ro.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);
    return ref;
}
