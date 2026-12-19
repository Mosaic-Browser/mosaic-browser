// @ts-check
/**
 * @file
 * Custom panels: the user's own pages in the sidebar, written in Settings >
 * Custom panels (HTML, CSS and JavaScript), each an icon in the sidebar
 * beside its pinned sites (Sidebar.sys.mjs keeps them in the same list,
 * as { id, kind: "panel", title, icon, sleep, shown, pageAccess }; the
 * window's sidebar shows them as it does a site, window/sidebar/).
 *
 * Each runs as a WebExtension of its own, made here and started as the
 * browser starts (not through the add-ons manager: not in the extensions'
 * list): its pages have an origin of their own (moz-extension://<uuid>/,
 * the same each time), so their storage is their own, out of reach of
 * sites, of files opened from the computer and of each other; they run in
 * the extensions' process, with no permission but desktop notifications,
 * none of a site's or a tab's, even one the user lets read the page
 * they're on (pageAccess): the browser reads it for that one, never a
 * private or Tor tab's (actors/MosaicPanelParent.sys.mjs). Each page has
 * the browser's API first (window.mosaic: apiScript), opening tabs and, so
 * let, reading the page.
 * Its files are in the profile (sidebar-panels/<id>/): what the user wrote
 * (source.json), and the page made from it (index.html, panel.css,
 * panel.js, the page's own <script>s each moved into a file of its own, as
 * an extension's page runs none written in it; and manifest.json, its
 * scripts allowed from the https sites the page names, and eval, unless
 * it reads pages: then its own files' alone).
 * Deleted, what it kept goes with it. Exported, it's a file of its own
 * (FILE_TYPE: what the user wrote, and how it runs), which imports as a new
 * panel, never let read pages until the user lets it.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Extension: *,
 *   ExtensionAddonObserver: *,
 *   AddonManager: *,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Extension: "resource://gre/modules/Extension.sys.mjs",
  ExtensionAddonObserver: "resource://gre/modules/Extension.sys.mjs",
  AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

const DIR = "sidebar-panels";
const ID_SUFFIX = "@panels.mosaic"; // (each one's extension: panel-<id>@panels.mosaic)
const MOST_FIELD = 1024 * 1024; // characters in each of its HTML, CSS and JavaScript
const MOST_HOSTS = 30; // https sites its scripts can come from
const VALID_ID = /^p[a-z0-9]{4,20}$/;
// (A script's address in the page, or an import's in a script: its site, allowed.)
const SCRIPT_SRC = /<script\b[^>]*\bsrc\s*=\s*["']?https:\/\/([a-z0-9.-]+(?::\d+)?)\//gi;
const IMPORT_FROM = /\bimport\b[^'"`;]*?['"`]https:\/\/([a-z0-9.-]+(?::\d+)?)\//gi;
// A panel as a file: its extension, and what it says it is.
const FILE_EXTENSION = "mosaicpanel";
const FILE_TYPE = "mosaic-panel";
const MOST_FILE = 4 * 1024 * 1024; // bytes of a panel's file, at most

// Ready-made ones to start from (Settings: New panel): each one's name, what
// it's for and a new one's title (their ids, in settings.ftl), and its code
// (its HTML made as it's chosen, its words in the browser's language).
const TEMPLATES = [
  {
    id: "blank",
    name: "settings-template-blank",
    about: "settings-template-blank-about",
    title: "settings-template-blank-title",
    icon: "✨",
    sleep: true,
    html: () =>
      `<h1>${escapeHtml(lazy.L10n.t("settings-template-blank-heading"))}</h1>\n<p>${escapeHtml(lazy.L10n.t("settings-template-blank-text"))}</p>\n`,
    css: "body {\n  font: 14px system-ui, sans-serif;\n  margin: 16px;\n}\n",
    js: "",
  },
  {
    id: "scratchpad",
    name: "settings-template-scratchpad",
    about: "settings-template-scratchpad-about",
    title: "settings-template-scratchpad",
    icon: "📝",
    sleep: true,
    html: () =>
      `<textarea id="pad" placeholder="${escapeHtml(lazy.L10n.t("settings-template-scratchpad-placeholder"))}" spellcheck="true"></textarea>\n`,
    css: "html, body {\n  height: 100%;\n  margin: 0;\n}\n#pad {\n  box-sizing: border-box;\n  width: 100%;\n  height: 100%;\n  padding: 16px;\n  border: 0;\n  outline: 0;\n  resize: none;\n  font: 14px/1.5 system-ui, sans-serif;\n  background: Canvas;\n  color: CanvasText;\n}\n",
    js: 'const pad = document.getElementById("pad");\npad.value = localStorage.getItem("pad") ?? "";\npad.addEventListener("input", () => localStorage.setItem("pad", pad.value));\n',
  },
];

const running = new Map(); // panel id -> its Extension, started
const starting = new Map(); // panel id -> its start (a promise of its Extension)
const stopping = new Map(); // panel id -> its stop (a promise)

/**
 * The id of panel `id`'s extension (panel-<id>@panels.mosaic).
 *
 * @param {string} id
 * @returns {string}
 */
const extensionId = (id) => `panel-${id}${ID_SUFFIX}`;
/**
 * Panel `id`'s folder in the profile (sidebar-panels/<id>).
 *
 * @param {string} id
 * @returns {string} its path
 */
const dirOf = (id) => PathUtils.join(PathUtils.profileDir, DIR, id);
/**
 * `value` as one of a panel's HTML, CSS or JavaScript: text, its lines all
 * ended by \n ("" for none).
 *
 * @param {*} value
 * @returns {string}
 */
const field = (value) => String(value ?? "").replace(/\r\n?/g, "\n");
/**
 * `text` safe to write into HTML, in an attribute's double quotes too (&, <, >
 * and " escaped).
 *
 * @param {*} text
 * @returns {string}
 */
const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * The https sites its scripts come from: those the page names (<script
 * src="https://...">), and those its scripts import from. Not a wildcard
 * (Firefox wouldn't take it), nor more than MOST_HOSTS.
 *
 * @param {string[]} texts its page and its scripts
 * @returns {string[]} each a host, with its port if it has one
 */
function scriptHosts(texts) {
  const hosts = new Set();
  for (const text of texts) {
    for (const pattern of [SCRIPT_SRC, IMPORT_FROM]) {
      for (const m of text.matchAll(pattern))
        if (!m[1].startsWith(".") && m[1].includes(".")) hosts.add(m[1].toLowerCase());
    }
  }
  return [...hosts].slice(0, MOST_HOSTS);
}

// The browser's API for a panel's page (mosaic.js, before its own scripts):
// window.mosaic, with openTab(url, { background }); and, if it may read
// the page the user's on (`pageAccess`), currentPage() ({ url, title,
// text, selection }; text and selection null for a page it can't read,
// the browser's own; null for a private or Tor tab) and
// onPageChange(callback) (another tab in front in its window, or that tab
// going somewhere: a function stopping it). Both asked of the browser
// (window.mosaicAsk: actors/MosaicPanelChild.sys.mjs), which reads the
// page itself: the panel has no permission to reach a site or a tab.
const PAGE_CHANGE_EVERY = 1000; // ms between looks at the page in front, while a panel's told of its changes
/**
 * The browser's API for a panel's page, as the script it's given (mosaic.js):
 * window.mosaic, with openTab(), and currentPage() and onPageChange(), which
 * throw unless the panel may read the page the user's on (`pageAccess`).
 *
 * @param {boolean} pageAccess
 * @returns {string} the script's text
 */
function apiScript(pageAccess) {
  return `// The browser's API for this panel (Panels.sys.mjs), written by the browser.
"use strict";
(() => {
  const canReadPages = ${pageAccess === true};
  const refused = () => new Error("This panel can’t read pages: turn on “Can read the page you’re on” for it in Settings › Custom panels.");
  const ask = window.mosaicAsk;
  window.mosaic = Object.freeze({
    canReadPages,
    async openTab(url, { background = false } = {}) {
      await browser.tabs.create({ url: String(url), active: !background });
    },
    async currentPage() {
      if (!canReadPages) throw refused();
      return ask("page");
    },
    onPageChange(callback) {
      if (!canReadPages) throw refused();
      let last = null;
      const look = async () => {
        const now = JSON.stringify(await ask("state").catch(() => null));
        if (last !== null && now !== last) callback();
        last = now;
      };
      look();
      const timer = setInterval(look, ${PAGE_CHANGE_EVERY});
      return () => clearInterval(timer);
    },
  });
})();
`;
}

/**
 * A short stamp of `text`, changing as it does.
 *
 * @param {string} text
 * @returns {string}
 */
function stamp(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}

/**
 * What it's made of, from what the user wrote: { files: { name: text }, hosts }.
 * Written as a whole page (<!doctype html> or <html>), it's kept so, with
 * the API, CSS and JavaScript added; otherwise it's the page's body. Its
 * files are named with a stamp of what's in them (?v=), as Firefox keeps an
 * extension's files as they first came: saved, they come anew.
 *
 * @param {object} source
 * @param {string} source.title
 * @param {string} source.html
 * @param {string} source.css
 * @param {string} source.js
 * @param {boolean} [source.pageAccess=false] whether it may read the page the
 *   user's on
 * @returns {{ files: Record<string, string>, hosts: string[] }}
 */
function pageFiles({ title, html, css, js, pageAccess = false }) {
  /** @type {Record<string, string>} */
  const files = {};
  const v = stamp(`${html}\n${css}\n${js}\n${pageAccess === true}`);
  let n = 0;
  // (Its own scripts, written in it, each moved into a file. A script ends
  // where a page's does: at </script with anything after it up to the >.)
  let page = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script(?:[\s/][^>]*)?>/gi, (all, attrs, body) => {
    if (/\bsrc\s*=/i.test(attrs) || !body.trim()) return all;
    const name = `inline-${++n}.js`;
    files[name] = body;
    return `<script${attrs} src="${name}?v=${v}"></script>`;
  });
  const module = /^\s*(import|export)\s/m.test(js);
  const api = `<script src="mosaic.js?v=${v}"></script>`;
  const style = `<link rel="stylesheet" href="panel.css?v=${v}">`;
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark">${api}<title>${escapeHtml(title)}</title>${style}`;
  const script = js.trim() ? `<script${module ? ' type="module"' : ""} src="panel.js?v=${v}"></script>` : "";
  if (/^\s*(<!doctype|<html[\s>])/i.test(page)) {
    if (/<head\b[^>]*>/i.test(page)) {
      const closed = /<\/head\s*>/i.test(page);
      page = page.replace(/<head\b[^>]*>/i, (open) => `${open}${api}${closed ? "" : style}`);
      if (closed) page = page.replace(/<\/head\s*>/i, `${style}</head>`);
    } else page = page.replace(/(<html[^>]*>)/i, `$1<head>${head}</head>`);
    page = /<\/body\s*>/i.test(page)
      ? page.replace(/<\/body\s*>(?![\s\S]*<\/body)/i, `${script}</body>`)
      : `${page}${script}`;
  } else {
    // (In the browser's language, and its direction, as its own pages are.)
    const lang = escapeHtml(Services.locale.appLocaleAsBCP47);
    const dir = Services.locale.isAppLocaleRTL ? "rtl" : "ltr";
    page = `<!doctype html>\n<html lang="${lang}" dir="${dir}"><head>${head}</head><body>\n${page}\n${script}</body></html>\n`;
  }
  files["index.html"] = page;
  files["mosaic.js"] = apiScript(pageAccess);
  files["panel.css"] = css;
  files["panel.js"] = js;
  return { files, hosts: scriptHosts([html, js, ...Object.values(files)]) };
}

/**
 * Its extension's manifest: its name (`title`, or a panel's usual one), no
 * permission but notifications, and where its scripts may come from: its own
 * files, the https sites `hosts` and eval; or, if it may read pages
 * (`pageAccess`), its own files alone.
 *
 * @param {string} id
 * @param {string} title
 * @param {string[]} hosts
 * @param {boolean} pageAccess
 * @returns {object}
 */
function manifest(id, title, hosts, pageAccess) {
  return {
    manifest_version: 2,
    name: title || lazy.L10n.t("settings-panel-default-name"),
    version: "1.0",
    browser_specific_settings: { gecko: { id: extensionId(id) } },
    // (No site's nor tab's permission, even for one that reads pages: the
    // browser reads the page for it. And one that does runs only its own
    // code: none from a site, which could change after it was looked at,
    // nor made as it runs.)
    permissions: ["notifications"],
    content_security_policy: pageAccess
      ? "script-src 'self'; object-src 'self'"
      : `script-src 'self' 'unsafe-eval'${hosts.map((h) => ` https://${h}`).join("")}; object-src 'self'`,
  };
}

/**
 * The custom panels: each one's extension started and stopped, its code read
 * and saved, and a panel deleted, exported to a file or made from one. For
 * Settings and each window's sidebar.
 */
export const Panels = {
  /**
   * The ready-made ones to start from, for Settings: each one's id, and its
   * name and what it's for in the browser's language.
   *
   * @type {{ id: string, name: string, about: string }[]}
   */
  get TEMPLATES() {
    return TEMPLATES.map(({ id, name, about }) => ({ id, name: lazy.L10n.t(name), about: lazy.L10n.t(about) }));
  },

  /**
   * Whether extension `extensionId` is one of ours, a panel's, started
   * here: not one installed that only takes a name like theirs.
   *
   * @param {string} extensionId
   * @returns {boolean}
   */
  isOwn(extensionId) {
    const id = /^panel-(.+)@panels.mosaic$/.exec(String(extensionId))?.[1];
    return Boolean(id && (running.get(id)?.id === String(extensionId) || starting.has(id)));
  },

  /** As the browser starts: each one's extension started. */
  async start() {
    await Promise.all(
      lazy.Sidebar.allPanels().map((p) =>
        this.run(p.id).catch((error) => console.error("Mosaic Browser: a custom panel", p.id, error)),
      ),
    );
  },

  /**
   * Its extension, started if it isn't (its page made first, if it never was);
   * one being stopped, once it has.
   *
   * @param {string} id
   * @returns {Promise<object>} its Extension (Firefox's), once started
   */
  run(id) {
    if (running.has(id)) return Promise.resolve(running.get(id));
    if (starting.has(id)) return starting.get(id);
    const start = (async () => {
      // (Saved, it's stopped and started again, and the sidebar asks for it
      // in between: two with the same id at once, and the old one stopping
      // takes the new one's place in Firefox with it.)
      await stopping.get(id);
      const dir = dirOf(id);
      // (Made anew from what the user wrote each time it starts: its
      // manifest the browser's own, with no permission but what that gives,
      // and nothing else in its folder. One put there, or changed, isn't
      // started as it is: it's started as the browser makes it.)
      await this.write(id, await this.source(id));
      const extension = new lazy.Extension(
        {
          id: extensionId(id),
          version: "1.0",
          resourceURI: Services.io.newURI(`${PathUtils.toFileURI(dir)}/`),
          signedState: lazy.AddonManager.SIGNEDSTATE_SIGNED,
          temporarilyInstalled: false,
          isPrivileged: false,
          incognitoOverride: "spanning",
          TEST_NO_ADDON_MANAGER: true,
          TEST_NO_DELAYED_STARTUP: true,
        },
        "ADDON_INSTALL",
      );
      await extension.startup();
      running.set(id, extension);
      return extension;
    })().finally(() => starting.delete(id));
    starting.set(id, start);
    return start;
  },

  /**
   * Its extension stopped (one still starting, once it has). Nothing if it
   * isn't running.
   *
   * @param {string} id
   */
  async stop(id) {
    const stop = (async () => {
      const extension = running.get(id) ?? (await starting.get(id)?.catch(/** @returns {null} */ () => null));
      running.delete(id);
      await extension?.shutdown().catch(() => {});
    })();
    stopping.set(id, stop);
    await stop;
    if (stopping.get(id) === stop) stopping.delete(id);
  },

  /**
   * Its page's address, once its extension's started (null till then).
   *
   * @param {string} id
   * @returns {string|null}
   */
  url(id) {
    const extension = running.get(id);
    return extension ? `${extension.baseURL}index.html` : null;
  },

  /**
   * Its page's address, as soon as it's started.
   *
   * @param {string} id
   * @returns {Promise<string|null>}
   */
  async whenReady(id) {
    await this.run(id);
    return this.url(id);
  },

  /**
   * What the user wrote: { html, css, js }.
   *
   * @param {string} id
   * @returns {Promise<{ html: string, css: string, js: string }>} each "" if
   *   nothing's kept, or it can't be read
   */
  async source(id) {
    const path = PathUtils.join(dirOf(id), "source.json");
    try {
      const kept = await IOUtils.readJSON(path);
      return { html: field(kept.html), css: field(kept.css), js: field(kept.js) };
    } catch (error) {
      // (There but unreadable: said, and kept aside as it was, before
      // anything's written over it.)
      if (error?.name !== "NotFoundError") {
        console.error("Mosaic Browser: a custom panel's code couldn't be read", id, error);
        await IOUtils.copy(path, `${path}.broken`).catch(() => {});
      }
      return { html: "", css: "", js: "" };
    }
  },

  /**
   * Its files written from what the user wrote; whether its manifest
   * changed (its extension, if running, to start again).
   *
   * @param {string} id
   * @param {object} source
   * @param {string} source.html
   * @param {string} source.css
   * @param {string} source.js
   * @param {string} [title] the one the sidebar has for it, unless given
   * @param {boolean} [pageAccess] as the sidebar has it, unless given
   * @returns {Promise<boolean>}
   */
  async write(
    id,
    { html, css, js },
    title = lazy.Sidebar.panel(id)?.title ?? "",
    pageAccess = lazy.Sidebar.panel(id)?.pageAccess === true,
  ) {
    const dir = dirOf(id);
    const { files, hosts } = pageFiles({ title, html, css, js, pageAccess });
    const manifestText = JSON.stringify(manifest(id, title, hosts, pageAccess), null, 2);
    const before = await IOUtils.readUTF8(PathUtils.join(dir, "manifest.json")).catch(() => "");
    await IOUtils.makeDirectory(dir, { ignoreExisting: true, createAncestors: true });
    /**
     * One of its files written, whole or not at all: what the user wrote
     * first, its only copy; the manifest last, as a page without one is made
     * again.
     *
     * @param {string} name
     * @param {string} text
     */
    const write = (name, text) => {
      const path = PathUtils.join(dir, name);
      return IOUtils.writeUTF8(path, text, { tmpPath: `${path}.tmp` });
    };
    await write("source.json", JSON.stringify({ html, css, js }));
    // (Nothing but what's made here: a file put in its folder otherwise, a
    // background script say, would be part of its extension.)
    const ours = new Set(["source.json", "source.json.broken", "manifest.json", ...Object.keys(files)]);
    for (const path of await IOUtils.getChildren(dir).catch(/** @returns {string[]} */ () => [])) {
      if (!ours.has(PathUtils.filename(path))) await IOUtils.remove(path, { recursive: true }).catch(() => {});
    }
    for (const [name, text] of Object.entries(files)) await write(name, text);
    await write("manifest.json", manifestText);
    return before !== manifestText;
  },

  /**
   * A panel made (no `id`) or changed: { id } once it's written and running
   * (its pages, wherever they're open, load again), or { error }.
   * `pageAccess`: whether it may read the page the user's on (left as it
   * was if not said; a new one may not, unless it's said).
   *
   * @param {object} panel
   * @param {string|null} [panel.id=null]
   * @param {string} panel.title
   * @param {string} panel.icon an emoji or a few letters; none: its title's
   *   first
   * @param {string} panel.html
   * @param {string} panel.css
   * @param {string} panel.js
   * @param {boolean} panel.sleep false: kept running
   * @param {boolean} [panel.pageAccess]
   * @param {string|null} [panel.template=null] a ready-made one's id, for a new
   *   panel: its code, title and icon, in place of those given
   * @returns {Promise<{ id?: string, error?: string }>} { id }, or { error }
   */
  async save({ id = null, title, icon, html, css, js, sleep, pageAccess, template = null }) {
    const from = !id && template ? TEMPLATES.find((t) => t.id === template) : null;
    const source = from
      ? { html: from.html(), css: from.css, js: from.js }
      : { html: field(html), css: field(css), js: field(js) };
    if (Object.values(source).some((text) => text.length > MOST_FIELD))
      return { error: lazy.L10n.t("settings-panel-too-big") };
    const name =
      String((from ? lazy.L10n.t(from.title) : title) ?? "")
        .trim()
        .slice(0, 60) || lazy.L10n.t("settings-panel-default-name");
    const glyph =
      [...String((from ? from.icon : icon) ?? "").trim()].slice(0, 4).join("") || name.slice(0, 1).toUpperCase();
    const keepRunning = from ? from.sleep === false : sleep === false;
    if (id && !lazy.Sidebar.panel(id)) return { error: lazy.L10n.t("settings-panel-missing") };
    if (id && !VALID_ID.test(id)) return { error: lazy.L10n.t("settings-panel-missing") };
    const panelId = id ?? `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    const access =
      typeof pageAccess === "boolean" ? pageAccess : id ? lazy.Sidebar.panel(id)?.pageAccess === true : false;
    try {
      const changed = await this.write(panelId, source, name, access);
      if (id) lazy.Sidebar.updatePanel(id, { title: name, icon: glyph, sleep: !keepRunning, pageAccess: access });
      else if (
        !lazy.Sidebar.addPanel({ id: panelId, title: name, icon: glyph, sleep: !keepRunning, pageAccess: access })
      ) {
        await IOUtils.remove(dirOf(panelId), { recursive: true }).catch(() => {});
        return { error: lazy.L10n.t("settings-panel-sidebar-full") };
      }
      if (changed && running.has(panelId)) {
        // (Its pages close first, kept out of the closed tabs, and are made
        // again once it's saved: window/sidebar/.)
        Services.obs.notifyObservers(null, "mosaic-panel-restarting", panelId);
        await this.stop(panelId);
      }
      await this.run(panelId);
      Services.obs.notifyObservers(null, "mosaic-panel-saved", panelId);
      return { id: panelId };
    } catch (error) {
      console.error("Mosaic Browser: saving a custom panel", error);
      return { error: String(error?.message ?? error) };
    }
  },

  /**
   * Deleted: out of the sidebar, its extension stopped, its files gone, and
   * what it kept (its storage, its cache) cleared.
   *
   * @param {string} id
   * @returns {Promise<{ removed: string }|{ error: string }>} { error } if
   *   there's no such panel
   */
  async remove(id) {
    if (!VALID_ID.test(id) || !lazy.Sidebar.panel(id)) return { error: lazy.L10n.t("settings-panel-missing") };
    lazy.Sidebar.removeSite(id);
    await this.stop(id);
    try {
      lazy.ExtensionAddonObserver.clearOnUninstall(extensionId(id));
    } catch (error) {
      console.error("Mosaic Browser: a custom panel's data", error);
    }
    await IOUtils.remove(dirOf(id), { recursive: true, ignoreAbsent: true }).catch(() => {});
    return { removed: id };
  },

  /**
   * For Settings: each panel. (The ready-made ones to start from: TEMPLATES.)
   *
   * @returns {object[]} each { id, title, icon, keepRunning, shown, pageAccess
   *   }
   */
  list() {
    return lazy.Sidebar.allPanels().map(({ id, title, icon, sleep, shown, pageAccess }) => ({
      id,
      title,
      icon,
      keepRunning: sleep === false,
      shown: shown !== false,
      pageAccess: pageAccess === true,
    }));
  },

  // ---- As a file ----

  FILE_EXTENSION,

  /**
   * Panel `id` as a file's text: what the user wrote, and how it runs
   * (whether it may read pages too, which an import doesn't take at its word).
   *
   * @param {string} id
   * @returns {Promise<string|null>} null if there's no such panel
   */
  async exported(id) {
    const panel = VALID_ID.test(id) ? lazy.Sidebar.panel(id) : null;
    if (!panel) return null;
    const { html, css, js } = await this.source(id);
    const file = {
      type: FILE_TYPE,
      version: 1,
      title: panel.title,
      icon: panel.icon,
      keepRunning: panel.sleep === false,
      readsPages: panel.pageAccess === true,
      html,
      css,
      js,
    };
    return `${JSON.stringify(file, null, 2)}\n`;
  },

  /**
   * Panel `id` written to the file at `path`: { ok } or { error }.
   *
   * @param {string} id
   * @param {string} path
   * @returns {Promise<{ ok: boolean }|{ error: string }>}
   */
  async exportTo(id, path) {
    const text = await this.exported(id);
    if (text === null) return { error: lazy.L10n.t("settings-panel-missing") };
    try {
      await IOUtils.writeUTF8(path, text);
      return { ok: true };
    } catch (error) {
      return { error: lazy.L10n.t("settings-panel-write-failed", { error: String(error?.message ?? error) }) };
    }
  },

  /**
   * A panel's file (`text`) made a new panel, never let read pages (asked
   * of the user, if it wants to): { id, title, readsPages } or { error }.
   *
   * @param {string} text
   * @returns {Promise<{ id?: string, title?: string, readsPages?: boolean,
   *   error?: string }>} readsPages: whether the file says it reads pages
   */
  async importText(text) {
    let file;
    try {
      file = JSON.parse(String(text ?? ""));
    } catch {
      return { error: lazy.L10n.t("settings-panel-not-a-file") };
    }
    if (
      file?.type !== FILE_TYPE ||
      typeof file !== "object" ||
      !["html", "css", "js"].every((k) => typeof (file[k] ?? "") === "string")
    )
      return { error: lazy.L10n.t("settings-panel-not-a-file") };
    if (!Number.isInteger(file.version) || file.version > 1) return { error: lazy.L10n.t("settings-panel-newer") };
    const made = await this.save({
      title: String(file.title ?? ""),
      icon: String(file.icon ?? ""),
      html: file.html ?? "",
      css: file.css ?? "",
      js: file.js ?? "",
      sleep: true,
      pageAccess: false,
    }); // (asleep till it's shown, whatever the file says: kept running only as the user chooses)
    return made.error
      ? made
      : { id: made.id, title: lazy.Sidebar.panel(made.id)?.title ?? "", readsPages: file.readsPages === true };
  },

  /**
   * The file at `path` imported (importText).
   *
   * @param {string} path
   * @returns {Promise<{ id?: string, title?: string, readsPages?: boolean,
   *   error?: string }>}
   */
  async importFrom(path) {
    try {
      if ((await IOUtils.stat(path)).size > MOST_FILE) return { error: lazy.L10n.t("settings-panel-file-too-big") };
      return await this.importText(await IOUtils.readUTF8(path));
    } catch (error) {
      return { error: lazy.L10n.t("settings-panel-read-failed", { error: String(error?.message ?? error) }) };
    }
  },

  /**
   * Its icon as the sidebar shows it: its emoji or letters, drawn.
   *
   * @param {string} glyph
   * @returns {string} a data: address (an SVG)
   */
  iconUrl(glyph) {
    const text = escapeHtml([...String(glyph || "?")].slice(0, 4).join(""));
    const size = [...String(glyph || "?")].length > 2 ? 9 : 13;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><text x="10" y="10.5" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI Emoji, Segoe UI, sans-serif" fill="#8a8f98">${text}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  },
};
