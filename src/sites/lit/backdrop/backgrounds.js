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

export const DEFAULT_BACKGROUND = 'jellyfish';
const KEY = 'lit-background';

export function savedBackground() {
    try {
        const v = window.localStorage.getItem(KEY);
        if (v && BACKGROUNDS.some((b) => b.key === v)) return v;
    } catch (e) { /* storage unavailable */ }
    return DEFAULT_BACKGROUND;
}

export function saveBackground(key) {
    try {
        if (key === DEFAULT_BACKGROUND) window.localStorage.removeItem(KEY);
        else window.localStorage.setItem(KEY, key);
    } catch (e) { /* storage unavailable */ }
}
