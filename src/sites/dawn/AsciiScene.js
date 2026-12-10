import { useEffect, useRef } from "react";
import { mount } from "ascii.rest";

// Plays an ascii.rest piece (MIT, by @bas3line, https://ascii.rest) on a canvas.
// Pass the piece itself, or `load` to fetch it as its own chunk after the page is up.
// mount() sizes the canvas from its width, pauses it off screen and in hidden tabs,
// and holds it still for visitors who prefer reduced motion.
export default function AsciiScene({ piece, load, label, className, style }) {
    const ref = useRef(null);
    useEffect(() => {
        let stop;
        let gone = false;
        const start = (p) => {
            if (gone || !ref.current) return;
            try {
                stop = mount(ref.current, p);
            } catch (e) {
                // no canvas support: the band keeps its painted ground
            }
        };
        if (piece) start(piece);
        else if (load) load().then(start, () => {});
        return () => {
            gone = true;
            if (stop) stop();
        };
    }, [piece, load]);
    return <canvas ref={ref} className={className} style={style} role="img" aria-label={label} />;
}
