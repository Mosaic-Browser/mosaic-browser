// @ts-check
/**
 * @file
 * The secure DNS providers Settings > Privacy and security offers
 * (Settings.sys.mjs: setSecureDns), by what they block. Each is asked over
 * HTTPS (`url`); Settings also takes any other by its address.
 *
 * Names are the providers' own (a variant by the provider's name for it); what
 * each blocks is said from `blocks` (settings.ftl: settings-dns-what-<what>),
 * and its country, where it's run from, from `country` (a region code, named
 * by Intl.DisplayNames).
 *
 * `at`: its plain address, shown. `bootstrap`: its name is looked up at that
 * address itself, without the computer's DNS (network.trr.bootstrapAddr):
 * only for those that publish the address for this; others' names are looked
 * up as Firefox looks them up. `unlessStrict`: what it blocks (or some
 * of it), it says doesn't exist or is at 0.0.0.0, which Firefox takes for no
 * answer, so the computer's own DNS is asked unless strict
 * (firefox-branding.js), and it blocks fully only then. The others send to a
 * page of their own, which holds. `ecs`: it tells
 * sites' DNS servers part of the user's address. `safeSearch`: it has search
 * engines leave explicit results out.
 *
 * All asked as Firefox asks on 2026-11-30, and what they block tried where
 * it could be. Not here: Mullvad's, shut down on 2026-11-02 by its own
 * announcement, and dns0.eu's, gone before it.
 */

/** The one a new profile has (firefox-branding.js has its address too). */
export const DEFAULT_DNS = "cloudflare-security";

// In the order Settings shows them.
export const DNS_GROUPS = ["security", "family", "ads", "none"];

/**
 * One of them, as the header says.
 *
 * @typedef {{ id: string, group: string, name: string, url: string,
 *   at?: string, bootstrap?: boolean, country: string, blocks: string[],
 *   unlessStrict?: boolean, safeSearch?: boolean, ecs?: boolean }} DnsProvider
 */

/** @type {DnsProvider[]} */
export const DNS_PROVIDERS = [
  // Dangerous sites
  {
    id: "cloudflare-security",
    group: "security",
    name: "Cloudflare Security",
    url: "https://security.cloudflare-dns.com/dns-query",
    at: "1.1.1.2",
    bootstrap: true,
    country: "US",
    blocks: ["sites"],
    unlessStrict: true,
  },
  {
    id: "quad9",
    group: "security",
    name: "Quad9",
    url: "https://dns.quad9.net/dns-query",
    at: "9.9.9.9",
    bootstrap: true,
    country: "CH",
    blocks: ["sites"],
    unlessStrict: true,
  },
  {
    id: "quad9-ecs",
    group: "security",
    name: "Quad9 ECS",
    url: "https://dns11.quad9.net/dns-query",
    at: "9.9.9.11",
    bootstrap: true,
    country: "CH",
    blocks: ["sites"],
    unlessStrict: true,
    ecs: true,
  },
  {
    id: "cleanbrowsing-security",
    group: "security",
    name: "CleanBrowsing Security",
    url: "https://doh.cleanbrowsing.org/doh/security-filter/",
    at: "185.228.168.9",
    bootstrap: true,
    country: "US",
    blocks: ["sites"],
    unlessStrict: true,
  },
  {
    id: "controld-malware",
    group: "security",
    name: "Control D Malware",
    url: "https://freedns.controld.com/p1",
    at: "76.76.2.1",
    bootstrap: true,
    country: "CA",
    blocks: ["sites"],
    unlessStrict: true,
  },
  {
    id: "dns4eu",
    group: "security",
    name: "DNS4EU Protective",
    url: "https://protective.joindns4.eu/dns-query",
    at: "86.54.11.1",
    bootstrap: true,
    country: "EU",
    blocks: ["sites"],
  },
  {
    id: "opendns",
    group: "security",
    name: "OpenDNS",
    url: "https://doh.opendns.com/dns-query",
    at: "208.67.222.222",
    bootstrap: true,
    country: "US",
    blocks: ["sites"],
  },
  {
    id: "cira-protected",
    group: "security",
    name: "CIRA Canadian Shield Protected",
    url: "https://protected.canadianshield.cira.ca/dns-query",
    at: "149.112.121.20",
    bootstrap: true,
    country: "CA",
    blocks: ["sites"],
  },
  {
    id: "switch",
    group: "security",
    name: "SWITCH DNS",
    url: "https://dns.switch.ch/dns-query",
    country: "CH",
    blocks: ["sites", "gambling"],
  },
  // Adult content too
  {
    id: "cloudflare-family",
    group: "family",
    name: "Cloudflare Family",
    url: "https://family.cloudflare-dns.com/dns-query",
    at: "1.1.1.3",
    bootstrap: true,
    country: "US",
    blocks: ["sites", "adult"],
    unlessStrict: true,
  },
  {
    id: "adguard-family",
    group: "family",
    name: "AdGuard DNS Family",
    url: "https://family.adguard-dns.com/dns-query",
    at: "94.140.14.15",
    bootstrap: true,
    country: "CY",
    blocks: ["sites", "adult", "ads"],
    unlessStrict: true,
    safeSearch: true,
  },
  {
    id: "cleanbrowsing-family",
    group: "family",
    name: "CleanBrowsing Family",
    url: "https://doh.cleanbrowsing.org/doh/family-filter/",
    at: "185.228.168.168",
    bootstrap: true,
    country: "US",
    blocks: ["sites", "adult", "mixed", "proxies"],
    unlessStrict: true,
    safeSearch: true,
  },
  {
    id: "cleanbrowsing-adult",
    group: "family",
    name: "CleanBrowsing Adult",
    url: "https://doh.cleanbrowsing.org/doh/adult-filter/",
    at: "185.228.168.10",
    bootstrap: true,
    country: "US",
    blocks: ["sites", "adult"],
    unlessStrict: true,
    safeSearch: true,
  },
  {
    id: "controld-family",
    group: "family",
    name: "Control D Family Friendly",
    url: "https://freedns.controld.com/family",
    at: "76.76.2.4",
    bootstrap: true,
    country: "CA",
    blocks: ["sites", "adult", "drugs", "ads"],
    unlessStrict: true,
  },
  {
    id: "dns4eu-child",
    group: "family",
    name: "DNS4EU Child",
    url: "https://child.joindns4.eu/dns-query",
    at: "86.54.11.12",
    bootstrap: true,
    country: "EU",
    blocks: ["sites", "adult", "violence", "drugs", "gambling"],
  },
  {
    id: "dns4eu-child-noads",
    group: "family",
    name: "DNS4EU Child, No Ads",
    url: "https://child-noads.joindns4.eu/dns-query",
    at: "86.54.11.11",
    bootstrap: true,
    country: "EU",
    blocks: ["sites", "adult", "violence", "drugs", "gambling", "ads"],
    unlessStrict: true,
  },
  {
    id: "opendns-family",
    group: "family",
    name: "OpenDNS FamilyShield",
    url: "https://doh.familyshield.opendns.com/dns-query",
    at: "208.67.222.123",
    bootstrap: true,
    country: "US",
    blocks: ["sites", "adult"],
  },
  {
    id: "cira-family",
    group: "family",
    name: "CIRA Canadian Shield Family",
    url: "https://family.canadianshield.cira.ca/dns-query",
    at: "149.112.121.30",
    bootstrap: true,
    country: "CA",
    blocks: ["sites", "adult"],
  },
  {
    id: "dnsforge-clean",
    group: "family",
    name: "dnsforge Clean",
    url: "https://clean.dnsforge.de/dns-query",
    country: "DE",
    blocks: ["adult", "gambling", "ads"],
    unlessStrict: true,
  },
  // Ads and trackers
  {
    id: "adguard",
    group: "ads",
    name: "AdGuard DNS",
    url: "https://dns.adguard-dns.com/dns-query",
    at: "94.140.14.14",
    bootstrap: true,
    country: "CY",
    blocks: ["ads", "sites"],
    unlessStrict: true,
  },
  {
    id: "controld-ads",
    group: "ads",
    name: "Control D Ads & Tracking",
    url: "https://freedns.controld.com/p2",
    at: "76.76.2.2",
    bootstrap: true,
    country: "CA",
    blocks: ["ads", "sites"],
    unlessStrict: true,
  },
  {
    id: "controld-social",
    group: "ads",
    name: "Control D Social",
    url: "https://freedns.controld.com/p3",
    at: "76.76.2.3",
    bootstrap: true,
    country: "CA",
    blocks: ["ads", "sites", "social"],
    unlessStrict: true,
  },
  {
    id: "dns4eu-noads",
    group: "ads",
    name: "DNS4EU No Ads",
    url: "https://noads.joindns4.eu/dns-query",
    at: "86.54.11.13",
    bootstrap: true,
    country: "EU",
    blocks: ["ads", "sites"],
    unlessStrict: true,
  },
  {
    id: "dnsforge",
    group: "ads",
    name: "dnsforge",
    url: "https://dnsforge.de/dns-query",
    country: "DE",
    blocks: ["ads"],
    unlessStrict: true,
  },
  {
    id: "libredns-ads",
    group: "ads",
    name: "LibreDNS No Ads",
    url: "https://doh.libredns.gr/ads",
    country: "GR",
    blocks: ["ads"],
    unlessStrict: true,
  },
  // Nothing. (Cloudflare's: the address Firefox has for it.)
  {
    id: "cloudflare",
    group: "none",
    name: "Cloudflare",
    url: "https://mozilla.cloudflare-dns.com/dns-query",
    at: "1.1.1.1",
    country: "US",
    blocks: [],
  },
  {
    id: "google",
    group: "none",
    name: "Google Public DNS",
    url: "https://dns.google/dns-query",
    at: "8.8.8.8",
    bootstrap: true,
    country: "US",
    blocks: [],
  },
  {
    id: "quad9-unsecured",
    group: "none",
    name: "Quad9 Unsecured",
    url: "https://dns10.quad9.net/dns-query",
    at: "9.9.9.10",
    bootstrap: true,
    country: "CH",
    blocks: [],
  },
  {
    id: "adguard-unfiltered",
    group: "none",
    name: "AdGuard DNS Non-filtering",
    url: "https://unfiltered.adguard-dns.com/dns-query",
    at: "94.140.14.140",
    bootstrap: true,
    country: "CY",
    blocks: [],
  },
  {
    id: "controld",
    group: "none",
    name: "Control D Unfiltered",
    url: "https://freedns.controld.com/p0",
    at: "76.76.2.0",
    bootstrap: true,
    country: "CA",
    blocks: [],
  },
  {
    id: "dns4eu-unfiltered",
    group: "none",
    name: "DNS4EU Unfiltered",
    url: "https://unfiltered.joindns4.eu/dns-query",
    at: "86.54.11.100",
    bootstrap: true,
    country: "EU",
    blocks: [],
  },
  { id: "nextdns", group: "none", name: "NextDNS", url: "https://dns.nextdns.io/", country: "US", blocks: [] },
  {
    id: "opendns-sandbox",
    group: "none",
    name: "OpenDNS Sandbox",
    url: "https://doh.sandbox.opendns.com/dns-query",
    at: "208.67.222.2",
    bootstrap: true,
    country: "US",
    blocks: [],
  },
  {
    id: "cira-private",
    group: "none",
    name: "CIRA Canadian Shield Private",
    url: "https://private.canadianshield.cira.ca/dns-query",
    at: "149.112.121.10",
    bootstrap: true,
    country: "CA",
    blocks: [],
  },
  {
    id: "wikimedia",
    group: "none",
    name: "Wikimedia DNS",
    url: "https://wikimedia-dns.org/dns-query",
    country: "US",
    blocks: [],
  },
  {
    id: "he",
    group: "none",
    name: "Hurricane Electric",
    url: "https://ordns.he.net/dns-query",
    at: "74.82.42.42",
    bootstrap: true,
    country: "US",
    blocks: [],
  },
  {
    id: "dnssb",
    group: "none",
    name: "DNS.SB",
    url: "https://doh.dns.sb/dns-query",
    at: "185.222.222.222",
    bootstrap: true,
    country: "DE",
    blocks: [],
  },
  {
    id: "ffmuc",
    group: "none",
    name: "Freifunk München",
    url: "https://doh.ffmuc.net/dns-query",
    country: "DE",
    blocks: [],
  },
  {
    id: "digitale-gesellschaft",
    group: "none",
    name: "Digitale Gesellschaft",
    url: "https://dns.digitale-gesellschaft.ch/dns-query",
    country: "CH",
    blocks: [],
  },
  {
    id: "applied-privacy",
    group: "none",
    name: "Applied Privacy",
    url: "https://doh.applied-privacy.net/query",
    country: "AT",
    blocks: [],
  },
  {
    id: "cznic",
    group: "none",
    name: "CZ.NIC ODVR",
    url: "https://odvr.nic.cz/doh",
    at: "193.17.47.1",
    bootstrap: true,
    country: "CZ",
    blocks: [],
  },
  {
    id: "uncensored",
    group: "none",
    name: "UncensoredDNS",
    url: "https://anycast.uncensoreddns.org/dns-query",
    country: "DK",
    blocks: [],
  },
  {
    id: "libredns",
    group: "none",
    name: "LibreDNS",
    url: "https://doh.libredns.gr/dns-query",
    country: "GR",
    blocks: [],
  },
  {
    id: "quad101",
    group: "none",
    name: "Quad101 (TWNIC)",
    url: "https://dns.twnic.tw/dns-query",
    at: "101.101.101.101",
    country: "TW",
    blocks: [],
  },
  {
    id: "alidns",
    group: "none",
    name: "AliDNS",
    url: "https://dns.alidns.com/dns-query",
    at: "223.5.5.5",
    bootstrap: true,
    country: "CN",
    blocks: [],
  },
  { id: "dnspod", group: "none", name: "DNSPod", url: "https://doh.pub/dns-query", country: "CN", blocks: [] },
];

/**
 * A provider of ours by its id.
 *
 * @param {string} id
 * @returns {DnsProvider|undefined}
 */
export const dnsProvider = (id) => DNS_PROVIDERS.find((provider) => provider.id === id);

/**
 * A provider of ours by the address it's asked at.
 *
 * @param {string} url as network.trr.uri has it
 * @returns {DnsProvider|undefined}
 */
export const dnsProviderAt = (url) => DNS_PROVIDERS.find((provider) => provider.url === url);

const LONGEST = 500; // characters, an address typed

/**
 * A provider's address as the user typed it, as it's to be kept: https, with a
 * host, and no name or password in it (a template's {?dns} taken off, as
 * Firefox takes it off). Null if it isn't one.
 *
 * @param {string} typed
 * @returns {string|null}
 */
export function dnsAddress(typed) {
  const text = String(typed ?? "")
    .trim()
    .replace("{?dns}", "");
  if (!text || text.length > LONGEST) return null;
  let url;
  try {
    url = new URL(text.includes("://") ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  if (!url.hostname.includes(".") && !url.hostname.startsWith("[")) return null;
  url.hash = "";
  return url.href;
}
