/**
 * @file
 * What every part of a browser window's Shell (shell.mjs and the parts of it
 * in this folder) shares: its constants and helpers. Loaded in the window.
 */

export const { Layout } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/layout.sys.mjs");
export const { COMMANDS, keyLabel, MAC } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/commands.sys.mjs",
);
export const { ENGINES, normalizeInput, searchUrl, shownHost, webHost, webSite, baseDomain } =
  ChromeUtils.importESModule("chrome://mosaic/content/modules/core/url.sys.mjs");
export const { SNAP_LAYOUTS, zoneCount } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/snap-layouts.sys.mjs",
);
export const { cubicBezier } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/easing.sys.mjs");
export const { Mosaic } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Mosaic.sys.mjs");
// Text in the user's language: t(id, args), from our Fluent files (L10n.sys.mjs).
const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");
/**
 * The text `id` says in the interface's language, with its `args` in their
 * places (L10n.sys.mjs); the id itself if it says nothing.
 *
 * @param {string} id a message of our Fluent files
 * @param {object|null} [args=null] { name: value }
 * @returns {string}
 */
export const t = (id, args = null) => L10n.t(id, args);
/**
 * Whether the interface is laid out right to left, as its language is
 * written (Arabic, Hebrew...): the strip from the right, a split's first pane
 * on the right, menus opening leftwards. Positions stay the screen's own
 * (x from the left); what's at a box's start or end changes sides.
 *
 * @returns {boolean}
 */
export const rtl = () => Services.locale.isAppLocaleRTL;
/**
 * The x of `r`'s start edge: its left, or its right where the interface is laid
 * out right to left.
 *
 * @param {{ x: number, width: number }} r a rect
 * @returns {number}
 */
export const startX = (r) => (rtl() ? r.x + r.width : r.x);
/**
 * The x of `r`'s end edge: its right, or its left where the interface is laid
 * out right to left.
 *
 * @param {{ x: number, width: number }} r a rect
 * @returns {number}
 */
export const endX = (r) => (rtl() ? r.x : r.x + r.width);

export const NEW_TAB_URL = Mosaic.NEW_TAB_URL;
export const DOWNLOADS_URL = Mosaic.DOWNLOADS_URL;
export const EXTENSIONS_URL = Mosaic.EXTENSIONS_URL;
export const PASSWORDS_URL = Mosaic.PASSWORDS_URL;
export const WELCOME_URL = Mosaic.WELCOME_URL;
export const HISTORY_URL = Mosaic.HISTORY_URL;
export const SETTINGS_URL = Mosaic.SETTINGS_URL;
export const BLOCKED_URL = Mosaic.BLOCKED_URL;
export const ERROR_URL = Mosaic.ERROR_URL;
export const CRASHED = "crashed"; // failedCode of a tab whose page's process died
/**
 * (Why a page failed, as Chromium says it: pages.mjs. One of these: its
 * certificate didn't check out.)
 *
 * @param {string|null} code a tab's failedCode
 * @returns {boolean}
 */
export const isCertificateError = (code) => /^ERR_CERT_/.test(String(code ?? ""));
/**
 * Whether `url` is our page `page` (one of the addresses above), with or
 * without something after it ("?..." or "#...").
 *
 * @param {string} url
 * @param {string} page the page's address, as NEW_TAB_URL or SETTINGS_URL
 * @returns {boolean}
 */
export const isPage = (url, page) => Mosaic.isPage(url, page);
/**
 * Whether `url` is one of our own pages (the new tab page, settings,
 * history...).
 *
 * @param {string} url
 * @returns {boolean}
 */
export const isOwnPage = (url) => Mosaic.isOwnPage(url);

// The buttons beside an address bar that can be put in another order by
// dragging them (the window's toolbar's, and a pane bar's), as they come.
export const BUTTONS = {
  toolbar: ["extensions", "downloads", "screenshot", "split", "palette"],
  pane: ["extensions", "downloads", "screenshot", "sticky", "split-right", "split-down", "close-pane"],
};
export const RECENT_DOWNLOADS = 6; // in the downloads button's menu
export const RECENT_FOR = 24 * 3600 * 1000; // ms a download counts as recent there

// The page area: below the tab strip and toolbar, inset by the gutter. Keep
// in sync with --strip-height, --toolbar-height and --gutter in ui/shell.css.
export const STRIP_HEIGHT = 48;
export const TOOLBAR_HEIGHT = 42;
export const BOOKMARKS_BAR_HEIGHT = 32; // the bookmarks bar under the toolbar, while it's shown (bookmarks-bar.mjs); --bookmarks-height in ui/shell.css
export const GUTTER = 8;
// In a split the toolbar isn't needed: the pages slide up over it, and back
// down to uncover it when the split ends (see foldToolbar).
export const TOOLBAR_MOTION = {
  hide: { duration: 420, ease: cubicBezier(0.4, 0, 0.2, 1) },
  show: { duration: 280, ease: cubicBezier(0.2, 0.8, 0.2, 1) },
};
export const SLIDE_FRAMES_LATE = 40; // ms without a frame from the UI before a timer steps the slide instead
// A pane coming into a split slides in; panes made bigger by one going are
// uncovered to their new size (see paneMotionFor). Stepped with the slide.
export const PANE_MOTION = { duration: 260, ease: cubicBezier(0.2, 0.8, 0.2, 1) };

export const GAP = 6; // space between panes, where the dividers sit
export const FRAME = 2; // focus outline around each pane when the window is split
// The least a pane is, where the window has room: as wide as its bar needs
// for back, reload, an address bar to read and type in, and its menu
// (ui/pane.js: fitBar), and tall enough for its bar and some of its page.
export const MIN_PANE = { width: 280, height: 200 };
export const NOTICE_FOR = 2500; // ms a word about what didn't happen stays
export const RADIUS = 8; // rounded page corners; keep in sync with --radius in ui/shell.css and ui/pane.css
// In a split (its toolbar folded away), with the sidebar put away, its
// button sits in the split's top corner on the sidebar's side, NOTCH px
// square, and the pane there bends round it, GAP from it, its outline's
// inner corner rounded by NOTCH_BEND (sidebar/place.mjs: sidebarNotch); bending
// in over NOTCH_MOTION once the panes are still. Keep in sync with
// ui/shell.css.
export const NOTCH = 32;
export const NOTCH_BEND = 12;
export const NOTCH_MOTION = { duration: 180, ease: cubicBezier(0.2, 0.8, 0.2, 1) };
export const STATE_EVERY = 50; // ms: what pages do by themselves reaches the windows this often at most

// A site's question (permissions), hanging under the start of the address bar.
export const PROMPT_WIDTH = 360;
export const PROMPT_WIDE = 584; // choosing a screen or window to share: their pictures side by side
export const PROMPT_LEFT = 114;
export const PROMPT_SIDES = 12;
export const PROMPT_BELOW = 16;
export const PROMPT_HIDE_ANIMATION = 150;
// Find in page: the bar, clear of the page's scrollbar. Keep in step with ui/find.css.
export const FIND_BAR_WIDTH = 514;
export const FIND_BAR_HEIGHT = 42;
export const FIND_SIDES = 12;
export const FIND_BELOW = 16;
export const FIND_RIGHT = 28;
export const FIND_HIDE_ANIMATION = 150;
export const HANG_OVERLAP = 1;
export const HANG_MOTION = {
  show: { duration: 220, ease: cubicBezier(0.2, 0.9, 0.3, 1) },
  hide: { duration: 160, ease: cubicBezier(0.42, 0, 1, 1) },
};

// Pane bars
export const BAR_HEIGHT = 100; // view height: the 76px bar plus 24px for its shadow to fade out in; keep in sync with ui/pane.css
export const DOCK_HEIGHT = 76; // the bar itself; a sticky bar pushes the page down by this much
export const DOCK_ANIMATION = 260; // ms for the page to slide when a bar becomes sticky or stops being sticky
export const HOT_ZONE = 20; // the pointer this close to a pane's top edge reveals its bar
export const REVEAL_DELAY = 90; // ms the pointer must stay there
export const HIDE_DELAY = 350; // ms after the pointer leaves the bar before it hides
export const HIDE_ANIMATION = 180; // ms; must outlast the conceal transition in ui/pane.css
// Input to a page that puts away the pane bars that are out (dismissBars):
// a press, a scroll or a key; not just the pointer passing over.
export const PAGE_INPUTS = ["mousedown", "wheel", "touchstart", "keydown"];
// Keys that are only held with others, which do nothing by themselves.
export const MODIFIER_KEYS = new Set([
  "Control",
  "Shift",
  "Alt",
  "AltGraph",
  "Meta",
  "OS",
  "Fn",
  "CapsLock",
  "NumLock",
  "ScrollLock",
]);
export const HOVER_POLL = 40; // ms between pointer checks near a pane's top (or a bar's out)
export const HOVER_AWAY_POLL = 120; // ...while it's elsewhere in the window
export const HOVER_IDLE_POLL = 250; // ...while it's outside it
export const HOVER_NEAR = 60; // px below a pane's bar that count as near it
export const PANE_COMMANDS = new Set(["back", "forward", "reload", "hard-reload", "stop", "split-right", "split-down"]);

// The split icon in the tab strip is a miniature of the layout.
export const MAP_AREA = { x: 0, y: 0, width: 40, height: 28 };
export const MAP_GAP = 3;

// Snap layouts
export const SNAP_PREVIEW = { x: 0, y: 0, width: 96, height: 60 };
export const SNAP_PREVIEW_GAP = 4;
export const SNAP_ANCHOR_COMMANDS = new Set(["split-right", "split-down"]);
export const SNAP_HIDE_ANIMATION = 160;
export const THUMBNAIL_WIDTH = 360;

// Tab hover previews (ui/preview.*)
export const PREVIEW_WIDTH = 300;
export const PREVIEW_PAD = 24;
export const PREVIEW_PAD_TOP = 6;
export const PREVIEW_MAP_HEIGHT = 150;
export const PREVIEW_HIDE_ANIMATION = 150;
export const PREVIEW_REFRESH = 2000;

// Hints for buttons (ui/tooltips.js asks for them; ui/tooltip.* draws them).
export const TIP_PAD = 8;
export const TIP_GAP = 6;
export const TIP_ROOM = 44;
export const NOTICE_TOP = 12;
export const FULLSCREEN_NOTICE = 4000;

// Address bar suggestions (suggestView). Row and padding match ui/suggest.css.
export const SUGGEST_ROW = 36;
export const SUGGEST_PAD = 6;
export const SUGGEST_SIDE = 6;
export const SUGGEST_OVERLAP = 1;
export const SUGGEST_BELOW = 24;
export const SUGGEST_ANIM = 200;
export const SUGGEST_DEBOUNCE = 200;
export const SUGGEST_REMOTE = 5;
export const SUGGEST_PAGES = 3;

/** Does nothing: for where a function is wanted and nothing's to be done. */
export const noop = () => {};

// Workspaces (workspaces.mjs; kept with the window: shell/keeping.mjs).
export const MAX_WORKSPACES = 30; // a window's, at most
export const WORKSPACE_NAME_MAX = 40; // characters
/**
 * A window's first workspace's name, in the user's language, till it's renamed.
 *
 * @returns {string}
 */
export const firstWorkspace = () => t("prompts-workspace-first");
/**
 * A new workspace's id: 'w', then a few letters and digits from the time and
 * chance.
 *
 * @returns {string}
 */
export const newWorkspaceId = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Whether `r` is a rect: its x, y, width and height all numbers (finite ones).
 *
 * @param {*} r
 * @returns {boolean}
 */
export function isRect(r) {
  return ["x", "y", "width", "height"].every((k) => Number.isFinite(r?.[k]));
}

/**
 * Whether `p` is a point: its x and y both numbers (finite ones).
 *
 * @param {*} p
 * @returns {boolean}
 */
export function isPoint(p) {
  return Number.isFinite(p?.x) && Number.isFinite(p?.y);
}

/**
 * `r` with `inset` taken off each of its sides (never less than no size).
 *
 * @param {{ x: number, y: number, width: number, height: number }} r
 * @param {number} inset px
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function insetRect(r, inset) {
  return {
    x: r.x + inset,
    y: r.y + inset,
    width: Math.max(0, r.width - inset * 2),
    height: Math.max(0, r.height - inset * 2),
  };
}

/**
 * Where `a` and `b` overlap (no size if they don't).
 *
 * @param {{ x: number, y: number, width: number, height: number }} a
 * @param {{ x: number, y: number, width: number, height: number }} b
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function intersectRect(a, b) {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(0, Math.min(a.x + a.width, b.x + b.width) - x),
    height: Math.max(0, Math.min(a.y + a.height, b.y + b.height) - y),
  };
}

/**
 * An outline through `points` ([x, y, radius] each, clockwise on the
 * screen, turning a right angle at each), its corners rounded: an SVG path.
 * (The same as ui/shell.js: roundedOutline.)
 *
 * @param {[number, number, number][]} points
 * @returns {string} the path's data (an SVG path's d)
 */
export function roundedOutline(points) {
  const n = points.length;
  const d = [];
  points.forEach(([x, y, radius], i) => {
    const [px, py] = points[(i + n - 1) % n];
    const [nx, ny] = points[(i + 1) % n];
    const r = Math.max(0, Math.min(radius, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2));
    const [ix, iy, ox, oy] = [Math.sign(x - px), Math.sign(y - py), Math.sign(nx - x), Math.sign(ny - y)];
    d.push(`${i ? "L" : "M"} ${x - ix * r} ${y - iy * r}`);
    // (Clockwise round a corner that turns right; the other way round one that turns left.)
    if (r) d.push(`A ${r} ${r} 0 0 ${ix * oy - iy * ox > 0 ? 1 : 0} ${x + ox * r} ${y + oy * r}`);
  });
  return `${d.join(" ")} Z`;
}

/**
 * What shows of something at `box` in the window (whole px), as a CSS
 * clip-path: the part `shown` (all of it for null), its corners rounded by
 * `radius`, less `cut` (a rect in the window at its top left or top right
 * corner: the sidebar's button in a split), bending round that by `bend`.
 * Null if the cut isn't at one of those corners of what shows.
 *
 * @param {{ x: number, y: number, width: number, height: number }} box
 * @param {{ x: number, y: number, width: number, height: number }|null} shown
 *   in the window, as `box` is
 * @param {number} radius px
 * @param {{ x: number, y: number, width: number, height: number }|null} cut
 *   null: no cut, so no clip-path
 * @param {number} bend px
 * @returns {string|null} a CSS path("..."), in px from `box`'s top left
 */
export function notchedClip(box, shown, radius, cut, bend) {
  const s = shown ?? box;
  const L = Math.max(0, Math.round(s.x - box.x));
  const T = Math.max(0, Math.round(s.y - box.y));
  const R = Math.min(box.width, Math.round(s.x + s.width - box.x));
  const B = Math.min(box.height, Math.round(s.y + s.height - box.y));
  if (!cut || R <= L || B <= T) return null;
  const x0 = Math.round(cut.x - box.x);
  const y0 = Math.round(cut.y - box.y);
  const x1 = x0 + Math.round(cut.width);
  const y1 = y0 + Math.round(cut.height);
  if (y0 > T || y1 <= T || y1 >= B) return null;
  let points = null;
  if (x0 <= L && x1 > L && x1 < R) {
    points = [
      [x1, T, radius],
      [R, T, radius],
      [R, B, radius],
      [L, B, radius],
      [L, y1, radius],
      [x1, y1, bend],
    ];
  } else if (x1 >= R && x0 < R && x0 > L) {
    points = [
      [L, T, radius],
      [x0, T, radius],
      [x0, y1, bend],
      [R, y1, radius],
      [R, B, radius],
      [L, B, radius],
    ];
  }
  return points && `path("${roundedOutline(points)}")`;
}

/**
 * `t` (0 to 1) of the way from `a` to `b`.
 *
 * @param {{ x: number, y: number, width: number, height: number }} a
 * @param {{ x: number, y: number, width: number, height: number }} b
 * @param {number} t
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function lerpRect(a, b, t) {
  const at = (from, to) => from + (to - from) * t;
  return { x: at(a.x, b.x), y: at(a.y, b.y), width: at(a.width, b.width), height: at(a.height, b.height) };
}

/**
 * Addresses a page may have opened in a tab or window, from its menu or as a
 * pop-up: web pages and pictures (data:image/...), not script (javascript:)
 * or a page's own blobs. A local file only from a local page, and never one
 * on another computer (file://server/...).
 *
 * @param {string} url
 * @param {string|null} fromUrl the address of the page opening it
 * @returns {boolean}
 */
export function openable(url, fromUrl) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol === "https:" || u.protocol === "http:") return true;
  // (Not an SVG picture: opened as a page of its own, its script would run.)
  if (u.protocol === "data:") return /^data:image\/(?!svg)/i.test(url);
  return u.protocol === "file:" && !u.host && /^file:/i.test(String(fromUrl ?? ""));
}

/**
 * How safe the connection to the page at `url` (as the address bar shows
 * it) is: 'secure', 'onion' (an onion site's: through Tor, encrypted all the
 * way, http or not), 'insecure', 'local', 'file', 'other', or null (nothing
 * to say: the new tab page).
 *
 * @param {string} url
 * @returns {string|null}
 */
export function securityOf(url) {
  if (!url) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return "other";
  }
  if (isOnion(url)) return "onion";
  if (parsed.protocol === "https:") return "secure";
  if (parsed.protocol === "http:")
    return /^(localhost|127(\.\d+){3}|\[::1\])$/i.test(parsed.hostname) ? "local" : "insecure";
  if (parsed.protocol === "file:") return "file";
  return "other";
}

/**
 * Whether `url` is an onion site's (reached only through Tor).
 *
 * @param {string} url
 * @returns {boolean}
 */
export function isOnion(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return (protocol === "http:" || protocol === "https:") && /\.onion\.?$/i.test(hostname);
  } catch {
    return false;
  }
}

/**
 * What a dialog in the menu view was answered with (ui/menu.js: its
 * fields, and whether its checkbox was ticked): { quiet, fields, choice }.
 *
 * @param {*} arg "quiet", or the answer as JSON
 * @returns {{ quiet?: boolean, fields?: object, choice?: string|null }} {} if
 *   it isn't either
 */
export function readAnswer(arg) {
  if (arg === "quiet") return { quiet: true };
  try {
    const answer = JSON.parse(String(arg ?? ""));
    return {
      quiet: answer?.quiet === true,
      fields: answer?.fields && typeof answer.fields === "object" ? answer.fields : {},
      choice: typeof answer?.choice === "string" ? answer.choice : null,
    };
  } catch {
    return {};
  }
}

/**
 * One of an address bar's suggestions, for `text`: a search, or an address.
 *
 * @param {string} text as typed
 * @returns {{ kind: string, text: string, title: string, hint: string }} kind:
 *   'url' or 'search'
 */
export function suggestion(text) {
  const target = normalizeInput(text);
  return { kind: target && !target.isSearch ? "url" : "search", text, title: text.trim(), hint: "" };
}

/**
 * An address as a suggestion shows it under a page's title.
 *
 * @param {string} url
 * @returns {string}
 */
export function shortUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

/**
 * "mailto:someone@example.com?subject=..." -> "someone@example.com"
 *
 * @param {string} link
 * @returns {string}
 */
export function emailAddress(link) {
  const address = link.replace(/^mailto:/i, "").split("?")[0];
  try {
    return decodeURIComponent(address);
  } catch {
    return address;
  }
}

/**
 * A menu's shortcut hints, as the platform shows them, in the
 * interface's language (keyLabel).
 *
 * @param {*} value a menu's model, or any part of it
 * @returns {*} a copy, each `hint` that's text as keyLabel writes it
 */
export const withKeyLabels = (value) =>
  Array.isArray(value)
    ? value.map(withKeyLabels)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value).map(([k, v]) => [
            k,
            k === "hint" && typeof v === "string" ? keyLabel(v) : withKeyLabels(v),
          ]),
        )
      : value;

/**
 * `sensitive`: from a private tab (or one with Tor), so kept out of Windows'
 * clipboard history and its cloud clipboard, as Firefox's private windows do.
 *
 * @param {string} text
 * @param {boolean} [sensitive=false]
 */
export function copyText(text, sensitive = false) {
  const helper = Cc["@mozilla.org/widget/clipboardhelper;1"].getService(Ci.nsIClipboardHelper);
  helper.copyString(String(text), null, sensitive ? helper.Sensitive : helper.NotSensitive);
}

/**
 * The text on the clipboard ("" if it has none, or it can't be read).
 *
 * @returns {string}
 */
export function readClipboardText() {
  try {
    const transferable = Cc["@mozilla.org/widget/transferable;1"].createInstance(Ci.nsITransferable);
    transferable.init(null);
    transferable.addDataFlavor("text/plain");
    Services.clipboard.getData(transferable, Ci.nsIClipboard.kGlobalClipboard, null);
    const data = {};
    transferable.getTransferData("text/plain", data);
    return data.value?.QueryInterface(Ci.nsISupportsString).data ?? "";
  } catch {
    return "";
  }
}
