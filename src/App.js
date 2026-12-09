import { lazy, Suspense, useCallback, useLayoutEffect, useState } from "react";
import { SITES, SITE_COMPONENTS, TIME_MACHINE, initialSite, rememberSite } from "./siteConfig";
import "./app.scss";

// Loaded after the page itself so three.js never blocks the first paint.
const TimeMachine = lazy(() => import("./portal/SitePortal"));

function App() {
    const [site, setSite] = useState(initialSite);
    const Site = SITE_COMPONENTS[site];

    // Site-wide styles (html/body) are keyed off this attribute.
    useLayoutEffect(() => {
        document.documentElement.dataset.site = SITES[site].theme;
    }, [site]);

    const goTo = useCallback((key) => {
        rememberSite(key);
        setSite(key);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, []);

    return (
        <>
            <Suspense fallback={<div className={`site-loading site-loading--${SITES[site].theme}`}/>}>
                <Site/>
            </Suspense>
            <Suspense fallback={null}>
                <TimeMachine
                    versions={TIME_MACHINE.includes(site) ? TIME_MACHINE : [site, ...TIME_MACHINE]}
                    current={site}
                    onTravel={goTo}
                />
            </Suspense>
        </>
    );
}

export default App;
