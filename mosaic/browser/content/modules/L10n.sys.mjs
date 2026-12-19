// @ts-check
/**
 * @file
 * The interface in the user's language. Our text is in Fluent files, as
 * Firefox's own is (locales/<locale>/mosaic/*.ftl, served as
 * resource://mosaic/locales/), registered with Firefox's (L10nRegistry)
 * as the browser starts, and their languages added to those Firefox can
 * show (availableLocales), so that the language the user's chosen
 * (Settings > Languages; Windows' own, unless they choose) is had of them:
 * what one doesn't have yet shows in English, as Fluent falls back. Our
 * pages take theirs as Firefox's own do (<link rel="localization">,
 * data-l10n-id), and what their scripts write through ui/l10n.js; the
 * window's code and our modules, through t(). An id is unique across all
 * the files (each starts with its file's name), so t() needn't be told
 * which file it's in.
 */

// The languages it's in: each one's code (as Firefox's language packs name
// them) and its name in itself. English first: what the rest fall back to.
const LOCALES = [
  { code: "en-US", name: "English" },
  { code: "ar", name: "العربية" },
  { code: "bn", name: "বাংলা" },
  { code: "cs", name: "Čeština" },
  { code: "de", name: "Deutsch" },
  { code: "es-ES", name: "Español" },
  { code: "fa", name: "فارسی" },
  { code: "fr", name: "Français" },
  { code: "he", name: "עברית" },
  { code: "hi-IN", name: "हिन्दी" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "it", name: "Italiano" },
  { code: "ja", name: "日本語" },
  { code: "ka", name: "ქართული" },
  { code: "ko", name: "한국어" },
  { code: "nl", name: "Nederlands" },
  { code: "pl", name: "Polski" },
  { code: "pt-BR", name: "Português (Brasil)" },
  { code: "ru", name: "Русский" },
  { code: "th", name: "ไทย" },
  { code: "tr", name: "Türkçe" },
  { code: "uk", name: "Українська" },
  { code: "ur", name: "اردو" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "zh-CN", name: "简体中文" },
  { code: "zh-TW", name: "繁體中文" },
];
// Our files (locales/<locale>/mosaic/<name>.ftl): the brand's name, then
// each part of the interface's.
const FILES = [
  "brand",
  "shell",
  "menus",
  "prompts",
  "sidebar",
  "settings",
  "newtab",
  "welcome",
  "passwords",
  "downloads",
  "history",
  "extensions",
  "warnings",
  "browser",
];
const SOURCE = "mosaic";
const PRE_PATH = "resource://mosaic/locales/{locale}/";
// Our name, in Firefox's own text in every language. A language pack brings
// Mozilla's (branding/brand.ftl: "Mozilla Firefox", in window titles and
// Firefox's dialogs); ours is put among each pack's files, after them, which
// is first in line (L10nRegistry tries a pack's last added first). The
// English file: a name isn't translated. (brand.properties, the older
// kind: branding/locales/jar.mn.)
const BRAND_PATH = "resource://app/localization/en-US/";
const BRAND_FILE = `${BRAND_PATH}branding/brand.ftl`;
const PACK_SOURCE = /^browser-(langpack-(.+)-browser)$/; // (a pack's: Extension.sys.mjs, Langpack)

// Fluent in Firefox doesn't keep a variable's text apart from what's around
// it (U+2068, U+2069: it's off, bug 1439018), so a name that runs the other
// way, with a number or a bracket at its end, gets mixed up with the rest
// ("3 · עבודה tabs"). Ours are: any with right-to-left letters, and all in a
// right-to-left language; never a single word or number, which can't be
// mixed up, and which a message may choose its words by ({ $kind -> }).
const RIGHT_TO_LEFT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]/u;
const ONE_WORD = /^[\w-]*$/;
/**
 * `args` with each that could get mixed up with the text around it kept apart
 * from it (between U+2068 and U+2069). Undefined if there are none.
 *
 * @param {Record<string, *>|null} args
 * @returns {Record<string, *>|undefined}
 */
function isolated(args) {
  if (!args) return undefined;
  const rtl = Services.locale.isAppLocaleRTL;
  /** @type {Record<string, *>} */
  const out = {};
  for (const [name, value] of Object.entries(args)) {
    out[name] =
      typeof value === "string" && !ONE_WORD.test(value) && (rtl || RIGHT_TO_LEFT.test(value))
        ? `\u2068${value}\u2069`
        : value;
  }
  return out;
}

let all = /** @type {Localization|null} */ (null); // a Localization of every file, for t()

/**
 * Our brand.ftl among a language pack's files (`id`, its L10nRegistry
 * metasource), for its `locales`; again if it's started again, to stay last.
 *
 * @param {string} id
 * @param {string[]} locales their codes
 */
function brandLangpack(id, locales) {
  const registry = L10nRegistry.getInstance();
  const name = `mosaic-brand-${id}`;
  if (registry.hasSource(name)) registry.removeSources([name]);
  registry.registerSources([new L10nFileSource(name, id, locales, BRAND_PATH, {}, [BRAND_FILE])]);
}

/**
 * The interface's languages: ours made known to Firefox as the browser starts,
 * the text an id says (t), and the language the user's chosen.
 */
export const L10n = {
  LOCALES,
  FILES,

  /** As the browser starts, before anything's shown. */
  start() {
    try {
      const codes = LOCALES.map((l) => l.code);
      L10nRegistry.getInstance().registerSources([new L10nFileSource(SOURCE, "app", codes, PRE_PATH)]);
      Services.locale.availableLocales = [...new Set([...Services.locale.availableLocales, ...codes])];
    } catch (error) {
      console.error("Mosaic Browser: the interface's languages", error);
    }
    // Our name in the language packs' text: those started already, and each
    // as it starts.
    try {
      for (const source of L10nRegistry.getInstance().getSourceNames()) {
        const [, id, code] = PACK_SOURCE.exec(source) ?? [];
        if (id) brandLangpack(id, [code]);
      }
    } catch (error) {
      console.error("Mosaic Browser: our name in the language packs", error);
    }
    // (As Firefox's own new tab page puts its text among a pack's:
    // AboutNewTabResourceMapping. Gone with the pack, so its languages go.)
    const langpack = (/** @type {*} */ subject, /** @type {string} */ topic) => {
      try {
        const { langpackId, languages } = subject.wrappedJSObject.langpack.startupData;
        const registry = L10nRegistry.getInstance();
        if (topic === "webextension-langpack-startup") brandLangpack(langpackId, languages);
        else if (registry.hasSource(`mosaic-brand-${langpackId}`))
          registry.removeSources([`mosaic-brand-${langpackId}`]);
      } catch (error) {
        console.error("Mosaic Browser: our name in a language pack", error);
      }
    };
    Services.obs.addObserver(langpack, "webextension-langpack-startup");
    Services.obs.addObserver(langpack, "webextension-langpack-shutdown");
  },

  /**
   * Our files `names` (without .ftl), for text had at once (formatValueSync).
   *
   * @param {...string} names
   * @returns {Localization}
   */
  of(...names) {
    return new Localization(
      names.map((name) => `mosaic/${name}.ftl`),
      true,
    );
  },

  /**
   * The text `id` says, in the language the interface is in, with its
   * `args` ({ name: value }) in their places, kept apart from it where they
   * need to be (isolated); the id itself if it says nothing (a mistake,
   * shown so).
   *
   * @param {string} id
   * @param {Record<string, *>|null} [args=null]
   * @returns {string}
   */
  t(id, args = null) {
    all ??= this.of(...FILES);
    return all.formatValueSync(id, isolated(args)) ?? id;
  },

  /**
   * The language the user's chosen (a code), or "" for Windows'.
   *
   * @returns {string}
   */
  chosen() {
    const asked = Services.prefs.getCharPref("intl.locale.requested", "");
    const code = asked.split(",")[0].trim();
    return LOCALES.some((l) => l.code === code) ? code : "";
  },

  /**
   * `code` chosen (one of LOCALES'), or "" for Windows' own. (An empty
   * list is "": Windows' languages, as firefox-branding.js has it from the
   * start. Not set at all, Firefox would show English.)
   *
   * @param {string} code
   */
  choose(code) {
    if (!code) Services.locale.requestedLocales = [];
    else if (LOCALES.some((l) => l.code === code)) Services.locale.requestedLocales = [code];
  },

  /**
   * The language the interface is in now.
   *
   * @returns {string} a BCP 47 code
   */
  current() {
    return Services.locale.appLocaleAsBCP47;
  },

  /**
   * The one of ours Windows' own language would have it in (English if
   * none of ours is Windows').
   *
   * @returns {string} its code
   */
  windows() {
    const os = Cc["@mozilla.org/intl/ospreferences;1"].getService(Ci.mozIOSPreferences).systemLocales;
    const [code] = Services.locale.negotiateLanguages(
      os,
      LOCALES.map((l) => l.code),
      "en-US",
      Services.locale.langNegStrategyLookup,
    );
    return code ?? "en-US";
  },
};
