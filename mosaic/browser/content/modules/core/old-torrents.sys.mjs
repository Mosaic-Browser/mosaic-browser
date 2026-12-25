// @ts-check
/**
 * @file
 * What a profile has left of torrents, read: the browser downloaded them up
 * to 1.1.3, by Transmission's service, which kept each in the profile as a
 * .torrent file (a .magnet, the link alone, until its files were known), and
 * how far it had come as a .resume file. Which of them hadn't finished, for
 * Leftovers.sys.mjs to keep what another program needs to go on with them.
 */

const DEEPEST = 100; // lists and dictionaries within one another: more isn't a torrent's
const NAME_LONGEST = 200; // characters of a torrent's name, whoever made it wrote it

/**
 * A bencoded value (what .torrent and .resume files are): a number, a string
 * of bytes, a list, or a dictionary. Throws if `bytes` don't start with one,
 * whole.
 *
 * @param {Uint8Array} bytes
 * @returns {*} a number, a Uint8Array, an array, or a Map by its keys
 */
export function bdecode(bytes) {
  let at = 0;
  let depth = 0;
  const numberTo = (/** @type {number} */ end) => {
    const to = bytes.indexOf(end, at);
    const text = to < 0 || to - at > 20 ? "" : String.fromCharCode(...bytes.subarray(at, to));
    if (!/^-?\d+$/.test(text)) throw new Error("not a bencoded number");
    at = to + 1;
    return Number(text);
  };
  const string = () => {
    const length = numberTo(0x3a); // :
    if (length < 0 || at + length > bytes.length) throw new Error("a bencoded string cut short");
    at += length;
    return bytes.subarray(at - length, at);
  };
  const value = /** @type {() => *} */ () => {
    const kind = bytes[at];
    // i, a number; l, a list; d, a dictionary; each to its e.
    if (kind === 0x69) {
      at++;
      return numberTo(0x65);
    }
    if (kind !== 0x6c && kind !== 0x64) return string();
    if (++depth > DEEPEST) throw new Error("bencoded too deep");
    at++;
    const list = [];
    const dictionary = new Map();
    while (bytes[at] !== 0x65) {
      if (kind === 0x6c) list.push(value());
      else dictionary.set(textOf(string()), value());
    }
    at++;
    depth--;
    return kind === 0x6c ? list : dictionary;
  };
  return value();
}

/**
 * A bencoded string as text (its UTF-8); "" for anything else.
 *
 * @param {*} value
 * @returns {string}
 */
const textOf = (value) => (value instanceof Uint8Array ? new TextDecoder().decode(value) : "");

/**
 * `bytes` as a dictionary: an empty one if there are none, or they aren't one.
 *
 * @param {Uint8Array|null} bytes
 * @returns {Map<string, *>}
 */
function dictionaryOf(bytes) {
  try {
    const value = bytes && bdecode(bytes);
    return value instanceof Map ? value : new Map();
  } catch {
    return new Map();
  }
}

/**
 * Whether a torrent had finished, as its .resume file says: all that was
 * wanted of it had come. (Its "done-date" stays once it's been set, though
 * more of its files are asked for after: so that all of it's here is looked
 * at too, unless some of it wasn't wanted, "dnd".)
 *
 * @param {Map<string, *>} resume
 * @returns {boolean} false if it doesn't say
 */
function hadFinished(resume) {
  if (!(resume.get("done-date") > 0)) return false;
  const progress = resume.get("progress");
  const unwanted = resume.get("dnd");
  return (
    textOf(progress instanceof Map ? progress.get("blocks") : null) === "all" ||
    (Array.isArray(unwanted) && unwanted.some((one) => one === 1))
  );
}

/**
 * A torrent as it was kept, if it hadn't finished: what it's called, the
 * folder it was going to, and its magnet link, if that's all there was of
 * it. Null for one that had.
 *
 * @param {object} kept
 * @param {string} kept.id its file's name, without its ending
 * @param {Uint8Array|null} [kept.torrent=null] its .torrent file's
 * @param {string} [kept.magnet=""] its .magnet file's
 * @param {Uint8Array|null} [kept.resume=null] its .resume file's; null: there's none
 * @returns {{ name: string, folder: string, magnet: string }|null} `folder`
 *   and `magnet` "": not known
 */
export function unfinishedTorrent({ id, torrent = null, magnet = "", resume = null }) {
  const progress = dictionaryOf(resume);
  if (hadFinished(progress)) return null;
  const info = dictionaryOf(torrent).get("info");
  // (On a line of its own, in a list and as a file's name: no line breaks.)
  const flat = (/** @type {string} */ text) => text.replace(/[\0-\x1f\x7f\u2028\u2029]+/g, " ").trim();
  const link = flat(magnet);
  const name =
    textOf(progress.get("name")) ||
    textOf(info instanceof Map ? info.get("name") : null) ||
    new URLSearchParams(link.slice(link.indexOf("?") + 1)).get("dn") ||
    id;
  return {
    name: flat([...flat(name)].slice(0, NAME_LONGEST).join("")) || id,
    folder: flat(textOf(progress.get("destination"))),
    magnet: /^magnet:\?/i.test(link) ? link : "",
  };
}
