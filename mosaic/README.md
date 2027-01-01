# Mosaic Browser's code

Mosaic Browser's code for Firefox: everything that makes Firefox Mosaic
Browser (`branding/`: Firefox's brand strings and the installer's names;
the rest, our interface and everything behind it). It
lives in Firefox's source tree as `/mosaic`, as brave-core does in
Brave's: the scripts in the folder above fetch Firefox, link this folder
into it (`npm run sync`), and build the two together. How to set up, build,
run, test and release it is in [`BUILDING.md`](../BUILDING.md), in the
folder above; this README is about what's here.

- [Working on Mosaic](#working-on-mosaic)
- [What Mosaic Browser is](#what-mosaic-browser-is)
- [How Firefox runs our code](#how-firefox-runs-our-code)
- [What's where](#whats-where)
- [A window](#a-window)
- [Our pages](#our-pages)
- [Languages](#languages)
- [In pages' own processes](#in-pages-own-processes)
- [What's kept, and where](#whats-kept-and-where)
- [Protection](#protection)
- [Settings](#settings)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Writing code here](#writing-code-here)
- [License](#license)

## Working on Mosaic

This folder (`mosaic/` of
[Mosaic-Browser/mosaic-browser](https://github.com/Mosaic-Browser/mosaic-browser),
branch `master`) is Mosaic Browser's own code: the interface and everything
behind it, the branding, our defaults for Firefox's settings, the installer,
our five patches to Firefox (its installer; its picture-in-picture), and the
mozconfigs. It isn't built on its own: the repository's scripts fetch Firefox
at the release we're on into `src/`, link this folder in as `src/mosaic`, and
build the two together. [`BUILDING.md`](../BUILDING.md) is the full guide, step
by step:

- [Setting up a new computer](../BUILDING.md#setting-up-a-new-computer)
  (Windows 11, Git, Node.js, MozillaBuild, the GitHub CLI; Smart App Control
  off)
- [Getting the code and the first build](../BUILDING.md#getting-the-code-and-the-first-build)
- [Working on it](../BUILDING.md#working-on-it)
  and [Commands](../BUILDING.md#commands)
- [The smoke test](../BUILDING.md#the-smoke-test),
  [Languages](../BUILDING.md#languages)
- [Keeping things up to date](../BUILDING.md#keeping-things-up-to-date)
  (Firefox, the bundled libraries)
- [Releasing](../BUILDING.md#releasing)
  and [Signing keys](../BUILDING.md#signing-keys)

The essentials, from the repository's folder (in PowerShell, `npm.cmd` for `npm`):

```powershell
git clone https://github.com/Mosaic-Browser/mosaic-browser C:\src\mosaic-browser
cd C:\src\mosaic-browser
npm.cmd install
npm.cmd run sync                         # Firefox into src/, this folder linked in as src/mosaic, our patches
npm.cmd run build                        # the artifact build: Mozilla's compiled Firefox with ours
npm.cmd run run                          # start it, with profile-dev/
npm.cmd run build -- artifact faster     # after changing our code: only ours again, in seconds
$env:MOZ_HEADLESS = 1; npm.cmd test      # the smoke test, always headless
npm.cmd run l10n                         # after changing any text
```

Then commit, and push:

```powershell
git add <files>
git commit -m "<what changed>"
git push origin master
```

Where things are (more in [What's where](#whats-where)):

| Here | What it is |
|---|---|
| `browser/content/window/` | A browser window's Shell and its parts |
| `browser/content/modules/` | What's the same for every window: settings, shields, passwords, updates... |
| `browser/content/ui/` | The interface, drawn in frames; our pages in `ui/pages/` |
| `browser/content/actors/` | What runs in web pages' own processes |
| `browser/locales/` | The interface's text: English and 25 more languages |
| `branding/` | Icons, names, and `pref/firefox-branding.js`: our defaults for Firefox's settings, and `mosaic.version` |
| `installer/` | Our installer and uninstaller (C#, built by the repository's `npm run package`); in `linux/`, what makes it an app on Linux |
| `patches/` | Our five patches to Firefox: four to its installer, one to its picture-in-picture (no window icon set in a headless browser, where setting it writes past the window's memory) (put on by `npm run sync` and `npm run patches`) |
| `build/` | The mozconfigs: `artifact` (the one we use), `dev` |
| `tools/` | `branding.ps1`, which makes `branding/` from the logo |
| `types/` | For the type checker alone (`npm run types`), never in the browser: what Firefox's types leave out, how Passwords is put together, and what a window's tabs, entries and the rest are |

## What Mosaic Browser is

A browser built for heavy multitasking, and for security, on Firefox:

- **Tabs in groups and splits.** Each entry in the tab strip is a single tab
  or a split: a tree of panes side by side and one above another, each pane
  with its own tabs and a bar of its own (its tabs and address bar) that
  slides in from its top edge, or stays, pinned; it comes out by itself
  for a moment when its page goes to another site (1.5 s, to show the
  address) and when a tab's opened in the pane (2 s, to show the tab:
  `pane-bars.mjs`, flashBar). A new pane slides and
  fades in from the side it's split off to; one that's closed slides and
  fades out the other way, as the others are uncovered to their new size.
  Snap layouts lay out a split in one go, and fill its spaces from the
  other tabs. Tabs are dragged
  within the strip, into panes, onto a split's entry, into another window or
  out into a new one; and onto the page in front, which splits it: the tab
  goes in a new pane at the side of the page it's let go nearest (left,
  right, top or bottom, a corner going to the nearer edge; shown as it's
  dragged: `moving.mjs`, dropZoneAt), in a split's pane too, near one of its
  edges (its middle takes the tab among the pane's own). A link dragged
  out of a page (or a bookmark, a shortcut on the new tab page, or another
  program's link; not a saved split) does the same
  near a page's edge, opening in a new pane there, in the sandbox of the
  page it came from; let go on the strip or a pane's row of tabs, it's a
  new tab where it's let go; and where the page under it takes the drag
  itself (a field, its own drag and drop), it's the page's, but at an edge
  only where something of the page's own there takes it, not the page as a
  whole (Google's results take a drag anywhere, for a picture let go on
  them) (`link-drops.mjs`). A tab is selected
  once it's clicked, not as it's pressed, so one dragged doesn't come to
  the front first. The pane under the pointer takes the focus. A tab
  opened from another (a link in a new tab) goes after it and those it
  opened just before, in the order they're opened; or right after it, the
  newest first; or at the end of the strip (Settings > Tabs and panes:
  Tabs opened from a tab; `shell/tabs.mjs`: placeOpenedTab).
- **Workspaces**: a window's tabs in named sets ("Work", "Personal"...), the
  strip showing one at a time. Made from the palette ("New workspace…"), or
  by moving a tab or split there from its menu ("Move to workspace"); once
  there are two, a switcher at the start of the strip changes which is in
  front, and makes, renames and deletes them (deleting closes its tabs,
  asked first). Ctrl+Tab and Ctrl+1 to 9 stay within the one in front; each
  remembers its tab in front; a workspace's last tab closed leaves a new tab
  page in it. Kept with the window as the browser starts again, as a closed
  window opens again, and in saved sessions.
- **Tab groups** (`window/tab-groups.mjs`): strip entries kept side by side
  under a label (a name, one of nine colours) that folds them away and
  back; made from a tab's menu, added to by dragging or from the menu, a
  tab opened from one joining it; kept with the session and saved sessions.
- **Profiles** (`Profiles.sys.mjs`, `window/profiles.mjs`; Firefox's
  selectable profiles): a round button beside the window's own shows this
  profile's avatar and opens its menu (the others, Add profile, Edit
  profile). Each is a browser of its own, in windows of its own; every one
  but the first has its own taskbar button and Start menu shortcut; the
  jump list's six tasks open the first; a link from another app asks which
  open profile takes it.
- **The sidebar** (Ctrl+B; `Sidebar.sys.mjs`, `window/sidebar/`): a
  column of icons at the page's left or right and a panel beside it:
  bookmarks, history, downloads, every window's tabs, notes (`Notes.sys.mjs`:
  one general, one for each site), the media controls if they're put there
  (below), sites pinned to it, and custom panels (below). Pinned open beside
  the page, or sliding away. Every icon's right-click menu has Remove from
  sidebar (one of its own panels turned off, as in Settings > Sidebar).
  Settings > Sidebar's Show the sidebar turns it off altogether
  (`sidebar.enabled`): no button, no Ctrl+B, no peek, no button in a
  split's corner, nothing pinned or moved to it; its sites' pages close
  (what's in it is kept), and media controls put in it are beside the
  profile button meanwhile.
- **Bookmarks** (Firefox's own, Places: `Bookmarks.sys.mjs`): the star in
  the address bars (Ctrl+D), the sidebar's panel with its folders
  (Ctrl+Shift+O), and the bookmarks bar under the toolbar
  (`window/bookmarks-bar.mjs`); exported to and imported from an HTML file
  (`window/tools.mjs`).
- **The accent colour** (`Accent.sys.mjs`; Settings > General): one of
  ours, Windows' own, or any, in every page of ours.
- **Sandboxes**: right-click a tab and choose "Sandbox this tab" (it reloads
  signed out, with sign-ins of its own), "Make this tab private" (the same,
  marked as a private tab), or "Open sandboxed copy beside it" (the same page
  in a split beside it): two accounts on one site, side by side. Or "Open
  private tab beside it": a private tab (a sandbox that starts with the new tab
  page) in a split beside your normal one. All four are in the command palette
  (Ctrl+K) too, for the tab in front. What a sandboxed page opens stays in its
  sandbox; each has its mark (a box, or a private tab's mask, and its number)
  in its colour on its tabs, its pane's outline and the address bar. Every
  sandbox is as private as a private window: its pages aren't kept in history
  (nor their icons), nor what's typed in their forms, nor what's downloaded in
  it (which leaves the downloads list as it ends); its tabs aren't written in
  the saved session; nothing it loads is cached on disk. A private tab's
  downloads are its own, as a private window's are: its tabs' downloads button,
  menu, sidebar list and downloads page (opened from it, in a tab of its
  sandbox, saying so) list only them, and nobody else's list has them; quitting
  while one's coming doesn't name it; and everything kept in it (cookies,
  storage, cache, permissions) is wiped once its last tab closes, or, after a
  crash, as the browser starts. A private tab's cookies are kept in memory
  only, never in the profile's cookies file or the saved session: its answers'
  cookies have their Expires and Max-Age taken out before Firefox keeps them,
  and one its page sets itself is made a session cookie in its place (on disk
  for a moment), `Sandboxes.sys.mjs`: sessionCookieHeaders, sessionCookie. Not
  by Firefox's cookie permission for the session: Firefox keeps that one for
  the site in every container, so it would make the user's own tabs' cookies of
  the site the session's too, and wipe the site and every domain above it as
  the browser quit (a Google search in a private tab would sign the user out of
  Google). Its pages get no service workers; but what its pages store
  themselves (local storage, IndexedDB, their caches) is written to the profile
  while it's open, as any container's is (Firefox keeps that in memory only for
  its own private windows), until it's wiped. A private tab fills nothing in,
  either: no saved sign-in as a page loads or from the list under a field, no
  address or card, none of what was typed into forms before, and its sign-in
  fields don't ask to unlock the vault; nor is a password, address or card
  typed there offered for keeping (`Sandboxes.sys.mjs`:
  keepAutofillOutOfPrivate; a plain sandbox fills in, and keeps, as any tab
  does). A split saved to the new tab page keeps which of its tabs were
  sandboxed or private (and which shared a sandbox), not what was kept in them:
  they open again in new sandboxes, signed out, and its card shows them with
  their marks.
- **Private and sandbox windows** (the command palette: "New private
  window", "New sandbox window"): windows whose new tabs are in sandboxes,
  a private window's all in one private sandbox (signed in once for all of
  them, wiped once they've closed), a sandbox window's each in one of its
  own. Unlike Firefox's private windows, tabs move in and out of them as
  between any windows, each keeping its sandbox (or none); a mask or a box
  beside the window's buttons says which it is.
- **Links from other apps** (`window/links.mjs`; Settings > General > Default
  browser, `externalLinks`): where a link from an email or a chat opens. A
  normal tab (Firefox's way, the default), a sandbox or a private tab (signed
  out: a phishing link can't use the user's sign-ins), or asked each time (in
  the window's middle, the three listed, a box to keep the choice; it stays
  till it's answered, a click beside it doing nothing). Taken where Firefox
  opens them (`takeExternalLinks`: the window's BrowserDOMWindow.openURI with
  OPEN_EXTERNAL, in every window; a private or sandbox window's go into its own
  sandbox, as before), and, for one the browser starts for, from its command
  line before Firefox's own handler (`Profiles.handleFirstLinks`), opened once
  the first window's first page is in. Web links only: a file opens as ever,
  and anything else the browser is started with there (one of its own pages,
  script, `data:`) isn't opened at all. A sandboxed or private tab's menu has
  "Open in a normal tab" (`unsandboxTab`): its page again, signed in, in its
  place.
- **Peek** (`window/peek.mjs`): Shift+click on a link (or "Peek at link" in
  its menu) opens it in a card over the page, the page dimmed round it, to
  look at without leaving. Esc, a click beside the card or Close tab puts it
  away; from its bar its address is copied (the page it's showing), or it
  becomes a tab, or a pane beside the page, as it is (not loaded again); a
  narrow card's buttons are icons alone. A card is its tab's until it's put
  away: another tab in front, it's out of sight with its tab, as it is
  (what it was playing paused), and back over it when the tab shows again;
  it goes with its tab. One to a tab, so a split's panes may each have one
  up: the keyboard's (Esc, Close tab, the page's commands) are for the
  focused pane's. A command for the page under it (the address bar, Find,
  reader view...) puts it away first; any other (another tab, a new one)
  leaves it. Its page is a hidden tab of Firefox's, out of the strip and
  the session, never unloaded while it waits, in the sandbox of the page it
  came from. In a split it's over the pane its link is in, or, set so in
  Settings > Tabs and panes ("Peek in a split", `peekInSplit`: "Over its
  pane", "Over the whole split"), over the whole split: one at a time
  then, the last opened of the split's (another waits out of sight, up
  once that's put away), still its tab's. Under it the panes' bars are out
  of its way (`tuckBars`): a pinned one stays, under its shade as the
  pages are, the rest go, and the pointer brings none out nor focuses a
  pane; a pane's address bar typed in puts it away.
- **Find in all open tabs** (Ctrl+Shift+F; `window/find-all.mjs`): what's
  typed is looked for in every tab of the window, and every match listed
  under its tab's title, in the words round it (the palette's view, as a
  find list). Enter goes to one: its tab in front, the match selected and in
  sight. F4 and Shift+F4 then go through the matches, from tab to tab. "This
  tab" lists one page's the same way, which the find bar's list button
  opens. Each page searches itself with Gecko's own finder
  (`actors/MosaicPageChild.sys.mjs`: findAll), frames too, so what Find in
  page wouldn't find isn't found: hidden text, a password. A tab asleep
  has no page to search, and the list says how many weren't.
- **Saved sandboxes** (`Sandboxes.sys.mjs`: kept; `window/kept-sandboxes.mjs`): a
  sandbox the user names, to keep ("Keep this sandbox" in its tab's menu):
  its sign-ins stay, with every tab of it closed and from one day to the
  next, until it's deleted. It's for the site it was saved on
  (`Sites.sys.mjs`: keptFor). That site still opens as any does, in a
  normal tab; "Sandbox this tab", in the menu of a tab on it, then lists
  the site's saved sandboxes, with a new one after them, and one chosen
  opens the page again in it, signed in as it was left; "Open sandboxed copy
  beside it" lists them the same way, for a copy in one in a pane beside the
  tab. (With none saved for the site, both are as they always were.) A saved sandbox's
  tabs are as any tab's but for their sign-ins: in history, in the session,
  on the downloads list. They show its name's first letter and its colour
  where a sandbox's show its number, and its name in the address bar.
  They're listed in Settings > Site settings, over the sites (and those for
  a site on its page), each to rename or delete (asked first; its tabs
  close and everything kept in it goes): "Manage saved sandboxes" in a
  tab's menu goes there.
- **The command palette** (Ctrl+K), and the menu: every command, and the
  history. From the menu button (on the toolbar, and on every pane's bar
  in a split, for that pane) it opens under the button as a browser's
  menu does: search at its top, then, as Chrome orders its menu, new tabs
  and windows (private, sandbox), history, downloads, bookmarks,
  the sidebar, extensions, passwords and clearing data, zoom (with full
  screen), print, find, a screenshot and developer tools, settings and
  exit; the rest after (`MENU`, `window/palette.mjs`).
- **The address bar**: the site with its host standing out, suggestions from
  the search engine and the history as it's typed in, what's typed
  completed with the site visited most that starts so (or bookmarked; then
  a page of it, once a "/" is typed, up to its next "/"), the rest filled
  in after the caret and selected, so Enter goes there, the next letter
  types over it and Backspace takes it away (`History.sys.mjs`: completion,
  from the history here alone; off in Settings > General), a choice of engine
  (Google, Bing, DuckDuckGo, Brave Search), the site menu (the connection,
  what the site is allowed, its shields), zoom.
- **The new tab page**: shortcuts (dragged to reorder, or out as links,
  beside a page or onto a row of tabs, as a page's are; removal undone,
  each row lined up left, centre or right, at most so many in a row, with
  each site's large icon), splits saved to open again, a background
  picture with frosted panels; typing there goes into the address bar.
  It fades and rises in as it opens, unless that's turned off in its
  Customize or in Settings > New tab page (Animate as it opens:
  `home.animated`, body.still).
- **Resting tabs**: a tab out of sight hibernates (frozen, its memory let
  go) and then sleeps (unloaded), after times set in Settings > Tabs and panes; its
  sound and volume are its own (the wheel over its sound icon turns it).
- **Media controls** (`Media.sys.mjs`, `window/media.mjs`, `ui/media-rows.js`):
  every tab with sound, in every window (sidebar sites and custom panels
  too), in one list. Each row shows its media session's title, artist and
  artwork (or its tab's title and site icon), with play and pause, back and
  forward 10 seconds (smaller, either side of it: any player), previous and
  next (only those the page handles), and its volume and mute; a click
  on what's playing goes to its tab. A row lasts while Firefox controls its
  player: paused, a day (`media.mediacontrol.stopcontrol.timer.ms`), or
  until it ends; a tab that only plays sound (a call, a game) gets its
  volume alone. Where it is (Settings > Toolbar, `mediaControls`): a button
  just before the profile's (`#media`, there only while a tab has sound,
  its bars moving while one plays; its list in the menu view), the
  sidebar's Media panel (its icon there only while a tab has sound, or
  while the panel's open), or nowhere. Right-click the button for Move to
  sidebar and Remove from toolbar, or the sidebar's Media icon for Move to
  toolbar and Remove from sidebar. Firefox's controller per tab
  (`browsingContext.mediaController`) is listened to once its sound
  starts, and again as its page moves to another process. Artwork is
  fetched from the parent with `Icons.fetchBytes` (no cookies, no
  referrer, no local network, nothing on the safe browsing lists, and
  `store: false`: never in Firefox's cache), decoded in the sandboxed
  decoder, and kept in memory only while its tab's listed.
- **Gaming mode** (`Gaming.sys.mjs`, `gaming.worker.js`, `GamingLinux.sys.mjs`,
  `window/gaming.mjs`;
  Settings > Gaming mode, `gaming`): while a game runs, the browser makes way
  for it. It turns on by itself once a program that isn't the browser has
  filled its screen in front for a few seconds (full screen or borderless:
  `auto`), and lasts while that program runs, till it's been out of the front
  for ten minutes; or by hand, till it's turned off by hand (its command,
  `toggle-gaming-mode`, which has no keys until it's given some; its button's
  menu; the sidebar's panel; Settings). Two lists of programs' file names,
  typed, or picked as a file or of the programs running (`running`: on Windows
  those with a window, on Linux those that draw with the graphics card):
  `games`, on the moment one's in front, in a window
  too; and `left`, never on for. Nothing's limited while the browser's in
  front. While it isn't: its processes at a lower priority and in Windows'
  efficiency mode (`yieldCpu`; pages at the lowest, which Task Manager shows as
  "Efficiency mode", a page that's heard and the browser's own processes a step
  above, or those at the lowest too: `efficiency`), and, if asked, capped at a
  share of the whole processor (`cpuLimit`: a job's CPU rate control for each
  process, its share by what it uses, a heard page's three times over); over a
  memory limit (`ramLimit`), pages asked to let go of what they can, then tabs
  out of sight hibernating and sleeping, two at a look, or (`ramHard`) Windows
  holding the browser to it: each process's working set given a hard maximum,
  its share of the limit by what it has committed, so the rest goes out of RAM
  and comes back as it's used; the browser's work on the graphics card at a
  lower priority (`yieldGpu`), pages drawn at most `frameRate` times a second
  (`layout.frame_rate`, on Firefox's default branch, so never kept in the
  profile), and over a limit of graphics memory (`vramLimit`) tabs out of sight
  sleeping; downloads under one speed and uploads under another (`downLimit`,
  `upLimit`). Everything is as it was the moment it's off: each process's
  priority, efficiency mode and working set as they were, a process started
  meanwhile (it begins at its parent's lowered priority) put right too. What
  Windows is asked is all in the worker, off the main thread (js-ctypes: the
  window in front and its program, each process's processor time and memory,
  the GPU's counters as Task Manager reads them). Its button in the tab strip,
  left of the media button, is there while it's on (`button`), with what it's
  doing and the browser's readings in its menu; the sidebar has a Gaming mode
  panel if that's turned on (Settings > Sidebar). Never on by itself in a
  headless browser (the checks').
- **AI agents** (`Agents.sys.mjs`, `agents/`, `window/agents.mjs`; Settings >
  AI agents, `agents`): Claude, or any program that speaks MCP (Model Context
  Protocol), let use the browser. Off until it's turned on: until then nothing
  listens. Then a server of our own on 127.0.0.1 (`agents/server.sys.mjs`:
  Firefox's server socket, on the loopback alone; HTTP read by
  `core/http.sys.mjs`) answers `/mcp`, and only a request that names this
  computer as its host, comes from no web page (any `Origin` is refused) and
  has an agent's key. A key is shown once, as the agent's added; its SHA-256
  is what's kept. What's said is `core/mcp.sys.mjs`: MCP as it is since
  2026-07-28 (each request on its own) and as it was before (`initialize`
  first), for the clients of both. A program that only starts programs (Claude
  Desktop) is given one: `agents/mosaic-mcp.ps1`, written to the profile's
  `agents/`, passes its lines on. Each agent has its access
  (`core/agent-access.sys.mjs`): `look`, `browse` or `full`, each what the one
  before has and more, and `ownTabs` (it's told of no tab but those it
  opened). A tool is an entry of `agents/*-tools.sys.mjs`: its name, what it
  says of itself, the access it needs, what it takes (checked by
  `core/tool-arguments.sys.mjs`) and what it does. A request is a `Visit`
  (`agents/visit.sys.mjs`), which is where every tab and frame is come by, and
  so where what no agent may have is kept from it: private tabs, our own pages
  and Firefox's, the profile's files (by where a path really leads:
  `Native.realPath`), network paths; a frame of a page is looked at for itself,
  and a picture isn't taken of a page that has one of those in it. A page is read and used in
  its own process (`MosaicAgentChild`): as an outline with a number for each
  thing in it, clicks and keys sent as the user's are, its tab in front or not.
  Settings that guard the user are asked about first
  (`settingAccess`), in the words Settings has for what they'd be (`choicesOf`:
  a value that's none of them is refused, not taken for another), and those
  that let agents in can't be reached. What's
  being used shows: a ring round the tab's icon, a button in the strip with what
  was done lately, and a pause (`toggle-agents-paused`, with no keys till it's
  given some) that stops what's under way and refuses the rest, as taking an
  agent out or changing what it may do stops its own (`halt`).
- **Picture-in-picture** from a video's right-click menu, and from a tab's
  for a tab with a video (one Firefox counts, as its address bar's button
  would): the video in a window of its own, on top; the same items take it
  back. The window is Firefox's player, made ours (`PipPlayer.sys.mjs`,
  `ui/pip.css`): in our look, its corners rounded a little (where Windows
  rounds windows, as Windows 11 does), and any size it's dragged to, the
  video whole inside it (letterboxed, never stretched or cut), where
  Firefox's keeps the video's shape.
- **Printing** (Ctrl+P, and a page's right-click menu): Firefox's print
  dialog, a preview of the pages with its settings beside it, in our look
  (`ui/print/`, `window/window.css`, `PrintLook.sys.mjs`): hanging from
  the toolbar and bending out to it at either side, as a screenshot's
  preview does, its settings in the toolbar's colour with our fields and
  buttons and the accent, the sheets of paper on our backdrop.
- **Video sandboxing**, a tab's choice from its right-click menu (ticked
  there while on; in a split, a pane's from its bar, not the split's from
  the strip), or the palette: its page's full screen (a video's) fills only
  the tab's place, its pane in a split, the window, the strip and the other
  panes left as they are; Esc or the page's own button takes it out. Kept
  with the tab across restarts. On by default for a split's tabs, if
  Settings > Tabs and panes say so (a tab set its own way keeps it; set back
  as the default is, it goes with the default again).
- **Our own menus, hints, prompts and dialogs**, in place of Firefox's: the
  right-click menus for pages, links, pictures, media, text and fields, the
  tab strip and tabs; a site's questions (location, camera...) and a page's
  alerts and sign-ins in our prompt, with the choice of which camera,
  microphone or speakers, and of the screen or window to share (a picture
  of each, the one chosen live); our bar
  on top of everything while a screen is shared (ui/indicator.*, in place
  of Firefox's); our error, warning and crashed pages. Firefox's own
  tooltips too, a website's (its `title`s) and those in our pages, questions
  and its print dialog, are hints of ours (`window/tooltips.mjs`); only
  over a panel, as an extension's pop-up is, and in the sharing bar's own
  window are they Firefox's still, in the look of ours
  (`TooltipLook.sys.mjs`).
- **Sites' icons on the dark theme**: one that couldn't be made out there (a
  black logo, see-through round it) has a light backing, wherever it's shown:
  the strip, a pane's bar, the sidebar, menus, history, the new tab page
  (`ui/site-icons.js`).
- **Extensions** (Firefox's): the extensions button beside the address bar
  lists them, with "Manage extensions" (Firefox's add-ons manager) last;
  each can be pinned to the toolbar, or inside the address bar at its end
  (in a split, on every pane's bar too), as its own button: its icon and
  badge, its popup (Firefox's, hung from the button) or its click. A
  right-click on one: where it's pinned, its card on the extensions page,
  removing it. Firefox's questions and notices about them (installing one,
  "... was added") hang from our address bar and extensions button.
  What they add to a page's right-click menu is at its bottom, after a
  divider (an extension's several items under its name, a submenu), and
  chosen there, it's told as in Firefox.
- **Where each extension runs**: in private tabs (and private windows)
  and sandbox tabs only if the user allows it (asked as it's
  added, beside Firefox's own question; changed on its card, or its
  button's right-click menu). By default not in private tabs, and in
  sandboxes. Kept out of the rest: Firefox's container isolation (what it
  sees of their tabs and requests), its content scripts (in each page's
  process), its blocking rules and its cookies there, and what Firefox's
  isolation leaves of their tabs (a page loading in one told to it, with
  its address; one of them moved to a new window), from before its own
  listeners are set up; and its button, dimmed in such a tab, does nothing.
- **Extensions kept off a site** (its site menu, "Keep extensions off
  example.com"; Settings > Site settings to undo; `Sites.sys.mjs`: its
  extensions-off part): a bank's, an email's. Firefox's restricted sites,
  its "quarantined domains" (`extensions.quarantinedDomains.list`, whatever
  was on it kept): a site's host and its www on it as it's kept, and any
  other host of it as a page or frame of it starts loading (an
  http-on-opening-request observer, redirects too), before the page reaches
  its process. Firefox's list is of hosts, not sites, and lets the
  extensions it recommends onto them whatever the user chooses: here every
  extension is held to it as it starts (`Extensions.holdToRestricted`),
  but those the user lets run on restricted sites (each one's card, "Run on
  restricted sites", shown for recommended ones too), and Firefox's own
  built-in ones. The site's open pages load again.
- **The extensions page** (Ctrl+Shift+A), ours in place of Firefox's add-ons
  manager (wherever Firefox would open that, and typed as about:addons):
  every extension installed, a card each, switched on or off there, opened
  for where its button shows, private windows, restricted sites, automatic
  updates, what it may do (and switches for what it may once allowed), its
  options and removing it; their keyboard shortcuts, changed by pressing
  the new keys; installing one from a file, looking for updates, and the
  way to addons.mozilla.org.
- **Saved passwords, in a vault of our own**, not Firefox's store: every bit
  of them encrypted (sites and usernames too) with a key only the user's
  primary password opens (Argon2id, then AES-256-GCM), only ever decrypted
  in the browser's own memory, and let go of as it locks (the computer
  idle, or the browser unused, a while; Windows locking or sleeping; the
  browser closing). Firefox still finds sign-in forms, fills them and
  notices new and changed passwords, against our vault; we ask whether to
  keep them, and to unlock it when a sign-in field's clicked (a page
  loading asks nothing; nor does a site with no sign-in kept, which
  `SignInSites.sys.mjs` knows locked, by its sites' fingerprints; declined for a
  site, it isn't asked there again for two minutes, clicked or typed into).
  Sign-ins aren't filled in on their own: clicking
  a sign-in field lists the site's under it (Firefox's list, in our menus'
  look), and the one picked is filled; the Passwords page turns filling
  them in as pages load back on. The primary password must be strong (zxcvbn-ts's
  estimate, shown as it's typed; an old weak one is asked to be changed).
  Even unlocked, a password stays encrypted in memory until it's used. Set
  to "always ask", it's unlocked for each use alone and locked again at
  once. Optionally unlocked by Windows Hello (its key in the computer's
  security chip), and a recovery key. What Firefox had saved is moved in,
  and its files deleted.
- **Addresses and payment cards, in the same vault**, not Firefox's own
  store (where addresses aren't encrypted, and card numbers are under a key
  Windows holds without a password). Firefox still finds address and card
  fields and fills them, against our vault, in every country; we ask
  whether to keep one typed into a site. A card's number is sealed again on
  its own, so a page's process only ever sees that, and filling it asks for
  the primary password (or Windows Hello) again, holding for a few minutes.
  Locked, nothing's filled; an address or card field clicked asks to unlock
  it. What Firefox had saved is moved in, and its file deleted.
- **The Passwords page**, ours in place of Firefox's about:logins: each
  sign-in, its password shown, copied (kept out of Windows' clipboard
  history, and off the clipboard after a minute), changed (or made up),
  deleted, and added; its two-factor code (below); each address and card the same (a card's whole
  number shown only once the primary password's given again); a checkup of weak and reused ones, worked out here;
  the vault's settings: locking by itself, Windows Hello, the recovery key,
  the primary password; backups (the vault as it is, still encrypted) and
  restoring them, importing a CSV file (Chrome's, Edge's...), and exporting
  one (asking for the primary password every time: it isn't encrypted);
  and clearing it all (the vault deleted, every key with it), once the
  user's given the primary password and typed CLEAR (the word in the
  interface's language, case and accents aside).
- **Two-factor codes** in the vault: a sign-in can keep the setup key its
  site gave as two-factor sign-in was turned on (the key, or the otpauth://
  link its QR code holds; codes that change with time, TOTP, RFC 6238),
  sealed in its record as its password is. The Passwords page shows its
  code now and how long it's good for, and copies it (off the clipboard
  after a minute); a site's code field clicked into offers it in a menu
  under the field (the vault unlocked first, as a sign-in field asks), and
  the page's right-click menu fills it too. Worked out on this computer:
  only the code reaches a page, never the key; never in a private tab, nor
  an https sign-in's on an http page. Kept through a new primary password
  and a backup restored; not in a CSV export (other browsers' files have no
  place for it). Taking one off asks first.
- **The welcome**: a tour of all the browser does, a step at a time (Next,
  Back, the dots, Skip), each with a picture and its keys and gestures: what it
  is, importing, splits, tabs (groups, pinned, at rest), workspaces and
  profiles, finding in every tab and peeking at a link, sandboxes (saved ones
  too), shields, each site's own settings, the vault, the palette, the sidebar,
  the everyday things (downloads, bookmarks, extensions, translating, spell
  check), sound, the right-click menus, and making it one's own (`STEPS`,
  ui/pages/welcome.js). It's never taller than the window: the controls stay in
  sight, and a step with more to say than fits (a short window, a wordier
  language) scrolls within its card. The first page a new profile opens with
  (nothing before it), and back each time the browser starts until it's
  finished or skipped. While it's in front the window has nothing else to use:
  no new tab, no closing its tab, no toolbar, no menus, no shortcuts; they fade
  back in once it's done. With a step for importing from another browser on
  this computer (Chrome, Edge, Brave, Opera, Vivaldi...: bookmarks, history,
  passwords and cards into the vault, by Firefox's own importers; Chrome's
  passwords from the file it exports them to, deleted after if wanted). "Import
  from another browser" (the palette, the Passwords page) is that step alone;
  "Welcome: what Mosaic Browser does", the tour again. Before it, the first
  time, a security level: Maximum (chosen to start with, and what Skip takes),
  Balanced (the defaults), Minimum or None, each turning Settings' own switches
  on or off (`Settings.applySecurityLevel`: blocking ads and trackers, always
  https, Google Safe Browsing, fingerprinting protection off, standard or
  strict, secure DNS off, with fallback or without), so any can be changed
  after. Profiles that had their welcome before aren't asked.
- **Pop-ups are ours too** (a page's `window.open` with features, a
  sign-in's say: `Shell.popup`): our title bar, its one tab, and its
  page's address (not to be typed in) with back, forward and reload, its
  site's lock and menu; no new tab, sidebar or other buttons. Its page is
  the size it asked for. A new tab, one of our pages or a link opened from
  it goes to the browser's window in front; dragging its tab moves it.
- **Quitting while downloading** (`DownloadsList.sys.mjs`: guardQuit): asked
  first ("Keep downloading" or "Quit anyway"), in place of Firefox's own question.
- **Custom panels** (Settings > Custom panels): the user's own pages in the
  sidebar, written there in HTML, CSS and JavaScript (from a blank page or a
  scratchpad) in a code editor (CodeMirror: highlighting, line numbers,
  brackets, find and replace), each an icon beside the pinned sites. Each runs
  like a tab (started when opened, sleeping when unused) or is kept running
  while the browser is open: one page for every window, started with the
  browser, moved (running still, through Firefox's tab adoption) to the window
  it's opened in or to another as its window closes; a window it isn't in says
  so, with a button to bring it there. Each is a WebExtension of its own,
  started by the browser (not in the extensions' list), so it has an origin of
  its own: what it stores, no site, file opened from the computer or other
  panel can read; it runs in the extensions' process, its scripts from its own
  files (those written in its page moved there), from the https sites it names,
  or eval (not for one that reads pages: its own files' alone); a number in
  brackets at the start of its title shows on its icon, and it can show
  notifications. Its page has the browser's API first (`mosaic.js`):
  `mosaic.openTab(url)`, and, for one the user lets read the page they're on,
  `mosaic.currentPage()` (address, title, text, selection) and
  `mosaic.onPageChange(callback)`. The browser reads the page for it
  (`actors/MosaicPanel*`, after checking it's that panel, let read pages): the
  panel itself has no permission for any site or tab, so it can't change a page
  or run anything in one; of Firefox's tab and window API, which every
  extension's page has without asking (tabs sent elsewhere, closed, moved), it
  has only opening a tab (`Extensions.sys.mjs`: guardTabs); it never gets a
  private tab's. Exported, it's a `.mosaicpanel` file (JSON: its code, how it
  runs, whether it reads pages), which imports as a new panel, never let read
  pages until the user turns that on. Deleted, what it kept goes too.
- **Ad blocking** (Settings > Ad blocking): a catalogue of filter lists
  (`ShieldsCatalogue.sys.mjs`: 65 lists, from uBlock Origin, AdGuard,
  EasyList, Fanboy, Dandelion Sprout and others) in eight categories (ad
  blocking, privacy, social widgets, annoyances, security, other,
  language-specific, and the user's own), each list and each category
  switched on or off, with search; the security level (Maximum, Balanced,
  Minimum, None), each with its own lists and tracking protection;
  tracking protection's options (`TrackingProtection.sys.mjs`: blocking
  trackers, tracking parameters, hiding search queries from the sites a
  search leads to, asking sites not to track, third- and first-party
  cookies deleted after a while or blocked, WebRTC's local addresses,
  Referer to other sites); the lists checked for new versions as often as
  chosen, from every 5 minutes to every 30 days (a day to start with), or
  only when Update now is pressed; any number of filter lists added by
  their address (each named as it names itself, turned off or removed); the
  user's own filters, as filter lists write them, which win over the lists;
  and an element blocked on a page
  (right-click it › Block element, the site menu, or the palette): a
  picker over the page, its choice made broader or narrower, hidden on
  the site from then on as a filter of the user's.
- **Our own pages**: settings (Ctrl+,), downloads (Ctrl+J), extensions, passwords, and history
  (Ctrl+H: the pages visited, by day, searched, each taken out of history
  from its ×).
- **Protection**: shields (ads and trackers blocked, tracking parameters
  taken off addresses), phishing and malware stopped (community lists,
  and Google Safe Browsing's through our proxy), fingerprinting made to
  vary per site, always https, secure DNS, third-party cookies kept apart,
  risky downloads held back to be kept.

## How Firefox runs our code

Nothing of Firefox's is changed but its installer (four small patches) and its
picture-in-picture (one, for a headless browser only), all in `patches/`
(`BUILDING.md`, Changing Firefox itself). Firefox is built with our branding
(`build/mozconfig.common`: `--with-branding=mosaic/branding`), and the rest
follows from there:

1. `branding/moz.build` builds our branding as Firefox builds its own, and
   adds `/mosaic/browser` to the build.
2. `browser/moz.build` packages all our code (`browser/jar.mn`) as one chrome
   package, at `chrome://mosaic/content/` (and at `resource://mosaic/`,
   where Firefox loads actors from), and installs `browser/Mosaic.manifest`.
   Where it puts a stylesheet of ours in the place of one of Firefox's, ours
   reads Firefox's by a second name for its folder
   (`chrome://mosaic-firefox-browser/`, `chrome://mosaic-firefox-global/`):
   by a `resource://` address, that sheet may not load Firefox's icons.
3. `Mosaic.manifest` puts us in Firefox's own startup categories, the ones
   its own parts start from:
   - `browser-before-ui-startup`: `Mosaic.init()`
     (`browser/content/modules/Mosaic.sys.mjs`), once, before any window.
     New tabs open our new tab page; our search engines, settings and shields
     start; our actors (below) are registered.
   - `browser-window-domcontentloaded`: `Mosaic.onWindow(window)`, for each
     browser window as it's made (its tabs, `gBrowser`, are there; none is
     shown yet). It loads `browser/content/window/start.js` into the window
     (not a taskbar tab's), which starts the window's **Shell**
     (`window/shell.mjs`); a page's pop-up's too, as a pop-up
     (`Shell.popup`). If the Shell fails to start, the window is left as
     Firefox's own, usable.
4. Our defaults for Firefox's own settings are in
   `branding/pref/firefox-branding.js`, read after Firefox's own defaults (so
   ours win) and before the user's choices (which win over both).

Our code is all JavaScript, HTML and CSS, as Firefox's own interface is, so
the repository's artifact build (Mozilla's compiled Firefox with ours
packaged in) is a whole Mosaic Browser, built in minutes.

## What's where

```
branding/                 our branding, where Firefox looks for its own
  pref/firefox-branding.js  our defaults for Firefox's own settings
  content/, locales/        the About logo and wordmarks, our name
  *.png, *.ico, *.bmp       icons and installer pictures (tools/branding.ps1)
build/
  mozconfig.common          what every build is
  mozconfig.artifact        Mozilla's compiled Firefox, with ours (obj-artifact)
  mozconfig.dev             everything compiled (obj-dev)
tools/
  branding.ps1              branding/ made from the logo
  logo.png, logo.ico        the logo
installer/
  Setup.cs, Setup.xaml      the installer people see: our window, Firefox's installer run silently inside it (Windows' own DLLs loaded from System32 alone: never one left beside it in Downloads)
  Uninstall.cs              the installed copy's uninstaller: our window, Firefox's run silently, and the data deleted if asked (started by Windows with an administrator's rights, for a copy installed for everyone: nothing run from, or unpacked into, a folder the user's programs can write to, and no data deleted as another account; the data deleted and the lists rewritten by handle, `ByHandle`, never through a link or by a path that could be pointed elsewhere meanwhile: the repository's `npm run uninstaller-check`)
  app.manifest              run as the user, made for Windows 10 and 11
  linux/                    the command, the menu entry and the PKGBUILD of the package for Arch Linux (the repository's scripts/arch.js)
patches/                    our five patches to Firefox (installer; picture-in-picture) (the repository's npm run patches)
browser/
  moz.build, jar.mn         our code into the build, as chrome://mosaic/content/
  Mosaic.manifest         Firefox's startup categories, for us
  locales/<locale>/mosaic/  our text, in Fluent files: English (en-US) and 25 more (Languages, below)
  content/
    default-bookmarks.html  the bookmarks a new profile starts with (none of Mozilla's)
    ui/                     the interface itself (pages drawn in frames, below)
      bridge/               how each view reaches its window: bridge.js, and each view's part
      pages/                our pages in tabs: new tab, settings, downloads, history, extensions, passwords, welcome, warning, error
        bridge/             each page's part of the bridge
      vendor/               CodeMirror, bundled: the custom panels' editor
      pip/                  the picture-in-picture player's icons
    window/                 a browser window's Shell and its parts
    modules/                what's the same for every window
      core/                 the engine-neutral core: layout, commands, addresses...
      vendor/               the ad-blocking engine, bundled; Argon2; zxcvbn-ts
    actors/                 what runs in pages' own processes
```

### `browser/content/ui/`: the interface

Each view is a page of its own in a frame over the pages (`window/views.mjs`):
`name.html`, drawn by `name.js` and styled by `name.css`, with its way to
its window in `bridge/name.js`. A view's scripts are plain scripts, loaded
in the order its HTML lists them, and share their top-level names: what two
views draw the same way is a script or a stylesheet both load.

| Files | What they are |
|---|---|
| `shell.*` | The tab strip and the toolbar: the window behind the pages. |
| `pane.*` | A pane's bar, in a split: its tabs and its address bar. |
| `sidebar.*` | The sidebar: its icons, and the panel beside them (bookmarks, history, downloads, tabs, notes, media, custom panels). |
| `menu.*` | Right-click menus, and the lists under the toolbar's buttons (downloads, extensions, media, profiles). |
| `overlay.*` | The command palette, and find in all open tabs. |
| `suggest.*` | Suggestions under an address bar. |
| `prompt.*` | A site's question, the browser's own, and a page's alert, confirm and prompt. |
| `find.*` | The find bar. |
| `preview.*`, `tooltip.*` | A tab's hover card; a button's hint and the full-screen notice. |
| `snap.*` | The snap layouts picker, and the choosers in a new layout's empty spaces. |
| `ghost.*` | The copy of a tab under the pointer while it's dragged (a pop-up, so it can leave the window). |
| `indicator.*` | The bar shown while a screen, window or tab is shared, in place of Firefox's. |
| `bridge/bridge.js` | What every view's bridge is built on: `contextBridge` and `ipcRenderer`, to the window's Shell. |
| `l10n.js` | A view's text, in the interface's language: `t(id, args)` and `tNodes(id, args)`. |
| `theme.css` | The palette every view starts from, light and dark, and which way the interface runs. Linked first by each view. |
| `bar.css` | What the toolbar and a pane's bar have the same way (tabs, the address bar, the buttons beside it): `shell.css` and `pane.css` hold only what's their own. |
| `address-bar.js`, `downloads-button.js`, `extension-buttons.js`, `reorder.js` | The address bar, the downloads button, extensions' buttons, and the buttons beside the address bar dragged into another order: the toolbar's and a pane bar's alike. |
| `tab-drag.js`, `tab-motion.js`, `tab-scroll.js`, `tab-previews.js`, `wheel-steps.js` | A row of tabs, the strip's and a pane bar's alike: tabs dragged, arriving and leaving, the row scrolling when they don't fit, their hover cards, and the wheel over a tab's sound icon. |
| `tooltips.js` | Hints asked for, by the views that have buttons. |
| `firefox-tooltip.css` | Firefox's own tooltips in the look of our hints, where one of ours can't be (`TooltipLook.sys.mjs`). |
| `site-icons.js` | Sites' icons too dark for the dark theme, found by how each looks as it loads and marked `dark-icon`, for `theme.css` to give a light backing. A view or page that shows sites' icons loads it, and says which of its pictures they are (`SiteIcons.setup`). |
| `bookmarks-bar.js`, `avatar.js`, `sandbox-marks.js` | The bookmarks bar under the toolbar; a profile's avatar; a sandbox's mark, the same wherever it's shown. |
| `media-rows.js`, `media.css` | A tab's media controls, in the media button's list and the sidebar's Media panel. |
| `download-text.js` | How a download's size and time left are written, in the downloads menu and on the downloads page. |
| `pip.css`, `pip/` | Firefox's picture-in-picture player in our look, and its icons. |
| `screenshots/` | Firefox's screenshot picker, preview and overlay in our look. |
| `print/` | Firefox's print dialog (Ctrl+P) in our look: its settings (`print.css`) and the page buttons over its preview (`pagination.css`), each over Firefox's own sheet through `jar.mn`'s overrides; and the preview's own page, its sheets of paper and what they lie on (`page.css`, one of the browser's own sheets: `PrintLook.sys.mjs`). The dialog's box, hanging from the toolbar, is `window/window.css`'s. |
| `vendor/` | CodeMirror, bundled: the custom panels' editor. |

`ui/pages/` has our pages in tabs ([Our pages](#our-pages)), each
`name.html`, `name.js`, `name.css` and `bridge/name.js` in the same way:
`newtab`, `settings`, `downloads`, `history`, `extensions`, `passwords`,
`welcome`; and `blocked` and `error`, small enough to keep their styles in
their HTML. The settings page's scripts are a folder of them (`settings/`):
what they all share (`base.js`), one for each of its sections and kinds of
control (`accent.js`, `dns.js`, `panels.js`, `adblock.js`, `sites.js`,
`shortcuts.js`, `search.js`...), and one that starts the page (`start.js`),
loaded in the order `settings.html` lists them. What the others share:

| File | What it is |
|---|---|
| `page.css` | What every page has the same way, on `theme.css`: the page's own tones, its header, buttons, fields. |
| `sections.css` | Settings, extensions and passwords: sections with a list of them at the side, rows, switches. |
| `cards.css` | Extensions and passwords: cards, their menus and dialogs. |
| `lists.css` | Downloads and history: a searched list of rows. |
| `elements.js` | Extensions, passwords and welcome: an element found by its id (`$`), one made (`element`), an icon drawn (`svg`). |
| `search-box.js` | Downloads and history: the search box that takes what's typed anywhere on the page. |

### `browser/content/window/`: a browser window

| File | What it does |
|---|---|
| `start.js` | Loaded into each window by `Mosaic.onWindow`: starts its Shell. |
| `shell.mjs` | The Shell: one browser window, made and started, and its parts put together (`PARTS`): its own, which the window can't do without (`shell/`), and the rest, below, each adding its methods to it. |
| `common.mjs` | What every part shares: constants and helpers. |
| `views.mjs` | Our interface's views: each page of the interface in a frame over the pages, and its connection to the Shell. |
| `window.css` | The window as we lay it out: Firefox's own bars hidden under ours. |
| `shell/firefox-tabs.mjs` | Firefox's tabs made ours: its events hooked, the tabs there taken as ours, and what happens to one (opened, closed, handed to another window, selected, pinned, its page focused or gone somewhere) made what happens to ours. |
| `shell/groups.mjs` | The strip's entries (groups), each a tab or a split of panes: one made, added, put in order, removed; the one in front, and another brought there. |
| `shell/tabs.mjs` | Tabs opened and shown: a new tab, in the strip or in a pane; where a tab a page opens goes; one put beside another in a split. |
| `shell/focus.mjs` | Where the keyboard is: given to a view, to the page, or to the address bar (with what's typed there); and what's said to assistive technology. |
| `shell/going.mjs` | Going to an address: what's typed made an address and loaded; a tab's address as it is and as it's shown, and how secure its page is. |
| `shell/window.mjs` | The window itself: its size, state and focus; full screen; its own buttons (minimize, maximize, close); the Shell stopped as it closes. |
| `shell/messages.mjs` | The messages from our views: what the strip and toolbar's view asks for, and every other view's, passed to the part it's for. |
| `shell/panes.mjs` | Laying the pages out, and moving them: the toolbar folding away in a split, panes coming and going (each page takes its new size once, then only moves or is uncovered). Which pages draw (those showing), through Firefox's tab switcher while it's switching (setPageDrawing: a page turned off behind its back is never asked to draw again, left blank); the selected page drawn again if it's found not drawing. Splitting a pane, focusing one, moving a divider. |
| `shell/state.mjs` | What the window tells its views: everything the strip and toolbar show and each pane's bar, put together from the tabs and sent a moment after something changes. |
| `shell/closing.mjs` | Closing what the user asked to close: a tab, a pane or a whole split (a page with unsaved work asked first; a pane slides away as it goes), several at once, the window; the tab closed last opened again (Ctrl+Shift+T). |
| `shell/sandboxes.mjs` | Tabs in sandboxes: a tab's page opened again in a new one, or privately, in its place or beside it, or back in a normal tab. Private and sandbox windows: their own new tabs in sandboxes, a link opened in one, and what Firefox or another app opens there taken into the window's own. A private tab or window offered where 1.1.3's taskbar entries ask for Tor. |
| `shell/keeping.mjs` | The window kept with Firefox's session: the strip's entries, each split's layout and panes, which tabs are where, its workspaces and tab groups; saved a moment after something changes, and put back as the window comes back. |
| `commands.mjs` | What each command does, and the keyboard shortcuts. |
| `menus.mjs` | Right-click menus (tabs, pages, address fields, the strip) and what they do (a text box's Spell check: on or off there, its languages for the site); a tab's video into picture-in-picture; video sandboxing on or off. |
| `palette.mjs` | The command palette. |
| `address-bar.mjs` | The address bar's engine menu and suggestions. |
| `tooltips.mjs` | Hints for buttons, and in the place of Firefox's own tooltips (`takeTooltips`: the window's as each is about to open, a website's as its process asks for it); the full-screen notice. |
| `previews.mjs` | Tab hover cards: a picture of the page and its memory. |
| `pane-bars.mjs` | Each pane's bar: shown by the pointer, pinned; the pane under the pointer focused; out of the way of a link's peek over the whole split (tuckBars). In a narrow pane its address bar keeps room (ui/pane.js: fitBar): what's around it goes in order (its own small buttons, Forward with nowhere to go, extensions, splitting, keeping the bar out, closing the pane, downloads) to the top of its menu, and narrower still, typed in, it opens across the whole bar. |
| `peek.mjs` | A link's peek: its page in a card over the page it was clicked in (a hidden tab of Firefox's), kept with that tab until it's put away (out of sight while another tab's in front), its link copied, or made a tab or a pane, from its bar. In a split, over its pane, or the whole split (Settings: peekInSplit). |
| `kept-sandboxes.mjs` | Saved sandboxes in a window: one saved (its name asked), renamed or deleted (asked first); those of a tab's site, for "Sandbox this tab", and its page opened again in one; which one a tab's in, for its mark. |
| `snap.mjs` | Snap layouts. |
| `find.mjs` | Find in page. |
| `find-all.mjs` | Find in all open tabs: every tab's page searched, the matches listed by tab (the palette's view), one shown, and stepped through. |
| `zoom.mjs` | Zoom per site, by Chrome's steps, and its chip; a sandbox's tabs' zoom their own, kept for no site. |
| `tools.mjs` | Ctrl+1 to 9 in the strip; screenshots (an area, the visible part or the whole page: Firefox's Screenshots, its buttons for an area set in from the edges; its picker, preview and overlay in our look, ui/screenshots/ over Firefox's own sheets through jar.mn's overrides, the preview flowing out of the toolbar, marked for window.css as it opens; and a button for it, off to start with, put among the toolbar's and pane bars' buttons or at the address bar's end (screenshotButton, Settings > Toolbar), its right-click moving it or taking it away); reader view and translating (Firefox's, their buttons in the address bar while a page can be read so, or is in another language); the page's source; the task manager; bookmarks exported to an HTML file, and imported from one; video sandboxing (a tab's page going full screen in its pane: Firefox's full screen messages, the window's part left out). |
| `sessions.mjs` | Tabs and windows closed lately, opened again (from the history page, the palette, or Ctrl+Shift+T, which takes a window closed last too, as Chrome's does); windows saved as sessions, by name (their entries, splits and all; not private tabs), opened again in a new window or this one, their pages loading as they're shown. |
| `workspaces.mjs` | Workspaces: a window's tabs in named sets, the strip showing one at a time (shell.mjs: each entry's workspace, the strip's); switching, making, renaming, deleting them (its tabs closed, asked first), its switcher's menu, an entry moved to another. |
| `sites.mjs` | The site menu (with a site's cookies and data: how many, managed in Settings, forgotten when its tabs close, cleared, always opened in a sandbox; extensions kept off it), blocking an element on a page (the picker started, from there, the page's menu or the palette), and blocked pop-ups. |
| `downloads.mjs` | The downloads button and its menu; the order of the buttons; where torrents that hadn't finished went (`Leftovers.sys.mjs`), said. |
| `extensions.mjs` | The extensions button and its list; extensions' buttons pinned to the toolbar or in the address bar, and their popups; Firefox's notices about extensions hung from ours; the extensions page in place of Firefox's add-ons manager. |
| `passwords.mjs` | Our questions about saved passwords: keeping a sign-in typed into a page, or its new password; making the vault's primary password, unlocking it (or Windows, or the recovery key), changing it; taking off a two-factor code. A site's two-factor codes offered under its code field. What the Passwords page asks and does. |
| `welcome.mjs` | The welcome page, in a new profile's first window each time the browser starts until it's finished or skipped; what its import step asks. |
| `resting.mjs` | Tabs hibernating and sleeping; their sound and volume. |
| `pages.mjs` | Our pages in tabs, and our error, warning and crashed pages in place of Firefox's. |
| `moving.mjs` | Dragging tabs and splits, within a window and between windows. |
| `link-drops.mjs` | Links dragged out of a page (the new tab page's shortcuts too) let go near another page's edge (a new pane there) or on a row of tabs (a new tab there). |
| `permissions.mjs` | A site's questions, in our prompt: a camera's, microphone's, screen's or speakers' with Firefox's lists of them, read and set. A link to another app's too, and a magnet link's with no app for it, said. |
| `dialogs.mjs` | A page's alert, confirm and prompt, "Leave site?", and sign-ins, in our prompt. |
| `sidebar/` | A window's sidebar: its column of icons and the panel beside it (bookmarks, history, downloads, every window's tabs, notes), the sites pinned to it, each a page kept as it was, and custom panels; shown, pinned, resized, its button in a split's corner. Six parts: `sidebar.mjs` (started, turned on and off, the keyboard), `place.mjs` (where it is, and its button in a split), `panel.mjs` (its panel, its panels and what they show), `view.mjs` (its view told and heard), `site-pages.mjs` (pinned sites' pages) and `pinning.mjs` (pinning sites, and their menus); `common.mjs` is what they share. |
| `bookmarks.mjs` | The star in the address bars (Ctrl+D: the page bookmarked, its name and folder asked), and the sidebar's Bookmarks panel's menus, new folders and dragging. |
| `bookmarks-bar.mjs` | The bookmarks bar under the toolbar: what's in the "Bookmarks bar" folder, a folder as a menu, a menu for those that don't fit, and "Bookmarks" at its end. |
| `profiles.mjs` | The profile button beside the window's own, and its menu: this profile edited (its name, colour or picture, deleting it), the others opened, one made; which open profile takes a link from another app. |
| `tab-groups.mjs` | Tab groups: strip entries kept side by side under a named, coloured label that folds them away; made, added to, renamed, recoloured, ungrouped, closed. |
| `links.mjs` | Links from other apps: where they open (a normal tab, a sandbox, a private tab, or asked each time), for the window's takeExternalLinks and Profiles.handleFirstLinks. |
| `media.mjs` | The media controls: the media button just before the profile's and its list, or the sidebar's Media panel, or neither (Settings > Toolbar); what's done from them (Media.sys.mjs). |
| `gaming.mjs` | Gaming mode in a window: its button in the tab strip, left of the media button, and its menu; its panel in the sidebar; its commands; and telling Gaming.sys.mjs when the window comes to the front and which of its pages are heard. |
| `agents.mjs` | AI agents in a window: which tabs they're using, for the ring round each; the strip's button, there while they're at work and a while after, and its menu (what they did lately, the pause); telling Agents.sys.mjs of the tabs opened, and those that stay behind. |

### `browser/content/modules/`: what's the same for every window

| File | What it does |
|---|---|
| `Mosaic.sys.mjs` | What starts it all (`init`, `onWindow`), our pages' addresses, every window's Shell, and the way to the modules below. |
| `Store.sys.mjs` | Our own settings and state, in `mosaic.json` in the profile. |
| `Settings.sys.mjs` | Every setting the settings page has, read and changed in one place. |
| `L10n.sys.mjs` | The interface's languages: our Fluent files registered with Firefox's, our languages added to those it can show, `t()` for text in the language it's in, and the one the user's chosen (or Windows'). |
| `Spelling.sys.mjs` | Spell check: on or off, its languages (several at once; a page's own first, as Firefox checks it), and Mozilla's dictionaries for more (addons.mozilla.org's list, asked for as it's shown; each downloaded, its hash checked, and installed as it's added; uninstalled as it's removed). |
| `Home.sys.mjs` | The new tab page's data: shortcuts and how they're laid out, saved splits, its background. |
| `Engines.sys.mjs` | The search engines, and the one chosen. |
| `History.sys.mjs` | History for the palette, the address bar and the history page (Firefox's Places). |
| `Sessions.sys.mjs` | What's been closed (Firefox's: each window's closed tabs, and the windows), as the history page and the palette list it: not a sandbox's tab, nor a sidebar's site; and the sessions saved, in our store. |
| `Icons.sys.mjs` | Site icons for shortcuts, saved splits and suggestions: a site's large one (Firefox's kept touch icon, or the largest its page and app manifest offer), fetched from the site itself, else its favicon. Its fetch (`fetchBytes`: nothing of the user's) is the media controls' for artwork too. An address elsewhere than the site is checked before it's asked (not this computer or its network: `mayFetch`), and again by Firefox as it connects (the request is marked as one from the internet, for local network access), so a name that answers differently the second time is refused too. |
| `Sites.sys.mjs` | What sites are allowed (Firefox's permissions), their zoom and shields; their cookies (each to see and delete; blocked, or kept till the browser closes), their data cleared, forgotten once none of their tabs is open, and always opened in a sandbox (or a private tab); extensions kept off a site (Firefox's restricted sites, each of its hosts put there as it opens). |
| `DownloadsList.sys.mjs` | Downloads as our button, menu and page show them; which are held back. |
| `Extensions.sys.mjs` | The extensions installed and running, how each one's button looks for a tab, where each is pinned; what the extensions page shows and changes (settings, permissions, updates, shortcuts); where each may run (private and sandbox tabs), and kept out of the rest; every one held to restricted sites, those Firefox recommends too, unless the user lets it on them; Firefox's own buttons for them told to open their popups from ours. |
| `ExtensionsContent.sys.mjs` | In each page's process: extensions' content scripts kept out of the sandboxes they aren't allowed in. |
| `Passwords.sys.mjs` | Saved passwords: Firefox's login storage, on our vault in place of its own files; our questions in place of its panel; what the Passwords page shows and changes; sign-ins' two-factor codes (kept in their records, sealed; worked out, copied, filled into a site's code field); Firefox's saved passwords moved in; backups, restoring and importing. Passwords itself is here (started, the vault made, its settings); the rest of it is in `passwords/`, each file a part adding its methods to it: `fields.sys.mjs` (a page's sign-in fields), `always-ask.sys.mjs` (the vault locked again after each use), `sign-ins.sys.mjs` (what the Passwords page shows and does), `codes.sys.mjs` (two-factor codes), `backup.sys.mjs` (exported, backed up, restored, cleared) and `moving-in.sys.mjs` (what Firefox had kept); with `storage.sys.mjs` (Firefox's login storage, on the vault), `prompter.sys.mjs` (its questions as ours) and `common.sys.mjs` (what they share). |
| `Totp.sys.mjs` | Two-factor codes (TOTP, RFC 6238): a site's setup key, or its otpauth:// link, read (and refused, saying why: a counter-based code, a wrong key); the code it gives now, and for how long. |
| `Import.sys.mjs` | Importing from another browser on this computer, by Firefox's importers: which there are, and what each has; passwords into the vault, or from a file Chrome exported. |
| `Autofill.sys.mjs` | Addresses and payment cards: Firefox's autofill storage on our vault, a card's number sealed again and filled only once the user's asked; our questions in place of its panels; what the Passwords page shows and changes; Firefox's own moved in. |
| `Vault.sys.mjs` | The passwords' vault (`passwords.vault`): its keys (the primary password's, the recovery key's, Windows'), each record encrypted on its own, locking by itself. |
| `vault-worker.js` | Argon2id, off the main thread. |
| `ChaCha20.sys.mjs` | ChaCha20, synchronous: a sign-in's username and password sealed inside its record, so they stay encrypted in memory while the vault's unlocked. |
| `hello-worker.js` | Windows Hello's own key for the vault (Windows' Passport key storage, in the TPM): made, and signing the vault's challenge only once Windows has asked it's the user (js-ctypes, off the main thread). |
| `Strength.sys.mjs`, `strength-worker.js` | How guessable a new primary password is (zxcvbn-ts, in a worker), and whether it's strong enough. |
| `Shields.sys.mjs` | Ad and tracker blocking (pop-ups too), cookie notices hidden, tracking parameters, debouncing, local addresses left on http, and the key fingerprinting varies by; the lists that are on kept and checked for new versions (as often as the user chooses, or when asked), lists the user adds, their own filters, and elements they block. The shields themselves (`ShieldsImpl`) are here (made and started, what Settings shows of them, where they're up); the rest is in `shields/`, each file a part adding its methods to them: `lists.sys.mjs` (which lists are on), `updates.sys.mjs` (kept up to date, the engine made again), `added-lists.sys.mjs` (those the user adds), `scriptlets.sys.mjs`, `my-filters.sys.mjs` (the user's own filters), `requests.sys.mjs`, `uncloaking.sys.mjs` (CNAME uncloaking), `pages.sys.mjs` (pop-ups, and pages not to open) and `cosmetics.sys.mjs`; with `list-text.sys.mjs` (a list's text, read), `fetching.sys.mjs` (a list fetched: where its server sends on to is checked before that place is asked), `building.sys.mjs` (the engines built), `tracking-links.sys.mjs` (addresses cleaned) and `common.sys.mjs` (what they share). |
| `DnsPing.sys.mjs` | How long a DNS provider, or the computer's own DNS, takes to answer, and whether it checks DNSSEC (Settings' Ping and DNSSEC). |
| `dns-ping-worker.js` | The computer's own DNS asked, by Windows, off the main thread (`DnsPing.sys.mjs`; on Linux it asks the servers of `/etc/resolv.conf` itself, over UDP). |
| `DnsProviders.sys.mjs` | The secure DNS providers Settings offers, by what they block, and the default. |
| `ShieldsCatalogue.sys.mjs` | The filter lists Settings > Ad blocking offers, by category, and which each security level turns on. |
| `TrackingProtection.sys.mjs` | Tracking protection's options (Settings > Ad blocking), each set through Firefox's own mechanism where it has one: its tracking protection, query stripping, Global Privacy Control, cookies deleted after a while or blocked, WebRTC's addresses, Referer (with it hidden, a YouTube player in a page still sent the page's origin, without which it won't play; and a site's own servers under another name, Facebook's videos on fbcdn.net, without which they never load; and what a page asks another site for with CORS, whose Origin header says it anyway, without which SteamDB's search is refused). |
| `Updates.sys.mjs` | Updates from the releases on GitHub (`REPO`): looked up after each launch and daily, a release taken only if its `SHA256SUMS` is signed by one of `SIGNERS` and its files come over https (`FROM`), its installer downloaded and checked, then run (on Linux, told of only: the package is the user's to install); and every release's notes for Settings > About. |
| `Leftovers.sys.mjs` | What a profile still has of what the browser no longer does (private tabs with Tor, and torrents: up to 1.1.3), cleared as the browser starts: their folders, settings and preferences; links from other apps set to open with Tor asked about instead, and a saved split's Tor tab an empty private one, its address gone, from `mosaic.json` and its backup at once. Torrents that hadn't finished: their `.torrent` files and magnet links put in the downloads folder first, and the user told. |
| `Profiles.sys.mjs` | Profiles: Firefox's selectable profiles, shown as ours (a name, an avatar), each in windows of its own. Its command line handler: a link from another app with other profiles open (which one, asked), and one the browser starts for (handleFirstLinks: where links from other apps open). And the taskbar button's tasks (handleTask), those 1.1.3 left for Tor with them. On Linux, another profile is started with the file that says it's Mosaic Browser (programArgs). |
| `PipPlayer.sys.mjs` | Firefox's picture-in-picture window, made ours: our look, any size, rounded corners. |
| `PrintLook.sys.mjs` | Firefox's print dialog's preview in our look: the stylesheet for its sheets of paper and what they lie on (`ui/print/page.css`) put among the browser's own, in every process. The rest of the dialog's look is stylesheets alone (`ui/print/`, `window/window.css`). |
| `TooltipLook.sys.mjs` | Firefox's own tooltips in the look of our hints, for where ours can't be (over a panel, in the sharing bar's window): their stylesheet (`ui/firefox-tooltip.css`) put among the browser's own, the only kind that reaches the tooltip a window has by itself. |
| `Drm.sys.mjs` | Protected content (DRM), off until a site asks and the user allows it in our prompt (in place of Firefox's bar); on and off from Settings. |
| `SiteFixes.sys.mjs` | What a few sites need to look and work as they do in Chrome: a stylesheet in every page (Google's sign-in prompt, One Tap, see-through around its card on a dark page, not white), and Reddit's pictures opened as pages (a tab, a pane, a peek) asked for as pictures, so they're the picture, not the post they're from. |
| `shields-worker.mjs` | The shields' engines (the lists', and their pop-up filters') built from the lists, off the main thread. |
| `Panels.sys.mjs` | Custom panels: what the user wrote, the page and WebExtension made from it (its scripts moved into files, the https sites they come from allowed, the browser's API first, reading pages if let), started as the browser starts; saved, deleted (its data cleared), exported and imported, and its ready-made starts. |
| `SafeBrowsing.sys.mjs` | Phishing and malware sites stopped, with our warning page; Google Safe Browsing on or off, and a site gone on to passed for the session. |
| `SignInSites.sys.mjs` | Every site with a sign-in kept, and each site and username kept, as short fingerprints under a key Windows seals (on Linux, one in the desktop's keyring), so while the vault's locked a site with none doesn't ask to unlock it, and a sign-in kept already isn't offered again. Nothing of a password. |
| `Sandboxes.sys.mjs` | Saved sandboxes too: one the user named, kept until deleted, never wiped (kept, keep, removeKept). Tabs with sign-ins of their own: each sandbox a Firefox container, made on demand, its pages kept out of history, removed with everything kept in it once its last tab closes; and what's left after a crash wiped as the browser starts. |
| `Native.sys.mjs` | What we ask Windows directly (js-ctypes): where the pointer is and whether its buttons are held, a secret sealed for this Windows account (DPAPI), and the like. On Linux, the pointer from our windows' own events (`core/pointer`), a window moved from a press (GDK), a file put in the Trash and what one is on its disk (GIO), where a link leads (the C library), whether the screen's locked (`desktop-worker.js`), and a secret sealed with a key the desktop's keyring keeps (Firefox's OS key store), if it's open and not headless; nothing else. |
| `desktop-worker.js` | What's asked of a Linux desktop over D-Bus, off the main thread (`Native.sys.mjs`): whether the screen's locked (its lock screen, or logind), and whether its keyring is there and open: asked for a secret while it isn't, it would ask the user to open it. |
| `Accent.sys.mjs` | The interface's accent colour (Settings > General: one of ours, Windows' own, or any), put into every page of ours, and the few of Firefox's in our look (the print dialog's settings, screenshots, the picture-in-picture player). |
| `HighContrast.sys.mjs` | On Linux, our windows and our pages in the desktop's colours when it asks for high contrast, which Firefox does by itself on Windows alone. |
| `Bookmarks.sys.mjs` | Bookmarks (Firefox's own, Places) for the sidebar's panel, the address bar's star, the bookmarks bar and suggestions. (Exported to and imported from an HTML file by `window/tools.mjs`.) |
| `Sidebar.sys.mjs` | The sidebar's settings and its pinned sites, for every window. |
| `Notes.sys.mjs` | The sidebar's notes (one general, one for each site with one), in `mosaic-notes.json`. |
| `Media.sys.mjs` | Every tab with sound, in every window, for the media controls: Firefox's controller for each, what it plays (its media session), its artwork (fetched with nothing of the user's, kept only in memory); play, pause, previous, next, volume, mute and going to it. |
| `Gaming.sys.mjs`, `gaming.worker.js` | Gaming mode: when it's on (a full-screen program in front, a listed game, or by hand) and what the browser yields while it isn't in front (processor, memory, graphics card, network), by its settings; and, in the worker, everything asked of Windows for it (the program in front, each process's use, its priority, efficiency mode, processor cap and memory limit set and put back). |
| `GamingLinux.sys.mjs` | Gaming mode's part that's asked of Linux, in the worker's place: the game running, by how it was started (Steam, Proton) or the user's list; the browser's processes measured (`/proc`, the graphics driver's counters); and the browser's share of the processor and its limits, set on its own systemd unit and put back; and how much a download held to a speed may keep unread. |
| `Agents.sys.mjs` | AI agents: whether they're let in, the port, the list of them and their keys (made, shown once, kept as a SHA-256); the server started and stopped; each request's agent, its limits (so many at once, so many a minute), the pause; what's needed to connect one (`Connection`); what's being used, for the windows. |
| `agents/server.sys.mjs` | The server: this computer's loopback alone; connections, requests read and answered, those refused before anything's looked at. |
| `agents/tools.sys.mjs`, `agents/page-tools.sys.mjs`, `agents/tab-tools.sys.mjs`, `agents/browser-tools.sys.mjs` | The tools agents have, all together and by what they're for: a page; tabs, splits, groups and workspaces; history, bookmarks, downloads, settings and commands. |
| `agents/visit.sys.mjs`, `agents/uses.sys.mjs` | One request's way to tabs and pages (what an agent mayn't have is kept from it here), and to what changed after; and which agent uses which tabs, and what was done lately. |
| `agents/mosaic-mcp.ps1` | The program for agents that only start programs: lines in, requests to the server, answers out. |
| `Decoder.sys.mjs` | Pictures from outside (a site's icon, a search engine's logo, a background picture) decoded only in a sandboxed content process of their own, never in the browser's. |
| `core/*.sys.mjs` | What doesn't depend on the browser engine: the split layout, commands, menus' contents, addresses, snap layouts, rest times, a CSS curve's easing (`easing`), the pointer as our windows' events have it (`pointer`: Linux), a DNS query and its answer (`dns`), a promise with a time limit (`promises`), what 1.1.3 kept of torrents, read (`old-torrents`); and for AI agents, HTTP (`http`), MCP (`mcp`), what a tool's given checked (`tool-arguments`) and what each access allows (`agent-access`). |
| `vendor/ghostery.sys.mjs` | Ghostery's ad-blocking engine, bundled by the repository's `npm run vendor` (which changes one line of it: a scriptlet's argument, put in as text). Not edited by hand. |
| `vendor/ghostery-selectors.sys.mjs` | Ghostery's matcher for procedural filters, for pages (a function of the page's window), bundled with it. Not edited by hand. |
| `vendor/argon2.umd.min.js` | hash-wasm's Argon2 (MIT; its licence beside it), fetched by the repository's `npm run vendor -- argon2`. Not edited by hand. |
| `vendor/zxcvbn-*.js` | zxcvbn-ts (MIT; its licence beside it, and its word lists' notices: `zxcvbn-*-NOTICE.md`): its core, common passwords and keyboards, and English words and names, fetched by `npm run vendor -- zxcvbn`. Not edited by hand. |

### `browser/content/actors/`: in pages' own processes

| Files | What they do |
|---|---|
| `MosaicPageChild/Parent.sys.mjs` | In every page and frame: its tab's volume, freezing it while its tab hibernates, fingerprinting varied per site, when the user last clicked in it (for downloads); a sign-in field gone to while the passwords' vault is locked (asks to unlock it, then lists the site's sign-ins under it, or fills it in with filling on their own on); a two-factor code field gone to (said to be one, autocomplete="one-time-code", or named so; not a card's security code): the site's codes offered under it, and one chosen filled in; a magnet link clicked with no app here that opens them, which Firefox says nothing of (said over the page); a frame going full screen in its pane (video sandboxing) kept to the pane's size, where Firefox would size it to the screen; service workers gone from a private tab's pages. |
| `MosaicShieldsChild/Parent.sys.mjs` | The shields' part in the page: scriptlets that defuse its ads, styles hiding them, and what procedural filters pick out; the picker that blocks an element (drawn as anonymous content, the page kept from the pointer and keys meanwhile). |
| `MosaicPanelChild/Parent.sys.mjs` | A custom panel's one way to ask the browser about the page the user's on (answered only for a panel let read pages). |
| `MosaicAgentChild/Parent.sys.mjs` | A page for an AI agent: its outline, text, console and what it loaded read; clicks, keys, choices, files and scripts done in it. Only what `agents/visit.sys.mjs` asks for. |
| `MosaicDecoderChild/Parent.sys.mjs` | In the picture decoder's own process (`Decoder.sys.mjs`): a picture from outside decoded and handed back as pixels. |

## A window

A window's **Shell** (`window/shell.mjs`) is a class run in the browser
window itself. The parts listed above each export a `part` object of
methods, added to the Shell's prototype as it loads (`PARTS`, at the end of
`shell.mjs`). A part that fails to load is left out
(and said so in the Browser Console); the rest still work, but for the
first twelve there (`shell/`'s), which the window can't do without:
they're the Shell's own, in files of their own.

Two modules are put together the same way, each from a folder of its
own: `Passwords.sys.mjs` (`modules/passwords/`) and `Shields.sys.mjs`'s
`ShieldsImpl` (`modules/shields/`). A folder's files import one another by
relative address (`./common.sys.mjs`), so each is loaded at the address its
module is: `Shields.sys.mjs` is imported by `resource://mosaic/modules/`,
the rest by `chrome://mosaic/content/modules/`, and a module imported by
both addresses is two modules, each with its own state.

- **Tabs are Firefox's.** Every tab is one of `gBrowser`'s, which does what a
  tab does: loading, history, its page's process, discarding. The Shell
  keeps what the strip shows on top of them: groups (each a single tab or a
  split), panes and their tabs, in the layout tree of `core/layout.sys.mjs`.
  That tree decides which tabs' pages are shown and where; Firefox's tab
  browser keeps every shown page active, as for its own split view.
  Each pane is at least 280px wide and 200px tall where the window has room
  (`MIN_PANE`, in `window/common.mjs`): a divider stops there, and a pane with
  no room for two isn't split (a word at the top of the window says so; a
  link or a sandboxed copy meant to open beside it opens as a tab in it, or,
  beside a tab that isn't in a split, as an entry of its own after it).
- **The interface is drawn in frames over the pages.** Firefox's own tab
  strip and toolbars are hidden (`window/window.css`), and each page of our
  interface (`ui/shell.html` for the tab strip and toolbar, `ui/pane.html`
  for each pane's bar, `ui/sidebar.html`, `ui/menu.html`, `ui/overlay.html` for the palette,
  and the prompt, find bar, previews, hints, snap picker and suggestions) is
  a frame in the window's own document, placed over the pages
  (`window/views.mjs`), each in its layer. The tab being dragged is in a
  pop-up of its own (`ui/ghost.*`), so it can leave the window.
- **The pages talk to the Shell through a bridge.** Each is given
  `window.shell`, `window.pane`, `window.menu`... by its part of the bridge
  (`ui/bridge/*.js`, `ui/pages/bridge/*.js`), on `ui/bridge/bridge.js`,
  which gives it `contextBridge` and `ipcRenderer`. (Each part keeps what
  it gives under a name too, `shellApi` for `window.shell`: the type checker
  goes by it, BUILDING.md, Types.) Messages go straight to
  the window's Shell, but are copied and arrive a moment later, so neither
  side holds on to the other's objects.
- **The pointer is watched through Windows** (`modules/Native.sys.mjs`), as
  pages take its events: for revealing pane bars near a pane's top edge, and
  for focusing the pane it rests on. Linux's desktops (Wayland) don't say where
  it is, so there it's known from the events our windows get
  (`modules/core/pointer.sys.mjs`, `Native.watchPointer`): over their pages
  too, and out of the window while a button pressed in it is held, but never
  over another window, and nothing of ours can be shown outside its window. So
  there the system carries a dragged tab, as it does a link
  (`Native.systemDrags`: `startSystemDrag` in `window/moving.mjs`): its copy is
  that drag's picture, and every window hears of it. A window's only tab moves
  the window, and can't be put into another. And a link dragged (Firefox's
  own drag and drop) has no `dragover` while it rests there, only word that it
  left: `Native.dragRestsOver`, and `SAYS_IT_LEFT` in `ui/tab-drag.js`.
- **A window shows once it's drawn**: until our interface is ready (and, as
  the browser starts, its session restored) the window is kept invisible,
  and Firefox's own early skeleton and blank windows are off, so it opens
  straight to our interface.

## Our pages

Our pages in tabs are at `chrome://mosaic/content/ui/pages/`:
`newtab.html` (also Firefox's new tab page and home), `settings.html`,
`downloads.html`, `history.html`, `extensions.html` (also about:addons),
`passwords.html` (also about:logins, however it's come to), `welcome.html`, `blocked.html` (the
warning page) and `error.html`. They
run in the browser's own process, as Firefox's own pages do, and websites
can't load them (chrome:// isn't web-accessible). Each reaches what's behind
it through its bridge (`ui/pages/bridge/`), and `window/pages.mjs` takes a
page's messages only from that page itself, in its own tab.

Where Firefox would show one of its own pages, ours comes up instead:
`about:neterror` and `about:certerror` (our error page, with the reason from
the certificate's error), `about:httpsonlyerror` (our warning before an http
site), `about:tabcrashed` (our crashed page). The page that failed stays the
tab's address, and Reload loads it again.

## Languages

The interface is in the user's language: Windows' own, or the one chosen in
Settings > Languages ("Same as Windows" or one of ours; a restart shows it
everywhere). Our text is in Fluent files, as Firefox's own is:
`browser/locales/<locale>/mosaic/<file>.ftl` (`resource://mosaic/locales/`),
one file for each part (shell, menus, prompts, sidebar, settings, newtab,
welcome, passwords, downloads, history, extensions, warnings, and browser,
for the modules' own notices), English
(`en-US`) the source, every id starting with its file's name and unique
across them, "Mosaic Browser" the term `-brand-name` (`brand.ftl`).
`modules/L10n.sys.mjs` registers them with Firefox (L10nRegistry, as the
browser starts) and adds our languages to those Firefox can show, so its
choice of language (`intl.locale.requested`, or Windows') picks among
them; what a language hasn't yet shows in English. They reach pages'
processes too (the element picker's text).

Its languages (`LOCALES`): English and 25 more, the most used: Arabic,
Bengali, Chinese (simplified and traditional), Czech, Dutch, French,
Georgian, German, Hebrew, Hindi, Indonesian, Italian, Japanese, Korean,
Persian, Polish, Portuguese (Brazil), Russian, Spanish, Thai, Turkish,
Ukrainian, Urdu, Vietnamese. They were translated by AI from the
English, following Firefox's own terms in each; a read-through by someone
who speaks the language is worth having for each.

- Our pages and views take their static text as Firefox's own pages do
  (`<link rel="localization">`, `data-l10n-id`), and what their scripts
  write through `ui/l10n.js`: `t(id, args)`, and `tNodes(id, args)` for a
  sentence with an element in it (a link, a site's name in bold), put
  wherever the language puts it. An element whose text a script sets has
  no `data-l10n-id` (Fluent would write over it).
- The window's code (`t` from `window/common.mjs`) and our modules
  (`L10n.t`) ask for text where it's used, not as they load, so a new
  language applies.
- Firefox's Fluent doesn't keep a variable's text apart from what's around
  it (bug 1439018), so `t()` (`ui/l10n.js`, and `L10n.t`) does it, with
  U+2068 and U+2069: around an argument that has right-to-left letters, in
  any language, and around every argument in a right-to-left one, except a
  single word or number (which messages may choose their words by).
- Firefox's own text (the PDF viewer, reader view, printing, its dialogs)
  comes from Mozilla's language packs for this release, installed from
  `distribution/extensions` (the repository's `scripts/build.js`).

### Right to left

In a language written right to left (Arabic, Persian, Hebrew, Urdu:
`Services.locale.isAppLocaleRTL`), the whole interface is mirrored, as
Firefox's and Chrome's are: the strip runs from the right, with the
window's buttons at the left; the toolbar, menus and our pages are turned
round; a split's first pane is on the right; and the sidebar is at the left
unless it's been put elsewhere. Choosing such a language turns an open
window round at once (`intl:app-locales-changed`, in `shell/window.mjs`); Firefox's
own parts follow after the restart.

- Each view's document is given `dir="rtl"` by Fluent, with its text, so
  flexbox turns most of it round by itself. Our stylesheets say start and
  end rather than left and right (`margin-inline-start`, `inset-inline-end`,
  `text-align: start`...), and what moves along the interface multiplies
  by `--dir` (1, or -1 right to left: `translateX(calc(-24px * var(--dir)))`).
- Positions stay the screen's own: x from the left, as views and pages are
  placed (`style.left`). Where something's at a box's start or end, the
  window's code asks `rtl()`, `startX(rect)` or `endX(rect)`
  (`window/common.mjs`); the views ask `document.dir`. `Layout.compute`
  mirrors a split when told to (each row's first side on the right), so
  every picture of one (the strip's, a hover card's, the snap picker's, a
  dragged split's) is turned round with it; dragging a divider counts its
  ratio from the right.
- Menus open leftwards from the pointer and from their button's start edge;
  submenus open to the left, and the arrow keys that go into and out of
  them swap, as they do along a row of choices.
- Some things keep their side whatever the language: the arrow keys'
  meaning for panes ("Focus pane to the left" is the pane on the left of the
  screen), the sidebar's Left and Right, and lining the new tab page's
  shortcuts up to the left or the right (their choices stay in that order).
  Messages that say left or right have a note for translators saying which
  turn round (`shell-menu-close-left`, the site menu "at the left of the
  address bar", splitting "right") and which don't.
- Text from the web keeps its own direction inside a mirrored interface:
  tab titles are `dir="auto"` (an English title in an Arabic window still
  runs left to right, its fade at its end); a web address in the address
  bar runs left to right, at the field's start (`unicode-bidi: plaintext`,
  `text-align: match-parent`).
- So do the names in menus and in questions' lists (a group's, a bookmark's,
  a file's), so that a long one keeps its beginning. A menu's item says its
  label's a name (`isName`): they aren't all `dir="auto"`, as our own words
  can begin with one written the other way ("GitHub", a site's).
- And so do names everywhere else: a bookmark's on its bar, a page's in the
  suggestions, the palette and the history, a camera's or a window's in a
  site's question, a file's, a shortcut's, an extension's. An element with
  the name alone in it is `dir="auto"`, and its CSS has
  `text-align: match-parent` where its box can be wider than the name, so a
  short one stays at its start. Never our own words: a list with both says
  which are names (`isName` in `overlay.js` and `sidebar.js`), and our pages
  make one with `nameElement` (`pages/elements.js`). Its margins and padding
  are then its own way's too: a name set in from the start is in an element
  that has the margin and no `dir` (`.device-one`, `prompt.css`).
- A name among our words ("Window: ...", "Switch to workspace “...”", a
  card's "... · expires 04/30") has an element of its own among them
  (`.name`, `dir="auto"`), in one that has no `dir` (`.with-name`,
  `theme.css`): U+2068 and U+2069 alone keep it apart, but the line is still
  cut at the end of the interface's way, which is the beginning of a name
  that runs the other. So it's the name that's cut, at its own end, and our
  words stay whole. A page puts it there with `tNodes`; the palette's items
  come from the window taken apart at it (`before`, `title`, `after`:
  `around` in `palette.mjs`).
- A web address beside or under a name (the suggestions', the palette's, a
  sidebar's row, the history page's) is `dir="ltr"`, so one too long keeps
  the site. What's there can be our own words instead (a key, a count),
  which have no `dir`: a palette's item says which it has (`address` or
  `hint`), a sidebar's row too (`address` or `detail`).
- A site among our words (a download's "4.8 MB · example.com · 1:17 AM") is
  as a name there is, `dir="ltr"` (`DownloadText.site`, in a `.with-name`).
  The time after it is in a `<bdi>`: its number and its letters part in a
  line that runs the other way.
- Back and forward, submenu chevrons and other icons that point the way
  the interface runs are turned round (`svg.turns`, `#back`...).

## In pages' own processes

Web pages run in processes of their own, which our code reaches through
Firefox's JSWindowActors (`actors/`), registered in `Mosaic.registerActors()`
(the picture decoder's, in `Decoder.sys.mjs`).
The child end runs in the page's process; the parent end, in the browser's,
answers only about the page it's for, whatever a page's process says.

The in-page volume control runs in a sandbox whose prototype is the page's
window, without Xrays: the page sees our replacements as its own functions
(proxies of the real ones), and can't reach anything of ours. The shields'
scriptlets run in the page's own realm, with its `Object` and `JSON` (uBlock
Origin's check and change those; a sandbox has its own), as Firefox runs an
extension's script in a page's main world: compiled once
(`ChromeUtils.compileScript`, named `<anonymous code>`) and run there
(`executeInGlobal`), whatever the page's Content-Security-Policy says, its
parser held until they have (`document.blockParsing`, a second at most).
The fingerprinting variation
runs as Firefox runs its extensions' content scripts, in a sandbox of an
expanded principal that sees the page through Xrays: nothing the page
changes of its own world reaches it, and none of it shows in the stack of an
error the page's call makes, so a page can't tell it's there.

## What's kept, and where

All in the profile:

| What | Where |
|---|---|
| Our settings, and our state (the new tab page's shortcuts and saved splits, saved sessions, the order of the toolbar's buttons...) | `mosaic.json`, written soon after each change (`Store.sys.mjs`) |
| The AI agents let in: each one's name, access, and its key's SHA-256 (never the key) | `mosaic.json` (`agents`) |
| The program that takes Claude Desktop to the browser, as this version has it | `agents/` in the profile |
| History | Firefox's Places |
| Site permissions, zoom per site | Firefox's permission manager and content preferences |
| Shields put down for a site; filter lists added, the user's own filters, updating on its own | `mosaic.json` |
| The filter lists as they last came, and the engine built from them | `shields/` in the profile |
| Custom panels: their code, and the pages made from it (what they store: their extension origin's own storage) | `sidebar-panels/` in the profile; their place in the sidebar in `mosaic.json` |
| The session: windows, tabs and their history, and our groups and splits | Firefox's session restore (our entries kept as its window and tab values). Tabs come back asleep, loading when shown. After a crash, or Windows restarting, it starts as it always does (`browser.sessionstore.resume_from_crash` off: no "Sorry" page in its place). |
| Each window's size and place | Firefox's own, as it's left |
| Downloads | Firefox's download history |
| Saved passwords, addresses and cards | `passwords.vault`, encrypted (below); never in Firefox's `logins.db`, `logins.json` or `autofill-profiles.json` |
| Which kinds of address and card fields are saved (their names, not what's in them), so a page knows to offer them while the vault's locked | `mosaic.json` |
| Sites never offered for saving passwords | Firefox's permission manager |
| Fingerprints of every site with a sign-in kept (so a site with none doesn't ask to unlock the vault), and of each site and username kept (so one kept already isn't offered again while it's locked) | `sign-in-sites.json`: HMAC-SHA-256, cut to its first 16 bits, under a key Windows seals for this account (DPAPI; on Linux, one in the desktop's keyring, or nothing's written): no site readable; and short, so that a program that has Windows unseal the key can't read off which sites have sign-ins (many sites share each fingerprint); it can still test a site it guesses, and with few sign-ins kept a match is nearly certain to be one of them. Nothing of a password. (Up to 0.6.1, `password-fingerprints.json`, which kept the saved passwords' fingerprints too, for a warning since taken out: deleted as the browser starts, its sites taken over.) |
| Whether the profile's had its welcome | the pref `mosaic.welcomed` |
| Whether its security level's been chosen (or skipped) | the pref `mosaic.securityChosen` |
| Bookmarks | Firefox's Places |
| The sidebar's notes | `mosaic-notes.json` |
| `mosaic.json` as it was before each write (the same as it after `saveWithBackup`, for what mustn't stay in either) | `mosaic-backup.json` (`Store.sys.mjs`) |
| The new tab page's own background pictures | `backgrounds/` in the profile |
| The phishing and malware lists (malware-filter's), as they last came | `safe-browsing/` in the profile |
| Saved sandboxes: each one's name and colour | Firefox's containers (`containers.json`), under a name of ours; what its sites keep, where Firefox keeps any container's |
| The sites each saved sandbox is for | `mosaic.json` |
| The sites set to open in a sandbox or a private tab | `mosaic.json` (the first two as Firefox's permissions too) |
| What's still to be undone of sandboxes (what Firefox noted of their sites outside them), only while there's any | `mosaic-sandboxes.json` |
| A downloaded update | `updates/` in the profile, a folder of its own for each |

### The passwords' vault

`passwords.vault` is JSON, but says little of what it keeps: each record
(one sign-in, address or card, or a store's own bookkeeping; a card's
number sealed again inside its record) is encrypted on its own with
the vault's key (256 random bits; AES-256-GCM, a fresh nonce each time it's
written, its name bound in so records can't be swapped, its length padded
to a multiple of 64 bytes), under a name that's an HMAC of its id (a key derived from the
vault's), its id inside it: the file shows how many records there are, not
which are sign-ins, addresses or cards, nor their ids (version 3; a file of any other
version isn't opened, and is left as it is). That key is kept wrapped: by the key Argon2id makes from the
primary password (64 MB, 3 passes, 4 lanes, a random salt; a file asking
for parameters outside sensible bounds is refused), and, if the user makes
them, by a recovery key (160 random bits, shown once, through HKDF) and by
Windows Hello: an RSA key Windows makes and keeps for the account (the
Microsoft Passport key storage provider, in the TPM where there is one),
set to be asked for every time, which signs the vault's fixed challenge
only once Windows has checked the user's face, finger or PIN; the vault's
key is sealed (AES-GCM) by a key made from that signature (HKDF), so only
Windows Hello can open it, and no program that could only write the file
can put a key of its own in its place (as it could were the vault's key
encrypted to Windows Hello's, which anyone can do). Nothing on disk, nor
anything another program can read, opens it (its name isn't kept in the
file either). A new vault key undoes Windows Hello's unlock and deletes its
key from Windows (below). A key none of the vault's records open with is refused,
never taken for an empty vault. The primary password must be
strong: zxcvbn-ts's top score (10^10 guesses or more), 10 characters or
more.

Changing the primary password (or resetting it with the recovery key, or
replacing or removing a recovery key, which ask for the primary password)
makes a new vault key and seals every record again under it (`rotateKey`),
so an old copy of the file with the old password or recovery key opens only
what it had then, and swapping an old wrapper into the file opens nothing.
A recovery key doesn't survive a change of primary password (the vault
can't re-wrap the new key to it without the code; the user's told to make
a new one); it does survive a reset by the recovery key, which has it.
Windows Hello's unlock never survives it as it was: its key in Windows
would open an old copy of the file as readily as this one, so an old copy
put back in the file's place (by someone who knows the old password, and
can write the file) would be opened by Windows Hello as if nothing had
changed, the user none the wiser, and everything saved after would be
under the old password again. So the key is deleted from Windows as the
vault's changes (`helloForget`), and the question that changed it sets
Windows Hello up again with the password just given (`helloAgain`,
`window/passwords.mjs`: a new key of Windows', Windows asking it's the
user as when it was first set up); not confirmed, it stays off, and the
Passwords page says why (`windowsRotated`).
Clearing everything deletes Windows Hello's key from Windows too. A backup
is the file as it is, and restoring one brings back its sign-ins,
addresses and cards.

Soon after the browser starts, and every ten minutes, `Passwords.guard`
checks that Firefox's login and autofill storage are still ours and that
none of Firefox's own files are back in the profile (a Firefox update
could put its own storage, which keeps passwords in the clear, back in
place); if not, saving and filling are switched off and the Passwords
page says so. If `Passwords` can't start at all, the same is switched off
(`Mosaic.init`). Fail closed, either way.

Inside a sign-in's record, its username and password are sealed again with
a key of their own (ChaCha20, the fields' key derived from the vault's by
HKDF), so even unlocked they're encrypted in memory, each opened only as
it's filled or shown. Not everything is: the Passwords page's list decrypts
every password for a moment to tell which are weak (they're compared by
hash, not kept), addresses and cards' names and expiry dates are plain in
memory while unlocked, and what's decrypted is let go of for the garbage
collector, not wiped (JavaScript can't). Firefox's own process never sees
the key. A page's process sees what's filled into it, and what Firefox
hands a page to choose among: its own site's sign-ins once its form asks
for them, and, as an address or card field's list shows, the saved
addresses and each card's name, expiry date and last digits (never a
card's number, which comes only as it's filled, after the user's asked).

Unlocked, the key and what's decrypted are only in the browser's own
process (never a website's, and never on disk); the Passwords page gets a
password only when its sign-in is opened there. A question to unlock names
the site that asked (any site can ask, by demanding HTTP authentication,
say), or what the unlocking is for. It locks after the
computer's been idle 5 minutes, or the browser's gone unused 15 (nothing
typed, clicked or scrolled in it, even with other apps in use: the
Passwords page changes both), as Windows locks or the computer sleeps, and as the browser
quits; locked, Firefox's storage holds nothing. Set to "always ask"
(the Passwords page), there are no such times: each use (a field filled, a sign-in
kept, an import) unlocks it for that alone, asking, and it's locked again a
second after, a garbage collection following for what was decrypted and
typed; only the Passwords page keeps it unlocked, and only while it's the
tab in front in the window in front.

## Protection

**Firefox's own**, set by our defaults (`branding/pref/firefox-branding.js`):

- Tracking protection: Firefox's own lists (trackers, social, email,
  cryptominers, fingerprinters) blocking everywhere, bounce trackers
  cleared, tracking parameters off addresses arriving from another site.
  Its daily purge of unused trackers' cookies spares the sites of a
  company you use (`privacy.purge_trackers.consider_entity_list`): a
  Google sign-in stays on YouTube, which is on those lists too.
  Its options are Settings > Ad blocking's tracking protection
  (`TrackingProtection.sys.mjs`, its defaults Balanced's, the
  `mosaic.tracking.*` prefs), which sets Firefox's prefs from them as the
  browser starts and as they change.
- Third-party cookies and storage kept apart per site (Total Cookie
  Protection), as Chrome keeps a partitioned cookie.
- HTTPS-Only: an http site opens only after our warning.
- Secure DNS over HTTPS with Cloudflare Security (or another, in Settings:
  `DnsProviders.sys.mjs`, 46 of them by what they block, or any by its
  address), the computer's own DNS also asked when the provider can't be
  reached, or says a name doesn't exist or can't answer for it (so one that
  blocks a domain by saying it doesn't exist or is at 0.0.0.0, as Cloudflare
  and Quad9 do, blocks fully only in strict mode; one that sends to a page of
  its own always does); or never (strict, in Settings), nothing loading then.
- Whether a certificate was revoked comes from Firefox's lists (CRLite),
  never asked of its issuer (OCSP is off): no one is told which sites are
  visited.
- Global Privacy Control. Not Do Not Track: sites ignore it and few
  browsers send it any more, so it only marked ours out.
- Fingerprinting protection in every window (below).
- WebRTC only on the computer's default network interface; no sign-in asked
  for by a frame or picture from another site; files on other computers
  (`\\server\share`) never opened; links never handed to Windows handlers
  that have been used to run code.
- Downloads kept out of Windows' recent files and Jump Lists; PDFs' own
  scripts not run; extensions only from the profile and the browser's own
  (not ones another program puts in Windows' folders or registry); an https
  address that doesn't answer not tried over plain http in the background;
  TLS only with safe renegotiation; no more than an origin sent to another
  site, a link followed to it too; nothing typed into a page's fields kept
  (Firefox's form history, unencrypted; addresses and cards come from the
  vault).
- Protected content (DRM) off until a site asks and the user allows it, in
  our prompt (`Drm.sys.mjs`; Settings: Play protected content): nothing
  downloaded from Google (Widevine) or Cisco (OpenH264) before.
- Nothing of the user's sent to Mozilla (telemetry, health reports, studies,
  crash reports), and nothing of its own offered: no Firefox account, Pocket,
  sponsored tiles or suggestions, add-on recommendations, AI chat or link
  previews, or promotions. No weather fetched for Firefox's own new tab page
  (still there, behind ours), no look-up of the user's country, no system
  add-on update checks, no push service (its lasting connection to Mozilla:
  a closed site's notifications). (Firefox still fetches its own lists from
  Mozilla's servers, the same for everyone: revoked certificates, blocked
  add-ons, its remote settings; and asks addons.mozilla.org for updates to
  installed extensions.)
- Each of our search engines' sites (Google, Bing, DuckDuckGo, Brave
  Search) is asked once, as a profile first starts, for its logo
  (`Engines.sys.mjs`: anonymously, no cookies or Referer; kept after), and
  the engine chosen for suggestions as the address bar's typed in (Settings:
  Search suggestions; never in a private tab).

**Ours:**

- **Shields** (`Shields.sys.mjs`), after Brave's, on every site unless put
  down for it from the site menu: ad and tracker requests blocked by
  Ghostery's engine with the lists that are on in Settings' catalogue
  (`ShieldsCatalogue.sys.mjs`: uBlock Origin's, AdGuard's, EasyList's and
  others', which the security level picks to start with), and any the user
  adds (fetched by the browser, each kept as it came, built into the engine
  in a worker; checked for new versions as often as the user chooses, from
  every 5 minutes to every 30 days, a day to start with, or only when the
  user asks; one that fails is tried again an hour later: a list is asked for only if it's
  changed since, by its ETag or date, and counts as new only if its filters
  have; one that can't be had stays as it was); the user's own filters in
  a small engine of their own, asked first, so theirs win (their `@@`
  exceptions too); cosmetic filtering and uBlock Origin's scriptlets in the
  page (the shields actors); the lists' `$csp` rules added to pages' answers,
  their `$removeparam` taken off addresses (one naming no request type off
  pages' alone, as AdGuard means it: Ghostery's engine would take it off
  everything a page fetches, and signed addresses then fail, Facebook's
  videos among them), what sites run to tell a person from a bot let
  through whatever the lists say (`BOT_CHECKS`: Akamai's sensor on the
  site's own address, DataDome's, PerimeterX's, its collector on the site's
  own address too; not the fraud checks that
  only fingerprint), and a page a `$document` filter
  says not to open stopped (our warning page, on from it for the session);
  tracking parameters taken off every address (our own list, site by site
  too); redirect trackers skipped (debouncing); and addresses on
  the local network (`nas`, `printer.local`, private addresses) left on http.
  The lists come from their publishers over https, unsigned (as every ad
  blocker takes them): one of ours that shrank by half or grew fourfold
  since last time isn't taken (unless it has come that size for three
  days: that's what it is now), and the scriptlets themselves (Ghostery's
  `resources.json`) are pinned by hash and kept; what a list can do is
  block, redirect to those, hide, and add `$csp` rules. "Trusted"
  scriptlets run only from uBlock Origin's own lists, as uBlock Origin has
  it: not from a list the user adds, nor their own filters. Each filter is
  checked as the engine will read it (a line that goes on with the next is
  joined first, and goes to the engine joined), which scriptlet a filter
  runs is asked of the engine's own parser, and a scriptlet's arguments are
  encoded so none can end the string it's put in. A private
  window's sites aren't kept among those whose page styles are shared with
  pages' processes. Procedural filters (`:has-text()`, `:upward()`,
  `:xpath()`, `:matches-css()`, `:matches-attr()`, `:matches-path()`, and
  `:remove()`...: as many as Ghostery's engine takes; not `:min-text-length()`
  or `:watch-attr()`) are found in the page by the shields actor, with
  Ghostery's matcher, as it changes (looking again at most every 200 ms,
  or ten times as long as the last look took, up to 2 s): what one picks
  out gets an attribute the page's styles hide, and loses it once it isn't
  picked out any more. `$popup` filters, which Ghostery's engine leaves
  out, go into an engine of their own (as `$other` filters, so a
  pop-up's opener counts for `$third-party`); a pop-up (a tab or window a
  page opened, or a link opened in a new tab, while still on the blank
  page it starts with) that one names is stopped and closed, and counted
  on the page that opened it. A filter naming pop-ups and other types
  (`$script,popup`) keeps the others; `~popup` is taken as everything.
  `$popunder` isn't done.
- **Phishing and malware protection** (`SafeBrowsing.sys.mjs`): the
  malware-filter lists, checked on the shields' requests, a known site stopped
  before it loads, with our warning page. And Google Safe Browsing's lists,
  unless turned off in Settings: Firefox's own Safe Browsing (v5), its lists of
  hash prefixes kept in the profile and fetched through our proxy
  (`mosaic-browser/proxy/safebrowsing`, a Cloudflare Worker), which adds the
  API key, so none is in the browser and Google sees the proxy, not the user. A
  page whose address matches a prefix is checked with the prefix alone
  (`hashes:search`); Firefox's real-time checks are off. Only the pages that go
  in the address bar (and where they redirect) are checked, as Google asks.
  Google's lists for downloads aren't given to an API key like ours, and a
  download is never asked about (firefox-branding.js). Firefox's blocked page
  becomes ours (`pages.mjs`: showClassified), its words hedged ("suspected",
  "may") and "Advisory provided by Google" linked to Google's advisory, as
  Google's terms ask, only for what Google's lists flagged (asked of the page's
  process: the matched provider). Going on anyway passes the site for the
  session, past both, in everyday tabs (`urlclassifier.skipHostnames`, set on
  Firefox's defaults so it's never written to the profile); in a sandbox or a
  private tab, for that sandbox alone, the page loaded past Google's lists that
  once. Google's lists are free for non-commercial use only: a Mosaic that made
  money would need Google's paid Web Risk.
- **Fingerprinting varied per site** (`actors/MosaicPageChild.sys.mjs`):
  Firefox varies canvas and WebGL pixels per site and session, as a page
  reads them as well as when it saves them as a picture (its quicker
  variation, which varies only the picture, is left out); we vary what it
  doesn't: audio (scaled by an inaudible hair), from Firefox's own key for
  the site, so it's made new as the site's data is cleared, and every day,
  as Firefox's is (where Firefox has none, from a key made new each
  session: `Shields.sys.mjs`). Processor cores are Firefox's own
  (reported as 4 or 8). So a site sees a different fingerprint from every
  other site, and in every session. Firefox's own fixes for sites its
  protection breaks (a list from Mozilla, fetched as Firefox fetches it)
  still apply: on a site on it, less is varied. Nothing is varied with
  fingerprinting protection off (Firefox's baseline protection, and its
  protection in private windows, off with it), nor where shields are down.
  Strict (`Settings.sys.mjs`: STRICT_FINGERPRINTING) leaves out the fixed
  answers Tor Browser gives, which hide a browser only among the many that
  give them: WebGL's maker and renderer are named as ordinary Firefox names
  them (a family of graphics cards, not "Mozilla"), and touch points are
  the real count collapsed to 0, 1 or 5, with touch events only where
  there's touch (not ten, on a desktop without a touch screen). Nor does
  it cut WebGL's limits to the least a graphics card has, or take WebCodecs
  away: neither Firefox nor Tor Browser does, and sites break. Nor does it
  make a real window look like a headless browser's, which bot checks
  challenge: the screen is the screen, not the window's size (in CSS too),
  the window's outside isn't its inside nor at the screen's corner, a
  pointer's place on the screen isn't its place in the page, the pixel
  ratio is the real one, timers are Firefox's, and there are voices to
  speak with.
- **Saved sandboxes aren't wiped, and aren't private.** One the user named
  to keep is a container like a sandbox's, under another name, and none of
  what follows is done to it: its pages are in history, its tabs in the
  session, what it loads cached as any tab's. What marks them apart is that
  name: what's wiped as the browser starts is what's named as a sandbox, or
  written down as one, and never what's named as kept
  (`Sandboxes.sys.mjs`: fromBefore). Deleted, it ends as a sandbox does.
- **Sandboxes** (`Sandboxes.sys.mjs`): a tab's sign-ins kept apart in a
  container of its own, its pages out of history and form history, its tabs out
  of the saved session (Firefox's session store, as it writes), what it loads
  cached in memory only, its site permissions apart
  (`permissions.isolateBy.userContext`), its fingerprint varied apart
  (Firefox's canvas and WebGL variation is keyed by container; ours is too),
  its downloads out of download history and off the list as it ends (a save the
  browser itself makes of its page too: Ctrl+S, the PDF viewer's button), and
  the "https only from now on" (HSTS) sites first asked for in it forgotten as
  it ends (Firefox keeps that for every container together, under the site it
  was visited under: forgotten by the same), its tabs' zoom their own, not kept
  for the site (`window/zoom.mjs`: isolateZoom); all of it wiped once its last
  tab closes (and once more ten seconds after, and as the browser next starts),
  or as the browser starts after a crash, before any page loads. Once it's
  ended nothing's asked for in it, and an answer still on its way isn't taken
  in (a page's last word as its tab closed: its cookies would be kept under the
  sandbox's number, after the wipe); and the key Firefox keeps for a site that
  used a camera or microphone in it (`enumerate_devices.txt`, with the site's
  address) is forgotten, with those of every site that first used one since.
  The tab's `<browser>` is marked `disableglobalhistory` as Firefox makes it,
  so its first page is out of history too (setting the page's context after the
  fact missed it).
- **Downloads held back** (`DownloadsList.sys.mjs`): kinds that can run code, a web page or picture a page downloaded
  by itself, and anything over plain http wait to be kept (not what "Save
  link as" saves, under the name and in the place the user gave: Firefox
  keeps only a download's .part file waiting, and deletes one saved
  straight under its name); one never kept is
  deleted at quit. Windows' Mark of the Web is Firefox's own.
- **Updates** (`Updates.sys.mjs`): an installed browser looks up the
  project's releases on GitHub (anonymously: the repository's own,
  Mosaic-Browser/mosaic-browser)
  30 seconds after it starts, telling of a newer one in a small popup
  (Settings > About: on unless turned off; off, it looks then only if the
  last look was a day ago), and once a day after; Check for updates there
  looks at once. A hotfix (the first two numbers this copy's, or the
  skipped version's: `Updates.hotfix`) has no popup, only the button at the
  strip's end (`ui/shell.js`: `renderUpdate`; not in a page's pop-up window),
  and a version skipped in the popup neither (`updateSkipped` in
  `mosaic.json`). It takes a release only if its `SHA256SUMS` is signed
  (Ed25519) by one of the keys built in (`SIGNERS`) and says
  that release's version, so someone who got into the GitHub account can't
  put out an update; then it downloads the installer into the profile and
  checks it against `SHA256SUMS` before it can be installed. The installer
  and the program aren't code-signed (a certificate) yet (`BUILDING.md`:
  Releasing, Signing keys).
- **Our own pages** (chrome://mosaic) run with the browser's own
  privileges, so what they show of sites (titles, addresses, names) goes in
  as text, never as HTML; HTML they put in with innerHTML is Firefox's to
  sanitize, as in its own pages (scripts, handlers, javascript: links and
  form controls taken out: controls are built with createElement), and
  their CSP allows only their own scripts.

## Settings

The settings page (`ui/pages/settings.html`) reads and changes everything
through `modules/Settings.sys.mjs`, and is told of every change, from
wherever it's made, so it never shows anything out of date. Its pages
(`<section>`s of `settings.html`): General (appearance, on startup, default
browser, address bar and search, toolbar), Tabs and panes (tabs, split
panes), Keyboard shortcuts, Sidebar, Custom panels, Privacy and security
(clearing browsing data, ads and trackers, security, secure DNS), Ad
blocking (the security level, the filter list catalogue, tracking
protection, the user's own filters), Site settings (on a site's page, the user's own filters that name it, each to remove: ui/pages/settings/sites.js filtersFor), Languages (display
language, spell check and its languages), Downloads, Gaming mode, AI agents,
New tab page, About
Mosaic Browser.

Where Firefox has a setting of its own, it's kept there, as a preference: the
theme, how it starts, secure DNS, always using https, where downloads go,
fingerprinting protection, spell check and its languages, the display language,
Google Safe Browsing, clearing on exit, protected content (DRM). A few of ours
are preferences too (`mosaic.tracking.*`, `mosaic.update.checkOnLaunch`); the
rest is in `mosaic.json`.

Fingerprinting protection is Standard by default (Firefox's own choice, plus
canvas and WebGL pixels varied as pages read them, the graphics card's maker
only, and audio's measurements the same everywhere) or Strict (everything
Firefox has, but what breaks sites most, anything that would make sites see
the same everywhere or the browser open at a rounded size, and what would
make a canvas's or WebGL's pictures different on every read rather than per
site), or Off (nothing varied, Firefox's baseline and private windows'
included). Strict is one exact value of Firefox's pref (`Settings.sys.mjs`:
`STRICT_FINGERPRINTING`): a release that changes it must also put right, as
the browser starts, a profile that has the value it had before, or that
profile reads as Standard.

## Keyboard shortcuts

| Keys | Command |
|---|---|
| Ctrl+T | New tab |
| Ctrl+N | New window |
| Ctrl+Shift+N | New private window |
| Ctrl+W, Ctrl+F4 | Close tab |
| Ctrl+Shift+T | Reopen closed tab (or window, if one closed since) |
| Ctrl+Tab, Ctrl+PageDown | Next tab |
| Ctrl+Shift+Tab, Ctrl+PageUp | Previous tab |
| Ctrl+L, Alt+D, F6 | Focus address bar |
| Ctrl+K, Ctrl+Shift+P | Command palette |
| Alt+Left, Alt+Right | Back, forward |
| F5, Ctrl+R | Reload |
| Ctrl+F5, Ctrl+Shift+R, Shift+F5 | Reload, bypassing the cache |
| Ctrl+1 to Ctrl+8, Ctrl+9 | The strip's first eight tabs, its last |
| Ctrl+F | Find in page |
| F3, Ctrl+G / Shift+F3, Ctrl+Shift+G | Find next / previous |
| Ctrl+Shift+F | Find in all open tabs |
| F4 / Shift+F4 | Next / previous match in all tabs (once something's been found) |
| Ctrl+= (Ctrl+Shift+=, Ctrl+Numpad +), Ctrl+- (Ctrl+Numpad -), Ctrl+0 (Ctrl+Numpad 0) | Zoom in, out, back to 100% |
| Ctrl+B | Sidebar |
| Ctrl+D | Bookmark this page |
| Ctrl+Shift+O | Bookmarks |
| Ctrl+H | History |
| Ctrl+J | Downloads |
| Ctrl+Shift+S | Screenshot |
| F9 | Reader view |
| Ctrl+U | Page source |
| Ctrl+Shift+A | Extensions |
| Ctrl+, | Settings |
| Ctrl+Shift+Delete | Clear browsing data |
| Alt+Shift+A | Answer a site's question |
| Ctrl+\ | Split pane right |
| Ctrl+Shift+\ | Split pane down |
| Ctrl+Shift+W | Close pane and its tabs |
| Ctrl+Shift+B | Keep pane bar visible |
| Ctrl+Alt+Arrows | Focus the pane to the left, right, above, below |
| F12, Ctrl+Shift+I | Developer tools |
| Ctrl+P | Print |
| Ctrl+Shift+Q | Exit |

Every command, with or without keys, is in the palette (Ctrl+K). They're
listed in `modules/core/commands.sys.mjs`; what each does, in
`window/commands.mjs`, where the shortcuts are made Firefox's own keys, in
place of Firefox's that clash. A few are reserved, so a page can't take
them (`RESERVED`: a new tab or window, closing a tab and opening it
again, the next tab and the one before, quitting, answering a site's
question, our keys for panes, and, by key (`RESERVED_KEYS`), Ctrl+Shift+P
for the palette and F6), as
Firefox's and Chrome's own for these are; the rest are the page's first,
as in any browser, so a site's own Ctrl+B, Ctrl+K or Ctrl+F works in it.

**Any of them can be changed** (Settings > Keyboard shortcuts): a command's
key chosen there takes the next keys pressed (every shortcut in the window
held off meanwhile, so they reach the page), Backspace or Delete takes it away, Add
gives it another, and one changed goes back to its own. Keys another
command has are asked about, then taken from it. Ctrl or Alt with a key, or
an F key alone; not those text fields and Windows use themselves (Ctrl+C,
Ctrl+V, moving by words, Alt+F4...: `whyNot` in `core/commands.sys.mjs`
says which and why). The user's keys are kept in our store (`shortcuts`:
only those changed) and put in place of the commands' own
(`setCustomKeys`); every window makes its keys again (`buildKeys`), any of
Firefox's own with the same keys switched off till they aren't ours. The
hints that show a command's keys (tooltips, menus, the palette) show the
user's.

## Writing code here

- **Modules** are `.sys.mjs`, loaded with `ChromeUtils.importESModule` from
  `chrome://mosaic/content/...`, Firefox's own with
  `XPCOMUtils.declareLazy` (lazily; in files whose types aren't checked yet,
  `ChromeUtils.defineESModuleGetters`). The window's parts are loaded
  into the window's own global (`{ global: "current" }`).
- **Firefox's newer names** (since 158): some of Firefox's modules are now at
  `moz-src:///browser/components/...` rather than `resource://`, and a
  node's window is `documentGlobal` (not `ownerGlobal`). Check an import
  resolves before relying on it.
- **Errors** go to the Browser Console with `console.error("Mosaic Browser: ...")`.
  Nothing we do should leave a window or page broken when it fails: catch,
  say so, and carry on.
- **Almost no patches.** Everything is done from outside Firefox's files, but
  for five small patches (four to its installer, one to its picture-in-picture:
  `patches/`). If something else truly can't be, a patch goes there too
  (`BUILDING.md`, Changing Firefox itself: how to make one), kept to a few
  lines.
- **Comments** say what something is and why, as the code around them does.
  Every file, class, function and method has a doc comment (`/** ... */`,
  as JSDoc and KDoc have them: what it is, then `@param` for each parameter
  with its type and `@returns` for what comes back; a file's starts with
  `@file`), so an editor shows it wherever the thing is used. In the
  installer's C#, `/// <summary>`, `<param>` and `<returns>`. Inside a
  function, and for a constant, a plain `//` comment. A table's entries
  (commands by id, settings by name) are explained by the table's own
  comment, not one each.
- **Types** are the doc comments', and `npm run types` holds the code to them
  in every module and view's script, each starting with `// @ts-check`
  (`BUILDING.md`, Types).
- **Line endings** are LF everywhere (`.gitattributes`).
- **Testing**: the repository's `npm test` (`BUILDING.md` says what it goes
  through, and how to add a check); `window.pbShell` is a window's Shell, for
  the tests and for `scripts/drive.js`.
- **Branding**: change `tools/logo.png` and `tools/logo.ico`, then run
  `powershell -File tools\branding.ps1` to make `branding/` again.

## License

Mosaic Browser's code is under the Mozilla Public License 2.0
([`LICENSE`](LICENSE)), as Firefox is. Files here that came from Firefox's
own tree (in `branding/`, and what the patches change) keep their MPL 2.0
notices.

What's in `browser/content/modules/vendor/` is others' code, unchanged, each
under its own license:

| What | Version | License |
|---|---|---|
| [@ghostery/adblocker](https://github.com/ghostery/adblocker), with @ghostery/adblocker-extended-selectors and @remusao's guess-url-type, small, smaz, smaz-compress, smaz-decompress and trie (in `ghostery.sys.mjs`) | 2.20.7 | MPL 2.0 (`LICENSE`) |
| [tldts](https://github.com/remusao/tldts) (tldts-experimental and tldts-core, in `ghostery.sys.mjs`) | 7.6.10 | MIT (`tldts-LICENSE`) |
| [hash-wasm](https://github.com/Daninet/hash-wasm)'s Argon2 (`argon2.umd.min.js`) | 4.13.0 | MIT (`hash-wasm-LICENSE`) |
| [zxcvbn-ts](https://github.com/zxcvbn-ts/zxcvbn) (`zxcvbn-*.js`: core 4.3.0, common 4.2.0, English 4.1.2) | 4.3.0 | MIT (`zxcvbn-LICENSE`); its word lists' sources in `zxcvbn-common-NOTICE.md` (Mark Burnett's passwords, public domain; EFF's diceware list, CC BY 4.0) and `zxcvbn-en-NOTICE.md` (OpenSubtitles via OPUS, ODC-BY) |

And in `browser/content/ui/vendor/`, for Settings' code editor:

| What | Version | License |
|---|---|---|
| [CodeMirror](https://codemirror.net) (codemirror, @codemirror/view, state, commands, language, autocomplete, search, lint, lang-html, lang-css, lang-javascript; @lezer/common, lr, highlight, html, css, javascript; style-mod, w3c-keyname, crelt and @marijn/find-cluster-break: all Marijn Haverbeke's, in `codemirror.js`) | 6.0.2 (view 6.44.5) | MIT (`codemirror-LICENSE`) |

Packaged, Mosaic Browser is Firefox itself: Mozilla's, under the MPL 2.0, its
source at github.com/mozilla-firefox/firefox.
