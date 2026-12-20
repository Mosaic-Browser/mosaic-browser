// @ts-check
/**
 * @file
 * The settings page: each setting's value in the state, by the name its control
 * has, and the page drawn again from the state.
 */

/**
 * Each setting's value in the state (as `settings.get()` gives it), by the name
 * its control has (data-setting): what the control shows.
 *
 * @type {Record<string, (s: SettingsState) => *>}
 */
const VALUES = {
  theme: (s) => s.general.theme,
  startup: (s) => s.general.startup,
  searchEngine: (s) => s.general.engine,
  searchSuggestions: (s) => s.general.suggestions,
  addressCompletion: (s) => s.general.completion,
  downloadsPinned: (s) => s.general.downloadsPinned,
  bookmarksBar: (s) => s.general.bookmarksBar,
  // (Put in the sidebar while it's turned off, they're beside the profile button: window/media.mjs.)
  screenshotButton: (s) => s.general.screenshotButton,
  mediaControls: (s) =>
    s.general.mediaControls === 'sidebar' && !s.sidebar.enabled ? 'strip' : s.general.mediaControls,
  externalLinks: (s) => s.general.externalLinks,
  restTabs: (s) => s.tabs.restTabs,
  keepAsleep: (s) => s.tabs.keepAsleep,
  hibernateAfter: (s) => s.tabs.hibernateAfter,
  sleepAfter: (s) => s.tabs.sleepAfter,
  scrollableTabs: (s) => s.tabs.scrollableTabs,
  videoInPaneInSplits: (s) => s.tabs.videoInPaneInSplits,
  volumeStep: (s) => s.tabs.volumeStep,
  volumeKey: (s) => s.tabs.volumeKey,
  openedTabs: (s) => s.tabs.openedTabs,
  peekInSplit: (s) => s.tabs.peekInSplit,
  shieldsEnabled: (s) => s.privacy.shieldsEnabled,
  adblockAutoUpdate: (s) => s.adblock.autoUpdate,
  adblockUpdateEvery: (s) => s.adblock.updateEvery,
  'tracking.enabled': (s) => s.tracking.enabled,
  'tracking.blockTrackers': (s) => s.tracking.blockTrackers,
  'tracking.stripParams': (s) => s.tracking.stripParams,
  'tracking.hideSearchQueries': (s) => s.tracking.hideSearchQueries,
  'tracking.askNotToTrack': (s) => s.tracking.askNotToTrack,
  'tracking.thirdPartyCookies': (s) => s.tracking.thirdPartyCookies.on,
  'tracking.firstPartyCookies': (s) => s.tracking.firstPartyCookies.on,
  'tracking.webrtc': (s) => s.tracking.webrtc,
  'tracking.hideReferrer': (s) => s.tracking.hideReferrer,
  secureDns: (s) => s.privacy.secureDns,
  dnsStrict: (s) => s.privacy.dnsStrict,
  httpsOnly: (s) => s.privacy.httpsOnly,
  fingerprinting: (s) => s.privacy.fingerprinting,
  protectedContent: (s) => s.privacy.protectedContent,
  googleSafeBrowsing: (s) => s.privacy.googleSafeBrowsing,
  spellcheck: (s) => s.languages.enabled,
  displayLanguage: (s) => s.languages.display.chosen,
  downloadsAsk: (s) => s.downloads.ask,
  torrentDownloadOnly: (s) => s.downloads.torrentDownloadOnly,
  torrentSeeding: (s) => s.downloads.torrentSeeding,
  torrentDown: (s) => s.downloads.torrentDown,
  torrentUp: (s) => s.downloads.torrentUp,
  updateCheckOnLaunch: (s) => s.about.checkOnLaunch,
  'newtab.frosted': (s) => s.newtab.frosted,
  'newtab.animated': (s) => s.newtab.animated,
  'newtab.blur': (s) => s.newtab.blur,
  'sidebar.enabled': (s) => s.sidebar.enabled,
  'sidebar.side': (s) => s.sidebar.side,
  'sidebar.peek': (s) => s.sidebar.peek,
  'sidebar.splitButton': (s) => s.sidebar.splitButton,
  'sidebar.pinned': (s) => s.sidebar.pinned,
  'sidebar.autoHide': (s) => s.sidebar.autoHide,
  'sidebar.panel.bookmarks': (s) => s.sidebar.panels.bookmarks,
  'sidebar.panel.history': (s) => s.sidebar.panels.history,
  'sidebar.panel.downloads': (s) => s.sidebar.panels.downloads,
  'sidebar.panel.tabs': (s) => s.sidebar.panels.tabs,
  'sidebar.panel.notes': (s) => s.sidebar.panels.notes,
  'sidebar.panel.gaming': (s) => s.sidebar.panels.gaming,
  // Gaming mode (Gaming.sys.mjs): each limit 0 for none.
  'gaming.auto': (s) => s.gaming.auto,
  'gaming.yieldCpu': (s) => s.gaming.yieldCpu,
  'gaming.efficiency': (s) => s.gaming.efficiency,
  'gaming.cpuLimit': (s) => s.gaming.cpuLimit,
  'gaming.ramLimit': (s) => s.gaming.ramLimit,
  'gaming.ramHard': (s) => s.gaming.ramHard,
  'gaming.yieldGpu': (s) => s.gaming.yieldGpu,
  'gaming.vramLimit': (s) => s.gaming.vramLimit,
  'gaming.frameRate': (s) => s.gaming.frameRate,
  'gaming.downLimit': (s) => s.gaming.downLimit,
  'gaming.upLimit': (s) => s.gaming.upLimit,
  'gaming.button': (s) => s.gaming.button,
};

/**
 * The state read afresh, and every control drawn from it (left as it is if none
 * comes back).
 */
async function refresh() {
  const next = await settings.get();
  if (!next) return;
  state = next;
  render();
}

// Every control from the state: each shows what's so now, however it
// changed.
