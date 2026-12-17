/**
 * @file
 * For the type checker alone (npm run types): what the window's code works
 * with (browser/content/window): a tab, an entry of the strip, a workspace,
 * Firefox's own tabs and window as far as our code goes into them; and what
 * the parts of a window's Shell keep on it. The Shell whole, MosaicShell, is
 * put together by scripts/types.js: its own (shell.mjs), each part's methods,
 * and ShellFields here.
 */

type Rect = import("chrome://mosaic/content/modules/core/layout.sys.mjs").Rect;
type Pane = import("chrome://mosaic/content/modules/core/layout.sys.mjs").Pane;
type MenuItem = import("chrome://mosaic/content/modules/core/context-menu.sys.mjs").MenuItem;
type UiView = import("chrome://mosaic/content/window/views.mjs").UiView;

/** One of Firefox's tabs: its element in Firefox's own (hidden) tab strip. */
type FirefoxTab = XULElement & {
  readonly linkedBrowser: FirefoxBrowser | null;
  readonly linkedPanel: string;
  readonly userContextId: number;
  readonly label: string;
  readonly muted: boolean;
  readonly soundPlaying: boolean;
  readonly pinned: boolean;
  readonly closing: boolean;
  readonly selected: boolean;
  readonly pictureinpicture: boolean;
  openerTab: FirefoxTab | null;
  owner: FirefoxTab | null;
  undiscardable: boolean;
  toggleMuteAudio(reason?: string): void;
  /** Ours: the sidebar's site it's the page of. */
  pbSidebarSite?: string;
  /** Ours: a link's peek. */
  pbPeek?: any;
};

/** A tab's <browser>. */
type FirefoxBrowser = TabBrowser & {
  readonly documentURI: nsIURI | null;
  readonly contentPrincipal: nsIPrincipal;
  readonly securityUI: nsISecureBrowserUI | null;
  readonly canGoBack: boolean;
  readonly canGoForward: boolean;
  readonly isRemoteBrowser: boolean;
  readonly finder: any;
  readonly popupAndRedirectBlocker: any;
  /** The dialogs of its page; on a tab's only. */
  readonly tabDialogBox?: any;
  docShellIsActive: boolean;
  /** Firefox's FullZoom: a zoom of its own, not its site's. */
  tabHasCustomZoom?: boolean;
  fixupAndLoadURIString(url: string, options: { triggeringPrincipal: nsIPrincipal; loadFlags?: number }): void;
  goBack(requireUserInteraction?: boolean): void;
  goForward(requireUserInteraction?: boolean): void;
  reload(): void;
  reloadWithFlags(flags: number): void;
  stop(flags?: number): void;
};

/** What Firefox's addTab is told of a new tab. */
type NewTabOptions = {
  inBackground?: boolean;
  skipAnimation?: boolean;
  skipLoad?: boolean;
  userContextId?: number;
  createLazyBrowser?: boolean;
  lazyTabTitle?: string;
  triggeringPrincipal?: nsIPrincipal;
  policyContainer?: any;
  allowThirdPartyFixup?: boolean;
};

/** The window's gBrowser, as far as our code goes into it. */
interface FirefoxTabs {
  readonly tabs: FirefoxTab[];
  readonly tabContainer: XULElement;
  readonly tabpanels: XULElement;
  readonly tabbox: XULElement;
  readonly selectedBrowser: FirefoxBrowser;
  selectedTab: FirefoxTab;
  addTab(url: string, options: NewTabOptions & { triggeringPrincipal: nsIPrincipal }): FirefoxTab;
  addTrustedTab(url: string, options?: NewTabOptions): FirefoxTab;
  adoptTab(
    tab: FirefoxTab,
    options?: { tabIndex?: number; elementIndex?: number; selectTab?: boolean },
  ): FirefoxTab | null;
  removeTab(
    tab: FirefoxTab,
    options?: {
      animate?: boolean;
      skipPermitUnload?: boolean;
      skipSessionStore?: boolean;
      closeWindowWithLastTab?: boolean;
    },
  ): void;
  /** Firefox's for a page's <browser>; none for anything else. */
  getTabForBrowser(browser: any): FirefoxTab | undefined;
  hideTab(tab: FirefoxTab): void;
  showTab(tab: FirefoxTab): void;
  [unused: `_${string}`]: any;
}

/** A browser window (browser.xhtml), as far as our code goes into it. */
type MosaicWindow = Window & {
  gBrowser: FirefoxTabs;
  readonly delayedStartupPromise: Promise<void>;
  readonly toolbar: { visible: boolean };
  readonly FullZoom: any;
  readonly ZoomManager: { getZoomForBrowser(browser: FirefoxBrowser): number };
  readonly SessionStore: any;
  openLinkIn(url: string, where: string, params: { triggeringPrincipal: nsIPrincipal; userContextId?: number }): void;
  openTrustedLinkIn(url: string, where: string, params?: { userContextId?: number }): void;
  OpenBrowserWindow?(options?: { private?: boolean }): MosaicWindow;
  /** What it was opened to take, once it's loaded (startShell). */
  pbArrival?: ((shell: MosaicShell) => any) | null;
};

/**
 * A tab of ours (recordTab): one of Firefox's, and what we know of it. What
 * has a ? is there once it's been needed.
 */
interface MosaicTab {
  id: string;
  gtab: FirefoxTab;
  /** The window it's in. */
  owner: MosaicShell;
  hibernating: boolean;
  /** When it was last seen (Date.now()); 0 while it's showing. */
  hiddenAt: number;
  /** 0 to 1. */
  volume: number;
  homeInSplit: boolean | null;
  blockedPopups: any[];
  /** Its site's questions waiting for the prompt (permissions.mjs). */
  asks: any[];
  /** Our page in it, connected (ownPageConnected). */
  page: MosaicPage | null;
  /** The pinned site it's the page of (a sidebar's only). */
  sidebarSite?: string;
  /** Where it goes once Tor's connected, and how (load). */
  torWaiting?: string | null;
  torWaitingAs?: { replace?: boolean; pastClassifier?: boolean; fromPage?: boolean } | null;
  /** The address it's loading; the last it showed. */
  loadingUrl?: string | null;
  lastUrl?: string | null;
  /** A page that failed, or was stopped: its address, why, and for what threat. */
  failedUrl?: string | null;
  failedCode?: string | null;
  failedThreat?: string | null;
}

/** Our page in a tab, connected (pages.mjs: ownPageConnected). */
interface MosaicPage {
  href: string;
  window: Window;
  /** Where it is now: moved to another window, that one's. */
  tab: MosaicTab;
  shell: MosaicShell;
  /** A message to it. */
  send(channel: string, ...args: any[]): void;
  /** A message from it, and what it asks. */
  receive(channel: string, args: any[]): any;
  answer(channel: string, args: any[]): any;
}

/** One of our views' frame in the window's document (views.mjs). */
type ViewFrame = HTMLIFrameElement & {
  readonly contentWindow: Window & { docShell: any };
  pbView?: UiView;
};

/** A page's end of its bridge to the window (views.mjs: connector). */
interface ViewPort {
  send(channel: string, args: any[]): Promise<any>;
  invoke(channel: string, args: any[]): Promise<any>;
}

/** An entry of the strip: a tab, or a split of panes. */
interface MosaicGroup {
  id: string;
  layout: import("chrome://mosaic/content/modules/core/layout.sys.mjs").Layout;
  /** Its workspace's id. */
  workspace: string;
  pinned?: boolean;
  /** A split's, if it's been given one. */
  name?: string | null;
  /** The id of the tab group it's in. */
  tabGroup?: string | null;
}

/** A workspace; each remembers its entry in front. */
interface MosaicWorkspace {
  id: string;
  name: string;
  activeGroupId: string | null;
}

/** A tab group: entries kept together under a label (tab-groups.mjs). */
interface MosaicTabGroup {
  id: string;
  name: string;
  color: string;
  collapsed: boolean;
  workspace: string;
}

/** A link's peek: a page in a card over another (peek.mjs). */
interface MosaicPeek {
  tab: MosaicTab;
  [field: string]: any;
}

/** What one of our dialogs was answered with (passwords.mjs: ask). */
interface DialogAnswer {
  /** The button pressed. */
  choice: string;
  /** Its checkbox ticked. */
  quiet: boolean;
  fields: Record<string, any>;
  files: string[];
  look: string | null;
  /** Of a dialog with a list to pick from (choice: "pick"). */
  chosen: string | null;
}

/** A dialog, as the menu that's open (this.menu). */
interface AskMenu {
  kind: "ask";
  about: string;
  stays: boolean;
  answered: boolean;
  resolve(answer: DialogAnswer | null): void;
  onClose?(): void;
}

/** The hint or notice that's up (tooltips.mjs). */
interface MosaicTip {
  /** The view whose hint it is; a notice has none. */
  sender: UiView | null;
  below: boolean;
  anchor?: Rect;
  size?: { width: number; height: number };
  notice?: boolean;
  kind?: "pointer" | "fullscreen" | "message";
  /** Till when (Date.now()) a page's full screen notice stays. */
  until?: number;
}

/** What the Shell's parts keep on it, each made where it's first needed. */
interface ShellFields {
  /** The entry in front (groups.mjs: activeGroupId). */
  _activeGroupId?: string | null;
  /** The view the keyboard was given to (focus.mjs); null: a page has it. */
  focusTarget?: UiView | null;
  /** Takes a full-screen notice down (tooltips.mjs). */
  noticeTimer?: number;
  /** The last tab opened from another, and which (tabs.mjs: placeOpenedTab). */
  openedChain?: { opener: string; last: string; front: string | null };
  /** Told of the tab Firefox is making for us (tabs.mjs: openTab). */
  placing?: ((tab: MosaicTab) => void) | null;
  /** The last question of where links open (links.mjs). */
  whereAsking?: Promise<any>;
  /** An extension's pop-up that's open (extensions.mjs). */
  extensionPopup?: any;
}
