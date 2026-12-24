/**
 * @file
 * For the type checker alone (npm run types): what a window tells its own
 * view (ui/shell.js: the tab strip, the toolbar, a split's outlines) and each
 * pane's bar (ui/pane.js), everything they show (window/shell/state.mjs:
 * sendState). (An address bar's part: `NavState`, `EngineInfo`; the
 * downloads button's: `DownloadsSummary`; an extension's button:
 * `PinnedExtension`; the sidebar's button in a split: `SidebarNotch`, all in
 * window.d.ts.)
 */

/** A tab as a row of tabs shows it: a pane's (state.mjs: paneState), or the strip's entry for it. */
interface ShownTab {
  id: string;
  title: string;
  /** Its address, as it's shown. */
  url: string;
  /** Its icon's address; null: none. */
  favicon: string | null;
  loading: boolean;
  /** The one showing: in its pane, or the strip's entry in front. */
  active: boolean;
  /** Resting; and kept only as what's needed to bring it back. */
  asleep: boolean;
  hibernating: boolean;
  /** Playing sound that isn't muted; its camera, microphone or screen in use; muted. */
  audible: boolean;
  capturing: boolean;
  muted: boolean;
  /** An AI agent's using it (Agents.sys.mjs). */
  agent: boolean;
  sandbox: SandboxMark | null;
}

/** One pane of a split in small, in its entry's map: where it is in the map, and its sandbox's colour. */
type MapPane = Rect & { focused: boolean; sandbox: string | null };

/** An entry of the tab strip: a tab, or a split shown as one (state.mjs: groupSummary). A split's is its focused pane's tab's, with what's true of all of them. */
interface StripEntry extends ShownTab {
  /** A lone tab's id; null: a split. */
  tabId: string | null;
  pinned: boolean;
  /** The tab group it's in (its id); null: none. */
  tabGroup: string | null;
  /** A split's panes in small and their tabs' titles; null: a lone tab. */
  split: { map: MapPane[]; titles: string[] } | null;
}

/** A tab group as its label in the strip shows it (tab-groups.mjs: tabGroupsState). */
interface ShownTabGroup {
  id: string;
  /** "": not named. */
  name: string;
  /** Its colour, as CSS has it; which of the colours it is; and that colour's name in words. */
  color: string;
  colorName: string;
  colorLabel: string;
  /** Its tabs are folded away behind its label. */
  collapsed: boolean;
  /** How many tabs it has. */
  count: number;
  /** Just made: its name is asked for, under its label. */
  fresh: boolean;
}

/** A pane of the split in front, as its outline is drawn: where it is in the window, and its sandbox's colour. */
interface FramedPane {
  id: string;
  rect: Rect;
  focused: boolean;
  loading: boolean;
  sandbox: string | null;
}

/** The gap between a split's two sides, where it's dragged (core/layout.sys.mjs: Divider). */
interface ShownDivider {
  splitId: string;
  /** "row": its sides are side by side; "column": one over the other. */
  dir: string;
  rect: Rect;
  /** The split's own rectangle. */
  span: Rect;
  mirror?: boolean;
}

/** A pane sliding into a split or out of it, or uncovered as another goes (panes.mjs: movingPanes): what shows of it, and how opaque it is. */
interface MovingPane {
  id: string;
  rect: Rect;
  /** 0 to 1. */
  opacity: number;
  /** Going: no longer one of the state's panes. */
  leaving?: boolean;
}

/** A step of the pages' slide over the toolbar or off it (panes.mjs: "shell:slide"): what moves with them. */
interface SlideStep {
  /** How far below their place the pages are drawn, in px; and their corners'. */
  slide: number;
  pageRadius: number;
  moving: MovingPane[] | null;
  notch: SidebarNotch | null;
  /** What of the window the sidebar isn't over; null: all of it. */
  uncovered: Rect | null;
}

/** Everything a window's own view shows (state.mjs: sendState, "shell:state"). */
interface WindowViewState extends SlideStep {
  /** The gap between a split's panes, in px. */
  gap: number;
  /** The entry in front is a split. */
  split: boolean;
  /** The strip's entries, in order (the workspace in front's). */
  groups: StripEntry[];
  tabGroups: ShownTabGroup[];
  /** The workspace in front, and how many tabs it has; null: there's only one. */
  workspace: { name: string; count: number } | null;
  panes: FramedPane[];
  dividers: ShownDivider[];
  /** A page's pop-up: its one tab, its address not to be typed in. */
  popup: boolean;
  /** A private or sandbox window's mark; null: an ordinary one. */
  windowKind: { kind: string; color: string } | null;
  bookmarksBar: boolean;
  /** The tab in front's; none: there's none yet. */
  nav?: NavState | null;
  engine: EngineInfo;
  /** A hotfix found, told of by the update button: its version; null: none. */
  update: string | null;
  profile: { name: string; initial: string; color: string; picture: string | null } | null;
  /** The media button's: how many tabs have sound, and whether one's playing; null: no button. */
  media: { count: number; playing: boolean } | null;
  /** The AI agents' button's: whether one's at it, and whether they're paused; null: no button. */
  agents: { busy: boolean; paused: boolean } | null;
  /** The gaming button's; null: no button. */
  gaming: { active: boolean; why: string; program: string } | null;
  downloads: DownloadsSummary | null;
  downloadsPinned: boolean;
  extensions: { pinned: PinnedExtension[] } | null;
  /** The toolbar's buttons' ids, in the order they're put; null: as they come. */
  buttonOrder: string[] | null;
  /** Where the screenshot button is: "toolbar", "address" or "off". */
  screenshotButton: string;
  /** The sidebar: its side, whether it peeks out, is shown, and is out beside the pages; null: none here, nor its button. */
  sidebar: { side: string; peek: boolean; shown: boolean; out: boolean } | null;
  /** The welcome tour is in front: the window's own controls are put away. */
  touring: boolean;
}

/** Everything a pane's bar shows (state.mjs: paneState, "pane:state"). */
interface PaneViewState {
  focused: boolean;
  /** Its bar is kept out. */
  sticky: boolean;
  /** Its row of tabs scrolls (Settings). */
  scrollableTabs: boolean;
  /** The key that, held, turns the wheel over a sound icon to the volume: "ctrl", "shift" or "alt". */
  volumeKey: string;
  tabs: ShownTab[];
  nav: NavState;
  engine: EngineInfo;
  downloads: DownloadsSummary | null;
  downloadsPinned: boolean;
  extensions: { pinned: PinnedExtension[] } | null;
  buttonOrder: string[] | null;
  screenshotButton: string;
  /** The sidebar's button at this pane's corner, its bar cut round it: its side ("left" or "right") and how far it reaches in, in px; null: not at this pane. */
  notch: { side: string; size: number } | null;
}
