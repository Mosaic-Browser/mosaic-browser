// @ts-check
/**
 * @file
 * The browser's end of MosaicDecoderChild: it only asks (Decoder.sys.mjs),
 * and checks what it's answered there.
 */

/**
 * The browser's end of the decoder's page: nothing of its own, only what
 * Decoder.sys.mjs asks through it.
 */
export class MosaicDecoderParent extends JSWindowActorParent {}
