/**
 * @file
 * For the type checker alone (npm run types): everything the settings page
 * shows, as Settings.sys.mjs reads it (state) and the page's scripts
 * (ui/pages/settings) draw it. Said once, here: a field one side renames is
 * noticed on the other.
 */

/** An AI agent let in, as the settings page shows it (Agents.sys.mjs: state). */
interface ShownAgent {
  id: string;
  name: string;
  /** How much it may do (core/agent-access.sys.mjs). */
  access: "look" | "browse" | "full";
  /** It has only the tabs it opens itself. */
  ownTabs: boolean;
  /** When it was let in, and last did something (ms since 1970); 0: never yet. */
  addedAt: number;
  usedAt: number;
}

/** How an agent's connected: what each kind of program is given, its key in it (Agents.sys.mjs: add, newKey). */
type AgentConnection = import("chrome://mosaic/content/modules/Agents.sys.mjs").Connection;

/** The sidebar's settings (Sidebar.sys.mjs: settings). */
interface SidebarSettings {
  enabled: boolean;
  side: "left" | "right";
  width: number;
  /** When it peeks out: "always", "split" or "never". */
  peek: string;
  splitButton: boolean;
  pinned: boolean;
  autoHide: boolean;
  shown: boolean;
  /** The panel open in it; null: none. */
  panel: string | null;
  /** Whether it has each panel of its own ("bookmarks", "history"...). */
  panels: Record<string, boolean>;
}

/** Tracking protection as Settings shows it (TrackingProtection.sys.mjs: state). */
interface TrackingState {
  enabled: boolean;
  blockTrackers: boolean;
  stripParams: boolean;
  hideSearchQueries: boolean;
  askNotToTrack: boolean;
  /** Cookies forgotten after so many minutes, if `on`. */
  thirdPartyCookies: { on: boolean; minutes: number };
  firstPartyCookies: { on: boolean; minutes: number };
  webrtc: boolean;
  hideReferrer: boolean;
  /** Sites whose cookies are kept. */
  keptSites: string[];
  mostMinutes: number;
}

/** A sidebar panel as Settings lists it (Panels.sys.mjs: list). */
interface ListedPanel {
  id: string;
  title: string;
  icon: string;
  keepRunning: boolean;
  shown: boolean;
  pageAccess: boolean;
}

/** A filter list as Settings > Ad blocking shows it (Shields.sys.mjs: state). */
type ShownList = import("chrome://mosaic/content/modules/Shields.sys.mjs").ShownList;

/** Ad blocking as Settings shows it (Shields.sys.mjs: state). */
interface AdblockState {
  enabled: boolean;
  autoUpdate: boolean;
  /** `unit`: "minutes", "hours" or "days". */
  updateEvery: { value: number; unit: string };
  updating: boolean;
  checkedAt: number;
  /** How the last check for new versions went, and when; null: none yet. */
  lastCheck: (UpdateResult & { at: number }) | null;
  /** How many rules are in force, in all. */
  rules: number;
  /** `on` of `total` lists of each kind are used. */
  categories: { id: string; name: string; about: string; on: number; total: number }[];
  lists: ShownList[];
  builtin: { name: string; lists: number; rules: number; changedAt: number; error: string }[];
  added: { url: string; on: boolean; title: string; rules: number; changedAt: number; error: string }[];
  /** The user's own filters, as written; how many rules they make, of how many lines. */
  filters: string;
  filterCount: number;
  filterLines: number;
}

/** Something decided for a site, as the settings page lists it (Sites.sys.mjs: siteSettings). */
type SiteItem = import("chrome://mosaic/content/modules/Sites.sys.mjs").SiteItem;

/** A secure DNS provider (DnsProviders.sys.mjs). */
type DnsProvider = import("chrome://mosaic/content/modules/DnsProviders.sys.mjs").DnsProvider;

/** The update check as it stands (Updates.sys.mjs: state). */
type UpdateState = import("chrome://mosaic/content/modules/Updates.sys.mjs").UpdateState;

/** A release in the changelog (Updates.sys.mjs: changelog). */
interface ChangelogRelease {
  version: string;
  /** In ms; null: not known. */
  date: number | null;
  /** Its page among the releases. */
  page: string;
  /** In Markdown. */
  notes: string;
  /** It's the one running. */
  current: boolean;
}

/** One of Mozilla's dictionaries, offered to add (Spelling.sys.mjs: offered). */
type OfferedDictionary = import("chrome://mosaic/content/modules/Spelling.sys.mjs").Offered;

/** Everything the settings page shows, by section (Settings.sys.mjs: state). */
interface SettingsState {
  general: {
    engine: string;
    engines: { id: string; name: string; icon: string }[];
    suggestions: boolean;
    completion: boolean;
    theme: string;
    /** One of `accents`' ids, "windows", or a colour ("#rrggbb"). */
    accent: string;
    accents: { id: string; name: string; light: string; dark: string }[];
    downloadsPinned: boolean;
    bookmarksBar: boolean;
    /** Where each is: "off", "toolbar", "sidebar"... */
    screenshotButton: string;
    mediaControls: string;
    buttonOrderChanged: boolean;
    /** "restore" or "newtab". */
    startup: string;
    sessionNotKept: boolean;
    /** true, false, or "unavailable". */
    defaultBrowser: boolean | string;
    externalLinks: string;
  };
  tabs: {
    restTabs: boolean;
    keepAsleep: boolean;
    hibernateAfter: import("chrome://mosaic/content/modules/core/rest-times.sys.mjs").RestTime;
    sleepAfter: import("chrome://mosaic/content/modules/core/rest-times.sys.mjs").RestTime;
    scrollableTabs: boolean;
    videoInPaneInSplits: boolean;
    volumeStep: number;
    volumeKey: "ctrl" | "shift" | "alt";
    openedTabs: "after" | "next" | "end";
    peekInSplit: "pane" | "split";
  };
  privacy: {
    shieldsEnabled: boolean;
    /** "off", one of `dnsProviders`' ids, or "custom" (`secureDnsOwn`). */
    secureDns: string;
    secureDnsUri: string;
    secureDnsOwn: string;
    dnsProviders: DnsProvider[];
    dnsGroups: string[];
    dnsDefault: string;
    dnsStrict: boolean;
    httpsOnly: boolean;
    fingerprinting: "off" | "standard" | "strict";
    protectedContent: boolean;
    googleSafeBrowsing: boolean;
    /** The security level whose settings are all in force; null: none's. */
    securityLevel: string | null;
  };
  sidebar: SidebarSettings;
  /** The AI agents let in, and what they connect to (Agents.sys.mjs: state); `windows`: this is Windows. */
  agents: {
    on: boolean;
    /** Why none can connect: "port", another program's using it; "": nothing's wrong. */
    problem: string;
    port: number;
    url: string;
    paused: boolean;
    list: ShownAgent[];
    windows: boolean;
  };
  /** Gaming mode's settings, and how it is now (Gaming.sys.mjs). */
  gaming: import("chrome://mosaic/content/modules/Gaming.sys.mjs").GamingSettings & {
    available: boolean;
    on: boolean;
    active: boolean;
    why: string | null;
    program: string;
  };
  shortcuts: { name: string; commands: { id: string; title: string; keys: string[]; defaults: string[] }[] }[];
  keyNames: Record<string, string>;
  sites: { site: string; items: SiteItem[] }[];
  /** `id`: its userContextId. */
  keptSandboxes: { id: number; name: string; color: string; sites: string[] }[];
  languages: {
    enabled: boolean;
    languages: { code: string; name: string; inUse: boolean; removable: boolean }[];
    /** The interface's: the one chosen ("": Windows's), the one shown, Windows's, and those there are. */
    display: { chosen: string; current: string; windows: string; locales: { code: string; name: string }[] };
  };
  adblock: AdblockState;
  tracking: TrackingState;
  panels: { list: ListedPanel[]; templates: { id: string; name: string; about: string }[] };
  downloads: {
    folder: string;
    chosen: boolean;
    ask: boolean;
  };
  newtab: {
    frosted: boolean;
    animated: boolean;
    /** 0 to 100. */
    blur: number;
    background: { name: string; source: string } | null;
  };
  about: {
    version: string;
    chromium: string;
    update: UpdateState;
    checkOnLaunch: boolean;
  };
}
