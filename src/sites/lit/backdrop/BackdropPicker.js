import { useEffect, useRef, useState } from "react";
import { BACKGROUNDS } from "./backgrounds";

const ICONS = {
    jellyfish: <><path d="M5 12a7 7 0 0 1 14 0Z" /><path d="M8 12v3c0 1.5-1 2.5-1 4M12 12v7M16 12v3c0 1.5 1 2.5 1 4" /></>,
    pond: <><path d="M3 18c2 0 2-1.5 4.5-1.5S10 18 12 18s2-1.5 4.5-1.5S19 18 21 18" /><path d="M7 13h7a3 3 0 0 0 3-3V9a3 3 0 0 0-6 0v1H7Z" /></>,
    contours: <><path d="M4 16c3-6 6 2 9-4s5-2 7-4" /><path d="M4 20c3-5 7 1 10-3s4-1 6-3" /><path d="M4 11c2-5 5-1 7-4s4-2 6-3" /></>,
    dots: <><circle cx="6" cy="6" r="1" /><circle cx="12" cy="6" r="1" /><circle cx="18" cy="6" r="1" /><circle cx="6" cy="12" r="1" /><circle cx="12" cy="12" r="2.2" /><circle cx="18" cy="12" r="1" /><circle cx="6" cy="18" r="1" /><circle cx="12" cy="18" r="1" /><circle cx="18" cy="18" r="1" /></>,
    network: <><circle cx="6" cy="7" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="12" cy="17" r="2" /><path d="M8 7.5 16 6.5M7 9l4 6.5M17 8l-4 7.5" /></>,
    circuit: <><path d="M3 8h6l3 3h9M3 16h4l3-3" /><circle cx="21" cy="11" r="0.6" /><circle cx="10.5" cy="13" r="1.2" /></>,
    off: <><circle cx="12" cy="12" r="8" /><path d="M6.5 17.5 17.5 6.5" /></>,
};

function Icon({ name }) {
    return (
        <svg className="lit-bgp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[name]}
        </svg>
    );
}

// Bottom-left button that opens a small panel of backgrounds.
export default function BackdropPicker({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    const current = BACKGROUNDS.find((b) => b.key === value) || BACKGROUNDS[0];

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
                if (buttonRef.current) buttonRef.current.focus();
            }
        };
        const onDown = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDown);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onDown);
        };
    }, [open]);

    const groups = [...new Set(BACKGROUNDS.map((b) => b.group))];

    return (
        <div className={`lit-bgp${open ? ' is-open' : ''}`} ref={rootRef} data-no-backdrop>
            <div className="lit-bgp-panel" id="lit-bgp-panel" hidden={!open}>
                {groups.map((g) => (
                    <div key={g || 'none'} className="lit-bgp-group" role="group" aria-label={g ? `${g} backgrounds` : 'No background'}>
                        {g && <p className="lit-bgp-label" aria-hidden="true">{g}</p>}
                        {BACKGROUNDS.filter((b) => b.group === g).map((b) => (
                            <button
                                key={b.key}
                                type="button"
                                className={`lit-bgp-opt${b.key === value ? ' is-on' : ''}`}
                                aria-pressed={b.key === value}
                                onClick={() => onChange(b.key)}
                            >
                                <Icon name={b.key} />
                                <span className="lit-bgp-text">
                                    <span className="lit-bgp-name">{b.label}</span>
                                    <span className="lit-bgp-hint">{b.hint}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                ))}
            </div>
            <button
                ref={buttonRef}
                type="button"
                className="lit-bgp-btn"
                aria-expanded={open}
                aria-controls="lit-bgp-panel"
                onClick={() => setOpen((o) => !o)}
            >
                <Icon name={current.key} />
                <span className="lit-bgp-btn-text">Background<span className="lit-bgp-now">{current.label}</span></span>
            </button>
        </div>
    );
}
