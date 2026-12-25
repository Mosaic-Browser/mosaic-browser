/**
 * @file
 * What's asked of a Linux desktop over D-Bus, off the browser's main thread as
 * it waits for the answers (Native.sys.mjs: askDesktop). Given { id, op },
 * answered { id, result }: true or false, or null if nothing could say.
 *  - 'locked': whether the screen's locked, by the desktop's lock screen or by
 *    logind, which it tells (one of them answers on any desktop);
 *  - 'keyring': whether its keyring (KWallet, GNOME's) is there and open:
 *    asked for a secret while it isn't, it would ask the user to open it.
 */
/* global ctypes */

const SYSTEM = 1; // (G_BUS_TYPE_SYSTEM)
const SESSION = 2; // (G_BUS_TYPE_SESSION)
const NO_AUTO_START = 1; // (G_DBUS_CALL_FLAGS_NO_AUTO_START: what isn't running isn't started to be asked)
const LONGEST = 1000; // ms, for one answer
const BOOLEAN = "b".charCodeAt(0);
const VARIANT = "v".charCodeAt(0);

let gio = null;
const buses = new Map();

/**
 * GLib's functions, loaded the first time. (Its objects are all pointers here.)
 *
 * @returns {object}
 */
function load() {
  if (gio) return gio;
  const P = ctypes.voidptr_t;
  const { int: INT, char: CHAR, void_t: VOID } = ctypes;
  const lib = ctypes.open("libgio-2.0.so.0"); // (GObject's and GLib's come with it)
  const declare = (name, ...types) => lib.declare(name, ctypes.default_abi, ...types);
  gio = {
    bus: declare("g_bus_get_sync", P, INT, P, P),
    call: declare(
      "g_dbus_connection_call_sync",
      P,
      P,
      CHAR.ptr,
      CHAR.ptr,
      CHAR.ptr,
      CHAR.ptr,
      P,
      CHAR.ptr,
      INT,
      INT,
      P,
      P,
    ),
    parse: declare("g_variant_parse", P, P, CHAR.ptr, P, P, P),
    child: declare("g_variant_get_child_value", P, P, ctypes.size_t),
    inner: declare("g_variant_get_variant", P, P),
    classify: declare("g_variant_classify", INT, P),
    boolean: declare("g_variant_get_boolean", INT, P),
    release: declare("g_variant_unref", VOID, P),
  };
  return gio;
}

/**
 * What a D-Bus method that answers with a boolean says.
 *
 * @param {number} bus SYSTEM or SESSION
 * @param {string} service
 * @param {string} path
 * @param {string} method with its interface, "org.freedesktop.ScreenSaver.GetActive"
 * @param {string|null} [given=null] what it's given, as GVariant's text
 * @returns {boolean|null} null if it can't be asked, or says something else
 */
function ask(bus, service, path, method, given = null) {
  const g = load();
  if (!buses.has(bus)) buses.set(bus, g.bus(bus, null, null)); // (kept: the one connection the browser has)
  const connection = buses.get(bus);
  if (connection.isNull()) {
    buses.delete(bus);
    return null;
  }
  const dot = method.lastIndexOf(".");
  const args = given === null ? null : g.parse(null, given, null, null, null);
  const held = [args];
  try {
    if (args?.isNull()) return null;
    let value = g.call(
      connection,
      service,
      path,
      method.slice(0, dot),
      method.slice(dot + 1),
      args,
      null,
      NO_AUTO_START,
      LONGEST,
      null,
      null,
    );
    if (value.isNull()) return null;
    held.push(value);
    held.push((value = g.child(value, 0))); // (an answer's a tuple; a property's in a variant in it)
    while (g.classify(value) === VARIANT) held.push((value = g.inner(value)));
    return g.classify(value) === BOOLEAN ? g.boolean(value) !== 0 : null;
  } finally {
    for (const one of held) if (one && !one.isNull()) g.release(one);
  }
}

/**
 * A property that's a boolean.
 *
 * @param {number} bus
 * @param {string} service
 * @param {string} path
 * @param {string} from its interface
 * @param {string} name
 * @returns {boolean|null} as ask's
 */
const property = (bus, service, path, from, name) =>
  ask(bus, service, path, "org.freedesktop.DBus.Properties.Get", `('${from}', '${name}')`);

const OPS = {
  locked() {
    const said = [
      ask(
        SESSION,
        "org.freedesktop.ScreenSaver",
        "/org/freedesktop/ScreenSaver",
        "org.freedesktop.ScreenSaver.GetActive",
      ),
      property(
        SYSTEM,
        "org.freedesktop.login1",
        "/org/freedesktop/login1/session/auto",
        "org.freedesktop.login1.Session",
        "LockedHint",
      ),
    ];
    return said.includes(true) ? true : said.includes(false) ? false : null;
  },
  keyring() {
    // (Without its library, Firefox would keep the secret in the profile instead.)
    try {
      ctypes.open("libsecret-1.so.0").close();
    } catch {
      return null;
    }
    const locked = property(
      SESSION,
      "org.freedesktop.secrets",
      "/org/freedesktop/secrets/aliases/default",
      "org.freedesktop.Secret.Collection",
      "Locked",
    );
    return locked === null ? null : !locked;
  },
};

onmessage = ({ data: { id, op } }) => {
  let result = null;
  try {
    result = OPS[op]();
  } catch {}
  postMessage({ id, result });
};
