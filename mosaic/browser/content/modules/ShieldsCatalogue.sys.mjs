/**
 * @file
 * The filter lists Settings > Ad blocking offers (Shields.sys.mjs fetches
 * and builds those that are on), by category, and which each security
 * level turns on (Settings.applySecurityLevel). A list is known by its
 * key, and by its address in the profile's shields/ (the lists kept, and
 * what's noted of each): a list built in before the catalogue keeps the
 * address it had. Lists AdGuard makes are its uBlock Origin builds
 * (/extension/ublock/), which our engine (Ghostery's, uBlock Origin's
 * syntax) can read; others, their uBlock Origin edition where there is one.
 * (AdGuard Base: its edition without EasyList, a list of its own here.)
 * Names are the lists' own; what each is for is settings.ftl's
 * (settings-adblock-about-<key>), as are the categories' names and
 * descriptions (settings-adblock-category-<id>, and -about) and the tags'
 * (settings-adblock-tag-<tag>). `languages`: the languages a
 * language-specific list is for (BCP 47). `includedIn`: another list that
 * has this one in it already.
 */

// In the order Settings shows them. (Custom: the lists the user adds by
// their address, Shields' ADDED_LISTS, and their own filters.)
export const CATEGORIES = ["ads", "privacy", "social", "annoyances", "security", "other", "language", "custom"];

export const LISTS = [
  { key: "ublock-filters", name: "uBlock filters", category: "ads", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["recommended", "ads", "ublock"] },
  { key: "adguard-base", name: "AdGuard Base", category: "ads", url: "https://filters.adtidy.org/extension/ublock/filters/2_without_easylist.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "ads"] },
  { key: "easylist", name: "EasyList", category: "ads", url: "https://easylist.to/easylist/easylist.txt", homepage: "https://github.com/easylist/easylist", tags: ["recommended", "ads"] },
  { key: "adguard-mobile-ads", name: "AdGuard Mobile Ads", category: "ads", url: "https://filters.adtidy.org/extension/ublock/filters/11.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads", "privacy", "mobile"] },
  { key: "ublock-privacy", name: "uBlock filters – Privacy", category: "privacy", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/privacy.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["recommended", "privacy", "ublock"] },
  { key: "adguard-tracking-protection", name: "AdGuard Tracking Protection", category: "privacy", url: "https://filters.adtidy.org/extension/ublock/filters/3.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "privacy"] },
  { key: "adguard-url-tracking", name: "AdGuard URL Tracking", category: "privacy", url: "https://filters.adtidy.org/extension/ublock/filters/17.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "privacy"] },
  { key: "adguard-mail-tracking", name: "AdGuard Mail Tracking Protection", category: "privacy", url: "https://filters.adtidy.org/extension/ublock/filters/25.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["privacy"] },
  { key: "easyprivacy", name: "EasyPrivacy", category: "privacy", url: "https://easylist.to/easylist/easyprivacy.txt", homepage: "https://github.com/easylist/easylist", tags: ["recommended", "privacy"] },
  { key: "legitimate-url-shortener", name: "Legitimate URL Shortener", category: "privacy", url: "https://raw.githubusercontent.com/DandelionSprout/adfilt/master/LegitimateURLShortener.txt", homepage: "https://github.com/DandelionSprout/adfilt", tags: ["privacy"], includedIn: "dandelion-annoyances" },
  { key: "block-lan", name: "Block Outsider Intrusion into LAN", category: "privacy", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/lan-block.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["privacy", "security", "ublock"] },
  { key: "peter-lowe", name: "Peter Lowe's Blocklist", category: "privacy", url: "https://pgl.yoyo.org/adservers/serverlist.php?hostformat=adblockplus&showintro=1&mimetype=plaintext", homepage: "https://pgl.yoyo.org/adservers/", tags: ["privacy", "ads"] },
  { key: "fanboy-anti-facebook", name: "Fanboy's Anti-Facebook", category: "privacy", url: "https://secure.fanboy.co.nz/fanboy-antifacebook.txt", homepage: "https://www.fanboy.co.nz/", tags: ["privacy", "problematic"] },
  { key: "adguard-social", name: "AdGuard Social Media", category: "social", url: "https://filters.adtidy.org/extension/ublock/filters/4.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "social"] },
  { key: "fanboy-social", name: "Fanboy's Social Blocking", category: "social", url: "https://easylist.to/easylist/fanboy-social.txt", homepage: "https://github.com/easylist/easylist", tags: ["social"], includedIn: "fanboy-annoyances" },
  { key: "adguard-cookie-notices", name: "AdGuard Cookie Notices", category: "annoyances", url: "https://filters.adtidy.org/extension/ublock/filters/18.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "annoyances", "cookies"] },
  { key: "adguard-popups", name: "AdGuard Popups", category: "annoyances", url: "https://filters.adtidy.org/extension/ublock/filters/19.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "annoyances"] },
  { key: "adguard-app-banners", name: "AdGuard Mobile App Banners", category: "annoyances", url: "https://filters.adtidy.org/extension/ublock/filters/20.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "annoyances", "mobile"] },
  { key: "adguard-other-annoyances", name: "AdGuard Other Annoyances", category: "annoyances", url: "https://filters.adtidy.org/extension/ublock/filters/21.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "annoyances"] },
  { key: "adguard-widgets", name: "AdGuard Widgets", category: "annoyances", url: "https://filters.adtidy.org/extension/ublock/filters/22.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["recommended", "annoyances"] },
  { key: "adblock-warning-removal", name: "Adblock Warning Removal List", category: "annoyances", url: "https://easylist-downloads.adblockplus.org/antiadblockfilters.txt", homepage: "https://github.com/easylist/antiadblockfilters", tags: ["annoyances", "antiadblock"] },
  { key: "fanboy-annoyances", name: "Fanboy's Annoyances", category: "annoyances", url: "https://secure.fanboy.co.nz/fanboy-annoyance_ubo.txt", homepage: "https://github.com/easylist/easylist", tags: ["annoyances"] },
  { key: "web-annoyances-ultralist", name: "Web Annoyances Ultralist", category: "annoyances", url: "https://raw.githubusercontent.com/LanikSJ/webannoyances/master/ultralist.txt", homepage: "https://github.com/LanikSJ/webannoyances", tags: ["annoyances"] },
  { key: "easylist-cookie", name: "EasyList Cookie List", category: "annoyances", url: "https://secure.fanboy.co.nz/fanboy-cookiemonster_ubo.txt", homepage: "https://github.com/easylist/easylist", tags: ["annoyances", "cookies"], includedIn: "fanboy-annoyances" },
  { key: "dandelion-annoyances", name: "Dandelion Sprout's Annoyances", category: "annoyances", url: "https://raw.githubusercontent.com/DandelionSprout/adfilt/master/AnnoyancesList", homepage: "https://github.com/DandelionSprout/adfilt", tags: ["annoyances"] },
  { key: "stevo-ai-blocklist", name: "Stevo's AI Blocklist", category: "annoyances", url: "https://raw.githubusercontent.com/Stevoisiak/Stevos-AI-Blocklist/refs/heads/main/GenAI-Blocklist.txt", homepage: "https://github.com/Stevoisiak/Stevos-AI-Blocklist", tags: ["annoyances"] },
  { key: "ublock-annoyances-cookies", name: "uBlock filters – Cookie Notices", category: "annoyances", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/annoyances-cookies.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["annoyances", "cookies", "ublock"] },
  { key: "urlhaus-online", name: "Online Malicious URL Blocklist", category: "security", url: "https://malware-filter.gitlab.io/urlhaus-filter/urlhaus-filter-online.txt", homepage: "https://gitlab.com/malware-filter/urlhaus-filter", tags: ["recommended", "security"] },
  { key: "phishing-filter", name: "Phishing URL Blocklist", category: "security", url: "https://malware-filter.gitlab.io/phishing-filter/phishing-filter.txt", homepage: "https://gitlab.com/malware-filter/phishing-filter", tags: ["security"] },
  { key: "scam-blocklist", name: "Scam Blocklist by DurableNapkin", category: "security", url: "https://raw.githubusercontent.com/durablenapkin/scamblocklist/master/adguard.txt", homepage: "https://github.com/durablenapkin/scamblocklist", tags: ["security"] },
  { key: "ublock-badware", name: "uBlock Origin – Badware risks", category: "security", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/badware.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["recommended", "security", "ublock"] },
  { key: "dandelion-anti-malware", name: "Dandelion Sprout's Anti-Malware", category: "security", url: "https://raw.githubusercontent.com/DandelionSprout/adfilt/master/Dandelion%20Sprout's%20Anti-Malware%20List.txt", homepage: "https://github.com/DandelionSprout/adfilt", tags: ["security"], includedIn: "dandelion-annoyances" },
  { key: "ublock-unbreak", name: "uBlock filters – Unbreak", category: "other", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/unbreak.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["recommended", "unbreak", "ublock"] },
  { key: "ublock-quick-fixes", name: "uBlock filters – Quick fixes", category: "other", url: "https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/quick-fixes.txt", homepage: "https://github.com/uBlockOrigin/uAssets", tags: ["recommended", "unbreak", "ublock"] },
  { key: "adguard-experimental", name: "AdGuard Experimental", category: "other", url: "https://filters.adtidy.org/extension/ublock/filters/5.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["problematic"] },
  { key: "adguard-search-ads", name: "Allow search ads and self-promotion", category: "other", url: "https://filters.adtidy.org/extension/ublock/filters/10.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"] },
  { key: "liste-ar", name: "Liste AR", category: "language", url: "https://easylist-downloads.adblockplus.org/Liste_AR.txt", homepage: "https://github.com/easylist/listear", tags: ["ads"], languages: ["ar"] },
  { key: "indianlist", name: "IndianList", category: "language", url: "https://easylist-downloads.adblockplus.org/indianlist.txt", homepage: "https://github.com/mediumkreation/IndianList", tags: ["ads"], languages: ["hi-IN", "bn"] },
  { key: "easylist-czech-slovak", name: "EasyList Czech and Slovak", category: "language", url: "https://raw.githubusercontent.com/tomasko126/easylistczechandslovak/master/filters.txt", homepage: "https://github.com/tomasko126/easylistczechandslovak", tags: ["ads"], languages: ["cs"] },
  { key: "adguard-german", name: "AdGuard German", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/6.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["de"] },
  { key: "easylist-germany", name: "EasyList Germany", category: "language", url: "https://easylist.to/easylistgermany/easylistgermany.txt", homepage: "https://github.com/easylist/easylistgermany", tags: ["ads"], languages: ["de"], includedIn: "adguard-german" },
  { key: "adguard-spanish-portuguese", name: "AdGuard Spanish/Portuguese", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/9.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["es-ES", "pt-BR"] },
  { key: "easylist-spanish", name: "EasyList Spanish", category: "language", url: "https://easylist-downloads.adblockplus.org/easylistspanish.txt", homepage: "https://github.com/easylist/easylistspanish", tags: ["ads"], languages: ["es-ES"] },
  { key: "easylist-portuguese", name: "EasyList Portuguese", category: "language", url: "https://easylist-downloads.adblockplus.org/easylistportuguese.txt", homepage: "https://github.com/easylist/easylistportuguese", tags: ["ads"], languages: ["pt-BR"] },
  { key: "persian-blocker", name: "Persian Blocker", category: "language", url: "https://raw.githubusercontent.com/PersianBlocker/PersianBlocker/main/PersianBlocker.txt", homepage: "https://github.com/PersianBlocker/PersianBlocker", tags: ["ads"], languages: ["fa"] },
  { key: "adguard-french", name: "AdGuard French", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/16.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["fr"] },
  { key: "liste-fr", name: "Liste FR", category: "language", url: "https://easylist-downloads.adblockplus.org/liste_fr.txt", homepage: "https://github.com/easylist/listefr", tags: ["ads"], languages: ["fr"], includedIn: "adguard-french" },
  { key: "easylist-hebrew", name: "EasyList Hebrew", category: "language", url: "https://raw.githubusercontent.com/easylist/EasyListHebrew/master/EasyListHebrew.txt", homepage: "https://github.com/easylist/EasyListHebrew", tags: ["ads"], languages: ["he"] },
  { key: "abpindo", name: "ABPindo", category: "language", url: "https://raw.githubusercontent.com/ABPindo/indonesianadblockrules/master/subscriptions/abpindo.txt", homepage: "https://github.com/ABPindo/indonesianadblockrules", tags: ["ads"], languages: ["id"] },
  { key: "adguard-italian", name: "AdGuard Italian", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/26.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["it"] },
  { key: "easylist-italy", name: "EasyList Italy", category: "language", url: "https://easylist-downloads.adblockplus.org/easylistitaly.txt", homepage: "https://github.com/easylist/easylistitaly", tags: ["ads"], languages: ["it"] },
  { key: "adguard-japanese", name: "AdGuard Japanese", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/7.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["ja"] },
  { key: "filterslist-ko", name: "List-KR Classic", category: "language", url: "https://cdn.jsdelivr.net/npm/@filteringdev/filterslists-ko@latest/dist/filterslist-uBlockOrigin-classic.txt", homepage: "https://github.com/FilteringDev/filterslists-KO", tags: ["ads"], languages: ["ko"] },
  { key: "adguard-dutch", name: "AdGuard Dutch", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/8.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["nl"] },
  { key: "easylist-dutch", name: "EasyList Dutch", category: "language", url: "https://easylist-downloads.adblockplus.org/easylistdutch.txt", homepage: "https://github.com/easylist/easylistdutch", tags: ["ads"], languages: ["nl"], includedIn: "adguard-dutch" },
  { key: "adguard-polish", name: "AdGuard Polish", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/27.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["pl"] },
  { key: "polish-filters", name: "Polish Filters", category: "language", url: "https://raw.githubusercontent.com/MajkiIT/polish-ads-filter/master/polish-adblock-filters/adblock.txt", homepage: "https://github.com/MajkiIT/polish-ads-filter", tags: ["ads"], languages: ["pl"] },
  { key: "adguard-russian", name: "AdGuard Russian", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/1.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["ru"] },
  { key: "ruadlist", name: "RU AdList", category: "language", url: "https://raw.githubusercontent.com/easylist/ruadlist/master/RuAdList-uBO.txt", homepage: "https://github.com/easylist/ruadlist", tags: ["ads"], languages: ["ru", "uk"] },
  { key: "easylist-thailand", name: "EasyList Thailand", category: "language", url: "https://raw.githubusercontent.com/easylist-thailand/easylist-thailand/master/subscription/easylist-thailand.txt", homepage: "https://github.com/easylist-thailand/easylist-thailand", tags: ["ads"], languages: ["th"] },
  { key: "adguard-turkish", name: "AdGuard Turkish", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/13.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["tr"] },
  { key: "adguard-ukrainian", name: "AdGuard Ukrainian", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/23.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["uk"] },
  { key: "abpvn", name: "ABPVN", category: "language", url: "https://raw.githubusercontent.com/abpvn/abpvn/master/filter/abpvn_ublock.txt", homepage: "https://abpvn.com/", tags: ["ads"], languages: ["vi"] },
  { key: "adguard-chinese", name: "AdGuard Chinese", category: "language", url: "https://filters.adtidy.org/extension/ublock/filters/224.txt", homepage: "https://github.com/AdguardTeam/AdguardFilters", tags: ["ads"], languages: ["zh-CN", "zh-TW"] },
  { key: "easylist-china", name: "EasyList China", category: "language", url: "https://raw.githubusercontent.com/easylist/easylistchina/master/easylistchina.txt", homepage: "https://github.com/easylist/easylistchina", tags: ["ads"], languages: ["zh-CN", "zh-TW"], includedIn: "adguard-chinese" },
];

// uBlock Origin's own core lists: on in every level (each can still be
// turned off).
export const UBLOCK_CORE = ["ublock-filters", "ublock-privacy", "ublock-unbreak", "ublock-quick-fixes"];

// The lists each security level turns on (the rest off), with UBLOCK_CORE.
// (None: those alone; and ad blocking itself is off in Minimum and None.)
export const PRESETS = {
  maximum: [
    "adguard-base", "easylist",
    "adguard-tracking-protection", "adguard-url-tracking", "adguard-mail-tracking", "easyprivacy", "legitimate-url-shortener", "block-lan", "peter-lowe", "fanboy-anti-facebook",
    "adguard-social", "fanboy-social",
    "adguard-cookie-notices", "adguard-popups", "adguard-app-banners", "adguard-other-annoyances", "adguard-widgets", "adblock-warning-removal", "fanboy-annoyances", "web-annoyances-ultralist", "easylist-cookie", "dandelion-annoyances", "stevo-ai-blocklist",
    "urlhaus-online", "phishing-filter", "scam-blocklist", "ublock-badware", "dandelion-anti-malware",
  ],
  balanced: [
    "adguard-base", "easylist",
    "adguard-tracking-protection", "adguard-url-tracking", "easyprivacy", "block-lan",
    "adguard-cookie-notices", "adguard-popups", "adguard-app-banners", "adblock-warning-removal",
    "urlhaus-online", "phishing-filter", "scam-blocklist", "ublock-badware", "dandelion-anti-malware",
  ],
  minimum: ["adguard-base", "easylist", "urlhaus-online", "phishing-filter", "scam-blocklist", "ublock-badware", "dandelion-anti-malware"],
  none: [],
};

// The lists that were built in before the catalogue (always on then): a
// profile from before keeps them on as it takes the catalogue (Shields:
// listsOn).
export const BUILT_IN_BEFORE = ["ublock-filters", "easylist", "ublock-privacy", "easyprivacy", "peter-lowe", "easylist-cookie", "ublock-annoyances-cookies", "ublock-badware", "ublock-unbreak", "ublock-quick-fixes"];
