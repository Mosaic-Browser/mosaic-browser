// @ts-check
/**
 * @file
 * The page in place of one that couldn't be loaded, or that crashed
 * (error.html): the address and why, from the query. Its text: warnings.ftl.
 */
const params = new URLSearchParams(location.search);
const url = params.get('url') ?? '';
const reason = params.get('reason') ?? '';
/**
 * The page's element with the id `id`.
 *
 * @param {string} id
 * @returns {HTMLElement|null}
 */
const $ = (id) => document.getElementById(id);
$('url').textContent = url;
$('title').textContent = document.title = t('warnings-error-title');
$('retry').textContent = t('warnings-error-retry');
if (params.get('kind') === 'crashed') {
  // Why its process went, as Chromium says, in words.
  const why =
    {
      oom: 'warnings-crashed-oom',
      killed: 'warnings-crashed-killed',
      'memory-eviction': 'warnings-crashed-memory-eviction',
      'launch-failed': 'warnings-crashed-launch-failed',
      'integrity-failure': 'warnings-crashed-integrity-failure',
    }[reason] ?? 'warnings-crashed-other';
  document.body.classList.add('crashed');
  $('title').textContent = document.title = t('warnings-crashed-title');
  $('why').textContent = t(why);
  $('retry').textContent = t('warnings-crashed-reload');
} else if (params.get('kind') === 'onion') {
  // An onion site, in a tab without Tor: had only through Tor, so in a
  // private tab with Tor (the browser opens one, this tab going back).
  document.body.classList.add('onion');
  $('title').textContent = document.title = t('warnings-onion-title');
  $('why').textContent = t('warnings-onion-why');
  $('retry').textContent = t('warnings-onion-open');
} else {
  // What it's likely to be, and what to do, in words; the code as it's
  // given (Chromium's) under it.
  const about =
    {
      ERR_NAME_NOT_RESOLVED: 'warnings-error-dns',
      ERR_INTERNET_DISCONNECTED: 'warnings-error-offline',
      ERR_CONNECTION_REFUSED: 'warnings-error-connection',
      ERR_CONNECTION_RESET: 'warnings-error-connection',
      ERR_CONNECTION_CLOSED: 'warnings-error-connection',
      ERR_TIMED_OUT: 'warnings-error-timeout',
      ERR_TOO_MANY_REDIRECTS: 'warnings-error-redirects',
      ERR_PROXY_CONNECTION_FAILED: 'warnings-error-proxy',
      ERR_SSL_PROTOCOL_ERROR: 'warnings-error-secure',
    }[reason] ?? (/^ERR_CERT/.test(reason) ? 'warnings-error-certificate' : 'warnings-error-other');
  const words = document.createElement('p');
  words.textContent = t(about);
  $('why').before(words);
  $('reason').textContent = reason;
}
$('retry').addEventListener('click', () => {
  if (document.body.classList.contains('onion')) return window.onion?.openWithTor();
  if (/^(https?|file):/i.test(url)) window.errorPage?.retry();
  return undefined;
});
