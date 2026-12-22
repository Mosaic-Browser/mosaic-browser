/**
 * @file
 * The test's window kept the one in front, to Firefox, while something else
 * is on the desktop: a run with its window shown (not headless) goes on beside
 * whoever's at the computer, and a click into another program closed the menu
 * a check had open, or took the keyboard from the address bar under it.
 *
 * Windows' own word that another program's come to the front isn't passed on,
 * and Firefox is told the window's active again (it raises none for that:
 * Marionette has its focus manager in test mode). One of our own windows
 * coming in front of another is as it was, and so is a check's own event.
 */

/**
 * What the browser runs as it starts, in its window's chrome.
 *
 * @returns {string} for WebDriver:ExecuteScript
 */
const startScript = () => `
  if (Cc['@mozilla.org/gfx/info;1'].getService(Ci.nsIGfxInfo).isHeadless) return;
  const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
  const user32 = ctypes.open('user32.dll');
  const GetForegroundWindow = user32.declare('GetForegroundWindow', ctypes.winapi_abi, ctypes.voidptr_t);
  const GetWindowThreadProcessId = user32.declare('GetWindowThreadProcessId', ctypes.winapi_abi, ctypes.uint32_t, ctypes.voidptr_t, ctypes.uint32_t.ptr);
  // (None, as one gives way to the next: not ours.)
  const anothers = () => {
    const front = GetForegroundWindow();
    const pid = new ctypes.uint32_t(0);
    if (!front.isNull()) GetWindowThreadProcessId(front, pid.address());
    return pid.value !== Services.appinfo.processID;
  };
  const again = () => {
    if (!Services.focus.activeWindow) Services.focus.activeWindow = window;
  };
  window.addEventListener(
    'deactivate',
    (event) => {
      // (Firefox's own bubbles; one a check makes doesn't.)
      if (!event.isTrusted || !event.bubbles || !anothers()) return;
      event.stopImmediatePropagation();
      window.setTimeout(again, 0);
    },
    true,
  );
  again();`;

module.exports = { startScript };
