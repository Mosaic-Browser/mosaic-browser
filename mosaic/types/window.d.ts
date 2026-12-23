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
type ComputedPane = import("chrome://mosaic/content/modules/core/layout.sys.mjs").ComputedPane;
type Divider = import("chrome://mosaic/content/modules/core/layout.sys.mjs").Divider;
type Template = import("chrome://mosaic/content/modules/core/layout.sys.mjs").Template;

/** How far, in px. */
type Offset = { x: number; y: number };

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
  /** Its place among Firefox's. */
  readonly index: number;
  readonly pictureinpicture: boolean;
  openerTab: FirefoxTab | null;
  owner: FirefoxTab | null;
  undiscardable: boolean;
  toggleMuteAudio(reason?: string): void;
  /** Ours: the sidebar's site it's the page of. */
  pbSidebarSite?: string;
  /** Ours: a link's peek. */
  pbPeek?: boolean;
  /** Its window, as Firefox's elements say it. */
  readonly documentGlobal: Window;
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
  /** Whether its page draws. */
  readonly renderLayers: boolean;
  readonly hasBeforeUnload: boolean;
  /** What's typed for it, or what it was opened to load, till it's there. */
  userTypedValue: string | null;
  /** Firefox's FullZoom: a zoom of its own, not its site's. */
  tabHasCustomZoom?: boolean;
  /** Reader view can show its page. */
  readonly isArticle?: boolean;
  readonly webProgress: nsIWebProgress | null;
  /** Ours: its page's full screen kept in its place, and that run of it (tools.mjs). */
  pbFullscreenInPlace?: boolean;
  pbFullscreenRun?: { origin?: any; keyboardLock?: boolean };
  loadURI(uri: nsIURI, options: { triggeringPrincipal: nsIPrincipal; loadFlags?: number }): void;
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
  openerBrowser?: FirefoxBrowser | null;
  relatedToCurrent?: boolean;
  /** What its TabOpen event says. */
  eventDetail?: TabOpenDetail;
};

/** What a TabOpen event says of the tab. */
type TabOpenDetail = {
  /** Firefox's tab in another window that it takes the page of. */
  adoptedTab?: FirefoxTab;
  /** Ours: left ordinary on purpose in a private or sandbox window (sandboxes.mjs: takeOwnTabs). */
  pbKeptOrdinary?: boolean;
};

/** What Firefox tells of its tabs' pages as they load (addTabsProgressListener). */
type TabsListener = {
  onLocationChange?(
    browser: FirefoxBrowser,
    webProgress: nsIWebProgress | null,
    request: nsIRequest | null,
    location: nsIURI,
    flags: number,
  ): void;
  onStateChange?(
    browser: FirefoxBrowser,
    webProgress: nsIWebProgress | null,
    request: nsIRequest | null,
    flags: number,
    status: number,
  ): void;
  onSecurityChange?(): void;
};

/** A page that crashed ("oop-browser-crashed"), heard in its window. */
type CrashEvent = Event & { readonly originalTarget: FirefoxBrowser; readonly isTopFrame: boolean };

/** Firefox's own of links from other apps and pages into a window (window.browserDOMWindow). */
type LinkOpener = {
  openURI(uri: nsIURI | null, info: any, where: any, flags: number, ...rest: any[]): BrowsingContext | null;
  /** Ours: those from other apps taken (sandboxes.mjs: takeExternalLinks). */
  pbExternalLinks?: boolean;
};

/** The window's gBrowser, as far as our code goes into it. */
interface FirefoxTabs {
  readonly tabs: FirefoxTab[];
  readonly tabContainer: XULElement & { readonly emptyTabTitle: string };
  readonly tabpanels: XULElement;
  readonly tabbox: XULElement & { handleCtrlTab: boolean; handleEvent(event: Event): void };
  on_keydown(event: KeyboardEvent): void;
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
  /** A tab's dialogs (Firefox's TabDialogBox); ours in its place (dialogs.mjs). */
  getTabDialogBox: (browser: FirefoxBrowser) => any;
  removeTabs(tabs: FirefoxTab[], options?: { animate?: boolean; skipPermitUnload?: boolean }): void;
  /** Pages with unsaved work asked; true: the user stays. */
  runBeforeUnloadForTabs(tabs: FirefoxTab[]): Promise<boolean>;
  /** Its page put out of memory; whether it was. */
  discardBrowser(tab: FirefoxTab, ...rest: any[]): boolean;
  insertBrowser(tab: FirefoxTab): void;
  unpinTab(tab: FirefoxTab): void;
  /** Its page drawn ahead, in the background. */
  warmupTab(tab: FirefoxTab): void;
  moveTabAfter(tab: FirefoxTab, after: FirefoxTab): void;
  /** A new window with the tab alone; none if it can't be torn off. */
  replaceTabWithWindow(tab: FirefoxTab, options?: { screenX?: number; screenY?: number }): MosaicWindow | null;
  getIcon(tab: FirefoxTab): string | null;
  addTabsProgressListener(listener: TabsListener): void;
  removeTabsProgressListener(listener: TabsListener): void;
  /** Ours: its addTab is ours (sandboxes.mjs: takeOwnTabs). */
  pbOwnTabs?: boolean;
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
  gContextMenu: FirefoxPageMenu | null;
  readonly InlineSpellCheckerUI?: any;
  readonly PrintUtils?: any;
  goDoCommand?(command: string): void;
  readonly FullScreen: any;
  readonly PointerlockFsWarning?: any;
  readonly browserDOMWindow: (LinkOpener & { wrappedJSObject?: LinkOpener }) | null;
  WindowIsClosing?(): boolean;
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
  blockedPopups: BlockedPopup[];
  /** Its site's questions waiting for the prompt (permissions.mjs). */
  asks: SiteAsk[];
  /** Our page in it, connected (ownPageConnected). */
  page: MosaicPage | null;
  /** The pinned site it's the page of (a sidebar's only); its sandbox, and whether in the phone layout. */
  sidebarSite?: string;
  userContextId?: number;
  mobile?: boolean;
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
  /** How its page's load ended (Firefox's status), for one that failed. */
  failStatus?: number;
  /** Asleep in sight, under its card (resting.mjs). */
  held?: boolean;
  /** It's a link's peek (peek.mjs). */
  peek?: boolean;
  /** Its page's dialogs so far, and whether the user wants no more (dialogs.mjs). */
  dialogCount?: number;
  dialogsBlocked?: boolean;
  /** Its page's pop-ups let through, for now (permissions.mjs). */
  popupsLetThrough?: Set<string>;
  /** The site it was last at. */
  lastSite?: string;
  /** It shows the welcome page for importing alone; the passwords' file picked in it (welcome.mjs). */
  welcomeAlone?: boolean;
  pickedPasswordsFile?: { token: string; path: string };
  /** Its page's last picture, a data: URL (previews.mjs). */
  thumbnail?: string | null;
  /** Woken by hand from under its card; its picture being taken before it rests in sight (resting.mjs). */
  awoken?: boolean;
  restingHere?: boolean;
  /** Going to sleep, its state being saved first; the timer that trims a hibernating one's memory again. */
  fallingAsleep?: boolean;
  retrim?: number;
  /** What its page or site asks, waiting to be answered (dialogs.mjs). */
  dialogs?: TabDialog[];
  /** What its page of ours is told once it's loaded: Settings' section, Passwords' search or section, or any message (pages.mjs). */
  settingsSection?: string | null;
  passwordsWanted?: { find?: string; section?: string } | null;
  pageWanted?: { url: string; channel: string; args: any[] } | null;
  /** A new tab page, opened to be customized. */
  customizeOnOpen?: boolean;
}

/** A profile as it's shown (Profiles.sys.mjs: state, describe). */
interface ShownProfile {
  /** Firefox's; null: this one, before there's ever been a second. */
  id: number | null;
  name: string;
  initial: string;
  color: string;
  /** A data: URL. */
  picture: string | null;
  path?: string;
  /** It's had a taskbar button of its own. */
  ownButton?: boolean;
}

/** The profiles as they're shown: the one this browser's in, and the others by name. */
interface ProfilesSummary {
  /** false: there are no profiles here. */
  available: boolean;
  current: ShownProfile | null;
  others: ShownProfile[];
}

/** One of a page's pop-ups that Firefox blocked, as its blocker lists them. */
interface BlockedPopup {
  innerWindowId: number;
  reportIndex: number;
  popupWindowURISpec?: string;
  browsingContext: BrowsingContext;
}

/** What a site can ask for of the computer's: Firefox asks for them in one question. */
type MediaKind = "camera" | "screen" | "microphone" | "speaker";

/** One of a kind to choose from: a camera, a screen or window... (permissions.mjs: listItems). */
interface MediaChoice {
  value: string;
  label: string;
  /** Firefox's: "camera", "screen", "window"... */
  type: string;
  /** Sharing it shows more than one might think: the whole screen, the browser's own window. */
  scary: boolean;
  /** A screen's or window's: what it's captured as, for its picture. */
  deviceId?: string;
  source?: string;
}

/** Which there are of each kind a site asks for, and which is chosen ("": none yet). */
type MediaChoices = Partial<Record<MediaKind, { items: MediaChoice[]; value: string }>>;

/** One of Firefox's lists of them in its panel, and an item of one. */
type DeviceListItem = XULElement & { scary?: boolean; deviceId?: string; mediaSource?: string };
type DeviceList = HTMLElement & {
  /** The speakers' (a richlistbox). */
  itemChildren?: DeviceListItem[];
  /** The others' (a menulist). */
  menupopup?: { children: Iterable<DeviceListItem> };
  value?: string;
  selectedItem?: DeviceListItem;
};

/** An answer to one of Firefox's questions, as it gives them to its panel (PopupNotifications.show). */
interface PromptAction {
  label?: string;
  accessKey?: string;
  dismiss?: boolean;
  callback?(state: { checkboxChecked: boolean; source: string }): any;
}

/** A site's question waiting for the prompt, in its tab (permissions.mjs: takeQuestion, askToOpen). */
interface SiteAsk {
  id: number;
  /** What it asks for: Sites.sys.mjs's kinds, or "app:<scheme>". */
  kinds: string[];
  /** The asking site, as it's said; null: not known. */
  site: string | null;
  /** A link to another app's, and how it's answered. */
  app?: { scheme: string; canRemember: boolean; answer(open: boolean, always: boolean): void };
  /** The page asking (its window's innerWindowId), and where it is. */
  pageId?: number | null;
  browser?: FirefoxBrowser;
  /** A frame of another site's that the page let ask. */
  other?: string | null;
  /** It can be allowed this time only, or from now on. */
  once?: boolean;
  /** For a camera, microphone, screen or speakers; and which there are (null: not read yet). */
  media?: boolean;
  choices?: MediaChoices | null;
  /** Firefox's own answers to it, and its notification for it. */
  mainAction?: PromptAction;
  secondaryActions?: PromptAction[];
  notification?: any;
}

/** The prompt that's up, or coming (this.prompt). */
interface OpenPrompt {
  tabId: string;
  askId: number;
  /** How tall it's come out; 0: not said yet. */
  height: number;
  width: number;
  shown: boolean;
  /** Its answers have started waiting to be pressed (ui/prompt.js). */
  revealed?: boolean;
}

/** What the prompt draws (permissions.mjs: promptModel). */
interface PromptModel {
  /** The question's. */
  id: number;
  title: string;
  buttons: { id: string; label: string; primary?: boolean; needs?: string[] }[];
  /** A link to another app: its words, and its "Always allow". */
  app?: boolean;
  text?: string;
  checkbox?: string | null;
  /** A permission: what's asked for, and which camera, screen... */
  lines?: { kind: string; icon: string; text: string }[];
  choices?: { kind: string; items: MediaChoice[]; value: string }[];
  wide?: boolean;
  close?: boolean;
}

/** One of Firefox's extensions, running (its Extension): what's read of it here. */
interface FirefoxExtension {
  id: string;
  name: string;
  manifest?: { incognito?: string };
  tabManager: { addActiveTabPermission(gtab: FirefoxTab): void };
  /** Firefox's own word on where it may be: which windows, which sites. */
  policy: WebExtensionPolicy;
  baseURI: nsIURI;
  /** Its manifest's icon nearest `size` px across: its address within it. */
  getPreferredIcon(size: number): string;
  /** Its keyboard shortcuts (Firefox's ExtensionShortcuts); none till it's started. */
  shortcuts?: any;
}

/** Firefox's object for an extension's button (ext-browserAction.js). */
interface ExtensionAction {
  /** Its widget's, in Firefox's toolbar. */
  id: string;
  browserStyle?: boolean;
  /** Its icon, badge and popup for each tab. */
  action: {
    getProperty(gtab: FirefoxTab | null, name: string): any;
    getContextData(gtab: FirefoxTab | null): Record<string, any>;
    getTextColor(data: Record<string, any>): number[] | null;
    getPopupUrl(gtab: FirefoxTab): string | undefined;
    setActiveTabForPreload(gtab: FirefoxTab | null): void;
    dispatchClick(gtab: FirefoxTab, info: { button: number; modifiers: string[] }): void;
    triggerClickOrPopup(gtab: FirefoxTab, info: { button: number; modifiers: string[] }): string | undefined;
  };
}

/** How an extension's button looks in a tab (Extensions.sys.mjs: button). */
interface ExtensionButton {
  title: string;
  /** For a light toolbar, and for a dark. */
  icon: string;
  iconDark: string;
  badge: string;
  /** CSS colours. */
  badgeColor: string | null;
  badgeTextColor: string | null;
  enabled: boolean;
  /** It has a popup. */
  popup: boolean;
}

/** A pinned extension's button, as the toolbar or a pane's bar draws it (extensions.mjs: extensionsState). */
interface PinnedExtension extends ExtensionButton {
  id: string;
  /** "toolbar" or "address". */
  place: string;
  name: string;
  /** Not allowed in the tab's sandbox: which kind that is, as it's said ("Tor tabs") and as it's named ("tor"). */
  keptOut: string | null;
  keptOutKind: string | null;
}

/** A running extension's keyboard shortcuts, as the extensions page lists them (Extensions.sys.mjs: shortcuts). */
interface ExtensionCommands {
  id: string;
  name: string;
  icon: string;
  /** `taken`: another command has the same keys. */
  commands: { name: string; description: string; shortcut: string; taken: boolean }[];
}

/** An extension as the extensions page lists it (Extensions.sys.mjs: summary). */
interface ExtensionSummary {
  id: string;
  name: string;
  version: string;
  description: string;
  icon: string;
  on: boolean;
  running: boolean;
  canSwitch: boolean;
  canRemove: boolean;
  hasButton: boolean;
  place: string | null;
  /** It has an options page. */
  options: boolean;
  notice: { level: string; text: string } | null;
}

/** One with everything its page shows (Extensions.sys.mjs: details). */
interface ExtensionDetails extends ExtensionSummary {
  author: string;
  /** "": none. */
  homepage: string;
  updated: number | null;
  fullDescription: string;
  /** In private windows: "allowed", "denied", "never" or "always". */
  privately: string;
  tor: boolean | null;
  sandbox: boolean;
  restricted: boolean | null;
  /** "default", "on" or "off"; null: it can't be updated. */
  updates: string | null;
  /** `optional`: each it can be allowed or refused, by its key and type ("permission", "origin" or "data_collection"). */
  permissions: {
    required: string[];
    dataCollection: string | null;
    optional: { key: string; type: string; label: string; granted: boolean }[];
  };
}

/** Firefox's maker of extensions' items in a page's menu (ext-menus.js: gMenuBuilder). */
interface ExtensionMenuBuilder {
  /** The menu it's made them in. */
  xulMenu?: Element;
  rebuildMenu(...args: any[]): any;
  handleEvent(event: { type: string; target: Element }): void;
  /** Ours: it tells us as it makes them again. */
  pbWatched?: boolean;
}

/** A Firefox dialog's arguments, its property bag: here its values come as they are, not as nsIVariant. */
interface DialogBag {
  getProperty(name: string): any;
  setProperty(name: string, value: any): void;
}

/** What a tab's page or site asks, waiting its turn in the tab (dialogs.mjs: dialogFor, queueDialog). */
interface TabDialog {
  id?: number;
  /** The dialog as it's drawn. */
  model(): DialogModel;
  /** null: no. */
  answer(result: any): void;
  /** It waits for its tab to show, rather than being answered at once while it doesn't. */
  always?: boolean;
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

/**
 * Firefox's menu for a page (its nsContextMenu, window.gContextMenu), as far
 * as our code goes into it.
 */
interface FirefoxPageMenu {
  browser: FirefoxBrowser;
  /** What was right-clicked, as its page's process tells of it. */
  target: any;
  targetIdentifier: any;
  contentData: any;
  frameBrowsingContext: CanonicalBrowsingContext | null;
  onEditable: boolean;
  onTextInput: boolean;
  onPassword: boolean;
  onLink: boolean;
  onImage: boolean;
  onVideo: boolean;
  onAudio: boolean;
  onLoadedImage: boolean;
  onCompletedImage: boolean;
  onDRMMedia: boolean;
  onPiPVideo: boolean;
  isContentSelected: boolean;
  spellSuggestions?: string[];
  linkURL?: string;
  linkTextStr?: string;
  mediaURL?: string;
  selectionInfo?: { fullText?: string };
  selectedText?: string;
  hiding?(popup: Element): void;
  inspectNode(): Promise<void>;
  openLink(): void;
  saveLink(): void;
  saveMedia(): void;
  copyMediaLocation(): void;
  mediaCommand(command: string, data?: any): void;
}

/** The menu that's open (this.menu), by its kind; what else it keeps is its own. */
interface OpenMenu {
  kind: string;
  onClose?(): void;
  [field: string]: any;
}

/** Which entry of the strip a tab's menu is for, or which tab of a pane's bar. */
type MenuSubject = { groupId?: string; tabId?: string };

/** Where the keyboard was (menus.mjs: keyboardPlace). */
interface KeyboardPlace {
  back: any;
  inner: any;
  backTarget: UiView | null;
}

/** A view of tabs (the strip's, or a pane's bar), and its top left in the window. */
type TabsView = { view: UiView; origin: Offset };

/** A side of a page, or its middle. */
type PageSide = "left" | "right" | "top" | "bottom" | "middle";

/** Where a tab or a link let go over a page would go: a side of a pane. */
type PageZone = { paneId: string; side: PageSide };

/** What's dragged, as the UI describes it (moving.mjs: readPayload). */
interface DragPayload {
  /** The entry it's of; a tab group's first. */
  groupId?: string | null;
  tabId?: string | null;
  /** A whole split. */
  split?: boolean;
  /** A whole tab group. */
  tabGroupId?: string | null;
  /** Where on it it's held, in px. */
  grab: { x?: number; y?: number };
}

/** What kind of thing is dragged, for the space a row of tabs opens for it (moving.mjs). */
interface DragInfo {
  pinned: boolean;
  sandboxed: boolean;
  /** A whole split; a whole tab group. */
  split: boolean;
  tabGroup: boolean;
}

/** What a drag is over: a row of tabs, or a page it would split (zone). */
interface DropTarget {
  view?: UiView;
  zone?: PageZone;
  shell?: MosaicShell;
  x: number;
  y: number;
  scale: number;
}

/** Where what's let go is put: among the strip's entries, or a pane's tabs. */
interface DropPlace {
  kind: "strip" | "pane";
  /** The strip's: in front of this entry (its end: null), in this tab group. */
  beforeGroupId?: string | null;
  tabGroup?: string | null;
  pinned?: boolean;
  /** A pane's: in front of this tab (its end: null). */
  paneId?: string;
  beforeTabId?: string | null;
}

/** Where a row of tabs says what's let go on it goes (ui/tab-drag.js): among its own, or into the split it was held on. */
type DropAnswer = DropPlace | { kind: "split"; groupId: string };

/** A dragged tab as the UI drew it, for its copy at the pointer (ui/ghost.js). */
interface DrawnTab {
  width?: number;
  height?: number;
  /** Where on it it's held, in px. */
  grab?: { x?: number; y?: number };
  title?: string;
  favicon?: string | null;
  /** A split's panes in small, in place of its icon; null: one page. */
  map?: (Rect & { focused?: boolean })[] | null;
  /** Its corners', in px. */
  radius?: number;
  [drawn: string]: any;
}

/** A page as a preview card shows it (previews.mjs: previewData; ui/preview.js). */
interface PreviewedPage {
  title: string;
  url: string;
  favicon: string | null;
  /** A picture of it (a data: address); null: none, or it's in sight already. */
  thumbnail: string | null;
}

/** What a preview card shows: a tab's page, or a split's panes (`kind`: "split"). */
interface PreviewCard extends Partial<PreviewedPage> {
  kind: string;
  /** In bytes. */
  memory: number;
  /** A tab's: how many other tabs share its process; whether it rests, and what it still holds. */
  sharedWith?: number;
  asleep?: boolean;
  hibernating?: boolean;
  inRam?: number;
  /** A split's: each pane's place in the card's map, its page in front and its tabs. */
  panes?: (PreviewedPage & { rect: Rect; tabCount: number; memory: number; rest: string | null })[];
  /** A split's: "asleep" or "hibernating" if all its tabs are; null: awake. */
  rest?: string | null;
}

/** A site pinned to the sidebar, or a custom panel (kind: "panel"), as it's kept (Sidebar.sys.mjs). */
interface SidebarSite {
  id: string;
  kind?: "panel";
  title: string;
  /** A panel's: its page's, once it's running, else "". */
  url?: string;
  /** Whether it sleeps once unused; a panel that doesn't is kept running. */
  sleep: boolean;
  /** A site's: the phone layout; the sandbox its own sign-ins are in, or 0. */
  mobile?: boolean;
  sandbox?: number;
  /** A panel's: its emoji or letters; in the sidebar; may read the page in front. */
  icon?: string;
  shown?: boolean;
  pageAccess?: boolean;
}

/** The sidebar's parts in the window, while any of it's out (sidebar/place.mjs: sidebarGeometry). */
interface SidebarGeometry {
  side: "left" | "right";
  /** Its icons, and how far out they've slid, 0 to 1. */
  rail: Rect;
  railProgress: number;
  /** Its panel, the page under its header, and the gap it's dragged by. */
  panel: Rect;
  content: Rect;
  handle: Rect;
  progress: number;
  open: boolean;
  docked: boolean;
  peeking: boolean;
}

/** The sidebar's icons or its panel sliding (sidebar/place.mjs: moveSidebar). */
interface SidebarMotion extends ToolbarMotion {
  to: number;
}

/** One of a folder's entries (Bookmarks.sys.mjs: entryOf), or as the sidebar's panel has it. */
interface BookmarkEntry {
  guid: string;
  kind: "bookmark" | "folder" | "separator";
  title?: string;
  url?: string;
  children?: BookmarkEntry[];
  /** The folder it's in, and where in it. */
  parent?: string | null;
  index?: number;
  /** One of Firefox's own folders, which can't be renamed or deleted. */
  root?: boolean;
}

/**
 * A tab with sound, as the media controls list it (Media.sys.mjs: collect).
 * (Not MediaSession, which is a page's own, and would be added to.)
 */
interface MosaicMediaSession {
  key: string;
  /** Its window's (Shell.uid). */
  windowId: number;
  tabId: string;
  /** The pinned site it's the page of, or null. */
  site: string | null;
  title: string;
  artist: string;
  host: string;
  artwork: string | null;
  icon: string | null;
  state: "playing" | "paused" | "none";
  keys: { previous: boolean; next: boolean; back: boolean; forward: boolean };
  volume: number;
  muted: boolean;
  tor: boolean;
}

/** A page found in history or among the bookmarks. */
type FoundPage = { url: string; title: string };

/** One of an address bar's suggestions (common.mjs: suggestion; address-bar.mjs). */
interface Suggestion {
  kind: string;
  text: string;
  title: string;
  hint: string;
  /** The engine's: searched for, whatever it looks like. */
  remote?: boolean;
}

/** An address bar's suggestions, for what's typed in it (address-bar.mjs: suggest). */
interface Suggestions {
  /** The address bar's view; where that is in the window, and the bar in it. */
  view: UiView;
  origin: Rect;
  rect: Rect;
  text: string;
  typed: Suggestion;
  pages: Suggestion[];
  remote: Suggestion[];
  /** Those three in one list, as it's shown, and which is picked in it. */
  items?: Suggestion[];
  selected: number;
  /** Put away; or more's been typed since. */
  hidden: boolean;
  cancelled: boolean;
  debounce?: number;
  pagesTimer?: number;
}

/** What an address bar shows for its tab (shell/state.mjs: navState; ui/address-bar.js). */
interface NavState {
  /** Its address, as it's shown. */
  url: string;
  /** Its site (its registrable domain), which the address bar never cuts into; "": none. */
  site: string;
  /** How safe its connection is: "secure", "onion", "insecure", "local", "file", "other" or "dangerous"; none: nothing to say. */
  security?: string | null;
  /** How many pop-ups it wasn't let open. */
  blockedPopups: number;
  canGoBack: boolean;
  canGoForward: boolean;
  /** In %. */
  zoom: number;
  loading: boolean;
  sandbox: SandboxMark | null;
  /** null: it can't be bookmarked; false: it isn't, or that isn't known yet. */
  bookmarked: boolean | null;
  /** Reader view: "on", or that it can be read so; null: it can't. */
  reader: string | null;
  /** Its language and the user's, if it's in another (or translated); null: nothing to offer. */
  translate: { from: string; to: string; fromName: string; toName: string; translated: boolean } | null;
}

/** The search engine in use (Engines.sys.mjs: info). */
interface EngineInfo {
  id: string;
  name: string;
  /** Its logo's address; null: not ready to show yet. */
  icon: string | null;
}

/** What of its page's state an address bar reads: the window's, or a pane's bar's. */
interface AddressBarState {
  /** The tab in front's; none: there's none yet. */
  nav?: NavState | null;
  engine: EngineInfo;
  /** Where the screenshot button is: "toolbar", "address" or "off". */
  screenshotButton: string;
}

/** What the text typed in an address bar is completed with (address-bar.mjs); `value` and `url` null: nothing. */
interface AddressCompletion {
  /** What was typed, that it's for. */
  typed: string;
  /** The text completed, and where that goes. */
  value: string | null;
  url: string | null;
}

/** A tab's sandbox as it's marked and named (ui/sandbox-marks.js): which of its kind it is, its colour, a kept one's name. */
interface SandboxMark {
  number: number;
  color?: string;
  private?: boolean;
  tor?: boolean;
  kept?: boolean;
  name?: string;
}

/** One of the palette's list, or of the find list in its place (palette.mjs: queryPalette; find-all.mjs). */
interface PaletteItem {
  /** "command", "go", "page"...; "separator" and "zoom"; the find list's "found-tab", "match" and "note". */
  kind: string;
  /** What it's called: our words, or a name alone (a page's), with ours round it in `before` and `after`. */
  title?: string;
  /** Said at its end, in our words: its keys, a count. */
  hint?: string;
  /** Its web address, said there instead. */
  address?: string;
  /** What choosing it runs, goes to or opens. */
  value?: string;
  /** A command's, or a pane bar's button's. */
  icon?: string;
  /** The zoom row's: the tab in front's, in percent. */
  zoom?: number;
  /** A match's: the words of its line before and after it; a workspace's, a session's...: ours, round its name. */
  before?: string;
  after?: string;
}

/** A split button the snap picker opened from: which, and where it is in the window. */
interface SnapAnchor {
  command: string;
  rect: Rect;
}

/** A ready-made layout as the snap picker draws it: each of its spaces, in small (snap.mjs: previewZones). */
interface SnapChoice {
  id: string;
  title: string;
  zones: Rect[];
}

/** A new space still to fill, and where it is in the window (snap.mjs: sendAssist). */
interface SnapZone {
  paneId: string;
  rect: Rect;
}

/** A tab offered for a new space. */
interface SnapCandidate {
  groupId: string;
  title: string;
  url: string;
  favicon: string | null;
  /** A picture of its page (a data: address); null: none. */
  thumbnail: string | null;
}

/** Snap layouts, while they're open: the picker, or tabs offered for the new panes (snap.mjs). */
interface OpenSnap {
  mode: "picker" | "assist";
  /** The picker's: where the keyboard was. */
  back?: any;
  backTarget?: UiView | null;
  /** The offer's: the split, and its panes still to fill. */
  groupId?: string;
  paneIds?: string[];
}

/** A match of find in all open tabs: which of those its frame has (find-all.mjs). */
interface FoundMatch {
  frame: number;
  n: number;
  before: string;
  text: string;
  after: string;
}

/** A window saved as a session (Sessions.sys.mjs), and the same before it's saved. */
interface SessionWindow {
  entries: SessionEntry[];
  /** Which of them was in front. */
  active: number;
}
interface SavedSession extends SessionWindow {
  id: string;
  name: string;
  savedAt: number;
}

/** An entry of its strip. */
interface SessionEntry {
  tree: Template;
  panes: SessionPane[];
  name: string | null;
  pinned: boolean;
  /** Its workspace's name, and whether that was the window's first. */
  workspace?: string;
  firstWorkspace?: boolean;
  /** `key`: the same for each of its entries. */
  tabGroup?: { key: string; name: string; color: string; collapsed: boolean } | null;
}
/** A split saved on the new tab page (Home.sys.mjs: splits). */
interface SavedSplit {
  id: string;
  name: string;
  /** Given its name, not named by its pages. */
  named: boolean;
  tree: Template;
  panes: SessionPane[];
  savedAt: number;
}
interface SessionPane {
  tabs: SessionTab[];
  active: number;
  sticky: boolean;
}
interface SessionTab {
  url: string;
  title: string;
  /** Its sandbox's number in the session; 0: none. */
  sandbox: number;
  private?: boolean;
  tor?: boolean;
}

/** A website shortcut on the new tab page (Home.sys.mjs: shortcuts). */
interface HomeShortcut {
  id: string;
  name: string;
  url: string;
}
/** What a new tab page shows (Home.sys.mjs: view). */
interface HomeView {
  shortcuts: HomeShortcut[];
  /** How many there's room for. */
  maxShortcuts: number;
  /** `align`: "left", "center" or "right"; `perRow`: 0 (as many as fit) or 2 to 12. */
  shortcutsLayout: { align: string; perRow: number };
  /** None in a pane of a split. */
  splits: SavedSplit[];
  inSplit: boolean;
  /** Sites visited most that aren't shortcuts yet. */
  suggestions: { name: string; url: string }[];
  /** The sites' icons that are ready, by address: each a data: address. */
  icons: Record<string, string>;
  /** The footer's hints: each command's keys as they are now; "": it has none. */
  keys: { palette: string; split: string };
  /** A private tab's colour, one with Tor's and a sandbox's. */
  sandboxColors: { private: string; tor: string; sandbox: string };
  /** Whether the page fades in as it opens. */
  animated: boolean;
  /** What's known of the background picture; null: none. */
  background: { source: string; name: string; updatedAt: number } | null;
  frosted: boolean;
  /** 0 to 100. */
  blur: number;
}
/** How Tor's getting on (Tor.sys.mjs: info). */
interface TorInfo {
  /** "off", "starting", "ready" or "failed". */
  status: string;
  /** 0 to 100. */
  progress: number;
  /** Tor's own words for where it's got. */
  phase: string;
  tag: string;
  /** Why it failed, or what's going wrong. */
  problem: string;
}
/** What a private tab's new tab page has of `HomeView`: nothing of the user's sites. */
type HomeViewPrivately = "shortcuts" | "splits" | "inSplit" | "suggestions" | "icons" | "animated";
/**
 * What a new tab page is sent (window/pages.mjs: "home:get"): what it shows
 * and, in a private tab, only so much of that (the lists empty) with which
 * kind of private tab it is.
 */
interface HomePageData extends Pick<HomeView, HomeViewPrivately>, Partial<Omit<HomeView, HomeViewPrivately>> {
  /** A private tab's: which kind ("tor" or "private"), its colour and its sandbox's number; null: not a private tab. */
  privately: { kind: string; color: string; number: number } | null;
  /** In a private tab with Tor; null in any other. */
  tor: TorInfo | null;
  /** Opened for Customize (from settings): it opens once the page is drawn. */
  customize?: boolean;
}

/** A browser on this computer with something to import, or one of its profiles (Import.sys.mjs: list). */
interface ImportSource {
  id: string;
  name: string;
  /** Its profile's name, if the browser has several; else "". */
  profile: string;
  icon: string;
  /** What it has: "BOOKMARKS", "HISTORY", "PASSWORDS"... */
  kinds: string[];
  /** Its passwords must come from a file it exports them to. */
  passwordsFromFile: boolean;
  /** When it was last used, in ms. */
  used: number;
}

/** How importing one kind went: how many came, or why not (Import.sys.mjs: run). */
interface ImportResult {
  ok: boolean;
  count?: number;
  /** Passwords': how many were there already; and whether the file they came from was deleted. */
  same?: number;
  deleted?: boolean;
  why?: string;
}

/** A tab or window closed lately, and a saved session, as the history page lists them (Sessions.sys.mjs: closed, saved). */
type ClosedListed = import("chrome://mosaic/content/modules/Sessions.sys.mjs").Closed;
type SavedListed = import("chrome://mosaic/content/modules/Sessions.sys.mjs").SavedListed;

/** How the downloads are doing, for their button (DownloadsList.sys.mjs: summary). */
interface DownloadsSummary {
  /** How many there have been this session, and how many are coming now. */
  count: number;
  active: number;
  /** How far those coming have got together, 0 to 1; null: none's coming, or a size isn't known. */
  progress: number | null;
  /** One waits to be kept or discarded. */
  attention: boolean;
}

/** What's on the bookmarks bar (window/bookmarks-bar.mjs: sendBookmarksBar). */
interface BookmarksBarShown {
  /** Its folder's entries, in order. */
  items: BookmarkEntry[];
  /** Whether "Bookmarks", ours, has anything: its folder's at the bar's end then. */
  other: boolean;
}

/** One of the downloads, or a torrent among them, as they're listed (DownloadsList.sys.mjs: list). */
interface ListedDownload {
  /** A torrent's: "t:" and its hash. */
  id: string;
  name: string;
  /** "progressing", "paused", "completed", "interrupted"...; "gone": done, and its file's no longer there. */
  state: string;
  dangerous: boolean;
  /** Why it's held as dangerous ("type", "insecure", "flagged"...); null: it isn't. */
  risk: string | null;
  /** 0 to 1; null: it isn't coming, or how much of it there is isn't known. */
  progress: number | null;
  /** In bytes; `speed`: a second. */
  received: number;
  total: number;
  speed: number;
  /** Where it's from: its site as it's shown, and its address ("": not one to show). */
  host: string;
  url: string;
  /** Its file's icon, once it's all here. */
  icon: string | null;
  startedAt: number;
  /** It can be taken off the list (one still coming is cancelled first). */
  removable: boolean;
  /** A torrent's own (Torrents.sys.mjs: items). */
  torrent?: {
    /** "downloading", "paused", "finding", "choosing", "checking", "seeding", "done", "failed". */
    phase: string;
    peers: number;
    webseeds: number;
    /** In bytes; `upSpeed`: a second. */
    uploaded: number;
    upSpeed: number;
    /** Seconds; under 0: not known. */
    eta: number;
    /** What went wrong, in the service's words; "": nothing. */
    problem: string;
  };
}

/** Everything about a torrent, for its details on the downloads page (Torrents.sys.mjs: details). */
interface TorrentDetails {
  hash: string;
  name: string;
  /** "downloading", "paused", "finding", "checking", "seeding", "done"... */
  phase: string;
  /** What went wrong, in the service's words; "": nothing. */
  problem: string;
  /** In bytes: all of it; what's chosen of it; what's here, and left to come; what's come and gone in all. */
  size: number;
  selected: number;
  have: number;
  left: number;
  downloaded: number;
  uploaded: number;
  ratio: number;
  wasted: number;
  /** Bytes a second. */
  down: number;
  up: number;
  /** Seconds; under 0: not known. */
  eta: number;
  /** Null for one done with. */
  peers: { connected: number; sending: number; getting: number; webseeds: number } | null;
  available: number;
  pieces: { count: number; size: number } | null;
  folder: string;
  path: string;
  /** In ms; 0: not known. */
  addedAt: number;
  doneAt: number;
  createdAt: number;
  comment: string;
  creator: string;
  private: boolean;
  magnet: string;
  trackers: { host: string; seeders: number; leechers: number; result: string; ok: boolean; at: number }[];
  /** `done`: how much of it is here, in bytes. */
  files: { index: number; name: string; size: number; done: number; wanted: boolean }[];
  /** Seconds. */
  downloadingFor: number;
  seedingFor: number;
}

/** What the browser's using, while gaming mode measures it; null: not known (Gaming.sys.mjs). */
interface GamingReadings {
  /** % */
  cpu: number | null;
  gpu: number | null;
  /** bytes */
  ram: number | null;
  vram: number | null;
  capped: any;
  /** Tabs put to rest. */
  rested: number;
}

/** The card under a tab that's rested on (previews.mjs: showPreview). */
interface TabPreview extends MenuSubject {
  /** Where the tab is, in the window. */
  anchor: Rect;
  /** Its own for each showing. */
  token: object;
  shown: boolean;
  timer: number | null;
}

/** The drag under way, in any window (Mosaic.drag; moving.mjs: beginDrag). */
interface TabDrag {
  /** The view it started in, and its window. */
  source: UiView;
  sourceShell: MosaicShell;
  /** The window showing the tab's copy; or, moved by its lone tab, the one being moved. */
  ghostShell: MosaicShell | null;
  moving: MosaicShell | null;
  opacity: number;
  payload: DragPayload;
  info: DragInfo;
  over: DropTarget | null;
  timer: number | null;
  /** Where the pointer was at the last frame that followed it. */
  followed: string | null;
}

/** The shape of a dragged tab's page, or split's (moving.mjs: dragPicture). */
interface DragPicture {
  width: number;
  height: number;
  panes: (Rect & { tabId: string })[];
}

/** A link let go, as it's read (link-drops.mjs: readDroppedLink). */
interface DroppedLink {
  url: string;
  principal: nsIPrincipal;
  policyContainer: any;
  /** The sandbox it was dragged out of; null: not out of a page. */
  userContextId: number | null;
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
  /** The id of the tab whose page it's over. */
  host: string;
  /** Over the whole split, not the one pane. */
  whole: boolean;
  /** The link it was opened for. */
  url: string;
  /** Its card's in sight. */
  up: boolean;
  /** Its copy button says "Copied" till then (Date.now()), and the timer that takes that back. */
  copiedUntil: number;
  copiedTimer: number;
  /** What's drawn of it in the window: the shade over the page under it, and its bar. */
  shade: HTMLElement | null;
  bar: HTMLElement | null;
}

/** What one of our dialogs was answered with (passwords.mjs: ask). */
interface DialogAnswer {
  /** The button pressed. */
  choice: string;
  /** Its checkbox ticked. */
  quiet: boolean;
  fields: Record<string, string>;
  files: string[];
  look: string | null;
  /** Of a dialog with a list to pick from (choice: "pick"). */
  chosen: string | null;
}

/** One of our dialogs as it's drawn (ui/menu.js: renderDialog). */
interface DialogModel {
  title: string;
  text?: string;
  /** Its text is several lines; it says what was wrong. */
  long?: boolean;
  problem?: boolean;
  fields?: { id: string; label?: string; type?: string; value?: string; placeholder?: string; strength?: boolean }[];
  checkbox?: string | null;
  buttons: {
    id: string;
    label: string;
    primary?: boolean;
    danger?: boolean;
    /** It can't be pressed till one of the choices, or a file, is picked. */
    needsChoice?: boolean;
    needsFile?: boolean;
  }[];
  /** A list to choose one of, and the one chosen to begin with; what's said if there are none. */
  choices?: { id: string; label: string; detail?: string; depth?: number }[];
  chosen?: string | null;
  empty?: string;
  /** Files to tick (a torrent's), and those ticked to begin with (null: all); where they'd be saved. */
  files?: { id: string; name: string; size: number }[];
  picked?: string[] | null;
  folder?: string;
  /** A profile's look, to choose: its colours (and their names), the one chosen ("picture": its picture), and the picture. */
  look?: {
    label: string;
    chosen: string;
    colors: string[];
    names?: string[];
    picture?: string | null;
    pictureLabel?: string;
    noPicture?: boolean;
    /** false: no avatar beside the title. */
    preview?: boolean;
  };
  /** Some to pick one of, each a click. */
  pick?: {
    id: string;
    label: string;
    hint?: string;
    icon?: string;
    initial?: string;
    color?: string;
    picture?: string | null;
  }[];
  /** At a point in the window, the window not dimmed; and it doesn't take the keyboard. */
  anchored?: boolean;
  unasked?: boolean;
  /** Its middle at the point, not its top; a press beside it doesn't close it. */
  middle?: boolean;
  stays?: boolean;
}

/** A question about keeping a sign-in, as the menu that's open (passwords.mjs: openLoginDialog). */
type LoginMenu = {
  kind: "login";
  /** "save": a sign-in typed; "update": a new password for one kept; "which": for one of several. */
  ask: "save" | "update" | "which";
  login?: nsILoginInfo;
  logins?: nsILoginInfo[];
  /** The sign-in as typed. */
  typed?: nsILoginInfo;
};

/** A sign-in field's own menu, as the menu that's open (passwords.mjs: offerSignIns). */
type SignInsMenu = {
  kind: "signins";
  /** The field's page's, and the field's reference in it (ContentDOMReference's). */
  browsingContext: CanonicalBrowsingContext;
  field: object;
  site: string;
  point: Offset;
  /** The vault's kept unlocked for it; Windows Hello's prompt is in front of it for now. */
  held: boolean;
  away: boolean;
  onClose?(): void;
};

/** A dialog, as the menu that's open (this.menu). */
interface AskMenu {
  kind: "ask";
  about: string;
  /** It stays up when the window's no longer in front. */
  stays?: boolean;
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

/** A pane's bar in a split (pane-bars.mjs: ensureBar). */
interface PaneBar {
  view: UiView;
  /** Out, and pinned so. */
  shown: boolean;
  sticky: boolean;
  /** How far it pushes its page down, in px. */
  offset: number;
  hideTimer: number | null;
  animation: number | null;
  hangTimer: number | null;
  /** How far down what hangs from the page's top is, for it, in px (find.mjs: hangFrom). */
  hang: number;
  /** Its address bar has the keyboard. */
  typing: boolean;
  /** The pointer's been at the pane's top since (Date.now()), or 0; when it left. */
  hotSince: number;
  leftAt: number;
  /** Kept out until then, whatever the pointer does (flashBar). */
  until?: number;
  /** Put out of sight while a tab's dragged from it (layoutBars). */
  parked?: boolean;
}

/** A pane on its way out (closing.mjs: leavePane). */
interface LeavingPane {
  gtab: FirefoxTab;
  paneId: string;
  /** Where it was, and its page. */
  rect: Rect;
  page: Rect;
  bar: PaneBar | null;
  /** Where its bar was. */
  barWas?: Rect;
  /** Which way it goes, and the toolbar's slide as it started (panes.mjs: paneMotionFor). */
  slide?: Offset;
  base?: number;
}

/** The toolbar folding away, or coming back (panes.mjs: foldToolbar). */
interface ToolbarMotion {
  from: number;
  /** Date.now() */
  start: number;
  duration: number;
  ease(t: number): number;
}

/** Panes coming, uncovered or going (panes.mjs: paneMotionFor). */
interface PaneMotion {
  /** Date.now() */
  start: number;
  duration: number;
  ease(t: number): number;
  /** 0 to 1 */
  progress: number;
  /** By id: one sliding in, or uncovered from what showed of it. */
  panes: Map<string, { slide?: Offset; from?: Rect }>;
  leaving: LeavingPane[];
}

/** The panes as the last layout placed them (panes.mjs: paneMotionFor). */
interface PlacedPanes {
  groupId: string;
  area: Rect;
  rects: Map<string, Rect>;
}

/** The sidebar's button at a split's corner (sidebar/place.mjs: sidebarNotch). */
interface SidebarNotch {
  side: "left" | "right";
  paneId: string;
  button: Rect;
  size: number;
  bend: number;
  opacity: number;
}

/** What's kept of a window with Firefox's session (keeping.mjs: snapshot). */
interface KeptWindow {
  active: number;
  workspaces: { id: string; name: string }[];
  activeWorkspace: string;
  tabGroups: MosaicTabGroup[];
  groups: KeptGroup[];
}

/** An entry of it. */
interface KeptGroup {
  workspace: string;
  pinned: boolean;
  tabGroup: string | null;
  name: string | null;
  tree: import("chrome://mosaic/content/modules/core/layout.sys.mjs").Template;
  focusedZone: number;
  /** Its panes, by the tree's numbers; `active` is a place in `tabs`. */
  zones: { tabs: KeptTab[]; active: number; sticky: boolean }[];
}

/** A tab of it: its place among Firefox's, and its address. */
interface KeptTab {
  at: number;
  url: string;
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
  /** An extension's pop-up that's open: whose, Firefox's panel for it, and the pane whose bar it hangs from (extensions.mjs). */
  extensionPopup?: { id: string; popup: any; paneId: string | null } | null;
  /** The last one closed, and when (Date.now()). */
  extensionPopupClosed?: { id: string; at: number };
  /** Where the extensions button last pressed is, in the window, and the pane whose bar it's in. */
  extensionsButton?: { rect: Rect; paneId: string | null };
  /** What Firefox's own panels hang from; the prompt sliding away (permissions.mjs). */
  promptAnchor?: HTMLElement;
  promptHideTimer?: number | null;
  /** Where the keyboard was before the menu (menus.mjs: openMenu). */
  menuBack?: KeyboardPlace | null;
  /** What the page's menu that's open is for (menus.mjs: openPageMenu). */
  pageContext?: { context: FirefoxPageMenu; popup: Element; extensionElements: XULElement[] } | null;
  /** Follows a press handed to a view (menus.mjs: handPress). */
  handedPress?: number;
  /** Links dragged over the window (link-drops.mjs). */
  linkDrops?: {
    zone: (PageZone & { browser: FirefoxBrowser }) | null;
    takes: { browser: FirefoxBrowser; takes: boolean; own: boolean; at: number } | null;
    hideTimer: number | null;
    taken: { browser: FirefoxBrowser; at: number } | null;
    dropped: (DroppedLink & { view: UiView; at: number }) | null;
    middle?: { browser: FirefoxBrowser; userContextId: number | null; at: number } | null;
    catcher?: HTMLElement;
  };
  /** Where a tab let go would go, shown over the page (moving.mjs: showDropZone). */
  dropZone?: HTMLElement;
  dropZoneShown?: string | null;
  /** The window faded as it's dragged over another's tabs (moving.mjs: setSeeThrough). */
  seeThrough?: number;
  seeThroughTimer?: number;
  /** The tab being taken from another window, by its id there (moving.mjs: adoptGroupFrom). */
  adoptingFrom?: string | null;
  /** Firefox's order of the tabs following the strip's (moving.mjs: syncTabOrder). */
  tabOrderTimer?: number | null;
  syncingTabOrder?: boolean;
  /** A dragged tab's copy at the pointer (moving.mjs: showGhost). */
  ghostPanel?: any;
  ghostView?: UiView;
  ghostFrame?: ViewFrame;
  ghostGrab?: Offset;
  ghostTurn?: number;
  /** The keys held off: for a shortcut being typed, and for the tour (commands.mjs). */
  keysHeld?: boolean;
  keysHeldTimer?: number;
  keysOffForTour?: boolean;
  /** The panes' bars: whether they're there, or under a peek (pane-bars.mjs). */
  barsShowing?: boolean;
  barsUnder?: boolean;
  /** The watch on the pointer for them, and for the pane it rests over. */
  hoverTimer?: number | null;
  hoverAt?: Offset;
  hoverFocus?: { paneId: string; since: number } | null;
  typingWatched?: boolean;
  typedAt?: number;
  /** The find bar, while it's open: the tab it's for, and how Firefox's finder tells it (find.mjs). */
  find?: { tabId: string; text: string; searched?: boolean; listener: { finder: any; listener: object } | null } | null;
  findHideTimer?: number;
  /** What was last searched for, here or in all open tabs. */
  lastFind?: string;
  /** The last search in all open tabs: its matches, and the one shown; which search it was (find-all.mjs). */
  foundAll?: {
    id: number;
    text: string;
    scope: string;
    matches: { tabId: string; frame: number; n: number }[];
    at: number;
    shown: number | null;
  } | null;
  findAllAsked?: number;
  /** The palette: opened to find in tabs; the pane's buttons in it; where the keyboard was (palette.mjs). */
  paletteFind?: boolean;
  paletteActions?: { sender: UiView; rect: Rect; actions: string[] } | null;
  paletteBack?: KeyboardPlace | null;
  /** Its search for pages: the one waiting, and whether one's running. */
  palettePending?: { query: string; resolve(found: [FoundPage[], FoundPage[]] | null): void } | null;
  paletteTimer?: number | null;
  paletteSearching?: boolean;
  /** The address bars' search for pages that's running, and the next (address-bar.mjs: findPages). */
  pagesSearch?: { next: Suggestions | null } | null;
  /** Gaming mode's watches, and the button as last sent (gaming.mjs). */
  gamingLook?: () => void;
  gamingKey?: string;
  stopGamingListen?: (() => void) | null;
  stopPanelWatch?: (() => void) | null;
  panelWatchTimer?: number;
  /** The links' peeks, by the id of the tab each is over; Esc closing the one in front (peek.mjs). */
  peeks?: Map<string, MosaicPeek>;
  peekKeys?: (event: KeyboardEvent) => void;
  /** The check for tabs to put to rest; a tab selected without Firefox's own being told (resting.mjs). */
  restTimer?: number;
  selectingQuietly?: boolean;
  volumeTipTimer?: number;
  /** The window's taskbar button, as last set; the profile button in the window; a link's profile being asked (profiles.mjs). */
  taskbarGroupId?: string;
  profileButton?: Rect;
  linkAsking?: Promise<any>;
  /** The retry for a tab's dialog while a menu's open (dialogs.mjs). */
  dialogsTimer?: number;
  /** The tab group just made, and where the label last pressed is (tab-groups.mjs). */
  freshTabGroup?: string | null;
  tabGroupLabel?: { id: string; rect: Rect };
  /** Given back to Firefox: it answers nothing more (window.mjs: abandon). */
  abandoned?: boolean;
  /** Told of the tabs' pages (firefox-tabs.mjs: hookTabbrowser). */
  tabsListener?: TabsListener;
  /** A tab being opened for the sidebar or a peek: not the strip's. */
  sidebarOpening?: boolean;
  /** The sidebar, in a window that has one (sidebar/sidebar.mjs: prepareSidebar). */
  sidebar?: {
    /** Its icons out beside the page; or over it, from the pointer at the side. */
    shown: boolean;
    peeking: boolean;
    /** Its panel: out (or coming), which, how far (0 to 1), and how wide while it's dragged. */
    open: boolean;
    panel: string | null;
    progress: number;
    motion: SidebarMotion | null;
    width: number | null;
    resizing: boolean;
    /** How far out its icons are, 0 to 1. */
    rail: number;
    railMotion: SidebarMotion | null;
    motionTimer: number | null;
    /** Put away: how far in the pages showed from, beside it. */
    reach: number;
    /** The watch on the pointer: when it left (Date.now()), and whether it's been over it. */
    watch: number | null;
    awayFrom: number;
    reached: boolean;
    /** Changes to tell its view of in a moment, by what changed. */
    timers: Map<string, number>;
    /** The entry showing is a split; the panes grow into the room it gave. */
    split: boolean;
    gave: boolean;
    notch: { progress: number; motion: ToolbarMotion | null };
    /** What the History panel lists. */
    history: { text: string; limit: number };
  };
  /** Its view, and its sites' tabs by their ids. */
  sidebarView?: UiView;
  sidebarTabs?: Map<string, MosaicTab>;
  /** It has its Media panel (sidebar/panel.mjs: ownSidebarPanels). */
  sidebarMediaShown?: boolean;
  stopMediaWatch?: (() => void) | null;
  /** The window's number, for lists of every window's (the Tabs panel, the media controls). */
  uid?: number;
  /** Which addresses are bookmarked, as far as is known; those being added (bookmarks.mjs). */
  bookmarked?: Map<string, boolean>;
  bookmarking?: Set<string>;
  /** What's on the bookmarks bar, and which reading of it (bookmarks-bar.mjs). */
  bookmarksBar?: { items: BookmarkEntry[]; other: BookmarkEntry[] };
  bookmarksBarTurn?: number;
  stopSidebar?: () => void;
  /** The window closing not to be kept for the next start (closing.mjs). */
  forgetOnClose?: boolean;
  /** Firefox's name for an empty tab (state.mjs: emptyTabTitle). */
  firefoxEmptyTitle?: string | null;
  /** Whose downloads the sidebar lists (state.mjs: sendState). */
  downloadsShownScope?: number;
  /** The window's own watches (window.mjs). */
  sendWindowState?: (event?: Event) => void;
  quitObserver?: { observe(): void };
  localeObserver?: { observe(): void };
  stopTorWatch?: () => boolean;
  /** Firefox's full screen notices, as they were; and whether the page took the keyboard too. */
  firefoxWarning?: { showFullScreen: any; showPointerLock: any; close: any };
  fullscreenKeyboardLock?: boolean;
}
