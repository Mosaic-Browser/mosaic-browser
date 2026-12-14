/**
 * @file
 * The computer's own DNS asked for names, past Windows' cache and its hosts
 * file, off the browser's main thread as it waits for the answers
 * (DnsPing.sys.mjs). Given [{ name, options }], options more of Windows' own
 * (DNS_QUERY_...); answered with [{ status, ms }], status 0 or Windows' error;
 * or null if Windows couldn't be asked.
 */
/* global ctypes */

const TYPE_A = 1;
const BYPASS_CACHE = 0x8; // (DNS_QUERY_BYPASS_CACHE)
const NO_HOSTS_FILE = 0x40; // (DNS_QUERY_NO_HOSTS_FILE)
const FREE_RECORDS = 1; // (DnsFreeRecordList)

onmessage = ({ data: asks }) => {
  let answers = null;
  let dnsapi = null;
  try {
    dnsapi = ctypes.open("dnsapi.dll");
    const ask = dnsapi.declare(
      "DnsQuery_W",
      ctypes.winapi_abi,
      ctypes.int32_t,
      ctypes.char16_t.ptr,
      ctypes.uint16_t,
      ctypes.uint32_t,
      ctypes.voidptr_t,
      ctypes.voidptr_t.ptr,
      ctypes.voidptr_t,
    );
    const free = dnsapi.declare("DnsFree", ctypes.winapi_abi, ctypes.void_t, ctypes.voidptr_t, ctypes.int32_t);
    answers = asks.map(({ name, options = 0 }) => {
      const records = ctypes.voidptr_t(0);
      const from = performance.now();
      const status = ask(name, TYPE_A, BYPASS_CACHE | NO_HOSTS_FILE | options, null, records.address(), null);
      const ms = performance.now() - from;
      if (!records.isNull()) free(records, FREE_RECORDS);
      return { status, ms };
    });
  } catch {
    answers = null;
  }
  dnsapi?.close();
  postMessage(answers);
};
