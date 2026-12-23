// @ts-check
/**
 * @file
 * The welcome page: what the browser does, a step at a time: Next and Back
 * (or the arrow keys), a dot for each step to go straight to it, Skip (or
 * Esc) to be done with it. One step imports from another browser on this
 * computer: which one (and which of its profiles), what of it (bookmarks,
 * history, passwords, form entries), and how each went; passwords into the
 * vault (the window asks for its primary password, or to make one), from
 * the file it exports them to if it keeps them from other programs (Chrome).
 * Opened as #import, it's that step alone, with Done. The first time, before
 * the tour, how protected to be: a security level (Maximum to start with),
 * Continue, or Skip (Maximum too). (window.welcome: bridge/welcome.js.) Its
 * text: welcome.ftl. ($, element and svg: elements.js.)
 */

/** @type {Record<string, string>} */
const KIND_NAMES = {
  BOOKMARKS: 'welcome-kind-bookmarks',
  HISTORY: 'welcome-kind-history',
  PASSWORDS: 'welcome-kind-passwords',
  PAYMENT_METHODS: 'welcome-kind-cards',
  FORMDATA: 'welcome-kind-forms',
};
const CHOSEN_FIRST = ['BOOKMARKS', 'HISTORY', 'PASSWORDS']; // (what's ticked as a browser's chosen)
/** @type {Record<string, string[]>} */
const ICONS = {
  key: ['M7.6 8.4 13.5 2.5M11.25 4.75l1.75 1.75', 'M5.5 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  settings: [
    'M8 10.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5z',
    'M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05',
  ],
  palette: ['M4 5l3 3-3 3M8.5 11H12'],
};

// ---- The pictures --------------------------------------------------------------

/**
 * A window: its bar (with tabs: `tabs`), and what's in it.
 *
 * @param {string} inner SVG markup
 * @param {string} [tabs] SVG markup; two plain tabs if left out
 * @returns {string} the picture's SVG markup
 */
const windowArt = (
  inner,
  tabs = '<rect class="tab on" x="30" y="25" width="92" height="20" rx="6"/><rect class="tab" x="128" y="25" width="78" height="20" rx="6"/>',
) => `
<svg viewBox="0 0 400 280" aria-hidden="true">
  <g class="shadow"><rect class="window" x="16" y="16" width="368" height="248" rx="14"/></g>
  <path class="bar" d="M30 16h340a14 14 0 0 1 14 14v24H16V30a14 14 0 0 1 14-14z"/>
  ${tabs}
  <rect class="line" x="326" y="34" width="10" height="2" rx="1"/><rect class="line" x="344" y="30" width="9" height="9" rx="2"/><path class="stroke" d="M362 31l7 7M369 31l-7 7"/>
  ${inner}
</svg>`;

/**
 * Lines of text in a picture: a bar as wide as each of `widths`, one under the
 * other from (`x`, `y`), `gap` apart.
 *
 * @param {number} x
 * @param {number} y
 * @param {number[]} widths
 * @param {number} [gap=16]
 * @returns {string} SVG markup
 */
const lines = (x, y, widths, gap = 16) =>
  widths.map((w, i) => `<rect class="line" x="${x}" y="${y + i * gap}" width="${w}" height="8" rx="4"/>`).join('');

/** @type {Record<string, string>} */
const ART = {
  security: `
<svg viewBox="0 0 400 280" aria-hidden="true">
  ${[
    [70, 70, 6],
    [334, 64, 5],
    [90, 214, 5],
    [318, 210, 7],
    [52, 142, 4],
    [352, 140, 4],
  ]
    .map(([x, y, r]) => `<circle class="accent-soft" cx="${x}" cy="${y}" r="${r * 2}"/>`)
    .join('')}
  <g class="shadow"><path class="accent" d="M200 32l88 33v58c0 55-37 93-88 113-51-20-88-58-88-113V65z"/></g>
  <path class="tick big" d="m166 139 23 23 46-49"/>
</svg>`,

  welcome: '<img class="logo" src="chrome://branding/content/about-logo@2x.png" alt="">',

  import: `
<svg viewBox="0 0 400 280" aria-hidden="true">
  <g class="shadow">
    <rect class="window" x="24" y="34" width="120" height="58" rx="12"/>
    <rect class="window" x="24" y="111" width="120" height="58" rx="12"/>
    <rect class="window" x="24" y="188" width="120" height="58" rx="12"/>
  </g>
  <path class="accent-stroke" d="m52 52 4.4 8.9 9.8 1.4-7.1 6.9 1.7 9.8L52 74.4l-8.8 4.6 1.7-9.8-7.1-6.9 9.8-1.4z" stroke-width="2.5"/>
  ${lines(78, 54, [50, 34])}
  <circle class="accent-stroke" cx="52" cy="140" r="12" stroke-width="2.5"/><path class="accent-stroke" d="M52 133v7l5 4" stroke-width="2.5"/>
  ${lines(78, 131, [46, 30])}
  <circle class="accent-stroke" cx="47" cy="222" r="6.5" stroke-width="2.5"/><path class="accent-stroke" d="m51.5 217.5 12-12M60 209l3.5 3.5" stroke-width="2.5"/>
  ${lines(78, 208, [40, 30])}
  <path class="stroke" d="M156 63c40 0 46 77 82 77M156 140h82M156 217c40 0 46-77 82-77" stroke-dasharray="4 7"/>
  <path class="accent-stroke" d="m232 132 10 8-10 8"/>
  <g class="shadow"><rect class="window" x="252" y="70" width="128" height="140" rx="14"/></g>
  <path class="bar" d="M266 70h100a14 14 0 0 1 14 14v12H252V84a14 14 0 0 1 14-14z"/>
  <rect class="accent-soft" x="266" y="108" width="100" height="88" rx="9"/>
  <circle class="accent" cx="316" cy="152" r="22"/><path class="tick" d="m305 152 8 8 14-15"/>
</svg>`,

  splits: windowArt(`
  <rect class="pane" x="28" y="64" width="180" height="188" rx="9"/>
  <rect class="outline" x="28" y="64" width="180" height="188" rx="9"/>
  <rect class="accent-soft" x="42" y="78" width="152" height="58" rx="7"/>
  ${lines(42, 150, [130, 152, 100])}
  <rect class="pane" x="216" y="64" width="156" height="90" rx="9"/>
  ${lines(230, 80, [104, 124, 80])}
  <rect class="pane" x="216" y="162" width="156" height="90" rx="9"/>
  <rect class="line" x="230" y="176" width="58" height="46" rx="6"/>
  ${lines(298, 178, [58, 44, 52])}`),

  // (The strip: a pinned tab, a group under its label, a tab apart; a tab's card under the strip.)
  tabs: windowArt(
    `
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 168, [170, 210, 140, 190])}
  <g class="shadow"><rect class="window" x="104" y="58" width="156" height="94" rx="10"/></g>
  <rect class="accent-soft" x="112" y="66" width="140" height="50" rx="6"/>
  ${lines(112, 124, [100])}<rect class="line" x="112" y="138" width="56" height="5" rx="2.5"/>`,
    `<rect class="tab" x="30" y="25" width="24" height="20" rx="6"/><circle class="accent" cx="42" cy="35" r="4.5"/>
  <rect class="accent" x="60" y="27" width="46" height="16" rx="8"/><rect class="white" x="69" y="32" width="28" height="6" rx="3"/>
  <rect class="tab on" x="110" y="25" width="78" height="20" rx="6"/><rect class="tab" x="192" y="25" width="62" height="20" rx="6"/>
  <rect class="accent" x="110" y="47" width="144" height="3" rx="1.5"/>
  <rect class="tab" x="262" y="25" width="52" height="20" rx="6"/>`,
  ),

  workspaces: windowArt(
    `
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(204, 86, [140, 116, 150, 96])}
  <rect class="line" x="204" y="158" width="152" height="74" rx="8"/>
  <g class="shadow"><rect class="window" x="30" y="52" width="156" height="132" rx="11"/></g>
  <rect class="accent-soft" x="38" y="62" width="140" height="28" rx="7"/>
  <circle class="accent" cx="54" cy="76" r="5"/>${lines(66, 72, [72])}
  <circle class="line" cx="54" cy="106" r="5"/>${lines(66, 102, [56])}
  <circle class="line" cx="54" cy="134" r="5"/>${lines(66, 130, [84])}
  <path class="stroke" d="M50 162h8M54 158v8"/>${lines(66, 158, [48])}`,
    `<rect class="accent-soft" x="30" y="25" width="66" height="20" rx="10"/><circle class="accent" cx="42" cy="35" r="4"/><rect class="accent" x="50" y="32" width="36" height="6" rx="3"/>
  <rect class="tab on" x="102" y="25" width="92" height="20" rx="6"/><rect class="tab" x="200" y="25" width="78" height="20" rx="6"/>`,
  ),

  // (What's found in the tabs: the word typed, then each tab's title over its matches, the word marked in each.)
  find: windowArt(`
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 82, [150, 190, 120])}
  <g class="shadow"><rect class="window" x="70" y="76" width="260" height="170" rx="12"/></g>
  <rect class="pane" x="82" y="88" width="236" height="28" rx="7"/>
  <circle class="stroke" cx="97" cy="102" r="5.5"/><path class="stroke" d="m101 106 4 4"/>
  <rect class="accent" x="112" y="98" width="40" height="8" rx="4"/>
  <rect class="line" x="82" y="128" width="96" height="8" rx="4"/>
  <rect class="line" x="94" y="146" width="40" height="8" rx="4"/><rect class="accent" x="138" y="144" width="34" height="12" rx="4"/><rect class="line" x="176" y="146" width="90" height="8" rx="4"/>
  <rect class="accent-soft" x="82" y="160" width="236" height="22" rx="6"/>
  <rect class="line" x="94" y="167" width="64" height="8" rx="4"/><rect class="accent" x="162" y="165" width="34" height="12" rx="4"/><rect class="line" x="200" y="167" width="60" height="8" rx="4"/>
  <rect class="line" x="82" y="196" width="76" height="8" rx="4"/>
  <rect class="line" x="94" y="214" width="52" height="8" rx="4"/><rect class="accent" x="150" y="212" width="34" height="12" rx="4"/><rect class="line" x="188" y="214" width="80" height="8" rx="4"/>`),

  sandboxes: windowArt(
    `
  <rect class="pane" x="28" y="64" width="168" height="188" rx="9"/>
  <rect class="pane" x="204" y="64" width="168" height="188" rx="9"/>
  <rect class="sandbox-line" x="204" y="64" width="168" height="188" rx="9"/>
  ${lines(42, 80, [70])}<circle class="accent" cx="172" cy="84" r="10"/>
  <rect class="accent-soft" x="42" y="108" width="140" height="56" rx="7"/>
  ${lines(42, 178, [120, 96, 132])}
  ${lines(218, 80, [70])}<circle class="sandbox" cx="348" cy="84" r="10"/>
  <rect class="sandbox-soft" x="218" y="108" width="140" height="56" rx="7"/>
  ${lines(218, 178, [120, 96, 132])}`,
    `<rect class="tab" x="30" y="25" width="92" height="20" rx="6"/>
  <rect class="tab on" x="128" y="25" width="92" height="20" rx="6"/><rect class="sandbox-line" x="138" y="30" width="10" height="10" rx="2.5" stroke-width="2"/>
  <rect class="tab" x="226" y="25" width="92" height="20" rx="6"/><path class="private" d="M234 31.5c3-1.4 7-1.4 9 0 2-1.4 6-1.4 9 0 0 4-2.2 6.5-4.5 6.5-1.6 0-2.6-1.4-4.5-1.4s-2.9 1.4-4.5 1.4c-2.3 0-4.5-2.5-4.5-6.5z"/><circle class="tor" cx="300" cy="35" r="5"/>`,
  ),

  shields: windowArt(`
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 82, [180, 140])}
  <rect class="blocked" x="248" y="78" width="108" height="44" rx="8"/><path class="blocked-x" d="M294 91l18 18M312 91l-18 18"/>
  ${lines(44, 128, [170, 150, 186, 120])}
  <rect class="blocked" x="44" y="196" width="140" height="44" rx="8"/><path class="blocked-x" d="M105 209l18 18M123 209l-18 18"/>
  <g class="shadow"><path class="accent" d="M292 134l50 19v32c0 27-21 46-50 56-29-10-50-29-50-56v-32z"/></g>
  <path class="tick" d="m273 188 13 13 26-28"/>`),

  // (The site menu, from the address bar: its padlock, then what the site may do, each on or off.)
  sites: windowArt(`
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(226, 96, [124, 104, 132, 86])}
  <g class="shadow"><rect class="window" x="40" y="70" width="170" height="172" rx="11"/></g>
  <path class="accent-stroke" stroke-width="2.5" d="M57 95v-5a6 6 0 0 1 12 0v5"/><rect class="accent" x="53" y="94" width="20" height="15" rx="4"/>${lines(84, 96, [96])}
  <rect class="line" x="52" y="120" width="146" height="2" rx="1"/>
  ${[0, 1, 2, 3].map((i) => `<rect class="line" x="54" y="${138 + i * 25}" width="${[84, 70, 92, 64][i]}" height="8" rx="4"/><rect class="${i === 2 ? 'line' : 'accent'}" x="170" y="${134 + i * 25}" width="26" height="15" rx="7.5"/><circle class="white" cx="${i === 2 ? 178 : 188}" cy="${141.5 + i * 25}" r="5"/>`).join('')}`),

  passwords: `
<svg viewBox="0 0 400 280" aria-hidden="true">
  <g class="shadow"><rect class="window" x="72" y="36" width="256" height="208" rx="20"/></g>
  <path class="accent-stroke" d="M176 106V90a24 24 0 0 1 48 0v16" stroke-width="7"/>
  <rect class="accent" x="160" y="104" width="80" height="62" rx="12"/>
  <circle class="white" cx="200" cy="128" r="8"/><rect class="white" x="196.5" y="130" width="7" height="18" rx="3.5"/>
  <rect class="pane" x="104" y="184" width="192" height="36" rx="9"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle class="dot" cx="${126 + i * 17}" cy="202" r="4.5"/>`).join('')}
</svg>`,

  palette: windowArt(`
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 82, [150, 190, 120])}
  <g class="shadow"><rect class="window" x="82" y="86" width="236" height="152" rx="12"/></g>
  <rect class="pane" x="94" y="98" width="212" height="30" rx="7"/>
  <circle class="stroke" cx="109" cy="112" r="5.5"/><path class="stroke" d="m113 116 4 4"/>
  <rect class="line" x="124" y="109" width="78" height="8" rx="4"/>
  <rect class="bar" x="262" y="104" width="36" height="17" rx="4"/>
  <rect class="accent-soft" x="94" y="136" width="212" height="24" rx="6"/>
  <rect class="accent" x="104" y="144" width="8" height="8" rx="2"/><rect class="line" x="120" y="144" width="112" height="8" rx="4"/>
  <rect class="line" x="104" y="173" width="8" height="8" rx="2"/><rect class="line" x="120" y="173" width="92" height="8" rx="4"/>
  <rect class="line" x="104" y="196" width="8" height="8" rx="2"/><rect class="line" x="120" y="196" width="128" height="8" rx="4"/>
  <rect class="line" x="104" y="219" width="8" height="8" rx="2"/><rect class="line" x="120" y="219" width="76" height="8" rx="4"/>`),

  sidebar: windowArt(`
  <path class="bar" d="M16 54h40v196H30a14 14 0 0 1-14-14z"/>
  <circle class="accent" cx="36" cy="76" r="8"/>
  <circle class="line" cx="36" cy="104" r="8"/><circle class="line" cx="36" cy="132" r="8"/><circle class="line" cx="36" cy="160" r="8"/>
  <rect class="pane" x="64" y="64" width="308" height="188" rx="9"/>
  ${lines(220, 82, [130, 110, 140, 90])}
  <g class="shadow"><rect class="window" x="62" y="64" width="146" height="188" rx="10"/></g>
  ${[0, 1, 2, 3, 4].map((i) => `<path class="accent-stroke" stroke-width="2" d="m82 ${84 + i * 32}l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><rect class="line" x="98" y="${88 + i * 32}" width="${[86, 70, 92, 60, 78][i]}" height="8" rx="4"/>`).join('')}`),

  // (The downloads' list, each with how far it's come; a bookmark's star beside the page.)
  everyday: windowArt(`
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 84, [116, 132, 92])}
  <path class="accent-stroke" stroke-width="2.5" d="m78 164 7.2 14.6 16.1 2.3-11.7 11.3 2.8 16-14.4-7.5-14.4 7.5 2.8-16L54.7 181l16.1-2.3z"/>
  ${lines(116, 178, [56, 40])}
  <g class="shadow"><rect class="window" x="190" y="58" width="174" height="152" rx="11"/></g>
  ${[0, 1, 2].map((i) => `<rect class="${i === 0 ? 'accent-soft' : 'pane'}" x="200" y="${70 + i * 44}" width="154" height="36" rx="8"/><path class="accent-stroke" stroke-width="2.5" d="M218 ${79 + i * 44}v12M213 ${86 + i * 44}l5 5 5-5"/><rect class="line" x="234" y="${79 + i * 44}" width="${[92, 70, 84][i]}" height="7" rx="3.5"/><rect class="line" x="234" y="${93 + i * 44}" width="108" height="4" rx="2"/><rect class="accent" x="234" y="${93 + i * 44}" width="${[108, 64, 30][i]}" height="4" rx="2"/>`).join('')}`),

  sound: windowArt(
    `
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  <rect class="line" x="44" y="150" width="312" height="78" rx="8"/>
  <circle class="pane" cx="200" cy="189" r="18"/><path class="accent" d="M195 181v16l13-8z"/>
  <g class="shadow"><rect class="window" x="40" y="58" width="196" height="64" rx="11"/></g>
  <path class="accent-stroke" stroke-width="2.5" d="M58 84h5l6-5v18l-6-5h-5z"/><path class="accent-stroke" stroke-width="2.5" d="M75 82.5a8 8 0 0 1 0 11"/>
  <rect class="line" x="92" y="86" width="124" height="5" rx="2.5"/><rect class="accent" x="92" y="86" width="78" height="5" rx="2.5"/>
  <circle class="accent" cx="170" cy="88.5" r="8"/><circle class="white" cx="170" cy="88.5" r="3.5"/>`,
    `<rect class="tab on" x="30" y="25" width="104" height="20" rx="6"/><rect class="line" x="38" y="32" width="48" height="6" rx="3"/>
  <circle class="accent-soft" cx="116" cy="35" r="11"/><path class="accent" d="M110 32h2.5l4-3.5v13l-4-3.5H110z"/><path class="accent-stroke" stroke-width="1.8" d="M119.5 31.5a5 5 0 0 1 0 7"/>
  <path class="accent-stroke" stroke-width="2" d="M128 16l4-4 4 4M128 54l4 4 4-4"/>
  <rect class="tab" x="140" y="25" width="78" height="20" rx="6"/>`,
  ),

  menus: windowArt(
    `
  <rect class="pane" x="28" y="64" width="344" height="188" rx="9"/>
  ${lines(44, 84, [120, 150, 96])}
  <rect class="line" x="44" y="146" width="138" height="88" rx="8"/>
  <g class="shadow"><rect class="window" x="196" y="54" width="168" height="140" rx="11"/></g>
  <path class="stroke" d="M210 74h10M215 69v10"/>${lines(230, 70, [82])}
  <rect class="accent-soft" x="204" y="90" width="152" height="28" rx="7"/>
  <path class="private" d="M207 101c3-1.4 7-1.4 9 0 2-1.4 6-1.4 9 0 0 4-2.2 6.5-4.5 6.5-1.6 0-2.6-1.4-4.5-1.4s-2.9 1.4-4.5 1.4c-2.3 0-4.5-2.5-4.5-6.5z"/>${lines(232, 100, [96])}
  <circle class="tor" cx="215" cy="135" r="6"/><circle class="white" cx="215" cy="135" r="2.5"/>${lines(232, 131, [108])}
  <rect class="sandbox-line" x="209" y="157" width="12" height="12" rx="3" stroke-width="2"/>${lines(232, 159, [74])}`,
    `<rect class="tab on" x="30" y="25" width="104" height="20" rx="6"/><rect class="tab" x="140" y="25" width="60" height="20" rx="6"/>
  <circle class="accent-soft" cx="218" cy="35" r="12"/><path class="accent-stroke" stroke-width="2.5" d="M212 35h12M218 29v12"/>`,
  ),

  yours: `
<svg viewBox="0 0 400 280" aria-hidden="true">
  <defs>
    <linearGradient id="yours-picture" x1="0" y1="0" x2="1" y2="1"><stop class="stop-accent" offset="0"/><stop class="stop-tor" offset="1"/></linearGradient>
  </defs>
  <g class="shadow"><rect class="window" x="16" y="16" width="368" height="248" rx="14"/></g>
  <path class="bar" d="M30 16h340a14 14 0 0 1 14 14v24H16V30a14 14 0 0 1 14-14z"/>
  <rect class="tab on" x="30" y="25" width="92" height="20" rx="6"/>
  <rect x="28" y="64" width="344" height="188" rx="9" fill="url(#yours-picture)"/>
  <rect class="frost" x="148" y="80" width="104" height="22" rx="6"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="frost" x="${103 + i * 34}" y="118" width="26" height="26" rx="7"/><circle class="${i === 1 ? 'accent' : 'line'}" cx="${116 + i * 34}" cy="131" r="5"/>`).join('')}
  <rect class="frost" x="118" y="164" width="164" height="66" rx="9"/>
  <rect class="pane" x="128" y="174" width="70" height="46" rx="5"/><rect class="pane" x="204" y="174" width="68" height="21" rx="5"/><rect class="pane" x="204" y="199" width="68" height="21" rx="5"/>
  <circle class="accent" cx="322" cy="232" r="9"/>
</svg>`,

  done: `
<svg viewBox="0 0 400 280" aria-hidden="true">
  ${[
    [72, 64, 7],
    [328, 58, 5],
    [96, 214, 5],
    [314, 206, 8],
    [54, 140, 4],
    [350, 136, 4],
    [140, 40, 4],
    [262, 236, 4],
  ]
    .map(([x, y, r]) => `<circle class="accent-soft" cx="${x}" cy="${y}" r="${r * 2}"/>`)
    .join('')}
  <g class="shadow"><circle class="accent" cx="200" cy="140" r="70"/></g>
  <path class="tick big" d="m166 141 23 23 46-49"/>
</svg>`,
};

// ---- The steps --------------------------------------------------------------------

// Each: what it's called, a line or two, its points (keys, or a dot, and
// what), and what can be done from it; its text as welcome.ftl's ids. Keys
// are as they're written on them, but for words (ids, WORD).
const WORD = /^welcome-key-/;
// (Ctrl, Shift, Alt as the keyboards of the interface's language name them,
// as menus and Settings do: menus.ftl.)
/** @type {Record<string, string>} */
const KEY_NAMES = { Ctrl: 'menus-key-ctrl', Shift: 'menus-key-shift', Alt: 'menus-key-alt' };
const menusL10n = new Localization(['mosaic/menus.ftl'], true);
/**
 * A key as it's shown: Ctrl, Shift and Alt as the keyboards of the interface's
 * language name them, any other as it's written.
 *
 * @param {string} key
 * @returns {string}
 */
const keyName = (key) => (KEY_NAMES[key] ? (menusL10n.formatValueSync(KEY_NAMES[key]) ?? key) : key);
const STEPS = [
  {
    id: 'welcome',
    title: 'welcome-intro-title',
    lead: 'welcome-intro-about',
    points: [
      [null, 'welcome-intro-splits'],
      [null, 'welcome-intro-tabs'],
      [null, 'welcome-intro-find'],
      [null, 'welcome-intro-private'],
      [null, 'welcome-intro-shields'],
      [null, 'welcome-intro-vault'],
      [null, 'welcome-intro-rest'],
    ],
  },
  {
    id: 'import',
    wide: true,
    title: 'welcome-import-title',
    lead: 'welcome-import-lead',
  },
  {
    id: 'splits',
    title: 'welcome-splits-title',
    lead: 'welcome-splits-lead',
    points: [
      [['Ctrl', '\\'], 'welcome-splits-right'],
      [['Ctrl', 'Shift', '\\'], 'welcome-splits-down'],
      [['Ctrl', 'Alt', '←'], 'welcome-splits-move'],
      [['Ctrl', 'Shift', 'B'], 'welcome-splits-bar'],
      [['Ctrl', 'Shift', 'W'], 'welcome-splits-close'],
      [null, 'welcome-splits-snap'],
    ],
  },
  {
    id: 'tabs',
    title: 'welcome-tabs-title',
    lead: 'welcome-tabs-lead',
    points: [
      [['Ctrl', 'Tab'], 'welcome-tabs-next'],
      [['Ctrl', '1'], 'welcome-tabs-number'],
      [null, 'welcome-tabs-groups'],
      [null, 'welcome-tabs-pin'],
      [null, 'welcome-menus-preview'],
      [null, 'welcome-sound-rest'],
    ],
  },
  {
    id: 'workspaces',
    title: 'welcome-workspaces-title',
    lead: 'welcome-workspaces-lead',
    points: [
      [['Ctrl', 'H'], 'welcome-workspaces-history'],
      [null, 'welcome-workspaces-switch'],
      [null, 'welcome-workspaces-move'],
      [null, 'welcome-workspaces-profiles'],
    ],
  },
  {
    id: 'find',
    title: 'welcome-find-title',
    lead: 'welcome-find-lead',
    points: [
      [['Ctrl', 'Shift', 'F'], 'welcome-find-tabs'],
      [['F4'], 'welcome-find-step'],
      [['Ctrl', 'F'], 'welcome-find-page'],
      [['Shift', 'welcome-key-click'], 'welcome-find-peek'],
      [null, 'welcome-find-peek-keep'],
    ],
  },
  {
    id: 'sandboxes',
    title: 'welcome-sandboxes-title',
    lead: 'welcome-sandboxes-lead',
    points: [
      [null, 'welcome-sandboxes-tab'],
      [null, 'welcome-sandboxes-keep'],
      [['Ctrl', 'Shift', 'N'], 'welcome-sandboxes-window'],
      [null, 'welcome-sandboxes-tor'],
      [null, 'welcome-sandboxes-always'],
    ],
  },
  {
    id: 'shields',
    title: 'welcome-shields-title',
    lead: 'welcome-shields-lead',
    points: [
      [null, 'welcome-shields-fingerprinting'],
      [null, 'welcome-shields-https'],
      [null, 'welcome-shields-google'],
      [null, 'welcome-shields-block'],
      [null, 'welcome-shields-site-menu'],
    ],
  },
  {
    id: 'sites',
    title: 'welcome-sites-title',
    lead: 'welcome-sites-lead',
    points: [
      [null, 'welcome-sites-ask'],
      [null, 'welcome-sites-cookies'],
      [null, 'welcome-sites-popups'],
      [null, 'welcome-sites-downloads'],
      [null, 'welcome-sites-nothing'],
    ],
  },
  {
    id: 'passwords',
    title: 'welcome-passwords-title',
    lead: 'welcome-passwords-lead',
    points: [
      [null, 'welcome-passwords-fill'],
      [null, 'welcome-passwords-lock'],
      [null, 'welcome-passwords-card'],
      [null, 'welcome-passwords-codes'],
      [null, 'welcome-passwords-checkup'],
      [null, 'welcome-passwords-hello'],
    ],
  },
  {
    id: 'palette',
    title: 'welcome-palette-title',
    lead: 'welcome-palette-lead',
    points: [
      [['Ctrl', 'K'], 'welcome-palette-palette'],
      [['Ctrl', 'L'], 'welcome-palette-address'],
      [['Ctrl', 'Shift', 'T'], 'welcome-palette-reopen'],
      [['Ctrl', 'Shift', 'S'], 'welcome-palette-screenshot'],
      [['F9'], 'welcome-palette-reader'],
      [null, 'welcome-palette-shortcuts'],
    ],
  },
  {
    id: 'sidebar',
    title: 'welcome-sidebar-title',
    lead: 'welcome-sidebar-lead',
    points: [
      [['Ctrl', 'B'], 'welcome-sidebar-toggle'],
      [null, 'welcome-sidebar-pin'],
      [null, 'welcome-sidebar-notes'],
      [null, 'welcome-sidebar-panels'],
    ],
  },
  {
    id: 'everyday',
    title: 'welcome-everyday-title',
    lead: 'welcome-everyday-lead',
    points: [
      [['Ctrl', 'J'], 'welcome-everyday-downloads'],
      [['Ctrl', 'D'], 'welcome-everyday-bookmark'],
      [['Ctrl', 'Shift', 'A'], 'welcome-everyday-extensions'],
      [null, 'welcome-everyday-torrents'],
      [null, 'welcome-everyday-translate'],
      [null, 'welcome-everyday-spell'],
    ],
  },
  {
    id: 'sound',
    title: 'welcome-sound-title',
    lead: 'welcome-sound-lead',
    points: [
      [['welcome-key-wheel'], 'welcome-sound-wheel'],
      [['welcome-key-click'], 'welcome-sound-click'],
      [['welcome-key-right-click'], 'welcome-sound-right-click'],
      [null, 'welcome-sound-video'],
    ],
  },
  {
    id: 'menus',
    title: 'welcome-menus-title',
    lead: 'welcome-menus-lead',
    points: [
      [['welcome-key-right-click', '+'], 'welcome-menus-new-tab'],
      [['welcome-key-right-click', 'welcome-key-strip'], 'welcome-menus-strip'],
      [['welcome-key-right-click', 'welcome-key-address'], 'welcome-menus-address'],
      [null, 'welcome-menus-tab'],
      [null, 'welcome-menus-link'],
      [null, 'welcome-menus-drag'],
    ],
  },
  {
    id: 'yours',
    title: 'welcome-yours-title',
    lead: 'welcome-yours-lead',
    points: [
      [null, 'welcome-yours-shortcuts'],
      [null, 'welcome-yours-splits'],
      [null, 'welcome-yours-customize'],
      [null, 'welcome-yours-accent'],
      [null, 'welcome-yours-language'],
    ],
  },
  {
    id: 'done',
    title: 'welcome-done-title',
    lead: 'welcome-done-lead',
    actions: [['settings', 'welcome-done-settings', 'settings']], // (which finishes the tour, Settings in its place)
  },
];
const IMPORT = STEPS.findIndex((s) => s.id === 'import');

// The security levels' words (the window gives the levels, in order).
/** @type {Record<string, string[]>} */
const LEVELS = {
  maximum: ['welcome-security-maximum', 'welcome-security-maximum-about'],
  balanced: ['welcome-security-balanced', 'welcome-security-balanced-about'],
  minimum: ['welcome-security-minimum', 'welcome-security-minimum-about'],
  none: ['welcome-security-none', 'welcome-security-none-about'],
};

let at = 0; // the step shown
let alone = false; // importing alone (#import)
// Asking for a security level first: { levels, chosen, busy }, or null (not
// asked, or answered).
/** @type {{ levels: string[], chosen: string, busy: boolean }|null} */
let security = null;
let direction = 'forward';
// The import step's own: the browsers found (null while looking), the one
// chosen, what of it, a file of its passwords, and how it went.
/**
 * @type {{ sources: ImportSource[]|null, chosen: ImportSource|null, kinds:
 *   Set<string>, file: { token: string, name: string }|null, deleteFile:
 *   boolean, running: boolean, results: Record<string, ImportResult>|null }}
 */
const imp = {
  sources: null,
  chosen: null,
  kinds: new Set(),
  file: null,
  deleteFile: true,
  running: false,
  results: null,
};

// ---- Pieces --------------------------------------------------------------------------

/**
 * One of `ICONS`, drawn.
 *
 * @param {string} name 'key', 'settings' or 'palette'
 * @returns {SVGElement}
 */
function icon(name) {
  return svg(ICONS[name], 'icon');
}

/**
 * A button saying `label` (after its icon, if it has one) that does `onClick`.
 *
 * @param {string} label
 * @param {(event: MouseEvent) => void} onClick
 * @param {string} [className='button small']
 * @param {string|null} [iconName=null] one of `ICONS`
 * @returns {HTMLButtonElement}
 */
function button(label, onClick, className = 'button small', iconName = null) {
  const el = element('button', className);
  el.type = 'button';
  if (iconName) el.append(icon(iconName));
  el.append(label);
  el.addEventListener('click', onClick);
  return el;
}

/**
 * When a browser was last used, in words: today, yesterday, days or months ago,
 * long ago; '' if it isn't known.
 *
 * @param {number} ms when, in ms since 1970; 0: not known
 * @returns {string}
 */
function ago(ms) {
  if (!ms) return '';
  const days = Math.floor((Date.now() - ms) / 86400000);
  if (days < 1) return t('welcome-used-today');
  if (days < 2) return t('welcome-used-yesterday');
  if (days < 31) return t('welcome-used-days', { days });
  const months = Math.floor(days / 30.5);
  return months < 12 ? t('welcome-used-months', { months }) : t('welcome-used-long-ago');
}

// ---- Drawing ----------------------------------------------------------------------

/**
 * A step's points as a list: each its keys (or a dot), then what it says.
 *
 * @param {Array<[string[]|null, string]>} points each its keys (null: a dot)
 *   and its text's id; at least one
 * @returns {HTMLElement}
 */
function pointList(points) {
  const list = element('ul', `points${points[0][0] ? ' keyed' : ''}`);
  for (const [keys, text] of points) {
    const li = element('li');
    if (keys) {
      const chips = element('span', 'keys');
      chips.append(...keys.map((k) => element('kbd', '', WORD.test(k) ? t(k) : keyName(k))));
      li.append(chips);
    } else li.append(element('span', 'bullet'));
    li.append(element('span', '', t(text)));
    list.append(li);
  }
  return list;
}

/**
 * Whether a security level is being asked for (never while importing alone).
 *
 * @returns {boolean}
 */
const choosing = () => Boolean(security) && !alone;

/**
 * The step shown, drawn: its picture, its words, its points and what can be
 * done from it, then the controls. While a security level's asked for, the
 * levels instead.
 */
function render() {
  document.body.classList.toggle('choosing', choosing());
  if (choosing()) return renderSecurity();
  const step = STEPS[at];
  document.body.classList.toggle('alone', alone);
  const el = element('section', `step ${direction}${step.wide ? ' wide' : ''}`);
  el.dataset.step = step.id;
  const art = element('div', 'art');
  art.innerHTML = ART[step.id];
  const words = element('div', 'words');
  if (!alone) words.append(element('p', 'count', t('welcome-step-count', { step: at + 1, count: STEPS.length })));
  words.append(element('h1', '', t(step.title)), element('p', 'lead', t(step.lead)));
  // Its keys first, a row each, what they do lined up beside them; then
  // the rest, each after a dot.
  if (step.points) {
    for (const points of [step.points.filter(([keys]) => keys), step.points.filter(([keys]) => !keys)]) {
      if (points.length) words.append(pointList(/** @type {[string[]|null, string][]} */ (points)));
    }
  }
  if (step.actions) {
    const actions = element('div', 'actions');
    for (const [what, label, iconName] of step.actions)
      actions.append(
        button(
          t(label),
          () => (what === 'settings' ? welcome.act('settings') : welcome.act('open', what)),
          'button small',
          iconName,
        ),
      );
    words.append(actions);
  }
  if (step.id === 'import') words.append(element('div', 'import-body'));
  el.append(art, words);
  $('stage').replaceChildren(el);
  // (Shown once it's drawn, its styles there: never a bare page first.)
  /** @type {HTMLElement} */ (document.querySelector('.intro')).hidden = false;
  if (step.id === 'import') renderImport();
  renderControls();
}

/** The security levels, each with what it does; the one chosen marked. */
function renderSecurity() {
  const el = element('section', 'step forward wide');
  el.dataset.step = 'security';
  const art = element('div', 'art');
  art.innerHTML = ART.security;
  const words = element('div', 'words');
  words.append(element('h1', '', t('welcome-security-title')), element('p', 'lead', t('welcome-security-lead')));
  const list = element('div', 'levels');
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', t('welcome-security-levels'));
  for (const level of security.levels) {
    if (!LEVELS[level]) continue;
    const [name, about] = LEVELS[level];
    const row = element('label', 'level');
    const input = element('input');
    input.type = 'radio';
    input.name = 'level';
    input.value = level;
    input.checked = level === security.chosen;
    input.addEventListener('change', () => (security.chosen = level));
    const text = element('span', 'text');
    text.append(element('span', 'name', t(name)), element('span', 'about', t(about)));
    row.append(input, text);
    list.append(row);
  }
  words.append(list);
  el.append(art, words);
  $('stage').replaceChildren(el);
  /** @type {HTMLElement} */ (document.querySelector('.intro')).hidden = false;
  renderControls();
}

/**
 * The level chosen (null: skipped, Maximum), then the tour.
 *
 * @param {string|null} level
 */
async function chooseSecurity(level) {
  if (!choosing() || security.busy) return;
  security.busy = true;
  renderControls();
  try {
    await welcome.act('security', level);
  } catch {}
  security = null;
  direction = 'forward';
  at = 0;
  render();
  $('next').focus({ focusVisible: false });
}

/**
 * Back, Skip, Next and the dots, as the step shown has them (Next says where it
 * leads: Get started, Next, Start browsing, or Done when importing alone); none
 * usable while importing. While a security level's asked for, only Skip and
 * Continue.
 */
function renderControls() {
  if (choosing()) {
    $('dots').replaceChildren();
    $('back').hidden = true;
    $('skip').style.visibility = '';
    $('skip').disabled = security.busy;
    $('next').disabled = security.busy;
    $('next').textContent = t('welcome-button-continue');
    return;
  }
  const busy = imp.running;
  $('dots').replaceChildren(
    ...STEPS.map((step, i) => {
      const dot = element('button');
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(i === at));
      dot.setAttribute('aria-label', t(step.title));
      dot.title = t(step.title);
      dot.disabled = busy;
      dot.addEventListener('click', () => go(i));
      return dot;
    }),
  );
  $('back').hidden = at === 0;
  $('back').disabled = busy;
  // (Kept in its place, unseen, so the dots stay in the middle.)
  $('skip').style.visibility = at === STEPS.length - 1 ? 'hidden' : '';
  $('skip').disabled = busy;
  $('next').disabled = busy;
  $('next').textContent = alone
    ? t('welcome-button-done')
    : at === STEPS.length - 1
      ? t('welcome-button-start-browsing')
      : at === 0
        ? t('welcome-button-get-started')
        : t('welcome-button-next');
}

/**
 * To step `index`, Next given the focus. Nothing if it's the one shown or
 * there's none such, while importing, or while a security level's asked for.
 *
 * @param {number} index
 */
function go(index) {
  if (choosing() || imp.running || index === at || index < 0 || index >= STEPS.length) return;
  direction = index > at ? 'forward' : 'backward';
  at = index;
  render();
  $('next').focus({ focusVisible: false });
}

/**
 * Done with it: the window's told (the tour's finished; importing alone, the
 * tab's to close). Not while importing.
 */
function done() {
  if (imp.running) return;
  welcome.act('done', { close: alone });
}

$('next').addEventListener('click', () => {
  if (choosing()) chooseSecurity(security.chosen);
  else if (alone || at === STEPS.length - 1) done();
  else go(at + 1);
});
$('back').addEventListener('click', () => go(at - 1));
$('skip').addEventListener('click', () => (choosing() ? chooseSecurity(null) : done()));
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (choosing()) {
    if (event.key !== 'Escape') return;
    chooseSecurity(null);
    return void event.preventDefault();
  }
  if (/** @type {Element} */ (event.target).closest?.('input, select, textarea')) return;
  // (On: the right arrow, or the left in a right-to-left language.)
  const [on, back] = document.dir === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  if (event.key === on && !alone) go(at + 1);
  else if (event.key === back && !alone) go(at - 1);
  else if (event.key === 'Escape') done();
  else return;
  event.preventDefault();
});

// ---- Importing ----------------------------------------------------------------------

/**
 * The other browsers on this computer, looked for: the first chosen (unless one
 * is already), and the import step drawn again if it's the one showing.
 */
async function findSources() {
  const found = (await welcome.sources()) ?? [];
  imp.sources = found;
  if (found.length && !imp.chosen) choose(found[0]);
  if (STEPS[at].id === 'import') renderImport();
}

/**
 * `source` chosen to import from: its bookmarks, history and passwords ticked
 * (those it has), and no file of passwords picked.
 *
 * @param {ImportSource} source one of `imp.sources`
 */
function choose(source) {
  imp.chosen = source;
  imp.kinds = new Set(source.kinds.filter((kind) => CHOSEN_FIRST.includes(kind)));
  imp.file = null;
}

/**
 * The import step's own part: that it's looking; that no browser was found
 * (passwords can still come from a file); which browser and what of it, with
 * Import; or, once it's started, how each kind went. Nothing unless the step's
 * showing.
 */
function renderImport() {
  const body = document.querySelector('.import-body');
  if (!body) return;
  if (imp.sources === null) {
    body.replaceChildren(element('p', 'searching', t('welcome-import-looking')));
    return;
  }
  if (!imp.sources.length) {
    const note = element('p', 'note');
    note.append(element('strong', '', `${t('welcome-import-none')} `), t('welcome-import-none-csv'));
    const row = element('div', 'row');
    row.append(
      button(t('welcome-import-open-passwords'), () => welcome.act('open', 'passwords'), 'button small', 'key'),
    );
    note.append(row);
    body.replaceChildren(note);
    return;
  }
  if (imp.running || imp.results) {
    body.replaceChildren(resultsView());
    return;
  }
  const parts = [];
  // Which browser (and which of its profiles).
  const list = element('div', 'sources');
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', t('welcome-import-from'));
  for (const source of imp.sources) {
    const label = element('label', 'source');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'source';
    radio.checked = source.id === imp.chosen?.id;
    radio.addEventListener('change', () => {
      choose(source);
      renderImport();
      /** @type {HTMLElement|null} */ (
        document.querySelector(`.source input[value="${CSS.escape(source.id)}"]`)
      )?.focus();
    });
    radio.value = source.id;
    const img = element('img');
    img.alt = '';
    if (source.icon) img.src = source.icon;
    const name = nameElement('span', 'name', source.name);
    if (source.profile) name.append(element('span', '', ` · ${source.profile}`));
    label.append(radio, img, name, element('span', 'when', ago(source.used)));
    list.append(label);
  }
  parts.push(list);
  // What of it.
  const kinds = element('div', 'kinds');
  for (const kind of imp.chosen.kinds) {
    const label = element('label', 'check');
    const box = element('input');
    box.type = 'checkbox';
    box.checked = imp.kinds.has(kind);
    box.addEventListener('change', () => {
      if (box.checked) imp.kinds.add(kind);
      else imp.kinds.delete(kind);
      renderImport();
      /** @type {HTMLElement|null} */ (document.querySelector(`.kinds input[data-kind="${kind}"]`))?.focus();
    });
    box.dataset.kind = kind;
    label.append(box, t(KIND_NAMES[kind]));
    kinds.append(label);
  }
  parts.push(kinds);
  // Its passwords from the file it exports them to.
  if (imp.chosen.passwordsFromFile && imp.kinds.has('PASSWORDS')) parts.push(passwordsFileView());
  const start = button(t('welcome-import-start'), startImport, 'button primary');
  start.disabled = !imp.kinds.size;
  const row = element('div', 'actions');
  row.append(start);
  parts.push(row);
  body.replaceChildren(...parts);
}

/**
 * For a browser that keeps its passwords from other programs: why a file's
 * needed and how to make it, the file to choose (named once it is), and whether
 * to delete it afterwards.
 *
 * @returns {HTMLElement}
 */
function passwordsFileView() {
  const note = element('div', 'note');
  note.append(element('strong', '', `${t('welcome-file-why', { browser: imp.chosen.name })} `), t('welcome-file-how'));
  const row = element('div', 'row');
  row.append(
    button(imp.file ? t('welcome-file-choose-another') : t('welcome-file-choose'), async () => {
      const picked = await welcome.act('pick-passwords-file');
      if (picked) {
        imp.file = picked;
        renderImport();
      }
    }),
  );
  if (imp.file) row.append(element('span', 'file', imp.file.name));
  const label = element('label', 'check');
  const box = element('input');
  box.type = 'checkbox';
  box.checked = imp.deleteFile;
  box.addEventListener('change', () => (imp.deleteFile = box.checked));
  label.append(box, t('welcome-file-delete'));
  row.append(label);
  note.append(row);
  return note;
}

/**
 * What's ticked imported from the browser chosen: the step shows how it's
 * going, then how each kind went (all failed, if nothing's answered). Nothing
 * while one's running, or with no browser or nothing ticked.
 */
async function startImport() {
  if (imp.running || !imp.chosen || !imp.kinds.size) return;
  imp.running = true;
  imp.results = {};
  renderImport();
  renderControls();
  const source = imp.chosen;
  const kinds = source.kinds.filter((kind) => imp.kinds.has(kind));
  let results = null;
  try {
    results = await welcome.import(source.id, kinds, {
      passwordsFile: imp.file?.token ?? '',
      deleteFile: imp.deleteFile,
    });
  } catch {}
  imp.results = results ?? Object.fromEntries(kinds.map((kind) => [kind, { ok: false, why: t('welcome-why-failed') }]));
  imp.running = false;
  if (STEPS[at].id === 'import') renderImport();
  renderControls();
}

/**
 * How each kind went (or is going), said.
 *
 * @returns {HTMLElement}
 */
function resultsView() {
  const wrap = element('div');
  const list = element('ul', 'results');
  const source = imp.chosen;
  const kinds = source.kinds.filter((kind) => imp.kinds.has(kind));
  for (const kind of kinds) {
    const r = imp.results?.[kind];
    const li = element(
      'li',
      !r
        ? 'doing'
        : r.ok && !(kind === 'PASSWORDS' && r.count === 0 && !r.same && !source.passwordsFromFile)
          ? 'ok'
          : 'not',
    );
    li.append(
      element('span', 'mark', !r ? '…' : li.className === 'ok' ? '✓' : '✕'),
      element('span', '', said(kind, r, source)),
    );
    list.append(li);
  }
  wrap.append(list);
  if (!imp.running) {
    const row = element('div', 'actions');
    row.append(
      button(
        t('welcome-import-again'),
        () => {
          imp.results = null;
          imp.file = null;
          renderImport();
        },
        'link',
      ),
    );
    wrap.append(row);
  }
  return wrap;
}

/**
 * How importing `kind` went, in words: still going (no `r` yet), why it failed,
 * or how many were brought in.
 *
 * @param {string} kind 'BOOKMARKS', 'HISTORY', 'PASSWORDS', 'PAYMENT_METHODS'
 *   or 'FORMDATA'
 * @param {ImportResult|undefined} r undefined: not answered yet
 * @param {ImportSource} source the browser imported from (one of `imp.sources`)
 * @returns {string}
 */
function said(kind, r, source) {
  const name = t(KIND_NAMES[kind]);
  if (!r) return t('welcome-result-doing', { kind: name });
  if (!r.ok) return t('welcome-result-failed', { kind: name, why: r.why ?? t('welcome-result-unreadable') });
  switch (kind) {
    case 'BOOKMARKS':
      return r.count ? t('welcome-result-bookmarks', { count: r.count }) : t('welcome-result-bookmarks-none');
    case 'HISTORY':
      return r.count ? t('welcome-result-history', { count: r.count }) : t('welcome-result-history-none');
    case 'PASSWORDS': {
      if (r.count === 0 && !r.same && !source.passwordsFromFile)
        return t('welcome-result-passwords-unread', { browser: source.name });
      const count = r.count ?? 0;
      if (r.same)
        return r.deleted
          ? t('welcome-result-passwords-same-deleted', { count, same: r.same })
          : t('welcome-result-passwords-same', { count, same: r.same });
      return r.deleted ? t('welcome-result-passwords-deleted', { count }) : t('welcome-result-passwords', { count });
    }
    case 'PAYMENT_METHODS':
      return r.count ? t('welcome-result-cards', { count: r.count }) : t('welcome-result-cards-none');
  }
  return name;
}

// ---- Where it starts ------------------------------------------------------------

/**
 * Where the page starts, and where it's sent when it's opened again: the import
 * step alone for 'import', the first step for anything else.
 *
 * @param {string} step the address's fragment, or what the window says
 */
function goTo(step) {
  alone = step === 'import';
  direction = 'forward';
  at = alone ? IMPORT : 0;
  render();
}

/** (The first time, the window says to ask for a security level first.) */
async function start() {
  const step = decodeURIComponent(location.hash.slice(1));
  if (step !== 'import') {
    const asked = await welcome.security().catch(/** @returns {null} */ () => null);
    if (asked?.ask && Array.isArray(asked.levels))
      security = { levels: asked.levels, chosen: asked.chosen, busy: false };
  }
  goTo(step);
}

welcome.onGo(goTo);
start();
findSources();
