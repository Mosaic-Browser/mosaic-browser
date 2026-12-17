// @ts-check
/**
 * @file
 * ChaCha20 (RFC 8439), synchronous: what Vault.sys.mjs seals a sign-in's
 * username and password with inside its record, so they're kept encrypted
 * even in memory while the vault's unlocked, and Firefox's login storage,
 * which decrypts as it goes (synchronously), can open them one at a time.
 * (The browser's own ciphers are asynchronous only. Whole records are still
 * sealed with AES-256-GCM, which checks they're untouched.)
 */

const SIGMA = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]; // "expand 32-byte k"

/**
 * `x` (32 bits) rotated left by `n` bits.
 *
 * @param {number} x
 * @param {number} n
 * @returns {number}
 */
const rotl = (x, n) => (x << n) | (x >>> (32 - n));

/**
 * ChaCha's quarter round on the state `s`, at its words `a`, `b`, `c` and `d`
 * (changed in place).
 *
 * @param {Uint32Array} s 16 words
 * @param {number} a which word of `s`
 * @param {number} b
 * @param {number} c
 * @param {number} d
 */
function quarter(s, a, b, c, d) {
  s[a] = (s[a] + s[b]) | 0;
  s[d] = rotl(s[d] ^ s[a], 16);
  s[c] = (s[c] + s[d]) | 0;
  s[b] = rotl(s[b] ^ s[c], 12);
  s[a] = (s[a] + s[b]) | 0;
  s[d] = rotl(s[d] ^ s[a], 8);
  s[c] = (s[c] + s[d]) | 0;
  s[b] = rotl(s[b] ^ s[c], 7);
}

/**
 * One 64-byte block of keystream into `out`, for `key` (8 words), block
 * `counter` and `nonce` (3 words).
 *
 * @param {number[]} key
 * @param {number} counter
 * @param {number[]} nonce
 * @param {Uint8Array} out 64 bytes at least
 */
function block(key, counter, nonce, out) {
  const input = new Uint32Array([...SIGMA, ...key, counter, ...nonce]);
  const s = input.slice();
  for (let i = 0; i < 10; i++) {
    quarter(s, 0, 4, 8, 12);
    quarter(s, 1, 5, 9, 13);
    quarter(s, 2, 6, 10, 14);
    quarter(s, 3, 7, 11, 15);
    quarter(s, 0, 5, 10, 15);
    quarter(s, 1, 6, 11, 12);
    quarter(s, 2, 7, 8, 13);
    quarter(s, 3, 4, 9, 14);
  }
  const view = new DataView(out.buffer, out.byteOffset, 64);
  for (let i = 0; i < 16; i++) view.setUint32(i * 4, (s[i] + input[i]) >>> 0, true);
  s.fill(0);
  input.fill(0);
}

/**
 * `bytes` as 32-bit words, little-endian (four bytes each).
 *
 * @param {Uint8Array} bytes
 * @returns {number[]}
 */
const words = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return Array.from({ length: bytes.byteLength / 4 }, (_, i) => view.getUint32(i * 4, true));
};

/**
 * `data` XORed with ChaCha20's keystream for `key` (32 bytes) and `nonce`
 * (12 bytes), from block `counter`: encrypting and decrypting alike.
 *
 * @param {Uint8Array} key
 * @param {Uint8Array} nonce
 * @param {Uint8Array} data
 * @param {number} [counter=0]
 * @returns {Uint8Array} as long as `data`
 */
export function chacha20(key, nonce, data, counter = 0) {
  if (key.length !== 32 || nonce.length !== 12) throw new Error("ChaCha20 needs a 32-byte key and a 12-byte nonce");
  const k = words(key);
  const n = words(nonce);
  const out = new Uint8Array(data.length);
  const stream = new Uint8Array(64);
  for (let at = 0; at < data.length; at += 64) {
    block(k, counter++, n, stream);
    for (let i = 0; i < 64 && at + i < data.length; i++) out[at + i] = data[at + i] ^ stream[i];
  }
  stream.fill(0);
  k.fill(0);
  return out;
}
