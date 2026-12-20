// @ts-check
/**
 * @file
 * The profile button, at the strip's end beside the window's own: this
 * profile's avatar (its picture, or its name's first letter on its colour),
 * and its menu under it: this profile (edited from there: its name, its
 * colour or picture, deleting it), the others (each opens in windows of its
 * own, or comes to the front), making one, its passwords and a private
 * window. What a profile is: modules/Profiles.sys.mjs.
 */
import { isRect, endX, t, Mosaic } from "./common.mjs";

const { Profiles, PALETTE, initialOf, cleanName } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/Profiles.sys.mjs",
);
const { Vault } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Vault.sys.mjs");
const { PrivateBrowsingUtils } = ChromeUtils.importESModule("resource://gre/modules/PrivateBrowsingUtils.sys.mjs");
const { Decoder } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Decoder.sys.mjs");
/**
 * A picture's type, by its file's name (for the decoder).
 *
 * @type {Record<string, string>}
 */
const PICTURE_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  ico: "image/x-icon",
  avif: "image/avif",
  svg: "image/svg+xml",
};
const MOST_PICTURE = 64 * 1024 * 1024; // bytes: a picture file bigger isn't read

const BELOW = 4; // px between the button and its menu
const AVATAR = 128; // px square, an avatar as drawn for Firefox (the taskbar's badge)
const HTML = "http://www.w3.org/1999/xhtml";
const LINK_SHOWN = 120; // characters of a link from another app shown, asking where it opens
// Each of PALETTE's colours by name (as a tab group's are), for screen readers and tooltips.
const PALETTE_NAMES = ["blue", "purple", "pink", "red", "orange", "green", "cyan", "grey"].map(
  (c) => `shell-tab-group-colour-${c}`,
);

/**
 * What a profile's avatar is drawn from: its initial, its colour and its
 * picture.
 *
 * @param {ShownProfile} p a profile, as Profiles.summary has it
 * @returns {{ initial: string, color: string, picture: string|null }}
 */
const looks = (p) => ({ initial: p.initial, color: p.color, picture: p.picture });

/**
 * PNG bytes as a data: address.
 *
 * @param {Uint8Array} png
 * @returns {string}
 */
function dataUrl(png) {
  return `data:image/png;base64,${btoa(Array.from(png, (b) => String.fromCharCode(b)).join(""))}`;
}

/**
 * What a window's Shell does for the profile button, its menu and its
 * questions: these are added to its methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * What the button shows: this profile, or null (no profiles here).
   *
   * @returns {{ name: string, initial: string, color: string, picture:
   *   string|null }|null} null in a pop-up too
   */
  profileState() {
    this.applyTaskbarGroup();
    const summary = Profiles.summary;
    if (!summary?.available || !summary.current || this.popup) return null;
    return { name: summary.current.name, ...looks(summary.current) };
  },

  /** A profile changed (here, or in another that's running). */
  profilesChanged() {
    this.applyTaskbarGroup();
    this.sendStateSoon();
  },

  /**
   * This window to the front: the profiles read again (one may have changed
   * or gone meanwhile).
   */
  profilesActivated() {
    Profiles.refreshSoon();
  },

  /**
   * This window on its profile's taskbar button (Profiles.taskbarGroup), or
   * the install's. (Not a private window's, which has one of its own.)
   * Before the profiles are read, the button it was on last time.
   */
  applyTaskbarGroup() {
    const taskbar = Profiles.taskbar;
    if (!taskbar || PrivateBrowsingUtils.isWindowPrivate(this.window)) return;
    const group = (Profiles.summary ? Profiles.taskbarGroup() : Profiles.lastTaskbarGroup()) ?? taskbar.defaultGroupId;
    if (this.taskbarGroupId === group) return;
    try {
      taskbar.setGroupIdForWindow(/** @type {*} */ (this.window), group);
      this.taskbarGroupId = group;
    } catch (error) {
      console.error("Mosaic Browser: a window's taskbar button", error);
    }
  },

  /**
   * (The profiles read again first: another may have changed, or gone.)
   *
   * @param {UiView} view the view the button's in (the strip's)
   * @param {Rect} rect the
   *   button's place in it
   */
  async openProfileMenu(view, rect) {
    if (!isRect(rect) || this.popup || !Profiles.summary?.available) return;
    await Profiles.refresh();
    if (!Profiles.summary?.available || this.window.closed) return;
    const origin = view.getBounds();
    this.profileButton = { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height };
    this.openMenu({ kind: "profiles" }, this.profilesModel(), this.underProfileButton());
  },

  /**
   * Where the profile's menu and questions go, in the window: just under the
   * button, at its end. Over the window's top, in the middle, if the button's
   * place isn't known.
   *
   * @returns {{ x: number, y: number }}
   */
  underProfileButton() {
    const at = this.profileButton;
    return at ? { x: endX(at), y: at.y + at.height + BELOW } : { x: this.window.innerWidth / 2, y: 120 };
  },

  /**
   * The profile menu's items: this profile (to edit), the others (to open),
   * adding one, the passwords and a private window.
   *
   * @returns {{ items: MenuEntry[] }}
   */
  profilesModel() {
    const { current, others } = Profiles.summary;
    /** @type {MenuEntry[]} */
    const items = [
      { kind: "profile-card", id: "edit", label: current.name, ...looks(current), hint: t("menus-profile-edit") },
      "-",
      ...others.map(
        /** @returns {MenuEntry} */ (p) => ({
          kind: "profile",
          id: "open",
          arg: String(p.id),
          label: p.name,
          ...looks(p),
        }),
      ),
      { id: "add", label: t("menus-profile-add"), icon: "person-add" },
      "-",
      { id: "passwords", label: t("menus-profile-passwords"), icon: "key" },
      { id: "private", label: t("menus-profile-private"), icon: "private", hint: "Ctrl+Shift+N" },
    ];
    return { items };
  },

  /**
   * An item chosen in the profile menu: the menu closes, and another profile
   * opens (`arg`: its id), a new one's asked for, this one's edited, or the
   * Passwords page or a private window opens.
   *
   * @param {string} type "open", "add", "edit", "passwords" or "private"
   * @param {*} arg
   * @returns {*} nothing meant
   */
  runProfilesAction(type, arg) {
    this.closeMenu();
    const failed = (/** @type {*} */ error) => console.error("Mosaic Browser: profiles", error);
    if (type === "open") return Profiles.open(arg).catch(failed);
    if (type === "add") return this.askForNewProfile().catch(failed);
    if (type === "edit") return this.askToEditProfile().catch(failed);
    if (type === "passwords") return this.openPasswordsPage?.();
    if (type === "private") return this.openKindWindow?.("private");
    return undefined;
  },

  /**
   * A profile's name and look asked for, under the button: a colour (its
   * first letter on it) or a picture, chosen from a file (the dialog's
   * asked again with it). Answers { choice, name, color, picture (the
   * swatch chosen is the picture), png (a new picture, drawn) }, or null.
   *
   * @param {object} details
   * @param {string} details.title
   * @param {string} [details.text]
   * @param {string} details.name the name to start with
   * @param {string} details.color the colour to start with (one of PALETTE)
   * @param {string|null} details.picture its picture now (a data: address), if
   *   it has one
   * @param {DialogModel["buttons"]} details.buttons the dialog's, as ask's
   * @param {string} details.about as ask's
   * @returns {Promise<{ choice: string, name: string, color: string, picture:
   *   boolean, png: Uint8Array|null }|null>}
   */
  async askProfileLook({ title, text, name, color, picture, buttons, about }) {
    let chosen = picture ? "picture" : color;
    let shown = picture;
    let png = null;
    for (;;) {
      const answer = await this.ask(
        {
          title,
          text,
          anchored: true,
          fields: [{ id: "name", label: t("prompts-field-name"), value: name }],
          look: {
            colors: PALETTE,
            names: PALETTE_NAMES.map((id) => t(id)),
            chosen,
            picture: shown,
            label: t("prompts-profile-look"),
            pictureLabel: t(shown ? "prompts-profile-picture-change" : "prompts-profile-picture"),
          },
          buttons,
        },
        about,
        this.underProfileButton(),
      );
      if (!answer || answer.choice === "cancel" || this.window.closed) return null;
      name = answer.fields?.name ?? name;
      if (PALETTE.includes(answer.look)) chosen = color = answer.look;
      else if (answer.look === "picture" && shown) chosen = "picture";
      if (answer.choice === "picture") {
        const picked = await this.choosePicture();
        if (picked) {
          png = picked;
          shown = dataUrl(picked);
          chosen = "picture";
        }
        continue;
      }
      return { choice: answer.choice, name: cleanName(name), color, picture: chosen === "picture", png };
    }
  },

  /**
   * What Profiles is given for `answer`: its name, its avatar drawn (null:
   * its picture as it was) and what that's drawn from.
   *
   * @param {{ name: string, color: string, picture: boolean, png:
   *   Uint8Array|null }} answer askProfileLook's
   * @param {string} fallbackName its name if none was typed
   * @returns {Promise<{ name: string, png: Uint8Array|null, look: { color:
   *   string, picture: boolean } }>}
   */
  async profileFrom(answer, fallbackName) {
    const name = answer.name || fallbackName;
    const look = { color: answer.color, picture: answer.picture };
    const png = answer.picture ? answer.png : await this.drawAvatar({ initial: initialOf(name), color: answer.color });
    return { name, png, look };
  },

  /**
   * A new profile asked for, under the button: its name and look (a name and a
   * colour none has yet, to start with), and it's made. Nothing happens where
   * there are no profiles, or in a pop-up.
   */
  async askForNewProfile() {
    const summary = Profiles.summary;
    if (!summary?.available || this.popup) return;
    const everyone = [summary.current, ...summary.others];
    const used = new Set(everyone.map((p) => p.color));
    const color = PALETTE.find((c) => !used.has(c)) ?? PALETTE[everyone.length % PALETTE.length];
    // (A name none has yet: "Profile 3" again, after "Profile 2" went, would be two.)
    const names = new Set(everyone.map((p) => p.name.toLocaleLowerCase()));
    let number = everyone.length + 1;
    while (names.has(t("prompts-profile-new-name", { number }).toLocaleLowerCase())) number++;
    const suggested = t("prompts-profile-new-name", { number });
    const answer = await this.askProfileLook({
      title: t("prompts-profile-new-title"),
      text: t("prompts-profile-new-text"),
      name: suggested,
      color,
      picture: null,
      buttons: [
        { id: "create", label: t("prompts-button-create"), primary: true },
        { id: "cancel", label: t("prompts-button-cancel") },
      ],
      about: "new-profile",
    });
    if (answer?.choice !== "create") return;
    const made = await this.profileFrom(answer, suggested);
    // (This one too, the first time: it becomes one of Firefox's, as it was shown.)
    const now = Profiles.summary.current;
    const first = {
      name: now.name,
      png: await this.drawAvatar({ initial: now.initial, color: now.color }),
      look: { color: now.color, picture: false },
    };
    await Profiles.create(made, first);
  },

  /**
   * This profile's name and look asked for, under the button, and changed. Or,
   * where there's another to open instead, deleted from there
   * (askToDeleteProfile). Nothing happens where there are no profiles, or in a
   * pop-up.
   */
  async askToEditProfile() {
    const summary = Profiles.summary;
    if (!summary?.available || this.popup) return;
    const { current, others } = summary;
    /** @type {{ id: string, label: string, primary?: boolean, danger?: boolean }[]} */
    const buttons = [
      { id: "save", label: t("prompts-button-save"), primary: true },
      { id: "cancel", label: t("prompts-button-cancel") },
    ];
    // (Only with another to open instead: it's that one's windows after.)
    if (others.length && current.id !== null)
      buttons.unshift({ id: "delete", label: t("prompts-profile-delete"), danger: true });
    const answer = await this.askProfileLook({
      title: t("prompts-profile-edit-title"),
      name: current.name,
      color: current.color,
      picture: current.picture,
      buttons,
      about: "edit-profile",
    });
    if (answer?.choice === "delete") return this.askToDeleteProfile();
    if (answer?.choice !== "save") return;
    await Profiles.edit(await this.profileFrom(answer, current.name));
  },

  /**
   * This profile deleted, everything in it, once it's sure: its windows
   * closed (as the browser's quitting: what's unsaved asked about first),
   * another opened.
   */
  async askToDeleteProfile() {
    const current = Profiles.summary?.current;
    const heir = await Profiles.heir();
    if (!current || !heir) return;
    const answer = await this.ask(
      {
        title: t("prompts-profile-delete-title", { name: current.name }),
        text: t("prompts-profile-delete-text", { other: cleanName(heir.name) }),
        anchored: true,
        buttons: [
          { id: "delete", label: t("prompts-button-delete"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "delete-profile",
      this.underProfileButton(),
    );
    if (answer?.choice !== "delete") return;
    // (What's still downloading asked about here: DownloadsList's guardQuit
    // would quit on yes without deleting it, so lets "delete-profile" by.)
    const going = Mosaic.downloads.stillGoing();
    if (going.length && !(await Mosaic.downloads.askToQuit(going))) return;
    const cancelled = Cc["@mozilla.org/supports-PRBool;1"].createInstance(Ci.nsISupportsPRBool);
    Services.obs.notifyObservers(cancelled, "quit-application-requested", "delete-profile");
    if (cancelled.data) return;
    // (What's unsaved asked about now, in every window, before anything's
    // deleted: "Stay on page" in the quit after would leave it running in a
    // profile that's gone. Not asked again as it quits.)
    const windows = [...Services.wm.getEnumerator("navigator:browser")].filter((w) => !w.closed);
    for (const w of windows) if (w.CanCloseWindow && !w.CanCloseWindow()) return;
    await Profiles.deleteCurrent(heir);
    // (Its vault's Windows Hello key is in Windows, not the profile's folder:
    // once the profile's surely going.)
    await Vault.destroy().catch((error) => console.error("Mosaic Browser: deleting a profile's vault", error));
    for (const w of windows) w.skipNextCanClose = true;
    // (Not the quit command, which asks again: a "no" would leave it running
    // in a profile that's gone. As Firefox's own deleting quits.)
    Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
  },

  /**
   * A link (or `urls`) from another app, with other profiles (`running`)
   * open too: which to open it in, asked in the middle of this window,
   * brought to the front. Answers "here", another's id, or null (none:
   * Cancel, Esc, a click beside it). Asked one at a time (several files
   * opened at once each ask), and never in place of what's open over the
   * window (a menu, a question of ours, a page's dialog): it waits for that. Put
   * away unanswered (the window left, say), it opens here, as it would have.
   *
   * @param {string[]} urls
   * @param {ShownProfile[]} running the other profiles open, as Profiles has
   *   them
   * @returns {Promise<string|null>}
   */
  askForLinkProfile(urls, running) {
    const asking = (this.linkAsking ?? Promise.resolve()).then(() => this.askLinkProfileNow(urls, running));
    this.linkAsking = asking.catch(() => {});
    return asking;
  },

  /**
   * The question itself (askForLinkProfile's, which has what it answers): asked
   * once nothing else is open over the window, and again if something else
   * takes its place. "here" without asking if the window's closed, the
   * palette's open or there are no profiles.
   *
   * @param {string[]} urls
   * @param {ShownProfile[]} running as askForLinkProfile's
   * @returns {Promise<string|null>}
   */
  async askLinkProfileNow(urls, running) {
    const here = Profiles.summary?.current;
    if (!here || this.window.closed) return "here";
    const shown = urls.map((url) => {
      let text = url;
      try {
        text = Services.textToSubURI.unEscapeURIForUI(url);
      } catch {}
      return text.length > LINK_SHOWN ? `${text.slice(0, LINK_SHOWN - 1)}…` : text;
    });
    const model = {
      title: t("prompts-profile-link-title", { count: urls.length }),
      text: shown.join("\n"),
      middle: true,
      stays: true,
      pick: [here, ...running].map((p, i) => ({
        id: i ? String(p.id) : "here",
        label: p.name,
        ...looks(p),
        hint: i ? "" : t("prompts-profile-link-here"),
      })),
      buttons: [{ id: "cancel", label: t("prompts-button-cancel") }],
    };
    for (;;) {
      while (this.menu && !this.window.closed) await this.menuPutAway(this.menu);
      if (this.window.closed || this.paletteOpen) return "here";
      this.window.focus();
      // (As ask(), but told how it went: answered (runAskAction: a pick,
      // Cancel or Esc), or put away by something else.)
      const answer = await new Promise((resolve) => {
        /** @type {OpenMenu} */
        const menu = { kind: "ask", about: "link-profile", stays: true, resolve, answered: false };
        menu.onClose = () =>
          menu.answered || resolve({ choice: this.menu && this.menu !== menu ? "displaced" : "away" });
        if (!this.openMenu(menu, { dialog: model }, { x: this.window.innerWidth / 2, y: this.window.innerHeight / 2 }))
          resolve({ choice: "away" });
      });
      if (answer?.choice === "displaced") continue;
      if (answer?.choice === "away") return "here";
      return answer?.choice === "pick" ? answer.chosen : null;
    }
  },

  /**
   * Once `menu` (open now) is put away, answered or not.
   *
   * @param {OpenMenu} menu the menu that's open (this.menu)
   * @returns {Promise<void>}
   */
  menuPutAway(menu) {
    return new Promise((resolve) => {
      const before = menu.onClose;
      menu.onClose = () => {
        before?.();
        resolve();
      };
    });
  },

  /**
   * A picture the user picks, drawn as an avatar (PNG bytes), or null.
   *
   * @returns {Promise<Uint8Array|null>} null if none was picked, or it couldn't
   *   be read (said)
   */
  async choosePicture() {
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(this.window.browsingContext, t("prompts-profile-picture-title"), Ci.nsIFilePicker.modeOpen);
    picker.appendFilters(Ci.nsIFilePicker.filterImages);
    const result = await new Promise((resolve) => picker.open(resolve));
    if (result !== Ci.nsIFilePicker.returnOK || !picker.file) return null;
    try {
      // (Decoded in the decoder's sandboxed process, as any picture from
      // outside is (Decoder.sys.mjs), not here: only its pixels come back.)
      const path = picker.file.path;
      const type = PICTURE_TYPES[path.toLowerCase().split(".").pop()] ?? "image/png";
      const bytes = await IOUtils.read(path, { maxBytes: MOST_PICTURE });
      const got = await Decoder.instance.pixels(bytes, type, { box: AVATAR * 4, maxPixels: 8192 * 8192 });
      if (!got?.pixels) throw new Error("not a picture");
      const bitmap = await this.window.createImageBitmap(
        new this.window.ImageData(new this.window.Uint8ClampedArray(got.pixels), got.width, got.height),
      );
      return await this.drawAvatar({ bitmap });
    } catch {
      await this.ask(
        {
          title: t("prompts-profile-picture-unreadable"),
          anchored: true,
          buttons: [{ id: "ok", label: t("prompts-button-ok"), primary: true }],
        },
        "profile-picture",
        this.underProfileButton(),
      );
      return null;
    }
  },

  /**
   * An avatar, round: `bitmap` (the middle of it, cut square), or `initial`
   * in white on `color`. PNG bytes.
   *
   * @param {object} look
   * @param {string} [look.initial=""]
   * @param {string} [look.color=PALETTE[0]] a CSS colour
   * @param {ImageBitmap|null} [look.bitmap=null]
   * @returns {Promise<Uint8Array>}
   */
  async drawAvatar({ initial = "", color = PALETTE[0], bitmap = null }) {
    const canvas = /** @type {HTMLCanvasElement} */ (this.window.document.createElementNS(HTML, "canvas"));
    canvas.width = canvas.height = AVATAR;
    const g = canvas.getContext("2d");
    g.beginPath();
    g.arc(AVATAR / 2, AVATAR / 2, AVATAR / 2, 0, Math.PI * 2);
    g.clip();
    if (bitmap) {
      const side = Math.min(bitmap.width, bitmap.height);
      g.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, AVATAR, AVATAR);
    } else {
      g.fillStyle = color;
      g.fillRect(0, 0, AVATAR, AVATAR);
      g.fillStyle = "#fff";
      g.font = `600 ${AVATAR / 2}px "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif`;
      g.textAlign = "center";
      const m = g.measureText(initial);
      g.fillText(initial, AVATAR / 2, AVATAR / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  },
};
