// @ts-check
/**
 * @file
 * The warning page for a site known for phishing or malware, one Google
 * Safe Browsing (or the browser's own list) flags (`source`), one the ad
 * blocker's filter lists say not to open (listed: badware, say), or (with
 * "Always use secure connections" on, as it is unless turned off) for a page
 * that can only be had over http: what it is, a way back, and (under
 * Details) a way on. `window.safety` is from its bridge, which gives
 * it only to this page.
 */
const params = new URLSearchParams(location.search);
const url = params.get('url') ?? '';
const threat = ['malware', 'unwanted', 'harmful', 'http', 'listed'].includes(params.get('threat'))
  ? params.get('threat')
  : 'phishing';
const source = ['google', 'browser'].includes(params.get('source')) ? params.get('source') : null;
/**
 * The page's element with the id `id`.
 *
 * @param {string} id
 * @returns {HTMLElement|null}
 */
const $ = (id) => document.getElementById(id);

let host = url;
try {
  host = new URL(url).hostname.replace(/^www\./, '');
} catch {}

/**
 * The site's host (the address as given, if no host can be read from it) as an
 * element of its own, to stand out in the text.
 *
 * @returns {HTMLElement} a span, a new one each time
 */
const site = () => {
  const span = document.createElement('span');
  span.className = 'site';
  span.textContent = host;
  return span;
};

// Its text (warnings.ftl): the threat's own, or what they share.
const SHARED = {
  stopped: 'warnings-blocked-stopped',
  back: 'warnings-blocked-back',
  proceed: 'warnings-blocked-proceed',
  again: 'warnings-blocked-again',
  source: 'warnings-blocked-source',
};
// What Google's lists (or the browser's own) flag is what they suspect, so
// it's worded that way, as Google asks, and says whose lists they are.
const FLAGGED = {
  ...SHARED,
  source: source === 'google' ? 'warnings-blocked-google-source' : 'warnings-blocked-browser-source',
};
/** @type {Record<string, Record<string, string>>} */
const SUSPECTED = {
  phishing: {
    ...FLAGGED,
    tab: 'warnings-blocked-suspected-phishing-tab',
    title: 'warnings-blocked-suspected-phishing-title',
    summary: 'warnings-blocked-suspected-phishing-summary',
    explain: 'warnings-blocked-phishing-explain',
  },
  malware: {
    ...FLAGGED,
    tab: 'warnings-blocked-suspected-malware-tab',
    title: 'warnings-blocked-suspected-malware-title',
    summary: 'warnings-blocked-suspected-malware-summary',
    explain: 'warnings-blocked-malware-explain',
  },
  unwanted: {
    ...FLAGGED,
    tab: 'warnings-blocked-suspected-unwanted-tab',
    title: 'warnings-blocked-suspected-unwanted-title',
    summary: 'warnings-blocked-suspected-unwanted-summary',
    explain: 'warnings-blocked-suspected-unwanted-explain',
  },
  harmful: {
    ...FLAGGED,
    tab: 'warnings-blocked-suspected-harmful-tab',
    title: 'warnings-blocked-suspected-harmful-title',
    summary: 'warnings-blocked-suspected-harmful-summary',
    explain: 'warnings-blocked-suspected-harmful-explain',
  },
};
/** @type {Record<string, Record<string, string>>} */
const KNOWN = {
  phishing: {
    ...SHARED,
    tab: 'warnings-blocked-phishing-tab',
    title: 'warnings-blocked-phishing-title',
    summary: 'warnings-blocked-phishing-summary',
    explain: 'warnings-blocked-phishing-explain',
  },
  malware: {
    ...SHARED,
    tab: 'warnings-blocked-malware-tab',
    title: 'warnings-blocked-malware-title',
    summary: 'warnings-blocked-malware-summary',
    explain: 'warnings-blocked-malware-explain',
  },
  http: {
    ...SHARED,
    tab: 'warnings-blocked-http-tab',
    title: 'warnings-blocked-http-title',
    summary: 'warnings-blocked-http-summary',
    explain: 'warnings-blocked-http-explain',
    stopped: 'warnings-blocked-http-stopped',
    back: 'warnings-blocked-http-back',
    proceed: 'warnings-blocked-http-proceed',
    again: 'warnings-blocked-http-again',
  },
  listed: {
    ...SHARED,
    tab: 'warnings-blocked-listed-tab',
    title: 'warnings-blocked-listed-title',
    summary: 'warnings-blocked-listed-summary',
    explain: 'warnings-blocked-listed-explain',
    proceed: 'warnings-blocked-listed-proceed',
    source: 'warnings-blocked-listed-source',
  },
};
const TEXT = (source ? SUSPECTED : KNOWN)[threat] ?? (source ? SUSPECTED : KNOWN).malware;
for (const part of ['title', 'stopped', 'back', 'explain', 'proceed', 'again', 'source'])
  $(part).textContent = t(TEXT[part]);
$('summary').replaceChildren(...tNodes(TEXT.summary, { site: site(), source }));
$('proceed-line').replaceChildren(
  ...tNodes('warnings-blocked-proceed-sentence', { proceed: $('proceed') }),
  ' ',
  $('again'),
);
$('source').hidden = threat === 'http';
$('advisory').hidden = source !== 'google';
document.title = t(TEXT.tab);

$('back').addEventListener('click', () => window.safety?.goBack());
$('more').addEventListener('click', () => {
  const details = $('details');
  details.hidden = !details.hidden;
  $('more').setAttribute('aria-expanded', String(!details.hidden));
});
$('proceed').addEventListener('click', () => window.safety?.proceed());
$('advisory-link').addEventListener('click', () => window.safety?.advisory());
