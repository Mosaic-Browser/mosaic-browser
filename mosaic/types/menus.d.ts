/**
 * @file
 * For the type checker alone (npm run types): what the menus' view
 * (ui/menu.js) draws, as the window sends it (window/menus.mjs: openMenu): a
 * tab's menu, a list of entries, or a question (`DialogModel`, in
 * window.d.ts).
 */

/** A tab with sound, as a row of the media controls has it (window/media.mjs: mediaSessions; ui/media-rows.js). */
interface MediaRow {
  key: string;
  title: string;
  artist: string;
  /** Its site's name. */
  site: string;
  artwork: string | null;
  icon: string | null;
  /** "none": sound with no player to control (a call, a game). */
  state: "playing" | "paused" | "none";
  /** Which of these its page handles. */
  keys: { previous: boolean; next: boolean; back: boolean; forward: boolean };
  /** 0 to 1. */
  volume: number;
  muted: boolean;
  /** It's in another window. */
  elsewhere: boolean;
}

/** An item of a menu (ui/menu.js: item). */
interface MenuRow {
  /** (Not said: what tells an item from the rows of another kind.) */
  kind?: "item";
  /** What's told to the window when it's chosen, and what goes with it. */
  id: string;
  arg?: string | null;
  label: string;
  /** Its label's a name (the user's own, a page's), not our words: it runs its own way, right to left or left to right. */
  isName?: boolean;
  /** One of ui/menu.js's icons' names; none: its space kept. */
  icon?: string | null;
  /** Said at its end: its shortcut, a username. */
  hint?: string;
  disabled?: boolean;
  /** Ticked or not; null, or not said: not one that is. */
  checked?: boolean | null;
  strong?: boolean;
  danger?: boolean;
  /** A picture for its icon (its address), and the icon in its place if that can't be loaded. */
  image?: string | null;
  imageFallback?: string;
  /** A tab group's colour, shown as a dot where the icon would be. */
  swatch?: string | null;
  /** A bookmark's or a folder's, in the bookmarks bar's menus. */
  guid?: string | null;
  /** Its entries, opening beside it: it isn't chosen itself. */
  submenu?: MenuEntry[] | null;
}
/** A download, in the downloads button's list. */
type MenuDownloadRow = ListedDownload & { kind: "download" };
/** An extension, in the extensions button's list (window/extensions.mjs: extensionsModel). */
interface MenuExtensionRow {
  kind: "extension";
  id: string;
  name: string;
  icon: string;
  iconDark: string;
  badge: string;
  hasButton: boolean;
  enabled: boolean;
  /** Where it's pinned: "toolbar", "address", or null. */
  place: string | null;
  /** Not allowed in the tab in front: the kind of tab that is, as it's said; null: allowed. */
  keptOut: string | null;
  keptOutKind: string | null;
}
/** A profile, in the profile button's menu: this one's card ("profile-card"), or another's row (window/profiles.mjs: profilesModel). */
interface MenuProfileRow<Kind = "profile-card" | "profile"> {
  kind: Kind;
  id: string;
  arg?: string;
  label: string;
  hint?: string;
  /** How its avatar looks. */
  initial: string;
  color: string;
  picture: string | null;
}
/** A tab with sound, in the media button's list. */
type MenuMediaRow = MediaRow & { kind: "media" };
/** One of a menu's entries; "-": the line between groups. */
type MenuEntry =
  | "-"
  | MenuRow
  | MenuDownloadRow
  | MenuExtensionRow
  | MenuProfileRow<"profile-card">
  | MenuProfileRow<"profile">
  | MenuMediaRow;

/** What a tab's menu shows, or a split's (window/menus.mjs: tabMenuModel). */
interface TabMenuModel {
  split: boolean;
  /** null: a tab in a pane, which can't be pinned. */
  pinned: boolean | null;
  /** A tab's, not a split's; null: not offered. */
  sandbox: {
    /** The sandbox it's in. */
    in: { number: number; private?: boolean; tor?: boolean } | null;
    /** The saved sandbox it's in; its page's site's saved ones; whether there are any at all. */
    kept: { id: number; name: string } | null;
    saved: { id: number; name: string; color: string }[];
    any: boolean;
    offered: boolean;
  } | null;
  /** Whether it can go into the sidebar. */
  sidebar: boolean;
  /** The other workspaces it can go to; null: not offered. */
  workspaces: { id: string; name: string }[] | null;
  /** Its tab group (`in`), and the others it can go into; null: not offered. */
  tabGroups: { in: object | null; others: { id: string; name: string; color: string }[] } | null;
  /** Which of these would do something. */
  rest: { hibernate: boolean; sleep: boolean; wake: boolean };
  muted: boolean;
  /** 0 to 1. */
  volume: number;
  /** A video of its page's that can be popped out, or is; null: none. */
  pip: { on: boolean } | null;
  videoInPane: { on: boolean } | null;
  /** The ways to close several: each only where it would close something. */
  close: { all: boolean; others: boolean; left: boolean; right: boolean };
}

/**
 * What ui/menu.js draws: a question (`dialog`), a list (`items`), or, with
 * neither, a tab's menu.
 */
interface MenuModel extends Partial<TabMenuModel> {
  items?: MenuEntry[];
  /** A list with rows wider than items: downloads, media. */
  wide?: boolean;
  /** One a page can bring up by itself: it doesn't take the keyboard to an item or an answer. */
  unasked?: boolean;
  dialog?: DialogModel;
}
