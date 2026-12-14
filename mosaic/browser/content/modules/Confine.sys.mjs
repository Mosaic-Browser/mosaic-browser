/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * @file
 * The programs we start that read the internet's data all day (tor.exe,
 * transmission-daemon.exe),
 * started with less than the browser has: a Windows token made from the
 * browser's own, restricted and at low integrity, as Firefox starts its own
 * socket process. With it, a bug in the program, made use of from the
 * network, can't read the user's files (Documents, the profile, its
 * passwords), write anywhere but its own folder, or reach the browser's
 * process; the job it's started in (Subprocess, given the token: patches/
 * toolkit-modules-subprocess-subprocess_win.worker.js.patch) lets it start
 * nothing else, nor reach the desktop or the clipboard, and ends it with the
 * browser. What it can still do: connect out, and listen on this computer
 * (127.0.0.1) for the browser.
 *
 * How: the token's every access is checked twice, against the user's
 * groups as ever and against a short list (its restricting SIDs: Everyone,
 * Users, Restricted, the logon session's, and one of its own, made from the
 * program's name and the profile, so another profile's can't reach its
 * folder). The user's own files grant only the user, so they're out of
 * reach; the system's and the program folder's grant Users, so it starts.
 * Its own folder grants the SID of its own, and is labelled low integrity
 * so it can write there and nowhere else.
 *
 * The torrents' service (transmission-daemon.exe) writes where the user
 * downloads, which is medium integrity and can't be labelled low; it's
 * started restricted the same way, but at the browser's integrity and
 * without the logon session's SID (which, at that integrity, would let it
 * read the browser's memory: Windows grants the logon session reading its
 * processes). Each folder it downloads into is granted its SID (allow),
 * once: it reads and writes there and in its own folder, and nowhere else
 * of the user's.
 *
 * mosaic.helpers.confined (true) false: started as before, with the
 * browser's own token (should it fail to start on some Windows).
 */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  ctypes: "resource://gre/modules/ctypes.sys.mjs",
});

export const CONFINED = "mosaic.helpers.confined";

const TOKEN_ACCESS = 0x0001 | 0x0002 | 0x0008 | 0x0080; // assign primary, duplicate, query, adjust default
const DISABLE_MAX_PRIVILEGE = 0x1;
const TOKEN_USER = 1;
const TOKEN_DEFAULT_DACL = 6;
const TOKEN_INTEGRITY_LEVEL = 25;
const TOKEN_LOGON_SID = 28;
const SE_GROUP_INTEGRITY = 0x20;
const SE_FILE_OBJECT = 1;
const DACL_SECURITY_INFORMATION = 0x4;
const LABEL_SECURITY_INFORMATION = 0x10;
const PROTECTED_DACL_SECURITY_INFORMATION = 0x80000000;
const GRANT_ACCESS = 1;
const SUB_CONTAINERS_AND_OBJECTS_INHERIT = 3;
const TRUSTEE_IS_SID = 0;
const TRUSTEE_IS_WELL_KNOWN_GROUP = 5;
const READ_EXECUTE = 0x1200a9;
const MODIFY = 0x1301bf;
const LOW_INTEGRITY = "S-1-16-4096";
const ADMINISTRATORS = "S-1-5-32-544";
const RESTRICTING = ["S-1-1-0", "S-1-5-32-545", "S-1-5-12"]; // Everyone, Users, Restricted

let api = null;
/**
 * Windows' functions and structures used here (advapi32's and kernel32's,
 * through ctypes), declared as they're first needed, once.
 *
 * @returns {object}
 */
function winapi() {
  if (api) return api;
  const { ctypes } = lazy;
  const advapi32 = ctypes.open("advapi32.dll");
  const kernel32 = ctypes.open("kernel32.dll");
  const BOOL = ctypes.int;
  const DWORD = ctypes.uint32_t;
  const HANDLE = ctypes.voidptr_t;
  const PVOID = ctypes.voidptr_t;
  const SID_AND_ATTRIBUTES = new ctypes.StructType("SID_AND_ATTRIBUTES", [{ Sid: PVOID }, { Attributes: DWORD }]);
  const TOKEN_GROUPS_1 = new ctypes.StructType("TOKEN_GROUPS_1", [
    { GroupCount: DWORD },
    { Group: SID_AND_ATTRIBUTES },
  ]);
  const TOKEN_DEFAULT_DACL_T = new ctypes.StructType("TOKEN_DEFAULT_DACL", [{ DefaultDacl: PVOID }]);
  const TRUSTEE_W = new ctypes.StructType("TRUSTEE_W", [
    { pMultipleTrustee: PVOID },
    { MultipleTrusteeOperation: ctypes.int },
    { TrusteeForm: ctypes.int },
    { TrusteeType: ctypes.int },
    { ptstrName: PVOID },
  ]);
  const EXPLICIT_ACCESS_W = new ctypes.StructType("EXPLICIT_ACCESS_W", [
    { grfAccessPermissions: DWORD },
    { grfAccessMode: ctypes.int },
    { grfInheritance: DWORD },
    { Trustee: TRUSTEE_W },
  ]);
  const ACL_T = new ctypes.StructType("ACL", [
    { AclRevision: ctypes.uint8_t },
    { Sbz1: ctypes.uint8_t },
    { AclSize: ctypes.uint16_t },
    { AceCount: ctypes.uint16_t },
    { Sbz2: ctypes.uint16_t },
  ]);
  const ACCESS_ALLOWED_ACE = new ctypes.StructType("ACCESS_ALLOWED_ACE", [
    { AceType: ctypes.uint8_t },
    { AceFlags: ctypes.uint8_t },
    { AceSize: ctypes.uint16_t },
    { Mask: DWORD },
    { SidStart: DWORD },
  ]);
  api = {
    ctypes,
    ACL_T,
    ACCESS_ALLOWED_ACE,
    DWORD,
    HANDLE,
    PVOID,
    SID_AND_ATTRIBUTES,
    TOKEN_GROUPS_1,
    TOKEN_DEFAULT_DACL_T,
    EXPLICIT_ACCESS_W,
    GetCurrentProcess: kernel32.declare("GetCurrentProcess", ctypes.winapi_abi, HANDLE),
    CloseHandle: kernel32.declare("CloseHandle", ctypes.winapi_abi, BOOL, HANDLE),
    LocalFree: kernel32.declare("LocalFree", ctypes.winapi_abi, PVOID, PVOID),
    OpenProcessToken: advapi32.declare("OpenProcessToken", ctypes.winapi_abi, BOOL, HANDLE, DWORD, HANDLE.ptr),
    GetTokenInformation: advapi32.declare(
      "GetTokenInformation",
      ctypes.winapi_abi,
      BOOL,
      HANDLE,
      ctypes.int,
      PVOID,
      DWORD,
      DWORD.ptr,
    ),
    SetTokenInformation: advapi32.declare(
      "SetTokenInformation",
      ctypes.winapi_abi,
      BOOL,
      HANDLE,
      ctypes.int,
      PVOID,
      DWORD,
    ),
    CreateRestrictedToken: advapi32.declare(
      "CreateRestrictedToken",
      ctypes.winapi_abi,
      BOOL,
      HANDLE,
      DWORD,
      DWORD,
      SID_AND_ATTRIBUTES.ptr,
      DWORD,
      PVOID,
      DWORD,
      SID_AND_ATTRIBUTES.ptr,
      HANDLE.ptr,
    ),
    GetLengthSid: advapi32.declare("GetLengthSid", ctypes.winapi_abi, DWORD, PVOID),
    ConvertStringSidToSidW: advapi32.declare(
      "ConvertStringSidToSidW",
      ctypes.winapi_abi,
      BOOL,
      ctypes.char16_t.ptr,
      PVOID.ptr,
    ),
    ConvertSidToStringSidW: advapi32.declare(
      "ConvertSidToStringSidW",
      ctypes.winapi_abi,
      BOOL,
      PVOID,
      ctypes.char16_t.ptr.ptr,
    ),
    ConvertStringSecurityDescriptorToSecurityDescriptorW: advapi32.declare(
      "ConvertStringSecurityDescriptorToSecurityDescriptorW",
      ctypes.winapi_abi,
      BOOL,
      ctypes.char16_t.ptr,
      DWORD,
      PVOID.ptr,
      DWORD.ptr,
    ),
    GetSecurityDescriptorDacl: advapi32.declare(
      "GetSecurityDescriptorDacl",
      ctypes.winapi_abi,
      BOOL,
      PVOID,
      BOOL.ptr,
      PVOID.ptr,
      BOOL.ptr,
    ),
    GetSecurityDescriptorSacl: advapi32.declare(
      "GetSecurityDescriptorSacl",
      ctypes.winapi_abi,
      BOOL,
      PVOID,
      BOOL.ptr,
      PVOID.ptr,
      BOOL.ptr,
    ),
    GetNamedSecurityInfoW: advapi32.declare(
      "GetNamedSecurityInfoW",
      ctypes.winapi_abi,
      DWORD,
      ctypes.char16_t.ptr,
      ctypes.int,
      DWORD,
      PVOID,
      PVOID,
      PVOID.ptr,
      PVOID,
      PVOID.ptr,
    ),
    SetNamedSecurityInfoW: advapi32.declare(
      "SetNamedSecurityInfoW",
      ctypes.winapi_abi,
      DWORD,
      ctypes.char16_t.ptr,
      ctypes.int,
      DWORD,
      PVOID,
      PVOID,
      PVOID,
      PVOID,
    ),
    SetEntriesInAclW: advapi32.declare(
      "SetEntriesInAclW",
      ctypes.winapi_abi,
      DWORD,
      DWORD,
      EXPLICIT_ACCESS_W.ptr,
      PVOID,
      PVOID.ptr,
    ),
    GetAce: advapi32.declare("GetAce", ctypes.winapi_abi, BOOL, PVOID, DWORD, PVOID.ptr),
    EqualSid: advapi32.declare("EqualSid", ctypes.winapi_abi, BOOL, PVOID, PVOID),
  };
  return api;
}

/**
 * A SID's binary form (freed with LocalFree), from its text.
 *
 * @param {string} text S-1-...
 * @returns {object} a ctypes pointer to it
 */
function sidOf(text) {
  const w = winapi();
  const sid = w.PVOID();
  if (!w.ConvertStringSidToSidW(text, sid.address())) throw new Error(`No SID ${text}: ${lazy.ctypes.winLastError}`);
  return sid;
}

/**
 * A SID's text (S-1-...), from its binary form.
 *
 * @param {object} sid a ctypes pointer to it
 * @returns {string}
 */
function sidText(sid) {
  const w = winapi();
  const out = lazy.ctypes.char16_t.ptr();
  if (!w.ConvertSidToStringSidW(sid, out.address())) throw new Error(`A SID unread: ${lazy.ctypes.winLastError}`);
  try {
    return out.readString();
  } finally {
    w.LocalFree(lazy.ctypes.cast(out, w.PVOID));
  }
}

/**
 * A security descriptor from SDDL `text`, used (`use(sd)`) and freed.
 *
 * @param {string} text
 * @param {(sd: object) => *} use handed a ctypes pointer to it
 * @returns {*} what `use` gave back
 */
function withDescriptor(text, use) {
  const w = winapi();
  const sd = w.PVOID();
  if (!w.ConvertStringSecurityDescriptorToSecurityDescriptorW(text, 1, sd.address(), null))
    throw new Error(`No security descriptor: ${lazy.ctypes.winLastError}`);
  try {
    return use(sd);
  } finally {
    w.LocalFree(sd);
  }
}

/**
 * What the browser's token says, read into a buffer (`cls`: TOKEN_*).
 *
 * @param {object} token its handle (ctypes)
 * @param {number} cls
 * @returns {object} a ctypes array of bytes
 */
function tokenInfo(token, cls) {
  const w = winapi();
  const needed = w.DWORD();
  w.GetTokenInformation(token, cls, null, 0, needed.address());
  if (!needed.value) throw new Error(`Token information ${cls} unread: ${lazy.ctypes.winLastError}`);
  const buffer = lazy.ctypes.uint8_t.array(needed.value)();
  if (!w.GetTokenInformation(token, cls, buffer.address(), needed.value, needed.address()))
    throw new Error(`Token information ${cls} unread: ${lazy.ctypes.winLastError}`);
  return buffer;
}

/**
 * A program started with less than the browser has (Windows): its SID, the
 * token it's started with, a folder of its own, and the folders it's let read
 * or download into.
 */
export const Confine = {
  /**
   * Whether programs are started confined: on Windows, unless
   * mosaic.helpers.confined is false.
   *
   * @type {boolean}
   */
  get enabled() {
    return Services.appinfo.OS === "WINNT" && Services.prefs.getBoolPref(CONFINED, true);
  },

  /**
   * The SID of `name`'s own (a program, in this profile): S-1-9- and five
   * numbers from a hash of them. (Not an app container's shape, which
   * Windows' icacls would take: a restricted token can't have one.)
   *
   * @param {string} name
   * @returns {string}
   */
  sidFor(name) {
    const hash = Cc["@mozilla.org/security/hash;1"].createInstance(Ci.nsICryptoHash);
    hash.init(Ci.nsICryptoHash.SHA256);
    const bytes = new TextEncoder().encode(
      `Mosaic Browser helper\0${name}\0${Services.dirsvc.get("ProfD", Ci.nsIFile).path}`,
    );
    hash.update(bytes, bytes.length);
    const digest = hash.finish(false);
    const parts = [];
    for (let i = 0; i < 5; i++) {
      let n = 0;
      for (let j = 0; j < 4; j++) n = n * 256 + digest.charCodeAt(i * 4 + j);
      parts.push(n);
    }
    return `S-1-9-${parts.join("-")}`;
  },

  /**
   * `folder` (made if it isn't there) made the program's own: only the
   * user, the system, administrators and the program's SID (`sid`) reach
   * it, and (`low`) it's labelled low integrity, so a program at low
   * integrity can write there. What's in it now takes the same.
   *
   * @param {nsIFile} folder
   * @param {string} sid
   * @param {object} [options={}]
   * @param {boolean} [options.low=true]
   */
  own(folder, sid, { low = true } = {}) {
    if (!folder.exists()) folder.create(Ci.nsIFile.DIRECTORY_TYPE, 0o700);
    const w = winapi();
    const self = this.userSid();
    withDescriptor(
      `D:P(A;OICI;FA;;;${self})(A;OICI;FA;;;SY)(A;OICI;FA;;;BA)(A;OICI;0x${MODIFY.toString(16)};;;${sid})S:(ML;OICI;NW;;;${low ? "LW" : "ME"})`,
      (sd) => {
        const present = lazy.ctypes.int();
        const defaulted = lazy.ctypes.int();
        const dacl = w.PVOID();
        const sacl = w.PVOID();
        if (!w.GetSecurityDescriptorDacl(sd, present.address(), dacl.address(), defaulted.address()))
          throw new Error(`No DACL: ${lazy.ctypes.winLastError}`);
        if (!w.GetSecurityDescriptorSacl(sd, present.address(), sacl.address(), defaulted.address()))
          throw new Error(`No SACL: ${lazy.ctypes.winLastError}`);
        const what =
          (DACL_SECURITY_INFORMATION | PROTECTED_DACL_SECURITY_INFORMATION | LABEL_SECURITY_INFORMATION) >>> 0;
        const error = w.SetNamedSecurityInfoW(folder.path, SE_FILE_OBJECT, what, null, null, dacl, sacl);
        if (error) throw new Error(`${folder.path} not made the helper's: ${error}`);
      },
    );
  },

  /**
   * `folder` (the program's, with what it loads) readable by Users, as
   * Program Files is, where the browser can change it (a build of one's
   * own, under the user's folder): a restricted program reads no folder the
   * user alone is granted. Installed, it already is, and isn't ours to
   * change.
   *
   * @param {nsIFile} folder
   * @returns {boolean} false if it couldn't be made so
   */
  readable(folder) {
    const w = winapi();
    const dacl = w.PVOID();
    const sd = w.PVOID();
    if (
      w.GetNamedSecurityInfoW(
        folder.path,
        SE_FILE_OBJECT,
        DACL_SECURITY_INFORMATION,
        null,
        null,
        dacl.address(),
        null,
        sd.address(),
      )
    )
      return false;
    const users = sidOf("S-1-5-32-545");
    const merged = w.PVOID();
    try {
      const entry = new w.EXPLICIT_ACCESS_W();
      entry.grfAccessPermissions = READ_EXECUTE;
      entry.grfAccessMode = GRANT_ACCESS;
      entry.grfInheritance = SUB_CONTAINERS_AND_OBJECTS_INHERIT;
      entry.Trustee.TrusteeForm = TRUSTEE_IS_SID;
      entry.Trustee.TrusteeType = TRUSTEE_IS_WELL_KNOWN_GROUP;
      entry.Trustee.ptstrName = users;
      if (w.SetEntriesInAclW(1, entry.address(), dacl, merged.address())) return false;
      return !w.SetNamedSecurityInfoW(folder.path, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, null, null, merged, null);
    } finally {
      if (!merged.isNull()) w.LocalFree(merged);
      w.LocalFree(users);
      w.LocalFree(sd);
    }
  },

  /**
   * The user's SID, as text.
   *
   * @returns {string}
   */
  userSid() {
    const w = winapi();
    const token = w.HANDLE();
    if (!w.OpenProcessToken(w.GetCurrentProcess(), 0x0008, token.address()))
      throw new Error(`No token: ${lazy.ctypes.winLastError}`);
    try {
      const buffer = tokenInfo(token, TOKEN_USER);
      const user = lazy.ctypes.cast(buffer.address(), w.SID_AND_ATTRIBUTES.ptr).contents;
      return sidText(user.Sid);
    } finally {
      w.CloseHandle(token);
    }
  },

  /**
   * A token for the program whose SID is `sid`: the browser's, restricted (its privileges
   * but one dropped, Administrators only to deny, its accesses checked
   * again against RESTRICTING, `sid` and, `low`, the logon session's SID),
   * at low integrity (`low`) or the browser's, what it makes reachable by
   * it. { token: its handle's value, for Subprocess.call's `token`, close()
   * once it's started }.
   *
   * @param {string} sid the program's own (sidFor)
   * @param {object} [options={}]
   * @param {boolean} [options.low=true]
   * @returns {{ token: string, close: Function }}
   */
  token(sid, { low = true } = {}) {
    const w = winapi();
    const { ctypes } = lazy;
    const own = w.HANDLE();
    if (!w.OpenProcessToken(w.GetCurrentProcess(), TOKEN_ACCESS, own.address()))
      throw new Error(`No token: ${ctypes.winLastError}`);
    const freed = [];
    const made = w.HANDLE();
    try {
      let logon = null; // (kept while its SID's used)
      let logonGroups = null;
      try {
        if (low) {
          logon = tokenInfo(own, TOKEN_LOGON_SID);
          logonGroups = ctypes.cast(logon.address(), w.TOKEN_GROUPS_1.ptr).contents;
        }
      } catch {}
      const restricting = RESTRICTING.map((text) => {
        const s = sidOf(text);
        freed.push(s);
        return s;
      });
      const mine = sidOf(sid);
      freed.push(mine);
      restricting.push(mine);
      if (logonGroups?.GroupCount > 0) restricting.push(logonGroups.Group.Sid);
      const toRestrict = w.SID_AND_ATTRIBUTES.array(restricting.length)();
      restricting.forEach((s, i) => {
        toRestrict[i].Sid = s;
        toRestrict[i].Attributes = 0;
      });
      const admins = sidOf(ADMINISTRATORS);
      freed.push(admins);
      const toDisable = w.SID_AND_ATTRIBUTES.array(1)();
      toDisable[0].Sid = admins;
      toDisable[0].Attributes = 0;
      if (
        !w.CreateRestrictedToken(
          own,
          DISABLE_MAX_PRIVILEGE,
          1,
          toDisable[0].address(),
          0,
          null,
          restricting.length,
          toRestrict[0].address(),
          made.address(),
        )
      ) {
        throw new Error(`No restricted token: ${ctypes.winLastError}`);
      }
      // (What it makes, its process, threads and events, reachable by it
      // again: by its own SID, not Restricted Code, which every helper's
      // token has, so no helper reaches into another.)
      withDescriptor(`D:(A;;GA;;;${this.userSid()})(A;;GA;;;SY)(A;;GA;;;${sid})`, (sd) => {
        const present = ctypes.int();
        const defaulted = ctypes.int();
        const dacl = w.PVOID();
        if (!w.GetSecurityDescriptorDacl(sd, present.address(), dacl.address(), defaulted.address()))
          throw new Error(`No DACL: ${ctypes.winLastError}`);
        const value = new w.TOKEN_DEFAULT_DACL_T();
        value.DefaultDacl = dacl;
        if (!w.SetTokenInformation(made, TOKEN_DEFAULT_DACL, value.address(), w.TOKEN_DEFAULT_DACL_T.size))
          throw new Error(`Its default DACL not set: ${ctypes.winLastError}`);
      });
      if (low) {
        const lowSid = sidOf(LOW_INTEGRITY);
        freed.push(lowSid);
        const label = new w.SID_AND_ATTRIBUTES();
        label.Sid = lowSid;
        label.Attributes = SE_GROUP_INTEGRITY;
        if (
          !w.SetTokenInformation(
            made,
            TOKEN_INTEGRITY_LEVEL,
            label.address(),
            w.SID_AND_ATTRIBUTES.size + w.GetLengthSid(lowSid),
          )
        ) {
          throw new Error(`Its integrity not lowered: ${ctypes.winLastError}`);
        }
      }
      const handle = made;
      return {
        token: String(ctypes.cast(handle, ctypes.uintptr_t).value),
        close: () => w.CloseHandle(handle),
      };
    } catch (error) {
      if (!made.isNull()) w.CloseHandle(made);
      throw error;
    } finally {
      for (const s of freed) w.LocalFree(s);
      w.CloseHandle(own);
    }
  },

  /**
   * Whether `path`'s folder grants `sid` (itself, or inherited from the
   * folder it's in).
   *
   * @param {string} path
   * @param {string} sid
   * @returns {boolean}
   */
  grants(path, sid) {
    const w = winapi();
    const { ctypes } = lazy;
    const dacl = w.PVOID();
    const sd = w.PVOID();
    if (
      w.GetNamedSecurityInfoW(
        path,
        SE_FILE_OBJECT,
        DACL_SECURITY_INFORMATION,
        null,
        null,
        dacl.address(),
        null,
        sd.address(),
      )
    )
      return false;
    const mine = sidOf(sid);
    try {
      if (dacl.isNull()) return false;
      const count = ctypes.cast(dacl, w.ACL_T.ptr).contents.AceCount;
      for (let i = 0; i < count; i++) {
        const ace = w.PVOID();
        if (!w.GetAce(dacl, i, ace.address())) continue;
        const allowed = ctypes.cast(ace, w.ACCESS_ALLOWED_ACE.ptr).contents;
        // (Allowed, writing in it too.)
        if (allowed.AceType !== 0 || !(allowed.Mask & 0x2)) continue;
        if (w.EqualSid(ctypes.cast(allowed.addressOfField("SidStart"), w.PVOID), mine)) return true;
      }
      return false;
    } finally {
      w.LocalFree(mine);
      w.LocalFree(sd);
    }
  },

  /**
   * `path` (a folder the program downloads into) granted the program's SID
   * (`sid`), to read and write in, what's in it too; once, if it isn't
   * already. Done in a worker (confine.worker.js), as a folder with much in
   * it takes a while: Windows gives what's in it the grant too. Whether it
   * is now.
   *
   * @param {string} path
   * @param {string} sid
   * @returns {Promise<boolean>}
   */
  async allow(path, sid) {
    await IOUtils.makeDirectory(path, { ignoreExisting: true }).catch(() => {});
    if (this.grants(path, sid)) return true;
    const worker = new ChromeWorker("chrome://mosaic/content/modules/confine.worker.js");
    try {
      const error = await new Promise((resolve) => {
        worker.onmessage = (e) => resolve(e.data);
        worker.onerror = (e) => {
          e.preventDefault();
          resolve(String(e.message));
        };
        worker.postMessage({ path, sid, access: MODIFY });
      });
      if (error) console.error("Mosaic Browser: a folder not allowed", path, error);
    } finally {
      worker.terminate();
    }
    return this.grants(path, sid);
  },

  /**
   * What program `name` ("tor") is started with: { token, close } from
   * token() and its `sid` (sidFor), its folder (`folder`, an nsIFile) made its own and the
   * folder it's in (`programFolder`) readable; at low integrity, or
   * (`low` false) the browser's; and `environment`, environment(). Null
   * where it's started as before (turned off, or not Windows). Throws if it
   * can't be made.
   *
   * @param {string} name
   * @param {object} options
   * @param {nsIFile} options.folder
   * @param {nsIFile} options.programFolder
   * @param {boolean} [options.low=true]
   * @returns {{ token: string, close: Function, sid: string, environment:
   *   Record<string, string> }|null}
   * @throws {Error} if the token, or its folder, can't be made
   */
  prepare(name, { folder, programFolder, low = true }) {
    if (!this.enabled) return null;
    const sid = this.sidFor(name);
    this.own(folder, sid, { low });
    this.readable(programFolder);
    return { ...this.token(sid, { low }), sid, environment: this.environment(folder.path) };
  },

  /**
   * The environment a helper gets: only what Windows' own libraries look
   * for, its temporary files in `folder` (its own), none of the browser's
   * (the user's folders, other programs' settings and keys).
   *
   * @param {string} folder its path
   * @returns {Record<string, string>}
   */
  environment(folder) {
    const env = {};
    for (const name of ["SystemRoot", "windir", "SystemDrive", "NUMBER_OF_PROCESSORS", "PROCESSOR_ARCHITECTURE"]) {
      const value = Services.env.get(name);
      if (value) env[name] = value;
    }
    if (env.SystemRoot) env.PATH = PathUtils.join(env.SystemRoot, "System32");
    env.TEMP = env.TMP = folder;
    return env;
  },
};
