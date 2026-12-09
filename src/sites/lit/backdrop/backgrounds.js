// The backgrounds offered by the picker, in order. 'off' turns the canvas off entirely.
export const BACKGROUNDS = [
    { key: 'jellyfish', group: 'ASCII', label: 'Jellyfish', hint: 'Drift away from your cursor' },
    { key: 'pond', group: 'ASCII', label: 'Duck pond', hint: 'Click and the duck paddles over' },
    { key: 'contours', group: 'ASCII', label: 'Contours', hint: 'A map that bends around you' },
    { key: 'dots', group: 'Computer', label: 'Dot grid', hint: 'Packets running a grid' },
    { key: 'network', group: 'Computer', label: 'Network', hint: 'Nodes that reach for you' },
    { key: 'circuit', group: 'Computer', label: 'Circuit', hint: 'Traces that light up' },
    { key: 'off', group: null, label: 'Off', hint: 'Plain background' },
];

// Each design remembers its own pick; this is what a first visit gets.
export const DEFAULT_BACKGROUND = { lit: 'jellyfish', dawn: 'contours' };
const keyFor = (variant) => `${variant}-background`;
const fallback = (variant) => DEFAULT_BACKGROUND[variant] || 'jellyfish';

export function savedBackground(variant) {
    try {
        const v = window.localStorage.getItem(keyFor(variant));
        if (v && BACKGROUNDS.some((b) => b.key === v)) return v;
    } catch (e) { /* storage unavailable */ }
    return fallback(variant);
}

export function saveBackground(variant, key) {
    try {
        if (key === fallback(variant)) window.localStorage.removeItem(keyFor(variant));
        else window.localStorage.setItem(keyFor(variant), key);
    } catch (e) { /* storage unavailable */ }
}
