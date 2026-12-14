/**
 * @file
 * Releases signed, so a release made by someone who got into the project's
 * GitHub account isn't installed (mosaic/: modules/Updates.sys.mjs):
 *
 *   npm run signing-keys     once: the keys made, under a passphrase
 *   npm run sign             each release, after npm run package: its
 *                            SHA256SUMS signed (SHA256SUMS.sig beside it)
 *   npm run sign -- --spare <file>   with the spare key instead
 *
 * Two Ed25519 keys: the one releases are signed with, and a spare, for when
 * that one's lost or leaked (the browser takes either). Their private halves
 * are kept only on this computer, in KEYS (outside every repository), each
 * encrypted with a key made from the passphrase (scrypt, then AES-256-GCM);
 * the spare's to be moved somewhere offline (a USB stick, a password
 * manager) and deleted from here. Their public halves are written into
 * Updates.sys.mjs (SIGNERS), to be committed. The passphrase is asked in
 * the terminal, never shown, never kept.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ROOT, CORE } = require('./env');

const KEYS = path.join(os.homedir(), '.mosaic-release');
const KEY = path.join(KEYS, 'signing-key.json');
const SPARE = path.join(KEYS, 'spare-signing-key.json');
const UPDATES = path.join(CORE, 'browser', 'content', 'modules', 'Updates.sys.mjs');
const SUMS = path.join(ROOT, 'src', 'obj-artifact', 'dist', 'SHA256SUMS');
const SCRYPT = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }; // (about half a second here; slow to guess at)
const SHORTEST = 14; // characters, the passphrase

/**
 * `question` asked in the terminal, what's typed shown as "*" only. (Enter
 * is "\r" here; a "\n", left over from the Enter that started the script,
 * isn't an answer.)
 *
 * @param {string} question
 * @returns {Promise<string>} what was typed, at Enter; rejected on Ctrl+C, or
 *   if this isn't a terminal
 */
function askHidden(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) return reject(new Error('Run this in a terminal: it asks for the passphrase.'));
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let typed = '';
    const done = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
      process.stdout.write('\n');
    };
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\n') continue;
        if (ch === '\r') {
          done();
          return resolve(typed);
        }
        if (ch === '\u0003') {
          done();
          return reject(new Error('Cancelled.'));
        }
        if (ch === '\b' || ch === '\u007f') {
          if (typed) process.stdout.write('\b \b');
          typed = typed.slice(0, -1);
        } else if (ch >= ' ') {
          typed += ch;
          process.stdout.write('*');
        }
      }
    };
    stdin.on('data', onData);
  });
}

/**
 * `bytes` in base64.
 *
 * @param {Buffer} bytes
 * @returns {string}
 */
const b64 = (bytes) => Buffer.from(bytes).toString('base64');
/**
 * The bytes base64 `text` stands for.
 *
 * @param {string} text
 * @returns {Buffer}
 */
const unb64 = (text) => Buffer.from(String(text), 'base64');

/**
 * A key pair's private half, encrypted with `passphrase`, and its public
 * half (raw, base64), as a key file keeps them.
 *
 * @param {import('node:crypto').KeyObject} privateKey
 * @param {import('node:crypto').KeyObject} publicKey
 * @param {string} passphrase
 * @returns {{ version: number, public: string, kdf: object, cipher: object,
 *   key: string }} key: the private half, encrypted (base64); kdf and cipher:
 *   how, to open it again
 */
function sealed(privateKey, publicKey, passphrase) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(passphrase.normalize('NFC'), salt, 32, SCRYPT);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(privateKey.export({ type: 'pkcs8', format: 'der' })), cipher.final()]);
  return {
    version: 1,
    public: b64(Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url')),
    kdf: { name: 'scrypt', N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, salt: b64(salt) },
    cipher: { name: 'aes-256-gcm', iv: b64(iv), tag: b64(cipher.getAuthTag()) },
    key: b64(data),
  };
}

/**
 * The private key in key file `file`, opened with `passphrase`.
 *
 * @param {string} file its path
 * @param {string} passphrase
 * @returns {{ privateKey: import('node:crypto').KeyObject, public: string }}
 *   public: its public half, as the file has it (raw, base64)
 * @throws {Error} if the passphrase is wrong, or the file isn't a signing key
 *   of ours
 */
function opened(file, passphrase) {
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (kept.version !== 1 || kept.kdf?.name !== 'scrypt' || kept.cipher?.name !== 'aes-256-gcm')
    throw new Error(`${file} isn't a signing key of ours`);
  const key = crypto.scryptSync(passphrase.normalize('NFC'), unb64(kept.kdf.salt), 32, {
    N: kept.kdf.N,
    r: kept.kdf.r,
    p: kept.kdf.p,
    maxmem: SCRYPT.maxmem,
  });
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, unb64(kept.cipher.iv));
  decipher.setAuthTag(unb64(kept.cipher.tag));
  let der;
  try {
    der = Buffer.concat([decipher.update(unb64(kept.key)), decipher.final()]);
  } catch {
    throw new Error('Wrong passphrase.');
  }
  return { privateKey: crypto.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' }), public: kept.public };
}

/**
 * The keys the browser takes (Updates.sys.mjs: SIGNERS).
 *
 * @returns {string[]} their public halves (raw, base64)
 */
function signers() {
  const found = /^ {2}SIGNERS: \[(.*)\],$/m.exec(fs.readFileSync(UPDATES, 'utf8'));
  if (!found) throw new Error(`No SIGNERS in ${UPDATES}`);
  return [...found[1].matchAll(/"([A-Za-z0-9+/=]+)"/g)].map((m) => m[1]);
}

/**
 * npm run signing-keys: the two keys made, the one releases are signed with and
 * the spare, each kept in KEYS encrypted with the passphrase asked for (twice,
 * to be sure), and their public halves written into Updates.sys.mjs (SIGNERS).
 * Nothing's made if there are keys already, in KEYS or in SIGNERS, or the
 * passphrase is too short.
 */
async function makeKeys() {
  if (fs.existsSync(KEY) || fs.existsSync(SPARE))
    throw new Error(
      `There are signing keys already, in ${KEYS}. (To make new ones, move those away first: the browser takes only the keys in SIGNERS.)`,
    );
  if (signers().length)
    throw new Error(
      `Updates.sys.mjs takes keys already (SIGNERS): new ones would be refused by every copy installed. Sign with the spare instead (npm run sign -- --spare <file>).`,
    );
  console.log(`Two signing keys will be made, in ${KEYS}, each encrypted with a passphrase.`);
  console.log(`At least ${SHORTEST} characters; kept nowhere: without it, nothing can be signed.`);
  const passphrase = await askHidden('Passphrase: ');
  if (passphrase.length < SHORTEST)
    throw new Error(
      `That was ${passphrase.length} characters: it needs at least ${SHORTEST}. Nothing was made; run it again.`,
    );
  if ((await askHidden('Again: ')) !== passphrase) throw new Error("They don't match.");
  fs.mkdirSync(KEYS, { recursive: true });
  const made = [KEY, SPARE].map((file) => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
    const kept = sealed(privateKey, publicKey, passphrase);
    fs.writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`, { flag: 'wx' });
    return kept.public;
  });
  const source = fs
    .readFileSync(UPDATES, 'utf8')
    .replace(/^ {2}SIGNERS: \[.*\],$/m, `  SIGNERS: [${made.map((k) => JSON.stringify(k)).join(', ')}],`);
  fs.writeFileSync(UPDATES, source);
  console.log(`\nMade:\n  ${KEY}   (releases are signed with it)\n  ${SPARE}   (the spare)`);
  console.log(`Their public halves are in ${path.relative(ROOT, UPDATES)} (SIGNERS): commit it.`);
  console.log(`Now move the spare somewhere offline (a USB stick, a password manager), and delete it from here.`);
}

/**
 * npm run sign: the package's SHA256SUMS signed with the signing key (`--spare
 * <file>`: with that key file), opened with the passphrase asked for; the
 * signature, checked, written beside it (SHA256SUMS.sig, base64). Refused if
 * SHA256SUMS isn't for the code's version, or the key isn't one the browser
 * takes.
 */
async function sign() {
  const spare = process.argv.indexOf('--spare');
  const file = spare === -1 ? KEY : path.resolve(process.argv[spare + 1] ?? '');
  if (!fs.existsSync(file)) throw new Error(`No signing key at ${file} (npm run signing-keys)`);
  if (!fs.existsSync(SUMS)) throw new Error(`No ${path.relative(ROOT, SUMS)} (npm run package)`);
  const text = fs.readFileSync(SUMS, 'utf8');
  const version = /^version\s+(\S+)\s*$/m.exec(text)?.[1];
  const ours = /pref\("mosaic\.version",\s*"([^"]+)"\)/.exec(
    fs.readFileSync(path.join(CORE, 'branding', 'pref', 'firefox-branding.js'), 'utf8'),
  )?.[1];
  if (!version || version !== ours)
    throw new Error(`SHA256SUMS is for version ${version ?? '(none)'}, the code's is ${ours}: npm run package again`);
  const { privateKey, public: key } = opened(file, await askHidden(`Passphrase for ${path.basename(file)}: `));
  if (!signers().includes(key)) throw new Error(`That key isn't one the browser takes (Updates.sys.mjs: SIGNERS)`);
  const signature = crypto.sign(null, Buffer.from(text, 'utf8'), privateKey);
  const publicKey = crypto.createPublicKey({
    key: { kty: 'OKP', crv: 'Ed25519', x: unb64(key).toString('base64url') },
    format: 'jwk',
  });
  if (!crypto.verify(null, Buffer.from(text, 'utf8'), publicKey, signature))
    throw new Error("The signature doesn't check out.");
  fs.writeFileSync(`${SUMS}.sig`, `${b64(signature)}\n`);
  console.log(
    `Signed: ${path.relative(ROOT, SUMS)}.sig, for version ${version}. Attach it to the release with the installer and SHA256SUMS.`,
  );
}

(process.argv.includes('keys') ? makeKeys() : sign()).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
