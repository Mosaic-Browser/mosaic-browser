// @ts-check
/**
 * @file
 * The accent colour of our interface (Settings > General: one of ours,
 * Windows' own, or any): what's selected, focused or on, in every page of
 * ours (the strip and toolbar, menus, the sidebar, pages in tabs). Each
 * colours its accent with --accent (and what's mixed from it), blue as it
 * is itself; a stylesheet for our pages alone (chrome://mosaic/, and the
 * few of Firefox's that are in our look) puts the one chosen in its place,
 * for the light theme and the dark. Kept in our store (accent): a colour's
 * name, "windows", or a colour picked (#rrggbb).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

/**
 * Our store, where the choice is kept (Store.sys.mjs).
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 *   Store.instance
 */
const store = () => lazy.Store.instance;

// Ours, each its name (its id, in settings.ftl) and [on the light theme, on
// the dark]: clear on either, the dark's lighter (as the blue that's every
// page's own).
/** @type {Record<string, { name: string, light: string, dark: string }>} */
const PRESETS = {
  blue: { name: "settings-accent-blue", light: "#2f6fde", dark: "#6ea1ff" },
  purple: { name: "settings-accent-purple", light: "#7b4fd6", dark: "#a98bfa" },
  pink: { name: "settings-accent-pink", light: "#cf3a82", dark: "#f47eb8" },
  red: { name: "settings-accent-red", light: "#d23b3b", dark: "#ff7d75" },
  orange: { name: "settings-accent-orange", light: "#c9600f", dark: "#ffa45c" },
  green: { name: "settings-accent-green", light: "#1d8a4f", dark: "#5bd08c" },
  teal: { name: "settings-accent-teal", light: "#0f8585", dark: "#4fcfc6" },
  graphite: { name: "settings-accent-graphite", light: "#5d6470", dark: "#a8afba" },
};
const DEFAULT = "blue";
const PIP_PLAYER = "chrome://global/content/pictureinpicture/player.xhtml";
const PRINT_SETTINGS = "chrome://global/content/print.html"; // (the print dialog's settings: ui/print/print.css)
const HEX = /^#[0-9a-f]{6}$/i;
/**
 * One picked, or Windows', on the dark theme: lighter, as ours are.
 *
 * @param {string} color any CSS colour
 * @returns {string} a CSS color-mix()
 */
const lighter = (color) => `color-mix(in srgb, ${color} 70%, white)`;
// Text on the accent: white on the light theme's, dark blue on the dark's,
// or whichever of them is clearer on a colour picked (or Windows').
const ON_LIGHT = "#ffffff";
const ON_DARK = "#10213f";
/**
 * A colour's red, green and blue (0 to 255 each).
 *
 * @param {string} hex #rrggbb
 * @returns {number[]}
 */
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/**
 * `hex` lighter, by as much as `lighter` makes one, as a colour itself
 * (#rrggbb): to reckon the text that's clear on it.
 *
 * @param {string} hex #rrggbb
 * @returns {string}
 */
const lighterHex = (hex) =>
  `#${channels(hex)
    .map((c) =>
      Math.round(c * 0.7 + 255 * 0.3)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
/**
 * How light a colour is, as contrast is reckoned from it (WCAG's relative
 * luminance): 0, black, to 1, white.
 *
 * @param {string} hex #rrggbb
 * @returns {number}
 */
const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((c) =>
    c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/**
 * The contrast between two colours, from how light each is (luminance), as WCAG
 * reckons it: 1, none, to 21.
 *
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/**
 * The text colour that's clearer on `hex`: ON_LIGHT (white) or ON_DARK (dark
 * blue).
 *
 * @param {string} hex #rrggbb
 * @returns {string}
 */
const onColor = (hex) =>
  contrast(luminance(hex), luminance(ON_LIGHT)) >= contrast(luminance(hex), luminance(ON_DARK)) ? ON_LIGHT : ON_DARK;

/**
 * Windows' accent colour (#rrggbb), as a chrome window has it; null if none can tell.
 *
 * @returns {string|null}
 */
function windowsAccent() {
  for (const get of [
    () => Services.wm.getMostRecentWindow("navigator:browser"),
    () => Services.appShell.hiddenDOMWindow,
  ]) {
    try {
      const win = /** @type {Window|null} */ (/** @type {*} */ (get()));
      const probe = win?.document?.createElementNS("http://www.w3.org/1999/xhtml", "div");
      if (!probe || !win.document.documentElement) continue;
      probe.hidden = true;
      probe.style.color = "AccentColor";
      win.document.documentElement.append(probe);
      const rgb = win.getComputedStyle(probe).color.match(/\d+/g);
      probe.remove();
      if (rgb?.length >= 3)
        return `#${rgb
          .slice(0, 3)
          .map((n) => Number(n).toString(16).padStart(2, "0"))
          .join("")}`;
    } catch {}
  }
  return null;
}

/**
 * The accent colour: what's chosen, choosing it, and its stylesheet put in
 * place for our pages.
 */
export const Accent = {
  sheet: /** @type {nsIURI|null} */ (null), // the stylesheet registered now (its URI), if any

  /** As the browser starts: the one chosen, and again whenever it changes. */
  init() {
    this.apply();
    store().onChange((change) => {
      if (change?.key === "accent") this.apply();
    });
  },

  /**
   * What's chosen: a name of ours, "windows", or a colour (#rrggbb).
   *
   * @returns {string}
   */
  choice() {
    const value = String(store().getSetting("accent", DEFAULT) ?? DEFAULT);
    return Object.hasOwn(PRESETS, value) || value === "windows" || HEX.test(value) ? value.toLowerCase() : DEFAULT;
  },

  /**
   * Ours, for the settings page: [{ id, name, light, dark }].
   *
   * @returns {{ id: string, name: string, light: string, dark: string }[]}
   *   name: in the interface's language
   */
  presets() {
    return Object.entries(PRESETS).map(([id, p]) => ({ id, ...p, name: lazy.L10n.t(p.name) }));
  },

  /**
   * The accent chosen: `value` kept in our store (its stylesheet follows:
   * init). Anything but a name of ours, "windows" or a colour (#rrggbb) is
   * ignored.
   *
   * @param {string} value
   */
  set(value) {
    const choice = String(value ?? "");
    if (!Object.hasOwn(PRESETS, choice) && choice !== "windows" && !HEX.test(choice)) return;
    store().setSetting("accent", choice.toLowerCase());
  },

  /**
   * The stylesheet for the one chosen, in place of the last (none for the
   * blue: every page's own).
   */
  apply() {
    const sheets = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
    if (this.sheet) {
      try {
        sheets.unregisterSheet(this.sheet, sheets.USER_SHEET);
      } catch {}
      this.sheet = null;
    }
    const choice = this.choice();
    if (choice === DEFAULT) return;
    const [light, dark] = Object.hasOwn(PRESETS, choice)
      ? [PRESETS[choice].light, PRESETS[choice].dark]
      : choice === "windows"
        ? ["AccentColor", lighter("AccentColor")]
        : [choice, lighter(choice)];
    const picked = Object.hasOwn(PRESETS, choice) ? null : choice === "windows" ? windowsAccent() : choice;
    const [onLight, onDark] = picked ? [onColor(picked), onColor(lighterHex(picked))] : [ON_LIGHT, ON_DARK];
    // (Not under a Windows contrast theme: its colours, there. The print
    // dialog's settings, with ours: ui/print/print.css. Screenshots' picker,
    // in the browser window, and preview, as --mosaic-accent:
    // ui/screenshots/. And the picture-in-picture player's, ui/pip.css:
    // always dark.)
    const css = `@-moz-document url-prefix("chrome://mosaic/"), url("${PRINT_SETTINGS}") {
  @media not (forced-colors) {
    :root { --accent: ${light} !important; --on-accent: ${onLight} !important; }
    @media (prefers-color-scheme: dark) { :root { --accent: ${dark} !important; --on-accent: ${onDark} !important; } }
  }
}
@-moz-document url("chrome://browser/content/browser.xhtml"), url-prefix("chrome://browser/content/screenshots/") {
  @media not (forced-colors) {
    :root { --mosaic-accent: ${light}; --mosaic-on-accent: ${onLight}; }
    @media (prefers-color-scheme: dark) { :root { --mosaic-accent: ${dark}; --mosaic-on-accent: ${onDark}; } }
  }
}
@-moz-document url("${PIP_PLAYER}") {
  @media not (forced-colors) {
    :root { --accent: ${dark} !important; --on-accent: ${onDark} !important; }
  }
}`;
    this.sheet = Services.io.newURI(`data:text/css;charset=utf-8,${encodeURIComponent(css)}`);
    sheets.loadAndRegisterSheet(this.sheet, sheets.USER_SHEET);
  },
};
