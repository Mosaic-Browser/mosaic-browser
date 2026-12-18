// @ts-check
/**
 * @file
 * Shields: the scriptlets (uBlock Origin's resources.json: code that runs in
 * pages to defuse their ads). The pinned copy fetched, checked against its hash
 * and kept in the profile, as engines take it, with our one change to it
 * (quicker).
 */

import { noteScriptlets } from "./list-text.sys.mjs";
import { sha256Hex } from "./common.sys.mjs";
import { anonymousText } from "./fetching.sys.mjs";

// The scriptlets (uBlock Origin's resources.json): code that runs in every
// page to defuse its ads, so it's pinned: the copy from a known release of the engine, checked against its hash.
const RESOURCES =
  "https://raw.githubusercontent.com/ghostery/adblocker/c18718adc33e82a086d996d0b0f75deb3d01745a/packages/adblocker/assets/ublock-origin/resources.json";
const RESOURCES_SHA256 = "5ce0ce483f0e5514308ccb0240960a9dd7bfeab417debeef96960dce2c95f690";
// uBlock Origin's edit-inbound-object, asking before it copies (YouTube
// was sluggish with it as it is).
const EDIT_INBOUND = "edit-inbound-object.fn";
const EDIT_INBOUND_COPY = "const s=t=>{let e;try{e=i.JSON_parse(i.JSON_stringify(t))}catch{}";
const EDIT_INBOUND_ASK_FIRST =
  'const s=t=>{if(typeof t!=="object"||t===null||typeof t.toJSON!=="function"&&f.evaluate(t).length===0)return;let e;try{e=i.JSON_parse(i.JSON_stringify(t))}catch{}';

/**
 * The scriptlets (`resourcesText`) with uBlock Origin's edit-inbound-object
 * asking before it copies what comes in (EDIT_INBOUND_ASK_FIRST: YouTube was
 * sluggish with it as it is); as they are if it isn't written as that expects.
 *
 * @param {string} resourcesText resources.json, as it came
 * @returns {string}
 */
function quicker(resourcesText) {
  const resources = JSON.parse(resourcesText);
  const fn = resources.scriptlets?.find((/** @type {{ name: string }} */ s) => s.name === EDIT_INBOUND);
  if (!fn?.body?.includes(EDIT_INBOUND_COPY)) return resourcesText;
  fn.body = fn.body.replace(EDIT_INBOUND_COPY, EDIT_INBOUND_ASK_FIRST);
  return JSON.stringify(resources);
}

/**
 * The scriptlets, a part of ShieldsImpl: its methods, added to ShieldsImpl's
 * own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- The scriptlets ----

  /**
   * The scriptlets as engines take them: kept in the profile once they've
   * come (they're pinned: a known release's, checked against its hash).
   *
   * @returns {Promise<string|null>} null: none kept, or not the pinned ones
   */
  async keptResources() {
    try {
      const text = await IOUtils.readUTF8(PathUtils.join(this.dir, "resources.json"));
      if ((await sha256Hex(text)) !== RESOURCES_SHA256) return null;
      noteScriptlets(text);
      return quicker(text);
    } catch {
      return null;
    }
  },

  /**
   * The scriptlets as engines take them: those had already, or fetched now (the
   * pinned copy, checked against its hash), kept in the profile, and the user's
   * filters loaded again with them. Null if they can't be had.
   *
   * @returns {Promise<string|null>}
   */
  async resources() {
    if (this.resourcesText) return this.resourcesText;
    try {
      const { text } = await anonymousText(RESOURCES);
      if ((await sha256Hex(text)) !== RESOURCES_SHA256) return null;
      await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
      await IOUtils.writeUTF8(PathUtils.join(this.dir, "resources.json"), text);
      noteScriptlets(text);
      this.resourcesText = quicker(text);
      // (The user's own scriptlets, now there's something to run them with.)
      this.loadMine();
      return this.resourcesText;
    } catch {
      return null;
    }
  },
};
