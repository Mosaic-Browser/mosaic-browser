/**
 * @file
 * For the type checker alone (npm run types): what Firefox's own types
 * (src/tools/@types) leave out that our code uses, and what we add to
 * Firefox's things. Nothing here is in the browser.
 */

// Firefox's modules that are imported by name, which its types have no file
// for: anything, as far as the checker knows.
declare module "resource://gre/modules/XPCOMUtils.sys.mjs" {
  export const XPCOMUtils: {
    declareLazy<const T extends LazyDefinition>(lazy: T): DeclaredLazy<T>;
    [name: string]: any;
  };
}
declare module "resource://gre/*";
declare module "resource://autofill/*";
declare module "resource://passwordmgr/*";
declare module "resource:///actors/*";

// A frame's actor of ours asked for by its name is that actor, not any.
interface WindowGlobalChild {
  getActor(name: "MosaicPage"): import("chrome://mosaic/content/actors/MosaicPageChild.sys.mjs").MosaicPageChild;
}

// An extension's policy has its Extension, running (Firefox's own class for
// it, which its types haven't: anything).
interface WebExtensionPolicy {
  readonly extension: any;
}

// A browser window's Shell, which startShell keeps on it (window/shell.mjs).
interface Window {
  pbShell?: MosaicShell;
}
interface mozIDOMWindowProxy {
  pbShell?: MosaicShell;
}

interface WindowProxy {
  pbShell?: MosaicShell;
}

// One of Firefox's DOM classes with its isInstance (true across windows and
// compartments, where instanceof isn't). To the checker the classes are the
// web's own (tsconfig.json: "dom"), which haven't it: said where it's used,
// GeckoClass<typeof HTMLInputElement>.
type GeckoClass<C extends abstract new (...args: any) => any> = C & {
  isInstance(value: any): value is InstanceType<C>;
};

// A tab's <browser>, as far as our code goes into it. (Firefox's MozBrowser
// isn't an Element to the checker: its base class is made as it runs.)
type TabBrowser = XULFrameElement & {
  readonly browsingContext: CanonicalBrowsingContext;
  readonly currentURI: nsIURI;
};

// An element's style has every CSS property by its name; Firefox's types have
// only its methods. The ones our code sets.
interface CSSStyleDeclaration {
  backgroundImage: string;
  clipPath: string;
  color: string;
  height: string;
  left: string;
  opacity: string;
  pointerEvents: string;
  position: string;
  top: string;
  transition: string;
  visibility: string;
  width: string;
}

// (It gives back the view it was given, filled: Firefox's types say only "a
// view", which has no numbers to read.)
interface Crypto {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
}

// (Always bytes of its own, which crypto.subtle asks for: never shared ones.)
interface TextEncoder {
  encode(input?: string): Uint8Array<ArrayBuffer>;
}

// A sign-in as Firefox's storage gives it: with its id, and when it was used.
type SavedLogin = nsILoginInfo & nsILoginMetaInfo;
