// Copy for the Lit design. Project names, links and years come from the shared project list.
import projects from "../retro/projects";
import { STUDIO } from "../workstation/content";

export const EMAIL = 'gaven.robertson@gmail.com';
export const GITHUB = 'https://github.com/gavenrobertson';
export const LINKEDIN = 'https://www.linkedin.com/in/gaven-robertson-b20887232';

export const NAV = [
    { id: 'projects', label: 'Projects' },
    { id: 'webfoot', label: 'Webfoot' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
];

// Lit-only details for each shared project, matched by name.
const EXTRA = {
    'Dragon Warriors': {
        status: 'Live',
        problem: 'A guild needed one home for its members and an up-to-date roster.',
        did: 'Built it end to end in Next.js and TypeScript on Cloudflare D1, with Battle.net sign-in and roster sync.',
        result: 'Live at dragonwarriors.app. Members sign in once and the roster keeps itself current.',
        cta: 'Visit dragonwarriors.app', icons: ['nextdotjs', 'typescript', 'cloudflare'], frag: 'roster',
    },
    'LineWise': {
        status: 'Open source',
        problem: 'Drawing Cisco-style network diagrams usually means a paid tool or a browser tab.',
        did: 'Designed and built a Tauri desktop app in React and TypeScript that draws, labels and exports diagrams.',
        result: 'Free, open source and fully offline, with a download page anyone can use.',
        cta: 'Get LineWise', icons: ['tauri', 'react', 'typescript'], frag: 'router',
    },
    'Meal at a Glance': {
        status: 'Code on GitHub',
        problem: 'Planning a week of meals rarely tells you what the shopping will cost.',
        did: 'A React front end and a Hono API that use the Claude API to plan meals and build the list.',
        result: 'Pick your meals and get one grocery list with an estimated total before you shop.',
        cta: 'See the code', icons: ['react', 'hono', 'claude'], frag: 'grocery',
    },
    'COB AI Chatbot': {
        status: 'Team of 11',
        problem: "Oregon State's College of Business wanted students to get answers without digging through pages.",
        did: 'Built the chat interface and its design and style system in React, Vite and Tailwind.',
        result: 'Shipped as one of 11 engineers on the team.',
        cta: 'See the code', icons: ['react', 'vite', 'tailwindcss'], frag: 'chat',
    },
};

export const PROJECTS = projects.map((p) => ({
    ...p,
    status: '',
    problem: p.blurb,
    did: '',
    result: '',
    cta: 'See the project',
    icons: [],
    frag: null,
    ...EXTRA[p.name],
}));

export const CLIENTS = STUDIO.sites;

// The About statement, lit word by word as it scrolls past. Words in KEYS glow.
export const STATEMENT = "I'm Gaven, a software engineer from Oregon who now lives in Montgomery, Alabama. By day I work at BESPIN, writing software that supports AFSOC. On the side I run Webfoot and build websites for churches and small businesses. I'm also working on my master's in Computer Science at Arizona State.";
export const KEYS = new Set(['Montgomery,', 'Alabama.', 'BESPIN,', 'AFSOC.', 'Webfoot', 'Arizona', 'State.']);

// How I work: three habits, in plain words.
export const HOW = [
    { t: 'Understand the problem first', b: 'I find out what people actually need before I write a line of code.' },
    { t: 'Keep the code calm', b: 'Clean, readable code that stays fast as the project grows.' },
    { t: 'Finish the details', b: 'Empty states, loading states and edge cases handled, so nobody has to think about them.' },
];

export const EXPERIENCE = [
    { when: '2025 – now', role: 'Software Engineer', where: 'BESPIN · AFSOC Special Warfare Operations Integrator' },
    { when: 'Now', role: 'Founder', where: 'Webfoot Software Studio' },
    { when: '2024', role: 'Frontend Developer', where: 'Oregon State · COB chatbot, team of 11' },
    { when: '2023', role: 'Frontend Developer', where: 'Siten JSC · Hanoi, Vietnam' },
    { when: '2021 – 2025', role: 'IT Support', where: 'Oregon State · 45,000+ students and staff' },
];

// The short facts strip under the hero.
export const FACTS = [
    ['Now', 'Software Engineer, BESPIN'],
    ['Studio', 'Webfoot Software Studio'],
    ['Studying', 'M.S. Computer Science, ASU'],
    ['Clearance', 'TS/SCI · CJIS certified'],
];

export const EDUCATION = [
    { when: '2026 – 2028', role: 'M.S. Computer Science', where: 'Arizona State, in progress' },
    { when: '2019 – 2024', role: 'B.S. Computer Science', where: 'Oregon State' },
    { when: 'Clearance', role: 'TS/SCI', where: 'CJIS certified' },
];

export const TOOLS = [
    ['cplusplus', 'C++'], ['python', 'Python'], ['typescript', 'TypeScript'], ['react', 'React'],
    ['nextdotjs', 'Next.js'], ['tauri', 'Tauri'], ['threedotjs', 'three.js'], ['cloudflare', 'Cloudflare'],
    ['docker', 'Docker'], ['tailwindcss', 'Tailwind'],
];
