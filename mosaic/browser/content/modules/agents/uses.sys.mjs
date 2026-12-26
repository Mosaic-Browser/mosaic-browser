// @ts-check
/**
 * @file
 * Who uses what, among the AI agents connected (Agents.sys.mjs): which tabs
 * each has opened, which it used last, which are being used now; whose turn
 * it is in a tab; and what was done lately, for the user to see. All of it in
 * memory, gone with the browser.
 */

const JUST_USED = 5000; // ms after a tab's last use that it's still shown as used
const JUST_OPENED = 1000; // ms a tab's new
const KEPT = 30; // things done, listed

/**
 * Something an agent did.
 *
 * @typedef {object} Deed
 * @property {number} at when, in ms
 * @property {string} agent its name
 * @property {import("chrome://mosaic/content/modules/agents/tools.sys.mjs").Tool["did"]} did
 * @property {string} site the page's it was in; "": none
 */

/**
 * What stands for a tab, whichever window it's in and whether or not it's asleep.
 *
 * @param {MosaicTab} tab
 * @returns {object}
 */
const keyOf = (tab) => /** @type {*} */ (tab.gtab.linkedBrowser).permanentKey;

/** Which agents use which tabs. */
export class TabUse {
  /** Whose a tab is: the agent's that opened it, or opened the one that did. @type {WeakMap<object, string>} */
  #owners = new WeakMap();
  /** The tab each agent used last. @type {Map<string, object>} */
  #last = new Map();
  /** When each was last used. @type {WeakMap<object, number>} */
  #used = new WeakMap();
  /** Those a page opened as an agent used it out of sight, just now: when. @type {WeakMap<object, number>} */
  #behind = new WeakMap();
  /** How many things are being done in each. @type {Map<object, number>} */
  #busy = new Map();
  /** Those whose pages were made to run at full speed, for an agent. @type {WeakSet<object>} */
  #running = new WeakSet();
  /** The end of the queue for each. @type {WeakMap<object, Promise<void>>} */
  #turns = new WeakMap();
  /** The last first. @type {Deed[]} */
  deeds = [];

  /**
   * @param {MosaicTab} tab
   * @param {string} agent its id
   */
  own(tab, agent) {
    this.#owners.set(keyOf(tab), agent);
  }

  /**
   * @param {MosaicTab} tab
   * @param {string} agent
   * @returns {boolean}
   */
  isOwn(tab, agent) {
    return this.#owners.get(keyOf(tab)) === agent;
  }

  /**
   * A tab was opened from another (a link of its page's): it's the same
   * agent's, if that's one's.
   *
   * @param {*} gtab Firefox's
   * @param {*} from Firefox's
   * @param {boolean} shown whether `from` shows
   */
  opened(gtab, from, shown) {
    const key = from.linkedBrowser.permanentKey;
    const agent = this.#owners.get(key);
    if (agent) this.#owners.set(gtab.linkedBrowser.permanentKey, agent);
    if (this.#busy.has(key) && !shown) this.#behind.set(gtab.linkedBrowser.permanentKey, Date.now());
  }

  /**
   * Whether a tab Firefox is about to show was only opened by a page an
   * agent's using out of sight. (Asked once: whoever shows it later may.)
   *
   * @param {*} gtab Firefox's
   * @returns {boolean}
   */
  staysBehind(gtab) {
    const key = gtab.linkedBrowser?.permanentKey;
    const at = this.#behind.get(key) ?? 0;
    this.#behind.delete(key);
    return Date.now() - at < JUST_OPENED;
  }

  /**
   * An agent uses a tab, from now on until what's returned is called.
   *
   * @param {MosaicTab} tab
   * @param {string} agent
   * @returns {() => void}
   */
  use(tab, agent) {
    const key = keyOf(tab);
    this.#last.set(agent, key);
    this.#running.add(key);
    this.#busy.set(key, (this.#busy.get(key) ?? 0) + 1);
    const used = () => {
      this.#used.set(key, Date.now());
      // (Not taken for a tab nobody's been to for long: resting.mjs.)
      if (tab.hiddenAt) tab.hiddenAt = Date.now();
    };
    used();
    return () => {
      used();
      const left = (this.#busy.get(key) ?? 1) - 1;
      if (left > 0) this.#busy.set(key, left);
      else this.#busy.delete(key);
    };
  }

  /**
   * Whether a tab's page still runs at full speed though no agent's using it
   * any more. (Asked once: it's slowed down then.)
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  runsForNothing(tab) {
    const key = keyOf(tab);
    return !this.using(tab) && this.#running.delete(key);
  }

  /**
   * @param {MosaicTab} tab
   * @param {string} agent
   * @returns {boolean} whether it's the one that agent used last
   */
  isLast(tab, agent) {
    return this.#last.get(agent) === keyOf(tab);
  }

  /**
   * Whether an agent's using a tab: right now, or a moment ago.
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  using(tab) {
    const key = keyOf(tab);
    return this.#busy.has(key) || Date.now() - (this.#used.get(key) ?? 0) < JUST_USED;
  }

  /**
   * Something done in a tab once whatever's being done in it is: two agents,
   * or one that asks for much at once, never have their clicks and keys mixed.
   *
   * @template T
   * @param {MosaicTab} tab
   * @param {() => Promise<T>} run
   * @returns {Promise<T>}
   */
  async inTurn(tab, run) {
    const key = keyOf(tab);
    const before = this.#turns.get(key);
    /** @type {() => void} */
    let done;
    const mine = new Promise((/** @type {(value?: *) => void} */ resolve) => (done = resolve));
    this.#turns.set(key, mine);
    try {
      await before;
      return await run();
    } finally {
      done();
    }
  }

  /**
   * Something done, listed; the same again in the same place, as one.
   *
   * @param {Deed} deed
   */
  did(deed) {
    const last = this.deeds[0];
    if (last && last.agent === deed.agent && last.did === deed.did && last.site === deed.site) last.at = deed.at;
    else this.deeds = [deed, ...this.deeds].slice(0, KEPT);
  }

  /**
   * An agent's gone: what was its isn't any more.
   *
   * @param {string} agent
   */
  forget(agent) {
    this.#last.delete(agent);
  }
}
