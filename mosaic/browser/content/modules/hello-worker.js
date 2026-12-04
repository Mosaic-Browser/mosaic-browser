/**
 * @file
 * Windows Hello's own key for the passwords' vault (Vault.sys.mjs asks):
 * an RSA key Windows makes and keeps for this account (the Microsoft
 * Passport key storage provider: in the computer's security chip, the TPM,
 * where it has one), which never leaves it. It signs the vault's fixed
 * challenge, asking Windows Hello every time (a face, a finger, the PIN),
 * which no other program can answer for the user; the vault's key is
 * sealed by what that signature makes. (Decrypting, and encrypting to it,
 * which anyone can, are for vaults from before: not trusted any more.) Here, off the main thread: Windows'
 * question waits for its answer. (js-ctypes, as Native.sys.mjs.)
 */
/* eslint-env worker */
/* global ctypes */

const PROVIDER = "Microsoft Passport Key Storage Provider";
const NCRYPT_OVERWRITE_KEY_FLAG = 0x80;
const NCRYPT_PAD_PKCS1_FLAG = 0x2;
const NCRYPT_ALLOW_DECRYPT_FLAG = 0x1;
const NCRYPT_ALLOW_SIGNING_FLAG = 0x2;
const NGC_AUTH_MANDATORY = 0x1; // NCRYPT_NGC_CACHE_TYPE_PROPERTY_AUTH_MANDATORY_FLAG: asked every time
const TOKEN_QUERY = 0x0008;
const TOKEN_USER = 1;
const RSA_BITS = 2048;
// What Windows says when the user doesn't answer, or can't.
const CANCELLED = [0x80090036, 0x8010006e, 0x800704c7].map((code) => code | 0); // NTE_USER_CANCELLED, SCARD_W_CANCELLED_BY_USER, ERROR_CANCELLED
const NO_KEY = [0x80090016, 0x8009000d].map((code) => code | 0); // NTE_BAD_KEYSET, NTE_NO_KEY

let api = null;

/**
 * Windows' functions used here (ncrypt's for the key, and those that find the
 * account's SID), declared the first time they're needed, with the types
 * they're called with.
 *
 * @returns {object} each by its name without "NCrypt" (OpenKey, SignHash...),
 *   and the types HANDLE, DWORD and BYTES
 */
function load() {
  if (api) return api;
  const winapi = ctypes.winapi_abi;
  const STATUS = ctypes.int32_t;
  const HANDLE = ctypes.uintptr_t;
  const DWORD = ctypes.uint32_t;
  const WSTR = ctypes.char16_t.ptr;
  const BYTES = ctypes.uint8_t.ptr;
  const ncrypt = ctypes.open("ncrypt.dll");
  const advapi32 = ctypes.open("advapi32.dll");
  const kernel32 = ctypes.open("kernel32.dll");
  api = {
    HANDLE,
    DWORD,
    BYTES,
    OpenStorageProvider: ncrypt.declare("NCryptOpenStorageProvider", winapi, STATUS, HANDLE.ptr, WSTR, DWORD),
    CreatePersistedKey: ncrypt.declare("NCryptCreatePersistedKey", winapi, STATUS, HANDLE, HANDLE.ptr, WSTR, WSTR, DWORD, DWORD),
    OpenKey: ncrypt.declare("NCryptOpenKey", winapi, STATUS, HANDLE, HANDLE.ptr, WSTR, DWORD, DWORD),
    SetProperty: ncrypt.declare("NCryptSetProperty", winapi, STATUS, HANDLE, WSTR, BYTES, DWORD, DWORD),
    FinalizeKey: ncrypt.declare("NCryptFinalizeKey", winapi, STATUS, HANDLE, DWORD),
    Encrypt: ncrypt.declare("NCryptEncrypt", winapi, STATUS, HANDLE, BYTES, DWORD, ctypes.voidptr_t, BYTES, DWORD, DWORD.ptr, DWORD),
    Decrypt: ncrypt.declare("NCryptDecrypt", winapi, STATUS, HANDLE, BYTES, DWORD, ctypes.voidptr_t, BYTES, DWORD, DWORD.ptr, DWORD),
    SignHash: ncrypt.declare("NCryptSignHash", winapi, STATUS, HANDLE, ctypes.voidptr_t, BYTES, DWORD, BYTES, DWORD, DWORD.ptr, DWORD),
    DeleteKey: ncrypt.declare("NCryptDeleteKey", winapi, STATUS, HANDLE, DWORD),
    FreeObject: ncrypt.declare("NCryptFreeObject", winapi, STATUS, HANDLE),
    GetCurrentProcess: kernel32.declare("GetCurrentProcess", winapi, ctypes.voidptr_t),
    CloseHandle: kernel32.declare("CloseHandle", winapi, ctypes.int32_t, ctypes.voidptr_t),
    LocalFree: kernel32.declare("LocalFree", winapi, ctypes.voidptr_t, ctypes.voidptr_t),
    OpenProcessToken: advapi32.declare("OpenProcessToken", winapi, ctypes.int32_t, ctypes.voidptr_t, DWORD, ctypes.voidptr_t.ptr),
    GetTokenInformation: advapi32.declare("GetTokenInformation", winapi, ctypes.int32_t, ctypes.voidptr_t, ctypes.int32_t, ctypes.voidptr_t, DWORD, DWORD.ptr),
    ConvertSidToStringSid: advapi32.declare("ConvertSidToStringSidW", winapi, ctypes.int32_t, ctypes.voidptr_t, WSTR.ptr),
  };
  return api;
}

/**
 * Windows turned something down: which function, and the status it gave
 * (`status`, by which the user's cancelling and a key that's gone are told
 * apart).
 */
class HelloError extends Error {
  /**
   * `what` failed with `status`: its message says both, the status in hex.
   *
   * @param {string} what Windows' function, or the property being set
   * @param {number} status what Windows gave back (kept as a signed 32-bit
   *   number)
   */
  constructor(what, status) {
    super(`${what}: 0x${(status >>> 0).toString(16)}`);
    this.status = status | 0;
  }
}

/**
 * Nothing if `status` is 0 (Windows did it); otherwise a HelloError for `what`.
 *
 * @param {string} what Windows' function, or the property being set
 * @param {number} status
 * @throws {HelloError} if `status` isn't 0
 */
function check(what, status) {
  if (status !== 0) throw new HelloError(what, status);
}

/**
 * The account's SID, as Windows Hello's keys are named by it.
 *
 * @returns {string} "S-1-5-21-..."
 */
function sid() {
  const w = load();
  const token = ctypes.voidptr_t();
  if (!w.OpenProcessToken(w.GetCurrentProcess(), TOKEN_QUERY, token.address())) throw new Error("OpenProcessToken failed");
  try {
    const buffer = ctypes.uint8_t.array(512)();
    const length = w.DWORD(0);
    if (!w.GetTokenInformation(token, TOKEN_USER, buffer.address(), 512, length.address())) throw new Error("GetTokenInformation failed");
    // (TOKEN_USER starts with the SID's address.)
    const sidPointer = ctypes.cast(buffer.address(), ctypes.voidptr_t.ptr).contents;
    const text = ctypes.char16_t.ptr();
    if (!w.ConvertSidToStringSid(sidPointer, text.address())) throw new Error("ConvertSidToStringSid failed");
    try {
      return text.readString();
    } finally {
      w.LocalFree(ctypes.cast(text, ctypes.voidptr_t));
    }
  } finally {
    w.CloseHandle(token);
  }
}

/**
 * Windows Hello's key storage provider, opened: its handle, for the caller to
 * free. A HelloError if Windows has none.
 *
 * @returns {object} a ctypes handle
 */
function provider() {
  const w = load();
  const handle = w.HANDLE(0);
  check("NCryptOpenStorageProvider", w.OpenStorageProvider(handle.address(), PROVIDER, 0));
  return handle;
}

/**
 * A number (a DWORD) set as key `key`'s property `name`. Answers Windows'
 * status, not checked here.
 *
 * @param {object} key the key's handle
 * @param {string} name
 * @param {number} value
 * @returns {number} 0: set
 */
function setNumber(key, name, value) {
  const w = load();
  const number = w.DWORD(value);
  return w.SetProperty(key, name, ctypes.cast(number.address(), w.BYTES), 4, 0);
}

/**
 * Where Windows' question is shown (over `hwnd`), and what it says.
 *
 * @param {object} key the key's handle
 * @param {string} hwnd the window's handle ("0x..."); '': over no window
 * @param {string} message none: Windows' own words
 */
function setAsking(key, hwnd, message) {
  const w = load();
  if (hwnd) {
    const handle = w.HANDLE(ctypes.UInt64(hwnd));
    w.SetProperty(key, "HWND Handle", ctypes.cast(handle.address(), w.BYTES), w.HANDLE.size, 0);
  }
  if (message) {
    const text = ctypes.char16_t.array()(String(message));
    w.SetProperty(key, "Use Context", ctypes.cast(text.address(), w.BYTES), text.constructor.size, 0);
  }
}

/**
 * What `fn(key)` answers, our key (`name`) opened for it and closed again
 * after. A HelloError if it can't be opened (there's none by that name, say).
 *
 * @param {string} name the key's, as `about` gives it
 * @param {(key: object) => *} fn handed the key's handle
 * @returns {*}
 */
function withKey(name, fn) {
  const w = load();
  const prov = provider();
  const key = w.HANDLE(0);
  let opened = false;
  try {
    check("NCryptOpenKey", w.OpenKey(prov, key.address(), name, 0, 0));
    opened = true;
    return fn(key);
  } finally {
    if (opened) w.FreeObject(key);
    w.FreeObject(prov);
  }
}

/**
 * Bytes copied into an array Windows can be handed.
 *
 * @param {Uint8Array} data
 * @returns {object} a ctypes array of bytes, as long
 */
function bytesIn(data) {
  const array = ctypes.uint8_t.array(data.length)();
  for (let i = 0; i < data.length; i++) array[i] = data[i];
  return array;
}

/**
 * The first `length` bytes of an array Windows filled, copied out.
 *
 * @param {object} array a ctypes array of bytes
 * @param {number} length
 * @returns {Uint8Array}
 */
function bytesOut(array, length) {
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) out[i] = array[i];
  return out;
}

/**
 * Every byte of `array` set to 0: a secret not left in memory.
 *
 * @param {object} array a ctypes array of bytes
 */
function zero(array) {
  for (let i = 0; i < array.length; i++) array[i] = 0;
}

/**
 * What the worker does, by the `op` a message names. Each is handed the rest of
 * the message, and what it answers is posted back; a HelloError if Windows
 * turns it down.
 */
const ops = {
  /**
   * Whether Windows has Windows Hello's keys here at all, and this
   * account's name for ours (`suffix`: the profile's).
   *
   * @param {object} options
   * @param {string} options.suffix
   * @returns {{ available: boolean, name: string }}
   */
  about({ suffix }) {
    let available = true;
    try {
      load().FreeObject(provider());
    } catch {
      available = false;
    }
    return { available, name: `${sid()}//Mosaic/${suffix}/vault` };
  },

  /**
   * Our key made (in place of one there was): Windows asks it's the user.
   *
   * @param {object} options
   * @param {string} options.name the key's, as `about` gives it
   * @param {string} options.hwnd the window Windows' question is shown over
   *   ("0x..."); '': none
   * @param {string} options.message what the question says
   * @returns {boolean} true (it fails otherwise)
   */
  create({ name, hwnd, message }) {
    const w = load();
    const prov = provider();
    const key = w.HANDLE(0);
    let made = false;
    try {
      check("NCryptCreatePersistedKey", w.CreatePersistedKey(prov, key.address(), "RSA", name, 0, NCRYPT_OVERWRITE_KEY_FLAG));
      made = true;
      check("Length", setNumber(key, "Length", RSA_BITS));
      check("Key Usage", setNumber(key, "Key Usage", NCRYPT_ALLOW_DECRYPT_FLAG | NCRYPT_ALLOW_SIGNING_FLAG));
      // (Asked every time it decrypts; older Windows names it otherwise.)
      if (setNumber(key, "NgcCacheType", NGC_AUTH_MANDATORY) !== 0) check("NgcCacheTypeProperty", setNumber(key, "NgcCacheTypeProperty", NGC_AUTH_MANDATORY));
      setAsking(key, hwnd, message);
      check("NCryptFinalizeKey", w.FinalizeKey(key, 0));
      return true;
    } finally {
      if (made) w.FreeObject(key);
      w.FreeObject(prov);
    }
  },

  /**
   * `data` encrypted to our key: no question asked.
   *
   * @param {object} options
   * @param {string} options.name the key's
   * @param {Uint8Array} options.data zeroed once it's encrypted
   * @returns {Uint8Array}
   */
  encrypt({ name, data }) {
    const w = load();
    return withKey(name, (key) => {
      const input = bytesIn(data);
      const output = ctypes.uint8_t.array(RSA_BITS / 8)();
      const length = w.DWORD(0);
      try {
        check("NCryptEncrypt", w.Encrypt(key, input, data.length, null, output, output.length, length.address(), NCRYPT_PAD_PKCS1_FLAG));
        return bytesOut(output, length.value);
      } finally {
        zero(input);
        data.fill(0);
      }
    });
  },

  /**
   * `data` decrypted with our key: Windows asks it's the user, first.
   *
   * @param {object} options
   * @param {string} options.name the key's
   * @param {Uint8Array} options.data
   * @param {string} options.hwnd the window Windows' question is shown over
   *   ("0x..."); '': none
   * @param {string} options.message what the question says
   * @returns {Uint8Array}
   */
  decrypt({ name, data, hwnd, message }) {
    const w = load();
    return withKey(name, (key) => {
      setAsking(key, hwnd, message);
      const input = bytesIn(data);
      const output = ctypes.uint8_t.array(RSA_BITS / 8)();
      const length = w.DWORD(0);
      try {
        check("NCryptDecrypt", w.Decrypt(key, input, data.length, null, output, output.length, length.address(), NCRYPT_PAD_PKCS1_FLAG));
        return bytesOut(output, length.value);
      } finally {
        zero(output);
      }
    });
  },

  /**
   * `hash` (a SHA-256, of the vault's fixed challenge) signed with our key
   * (PKCS #1 v1.5: the same signature each time): Windows asks it's the
   * user, first. What only that can make, the vault's key is sealed by
   * (Vault.sys.mjs: helloKeyOf), not by what anyone can encrypt to it.
   *
   * @param {object} options
   * @param {string} options.name the key's
   * @param {Uint8Array} options.hash
   * @param {string} options.hwnd the window Windows' question is shown over
   *   ("0x..."); '': none
   * @param {string} options.message what the question says
   * @returns {Uint8Array} the signature
   */
  sign({ name, hash, hwnd, message }) {
    const w = load();
    return withKey(name, (key) => {
      setAsking(key, hwnd, message);
      const PADDING = ctypes.StructType("BCRYPT_PKCS1_PADDING_INFO", [{ pszAlgId: ctypes.char16_t.ptr }]);
      const algorithm = ctypes.char16_t.array()("SHA256");
      const padding = new PADDING(ctypes.cast(algorithm.address(), ctypes.char16_t.ptr));
      const input = bytesIn(hash);
      const output = ctypes.uint8_t.array(RSA_BITS / 8)();
      const length = w.DWORD(0);
      try {
        check("NCryptSignHash", w.SignHash(key, ctypes.cast(padding.address(), ctypes.voidptr_t), input, hash.length, output, output.length, length.address(), NCRYPT_PAD_PKCS1_FLAG));
        return bytesOut(output, length.value);
      } finally {
        zero(output);
      }
    });
  },

  /**
   * Our key deleted.
   *
   * @param {object} options
   * @param {string} options.name the key's
   * @returns {boolean} true, if it was gone already too
   */
  delete({ name }) {
    const w = load();
    const prov = provider();
    const key = w.HANDLE(0);
    try {
      const status = w.OpenKey(prov, key.address(), name, 0, 0);
      if (status !== 0) {
        if (NO_KEY.includes(status | 0)) return true; // (gone already)
        throw new HelloError("NCryptOpenKey", status);
      }
      // (NCryptDeleteKey frees the key's handle itself.)
      check("NCryptDeleteKey", w.DeleteKey(key, 0));
      return true;
    } finally {
      w.FreeObject(prov);
    }
  },
};

/**
 * A message from Vault.sys.mjs (helloCall): { id, op, and what the op takes }.
 * The op's done and what it answers posted back under the same `id`: { id,
 * result }; or, if it failed, { id, error, status, cancelled, noKey }
 * (`cancelled`: the user didn't answer Windows; `noKey`: our key isn't there).
 *
 * @param {MessageEvent} event
 * @param {object} event.data
 * @param {number} event.data.id the question's, sent back with its answer
 * @param {string} event.data.op one of `ops`
 */
onmessage = ({ data: { id, op, ...args } }) => {
  try {
    const result = ops[op](args);
    postMessage({ id, result }, result instanceof Uint8Array ? [result.buffer] : []);
  } catch (error) {
    const status = error.status ?? 0;
    postMessage({ id, error: String(error.message ?? error), status, cancelled: CANCELLED.includes(status), noKey: NO_KEY.includes(status) });
  }
};
