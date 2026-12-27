// @ts-check
/**
 * @file
 * One use of the browser by an AI agent, while it's being done: which tabs it
 * may use, how a tab's page is asked (MosaicAgentChild), and what came of it.
 * Every tool (tab-tools, page-tools and browser-tools.sys.mjs) goes through
 * here, so what an agent may not have is said in one place:
 *
 * - private tabs and windows aren't there for it at all;
 * - nor are other tabs than its own, for one the user keeps to those;
 * - the browser's own pages are in its list, but it can't look into them or
 *   use them;
 * - nor can it have the files in the browser's own folders.
 */
import { addressProblem, fileProblem, OWN_FILE } from "chrome://mosaic/content/modules/core/agent-access.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   FileUtils: *,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   Native: typeof import("chrome://mosaic/content/modules/Native.sys.mjs").Native,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const LINUX = Services.appinfo.OS === "Linux";
const LOAD_WAIT = 20 * 1000; // ms a page is given to load, before what's there is used
const LOOK_EVERY = 60; // ms
const STARTS_WITHIN = 180; // ms after something's done in a page, for it to start going somewhere
const PAGE_WAIT = 30 * 1000; // ms a page is given to answer
const KEY_TAKES = 60; // ms a key typed may take, at most
const STOPPED = "Stopped.";
const DIALOG_TEXT = 1000; // characters of a page's question told
const FRAMES_MAX = 40; // of a page looked into
const REF = /^(?:f(\d{1,6}))?e(\d{1,9})$/;

/** The kinds of file that only show, with no script of theirs to run. */
const ONLY_SHOWS = /^(application\/pdf|text\/(plain|csv|markdown)|image\/(?!svg)[\w.+-]+|(audio|video)\/[\w.+-]+)$/;

/** How many times pages have been asked: each asking's own number. */
let asks = 0;

/** Why something can't be done, for the agent to read. */
export class Trouble extends Error {}

/** The browser's own folders: the profile in use, where they all are and what lists them, each as it's written and as it is. @type {string[]|null} */
let ownFolders = null;

/**
 * Why no agent may have a file, by its path (agent-access: fileProblem).
 *
 * @param {string} path
 * @returns {string|null}
 */
export function pathProblem(path) {
  ownFolders ??= ["ProfD", "ProfLD", "DefProfRt", "DefProfLRt", "UAppData"].flatMap((name) => {
    try {
      const { path: folder } = Services.dirsvc.get(name, Ci.nsIFile);
      return [folder, lazy.Native.realPath(folder) ?? folder];
    } catch {
      return []; // (a profile started from a folder of its own has no others)
    }
  });
  // (Written wrong, it isn't looked for: a network path would be asked for by
  // that. As if it were where it says, for now: a short name's not wrong.)
  const problem = fileProblem(path, ownFolders, path, LINUX);
  if (problem) return problem;
  const real = lazy.Native.realPath(path);
  return (
    fileProblem(path, ownFolders, real, LINUX) ??
    (LINUX && real !== null && isInOneOf(real, ownFolders) ? OWN_FILE : null) ??
    (real === null && new lazy.FileUtils.File(path).exists() ? "That file can't be read." : null)
  );
}

/**
 * Whether a file is in one of `folders` by another way than its path says, on
 * Linux: a folder shown in a second place (a bind mount), or by another name
 * its disk has for it. Told by what each folder on the way to it is on its disk.
 *
 * @param {string} real the file's path, its links followed
 * @param {string[]} folders
 * @returns {boolean}
 */
function isInOneOf(real, folders) {
  const ids = new Set(folders.map((folder) => lazy.Native.idOnDisk(folder)));
  ids.delete(null);
  for (let way = /** @type {string|null} */ (real); way; way = PathUtils.parent(way))
    if (ids.has(lazy.Native.idOnDisk(way))) return true;
  return false;
}

/**
 * Why no agent may have a file, by its address (as pathProblem).
 *
 * @param {string} url
 * @returns {string|null}
 */
export function fileUrlProblem(url) {
  try {
    return pathProblem(Services.io.newURI(url).QueryInterface(Ci.nsIFileURL).file.path);
  } catch {
    return "That isn't a file's address.";
  }
}

/**
 * Why no agent may open a file, by its address: as fileUrlProblem; and only
 * those that just show. A page kept as a file runs its scripts there, which
 * may load any other file into it, the browser's own too: an agent could
 * have one downloaded, open it and read what it found. (The type's the one
 * Firefox opens it as: asked in the same way as it does.)
 *
 * @param {string} url
 * @returns {string|null}
 */
export function openFileProblem(url) {
  const problem = fileUrlProblem(url);
  if (problem) return problem;
  let type = "";
  try {
    const { file } = Services.io.newURI(url).QueryInterface(Ci.nsIFileURL);
    if (!file.exists()) return "There's no such file.";
    if (file.isFile()) type = Cc["@mozilla.org/mime;1"].getService(Ci.nsIMIMEService).getTypeFromFile(file);
  } catch {} // (a kind nobody knows)
  return ONLY_SHOWS.test(type)
    ? null
    : "Of this computer's files, only PDFs, pictures, sound, video and plain text can be opened. For a web page, serve it on this computer (http://localhost) and open that, or ask the user to open it.";
}

/**
 * What an agent named in a page: by its ref from a snapshot, a CSS selector,
 * or where it is.
 *
 * @typedef {{ ref?: string, selector?: string, x?: number, y?: number }} Named
 */

/**
 * A tab, and the window it's in.
 *
 * @typedef {{ shell: MosaicShell, tab: MosaicTab }} Place
 */

/**
 * How things stood before something was done, to say after what it changed.
 *
 * @typedef {{ at: number, url: string, tabs: Set<string>, dialog: TabDialog|null }} Before
 */

/**
 * What's numbered in each tab, by its browser's permanentKey: the next number
 * for a thing in its pages; and the frames that have had one, each's number
 * its place in the list (from 1).
 *
 * @type {WeakMap<object, { next: number, frames: number[] }>}
 */
const numbers = new WeakMap();

/**
 * @param {MosaicTab} tab
 * @returns {{ next: number, frames: number[] }}
 */
function numbersOf(tab) {
  const key = /** @type {*} */ (tab.gtab.linkedBrowser).permanentKey;
  const has = numbers.get(key) ?? { next: 1, frames: [] };
  numbers.set(key, has);
  return has;
}

/**
 * `ms` later; or as soon as `signal` says to stop, by throwing.
 *
 * @param {number} ms
 * @param {AbortSignal|null} signal
 * @returns {Promise<void>}
 */
export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Trouble(STOPPED));
    const stop = () => {
      lazy.clearTimeout(timer);
      reject(new Trouble(STOPPED));
    };
    const timer = lazy.setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal?.addEventListener("abort", stop, { once: true });
  });
}

/**
 * Whether a window is a private one: Firefox's own kind, or ours, whose tabs
 * are each in the private sandbox (a new one would be too).
 *
 * @param {MosaicShell} shell
 * @returns {boolean}
 */
const isPrivateWindow = (shell) => shell.private || shell.kind === "private";

/** One use of the browser, by one agent. */
export class Visit {
  /**
   * @param {import("chrome://mosaic/content/modules/Agents.sys.mjs").Agent} agent
   * @param {AbortSignal|null} signal aborted: whoever asked has gone
   * @param {import("chrome://mosaic/content/modules/agents/uses.sys.mjs").TabUse} uses who uses which tab
   */
  constructor(agent, signal, uses) {
    this.agent = agent;
    this.signal = signal;
    this.uses = uses;
    /** The tab it was about, for the list of what agents did. @type {Place|null} */
    this.about = null;
    /** The tabs it uses, each with what says it no longer does. @type {Map<MosaicTab, () => void>} */
    this.using = new Map();
  }

  /** It's over. */
  end() {
    for (const done of this.using.values()) done();
    this.using.clear();
  }

  // ---- Tabs ----

  /**
   * Whether the agent may know of a tab.
   *
   * @param {MosaicShell} shell
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  mayKnow(shell, tab) {
    const browser = tab.gtab.linkedBrowser;
    if (!browser || tab.gtab.closing || !shell.groupForTab(tab.id)) return false;
    // (The private window's, and a private tab's among others; asleep, one
    // has no browsing context to say so, but its sandbox does.)
    if (isPrivateWindow(shell) || browser.browsingContext?.usePrivateBrowsing) return false;
    if (lazy.Sandboxes.isPrivate(tab.gtab.userContextId)) return false;
    return !this.agent.ownTabs || this.uses.isOwn(tab, this.agent.id);
  }

  /**
   * The windows it may have tabs in, the one in front first.
   *
   * @returns {MosaicShell[]}
   */
  shells() {
    return [...lazy.Mosaic.shells]
      .filter((shell) => !isPrivateWindow(shell) && !shell.window.closed)
      .sort((a, b) => b.focusedAt - a.focusedAt);
  }

  /**
   * Every tab it may use.
   *
   * @returns {Place[]}
   */
  places() {
    return this.shells().flatMap((shell) =>
      [...shell.tabs.values()].filter((tab) => this.mayKnow(shell, tab)).map((tab) => ({ shell, tab })),
    );
  }

  /**
   * The tab meant: the one with this id; or, none given, the one it used
   * last, or the one the user's in.
   *
   * @param {string|undefined} id
   * @returns {Place}
   */
  place(id) {
    const places = this.places();
    let place;
    if (id !== undefined) {
      place = places.find(({ tab }) => tab.id === id);
      if (!place) throw new Trouble(`There's no tab ${id.slice(0, 20)}: list_tabs has those there are.`);
    } else {
      const front = this.shells()[0]?.focusedTab();
      place = places.find(({ tab }) => this.uses.isLast(tab, this.agent.id)) ?? places.find(({ tab }) => tab === front);
      if (!place) throw new Trouble("Say which tab (list_tabs has them), or open one with open_tab.");
    }
    this.about = place;
    if (!this.using.has(place.tab)) this.using.set(place.tab, this.uses.use(place.tab, this.agent.id));
    place.shell.runBehind(place.tab);
    return place;
  }

  /**
   * A window for a new tab: the one its tab is in, or the one in front.
   *
   * @returns {MosaicShell}
   */
  frontShell() {
    const shell = this.shells().find((each) => !each.popup);
    if (!shell) throw new Trouble("No window of the browser's is open.");
    return shell;
  }

  // ---- A tab's page ----

  /**
   * A tab's page ready to be looked at or used: woken if it was resting,
   * loaded, and a page an agent may look into.
   *
   * @param {Place} place
   * @returns {Promise<WindowGlobalParent>}
   */
  async page({ shell, tab }) {
    if (tab.hibernating || shell.asleep(tab)) {
      shell.wakeTab(tab, { load: true });
      await wait(STARTS_WITHIN, this.signal);
      shell.runBehind(tab);
    }
    await this.loaded(tab);
    const global = tab.gtab.linkedBrowser?.browsingContext?.currentWindowGlobal;
    if (tab.failedUrl && !this.mayLookInto(global))
      throw new Trouble(`That page didn't load (${tab.failedCode ?? "it failed"}): ${tab.failedUrl}`);
    if (!global || !this.mayLookInto(global))
      throw new Trouble(
        "That tab shows a page of the browser's own, which agents can't look into or use. Take it somewhere with navigate, or use another tab.",
      );
    return global;
  }

  /**
   * Whether an agent may look into a page: a website's, a file's (with full
   * access), an empty one, or a PDF as the browser shows it.
   *
   * @param {WindowGlobalParent|null|undefined} global
   * @returns {boolean}
   */
  mayLookInto(global) {
    const principal = global?.documentPrincipal;
    if (!principal || principal.isSystemPrincipal) return false;
    const spec = global.documentURI?.spec ?? "";
    // (A file's a file whoever it's shown as: a sandboxed frame's, a PDF.)
    if (/^file:/i.test(spec) && (addressProblem("file:///", this.agent.access) ?? fileUrlProblem(spec)) !== null)
      return false;
    if (principal.isNullPrincipal) return /^(about:blank|about:srcdoc|https?:|data:|blob:|file:)/.test(spec);
    if (principal.schemeIs("resource")) return principal.originNoSuffix === "resource://pdf.js";
    if (principal.schemeIs("file")) return /^file:/i.test(spec);
    return addressProblem(`${principal.scheme}://x/`, this.agent.access) === null;
  }

  /**
   * Whether an agent's script may run in a page: a website's. (Not a file's:
   * it can load other files into itself, the browser's own among them; nor
   * the PDF viewer's, which is the browser's.)
   *
   * @param {WindowGlobalParent} global
   * @returns {boolean}
   */
  mayRunIn(global) {
    const principal = global.documentPrincipal;
    if (/^file:/i.test(global.documentURI?.spec ?? "")) return false;
    return principal.isNullPrincipal || principal.schemeIs("http") || principal.schemeIs("https");
  }

  /**
   * Whether a picture may be taken of a page, by all that shows in it: no
   * frame of it a file an agent mayn't have, or one of the browser's pages.
   *
   * @param {WindowGlobalParent} page
   * @returns {boolean}
   */
  mayPicture(page) {
    return page.browsingContext
      .getAllBrowsingContextsInSubtree()
      .every((/** @type {CanonicalBrowsingContext} */ context) => {
        const global = context.currentWindowGlobal;
        const principal = global?.documentPrincipal;
        if (!principal) return true;
        if (principal.isSystemPrincipal) return false;
        const file = principal.schemeIs("file") || /^file:/i.test(global.documentURI?.spec ?? "");
        return file || principal.schemeIs("resource") ? this.mayLookInto(global) : true;
      });
  }

  /**
   * Waits for a tab's page to have loaded, or for LOAD_WAIT.
   *
   * @param {MosaicTab} tab
   * @param {number} [most=LOAD_WAIT] ms
   * @returns {Promise<boolean>} whether it has
   */
  async loaded(tab, most = LOAD_WAIT) {
    const by = Date.now() + most;
    while (tab.gtab.hasAttribute("busy")) {
      if (Date.now() > by || tab.dialogs?.length || tab.gtab.closing) return false;
      await wait(LOOK_EVERY, this.signal);
    }
    return true;
  }

  /**
   * A tab's page asked something (MosaicAgentChild), in the frame what's named
   * is in. It isn't waited for once the page asks the user something
   * (alert, confirm...): that's what keeps it from answering.
   *
   * @param {Place} place
   * @param {string} what
   * @param {{ target?: Named, to?: Named, [name: string]: * }} [data]
   * @returns {Promise<*>} its answer, with the frame it's of (`global`);
   *   { dialog: true } if a question came up instead
   */
  async ask(place, what, data = {}) {
    let global = await this.page(place);
    const targets = { target: this.named(place.tab, data.target), to: this.named(place.tab, data.to) };
    const inFrame = targets.target?.frame ?? targets.to?.frame;
    if (inFrame) global = this.frame(place, inFrame);
    if (targets.to && targets.to.frame !== targets.target?.frame && targets.to.x === undefined)
      throw new Trouble("Both have to be in the same frame of the page.");
    const plain = (/** @type {{ frame: number|null, target: object }|null} */ each) => (each ? each.target : undefined);
    let sent = { ...data, target: plain(targets.target), to: plain(targets.to) };
    // (A frame within the frame, and so on: as deep as a page has them.)
    for (let deep = 0; deep < 10; deep++) {
      if (what === "script" && !this.mayRunIn(global))
        throw new Trouble("Scripts can only be run in websites' pages, not in a file or the PDF viewer.");
      const answer = await this.askFrame(place, global, what, sent);
      if (answer.problem) throw new Trouble(answer.problem);
      if (answer.frame === undefined) return { ...answer, global };
      global = this.frame(place, answer.frame);
      sent = { ...sent, target: answer.x === undefined ? undefined : { x: answer.x, y: answer.y } };
    }
    throw new Trouble("That's too deep in frames.");
  }

  /**
   * One frame asked.
   *
   * @param {Place} place
   * @param {WindowGlobalParent} global the frame's
   * @param {string} what
   * @param {{ [name: string]: * }} data
   * @returns {Promise<*>} as `ask`; { problem } for what couldn't be done
   */
  async askFrame({ tab }, global, what, data) {
    if (this.signal?.aborted) throw new Trouble(STOPPED);
    const browser = tab.gtab.linkedBrowser;
    const count = numbersOf(tab);
    let prefix = "e";
    if (global.browsingContext !== browser.browsingContext) {
      const { id } = global.browsingContext;
      if (!count.frames.includes(id)) count.frames.push(id);
      prefix = `f${count.frames.indexOf(id) + 1}e`;
    }
    const known = new Set(tab.dialogs ?? []);
    const id = ++asks;
    let done = false;
    /** @type {Promise<*>} */
    const answer = (async () => {
      try {
        const said = await global
          .getActor("MosaicAgent")
          .sendQuery("MosaicAgent:Do", { ...data, what, id, next: count.next, prefix });
        count.next = Math.max(count.next, said?.next ?? 1);
        return said ?? { problem: "The page didn't answer." };
      } catch (error) {
        // (The page went as it was asked: what was done took it somewhere.)
        if (error?.name === "AbortError" || error?.name === "InvalidStateError") return { gone: true };
        console.error("Mosaic Browser: an agent's use of a page", error);
        return { problem: "The page couldn't do that." };
      } finally {
        done = true;
      }
    })();
    // (Typed a key at a time, it takes as long as there are keys.)
    const by = Date.now() + PAGE_WAIT + (data.slowly ? data.text.length * KEY_TAKES : 0);
    /** What it was asked, it goes on with no further. */
    const stop = () => {
      try {
        global.getActor("MosaicAgent").sendAsyncMessage("MosaicAgent:Stop", { id });
      } catch {} // (it's gone)
    };
    const asked = (async () => {
      while (!done) {
        try {
          await wait(LOOK_EVERY, this.signal);
        } catch (error) {
          stop();
          throw error;
        }
        if (tab.dialogs?.some((dialog) => !known.has(dialog))) return { dialog: true };
        if (Date.now() > by) {
          stop();
          return { problem: "The page is too busy to answer: try again, or reload it." };
        }
      }
      return answer;
    })();
    return Promise.race([answer, asked]);
  }

  /**
   * Every frame of a tab's page asked the same.
   *
   * @param {Place} place
   * @param {string} what
   * @param {object} [data]
   * @returns {Promise<Array<{ url: string, answer: * }>>} the page's own first;
   *   without those that didn't answer
   */
  async askAll(place, what, data = {}) {
    const page = await this.page(place);
    const contexts = page.browsingContext.getAllBrowsingContextsInSubtree().slice(0, FRAMES_MAX);
    const answers = await Promise.all(
      contexts.map(async (/** @type {CanonicalBrowsingContext} */ context) => {
        const global = context.currentWindowGlobal;
        if (!this.mayLookInto(global)) return null;
        const answer = await this.askFrame(place, global, what, data);
        if (answer.problem && context === page.browsingContext) throw new Trouble(answer.problem);
        return answer.problem || answer.dialog || answer.gone ? null : { url: global.documentURI?.spec ?? "", answer };
      }),
    );
    return answers.filter(Boolean);
  }

  /**
   * A tab's page as an outline, its frames' each in its place.
   *
   * @param {Place} place
   * @param {{ target?: Named, usable?: boolean }} data
   * @returns {Promise<{ lines: string[], cut: boolean }>}
   */
  async outline(place, data) {
    const first = await this.ask(place, "outline", data);
    if (!first.lines) return { lines: [this.asking(place.tab) || "The page went as it was looked at."], cut: false };
    let cut = first.cut;
    let frames = 0;
    /** @type {string[]} */
    const out = [];
    /**
     * @param {Array<{ in: number, text: string, frame?: number }>} lines
     * @param {number} deep
     */
    const put = async (lines, deep) => {
      for (const line of lines) {
        out.push("  ".repeat(line.in + deep) + line.text);
        if (line.frame === undefined || ++frames > FRAMES_MAX || deep > 40) continue;
        /** @type {WindowGlobalParent} */
        let global;
        try {
          global = this.frame(place, line.frame); // (one of this tab's, whatever the page's process says)
        } catch {
          continue;
        }
        const answer = await this.askFrame(place, global, "outline", { usable: data.usable });
        if (!answer.lines) continue;
        cut ||= answer.cut;
        await put(answer.lines, deep + (data.usable ? 0 : line.in + 1));
      }
    };
    await put(first.lines, 0);
    return { lines: out, cut };
  }

  /**
   * What's named, as its frame has it.
   *
   * @param {MosaicTab} tab
   * @param {Named|undefined} named
   * @returns {{ frame: number|null, target: { ref?: number, selector?: string, x?: number, y?: number }, x?: number }|null}
   */
  named(tab, named) {
    if (!named) return null;
    const { ref, selector, x, y } = named;
    if (ref !== undefined) {
      const parts = REF.exec(ref.trim().replace(/^\[?ref=|\]$/g, ""));
      if (!parts) throw new Trouble(`${ref.slice(0, 40)} isn't a ref: they're as a snapshot has them, like e12.`);
      const frame = parts[1] ? numbersOf(tab).frames[Number(parts[1]) - 1] : null;
      if (frame === undefined) throw new Trouble("That's not on the page any more: take a new snapshot for what is.");
      return { frame, target: { ref: Number(parts[2]) } };
    }
    if (selector !== undefined) return { frame: null, target: { selector } };
    if (x !== undefined && y !== undefined) return { frame: null, target: { x, y }, x };
    return null;
  }

  /**
   * A frame of a tab's page, by its number.
   *
   * @param {Place} place
   * @param {number} id
   * @returns {WindowGlobalParent}
   */
  frame({ tab }, id) {
    const context = /** @type {CanonicalBrowsingContext|null} */ (BrowsingContext.get(id));
    const global = context?.currentWindowGlobal;
    if (!global || context.top !== tab.gtab.linkedBrowser?.browsingContext)
      throw new Trouble("That's not on the page any more: take a new snapshot for what is.");
    if (!this.mayLookInto(global)) throw new Trouble("That's in a part of the page agents can't look into.");
    return global;
  }

  // ---- What came of it ----

  /**
   * How things stand, before something's done in a tab.
   *
   * @param {Place} place
   * @returns {Before}
   */
  before({ shell, tab }) {
    return {
      at: Date.now(),
      url: shell.urlOf(tab),
      tabs: new Set(this.places().map((each) => each.tab.id)),
      dialog: tab.dialogs?.[0] ?? null,
    };
  }

  /**
   * What something done in a tab came to, once its page has settled: where
   * the tab went, what it opened, what it asks.
   *
   * @param {Place} place
   * @param {Before} before
   * @returns {Promise<string[]>} a sentence for each; none: nothing more to say
   */
  async after(place, before) {
    const { shell, tab } = place;
    await wait(STARTS_WITHIN, this.signal);
    const done = await this.loaded(tab);
    const said = [];
    const asks = this.asking(tab);
    if (asks) said.push(asks);
    if (!shell.tabs.has(tab.id) || tab.gtab.closing) said.push("The tab has closed.");
    else if (shell.urlOf(tab) !== before.url) said.push(`The tab is now at ${this.titled(place)}.`);
    if (!done && !asks && shell.tabs.has(tab.id)) said.push("The page is still loading.");
    for (const each of this.places())
      if (!before.tabs.has(each.tab.id)) said.push(`It opened tab ${each.tab.id}: ${this.titled(each)}.`);
    // (Those this tab started: another may be the user's own.)
    for (const each of lazy.DownloadsList.instance.downloads.slice(0, 5)) {
      const from = BrowsingContext.get(each.source?.browsingContextId ?? 0);
      if (each.startTime < before.at || !from || from.top !== tab.gtab.linkedBrowser?.browsingContext) continue;
      said.push(`A download started: ${each.target?.path ? PathUtils.filename(each.target.path) : "a file"}.`);
    }
    return said;
  }

  /**
   * What a tab's page is asking, if it's asking something.
   *
   * @param {MosaicTab} tab
   * @returns {string} "": nothing
   */
  asking(tab) {
    const dialog = tab.dialogs?.[0];
    if (!dialog) return "";
    const model = dialog.model();
    const buttons = (model.buttons ?? []).map((/** @type {{ label: string }} */ button) => `"${button.label}"`);
    const words = [model.title, model.text].filter(Boolean).join(": ").slice(0, DIALOG_TEXT);
    return `The tab is waiting for an answer: ${words} (${buttons.join(" or ")}). Answer it with answer_dialog.`;
  }

  /**
   * A tab's page by its title and address.
   *
   * @param {Place} place
   * @returns {string}
   */
  titled({ shell, tab }) {
    const going = tab.gtab.hasAttribute("busy") ? tab.loadingUrl : null;
    // (The browser's own pages are by their titles alone.)
    const url = going && !/^(chrome|resource):/.test(going) ? going : shell.displayUrl(tab);
    return `${JSON.stringify(shell.titleOf(tab))}${url ? ` (${url})` : ""}`;
  }
}
