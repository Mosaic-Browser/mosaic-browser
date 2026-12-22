/**
 * @file
 * The certificates the test's stand-in sites (sites.js) are served over https
 * with: an authority made for this run, kept in memory alone, which the test's
 * profile is told to trust, and one certificate of its for all the sites.
 * (Node makes keys and signs, but no certificates: they're written out here,
 * as RFC 5280 has them, in DER.)
 */
const crypto = require('node:crypto');

const DAY = 24 * 60 * 60 * 1000;
// DER's tags for what's in a certificate.
const TAG = {
  boolean: 0x01,
  integer: 0x02,
  bits: 0x03,
  octets: 0x04,
  oid: 0x06,
  utf8: 0x0c,
  time: 0x17,
  sequence: 0x30,
  set: 0x31,
  dnsName: 0x82, // (a name's, among a subject's other names)
  version: 0xa0,
  extensions: 0xa3,
};

/**
 * A DER value: its tag, its length, and what's in it.
 *
 * @param {number} tag one of TAG
 * @param {...(Buffer|number[])} parts what's in it, one after another
 * @returns {Buffer}
 */
function der(tag, ...parts) {
  const body = Buffer.concat(parts.map((part) => Buffer.from(part)));
  const length = [];
  for (let left = body.length; left > 0; left = Math.floor(left / 256)) length.unshift(left % 256);
  const head = body.length < 128 ? [tag, body.length] : [tag, 0x80 | length.length, ...length];
  return Buffer.concat([Buffer.from(head), body]);
}

/**
 * An object identifier ("2.5.4.3").
 *
 * @param {string} dotted
 * @returns {Buffer}
 */
function oid(dotted) {
  const [first, second, ...rest] = dotted.split('.').map(Number);
  const bytes = [first * 40 + second];
  for (const number of rest) {
    const digits = [number % 128];
    for (let left = Math.floor(number / 128); left > 0; left = Math.floor(left / 128))
      digits.unshift(0x80 | (left % 128));
    bytes.push(...digits);
  }
  return der(TAG.oid, bytes);
}

/**
 * A subject's or an issuer's name: a common name alone.
 *
 * @param {string} commonName
 * @returns {Buffer}
 */
const nameOf = (commonName) =>
  der(TAG.sequence, der(TAG.set, der(TAG.sequence, oid('2.5.4.3'), der(TAG.utf8, Buffer.from(commonName)))));

/**
 * A moment, as a certificate has it (to the second, in UTC).
 *
 * @param {number} at ms since 1970
 * @returns {Buffer}
 */
const time = (at) => der(TAG.time, Buffer.from(`${new Date(at).toISOString().replace(/\D/g, '').slice(2, 14)}Z`));

/**
 * One of a certificate's extensions.
 *
 * @param {string} id its object identifier
 * @param {boolean} critical whether what doesn't know it must refuse the certificate
 * @param {Buffer} value
 * @returns {Buffer}
 */
const extension = (id, critical, value) =>
  der(TAG.sequence, oid(id), critical ? der(TAG.boolean, [0xff]) : [], der(TAG.octets, value));

const ECDSA_SHA256 = der(TAG.sequence, oid('1.2.840.10045.4.3.2'));

/**
 * A certificate, signed.
 *
 * @param {object} what
 * @param {string} what.subject whose it is (a common name)
 * @param {import('node:crypto').KeyObject} what.publicKey its owner's
 * @param {string} what.issuer who signs it (a common name)
 * @param {import('node:crypto').KeyObject} what.signer the issuer's private key
 * @param {Buffer[]} what.extensions as `extension` gives them
 * @returns {Buffer} the certificate, in DER
 */
function certificate({ subject, publicKey, issuer, signer, extensions }) {
  // (A serial number of its own; its first byte neither 0 nor over 127, so it's a positive number, as short as it can be.)
  const serial = crypto.randomBytes(16);
  serial[0] = (serial[0] & 0x7f) | 0x01;
  const signed = der(
    TAG.sequence,
    der(TAG.version, der(TAG.integer, [2])), // (the third version, counted from 0)
    der(TAG.integer, serial),
    ECDSA_SHA256,
    nameOf(issuer),
    der(TAG.sequence, time(Date.now() - DAY), time(Date.now() + 30 * DAY)),
    nameOf(subject),
    publicKey.export({ format: 'der', type: 'spki' }),
    der(TAG.extensions, der(TAG.sequence, ...extensions)),
  );
  return der(TAG.sequence, signed, ECDSA_SHA256, der(TAG.bits, [0], crypto.sign('sha256', signed, signer)));
}

/**
 * An authority made for this run, and a certificate of its for `hosts`. The
 * authority's own key is let go of once it's signed that one.
 *
 * @param {string[]} hosts the names the certificate is for
 * @returns {{ authority: string, key: string, cert: string }} the authority's
 *   certificate (base64), and the sites' private key and certificate (PEM)
 */
function certificatesFor(hosts) {
  const authority = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const site = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const issuer = 'Mosaic Browser smoke test';
  const own = certificate({
    subject: issuer,
    publicKey: authority.publicKey,
    issuer,
    signer: authority.privateKey,
    extensions: [
      extension('2.5.29.19', true, der(TAG.sequence, der(TAG.boolean, [0xff]))), // basicConstraints: an authority's
      extension('2.5.29.15', true, der(TAG.bits, [1, 0x06])), // keyUsage: signs certificates, and lists of those revoked
    ],
  });
  const theirs = certificate({
    subject: 'Mosaic Browser smoke test sites',
    publicKey: site.publicKey,
    issuer,
    signer: authority.privateKey,
    extensions: [
      extension('2.5.29.17', false, der(TAG.sequence, ...hosts.map((host) => der(TAG.dnsName, Buffer.from(host))))), // subjectAltName
      extension('2.5.29.37', false, der(TAG.sequence, oid('1.3.6.1.5.5.7.3.1'))), // extKeyUsage: a web server's
    ],
  });
  return {
    authority: own.toString('base64'),
    key: site.privateKey.export({ format: 'pem', type: 'pkcs8' }).toString(),
    cert: `-----BEGIN CERTIFICATE-----\n${theirs.toString('base64')}\n-----END CERTIFICATE-----\n`,
  };
}

module.exports = { certificatesFor };
