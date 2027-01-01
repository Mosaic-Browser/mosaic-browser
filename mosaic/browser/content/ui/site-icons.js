// @ts-check
/**
 * @file
 * Sites' icons that can't be made out on the dark theme (a black logo on a
 * see-through background), found as they load and marked `dark-icon`, for a
 * light backing (theme.css). Shared by the views and pages that show sites'
 * icons: the tab strip, the pane bars, the sidebar, history, the new tab page
 * and the like. It's by how the picture looks alone, so one that has a
 * background of its own, or anything light in it, is left as it is.
 */
const SiteIcons = (() => {
  const SIZE = 16; // px it's looked at in, each way
  const DARK_SURFACE = 0.023; // how light what it's on is, on the dark theme (theme.css: --surface)
  const CLEAR = 2; // the least contrast with it that can be made out
  const ENOUGH = 0.1; // of the icon that's clear, for the whole to be
  const PAINTED = 32; // of 255: how solid a pixel is to count at all

  /** @type {OffscreenCanvasRenderingContext2D|null} */
  let canvas = null;

  /**
   * How light a pixel is, as contrast is reckoned from it (WCAG's relative
   * luminance): 0, black, to 1, white.
   *
   * @param {number} r 0 to 255
   * @param {number} g
   * @param {number} b
   * @returns {number}
   */
  function luminance(r, g, b) {
    const [lr, lg, lb] = [r, g, b].map((c) =>
      c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  }

  /**
   * Whether next to nothing of an icon can be made out on the dark theme.
   *
   * @param {HTMLImageElement} img loaded
   * @returns {boolean} false too for one that can't be read
   */
  function isDark(img) {
    if (!img.naturalWidth) return false;
    try {
      canvas ??= new OffscreenCanvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true });
      canvas.clearRect(0, 0, SIZE, SIZE);
      canvas.drawImage(img, 0, 0, SIZE, SIZE);
      const { data } = canvas.getImageData(0, 0, SIZE, SIZE);
      let painted = 0;
      let clear = 0;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (alpha < PAINTED) continue;
        painted += alpha;
        // (See-through, it's as light as what's behind it, in part.)
        const light = (luminance(data[i], data[i + 1], data[i + 2]) * alpha + DARK_SURFACE * (255 - alpha)) / 255;
        if ((light + 0.05) / (DARK_SURFACE + 0.05) >= CLEAR) clear += alpha;
      }
      return painted > 0 && clear / painted < ENOUGH;
    } catch (error) {
      console.error('Mosaic Browser: a site’s icon', error);
      return false;
    }
  }

  /**
   * From now on, each of the page's sites' icons looked at as it loads, and
   * again as it's another. Once, as the page loads.
   *
   * @param {string} selector which of its pictures are sites' icons
   */
  function setup(selector) {
    // (A load event doesn't bubble: it's caught on its way in.)
    document.addEventListener(
      'load',
      (event) => {
        const img = /** @type {HTMLImageElement} */ (event.target);
        if (img.localName === 'img' && img.matches(selector)) img.classList.toggle('dark-icon', isDark(img));
      },
      true,
    );
  }

  return { setup };
})();
