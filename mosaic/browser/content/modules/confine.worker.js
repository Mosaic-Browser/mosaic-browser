/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global ctypes */

/**
 * @file
 * A folder granted a SID (Confine.sys.mjs: allow), or made to deny it
 * (keepOut), off the main thread: { path, sid, access, deny } in; what went
 * wrong (empty: nothing) out. Windows gives what's in the folder the same,
 * which takes a while in a folder with much in it.
 */

/**
 * A folder to grant or deny, from Confine.sys.mjs's changed: done (grant),
 * and what went wrong posted back ("": nothing).
 *
 * @param {MessageEvent} event
 * @param {{ path: string, sid: string, access: number, deny?: boolean }} event.data
 */
onmessage = ({ data: { path, sid, access, deny } }) => {
  try {
    postMessage(grant(path, sid, access, deny));
  } catch (error) {
    postMessage(String(error?.message ?? error));
  }
};

/**
 * The folder at `path` granted `sid`, to do `access` there and in what's in it,
 * beside what it grants already; or (`deny`) denied it, ahead of what it
 * grants. What went wrong, or "".
 *
 * @param {string} path
 * @param {string} sid as text (S-1-...)
 * @param {number} access Windows' access mask
 * @param {boolean} [deny=false]
 * @returns {string}
 */
function grant(path, sid, access, deny = false) {
  const advapi32 = ctypes.open("advapi32.dll");
  const kernel32 = ctypes.open("kernel32.dll");
  const DWORD = ctypes.uint32_t;
  const PVOID = ctypes.voidptr_t;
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
  const LocalFree = kernel32.declare("LocalFree", ctypes.winapi_abi, PVOID, PVOID);
  const ConvertStringSidToSidW = advapi32.declare(
    "ConvertStringSidToSidW",
    ctypes.winapi_abi,
    ctypes.int,
    ctypes.char16_t.ptr,
    PVOID.ptr,
  );
  const GetNamedSecurityInfoW = advapi32.declare(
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
  );
  const SetNamedSecurityInfoW = advapi32.declare(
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
  );
  const SetEntriesInAclW = advapi32.declare(
    "SetEntriesInAclW",
    ctypes.winapi_abi,
    DWORD,
    DWORD,
    EXPLICIT_ACCESS_W.ptr,
    PVOID,
    PVOID.ptr,
  );
  const SE_FILE_OBJECT = 1;
  const DACL_SECURITY_INFORMATION = 0x4;
  const dacl = PVOID();
  const sd = PVOID();
  let error = GetNamedSecurityInfoW(
    path,
    SE_FILE_OBJECT,
    DACL_SECURITY_INFORMATION,
    null,
    null,
    dacl.address(),
    null,
    sd.address(),
  );
  if (error) return `its permissions unread: ${error}`;
  const sidBytes = PVOID();
  const merged = PVOID();
  try {
    if (!ConvertStringSidToSidW(sid, sidBytes.address())) return `no SID: ${ctypes.winLastError}`;
    const entry = new EXPLICIT_ACCESS_W();
    entry.grfAccessPermissions = access;
    entry.grfAccessMode = deny ? 3 : 1; // DENY_ACCESS, GRANT_ACCESS
    entry.grfInheritance = 3; // SUB_CONTAINERS_AND_OBJECTS_INHERIT
    entry.Trustee.TrusteeForm = 0; // TRUSTEE_IS_SID
    entry.Trustee.TrusteeType = 0; // TRUSTEE_IS_UNKNOWN
    entry.Trustee.ptstrName = sidBytes;
    error = SetEntriesInAclW(1, entry.address(), dacl, merged.address());
    if (error) return `not granted: ${error}`;
    error = SetNamedSecurityInfoW(path, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, null, null, merged, null);
    return error ? `not set: ${error}` : "";
  } finally {
    if (!merged.isNull()) LocalFree(merged);
    if (!sidBytes.isNull()) LocalFree(sidBytes);
    LocalFree(sd);
  }
}
