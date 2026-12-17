// @ts-check
/**
 * @file
 * A window's sidebar: the sizes, times and small questions its parts share
 * (this folder's).
 */

// px: its column of icons, beside the page with nothing between: the room
// either side of its icons the same (the page's edge to them, them to the
// window's).
export const RAIL = 54;
export const HEADER = 44; // px: a panel's title and buttons; keep in sync with ui/sidebar.css
export const CHANGED_AFTER = 250; // ms: changes that come together are told of once
export const HISTORY_PAGE = 120; // the History panel's pages, at first and each "Show more"; keep in sync with ui/sidebar.js
export const BUILT_IN = ["bookmarks", "history", "downloads", "tabs", "notes", "gaming"];

/**
 * The id of the pinned site (or custom panel) that panel `panel` is
 * ('site:<id>'); null for one of the sidebar's own panels, or none.
 *
 * @param {string|null} panel 'bookmarks', 'history'..., or 'site:<id>'
 * @returns {string|null}
 */
export const siteOfPanel = (panel) => (typeof panel === "string" && panel.startsWith("site:") ? panel.slice(5) : null);

/**
 * Whether `site` is a custom panel set to keep running (never put to sleep).
 *
 * @param {SidebarSite|null} site a pinned site or custom panel (Sidebar.sys.mjs)
 * @returns {boolean}
 */
export const keptRunning = (site) => site?.kind === "panel" && site.sleep === false;
