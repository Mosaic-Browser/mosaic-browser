// @ts-check
/**
 * @file
 * How a download's size, the time it has left and the site it's from are
 * written, the same in the downloads menu (ui/menu.js), in the sidebar and on
 * the downloads page, in the words of downloads.ftl, which their pages link
 * (through l10n.js's t, loaded before this).
 */
/**
 * A download's sizes, speeds and times as they're written, the line under a
 * torrent, and one with a site in it.
 */
const DownloadText = {
  /**
   * 1.5 MB, 820 KB, 0 B.
   *
   * @param {number} bytes nothing, or less than 0: as 0
   * @returns {string}
   */
  size(bytes) {
    const units = [
      'downloads-size-b',
      'downloads-size-kb',
      'downloads-size-mb',
      'downloads-size-gb',
      'downloads-size-tb',
    ];
    if (!(bytes > 0)) return t(units[0], { size: DownloadText.number(0) });
    const at = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const value = bytes / 1024 ** at;
    return t(units[at], { size: DownloadText.number(value, at === 0 || value >= 100 ? 0 : 1) });
  },

  /**
   * `value` as the language writes it, with `digits` decimals ("1.5").
   *
   * @param {number} value
   * @param {number} [digits=0]
   * @returns {string}
   */
  number(value, digits = 0) {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: false,
    });
  },

  /**
   * 3.2 MB of 10 MB.
   *
   * @param {number} received bytes
   * @param {number} total bytes
   * @returns {string}
   */
  progress(received, total) {
    return t('downloads-progress', { received: DownloadText.size(received), total: DownloadText.size(total) });
  },

  /**
   * The line under a torrent (Torrents.sys.mjs: `d.torrent`), as it's
   * going: finding its peers, how far it's got and from how many, paused,
   * seeding (and how much it's given), or why it failed.
   *
   * @param {ListedDownload} d a download as the lists have it: its `torrent` ({ phase,
   *   peers, webseeds, upSpeed, uploaded, problem }), `received`, `total`,
   *   `speed` and `state`
   * @returns {string}
   */
  torrent(d) {
    const torrent = d.torrent;
    const seeds = torrent.webseeds ? ` + ${t('downloads-web-seeds', { count: torrent.webseeds })}` : '';
    const peers = `${t('downloads-torrent-peers', { count: torrent.peers })}${seeds}`;
    const got = d.total > 0 ? DownloadText.progress(d.received, d.total) : DownloadText.size(d.received);
    switch (torrent.phase) {
      case 'finding':
        return t('downloads-torrent-finding');
      case 'checking':
        return t('downloads-torrent-checking', { got });
      case 'downloading': {
        const left = d.speed > 0 && d.total > 0 ? ` · ${DownloadText.timeLeft((d.total - d.received) / d.speed)}` : '';
        return `${got} · ↓ ${DownloadText.speed(d.speed)} · ↑ ${DownloadText.speed(torrent.upSpeed)}${left} · ${peers}`;
      }
      case 'choosing':
        return t('downloads-torrent-choosing');
      case 'paused':
        return t('downloads-torrent-paused', { got });
      case 'seeding': {
        const uploaded = DownloadText.size(torrent.uploaded);
        const seeding =
          torrent.upSpeed > 0
            ? t('downloads-torrent-seeding-at', { uploaded, speed: DownloadText.speed(torrent.upSpeed) })
            : t('downloads-torrent-seeding', { uploaded });
        return `${seeding} · ${peers}`;
      }
      case 'failed':
        return torrent.problem ? t('downloads-failed-why', { problem: torrent.problem }) : t('downloads-failed');
      default:
        return d.state === 'gone'
          ? t('downloads-torrent-gone')
          : t('downloads-torrent-done', { size: DownloadText.size(d.total) });
    }
  },

  /**
   * The site a download's from, to put among our words, in a .with-name
   * (theme.css): it runs left to right whatever the interface does, so one
   * too long keeps its beginning.
   *
   * @param {string} host as it's shown; '': not known
   * @returns {HTMLElement|null} null for none
   */
  site(host) {
    if (!host) return null;
    const el = document.createElement('span');
    el.className = 'site';
    el.dir = 'ltr';
    el.textContent = host;
    return el;
  },

  /**
   * What's said of a download on one line, a " · " between each two: "4.8 MB ·
   * example.com". Too long together, it's the site that's cut.
   *
   * @param {(string|Node|null)[]} said our words, and what has an element of its
   *   own (`site`); any that's empty is left out
   * @returns {HTMLElement}
   */
  line(said) {
    const el = document.createElement('span');
    el.className = 'with-name';
    for (const each of said) {
      if (!each) continue;
      if (el.hasChildNodes()) el.append(' · ');
      el.append(each);
    }
    return el;
  },

  /**
   * 2.1 MB/s, 0 B/s.
   *
   * @param {number} bytesPerSecond
   * @returns {string}
   */
  speed(bytesPerSecond) {
    return t('downloads-speed', { size: DownloadText.size(bytesPerSecond) });
  },

  /**
   * 12 s, 3 min, 2 h.
   *
   * @param {number} seconds less than 1: as 1
   * @returns {string}
   */
  time(seconds) {
    if (seconds < 60) return t('downloads-time-seconds', { count: Math.max(1, Math.round(seconds)) });
    if (seconds < 3600) return t('downloads-time-minutes', { count: Math.round(seconds / 60) });
    return t('downloads-time-hours', { count: Math.round(seconds / 3600) });
  },

  /**
   * 12 s left, 3 min left, 2 h left.
   *
   * @param {number} seconds
   * @returns {string}
   */
  timeLeft(seconds) {
    return t('downloads-time-left', { time: DownloadText.time(seconds) });
  },
};
