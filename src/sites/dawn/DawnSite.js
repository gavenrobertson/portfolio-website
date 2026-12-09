import * as alpineDawn from "ascii.rest/pieces/alpine-dawn";
import LitSite from "../lit/LitSite";
import { EMAIL, FACTS } from "../lit/content";
import AsciiScene from "./AsciiScene";
import "./dawn.scss";

// The scene sits in a band across the top of the hero. On wide screens the band is
// 2:1 and shows the whole piece; on narrow ones it crops in like a background photo,
// around --ax (how far across the piece to centre) and keeping the shoreline in view.
const W = 'max(100cqw, 200cqh)';
const COVER = {
    width: W,
    left: `clamp(calc(100cqw - ${W}), calc(50cqw - var(--ax) * ${W}), 0px)`,
    top: `clamp(calc(100cqh - 0.5 * ${W}), calc(62cqh - 0.29 * ${W}), 0px)`,
};

function DawnHero() {
    return (
        <section id="top" className="dawn-hero">
            <div className="dawn-scene" aria-hidden="false">
                <AsciiScene
                    piece={alpineDawn}
                    className="dawn-canvas"
                    style={COVER}
                    label="Animated ASCII art: snow peaks catching first light above a still, misty mountain lake"
                />
            </div>
            <div className="lit-wrap dawn-hero-in">
                <p className="lit-mono lit-kicker dawn-kicker" data-enter><span className="lit-live" aria-hidden="true" />Software engineer · Montgomery, Alabama</p>
                <a className="dawn-credit lit-mono" href="https://ascii.rest/alpine-dawn/" target="_blank" rel="noreferrer">alpine dawn · ascii.rest</a>
                <div className="dawn-copy" data-enter>
                    <h1 className="lit-disp lit-h1">Software engineer who ships <span className="lit-glow">web apps</span> and desktop tools end to end</h1>
                    <p className="lit-lede">I'm Gaven Robertson. I take software from the first sketch to production: front ends people enjoy using, offline-first desktop apps, and websites for small businesses through my studio, Webfoot.</p>
                    <div className="lit-actions">
                        <a className="lit-btn lit-btn--solid" href="#projects">See selected work</a>
                        <a className="lit-textlink lit-ul" href={`mailto:${EMAIL}`}>or email me</a>
                    </div>
                </div>
                <dl className="lit-facts dawn-facts" data-enter>
                    {FACTS.map(([k, v]) => (
                        <div key={k}><dt className="lit-mono">{k}</dt><dd>{v}</dd></div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

// Dawn: the Lit page repainted in the colors of first light, opening on the scene itself.
const PALETTE = {
    tints: ['255,200,135', '255,241,224', '255,228,94', '242,160,143', '128,144,196'],
    lime: '255,200,135',
};

export default function DawnSite() {
    return <LitSite variant="dawn" className="lit-site--dawn" hero={<DawnHero />} palette={PALETTE} accent={[255, 200, 135]} />;
}
