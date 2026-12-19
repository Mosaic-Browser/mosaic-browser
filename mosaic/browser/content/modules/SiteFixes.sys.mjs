// @ts-check
/**
 * @file
 * What a few sites need to look and work as they do in Chrome: a stylesheet
 * in every page (the user's level: over pages' own), and pictures opened as
 * pages asked for as pictures.
 *
 * Reddit's pictures (PICTURE_HOSTS) opened in a tab of their own, a pane or
 * a peek (a link clicked, "Open link in new tab", one dragged beside a page)
 * are sent, to a browser asking for a page, on to Reddit's viewer of them
 * (reddit.com/media?url=), which sends one that comes with no reddit.com
 * Referer on to the post the picture's from: a dragged link never has one,
 * nor any link to another site with Referer hidden from them (redd.it isn't
 * reddit.com's site). So the page that opened looked like the one the
 * picture was clicked on. Asked for as a picture (Firefox's own Accept for
 * one, askForPicture), they send the picture itself, as opening a picture
 * does elsewhere.
 *
 * Google's sign-in prompt ("Sign in to … with Google": One Tap, and its
 * button) is a frame from accounts.google.com/gsi/ with a see-through
 * background, a rounded card on it. Its page says nothing of light or dark;
 * a page it's on that says it's dark (x.com, say) makes Firefox paint the
 * frame's background opaque, and white, around the card (a frame that's
 * light on a dark page is given its own background, so its text isn't lost:
 * csswg-drafts#4772). Chrome shows it as its own window (FedCM) instead. So
 * both are said to do light and dark, and both are the same (the one the
 * page prefers): the frame stays see-through, its card as dark or light as
 * it was.
 */

// Frames whose addresses start with these, and the pages in them.
export const SIGN_IN_FRAMES = ["https://accounts.google.com/gsi/"];
// Hosts whose pictures, asked for as a page, are a page instead
// (askForPicture), and those under them (Reddit's cf.preview.redd.it, say).
// Not redd.it's others: its short links and v.redd.it's videos are the post.
export const PICTURE_HOSTS = ["i.redd.it", "preview.redd.it", "external-preview.redd.it"];
// Firefox's Accept for a picture, where its pref (image.http.accept) has none.
const PICTURE_ACCEPT = "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8,*/*;q=0.5";

/**
 * The fixes' stylesheet (`sheet`: the one in place now, null for none), and
 * what puts it there (apply); the hosts whose pictures are asked for as
 * pictures (`pictureHosts`), and what watches for them (watchPictures).
 */
export const SiteFixes = {
  sheet: /** @type {nsIURI|null} */ (null),
  pictureHosts: new Set(),
  pictureObserver: /** @type {((subject: nsISupports) => void)|null} */ (null),

  /**
   * Pages opened at `hosts` asked for as pictures (askForPicture), in place
   * of the last hosts; watched for from now on (the first time).
   *
   * @param {string[]} [hosts=PICTURE_HOSTS] the smoke test's own, for its check
   */
  watchPictures(hosts = PICTURE_HOSTS) {
    this.pictureHosts = new Set(hosts);
    if (this.pictureObserver) return;
    this.pictureObserver = (subject) => this.askForPicture(subject);
    Services.obs.addObserver(this.pictureObserver, "http-on-modify-request");
  },

  /**
   * A page (a tab's, not a frame's) opened at one of `pictureHosts`, or a
   * host under one: asked for with Firefox's Accept for a picture, not a
   * page's. (Before the request's sent: http-on-modify-request.)
   *
   * @param {nsISupports} subject the request, as its observer is given it
   */
  askForPicture(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      if (
        channel.loadInfo.externalContentPolicyType !== Ci.nsIContentPolicy.TYPE_DOCUMENT ||
        !this.isPictureHost(channel.URI.host)
      )
        return;
      channel.setRequestHeader(
        "Accept",
        Services.prefs.getStringPref("image.http.accept", PICTURE_ACCEPT) || PICTURE_ACCEPT,
        false,
      );
    } catch {}
  },

  /**
   * Whether `host` is one of `pictureHosts`, or under one.
   *
   * @param {string} host
   * @returns {boolean}
   */
  isPictureHost(host) {
    for (let at = host; at; at = at.slice(at.indexOf(".") + 1 || at.length)) {
      if (this.pictureHosts.has(at)) return true;
    }
    return false;
  },

  /**
   * The stylesheet, in place of the last (`frames`: SIGN_IN_FRAMES; the
   * smoke test's own, for its check).
   *
   * @param {string[]} [frames=SIGN_IN_FRAMES] what their addresses start with;
   *   none: no stylesheet
   */
  apply(frames = SIGN_IN_FRAMES) {
    const sheets = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
    if (this.sheet) {
      try {
        sheets.unregisterSheet(this.sheet, sheets.USER_SHEET);
      } catch {}
      this.sheet = null;
    }
    if (!frames.length) return;
    const quoted = frames.map((prefix) => JSON.stringify(prefix));
    const css = `${quoted.map((q) => `iframe[src^=${q}]`).join(", ")} { color-scheme: light dark !important; }
@-moz-document ${quoted.map((q) => `url-prefix(${q})`).join(", ")} {
  :root { color-scheme: light dark !important; }
}`;
    this.sheet = Services.io.newURI(`data:text/css;charset=utf-8,${encodeURIComponent(css)}`);
    sheets.loadAndRegisterSheet(this.sheet, sheets.USER_SHEET);
  },
};
