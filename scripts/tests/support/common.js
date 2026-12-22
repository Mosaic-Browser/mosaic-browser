/**
 * @file
 * What the checks and the test's server share: the server's address, and a
 * release of ours with the update check's signing keys, made for this run.
 */
const SIGN_IN_PORT = 2830; // the test's server (sign-in pages and the rest the checks load)
const SIGN_IN = 'http://127.0.0.1:' + SIGN_IN_PORT;
const SITES_PORT = 2832; // the internet's sites stood in for (sites.js): a proxy the browser's sent to for them
// A release of ours, as the update check's own test has it (served by the
// test's server, server.js, with its checksums: right, and wrong).
const FAKE_INSTALLER = 'mosaic-browser-999.0.0.en-US.win64.installer.exe';
const FAKE_INSTALLER_BODY = 'not an installer: what the update check downloads and checks in this test';
// The update check's signing keys, made for this run: the one the browser's
// told to take (Updates.SIGNERS), and one it isn't.
const SIGNER = require('node:crypto').generateKeyPairSync('ed25519');
const NOT_SIGNER = require('node:crypto').generateKeyPairSync('ed25519');
const SIGNER_PUBLIC = Buffer.from(SIGNER.publicKey.export({ format: 'jwk' }).x, 'base64url').toString('base64');

module.exports = {
  SITES_PORT,
  SIGN_IN_PORT,
  SIGN_IN,
  FAKE_INSTALLER,
  FAKE_INSTALLER_BODY,
  SIGNER,
  NOT_SIGNER,
  SIGNER_PUBLIC,
};
