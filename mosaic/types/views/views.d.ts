// What every view's scripts have (ui/: a page of ours and the plain scripts
// it loads), for the type checker: scripts/types.js checks each view by
// itself, with this and the names its own bridge gives it.

/**
 * The text of `id` in the user's language, with `args` in their places; `id`
 * itself if it says nothing (ui/l10n.js).
 */
declare function t(id: string, args?: Record<string, any> | null): string;

/**
 * The text of `id` as what to put in an element: its pieces, with the nodes
 * given as some of `args` in their places (ui/l10n.js).
 */
declare function tNodes(id: string, args?: Record<string, any>): (string | Node)[];

/** How a page talks to what's behind it (ui/bridge/bridge.js). */
interface MosaicBridge {
  contextBridge: {
    /** `api` given the page as `window[name]`, and given back (a copy, frozen). */
    exposeInMainWorld<Api extends object>(name: string, api: Api): Readonly<Api>;
  };
  ipcRenderer: {
    /** A message to what's behind the page. */
    send(channel: string, ...args: any[]): void;
    /** The same, answered. */
    invoke(channel: string, ...args: any[]): Promise<any>;
    /** Messages from it: `callback` is given an event (nothing in it), then what was sent. */
    on(channel: string, callback: (event: {}, ...args: any[]) => void): MosaicBridge["ipcRenderer"];
  };
  /** Which system it's on. */
  process: { platform: "darwin" | "win32" };
}

interface Window {
  t: typeof t;
  tNodes: typeof tNodes;
  __bridge: MosaicBridge;
}

// A view's own window is the browser's own (not a page's): its browsing
// context has the window it's in.
interface BrowsingContext {
  topChromeWindow?: Window;
}

// An element's style has every CSS property by its name; Firefox's types have
// only its methods. The ones the views set, beside those the modules do
// (../firefox.d.ts).
interface CSSStyleDeclaration {
  animationDelay: string;
  background: string;
  backgroundColor: string;
  maxHeight: string;
  paddingInlineStart: string;
}

// A view's elements that have an id in its HTML, each by what it is there:
// scripts/types.js writes them for each view (elements.d.ts), so that one
// looked up by its id is the button or text field its HTML says. One with an
// id the HTML hasn't (made as the page runs, say) is any element.
interface ViewElements {}
/** What an element with the tag `Tag` is. */
type ElementOfTag<Tag extends string> = Tag extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[Tag]
  : Tag extends keyof SVGElementTagNameMap
    ? SVGElementTagNameMap[Tag]
    : HTMLElement;
/** What the element with the id `Id` is, in this view. */
type ElementWithId<Id extends string> = Id extends keyof ViewElements ? ViewElements[Id] : HTMLElement;
/** A view's own `$`: the element with an id (document.getElementById, in short). */
type ElementById = <Id extends string>(id: Id) => ElementWithId<Id>;
interface Document {
  getElementById<Id extends keyof ViewElements>(id: Id): ViewElements[Id];
}

/**
 * The code editor (ui/vendor/codemirror.js: others' code, bundled, not
 * checked), in the views that load it: anything.
 */
declare const CodeMirror: any;
