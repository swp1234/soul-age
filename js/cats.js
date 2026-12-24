// One cat per soul age, drawn in the two-ink linocut style of /portal/img/domains/fortune.
window.SOUL_CATS = (() => {
    'use strict';
    const C = '#F2E8D0', G = '#D9A941', R = '#B9563A', K = '#1C1020', N = '#2B1420';
    const star = (x, y, s) => `<path d="M${x} ${y - s}l${s * .28} ${s * .72} ${s * .72} ${s * .28}-${s * .72} ${s * .28}-${s * .28} ${s * .72}-${s * .28}-${s * .72}-${s * .72}-${s * .28} ${s * .72}-${s * .28}z" fill="${G}"/>`;
    // Head centred on 0,0, about 60 wide.
    const EYES = {
        wide: `<circle cx="-12" cy="0" r="6.5" fill="${K}"/><circle cx="12" cy="0" r="6.5" fill="${K}"/><circle cx="-10" cy="-2" r="2.2" fill="${C}"/><circle cx="14" cy="-2" r="2.2" fill="${C}"/>`,
        keen: `<path d="M-20-5l14 4c-2 7-12 7-14-4zM20-5l-14 4c2 7 12 7 14-4z" fill="${K}"/>`,
        soft: `<path d="M-19 0c3-6 11-6 14 0M5 0c3-6 11-6 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
        shut: `<path d="M-19-2c3 6 11 6 14 0M5-2c3 6 11 6 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
        lens: `<g fill="none" stroke="${K}" stroke-width="2.6"><circle cx="-12" cy="0" r="9"/><circle cx="12" cy="0" r="9"/><path d="M-3 0h6"/></g><circle cx="-12" cy="1" r="3" fill="${K}"/><circle cx="12" cy="1" r="3" fill="${K}"/>`
    };
    const head = eyes => `<path d="M-30 6c-4-16-3-28 0-42l17 13c8-3 18-3 26 0l17-13c3 14 4 26 0 42-4 15-15 21-30 21S-26 21-30 6z" fill="${C}"/><path d="M-26-25l9 7M26-25l-9 7" stroke="${R}" stroke-width="4" stroke-linecap="round"/>${EYES[eyes]}<path d="M-4 9h8l-4 5z" fill="${R}"/><path d="M0 14c-2 5-7 5-9 2M0 14c2 5 7 5 9 2M-25 9l-15-4M-25 13l-14 4M25 9l15-4M25 13l14 4" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`;
    const FACES = {
        infant: head('wide'),
        young: head('keen') + `<path d="M-27-16c16-7 38-7 54 0l-1 8c-15-6-37-6-52 0z" fill="${R}"/><path d="M27-14l14-5-4 9 7 5z" fill="${R}"/>`,
        mature: head('soft') + `<path d="M15-26c4-10 13-12 20-10-2 9-9 14-20 10zM15-26c-2-8 2-14 8-17 4 7 1 14-8 17z" fill="#6F9A62"/>`,
        old: head('lens') + `<path d="M-13 20c2 12 6 20 13 27 7-7 11-15 13-27-8 5-18 5-26 0z" fill="${G}"/><path d="M-5 26l3 11M5 26l-3 11" stroke="${K}" stroke-width="2"/>`,
        transcendent: head('shut') + star(0, -15, 9)
    };
    const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
    const body = `<path d="M-34 74C-44 40-34 16-14 4h28c20 12 30 36 20 70z" fill="${C}"/>`;
    const tail = `<path d="M30 68c30 0 38-24 26-37-9-9-21 1-14 11" fill="none" stroke="${C}" stroke-width="10" stroke-linecap="round"/>`;
    const SCENES = {
        infant: `<circle cx="120" cy="150" r="78" fill="${G}"/><g stroke="${G}" stroke-width="4" stroke-linecap="round"><path d="M120 60V44M75 72l-9-14M165 72l9-14M42 104l-15-8M198 104l15-8"/></g>
            ${at(120, 92, 1.12, FACES.infant)}<path d="M76 116l10 9 11-9 11 9 12-9 12 9 11-9 11 9 10-9c6 34-10 54-44 54s-50-20-44-54z" fill="${R}"/><path d="M88 140l5 6M108 134l4 8M134 142l-5 7M150 132l-4 7M120 154l-3 6" stroke="${N}" stroke-width="3" stroke-linecap="round"/>
            <path d="M92 118c-3-9 10-12 13-3v6zM148 118c3-9-10-12-13-3v6z" fill="${C}"/><path d="M196 66c-9-14-20-3-9 4-8 9 5 14 9 1 4 13 17 8 9-1 11-7 0-18-9-4z" fill="${C}"/>`,
        young: `<path d="M20 160L92 96l22 18 30-22 78 68z" fill="${R}"/><path d="M92 96l-14 13 10-1 6 7 8-6 12 5zM144 92l-14 11 10 2 8-5 14 8z" fill="${C}"/>
            <path d="M182 118V26" stroke="${G}" stroke-width="5" stroke-linecap="round"/><path d="M184 28c14-8 24 8 40 0v30c-16 8-26-8-40 0z" fill="${G}"/>
            <path d="M160 84l22-8" stroke="${C}" stroke-width="12" stroke-linecap="round"/>${at(130, 82, 1, body + tail.replace('30 68', '-30 68').replace('c30 0 38-24 26-37-9-9-21 1-14 11', 'c-30 0-38-24-26-37 9-9 21 1 14 11'))}${at(130, 62, 1, FACES.young)}
            <path d="M112 88h36l-10 12 12 18-18-8-6-12z" fill="${G}"/>${star(46, 40, 11)}${star(78, 24, 6)}`,
        mature: `<path d="M0 146h240v14H0z" fill="${G}"/><path d="M174 146V96M174 118c-20 2-28-10-28-22 16 0 26 8 28 22zM174 106c-2-20 8-30 24-34 4 18-6 32-24 34zM174 134c18 2 30-6 32-20-16-2-28 6-32 20z" stroke="#6F9A62" stroke-width="4" fill="#6F9A62"/><path d="M156 132h38l-6 24h-26z" fill="${R}"/>
            ${at(96, 80, 1, tail + body)}${at(96, 62, 1.08, FACES.mature)}<path d="M80 116h30v12c0 9-6 14-15 14s-15-5-15-14z" fill="${R}"/><path d="M110 119c10-2 10 13-1 12" fill="none" stroke="${R}" stroke-width="4"/><path d="M89 110c-5-6 4-8 0-14M100 110c-5-6 4-8 0-14" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><path d="M74 120l10 4M116 126l-8 2" stroke="${C}" stroke-width="10" stroke-linecap="round"/>${star(36, 40, 9)}`,
        old: `<path d="M196 24a28 28 0 1 0 14 48 24 24 0 0 1-14-48z" fill="${G}"/><path d="M48 142h92v18H48z" fill="${R}"/><path d="M58 126h78v16H58z" fill="${G}"/><path d="M66 148h34M74 133h24" stroke="${N}" stroke-width="3"/>
            ${at(98, 52, 1, tail + body)}${at(98, 50, 1.08, FACES.old)}<path d="M176 160v-26M188 160v-26" stroke="${G}" stroke-width="4"/><path d="M164 100h36v36h-36zM170 100l12-14 12 14z" fill="none" stroke="${G}" stroke-width="4"/><path d="M182 130c-10-6-6-14 0-22 6 8 10 16 0 22z" fill="${R}"/>${star(34, 52, 8)}${star(44, 96, 5)}`,
        transcendent: `<circle cx="120" cy="74" r="62" fill="${G}"/><circle cx="120" cy="74" r="70" fill="none" stroke="${G}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>
            <path d="M82 128c-6-22 6-44 24-52h28c18 8 30 30 24 52-20 12-56 12-76 0z" fill="${C}"/><path d="M78 128c10-14 30-10 42-4 12-6 32-10 42 4-14 14-70 14-84 0z" fill="${C}" stroke="${N}" stroke-width="3"/>${at(120, 60, 1.05, FACES.transcendent)}
            <path d="M26 148c0-12 16-14 21-6 6-10 24-8 26 4 10-2 14 14 2 14H34c-8 0-12-6-8-12zM162 150c2-12 18-12 22-4 8-8 24-2 22 8 6 2 6 6 2 6h-40c-8 0-10-6-6-10z" fill="${R}"/>${star(34, 50, 12)}${star(206, 42, 10)}${star(214, 96, 6)}${star(28, 104, 6)}`
    };
    const svg = (box, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${art}</svg>`;
    return {
        scene: key => svg('0 0 240 160', `<path d="M0 0h240v160H0z" fill="${N}"/>${SCENES[key]}`),
        face: key => svg('-48 -48 96 96', FACES[key])
    };
})();
