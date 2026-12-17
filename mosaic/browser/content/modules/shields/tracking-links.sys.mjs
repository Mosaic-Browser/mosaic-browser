// @ts-check
/**
 * @file
 * Shields: addresses cleaned. A link that bounces through a tracker on its way
 * somewhere sent straight there (debouncing); tracking parameters taken off an
 * address (fbclid, gclid...); and an address without only what a list's
 * $removeparam took off it, the rest left as written.
 */

// Links that go through a tracker on their way to somewhere else, and where
// the somewhere else is.
const DEBOUNCE = [
  { host: /^(www\.)?google\.(com|cat|[a-z]{2}|com?\.[a-z]{2})$/, path: "/url", params: ["q", "url"] },
  { host: /^(www\.)?youtube\.com$/, path: "/redirect", params: ["q"] },
  { host: /^(l|lm)\.facebook\.com$/, path: "/l.php", params: ["u"] },
  { host: /^l\.messenger\.com$/, path: "/l.php", params: ["u"] },
  { host: /^l\.instagram\.com$/, path: "/", params: ["u"] },
  { host: /^out\.reddit\.com$/, path: "/", params: ["url"] },
  { host: /^t\.umblr\.com$/, path: "/redirect", params: ["z"] },
  { host: /^href\.li$/, path: "/", query: true },
  { host: /^away\.vk\.com$/, path: "/away.php", params: ["to"] },
  { host: /^steamcommunity\.com$/, path: "/linkfilter/", params: ["u", "url"] },
  { host: /^slack-redir\.net$/, path: "/link", params: ["url"] },
  { host: /^(www\.)?linkedin\.com$/, path: "/safety/go", params: ["url"] },
  { host: /^disq\.us$/, path: "/url", params: ["url"], trim: /:[\w-]+$/ },
  { host: /^click\.linksynergy\.com$/, path: "/", params: ["murl"] },
  { host: /^go\.redirectingat\.com$/, path: "/", params: ["url"] },
  { host: /^(www\.)?awin1\.com$/, path: "/cread.php", params: ["ued"] },
  { host: /^exit\.sc$/, path: "/", params: ["url"] },
  { host: /^(www\.)?(anrdoezrs\.net|dpbolvw\.net|jdoqocy\.com|kqzyfj\.com|tkqlhce\.com)$/, path: "/", params: ["url"] },
];

// Taken off every address a page is opened at (Brave's list): they only say which ad, email or post the user came from.
// (Firefox's query stripping does its own list too, but only on the way in
// from another site.)
const TRACKING_PARAMS = new Set(
  (
    "__hsfp __hssc __hstc __s _bhlid _branch_match_id _branch_referrer _gl _hsenc _kx _openstat at_recipient_id at_recipient_list bbeml bsft_clkid " +
    "bsft_uid dclid et_rid fb_action_ids fb_comment_id fbclid gbraid gclid guce_referrer guce_referrer_sig hsCtaTracking irclickid mc_eid ml_subscriber " +
    "ml_subscriber_hash msclkid mtm_cid oft_c oft_ck oft_d oft_id oft_ids oft_k oft_lk oft_sk oly_anon_id oly_enc_id pk_cid rb_clickid s_cid sc_customer " +
    "sc_eh sc_uid srsltid ss_email_id twclid ttclid unicorn_click_id vero_conv vero_id vgo_ee wbraid wickedid yclid ymclid ysclid"
  ).split(" "),
);
// And these, only on these sites (elsewhere they can mean something).
const SITE_TRACKING_PARAMS = [
  { sites: ["instagram.com"], params: ["igsh", "igshid"] },
  { sites: ["youtube.com", "youtu.be", "open.spotify.com"], params: ["si"] },
  { sites: ["twitter.com", "x.com"], params: ["ref_src", "ref_url", "s", "t"] },
];

/**
 * Where a tracking link (`u`, a URL) is going, as a URL; or null.
 *
 * @param {URL} u
 * @returns {URL|null} null: not a tracking link, or it doesn't say a web
 *   address
 */
export function debounce(u) {
  const host = u.hostname.toLowerCase();
  const rule = DEBOUNCE.find((r) => r.host.test(host) && u.pathname.startsWith(r.path));
  if (!rule) return null;
  let target = null;
  if (rule.query) {
    try {
      target = decodeURIComponent(u.search.slice(1));
    } catch {
      return null;
    }
  } else for (const name of rule.params) target ??= u.searchParams.get(name);
  if (!target) return null;
  if (rule.trim) target = target.replace(rule.trim, "");
  try {
    const next = new URL(target);
    return next.protocol === "https:" || next.protocol === "http:" ? next : null;
  } catch {
    return null;
  }
}

/**
 * Takes tracking parameters off `u` (a URL, changed in place); whether it had any.
 *
 * @param {URL} u
 * @returns {boolean}
 */
export function stripTracking(u) {
  if (!u.search) return false;
  const site = u.hostname.toLowerCase().replace(/^www\./, "");
  const extra = SITE_TRACKING_PARAMS.filter((r) => r.sites.some((s) => site === s || site.endsWith(`.${s}`))).flatMap(
    (r) => r.params,
  );
  const names = [...new Set(u.searchParams.keys())].filter((name) => TRACKING_PARAMS.has(name) || extra.includes(name));
  if (!names.length) return false;
  // (Taken out of the query as it's written, the rest left as it is:
  // searchParams would write it all out again, in UTF-8, spaces as +.)
  const kept = u.search
    .slice(1)
    .split("&")
    .filter((pair) => !names.includes(new URLSearchParams(pair).keys().next().value));
  u.search = kept.some(Boolean) ? `?${kept.join("&")}` : "";
  return true;
}

/**
 * `url` without the parameters `rewritten` (the engine's address for it, a
 * $removeparam's) took off, the rest left as written. (The engine writes
 * the query out again, a "%20" in it becoming "%2520": a search for
 * "adblock test" sent as "adblock%20test".) Null for none.
 *
 * @param {string} url
 * @param {string|undefined} rewritten undefined: the engine took nothing off
 * @returns {string|null} `rewritten` itself if it's more than `url` with
 *   parameters gone
 */
export function withoutRemoved(url, rewritten) {
  if (!rewritten) return null;
  try {
    const u = new URL(url);
    const r = new URL(rewritten);
    if (u.origin !== r.origin || u.pathname !== r.pathname) return rewritten;
    const left = new Set(r.searchParams.keys());
    const kept = u.search
      .slice(1)
      .split("&")
      .filter((pair) => pair && left.has(new URLSearchParams(pair).keys().next().value));
    u.search = kept.length ? `?${kept.join("&")}` : "";
    return u.href === url ? null : u.href;
  } catch {
    return rewritten;
  }
}
