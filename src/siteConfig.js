import { lazy } from "react";

// Every version of the site lives under src/sites/. Each one is code-split, so
// visitors only download the site they are looking at.
export const SITES = {
    dawn: {
        label: 'Dawn',
        blurb: 'Mountains at first light',
        theme: 'dawn',
        swatch: ['#090C18', '#F5BCAA', '#FFC887'],
        load: () => import('./sites/dawn/DawnSite'),
    },
    lit: {
        label: 'Lit',
        blurb: 'Dark, clean, lime glow',
        theme: 'lit',
        swatch: ['#0F0F0F', '#DAFA9C', '#FFE45E'],
        load: () => import('./sites/lit/LitSite'),
    },
    workstation: {
        label: 'Workstation',
        blurb: 'Build a PC in 3D',
        theme: 'retro',
        swatch: ['#0B0B0D', '#B4F25A', '#E9E2CC'],
        load: () => import('./sites/workstation/WorkstationSite'),
    },
    toybox: {
        label: 'Cartoon',
        blurb: 'Bright, playful, isometric',
        theme: 'toybox',
        swatch: ['#CFEFFF', '#FF9F1C', '#1E2A4A'],
        load: () => import('./sites/toybox/ToyboxSite'),
    },
    gavennet: {
        label: 'GavenNET Lab',
        blurb: 'Network rack, built in 3D',
        theme: 'retro',
        swatch: ['#0B0B0D', '#5FD3FF', '#B4F25A'],
        load: () => import('./sites/gavennet/GavenNetSite'),
    },
    classic: {
        label: 'Classic site',
        blurb: 'My original portfolio',
        theme: 'classic',
        swatch: ['#0B0B0D', '#B4F25A', '#2E8BA8'],
        load: () => import('./sites/classic/ClassicSite'),
    },
};

// The design visitors land on the first time.
// Any site can also be previewed with ?site=<key>, e.g. ?site=gavennet.
export const PRIMARY_SITE = 'dawn';

// Versions offered by the time machine (bottom-right), in the order they fan out.
// The others ('lit', 'toybox', 'gavennet') stay reachable with ?site=<key>.
export const TIME_MACHINE = ['dawn', 'workstation', 'classic'];

export const SITE_COMPONENTS = Object.fromEntries(
    Object.entries(SITES).map(([key, site]) => [key, lazy(site.load)])
);

const SITE_KEY = 'gaven-site';

function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
}

export function initialSite() {
    const requested = new URLSearchParams(window.location.search).get('site');
    if (requested && SITES[requested]) return requested;
    const stored = read(SITE_KEY);
    // A remembered site that's no longer in the time machine falls back to the default.
    return stored && SITES[stored] && TIME_MACHINE.includes(stored) ? stored : PRIMARY_SITE;
}

// Remember where the visitor is, and drop any ?site= / #hash so a reload lands on
// the site they're looking at, from the top.
export function rememberSite(key) {
    try {
        if (key === PRIMARY_SITE) window.localStorage.removeItem(SITE_KEY);
        else window.localStorage.setItem(SITE_KEY, key);
        window.localStorage.removeItem('gaven-scheme'); // left over from the old Style menu
    } catch (e) { /* storage unavailable */ }
    const url = new URL(window.location.href);
    url.searchParams.delete('site');
    url.hash = '';
    window.history.replaceState(null, '', url.pathname + url.search);
}
