/**
 * @file
 * For the type checker alone (npm run types): what the sidebar's view
 * (ui/sidebar.js) is sent by its window (window/sidebar/): its state, and
 * what its own panels show. (Where it is: `SidebarGeometry`; a bookmark:
 * `BookmarkEntry`; a download: `ListedDownload`, all in window.d.ts. A tab
 * with sound: `MediaRow`, in menus.d.ts.)
 */

/** A pinned site or a custom panel, as its icon in the rail shows it (sidebar/view.mjs: sidebarSiteSummary). */
interface SidebarSiteSummary {
  id: string;
  title: string;
  /** A panel's: its page's address. */
  url?: string;
  /** A custom panel, not a site. */
  panel: boolean;
  /** Its picture's address (a panel's: its emoji or letters, drawn); "": none yet. */
  icon: string;
  /** The count its page's title has ("(3) Inbox"); "": none. */
  badge: string;
  /** Its page's running: not asleep, and opened since the browser started. */
  loaded: boolean;
  mobile: boolean;
  /** Its sign-ins are its own. */
  sandbox: boolean;
  sleep: boolean;
}

/** The pinned site's page that shows in the panel, for its header. */
interface SidebarSitePage {
  title: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  /** How safe its connection is: "secure", "onion", "insecure"...; none: not known yet. */
  security?: string;
  /** Where it really is: its host; the site that's pinned; and whether it's on another now. */
  where: { host: string; pinned: string; elsewhere: boolean };
}

/** The sidebar's state, as its view draws it (sidebar/view.mjs: sendSidebarState). */
interface SidebarViewState {
  /** Any of it's out; its icons are (not only over the page for a moment: `peeking`). */
  out: boolean;
  shown: boolean;
  peeking: boolean;
  /** The tab in front is a split: the sidebar's own button is atop its icons. */
  split: boolean;
  /** Its panel is out. */
  open: boolean;
  /** As it's set: the panel stays out, the page making room; its side; its panel's width, px. */
  pinned: boolean;
  side: "left" | "right";
  width: number;
  /** The panel chosen: one of its own ("bookmarks", "history"...), or "site:" and a pinned site's id; null: none. */
  panel: string | null;
  /** Its own panels that are in the rail, in order. */
  panels: string[];
  sites: SidebarSiteSummary[];
  /** The pinned site showing; null: none, or it isn't running. */
  site: SidebarSitePage | null;
  /** The panel showing is a custom one whose page is in another window's sidebar. */
  elsewhere: boolean;
  /** The page in front: its host, if notes can be kept for it (else ""), its address and its title. */
  host: string;
  pageUrl: string;
  pageTitle: string;
  /** Its measures, px: the rail's width, the header's height, its corners, the gap beside it, and how wide its panel may be. */
  sizes: { rail: number; header: number; radius: number; gap: number; minWidth: number; maxWidth: number };
}

/** A page visited, as the History panel lists it (History.sys.mjs: visits). */
interface ListedVisit {
  url: string;
  title: string;
  /** When, ms since 1970. */
  at: number;
}

/** A tab, as the Tabs panel lists it (sidebar/panel.mjs: everyWindowsTabs). */
interface ListedTab {
  id: string;
  title: string;
  url: string;
  icon: string;
  /** It's the one its pane shows; and the one that has the keyboard, in the window in front. */
  shown: boolean;
  active: boolean;
  asleep: boolean;
  playing: boolean;
  /** Its mark: a sandbox's, a private tab's or a Tor tab's, in its colour; null: none. */
  sandbox: { color: string; private: boolean; tor: boolean } | null;
}
/** One of a split's panes there, with its number in the split's layout (`ListedEntry.tree`). */
interface ListedPane {
  zone: number;
  focused: boolean;
  tabs: ListedTab[];
}
/** One of a strip's entries there: a tab (one pane), or a split. */
interface ListedEntry {
  id: string;
  /** It's the one its window shows. */
  front: boolean;
  pinned: boolean;
  split: boolean;
  /** A split's name, if it's been given one. */
  name: string | null;
  /** How it's laid out: a pane's number, or a split of two ({ dir, ratio, a, b }). */
  tree: Template;
  panes: ListedPane[];
}
/** A window there, with its strip's entries; this one first. */
interface ListedWindow {
  /** Its Shell's `uid`. */
  id: number;
  title: string;
  /** "normal", "private", "popup"... */
  kind: string;
  /** How many tabs it has. */
  count: number;
  entries: ListedEntry[];
}

/** What the Gaming mode panel shows (window/gaming.mjs: gamingPanel). */
interface GamingPanel {
  /** What it's doing, in words, and more about that ("": nothing more). */
  status: string;
  detail: string;
  on: boolean;
  /** Making way now (a game's in front). */
  active: boolean;
  /** It can be turned on here (Windows only). */
  windows: boolean;
  /** The game that turned it on; "": it wasn't one. */
  program: string;
  /** The browser's readings, each in words ("": not measured yet), against its limit if it has one. */
  readings: { id: string; label: string; value: string; limit: string }[];
  /** How many tabs it's put to rest. */
  rested: number;
}
