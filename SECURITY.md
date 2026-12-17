# Security

## Reporting a vulnerability

Please report it privately, not in a public issue:
**[Report a vulnerability](https://github.com/Mosaic-Browser/mosaic-browser/security/advisories/new)**
(this repository's Security tab; it needs a GitHub account). Only the
maintainer and you can see the report until it's published.

It helps to say:

- what someone could do with it, and what they'd need first (a web page you
  open, a file you're given, another program on the computer)
- the steps to see it happen, with a page or file that shows it if you have one
- the version, as Settings > About has it (ours, and Firefox's)

Please leave real passwords, vault files and recovery keys out of it. A
profile made for the purpose does as well.

Once there's a fix, it goes out in a release, and the report can be published
as an advisory, with your name if you'd like it there.

## What's covered

- Mosaic Browser itself: the vault and sync of its passwords, Shields, private
  and Tor tabs, how Tor and the torrents' service are confined, the installer,
  and how updates are checked
- The Safe Browsing proxy (`proxy/safebrowsing/`)
- This repository's workflows and scripts

**In Firefox itself** (it happens in Firefox of the same version too): report it
to Mozilla, at <https://www.mozilla.org/security/>. **In Tor or Transmission**:
to their own projects. If you aren't sure whose it is, report it here.

## Which versions get fixes

The latest release only. An installed copy finds it when it starts, or at
once: Settings > About > Check for updates.

## Known already

What the browser doesn't protect against is written down, and isn't a
vulnerability by itself:
[Known limits](https://mosaic-browser.github.io/mosaic-browser/reference/known-limits),
and for passwords,
[How it's protected](https://mosaic-browser.github.io/mosaic-browser/passwords/how-its-protected).
