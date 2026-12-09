import { useEffect, useRef } from "react";
import { mount } from "ascii.rest";

// Plays an ascii.rest piece (MIT, by @bas3line, https://ascii.rest) on a canvas.
// mount() sizes the canvas from its width, pauses it off screen and in hidden tabs,
// and holds it still for visitors who prefer reduced motion.
export default function AsciiScene({ piece, label, className, style }) {
    const ref = useRef(null);
    useEffect(() => {
        if (!ref.current) return undefined;
        try {
            return mount(ref.current, piece);
        } catch (e) {
            return undefined; // no canvas support: the hero keeps its painted ground
        }
    }, [piece]);
    return <canvas ref={ref} className={className} style={style} role="img" aria-label={label} />;
}
