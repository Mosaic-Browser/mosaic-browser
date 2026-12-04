/**
 * @file
 * The passwords' vault's key stretching, off the browser's main thread
 * (Vault.sys.mjs): a primary password made into a key by Argon2id
 * (hash-wasm's, vendor/argon2.umd.min.js), with the memory and passes the
 * vault says. It's given the password's bytes and a salt, gives back the
 * key, and keeps nothing.
 */
/* global hashwasm */
importScripts("resource://mosaic/modules/vendor/argon2.umd.min.js");

/**
 * One key asked for (Vault.sys.mjs: stretch): Argon2id of `password` and
 * `salt`, with that memory, those passes and lanes. Answered { id, key (32
 * bytes) }, or { id, error }; the password's bytes are zeroed either way.
 *
 * @param {object} message the message event
 * @param {{ id: number, password: Uint8Array, salt: Uint8Array, memory: number,
 *   passes: number, lanes: number }} message.data memory: KiB
 */
onmessage = async ({ data }) => {
  const { id, password, salt, memory, passes, lanes } = data;
  try {
    const key = await hashwasm.argon2id({
      password,
      salt,
      parallelism: lanes,
      iterations: passes,
      memorySize: memory,
      hashLength: 32,
      outputType: "binary",
    });
    postMessage({ id, key }, [key.buffer]);
  } catch (error) {
    postMessage({ id, error: String(error?.message ?? error) });
  } finally {
    password.fill(0);
  }
};
