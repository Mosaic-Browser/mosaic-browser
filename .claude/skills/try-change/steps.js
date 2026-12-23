/**
 * @file
 * What a person would do with the mouse and the keyboard, one step after
 * another, in the build start.js started, for the try-change skill:
 *
 *   node .claude/skills/try-change/steps.js --right "Example Domain" --click "Add to new group" \
 *     --type "Research" --click Green --keys Enter --shot <file.png>
 *
 *   --click, --right, --middle, --hover <what>   what it says: its text, its label for a
 *                       screen reader, its tooltip or its placeholder; "what#2", the second
 *                       that says it; or a place in the window, "300,24"
 *   --type <text>       --keys <shortcut>: Enter, Control+a
 *   --wait <ms>         --shot <file.png>
 *   --list              what there is to click now, and where
 *
 * It looks in the window and in every page of ours in it (the tab strip,
 * menus, Settings), at what's really on top, and waits up to 5 s for it. A
 * site's page is only reached by its place. Before each step it waits till
 * the keyboard and what's open have stayed as they are for 700 ms: a question
 * takes no answer in its first 500 (ui/menu.js: tooSoon).
 * All of it is one session: a new one (as each scripts/drive.js and
 * scripts/keys.js is) takes the keyboard out of a question that's open.
 */
const fs = require("node:fs");
const path = require("node:path");

const { Marionette } = require(path.join(__dirname, "..", "..", "..", "scripts", "drive.js"));

const PORT = 2828; // (start.js's)
const FIND_TIMEOUT = 5000;
const STILL = 700;
const STILL_TIMEOUT = 5000;
const POINTER = { "--click": 0, "--middle": 1, "--right": 2, "--hover": null };
const TAKE_ONE = [...Object.keys(POINTER), "--type", "--keys", "--wait", "--shot"];
// (WebDriver's own codes; the names are scripts/keys.js's.)
const KEYS = {
  Control: "\uE009",
  Shift: "\uE008",
  Alt: "\uE00A",
  Enter: "\uE007",
  Escape: "\uE00C",
  Tab: "\uE004",
  Backspace: "\uE003",
  Delete: "\uE017",
  ArrowLeft: "\uE012",
  ArrowUp: "\uE013",
  ArrowRight: "\uE014",
  ArrowDown: "\uE015",
  Home: "\uE011",
  End: "\uE010",
  PageUp: "\uE00E",
  PageDown: "\uE00F",
  F2: "\uE032",
  F3: "\uE033",
  F4: "\uE034",
  F5: "\uE035",
  F6: "\uE036",
  F11: "\uE03B",
  F12: "\uE03C",
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Run in the window: what's on top and says `wanted` (exactly; or else has it
 * in what it says), or, with none wanted, everything that can be clicked.
 *
 * @param {string|null} wanted
 * @returns {{ x: number, y: number, page: string, kind: string, says: string }[]}
 */
function look(wanted) {
  const CLICKABLE = "button, a[href], input, select, textarea, summary, [role], [tabindex], [aria-label]";
  const under = (x, y) => {
    let el = window.document.elementFromPoint(x, y);
    for (;;) {
      let inner = null;
      try {
        inner = el?.contentDocument;
      } catch {}
      if (!inner) return el;
      const at = el.getBoundingClientRect();
      [x, y] = [x - at.x - el.clientLeft, y - at.y - el.clientTop];
      const next = inner.elementFromPoint(x, y);
      if (!next) return el;
      el = next;
    }
  };
  const found = [];
  const walk = (doc, left, top) => {
    for (const el of doc.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      let inner = null;
      try {
        inner = el.contentDocument;
      } catch {}
      if (inner) {
        walk(inner, left + r.x + el.clientLeft, top + r.y + el.clientTop);
        continue;
      }
      const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      const names = [text, ...["aria-label", "title", "placeholder", "data-tip"].map((name) => el.getAttribute(name))];
      const says = names.filter(Boolean);
      const clickable = el.matches(CLICKABLE);
      if (!says.length || (wanted === null && !clickable)) continue;
      const exact = wanted !== null && says.includes(wanted);
      const partly =
        wanted !== null && clickable && !el.querySelector(CLICKABLE) && says.some((n) => n.includes(wanted));
      if (wanted !== null && !exact && !partly) continue;
      const x = Math.round(left + r.x + r.width / 2);
      const y = Math.round(top + r.y + r.height / 2);
      const hit = under(x, y);
      if (!hit || hit === doc.body || hit === doc.documentElement) continue;
      if (hit !== el && !el.contains(hit) && !hit.contains(el)) continue;
      const page = doc.documentURI.split("/").pop();
      found.push({ el, exact, x, y, page, kind: el.getAttribute("role") ?? el.localName, says: says[0].slice(0, 80) });
    }
  };
  walk(window.document, 0, 0);
  const best = found.some((f) => f.exact) ? found.filter((f) => f.exact) : found;
  // (Of a thing and what's in it, both saying it: the innermost.)
  const last = wanted === null ? best : best.filter((f) => !best.some((g) => g !== f && f.el.contains(g.el)));
  return last.map(({ x, y, page, kind, says }) => ({ x, y, page, kind, says }));
}

/**
 * Run in the window: where the keyboard is, and which question's open.
 *
 * @returns {string}
 */
function state() {
  const parts = [];
  for (let el = window.document.activeElement; el;) {
    parts.push(`${el.localName}#${el.id}.${el.className}`);
    let inner = null;
    try {
      inner = el.contentDocument;
    } catch {}
    el = inner?.activeElement;
  }
  const menu = window.pbShell?.menuView?.frame?.contentDocument;
  if (menu && !menu.getElementById("panel")?.hidden)
    parts.push(menu.querySelector(".dialog-title")?.textContent ?? "menu");
  return parts.join(" ");
}

/**
 * The command line's steps, checked before any is done.
 *
 * @param {string[]} args
 * @returns {{ step: string, value: string }[]}
 */
function asked(args) {
  const steps = [];
  for (let i = 0; i < args.length; i++) {
    const step = args[i];
    if (step === "--list") steps.push({ step, value: "" });
    else if (!TAKE_ONE.includes(step)) throw new Error(`Not a step: ${step}`);
    else if (!args[i + 1]) throw new Error(`${step} what?`);
    else steps.push({ step, value: args[++i] });
  }
  if (!steps.length) throw new Error("No steps: --click, --type, --keys, --shot... (the top of steps.js has them)");
  return steps;
}

/**
 * The header's command line.
 */
async function main() {
  const steps = asked(process.argv.slice(2));
  const client = await Marionette.connect(PORT).catch(() => null);
  if (!client) throw new Error("No build is being driven: node .claude/skills/try-change/start.js");
  const run = async (script, ...args) => (await client.send("WebDriver:ExecuteScript", { script, args })).value;
  const see = (wanted) => run(`return (${look})(arguments[0]);`, wanted);
  const line = (f) => `${f.x},${f.y}  ${f.page}  ${f.kind}  "${f.says}"`;
  const perform = (source) => client.send("WebDriver:PerformActions", { actions: [source] });
  const press = (keys) => perform({ type: "key", id: "keyboard", actions: keys });

  const still = async () => {
    const end = Date.now() + STILL_TIMEOUT;
    for (let was = null, since = 0; Date.now() < end; await sleep(100)) {
      const now = await run(`return (${state})();`);
      if (now !== was) [was, since] = [now, Date.now()];
      else if (Date.now() - since >= STILL) return;
    }
  };

  const point = async (step, value) => {
    const place = /^(\d+),(\d+)$/.exec(value);
    let target = place && { x: Number(place[1]), y: Number(place[2]) };
    if (!target) {
      const [, text, nth] = /^(.*?)(?:#(\d+))?$/s.exec(value) ?? [];
      for (const end = Date.now() + FIND_TIMEOUT; !(await see(text)).length; await sleep(200))
        if (Date.now() > end) throw new Error(`Nothing on top says "${text}" (--list: what there is)`);
      await still();
      const found = await see(text);
      if (!nth && found.length > 1) throw new Error(`Several say it ("${text}#1"...):\n${found.map(line).join("\n")}`);
      target = found[(Number(nth) || 1) - 1];
      if (!target) throw new Error(`Only ${found.length} say "${text}" now`);
    }
    const { x, y } = target;
    const button = POINTER[step];
    const actions = [{ type: "pointerMove", x, y, origin: "viewport", duration: 50 }];
    if (button !== null) actions.push({ type: "pointerDown", button }, { type: "pointerUp", button });
    await perform({ type: "pointer", id: "mouse", parameters: { pointerType: "mouse" }, actions });
    console.log(`${step} ${target.says ? line(target) : value}`);
  };

  try {
    await client.send("WebDriver:NewSession", { capabilities: { alwaysMatch: { unhandledPromptBehavior: "ignore" } } });
    await client.send("Marionette:SetContext", { value: "chrome" });
    for (const { step, value } of steps) {
      if (step in POINTER) await point(step, value);
      else if (step === "--list") console.log((await see(null)).map(line).join("\n") || "nothing");
      else if (step === "--wait") await sleep(Number(value) || 0);
      else if (step === "--shot") {
        await still();
        const picture = await client.send("WebDriver:TakeScreenshot", { full: false, hash: false });
        fs.writeFileSync(value, Buffer.from(picture.value, "base64"));
        console.log(`--shot ${value}`);
      } else {
        await still();
        const parts = step === "--type" ? [...value].map((ch) => [ch]) : [value.split("+").map((k) => KEYS[k] ?? k)];
        const down = (key) => ({ type: "keyDown", value: key });
        const up = (key) => ({ type: "keyUp", value: key });
        await press(parts.flatMap((keys) => [...keys.map(down), ...keys.toReversed().map(up)]));
        console.log(`${step} ${value}`);
      }
    }
  } finally {
    await client.send("WebDriver:DeleteSession").catch(() => {});
    client.socket.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
