import { useEffect, useRef } from "react";
import { mount } from "ascii.rest";

// Plays an ascii.rest piece (MIT, by @bas3line, https://ascii.rest) on a canvas.
// Pass the piece itself, or `load` to fetch it as its own chunk after the page is up.
// onReady fires once the first frame is on the canvas, so it can be faded in.
// mount() sizes the canvas from its width, pauses it off screen and in hidden tabs,
// and holds it still for visitors who prefer reduced motion.
export default function AsciiScene({ piece, load, onReady, label, className, style }) {
    const ref = useRef(null);
    const readyRef = useRef(onReady);
    readyRef.current = onReady;

    useEffect(() => {
        let stop;
        let frame;
        let gone = false;
        const start = (p) => {
            if (gone || !ref.current) return;
            try {
                stop = mount(ref.current, p);
            } catch (e) {
                return; // no canvas support: the band keeps its painted ground
            }
            frame = requestAnimationFrame(() => {
                frame = requestAnimationFrame(() => { if (!gone && readyRef.current) readyRef.current(); });
            });
        };
        if (piece) start(piece);
        else if (load) load().then(start, () => {});
        return () => {
            gone = true;
            cancelAnimationFrame(frame);
            if (stop) stop();
        };
    }, [piece, load]);

    return <canvas ref={ref} className={className} style={style} role="img" aria-label={label} />;
}
