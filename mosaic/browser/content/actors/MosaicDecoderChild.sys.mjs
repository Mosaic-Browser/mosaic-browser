// @ts-check
/**
 * @file
 * In the image decoder's own process (modules/Decoder.sys.mjs: a sandboxed
 * content process with this hidden page alone): a picture from outside,
 * handed over as bytes, decoded here and handed back as its pixels, no
 * larger than it's shown. Its size is read first (the picture's header
 * alone): one larger than it may be isn't decoded. An SVG is drawn as an
 * image (no scripts, nothing fetched); an animated one, its first frame.
 * (Drawn on a canvas of this module's own, not the page's, so nothing of
 * fingerprinting protection's changes its pixels.)
 * (The parent end: MosaicDecoderParent.sys.mjs.)
 */

const MAX_SIDE = 32767; // px: the most a canvas can be

/**
 * The decoder's page's end (in the decoder's own process): a picture handed
 * over as bytes is decoded here and handed back as its pixels.
 */
export class MosaicDecoderChild extends JSWindowActorChild {
  /**
   * "MosaicDecoder:Decode" answered: the picture in `data.bytes` drawn no
   * larger than `data.box` px across and down, as { width, height, pixels }
   * (RGBA). { failed: 'big' } for one of more than `data.maxPixels` pixels, or
   * too long a side for a canvas (not decoded; an SVG is never too big); null
   * if it couldn't be decoded, or for any other message.
   *
   * @param {object} message
   * @param {string} message.name
   * @param {{ bytes: Uint8Array, type: string, box: number, maxPixels: number
   *   }} message.data type: the picture's MIME type
   * @returns {Promise<{ width: number, height: number, pixels:
   *   Uint8ClampedArray }|{ failed: string }|null>}
   */
  async receiveMessage({ name, data }) {
    if (name !== "MosaicDecoder:Decode") return null;
    let url = null;
    try {
      const win = this.contentWindow;
      const blob = new win.Blob(Cu.cloneInto([data.bytes], win), Cu.cloneInto({ type: String(data.type) }, win));
      url = win.URL.createObjectURL(blob);
      const img = this.document.createElement("img");
      const loaded = new Promise((resolve, reject) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", reject, { once: true });
      });
      img.src = url;
      await loaded;
      const svg = /^image\/svg\+xml$/i.test(data.type);
      const box = data.box;
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      if (svg && (!width || !height)) width = height = box;
      if (!width || !height) return null;
      if (!svg && (width * height > data.maxPixels || width > MAX_SIDE || height > MAX_SIDE)) return { failed: "big" };
      const scale = Math.min(1, box / width, box / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(img, 0, 0, width, height);
      const { data: pixels } = context.getImageData(0, 0, width, height);
      return { width, height, pixels };
    } catch {
      return null;
    } finally {
      if (url) this.contentWindow?.URL.revokeObjectURL(url);
    }
  }
}
