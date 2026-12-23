/**
 * @file
 * The artifact build started to be driven (scripts/drive.js, scripts/keys.js)
 * and waited for, for the try-change skill:
 *
 *   node .claude/skills/try-change/start.js
 *   ... --pref name=value    a pref of the profile's (as many as needed)
 *   ... --size 700x600       the window's size (1366x768 without it)
 *   ... --same               the last run's profile kept, not made new
 *
 * Headless, by npm run run's own script, on profile-try/, with the welcome
 * page had and downloads kept in the profile. It ends once the window
 * answers, the browser left running: node scripts/drive.js --quit quits it.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..", "..", "..");
const { Marionette } = require(path.join(ROOT, "scripts", "drive.js"));

const PORT = 2828; // (drive.js's and keys.js's)
const PROFILE = path.join(ROOT, "profile-try");
const START_TIMEOUT = 90000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The command line's options.
 *
 * @param {string[]} args
 * @returns {{ prefs: [string, string|number|boolean][], size: string[]|null, same: boolean }}
 */
function asked(args) {
  const options = { prefs: [], size: null, same: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--same") options.same = true;
    else if (args[i] === "--size") {
      options.size = /^(\d+)x(\d+)$/.exec(args[++i] ?? "")?.slice(1) ?? null;
      if (!options.size) throw new Error("--size, as in 700x600");
    } else if (args[i] === "--pref") {
      const [, name, value] = /^([^=]+)=(.*)$/.exec(args[++i] ?? "") ?? [];
      if (!name) throw new Error("--pref, as in intl.l10n.pseudo=bidi");
      options.prefs.push([name, /^(true|false|-?\d+)$/.test(value) ? JSON.parse(value) : value]);
    } else throw new Error(`Not an option: ${args[i]}`);
  }
  return options;
}

/**
 * Whether the window's Shell is there, with a tab in it: asked in a session
 * of its own, ended after.
 *
 * @returns {Promise<boolean>} false if nothing answers yet
 */
async function ready() {
  const client = await Marionette.connect(PORT).catch(() => null);
  if (!client) return false;
  try {
    await client.send("WebDriver:NewSession", { capabilities: { alwaysMatch: { unhandledPromptBehavior: "ignore" } } });
    await client.send("Marionette:SetContext", { value: "chrome" });
    const answer = await client.send("WebDriver:ExecuteScript", {
      script: "return Boolean(window.pbShell?.focusedTab?.())",
      args: [],
    });
    await client.send("WebDriver:DeleteSession");
    return answer?.value === true;
  } catch {
    return false;
  } finally {
    client.socket.end();
  }
}

/**
 * The header's steps.
 */
async function main() {
  const { prefs, size, same } = asked(process.argv.slice(2));
  const other = await Marionette.connect(PORT).catch(() => null);
  if (other) {
    other.socket.end();
    throw new Error(`A build is being driven already (port ${PORT}). If it's yours: node scripts/drive.js --quit`);
  }
  if (!same) fs.rmSync(PROFILE, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
  fs.mkdirSync(PROFILE, { recursive: true });
  const all = [
    ["mosaic.welcomed", true],
    ["browser.download.folderList", 2],
    ["browser.download.dir", path.join(PROFILE, "downloads")],
    ...prefs,
  ];
  fs.writeFileSync(
    path.join(PROFILE, "user.js"),
    all.map(([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});\n`).join(""),
  );
  const env = { ...process.env, MOZ_HEADLESS: "1" };
  if (size) [env.MOZ_HEADLESS_WIDTH, env.MOZ_HEADLESS_HEIGHT] = size;
  const run = [path.join(ROOT, "scripts", "run.js"), "artifact", "--profile", "try", "--marionette"];
  const said = execFileSync(process.execPath, run, { cwd: ROOT, env, encoding: "utf8" }).trim();
  console.log(said);
  for (const end = Date.now() + START_TIMEOUT; Date.now() < end; await sleep(500)) {
    if (await ready()) {
      console.log("Ready, headless. To quit it: node scripts/drive.js --quit");
      return;
    }
  }
  throw new Error(`It didn't answer in ${START_TIMEOUT / 1000} s: stop it by the pid above`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
