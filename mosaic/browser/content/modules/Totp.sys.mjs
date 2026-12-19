// @ts-check
/**
 * @file
 * Two-factor codes: the six-digit (or seven, or eight) codes an
 * authenticator app shows, changing every 30 seconds (TOTP, RFC 6238),
 * from the setup key a site gives as two-factor sign-in is turned on: the
 * key itself (base32, "JBSW Y3DP EHPK 3PXP"), or the otpauth:// link its QR
 * code holds. Worked out here, on this computer: nothing's sent anywhere.
 * (Kept with its sign-in, in the vault: Passwords.sys.mjs.)
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** @type {Record<string, string>} */
const ALGORITHMS = { SHA1: "SHA-1", SHA256: "SHA-256", SHA512: "SHA-512" };
const MIN_KEY_BYTES = 10; // 80 bits, the least a site gives in practice
const MAX_KEY_BYTES = 128;
const MAX_TEXT = 2048;

/**
 * Why what was given isn't a setup key or link (or a kept one can't give a
 * code): its message says it.
 */
export class SetupError extends Error {}

/**
 * A base32 key's bytes (spaces, dashes and padding ignored; any case).
 *
 * @param {string} text
 * @returns {Uint8Array<ArrayBuffer>|null} null if it's empty or isn't base32
 */
function base32Bytes(text) {
  const clean = String(text)
    .toUpperCase()
    .replace(/[\s-]+/g, "")
    .replace(/=+$/, "");
  if (!clean || /[^A-Z2-7]/.test(clean)) return null;
  const bytes = [];
  let bits = 0;
  let value = 0;
  for (const char of clean) {
    value = (value << 5) | BASE32.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >>> bits) & 0xff);
    }
  }
  return new Uint8Array(bytes);
}

/**
 * What a site gave (its key, or its otpauth:// link), as it's kept: { key
 * (base32, as given, tidied), algorithm, digits, period, issuer, account }.
 * A SetupError, saying why, if it isn't one.
 *
 * @param {string} text the key or the link, as typed or pasted
 * @returns {{ key: string, algorithm: string, digits: number, period: number,
 *   issuer: string, account: string }} algorithm: "SHA1", "SHA256" or "SHA512";
 *   period: seconds
 * @throws {SetupError} if it isn't a key or a totp link; its message says why
 */
export function readSetup(text) {
  const given = String(text ?? "").trim();
  if (!given) throw new SetupError(lazy.L10n.t("passwords-setup-empty"));
  if (given.length > MAX_TEXT) throw new SetupError(lazy.L10n.t("passwords-setup-too-long-text"));
  let key = given;
  // (Its key last, once it's read.)
  const setup = /** @type {ReturnType<typeof readSetup>} */ ({
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    issuer: "",
    account: "",
  });
  if (/^otpauth:/i.test(given)) {
    let url;
    try {
      url = new URL(given);
    } catch {
      throw new SetupError(lazy.L10n.t("passwords-setup-link-incomplete"));
    }
    const kind = (url.host || url.pathname.replace(/^\/\//, "").split("/")[0]).toLowerCase();
    if (kind === "hotp") throw new SetupError(lazy.L10n.t("passwords-setup-hotp"));
    if (kind !== "totp") throw new SetupError(lazy.L10n.t("passwords-setup-not-totp"));
    const params = url.searchParams;
    key = params.get("secret") ?? "";
    const algorithm = (params.get("algorithm") ?? "SHA1").toUpperCase();
    if (!(algorithm in ALGORITHMS)) throw new SetupError(lazy.L10n.t("passwords-setup-algorithm", { algorithm }));
    const digits = Number(params.get("digits") ?? 6);
    const period = Number(params.get("period") ?? 30);
    if (![6, 7, 8].includes(digits)) throw new SetupError(lazy.L10n.t("passwords-setup-digits"));
    if (!Number.isInteger(period) || period < 10 || period > 300)
      throw new SetupError(lazy.L10n.t("passwords-setup-period"));
    let label = url.pathname.replace(/^\/+/, "").replace(/^totp\//i, "");
    try {
      label = decodeURIComponent(label);
    } catch {
      // (A bare % in it, as a link made by hand can have: taken as it is.)
    }
    const [named, account] = label.includes(":") ? label.split(/:(.*)/s) : ["", label];
    Object.assign(setup, {
      algorithm,
      digits,
      period,
      issuer: (params.get("issuer") ?? named).trim().slice(0, 100),
      account: account.trim().slice(0, 200),
    });
  }
  const bytes = base32Bytes(key);
  if (!bytes) throw new SetupError(lazy.L10n.t("passwords-setup-not-key"));
  if (bytes.length < MIN_KEY_BYTES) throw new SetupError(lazy.L10n.t("passwords-setup-short"));
  if (bytes.length > MAX_KEY_BYTES) throw new SetupError(lazy.L10n.t("passwords-setup-long"));
  setup.key = key
    .toUpperCase()
    .replace(/[\s-]+/g, "")
    .replace(/=+$/, "");
  return setup;
}

/**
 * The code `setup` gives at `time` (ms), and how long it's good for:
 * { code, remaining (ms), period (ms) }.
 *
 * @param {{ key: string, algorithm: string, digits: number, period: number }}
 *   setup as readSetup gives it (period: seconds)
 * @param {number} [time=Date.now()] ms
 * @returns {Promise<{ code: string, remaining: number, period: number }>}
 * @throws {SetupError} if its key is damaged
 */
export async function codeAt(setup, time = Date.now()) {
  const period = (Number(setup?.period) || 30) * 1000;
  const digits = [6, 7, 8].includes(setup?.digits) ? setup.digits : 6;
  const bytes = base32Bytes(setup?.key ?? "");
  if (!bytes || bytes.length < MIN_KEY_BYTES) throw new SetupError("Its setup key is damaged.");
  const counter = Math.floor(time / period);
  const message = new Uint8Array(8);
  new DataView(message.buffer).setBigUint64(0, BigInt(counter));
  const key = await crypto.subtle.importKey(
    "raw",
    bytes,
    { name: "HMAC", hash: ALGORITHMS[setup.algorithm] ?? "SHA-1" },
    false,
    ["sign"],
  );
  bytes.fill(0);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, message));
  const at = mac[mac.length - 1] & 0x0f;
  const number = ((mac[at] & 0x7f) << 24) | (mac[at + 1] << 16) | (mac[at + 2] << 8) | mac[at + 3];
  const code = String(number % 10 ** digits).padStart(digits, "0");
  return { code, remaining: period - (time % period), period };
}
