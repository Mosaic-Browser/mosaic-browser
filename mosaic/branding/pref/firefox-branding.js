/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * @file
 * Our defaults for Firefox's own settings. This file is Firefox's branding
 * prefs file, which is read after firefox.js (and so wins over it); a
 * user's own choices win over both.
 */

// ---- Branding ----------------------------------------------------------
pref("startup.homepage_override_url", "");
pref("startup.homepage_welcome_url", "");
pref("startup.homepage_welcome_url.additional", "");
pref("browser.startup.homepage_override.mstone", "ignore");
// Updates: Firefox's updater isn't built (build/mozconfig.common); ours
// (modules/Updates.sys.mjs) looks up the project's releases this often.
// And Mosaic Browser's own version (Settings > About shows it, with Firefox's),
// which its releases are tagged with: v0.1b. Raised for each release
// (0.1b, 0.1, 0.2b...: a letter after it, a beta or the like, comes before
// the same without one).
pref("app.update.interval", 86400); // 24 hours
pref("mosaic.update.checkOnLaunch", true); // (and soon after every launch, a newer one told of in a popup: Settings > About)
pref("app.update.url.manual", "https://github.com/Mosaic-Browser/mosaic-browser/releases");
pref("app.update.url.details", "https://github.com/Mosaic-Browser/mosaic-browser/releases");
pref("mosaic.version", "0.8.15");

// ---- Starting up -------------------------------------------------------
// Continue where you left off (Settings > On startup), each tab asleep until
// it's shown.
pref("browser.startup.page", 3);
pref("browser.sessionstore.restore_on_demand", true);
// After the browser was closed without its session being written (a crash,
// Windows restarting): the same as any start (a new tab page, if that's
// chosen; the tabs if they're to come back), never Firefox's "Sorry. We're
// having trouble getting your pages back." page in their place.
pref("browser.sessionstore.resume_from_crash", false);
pref("browser.shell.checkDefaultBrowser", false);
pref("browser.aboutwelcome.enabled", false);
// The interface in Windows' language (Settings > Languages: "Same as
// Windows"), unless another's chosen: "" is Windows' languages; not set at
// all, Firefox would show English (modules/L10n.sys.mjs).
pref("intl.locale.requested", "");
// Addresses and cards (modules/Autofill.sys.mjs: kept in our vault): filled
// in every country, not only Firefox's few; Firefox's own database never
// used for them (nor passports, which would go there, unencrypted).
pref("extensions.formautofill.addresses.supported", "on");
pref("extensions.formautofill.creditCards.supported", "on");
pref("extensions.formautofill.addresses.storage.rust.enabled", false);
pref("extensions.formautofill.addresses.storage.rust.runMigrationTest", false);
pref("extensions.formautofill.creditCards.storage.rust.enabled", false);
pref("extensions.formautofill.creditCards.storage.rust.runMigrationTest", false);
pref("extensions.formautofill.passports.supported", "off");
// Sign-ins aren't filled in on their own (as a page loads, or once the
// vault's unlocked for a field): clicking a sign-in field lists the site's,
// and the one picked is filled. Passwords > Saving and filling turns
// filling on their own back on (modules/Passwords.sys.mjs: filling).
pref("signon.autofillForms", false);
pref("browser.tabs.warnOnClose", false);
// Our new tab page isn't loaded ahead in a hidden tab, as Firefox's is.
pref("browser.newtab.preload", false);
// A window shows once ours is drawn (window/shell.mjs: showWhenReady), not
// Firefox's stand-ins before it: its skeleton of its own bars, drawn before
// anything's loaded (this is read on the launch after it's changed), and
// its early blank window.
pref("browser.startup.preXulSkeletonUI", false);
pref("browser.startup.blankWindow", false);
// No "Mosaic Browser Private Browsing" in the Start menu: Firefox makes one
// as it starts (StartupOSIntegration), unless it's made one before, for
// Mozilla's private_browsing.exe, which we don't ship (patches/
// browser-installer-package-manifest.in.patch). One made before 0.5 goes
// (Mosaic.sys.mjs: removePrivateBrowsingShortcut).
pref("browser.privacySegmentation.createdShortcut", true);

// ---- The window --------------------------------------------------------
// Windows' acrylic behind the window, showing through our tab strip's tint.
pref("widget.windows.mica", true);
pref("widget.windows.mica.toplevel-backdrop", 2);
// Firefox's own bars are hidden under ours (window.css): no menu bar on Alt,
// no bookmarks bar, no Firefox View, no sidebar.
pref("ui.key.menuAccessKeyFocuses", false);
pref("browser.toolbars.bookmarks.visibility", "never");
pref("browser.tabs.firefox-view", false);
pref("sidebar.revamp", false);
pref("sidebar.verticalTabs", false);
// Find in page: every match pale yellow with "Highlight all" on, the one
// picked orange (Firefox's own are magenta and green), dark text on both.
pref("ui.textHighlightBackground", "#ffe46b");
pref("ui.textHighlightForeground", "#1f1f1f");
pref("ui.textSelectAttentionBackground", "#ff9632");
pref("ui.textSelectAttentionForeground", "#1f1f1f");
// Our downloads button and list, not Firefox's panel opening by itself.
pref("browser.download.alwaysOpenPanel", false);
// Zoom by Chrome's steps, 25% to 500%, kept per site.
pref("toolkit.zoomManager.zoomValues", ".25,.33,.5,.67,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3,4,5");
pref("zoom.minPercent", 25);
pref("zoom.maxPercent", 500);
pref("browser.zoom.siteSpecific", true);

// ---- Privacy and security ----------------------------------------------
// Always use secure connections: an http site is opened only after a
// warning (HTTPS-Only mode).
pref("dom.security.https_only_mode", true);
// Secure DNS with Cloudflare Security (Settings > Privacy and security;
// DnsProviders.sys.mjs has it as the default too), the computer's own DNS
// asked too (mode 2) when it can't be reached, and also for a name it says
// doesn't exist, or has no answer for (a typo, a local name, and a domain it
// blocks: its 0.0.0.0 is a local address, which Firefox doesn't take from a
// provider), as Firefox has no way to stop that in this mode. With none at
// all (mode 3, Settings' strict choice) a public Wi-Fi's sign-in page, or a
// network that blocks the provider, leaves nothing loading. Its own address
// is looked up without the computer's DNS.
pref("network.trr.mode", 2);
pref("network.trr.uri", "https://security.cloudflare-dns.com/dns-query");
pref("network.trr.custom_uri", "https://security.cloudflare-dns.com/dns-query");
pref("network.trr.default_provider_uri", "https://security.cloudflare-dns.com/dns-query");
pref("network.trr.bootstrapAddr", "1.1.1.2");
pref("doh-rollout.disable-heuristics", true);
// Third-party cookies can't follow you from site to site, as in the other
// editions: a site embedded in another keeps its cookies and storage for
// that one only (Firefox's Total Cookie Protection), as Chrome keeps a
// partitioned cookie; refusing them outright as well broke embedded
// players, payment forms and the like that work there.
pref("network.cookie.cookieBehavior", 5);
pref("network.cookie.cookieBehavior.pbmode", 5);
// Trackers blocked everywhere (Firefox's lists, as its Strict setting has
// them), tracking parameters taken off addresses on the way in from another
// site (Firefox's own list; the shields take Brave's off every address:
// Shields.sys.mjs), bounce trackers cleared.
pref("privacy.trackingprotection.enabled", true);
pref("privacy.trackingprotection.socialtracking.enabled", true);
pref("privacy.trackingprotection.emailtracking.enabled", true);
pref("privacy.query_stripping.enabled", true);
pref("privacy.query_stripping.enabled.pbmode", true);
pref("privacy.bounceTrackingProtection.mode", 1);
// Firefox's daily tracker purge (PurgeTrackerService: the cookies and storage
// of every site on its tracker lists that the user hasn't used in 45 days,
// deleted while the browser's idle) spares the sites of a company one of
// whose sites is used. Signing in to Google leaves its sign-in on
// youtube.com and the country's Google (google.ge, say), both on those
// lists: without this, the purge deleted it there within the day, and
// YouTube's own way back in through Google is refused (its request is kept
// apart, without Google's cookies), so it stayed signed out. The company's
// own trackers keep their cookies too (doubleclick.net with Google's),
// kept apart per site as every third party's are, and blocked by the
// shields.
pref("privacy.purge_trackers.consider_entity_list", true);
// Sites are told not to sell or share what they learn (Global Privacy Control).
// Not Do Not Track: sites ignore it, and few browsers send it any more (not
// Brave, nor Tor Browser), so it only marked ours out
// (TrackingProtection.sys.mjs keeps it off).
pref("privacy.globalprivacycontrol.enabled", true);
pref("privacy.globalprivacycontrol.functionality.enabled", true);
// Tracking protection's options (modules/TrackingProtection.sys.mjs), which
// set the prefs above and others to suit: Balanced's, the security level's
// (cookies' lifetimes in minutes, used once they're turned on).
pref("mosaic.tracking.enabled", true);
pref("mosaic.tracking.blockTrackers", true);
pref("mosaic.tracking.stripParams", true);
pref("mosaic.tracking.hideSearchQueries", true);
pref("mosaic.tracking.askNotToTrack", true);
pref("mosaic.tracking.thirdPartyCookies", false);
pref("mosaic.tracking.thirdPartyMinutes", 2880);
pref("mosaic.tracking.firstPartyCookies", false);
pref("mosaic.tracking.firstPartyMinutes", 4320);
pref("mosaic.tracking.webrtc", false);
pref("mosaic.tracking.hideReferrer", false);
// What a site's allowed (camera, location, notifications...) is kept apart
// in a sandbox (modules/Sandboxes.sys.mjs), as its sign-ins are, and goes
// with it.
pref("permissions.isolateBy.userContext", true);
// Extensions kept out of the sandboxes they aren't allowed in (private
// tabs, Tor tabs, sandboxes: each extension's choice, Extensions.sys.mjs):
// Firefox's own container isolation, each one's list of them kept by us.
// (From the start: an extension takes it as it starts.)
pref("extensions.userContextIsolation.enabled", true);
// Fingerprinting: Firefox's protection, in every window: its own choice
// (canvases varied per site and session, fonts, processor cores...), and
// WebGL's pixels varied, the graphics card's maker only, and what audio
// can measure of the computer the same everywhere; a canvas's pixels varied
// as a page reads them, not only as it saves them as a picture (Firefox's
// quicker variation, which would take the place of that). (Settings' Standard;
// Strict is more: Settings.sys.mjs.) No site excepted by us: Google's bot
// check (Meet) gets through Firefox's own variation, as its Strict setting
// has it. Firefox's own fixes for sites its protection breaks (a list from
// Mozilla, fetched as Firefox fetches it) still apply: on a site on it, less
// is varied.
pref("privacy.fingerprintingProtection", true);
pref("privacy.fingerprintingProtection.overrides", "+AudioContext,+WebGLRandomization,+WebGLVendorSanitize,-EfficientCanvasRandomization");
// Whether a site's certificate was revoked: from Firefox's lists (CRLite,
// fetched whole, nothing asked about any site), never asked of the
// certificate's issuer (OCSP), which would be told which sites are
// visited, and from outside Tor for a Tor tab's.
pref("security.OCSP.enabled", 0);
// A certificate from an issuer Firefox doesn't know: its error page asks
// Mozilla's server whether something on this computer is in the way (as
// the browser, so outside Tor for a Tor tab's). Our own page is put in its
// place; and nothing in the way is ever trusted without the user's say.
pref("security.certerrors.mitm.priming.enabled", false);
pref("security.certerrors.mitm.auto_enable_enterprise_roots", false);
// A link from another app opens in the everyday container (or the window's
// own, window/shell/sandboxes.mjs: takeExternalLinks), never in one Firefox guesses
// from the tabs open on its site, which could be a private or Tor tab's.
pref("browser.link.force_default_user_context_id_for_external_opens", true);
// Nothing about a download (its address, its file's hash and size) is sent
// to Google to ask about it: Firefox does that for a program it has no
// verdict on, even in a build without Google's key (as ours is).
pref("browser.safebrowsing.downloads.remote.enabled", false);
// Google Safe Browsing (SafeBrowsing.sys.mjs; Settings can turn it off):
// Firefox's own, its lists fetched through our proxy
// (mosaic-browser/proxy/safebrowsing), which adds the API key, so none
// is in the browser and Google sees the proxy, not who's asking. The lists
// kept here alone, never Firefox's real-time checks (a hash of every page
// asked about, in its Nightly builds).
pref("browser.safebrowsing.provider.google5.updateURL", "https://mosaic-safebrowsing.mosaic-browser.workers.dev/v5/hashLists:batchGet?");
pref("browser.safebrowsing.provider.google5.gethashURL", "https://mosaic-safebrowsing.mosaic-browser.workers.dev/v5/hashes:search?");
pref("browser.safebrowsing.provider.google5.excludeFromGoogleSafeBrowsingKeyCheck", true);
pref("browser.safebrowsing.realTime.enabled", false);
pref("browser.safebrowsing.globalCache.enabled", false);
// Google's phishing list by the name the compiled code knows it by: an
// artifact build's C++ is Mozilla's official build's, which maps only
// goog-phish-proto to it (v5's se-4b), not googpub-phish-proto, the name an
// unofficial build's prefs give it (so it was never asked for).
pref("urlclassifier.phishTable", "goog-phish-proto,moztest-phish-simple");
// Google's lists for downloads (addresses of malware downloads, downloads
// known to be safe) aren't given to an API key like ours: asked for, they'd
// fail the whole update (404). Downloads from an address on its malware
// lists are stopped as any page from there is.
pref("urlclassifier.downloadBlockTable", "");
pref("urlclassifier.downloadAllowTable", "");
// WebRTC: only the network interface the computer uses by default; and a
// page that came through a proxy (a Tor tab's, through Tor) only through
// that, never round it, saying where the computer is.
pref("media.peerconnection.ice.default_address_only", true);
pref("media.peerconnection.ice.proxy_only_if_behind_proxy", true);
// A request whose proxy fails (Tor's, for a Tor tab) fails: never sent
// straight out instead (Firefox does that for some of its own requests).
pref("network.proxy.failover_direct", false);
// An onion site's pages count as secure (reached only through Tor,
// encrypted all the way), http or not, as in Tor Browser: what a page can
// do only when it's secure, they can.
pref("dom.securecontext.allowlist_onions", true);

// A frame or picture from another site can't ask for a username and
// password (it could pass itself off as the page's own sign-in), as in
// Chrome.
pref("network.auth.subresource-http-auth-allow", 1);
// Files on another computer (file://server/share/..., \\server\share) are
// never opened: Windows would sign in to that
// server and hand it the user's password hash (NTLM). (Firefox keeps away
// from such paths altogether with it: a downloads folder on a network share
// is one too. A share given a drive letter isn't one.)
pref("network.file.disable_unc_paths", true);
// Links never handed to another app: Firefox's
// own list (all.js), and these Windows handlers that have been used to run
// code from a link.
pref("network.protocol-handler.external.mhtml", false);
pref("network.protocol-handler.external.mk", false);
pref("network.protocol-handler.external.its", false);
pref("network.protocol-handler.external.ms-its", false);
pref("network.protocol-handler.external.ms-officecmd", false);
pref("network.protocol-handler.external.ms-appinstaller", false);
pref("network.protocol-handler.external.ldap", false);
pref("network.protocol-handler.external.nntp", false);
// Downloads aren't added to Windows' recent files and Jump Lists: Firefox
// leaves out a private window's only, and a private tab's, a sandbox's, or
// one with Tor's would be there.
pref("browser.download.manager.addToRecentDocs", false);
// A PDF's own scripts don't run in Firefox's PDF viewer.
pref("pdfjs.enableScripting", false);
// Extensions only from the profile (what the user installs here) and the
// browser's own: not ones another program puts in Windows' folders or
// registry for every Firefox, which Firefox would load with only a notice
// in its own menu, which our window doesn't show.
pref("extensions.enabledScopes", 5);
// HTTPS-Only: an https address that doesn't answer isn't tried over plain
// http in the background (which would say, in the clear, where the user's
// going); its warning page comes as before.
pref("dom.security.https_only_mode_send_http_background_request", false);
// A server that can't renegotiate TLS safely isn't connected to.
pref("security.ssl.require_safe_negotiation", true);
// A site sends another no more of its address than its origin, even as a
// link to it is followed (Firefox's Strict does that in private windows
// only, which our private tabs aren't).
pref("network.http.referer.disallowCrossSiteRelaxingDefault.top_navigation", true);
// Nothing typed into a page's fields is kept to be offered again (Firefox's
// form history: unencrypted on disk, names, addresses, emails, phone
// numbers, searches). Addresses and cards are offered from the vault
// (modules/Autofill.sys.mjs).
pref("browser.formfill.enable", false);
// Protected content (DRM: Netflix, Disney+, Spotify...) off until a site
// asks for it and the user says so (modules/Drm.sys.mjs; Settings: Play
// protected content): nothing downloaded from Google (Widevine) or Cisco
// (OpenH264, for some video calls) before, nor asked of Mozilla's update
// server for them each day.
pref("media.eme.enabled", false);
pref("media.gmp-widevinecdm.enabled", false);
pref("media.gmp-gmpopenh264.enabled", false);
pref("media.gmp-manager.updateEnabled", false);
// Mozilla's sites don't drive the browser's tours (UITour); their
// permission to is taken away as it starts (Mosaic.sys.mjs:
// forgetMozillaHooks).
pref("browser.uitour.enabled", false);
// Windows' text services (an input method, say) aren't told the address of
// the page typed into: for a private or Tor tab, a container to Windows,
// Firefox would tell them.
pref("intl.tsf.expose_url.allowed", false);
// The Browser Console's command line (with the browser's own rights, over
// every password and file) and debugging the browser from outside, off, as
// in Firefox's releases: a page that talks someone into pasting in a
// snippet gets nowhere. Locked (as about:config can't turn them on), so
// developer tools don't open on our own pages either (the new tab page,
// Settings, Passwords: the browser's own rights): Firefox refuses them a
// tab's toolbox only while this one's locked off. (To debug the browser
// itself, the Browser Toolbox, a build of one's own changes these two.)
pref("devtools.chrome.enabled", false, locked);
pref("devtools.debugger.remote-enabled", false, locked);

// ---- Nothing sent to Mozilla, nothing of its own offered ---------------
pref("identity.fxaccounts.enabled", false);
// No Firefox Relay (email masks, offered in sign-up forms): it works
// through a Firefox account and Mozilla's servers. Not offered at all ("":
// unavailable, not merely turned down). (Settings.sys.mjs clears what a
// profile had of it.)
pref("signon.firefoxRelay.feature", "");
pref("datareporting.healthreport.uploadEnabled", false);
pref("datareporting.policy.dataSubmissionEnabled", false);
pref("datareporting.usage.uploadEnabled", false);
pref("toolkit.telemetry.enabled", false);
pref("toolkit.telemetry.unified", false);
pref("toolkit.telemetry.archive.enabled", false);
pref("toolkit.telemetry.reportingpolicy.firstRun", false);
pref("app.shield.optoutstudies.enabled", false);
pref("app.normandy.enabled", false);
// Nor Mozilla's rollouts (Nimbus: features and prefs changed from afar, for
// Firefox's release, which would change ours).
pref("nimbus.rollouts.enabled", false);
pref("browser.discovery.enabled", false);
pref("browser.crashReports.unsubmittedCheck.autoSubmit2", false);
pref("extensions.pocket.enabled", false);
pref("extensions.getAddons.showPane", false);
pref("extensions.htmlaboutaddons.recommendations.enabled", false);
pref("browser.ml.chat.enabled", false);
pref("browser.urlbar.quicksuggest.enabled", false);
pref("browser.urlbar.suggest.quicksuggest.sponsored", false);
pref("browser.topsites.contile.enabled", false);
pref("browser.newtabpage.activity-stream.showSponsored", false);
pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);
pref("browser.newtabpage.activity-stream.feeds.section.topstories", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features", false);
pref("browser.preferences.moreFromMozilla", false);
pref("browser.vpn_promo.enabled", false);
pref("browser.promo.focus.enabled", false);
// No offer, in a sign-in form, to import passwords from another browser on
// the computer (Edge, Chrome...): importing is for the user to start.
// (Settings.sys.mjs clears what a profile had counted down to.)
pref("signon.suggestImportCount", 0);
// Firefox's own new tab page still starts (ours is in its place), and would
// fetch a weather forecast from Mozilla's servers. Nor is the user's country
// looked up from Mozilla's (region: for Firefox's search engines and that
// weather; ours need none), nor Firefox's system add-ons' updates asked of
// Mozilla's update server each day (with the version, and Windows').
pref("browser.newtabpage.activity-stream.feeds.weatherfeed", false);
pref("browser.newtabpage.activity-stream.showWeather", false);
pref("browser.newtabpage.activity-stream.widgets.weather.enabled", false);
pref("browser.region.update.enabled", false);
pref("browser.region.network.url", "");
pref("extensions.systemAddon.update.enabled", false);
// No push service: its connection to Mozilla's (from every start, with an
// ID that lasts) is what brings a site's notifications while its tab is
// closed. A site open in a tab notifies as before.
pref("dom.push.enabled", false);
pref("dom.push.connection.enabled", false);
// No AI previews of links (Firefox's, with models fetched from Mozilla).
pref("browser.ml.linkPreview.enabled", false);
// No speech recognition for pages (Firefox 160's SpeechRecognition): its
// models (141 MB, or 785 MB for languages other than English) are fetched
// from Mozilla's model hub by the browser itself, not the page, so not
// through a Tor tab's Tor; and a page asking whether it's there, with no
// click, has the browser ask the hub. Not offered to pages at all, and
// Firefox's own switch for it off too.
pref("media.webspeech.recognition.enable", false);
pref("browser.ai.control.speechRecognition", "blocked");

// ---- Speed ---------------------------------------------------------------
// Firefox's own new tab page (ours is in its place) starts only the two
// feeds it can't do without, not its thirty (its top sites ranked and kept
// fresh, highlights, stories, its ads client, widgets...): their timers and
// queries for a page that's never shown. (The switch Firefox's tests use.)
pref("browser.newtabpage.activity-stream.testing.shouldInitializeFeeds", false);
// How long each page is looked at, scrolled and typed in isn't recorded
// (for Firefox's own history views, which ours aren't): less work in every
// page, and fewer writes to the history database.
pref("browser.places.interactions.enabled", false);
// A busy page's requests aren't held back to pace them (Firefox paces them
// mostly for its trackers, which the shields block): its parts come at once.
pref("network.http.pacing.requests.enabled", false);

// ---- What our interface does in place of Firefox's ---------------------
// Blocked pop-ups are offered from our address bar, not Firefox's bar.
pref("privacy.popups.showBrowserMessage", false);
// Our splits, not Firefox's own split view.
pref("browser.tabs.splitView.enabled", false);
// Firefox's tab hover cards: ours.
pref("browser.tabs.hoverPreview.enabled", false);
// The new tab page and home are ours.
pref("browser.startup.homepage", "chrome://mosaic/content/ui/pages/newtab.html");
// A site's SVG icon drawn in a content process, not the browser's (Firefox's
// default today; kept so, should it change): Confine.sys.mjs, Decoder.sys.mjs.
pref("browser.tabs.remoteSVGIconDecoding", true);
