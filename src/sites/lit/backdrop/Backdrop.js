import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../shared/motion";
import Engine from "./engine";

// Clicks on controls and links belong to them, not to the background.
const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [data-no-backdrop]';

// A fixed canvas behind the page that draws the chosen background.
export default function Backdrop({ effect, palette }) {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.getContext) return undefined;
        const engine = new Engine(canvas, { effect, strength: 0.85, still: prefersReducedMotion(), ...palette });
        engineRef.current = engine;
        engine.start();

        const onMove = (e) => engine.move(e.clientX, e.clientY, e.pointerType === 'mouse');
        const onDown = (e) => {
            if (e.button !== 0 || (e.target.closest && e.target.closest(INTERACTIVE))) return;
            engine.click(e.clientX, e.clientY);
        };
        const onOut = (e) => { if (!e.relatedTarget) engine.leave(); };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown, { passive: true });
        document.addEventListener('pointerout', onOut);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onDown);
            document.removeEventListener('pointerout', onOut);
            engine.dispose();
            engineRef.current = null;
        };
        // The engine is created once; effect changes go through setEffect below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (engineRef.current) engineRef.current.setEffect(effect);
    }, [effect]);

    return <canvas ref={canvasRef} className="lit-backdrop" aria-hidden="true" />;
}
