// @ts-check
/**
 * @file
 * The new tab page's own data: website shortcuts, splits saved from a tab's
 * menu to open again later, and its background picture. Kept in our
 * store's settings;
 * every new tab page that's open is told whenever it changes.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Icons: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").Icons,
 *   Decoder: typeof import("chrome://mosaic/content/modules/Decoder.sys.mjs").Decoder,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   keyLabel: typeof import("chrome://mosaic/content/modules/core/commands.sys.mjs").keyLabel,
 *   PlacesUtils: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Icons: "chrome://mosaic/content/modules/Icons.sys.mjs",
  Decoder: "chrome://mosaic/content/modules/Decoder.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  keyLabel: "chrome://mosaic/content/modules/core/commands.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const { normalizeInput, shownHost } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/url.sys.mjs");
const { zoneCount } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/snap-layouts.sys.mjs");
const { originOf, fetchBytes } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Icons.sys.mjs");

const SHORTCUTS = "home.shortcuts";
const SPLITS = "home.splits";
const ICONS = "home.siteIcons"; // (state) the shortcuts' and saved splits' icons, by site
const MAX_SHORTCUTS = 30;
const MAX_SPLITS = 30;
// (Only to keep what's read sane: more than a pane or a screen ever holds,
// panes being at least 280 by 200 px.)
const MAX_TABS_PER_PANE = 1000;
const MAX_ZONES = 1024;
const SUGGESTIONS = 8; // often-visited sites offered when adding a shortcut
const MAX_ICONS = 100; // sites whose icons are kept for the next start
const MAX_ICON_LENGTH = 100 * 1024; // characters of one (a data: address; a larger one's fetched again)
const MAX_ICONS_LENGTH = 2 * 1024 * 1024; // characters of all of them (they're in mosaic.json, written whole)
// How the shortcuts are laid out (Customize new tab): each row lined up to
// the left, the middle or the right; and the most in a row (0: as many as
// fit).
const SHORTCUTS_ALIGN = "home.shortcutsAlign";
const SHORTCUTS_PER_ROW = "home.shortcutsPerRow";
const ALIGNS = ["left", "center", "right"];
const MIN_PER_ROW = 2;
const MAX_PER_ROW = 12;
/**
 * The most shortcuts in a row, as a setting or the page says it: a whole number
 * from MIN_PER_ROW to MAX_PER_ROW; 0 (as many as fit) for anything else.
 *
 * @param {*} value
 * @returns {number}
 */
const perRowOf = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= MIN_PER_ROW && n <= MAX_PER_ROW ? n : 0;
};

/**
 * A new id for a shortcut or a saved split: `prefix`, then the time and a few
 * random characters.
 *
 * @param {string} prefix
 * @returns {string}
 */
const newId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
/**
 * `value` as text, trimmed, and no longer than `max` characters ('' for none).
 *
 * @param {*} value
 * @param {number} max
 * @returns {string}
 */
const text = (value, max) =>
  String(value ?? "")
    .trim()
    .slice(0, max);
/**
 * `index` as a place in a list `length` long: from 0 to `length` (after the
 * last); 0 for what isn't a number.
 *
 * @param {*} index
 * @param {number} length
 * @returns {number}
 */
const clampIndex = (index, length) => Math.max(0, Math.min(length, Number.parseInt(index, 10) || 0));

/**
 * A web address from what was typed ('' if it isn't one).
 *
 * @param {string} input
 * @returns {string} an http or https address
 */
function webUrl(input) {
  const target = normalizeInput(String(input ?? ""));
  return target && /^https?:/i.test(target.url) ? target.url : "";
}

/**
 * A split's layout as saved (see Layout.toTemplate): splits down to zone
 * numbers, each of 0..zones-1 exactly once. Null if it isn't one.
 *
 * @param {*} raw as it was read (from mosaic.json, or from a page)
 * @returns {import("chrome://mosaic/content/modules/core/layout.sys.mjs").TemplateSplit|null}
 *   `dir` 'row' or 'column', `ratio` kept within 0.1 to 0.9; `a` and `b`
 *   a split each, or a zone's number
 */
export function readTree(raw) {
  const seen = new Set();
  /**
   * @param {*} node
   * @param {number} depth
   * @returns {import("chrome://mosaic/content/modules/core/layout.sys.mjs").TemplateSplit|number|null}
   */
  const walk = (node, depth) => {
    if (depth > MAX_ZONES) return null;
    if (Number.isInteger(node)) {
      if (node < 0 || node >= MAX_ZONES || seen.has(node)) return null;
      seen.add(node);
      return node;
    }
    if (!node || (node.dir !== "row" && node.dir !== "column")) return null;
    const a = walk(node.a, depth + 1);
    const b = walk(node.b, depth + 1);
    if (a === null || b === null) return null;
    const ratio = Math.max(0.1, Math.min(0.9, Number(node.ratio) || 0.5));
    return { dir: node.dir, ratio, a, b };
  };
  const tree = walk(raw, 0);
  if (tree === null || typeof tree === "number") return null; // one pane isn't a split
  return [...seen].every((zone) => zone < seen.size) ? tree : null;
}

/**
 * A saved split's panes: per zone, its tabs ({ url, title, sandbox }; url
 * '' for a new tab page; sandbox 0, or which of the split's sandboxes it
 * was in, 1 and up: none of what was kept in it, only that it was; private,
 * whether that was a private tab's), which
 * one shows, and whether the pane's bar is pinned (sticky). `old`: the
 * panes as they were, for what an edit leaves out.
 *
 * @param {*} raw as they were read: an array, one pane for each zone
 * @param {number} zones how many the layout has
 * @param {SessionPane[]} [old=[]]
 * @returns {SessionPane[]|null} null if
 *   it isn't one pane for each zone; a tab: { url, title, sandbox, private }
 */
export function readPanes(raw, zones, old = []) {
  if (!Array.isArray(raw) || raw.length !== zones) return null;
  return raw.map((pane, zone) => {
    const tabs = (Array.isArray(pane?.tabs) ? pane.tabs : []).slice(0, MAX_TABS_PER_PANE).map((/** @type {*} */ t) => {
      const sandbox = sandboxOf(t?.sandbox);
      // (`tor`: a private tab with Tor's, saved by a version that had it. Its
      // page isn't opened any other way, nor its icon fetched, which would
      // show the site who's there: an empty private tab in its place.)
      const lost = t?.tor === true;
      return {
        url: t?.url && !lost ? webUrl(t.url) : "",
        title: lost ? "" : text(t?.title, 200),
        sandbox,
        private: Boolean(sandbox && (t?.private === true || lost)),
      };
    });
    if (!tabs.length) tabs.push({ url: "", title: "", sandbox: 0, private: false });
    const active = Math.max(0, Math.min(tabs.length - 1, Number.parseInt(pane?.active, 10) || 0));
    const sticky = typeof pane?.sticky === "boolean" ? pane.sticky : Boolean(old[zone]?.sticky);
    return { tabs, active, sticky };
  });
}

/**
 * Which of a saved split's sandboxes a tab was in (0: none).
 *
 * @param {*} raw
 * @returns {number}
 */
const sandboxOf = (raw) => {
  const n = Number.parseInt(raw, 10);
  return n >= 1 && n <= MAX_TABS_PER_PANE * MAX_ZONES ? n : 0;
};

/**
 * The pages a saved split's panes show (the page shows each one's icon).
 *
 * @param {SavedSplit} split a saved split, as `splits` reads it
 * @returns {string[]} not a new tab page's (it has no address)
 */
const shownUrls = (split) =>
  split.panes
    .map((p) => p.tabs[p.active] ?? p.tabs[0])
    .filter((tab) => tab?.url)
    .map((tab) => tab.url);

/**
 * "GitHub + YouTube", "GitHub + 2 more" (newtab.ftl).
 *
 * @param {SessionPane[]} panes as readPanes gives them
 * @returns {string} in the interface's language
 */
function nameFor(panes) {
  const names = panes.map((p) => {
    const tab = p.tabs[p.active];
    return tab.title || shownHost(tab.url) || lazy.L10n.t("newtab-split-new-tab");
  });
  if (names.length > 2) return lazy.L10n.t("newtab-split-name-more", { first: names[0], count: names.length - 1 });
  return names.length === 2
    ? lazy.L10n.t("newtab-split-name-two", { first: names[0], second: names[1] })
    : (names[0] ?? "");
}

// ---- The background picture ----------------------------------------------
//
// From a file on the PC or a link, a copy is kept in the profile
// (wallpaper/mosaic/), so it shows at once, offline too. The page is handed
// its address (backgroundImage), in Firefox's scheme for its own new tab
// page's wallpapers: only the browser's own pages may load one, never a
// website, and every page with it shares one decoded copy. (From a blob:
// address, each page decodes it again, some 70 MB each time; an image from
// resource: is never let go of.) It's never the picture as it came: that's
// decoded only in the decoder's sandboxed process (Decoder.sys.mjs), and
// what's kept (and shown) is the picture made from it, no larger than a 4K
// screen (a PNG if it's see-through in places, else a JPEG).

const BACKGROUND = "home.background"; // { file, type, source: 'file' | 'link', name, updatedAt }
const FROSTED = "home.frosted"; // panels behind the text, over the picture
const ANIMATED = "home.animated"; // whether the page fades and rises in as it opens (Customize): on unless turned off
const BLUR = "home.blur"; // how blurred the picture is, 0 (not at all) to 100
const MAX_BYTES = 40 * 1024 * 1024; // what's accepted, from a file or a link
const KEEP_BYTES = 8 * 1024 * 1024; // the most what's kept may be
const LINK_TIMEOUT = 20_000; // ms to fetch a picture from a link
const FOLDER = "mosaic"; // ours, in the folder that Firefox's scheme reads from (wallpaper/, in the profile)
const ADDRESS = `moz-newtab-wallpaper://${FOLDER}/`; // what's in it, as a page loads it
// What's made of a picture: at most 3840 px across and down; one of more
// than so many pixels isn't decoded.
const PICTURE = { box: 3840, maxPixels: 8192 * 8192, maxBytes: KEEP_BYTES };
/** @type {Record<string, string>} */
const TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
};
const EXTENSIONS = Object.fromEntries(Object.entries(TYPES).map(([ext, type]) => [type, ext]));
/**
 * How blurred, as a setting or the page says it: a whole number from 0 to 100
 * (0 for what isn't a number).
 *
 * @param {*} value
 * @returns {number}
 */
const toBlur = (value) => Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
/**
 * What's answered for a picture larger than MAX_BYTES: { error }, saying the
 * most one may be.
 *
 * @returns {{ error: string }}
 */
const tooBig = () => ({ error: lazy.L10n.t("newtab-background-too-big-max", { size: MAX_BYTES / 1024 / 1024 }) });
/**
 * What's answered for a picture that can't be read, or isn't one: { error }.
 *
 * @returns {{ error: string }}
 */
const unreadable = () => ({ error: lazy.L10n.t("newtab-background-unreadable") });

/**
 * The new tab page's background picture: the copy kept in the profile
 * (wallpaper/mosaic/), where it came from, and how it's shown over (frosted
 * panels, blur).
 */
class Background {
  /**
   * `store`: where its settings are kept.
   *
   * @param {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance} store our store (Store.instance)
   */
  constructor(store) {
    this.store = store;
    this.dir = PathUtils.join(PathUtils.profileDir, "wallpaper", FOLDER);
    this.oldDir = PathUtils.join(PathUtils.profileDir, "backgrounds"); // where 1.2 and before kept it
    this.moved = /** @type {Promise<void>|null} */ (null);
  }

  /**
   * What the page needs to know (not the picture itself).
   *
   * @returns {{ background: { source: string, name: string, updatedAt: number
   *   }|null, frosted: boolean, blur: number }} `background`: null for none;
   *   `blur` 0 to 100
   */
  info() {
    const bg = this.store.getSetting(BACKGROUND, null);
    return {
      background: bg && { source: bg.source, name: bg.name, updatedAt: bg.updatedAt },
      frosted: this.store.getSetting(FROSTED, true),
      blur: toBlur(this.store.getSetting(BLUR, 0)),
    };
  }

  /**
   * The picture's address, for the new tab page to load: the same for every
   * page, and another for another picture.
   *
   * @returns {Promise<string|null>} null for none, or if its file is gone
   */
  async image() {
    await this.moveOld();
    const bg = this.store.getSetting(BACKGROUND, null);
    if (!bg || !(await IOUtils.exists(PathUtils.join(this.dir, bg.file)))) return null;
    return ADDRESS + encodeURIComponent(bg.file);
  }

  /**
   * A picture kept by 1.2 or before (backgrounds/) moved to where they're kept
   * now: once, however many ask.
   *
   * @returns {Promise<void>} settled once it's there; one that can't be moved
   *   is left where it is
   */
  moveOld() {
    this.moved ??= (async () => {
      const file = this.store.getSetting(BACKGROUND, null)?.file;
      if (!file) return;
      const old = PathUtils.join(this.oldDir, file);
      if (!(await IOUtils.exists(old))) return;
      await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
      await IOUtils.move(old, PathUtils.join(this.dir, file));
      await IOUtils.remove(this.oldDir); // (only if it's empty now)
    })().catch(() => {});
    return this.moved;
  }

  /**
   * Panels behind the text, over the picture (`on`), or none: kept.
   *
   * @param {boolean} on
   */
  setFrosted(on) {
    this.store.setSetting(FROSTED, Boolean(on));
  }

  /**
   * How blurred the picture is, kept: 0 (not at all) to 100.
   *
   * @param {number} value
   */
  setBlur(value) {
    this.store.setSetting(BLUR, toBlur(value));
  }

  /**
   * Asks for a picture on the PC, over `window`, and uses it. Resolves to
   * { ok } or { error } ({ cancelled } if nothing was picked).
   *
   * @param {Window} window a browser window
   * @returns {Promise<{ ok?: boolean, error?: string, cancelled?: boolean }>}
   *   `error`: what to tell the user
   */
  async pick(window) {
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(window.browsingContext, lazy.L10n.t("newtab-background-picker"), Ci.nsIFilePicker.modeOpen);
    picker.appendFilter(
      lazy.L10n.t("newtab-background-picker-filter"),
      Object.keys(TYPES)
        .map((e) => `*${e}`)
        .join("; "),
    );
    const result = await new Promise((resolve) => picker.open(resolve));
    if (result !== Ci.nsIFilePicker.returnOK || !picker.file) return { cancelled: true };
    const file = picker.file.path;
    const type = TYPES[`.${file.split(".").pop().toLowerCase()}`];
    if (!type) return { error: lazy.L10n.t("newtab-background-not-picture") };
    let bytes;
    try {
      if ((await IOUtils.stat(file)).size > MAX_BYTES) return tooBig();
      bytes = await IOUtils.read(file);
    } catch {
      return unreadable();
    }
    return this.use(bytes, type, { source: "file", name: PathUtils.filename(file) });
  }

  /**
   * A picture as it came, made ours (in the decoder's process) and kept as
   * the background: { ok } or { error }.
   *
   * @param {Uint8Array} bytes
   * @param {string} type its MIME type, by its file's name or as its site
   *   served it
   * @param {{ source: string, name: string }} from `source`: 'file' or 'link';
   *   `name`: the file's name, or the link
   * @returns {Promise<{ ok?: boolean, error?: string }>} `error`: what to tell
   *   the user
   */
  async use(bytes, type, from) {
    const made = await lazy.Decoder.instance.picture(bytes, type, PICTURE);
    if (made?.failed === "big") return { error: lazy.L10n.t("newtab-background-too-big") };
    if (!made?.bytes) return unreadable();
    return this.keep(made.bytes, made.type, from);
  }

  /**
   * Fetches a picture from a link (http or https), with nothing of the
   * user's, up to MAX_BYTES. Not from a site on the safe browsing lists, nor
   * from this computer or its network by a redirect (Icons' fetchBytes:
   * only the link's own site, if it's one there, as it was typed).
   *
   * @param {string} link
   * @returns {Promise<{ ok?: boolean, error?: string }>} { ok }: it's the
   *   background now; `error`: what to tell the user
   */
  async fromLink(link) {
    let url;
    try {
      url = new URL(String(link).trim());
    } catch {
      return { error: lazy.L10n.t("newtab-background-not-link") };
    }
    if (!/^https?:$/.test(url.protocol)) return { error: lazy.L10n.t("newtab-background-not-http") };
    const unsafe = (/** @type {string} */ address) => Boolean(lazy.SafeBrowsing.instance.check(address));
    if (unsafe(url.href)) return { error: lazy.L10n.t("newtab-background-link-unsafe") };
    let got;
    try {
      got = await fetchBytes(url.href, MAX_BYTES, url.origin, { timeout: LINK_TIMEOUT });
    } catch {
      got = { failed: "failed" };
    }
    if (!got.bytes) {
      if (got.failed === "unsafe") return { error: lazy.L10n.t("newtab-background-link-unsafe") };
      if (got.failed === "big") return tooBig();
      if (got.failed === "status")
        return { error: lazy.L10n.t("newtab-background-link-error", { status: String(got.status) }) };
      if (got.failed === "slow") return { error: lazy.L10n.t("newtab-background-link-slow") };
      if (got.failed === "blocked") return { error: lazy.L10n.t("newtab-background-link-local") };
      return { error: lazy.L10n.t("newtab-background-link-failed") };
    }
    if (unsafe(got.url)) return { error: lazy.L10n.t("newtab-background-link-unsafe") };
    if (!EXTENSIONS[got.type]) return { error: lazy.L10n.t("newtab-background-link-not-picture") };
    return this.use(got.bytes, got.type, { source: "link", name: url.href });
  }

  /**
   * Saves a copy of one made ours as the background, in place of any
   * earlier one.
   *
   * @param {Uint8Array} data the picture made
   * @param {string} kept its type: 'image/png' or 'image/jpeg'
   * @param {object} details
   * @param {string} details.source 'file' or 'link'
   * @param {string} details.name the file's name, or the link (its first 500
   *   characters kept)
   * @param {number} [details.updatedAt=Date.now()] ms
   * @returns {Promise<{ ok: boolean }>}
   */
  async keep(data, kept, { source, name, updatedAt = Date.now() }) {
    await this.moveOld(); // (or the one before would be left behind)
    await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
    const file = `background-${Date.now().toString(36)}${EXTENSIONS[kept]}`;
    await IOUtils.write(PathUtils.join(this.dir, file), data);
    await this.removeFile();
    this.store.setSetting(BACKGROUND, { file, type: kept, source, name: String(name).slice(0, 500), updatedAt });
    return { ok: true };
  }

  /** No background picture any more: its file deleted, and the setting cleared. */
  async remove() {
    await this.moveOld();
    await this.removeFile();
    this.store.setSetting(BACKGROUND, null);
  }

  /**
   * The kept picture's file deleted, if there's one (the setting's left as it
   * is).
   */
  async removeFile() {
    const bg = this.store.getSetting(BACKGROUND, null);
    if (bg) await IOUtils.remove(PathUtils.join(this.dir, bg.file), { ignoreAbsent: true }).catch(() => {});
  }
}

// ---- The page's data -------------------------------------------------------

/**
 * The new tab page's data: its shortcuts, saved splits, their sites' icons and
 * its background, read and changed. There's one for the whole browser
 * (`Home.instance`).
 */
class HomeImpl {
  /**
   * Kept in our store. From now on the new tab pages are told when a site's
   * icon comes later.
   */
  constructor() {
    this.store = lazy.Store.instance;
    this.background = new Background(this.store);
    this.icons = null;
    this.notifyTimer = null;
    // An icon that comes later: the pages are told (once, for several).
    lazy.Icons.instance.onChange(() => this.notifySoon());
  }

  /**
   * (As they were written, read again as they're checked when written: what
   * mosaic.json says is any program of the user's to write, and one opened
   * from the page loads as an address typed. Web addresses only; anything
   * else in the list left out.)
   *
   * @returns {HomeShortcut[]} the website shortcuts, in their order
   */
  shortcuts() {
    const kept = this.store.getSetting(SHORTCUTS, []);
    return (Array.isArray(kept) ? kept : []).filter(
      (s) =>
        s &&
        typeof s === "object" &&
        typeof s.id === "string" &&
        typeof s.url === "string" &&
        /^https?:\/\//i.test(s.url),
    );
  }

  /**
   * Each saved one; one not given a name (named: false) named by its pages
   * as it's read, in the interface's language as it is then.
   *
   * @returns {SavedSplit[]} in their order (one just saved goes first)
   */
  splits() {
    const kept = this.store.getSetting(SPLITS, []);
    // (Each read as it's checked when saved: its layout, and its panes'
    // pages, web addresses only. One that isn't a split left out.)
    const read = (Array.isArray(kept) ? kept : []).flatMap((split) => {
      const tree = split && typeof split === "object" && typeof split.id === "string" ? readTree(split.tree) : null;
      const panes = tree && readPanes(split.panes, zoneCount(tree));
      return panes ? [{ ...split, name: text(split.name, 80), tree, panes }] : [];
    });
    return read.map((split) =>
      split.named === false ? { ...split, name: nameFor(split.panes) } : { ...split, named: true },
    );
  }

  /**
   * How the shortcuts are laid out: { align, perRow }.
   *
   * @returns {{ align: string, perRow: number }} `align`: 'left', 'center' or
   *   'right'; `perRow`: 0 for as many as fit
   */
  shortcutsLayout() {
    const align = this.store.getSetting(SHORTCUTS_ALIGN, "center");
    return {
      align: ALIGNS.includes(align) ? align : "center",
      perRow: perRowOf(this.store.getSetting(SHORTCUTS_PER_ROW, 0)),
    };
  }

  /**
   * How the shortcuts are laid out, changed: `align` ('left', 'center' or
   * 'right') and `perRow` (2 to 12; anything else is 0, as many as fit), each
   * only if it's given.
   *
   * @param {object} [layout]
   * @param {string} [layout.align]
   * @param {number} [layout.perRow]
   */
  setShortcutsLayout({ align, perRow } = {}) {
    if (ALIGNS.includes(align)) this.store.setSetting(SHORTCUTS_ALIGN, align);
    if (perRow !== undefined) this.store.setSetting(SHORTCUTS_PER_ROW, perRowOf(perRow));
  }

  /**
   * The icon of `url`'s site, if it's here now (Icons' forSite: else it's
   * fetched, and the pages are told once it's come).
   *
   * @param {string} url
   * @returns {string|null} a data: address; null until it's here, or if it has
   *   none
   */
  iconFor(url) {
    return lazy.Icons.instance.forSite(url);
  }

  /**
   * The pages visited most (from Firefox's history), by their addresses: view
   * makes sites of them.
   *
   * @param {number} limit how many, at most
   * @returns {Promise<string[]>} addresses
   */
  async topSites(limit) {
    const db = await lazy.PlacesUtils.promiseDBConnection();
    const rows = await db.executeCached(
      `SELECT url FROM moz_places
       WHERE hidden = 0 AND (url BETWEEN 'http:' AND 'http;' OR url BETWEEN 'https:' AND 'https;')
       ORDER BY frecency DESC LIMIT :limit`,
      { limit },
    );
    return rows.map((/** @type {mozIStorageRow} */ row) => row.getResultByName("url"));
  }

  /**
   * Whether the page comes in with its opening animation (the clock, then
   * the shortcuts and saved splits, fading and rising into place), or is
   * there at once: the user's choice in Customize, on to start with. A
   * private tab's page too.
   *
   * @returns {boolean}
   */
  animated() {
    return this.store.getSetting(ANIMATED, true) !== false;
  }

  /**
   * That choice, kept.
   *
   * @param {boolean} on
   */
  setAnimated(on) {
    this.store.setSetting(ANIMATED, Boolean(on));
  }

  /**
   * What a new tab page shows. `inSplit`: it's in a pane of a split, where
   * saved splits aren't offered (opening one there would nest splits).
   *
   * @param {boolean} inSplit
   * @returns {Promise<HomeView>}
   */
  async view(inSplit) {
    // Sites (not single pages) visited most, that aren't shortcuts already.
    const have = new Set(this.shortcuts().map((s) => shownHost(s.url)));
    const suggestions = [];
    for (const url of await this.topSites(SUGGESTIONS * 10).catch(/** @returns {string[]} */ () => [])) {
      const host = shownHost(url);
      if (!host || have.has(host)) continue;
      have.add(host);
      suggestions.push({ name: host, url: `${new URL(url).origin}/` });
      if (suggestions.length === SUGGESTIONS) break;
    }
    const splits = inSplit ? [] : this.splits();
    // The sites' icons, by address, for those that have one ready.
    const saved = this.savedIcons();
    /** @type {Record<string, string>} */
    const icons = {};
    for (const url of [...this.shortcuts().map((s) => s.url), ...splits.flatMap(shownUrls)]) {
      const icon = saved.get(originOf(url));
      if (icon) icons[url] = icon;
    }
    // (A suggestion's, only as Firefox kept it: sites only visited aren't
    // asked for theirs.)
    for (const { url } of suggestions) {
      const icon = lazy.Icons.instance.keptFor(url);
      if (icon) icons[url] = icon;
    }
    // (The footer's hints: the keys as they are now, named in the
    // interface's language; '' for a command without one.)
    const keys = { palette: lazy.keyLabel("Ctrl+K"), split: lazy.keyLabel("Ctrl+\\") };
    return {
      shortcuts: this.shortcuts(),
      maxShortcuts: MAX_SHORTCUTS,
      shortcutsLayout: this.shortcutsLayout(),
      splits,
      inSplit,
      suggestions,
      icons,
      keys,
      sandboxColors: lazy.Sandboxes.COLORS,
      animated: this.animated(),
      ...this.background.info(),
    };
  }

  /**
   * The icons of the shortcuts' and saved splits' sites, by site: as they
   * are now, or as they were (kept for the next start, so the page has them
   * at once while they're fetched again).
   *
   * @returns {Map<string, string>} site (its origin) to its icon, a data:
   *   address
   */
  savedIcons() {
    if (!this.icons) {
      const kept = this.store.getState(ICONS, null);
      this.icons = new Map(
        Object.entries(kept && typeof kept === "object" ? kept : {}).filter(
          ([site, icon]) =>
            originOf(site) === site &&
            typeof icon === "string" &&
            icon.length <= MAX_ICON_LENGTH &&
            icon.startsWith("data:image/png;base64,"),
        ),
      );
    }
    const icons = new Map();
    for (const url of [...this.shortcuts().map((s) => s.url), ...this.splits().flatMap(shownUrls)]) {
      const site = originOf(url);
      if (!site || icons.has(site) || icons.size === MAX_ICONS) continue;
      const icon = this.iconFor(url) ?? this.icons.get(site);
      if (icon) icons.set(site, icon);
    }
    const same = icons.size === this.icons.size && [...icons].every(([site, icon]) => this.icons.get(site) === icon);
    if (!same) {
      // (Kept for the next start: not one too long, nor more than so much in all.)
      let total = 0;
      const kept = [...icons].filter(
        ([, icon]) => icon.length <= MAX_ICON_LENGTH && (total += icon.length) <= MAX_ICONS_LENGTH,
      );
      this.store.setState(ICONS, Object.fromEntries(kept));
    }
    this.icons = icons;
    return icons;
  }

  /** Every new tab page that's open, in every window, is told. */
  notify() {
    lazy.Mosaic.forEachShell((shell) => shell.notifyHomePages());
  }

  /**
   * Every new tab page is told, a moment from now: once for several changes
   * that come together.
   */
  notifySoon() {
    if (this.notifyTimer) return;
    this.notifyTimer = lazy.setTimeout(() => {
      this.notifyTimer = null;
      this.notify();
    }, 100);
  }

  // ---- Shortcuts ----

  /**
   * A shortcut added, or changed (`raw.id` is one there is): `raw` is { id,
   * name, url }. With no name, it's called by its site. Nothing if `url` isn't
   * a web address; not added once there are MAX_SHORTCUTS.
   *
   * @param {{ id?: string, name?: string, url?: string }} raw as the page sent it
   */
  saveShortcut(raw) {
    const url = webUrl(raw?.url);
    if (!url) return;
    const name = text(raw?.name, 80) || shownHost(url);
    const list = [...this.shortcuts()];
    const at = list.findIndex((s) => s.id === raw?.id);
    if (at !== -1) list[at] = { ...list[at], name, url };
    else if (list.length < MAX_SHORTCUTS) list.push({ id: newId("k"), name, url });
    this.store.setSetting(SHORTCUTS, list);
    this.notify();
  }

  /**
   * Shortcut `id` taken off; the pages are told.
   *
   * @param {string} id
   */
  removeShortcut(id) {
    this.store.setSetting(
      SHORTCUTS,
      this.shortcuts().filter((s) => s.id !== id),
    );
    this.notify();
  }

  /**
   * Undoing a removal: back where it was.
   *
   * @param {{ id?: string, name?: string, url?: string }} raw the shortcut as it was
   * @param {number} index where it was in the list
   */
  restoreShortcut(raw, index) {
    const url = webUrl(raw?.url);
    const id = text(raw?.id, 40);
    const list = this.shortcuts().filter((s) => s.id !== id);
    if (!url || !id || list.length >= MAX_SHORTCUTS) return;
    list.splice(clampIndex(index, list.length), 0, { id, name: text(raw.name, 80) || shownHost(url), url });
    this.store.setSetting(SHORTCUTS, list);
    this.notify();
  }

  /**
   * Shortcut `id` moved to just before shortcut `beforeId`; to the end if that
   * isn't one.
   *
   * @param {string} id
   * @param {string|null} beforeId
   */
  moveShortcut(id, beforeId) {
    const list = [...this.shortcuts()];
    const from = list.findIndex((s) => s.id === id);
    if (from === -1 || id === beforeId) return;
    const [moved] = list.splice(from, 1);
    const to = list.findIndex((s) => s.id === beforeId);
    list.splice(to === -1 ? list.length : to, 0, moved);
    this.store.setSetting(SHORTCUTS, list);
    this.notify();
  }

  // ---- Saved splits ----

  /**
   * From a split's menu (Shell.describeSplit). Answers { error } (to show)
   * if it wasn't saved: with as many saved as there's room for, none is
   * dropped for it.
   *
   * @param {{ name?: string, tree?: *, panes?: * }} described
   * @returns {{ error: string }|null} null: saved
   */
  saveSplit(described) {
    const tree = readTree(described?.tree);
    const panes = tree && readPanes(described.panes, zoneCount(tree));
    if (!panes) return { error: lazy.L10n.t("newtab-split-not-saved") };
    if (this.splits().length >= MAX_SPLITS) return { error: lazy.L10n.t("newtab-splits-full", { count: MAX_SPLITS }) };
    // (A split with a name of its own, opened from one saved, keeps it.)
    const name = text(described.name, 80);
    const list = [
      { id: newId("s"), name: name || nameFor(panes), named: Boolean(name), tree, panes, savedAt: Date.now() },
      ...this.splits(),
    ];
    this.store.setSetting(SPLITS, list);
    this.notify();
    return null;
  }

  /**
   * Renamed or edited on the new tab page: its name, and the pages in each
   * pane and whether its bar is pinned (its layout stays as it was).
   *
   * @param {{ id?: string, name?: string, panes?: * }} raw without `panes`, they
   *   stay as they were
   */
  updateSplit(raw) {
    const list = [...this.splits()];
    const at = list.findIndex((s) => s.id === raw?.id);
    if (at === -1) return;
    const old = list[at];
    const panes = raw.panes === undefined ? old.panes : readPanes(raw.panes, zoneCount(old.tree), old.panes);
    if (!panes) return;
    const name = text(raw.name, 80);
    const named = Boolean(name) && name !== nameFor(old.panes) && name !== nameFor(panes);
    list[at] = { ...old, name: named ? name : nameFor(panes), named, panes };
    this.store.setSetting(SPLITS, list);
    this.notify();
  }

  /**
   * Saved split `id` taken off; the pages are told.
   *
   * @param {string} id
   */
  removeSplit(id) {
    this.store.setSetting(
      SPLITS,
      this.splits().filter((s) => s.id !== id),
    );
    this.notify();
  }

  /**
   * Undoing a removal: back where it was.
   *
   * @param {{ id?: string, name?: string, named?: boolean, tree?: *, panes?: *,
   *   savedAt?: number }} raw the saved split as it was
   * @param {number} index where it was in the list
   */
  restoreSplit(raw, index) {
    const tree = readTree(raw?.tree);
    const panes = tree && readPanes(raw.panes, zoneCount(tree));
    const id = text(raw?.id, 40);
    const list = this.splits().filter((s) => s.id !== id);
    if (!panes || !id || list.length >= MAX_SPLITS) return;
    const savedAt = Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now();
    const name = text(raw.name, 80);
    list.splice(clampIndex(index, list.length), 0, {
      id,
      name: name || nameFor(panes),
      named: raw.named ?? Boolean(name),
      tree,
      panes,
      savedAt,
    });
    this.store.setSetting(SPLITS, list);
    this.notify();
  }

  /**
   * Saved split `id`, as `splits` reads it; null if there's none.
   *
   * @param {string} id
   * @returns {SavedSplit|null}
   */
  findSplit(id) {
    return this.splits().find((s) => s.id === id) ?? null;
  }

  /**
   * A saved split's name, if it's one it was given (on the new tab page),
   * not the one its pages give it; else null.
   *
   * @param {{ name?: string, named?: boolean }} split as `splits` or `findSplit` gives it
   * @returns {string|null}
   */
  splitName(split) {
    const name = String(split?.name ?? "").trim();
    return split?.named && name ? name : null;
  }
}

/** @type {HomeImpl|null} */
let instance = null;

/** The way to the new tab page's data: `Home.instance`. */
export const Home = {
  /**
   * The new tab page's data, made the first time it's asked for.
   *
   * @type {HomeImpl}
   */
  get instance() {
    instance ??= new HomeImpl();
    return instance;
  },
};
