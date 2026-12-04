# The warning page (a dangerous site, one without https, one a filter list
# stops) and the error page (ui/pages/blocked.*, error.*).

## The warning page (ui/pages/blocked.*). $site: the site's name (its
## host, in bold), put in its place in the sentence.

warnings-blocked-details = Details
warnings-blocked-back = Go back to safety
warnings-blocked-stopped = { -brand-name } stopped it from opening.
# $proceed: the button to go on (warnings-blocked-proceed-...), in its
# place in the sentence.
warnings-blocked-proceed-sentence = If you understand the risk, you can { $proceed } anyway.
warnings-blocked-proceed = go on to this site
warnings-blocked-again = It won't be stopped again until you close the browser.
warnings-blocked-source = From lists of known phishing and malware sites (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). They can be wrong.

warnings-blocked-phishing-tab = Dangerous site
warnings-blocked-phishing-title = Dangerous site ahead
warnings-blocked-phishing-summary = { $site } is known for phishing: it may pretend to be a site you trust, to trick you into giving away passwords, card details or other personal information.
warnings-blocked-phishing-explain = Sites like this can look exactly like the real one. Don’t type anything into it.

warnings-blocked-malware-tab = Malware site
warnings-blocked-malware-title = This site may harm your computer
warnings-blocked-malware-summary = { $site } is known for spreading malware: software that can steal your information, lock your files or take over your computer.
warnings-blocked-malware-explain = Just visiting it, or opening something it gives you, can be enough.

warnings-blocked-http-tab = Not secure
warnings-blocked-http-title = This site doesn’t offer a secure connection
warnings-blocked-http-summary = { $site } can only be opened over http here: what you send it and what it shows you could be read or changed by others on the network you’re on.
warnings-blocked-http-stopped = { -brand-name } always uses secure connections, unless you turn that off in Settings.
warnings-blocked-http-back = Go back
warnings-blocked-http-explain = Don’t enter passwords, card details or anything private on it.
warnings-blocked-http-proceed = go on to this site over http
warnings-blocked-http-again = You won’t be asked about it again until you close the browser.

warnings-blocked-listed-tab = Blocked page
warnings-blocked-listed-title = This page is blocked by your filter lists
warnings-blocked-listed-summary = { $site } is on a filter list as a site not to open: one known for scams, malware or other harm, or that’s nothing but ads and tracking.
warnings-blocked-listed-explain = Filter lists can be wrong. Going on opens it this once, and its site’s pages until you close the browser.
warnings-blocked-listed-proceed = go on to this page
warnings-blocked-listed-source = From the ad blocker’s filter lists (Settings > Ad blocking), or a filter of your own.

## A site on Google Safe Browsing's lists (or the browser's own, rarely):
## what they suspect, so worded that way, as Google's terms ask. Each
## summary: $site, the site's name (example.com); $source, whose lists
## flag it: google (Google Safe Browsing) or browser (its own list).
## "Advisory provided by Google" is the link to Google's advisory that
## Google's terms ask for.

warnings-blocked-suspected-phishing-tab = Suspected phishing
warnings-blocked-suspected-phishing-title = Suspected phishing site ahead
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing flags { $site } as a likely phishing site: one that may pretend to be a site you trust, to trick you into giving away passwords, card details or other personal information.
       *[browser] The browser’s built-in list flags { $site } as a likely phishing site: one that may pretend to be a site you trust, to trick you into giving away passwords, card details or other personal information.
    }
warnings-blocked-suspected-malware-tab = Possible malware
warnings-blocked-suspected-malware-title = This site may harm your computer
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing flags { $site } as possibly spreading malware: software that can steal your information, lock your files or take over your computer.
       *[browser] The browser’s built-in list flags { $site } as possibly spreading malware: software that can steal your information, lock your files or take over your computer.
    }
warnings-blocked-suspected-unwanted-tab = Unwanted software
warnings-blocked-suspected-unwanted-title = This site may try to install unwanted software
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing flags { $site } as possibly offering programs that change your browser or computer without asking, or that are hard to get rid of.
       *[browser] The browser’s built-in list flags { $site } as possibly offering programs that change your browser or computer without asking, or that are hard to get rid of.
    }
warnings-blocked-suspected-unwanted-explain = They often come disguised as something useful: an update, a video player, a download manager.
warnings-blocked-suspected-harmful-tab = Harmful apps
warnings-blocked-suspected-harmful-title = This site may offer harmful apps
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing flags { $site } as possibly offering apps that can steal your information, track you or run up charges.
       *[browser] The browser’s built-in list flags { $site } as possibly offering apps that can steal your information, track you or run up charges.
    }
warnings-blocked-suspected-harmful-explain = Don’t install anything it offers.
warnings-blocked-google-source = From Google Safe Browsing. Google can’t promise its information is complete and error-free: safe sites are sometimes flagged by mistake.
warnings-blocked-browser-source = From the browser’s built-in safe browsing list. It can be wrong.
warnings-blocked-advisory = Advisory provided by Google

## The error page (ui/pages/error.*): a page that couldn't be loaded,
## or whose process died; or an onion site in a tab without Tor.

warnings-error-title = Can't open this page
warnings-error-retry = Try again
# Under the title: what's likely wrong, and what to do. The error's code
# (Chromium's, as ERR_NAME_NOT_RESOLVED) is shown under it.
warnings-error-dns = The site’s address couldn’t be found. Check it’s typed right, or try again in a moment.
warnings-error-offline = You seem to be offline. Check your connection, then try again.
warnings-error-connection = The site refused the connection, or cut it off. It may be down for now.
warnings-error-timeout = The site took too long to answer. It may be busy, or your connection slow.
warnings-error-redirects = The site keeps sending the browser somewhere else and never gets there. Clearing its cookies may help.
warnings-error-proxy = The proxy server isn’t answering. Check your proxy settings, then try again.
warnings-error-secure = A secure connection to the site couldn’t be made.
warnings-error-certificate = The site’s security certificate can’t be trusted, so the page wasn’t opened, to keep your connection safe.
warnings-error-other = Something went wrong while loading it. Try again in a moment.

warnings-crashed-title = This page crashed
warnings-crashed-reload = Reload
warnings-crashed-oom = It ran out of memory.
warnings-crashed-killed = Its process was stopped, by Windows or another program.
warnings-crashed-memory-eviction = Windows needed its memory back.
warnings-crashed-launch-failed = Its process couldn’t be started.
warnings-crashed-integrity-failure = Its process failed a check of its own code.
warnings-crashed-other = Something went wrong while showing it.

warnings-onion-title = This is an onion site
warnings-onion-why = Onion sites can be reached only through Tor. Open it in a private tab with Tor, which goes through Tor.
warnings-onion-open = Open in a private tab with Tor
