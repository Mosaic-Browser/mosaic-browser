---
description: How to check a downloaded Mosaic Browser installer, or its package for Linux, against its checksum, and the checksum's signature against the project's public keys.
---

# Checking the download

The installer isn't code-signed, so Windows can't tell you whose it is. Two checks can: its **checksum**, which shows the file arrived whole and is the one the release lists, and the checksum's **signature**, which shows the release was made by the project.

The browser does both itself before it [updates](/guide/updating). This page is for doing them by hand, on a first download, and for the package for [Linux](/guide/linux), which isn't signed itself either.

## 1. Check the checksum

Each release has a `SHA256SUMS` file. Download it beside the installer, then, in a terminal in that folder:

```powershell
certutil -hashfile mosaic-browser-162.0.2.en-US.win64.installer.exe SHA256
```

On Linux:

```bash
sha256sum mosaic-browser-1.2.1-1-x86_64.pkg.tar.zst
```

Use the name of the file you downloaded. In the installer's, the numbers are the Firefox version, which changes from release to release.

The result should match that file's line in `SHA256SUMS`. The first line of `SHA256SUMS` is the version it's for, which should be the release's.

A match shows the file is the one this release lists. It doesn't yet show that the release is the project's: someone who got into the GitHub account could replace both files. The signature covers that.

## 2. Check the signature

`SHA256SUMS.sig` is a signature of `SHA256SUMS`, made with the project's own key (Ed25519).

You need **OpenSSL 3**. Git for Windows' Git Bash has it, and so does Arch Linux.

Save the project's two public keys as `mosaic.pem` and `mosaic-spare.pem`. The first is the key releases are signed with:

```
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAMtyQylRs5aEejAIF+1/GtGhwhqswcc7CJNzAIIE2DK8=
-----END PUBLIC KEY-----
```

The second is its spare, which signs only if the first is ever lost:

```
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEADBqbdZF/2ROMIrqjKWexieYhYbO6vUWjmodUcfZxCeo=
-----END PUBLIC KEY-----
```

Then, in the folder with `SHA256SUMS` and `SHA256SUMS.sig`:

```bash
openssl base64 -d -A -in SHA256SUMS.sig -out SHA256SUMS.sig.bin
openssl pkeyutl -verify -pubin -inkey mosaic.pem -rawin -in SHA256SUMS -sigfile SHA256SUMS.sig.bin
```

It should say `Signature Verified Successfully`. If it doesn't, try `mosaic-spare.pem` in place of `mosaic.pem`.

::: tip Keep your own copy of the keys
These are the same two keys the browser has built in. Someone who got into the project's GitHub account could change this page too, and put keys of their own here. So keep a copy of the keys from a time you trust, and compare them with what's shown here before relying on a check.
:::

## What each check tells you

| Check | Shows | Doesn't show |
|---|---|---|
| The checksum matches `SHA256SUMS` | The download arrived whole, and is the file the release lists | Who made the release |
| The signature verifies | `SHA256SUMS` was signed with the project's key | Anything about a file not listed in it |
| The first line of `SHA256SUMS` | Which version the checksums are for | |

All three together: the file you have is the one the project released, for that version.

## What isn't signed

The installer and `mosaic.exe` themselves carry no code-signing certificate, which is why SmartScreen warns the first time. That's a [known limit](/reference/known-limits).
