// @ts-check
/**
 * @file
 * The settings page: its sections. The one the address's fragment names shown,
 * with what comes after it (a site, a category, a panel), and the sections'
 * names down the side as icons alone where the page is narrow.
 */

/**
 * The section the address's fragment names, and what comes after it (a site, a
 * category, a panel's id); General for a section there isn't.
 *
 * @returns {{ section: string, sub: string }} sub: '' if there's none
 */
function parseRoute() {
  const [section = '', ...rest] = decodeURIComponent(location.hash.slice(1)).split('/');
  return { section: SECTIONS.includes(section) ? section : 'general', sub: rest.join('/') };
}

/** The section (and site) the address's fragment names (#privacy/clear, say). */
function showRoute() {
  const previous = route;
  route = parseRoute();
  if (query) clearSearch();
  for (const s of document.querySelectorAll('section')) s.classList.toggle('shown', s.id === route.section);
  for (const a of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('nav a'))) {
    const on = a.dataset.section === route.section;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  const site = route.section === 'sites' && route.sub ? route.sub : '';
  $('sites-list').hidden = Boolean(site);
  $('site').hidden = !site;
  if (site && state) renderSite(site);
  showAdblockPage(previous);
  // (A custom panel's editor, at #panels/<its id>; leaving it, its changes not saved, asked first.)
  const panel = route.section === 'panels' && route.sub ? route.sub : '';
  if (panelChanged && panelShown && panel !== panelShown && !window.confirm(t('settings-panel-leave'))) {
    location.hash = `panels/${panelShown}`;
    return;
  }
  $('panels-list').hidden = Boolean(panel);
  $('panel-editor').hidden = !panel;
  if (panel) openPanelEditor(panel);
  else {
    disarmDelete();
    panelShown = null;
    panelChanged = false;
  }
  markFirst();
  if (previous.section !== route.section || previous.sub !== route.sub) window.scrollTo(0, 0);
  // Ctrl+Shift+Delete: straight to clearing, the time range first.
  if (route.section === 'privacy' && route.sub === 'clear') {
    $('clear').scrollIntoView({ block: 'center' });
    $('clear-range').focus();
  }
}

window.addEventListener('hashchange', showRoute);
// (A section chosen again, while searching: back to it.)
for (const a of document.querySelectorAll('nav a')) {
  a.addEventListener('click', () => {
    if (a.getAttribute('href') === location.hash) showRoute();
  });
}
// Narrow, the sections are just icons: each says its name when pointed at.
const narrow = matchMedia('(max-width: 760px)');
/**
 * Each section's link given its name to read out; while the page is narrow (the
 * sections just icons), it says its name when pointed at, too.
 */
function nameIcons() {
  for (const a of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('nav a'))) {
    const name = t(a.querySelector('span').dataset.l10nId); // (its text, which may not be in it yet)
    a.setAttribute('aria-label', name);
    if (narrow.matches) a.title = name;
    else a.removeAttribute('title');
  }
}
narrow.addEventListener('change', nameIcons);
nameIcons();
settings.onGo((section) => {
  if (location.hash.slice(1) === section) showRoute();
  else location.hash = section;
});
