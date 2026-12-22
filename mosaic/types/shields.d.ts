/**
 * @file
 * For the type checker alone (npm run types): the shields, whose methods are
 * ShieldsImpl's own (Shields.sys.mjs) and those in its parts, each a file
 * (modules/shields), added to its own as it's loaded.
 */

type ShieldsOwn = import("chrome://mosaic/content/modules/Shields.sys.mjs").ShieldsOwn;
type ShieldsPart<File extends keyof ShieldsParts> = ShieldsParts[File]["part"];
interface ShieldsParts {
  lists: typeof import("chrome://mosaic/content/modules/shields/lists.sys.mjs");
  updates: typeof import("chrome://mosaic/content/modules/shields/updates.sys.mjs");
  "added-lists": typeof import("chrome://mosaic/content/modules/shields/added-lists.sys.mjs");
  scriptlets: typeof import("chrome://mosaic/content/modules/shields/scriptlets.sys.mjs");
  "my-filters": typeof import("chrome://mosaic/content/modules/shields/my-filters.sys.mjs");
  requests: typeof import("chrome://mosaic/content/modules/shields/requests.sys.mjs");
  uncloaking: typeof import("chrome://mosaic/content/modules/shields/uncloaking.sys.mjs");
  pages: typeof import("chrome://mosaic/content/modules/shields/pages.sys.mjs");
  cosmetics: typeof import("chrome://mosaic/content/modules/shields/cosmetics.sys.mjs");
}

// (An interface, not the types joined by &: a part's methods ask it what's on
// `this`, and it asks the part for its methods. An interface can wait.)
interface MosaicShields
  extends
    ShieldsOwn,
    ShieldsPart<"lists">,
    ShieldsPart<"updates">,
    ShieldsPart<"added-lists">,
    ShieldsPart<"scriptlets">,
    ShieldsPart<"my-filters">,
    ShieldsPart<"requests">,
    ShieldsPart<"uncloaking">,
    ShieldsPart<"pages">,
    ShieldsPart<"cosmetics"> {}

/**
 * Ghostery's engine, a request as it takes one and one of its filters
 * (vendor/ghostery.sys.mjs: FiltersEngine, Request). Anything, to the checker: the vendored file comes
 * without its types.
 */
type FiltersEngine = any;
type EngineRequest = any;
type EngineFilter = any;

/** One of the catalogue's lists (ShieldsCatalogue.sys.mjs). */
interface CatalogueList {
  key: string;
  name: string;
  category: string;
  url: string;
  homepage: string;
  tags: string[];
  /** The languages a language's list is for (BCP 47). */
  languages?: string[];
  /** Another list's key, that has this one in it already. */
  includedIn?: string;
}

/** A list that goes into the engine (shields/lists.sys.mjs: includedLists). */
interface IncludedList {
  url: string;
  /** One of the catalogue's. */
  key?: string;
  /** Fetched with another, for it (the trackers for uncloaking); one the user added. */
  companion?: boolean;
  added?: boolean;
}

/** What's noted of a list as it's kept (lists.json; shields/updates.sys.mjs: listText). */
interface ListNote {
  /** Its text's length as it came, before the lists it brings in. */
  size?: number;
  sha?: string;
  etag?: string;
  modified?: string;
  /** How many lists it brings in. */
  includes?: number;
  rules?: number;
  title?: string;
  version?: string;
  /** When its makers last changed it, when its filters last changed here, when it was last asked for (ms since 1970). */
  updatedAt?: number;
  changedAt?: number;
  checkedAt?: number;
  /** Why it couldn't be had, and when. */
  error?: string;
  failedAt?: number;
  /** Since when it's come too much smaller or bigger to be taken. */
  resizedSince?: number;
}

/** How making the engine again went (shields/updates.sys.mjs: update). */
interface UpdateResult {
  ok: boolean;
  /** Lists that changed; lists that couldn't be had. */
  changed: number;
  failed: number;
  /** Of our own lists, those not had yet: the engine's made without them. */
  missing?: number;
  error?: string;
}

/** A request as Firefox's webRequest tells of it (WebRequest.sys.mjs), as far as the shields read it. */
interface RequestDetails {
  url: string;
  /** "main_frame", "script", "image"... */
  type: string;
  method?: string;
  /** -1: not a tab's. */
  tabId: number;
  /** The page it's for, and what asked for it. */
  documentUrl?: string;
  originUrl?: string;
  frameAncestors?: { url: string }[];
  cookieStoreId?: string;
  incognito?: boolean;
}
