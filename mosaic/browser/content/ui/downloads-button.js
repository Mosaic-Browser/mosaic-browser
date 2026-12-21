// @ts-check
/**
 * @file
 * The downloads button, in the window's toolbar (ui/shell.js) and a pane's
 * bar (ui/pane.js): there once there's been a download this session, or
 * always if it's pinned (right-click); its ring shows how far they've got,
 * and it bounces as one arrives. A click opens the latest downloads, a
 * right-click the button's menu.
 *
 * `api`: window.shell or window.pane; `pinned()`: whether it's pinned (from
 * the page's state). Returns render(summary), for each summary the browser
 * sends (it's told of them itself, as well). Its text: downloads.ftl.
 */
/**
 * What sets a bar's downloads button to work (the toolbar's and each pane
 * bar's): `setup`.
 */
const DownloadsButton = {
  /**
   * `button` set to work as a bar's downloads button: a click opens the latest
   * downloads under it, a right-click its menu, and it's drawn for each summary
   * the browser sends (there or not, its ring, its hint; it bounces as a
   * download arrives).
   *
   * @param {HTMLElement} button
   * @param {ViewBridge} api the page's window.shell or window.pane
   * @param {() => (boolean|undefined)} pinned whether the button is pinned
   *   (always there), from the page's state
   * @returns {(summary: DownloadsSummary|null) => void} render: the button
   *   drawn for a summary; nothing for none
   */
  setup(button, api, pinned) {
    /** @type {DownloadsSummary|null} The summary last drawn. */
    let last = null;
    /**
     * Where the button is in the page.
     *
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    const box = () => {
      const r = button.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    button.addEventListener('click', () => api.openDownloads(box()));
    button.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      api.openDownloadsButtonMenu(box());
    });

    /**
     * The button for `summary`: there or not, its ring and its hint; it
     * bounces as a download arrives.
     *
     * @param {DownloadsSummary|null} summary none: nothing's done
     */
    const render = (summary) => {
      if (!summary) return;
      const before = last;
      last = summary;
      button.hidden = !(pinned() || summary.count || summary.active || summary.attention);
      button.classList.toggle('active', summary.active > 0);
      button.classList.toggle('indeterminate', summary.active > 0 && summary.progress === null);
      button.classList.toggle('attention', summary.attention);
      button.style.setProperty('--done', String(Math.round((summary.progress ?? 0) * 100)));
      const downloading = t('downloads-button-downloading', { count: summary.active });
      const tip = summary.attention
        ? t('downloads-button-attention')
        : summary.active
          ? summary.progress === null
            ? downloading
            : t('downloads-button-progress', { downloading, percent: Math.round(summary.progress * 100) })
          : t('downloads-button');
      button.dataset.tip = tip;
      button.setAttribute('aria-label', tip);
      if (before && summary.active < before.active) {
        button.classList.remove('arrived');
        void button.offsetWidth; // (to play it again)
        button.classList.add('arrived');
      }
    };
    api.onDownloads(render);
    return render;
  },
};
