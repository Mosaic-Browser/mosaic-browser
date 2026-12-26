// @ts-check
/**
 * @file
 * The browser's end of MosaicAgentChild.sys.mjs, what AI agents do in a page:
 * it only asks (agents/visit.sys.mjs, by sendQuery). Nothing a page or its
 * process sends of itself is listened to.
 */

/** The browser's end of a frame that AI agents may use. */
export class MosaicAgentParent extends JSWindowActorParent {
  /**
   * Nothing's asked of the browser from a page.
   *
   * @returns {null}
   */
  receiveMessage() {
    return null;
  }
}
