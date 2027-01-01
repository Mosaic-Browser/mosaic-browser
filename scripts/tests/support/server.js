/**
 * @file
 * The test's own web server (127.0.0.1:2830), which the checks load pages
 * from: sign-in pages and checkouts, a site's icons, pages that play sound,
 * ask questions or measure what fingerprinting varies, filter lists and a
 * release of ours to update to.
 */
const fs = require('node:fs');
const http = require('node:http');
const { SIGN_IN_PORT, SIGN_IN, FAKE_INSTALLER, FAKE_INSTALLER_BODY, SIGNER, NOT_SIGNER } = require('./common');

let dnsAsked = 0; // (how many times /pb-dns-sometimes was asked for it)

/**
 * How much of what's been sent on `socket` its other end hasn't taken yet, on
 * Linux: the system there says it's sent up to 4 MB that's still here, all of
 * which would come at once.
 *
 * @param {import('node:net').Socket} socket
 * @returns {number} bytes; 0 on other systems
 */
function untaken(socket) {
  if (process.platform !== 'linux') return 0;
  const at = (port) => ':' + port.toString(16).toUpperCase().padStart(4, '0');
  const line = ['tcp', 'tcp6']
    .flatMap((name) => fs.readFileSync('/proc/self/net/' + name, 'utf8').split('\n'))
    .map((text) => text.trim().split(/\s+/))
    .find(([, from, to]) => from?.endsWith(at(socket.localPort)) && to?.endsWith(at(socket.remotePort)));
  return line ? parseInt(line[4].split(':')[0], 16) : 0;
}

/**
 * A square PNG, `size` px across, all one colour: a site's icon for the new tab
 * page's checks, and the pictures the test's server serves.
 *
 * @param {number} size px
 * @param {number[]} colour [r, g, b, a], each 0 to 255
 * @returns {Buffer} the PNG file's bytes
 */
function testPng(size, [r, g, b, a]) {
  const zlib = require('node:zlib');
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = table[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const row = Buffer.alloc(1 + size * 4);
  for (let x = 0; x < size; x++) row.set([r, g, b, a], 1 + x * 4);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bits per channel
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: size }, () => row)))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// What a /parts page (or frame) says of itself to /parts-seen, a few times a
// second: its sound's volume as played (the getter as it was before the
// browser put its own in) and as the page set it, one added later (#late)
// playing by itself, whether it has WebRTC and so has a frame it makes
// afresh, and its sound rendered and added up (what fingerprinting reads).
const PARTS_SCRIPT = [
  'const query = new URLSearchParams(location.search);',
  'const played = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "volume").get;',
  'const a = document.getElementById("a");',
  'let sum = "";',
  'const audio = new OfflineAudioContext(1, 4410, 44100);',
  'const tone = audio.createOscillator();',
  'tone.connect(audio.destination);',
  'tone.start();',
  'audio.startRendering().then((b) => { const d = b.getChannelData(0); let t = 0; for (let i = 0; i < d.length; i++) t += d[i]; sum = String(t); });',
  'const fresh = document.createElement("iframe");',
  'document.body.append(fresh);',
  'let blank = "none";',
  'try { blank = typeof fresh.contentWindow.RTCPeerConnection; } catch (e) { if (e.name === "SecurityError") blank = "out of reach"; }',
  'let late = null;',
  'addEventListener("hashchange", () => { late = document.createElement("audio"); late.autoplay = true; late.muted = true; late.src = "/tone.wav"; document.body.append(late); });',
  'let n = 0;',
  'setInterval(() => { n++; const info = { n, volume: played.call(a), set: a.volume, late: late ? played.call(late) : null, rtc: typeof RTCPeerConnection, drm: typeof navigator.requestMediaKeySystemAccess, sw: (() => { try { return typeof navigator.serviceWorker; } catch (e) { return e.name; } })(), speech: typeof SpeechRecognition + "/" + typeof webkitSpeechRecognition, blank, sum }; fetch("/parts-seen?" + new URLSearchParams({ key: query.get("key"), role: query.get("role") || "page", info: JSON.stringify(info) }), { cache: "no-store" }).catch(() => {}); }, 250);',
].join('\n');

// What a /pb-fp page reads, into `said` and then its title: touch, WebGL's
// names and largest texture, the privacy signals; a canvas's pixels as read
// and as saved, and WebGL's as read (hashed; solid blocks alone, drawn the
// same in every process: text and gradients aren't, so two sites' pages,
// each in its own, would differ unvaried); whether there's WebCodecs; our
// audio functions' lengths, and an error's stack from one; a tone rendered
// and added up; and what an AudioWorklet hears of a constant 0.5, and of a
// tone, added up, and disconnecting from it twice.
const FP_SCRIPT = [
  'said.touchPoints = navigator.maxTouchPoints; said.touchEvents = typeof TouchEvent !== "undefined"; said.doNotTrack = navigator.doNotTrack; said.privacyControl = navigator.globalPrivacyControl;',
  'try { const gl = document.createElement("canvas").getContext("webgl"); const ext = gl && gl.getExtension("WEBGL_debug_renderer_info"); said.webgl = gl ? [gl.getParameter(gl.RENDERER), ext && gl.getParameter(ext.UNMASKED_VENDOR_WEBGL), ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)] : null; said.maxTexture = gl && gl.getParameter(gl.MAX_TEXTURE_SIZE); } catch (e) { said.webgl = "error " + e.message; }',
  'const hash = (bytes) => { let h = 2166136261; for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619); return (h >>> 0).toString(16); };',
  'const canvas = document.createElement("canvas"); canvas.width = 120; canvas.height = 40;',
  'const c2 = canvas.getContext("2d"); for (const [color, x, y, w, h] of [["#f60", 0, 0, 60, 40], ["#06c", 60, 0, 60, 40], ["#000", 8, 12, 40, 16], ["#3a7", 70, 8, 30, 24]]) { c2.fillStyle = color; c2.fillRect(x, y, w, h); }',
  'said.pixels = hash(c2.getImageData(0, 0, 120, 40).data);',
  'said.picture = hash(new TextEncoder().encode(canvas.toDataURL()));',
  'try { const glc = document.createElement("canvas"); glc.width = glc.height = 16; const gl = glc.getContext("webgl", { preserveDrawingBuffer: true }); gl.clearColor(1, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 8, 16); gl.clearColor(0, 0, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); const px = new Uint8Array(16 * 16 * 4); gl.readPixels(0, 0, 16, 16, gl.RGBA, gl.UNSIGNED_BYTE, px); said.glPixels = hash(px); } catch (e) { said.glPixels = "error " + e.message; }',
  'said.videoDecoder = typeof VideoDecoder;',
  'said.screen = [screen.width, screen.height, screen.availWidth, screen.availHeight, outerWidth - innerWidth, outerHeight - innerHeight, screenX, screenY, devicePixelRatio, matchMedia("(resolution: " + devicePixelRatio + "dppx)").matches].join();',
  'let step = Infinity, last = performance.now(); for (const end = last + 60; last < end;) { const now = performance.now(); if (now > last) { step = Math.min(step, now - last); last = now; } } said.timerStep = step;',
  'said.lengths = [AudioNode.prototype.connect.length, AudioNode.prototype.disconnect.length, AudioBuffer.prototype.getChannelData.length, AudioBuffer.prototype.copyFromChannel.length].join();',
  'try { new AudioBuffer({ length: 10, sampleRate: 44100 }).getChannelData(5); said.stack = "no error"; } catch (e) { said.stack = e.name + ": " + e.stack; }',
  '(async () => {',
  '  const audio = new OfflineAudioContext(1, 4410, 44100); const tone = audio.createOscillator(); tone.connect(audio.destination); tone.start();',
  '  const d = (await audio.startRendering()).getChannelData(0); let t = 0; for (let i = 0; i < d.length; i++) t += d[i]; said.audio = String(t);',
  '  try {',
  '    const box = new OfflineAudioContext(1, 4480, 44100);',
  '    await box.audioWorklet.addModule(URL.createObjectURL(new Blob([\'registerProcessor("first", class extends AudioWorkletProcessor { process([level, tone]) { this.blocks = (this.blocks || 0) + 1; this.sum = (this.sum || 0); if (tone[0]) for (const v of tone[0]) this.sum += v; if (this.blocks === 35) this.port.postMessage([level[0] && level[0][0], this.sum]); return true; } });\'], { type: "text/javascript" })));',
  '    const node = new AudioWorkletNode(box, "first", { numberOfInputs: 2 }); const heard = new Promise((resolve) => (node.port.onmessage = (m) => resolve(m.data)));',
  '    const source = new ConstantSourceNode(box, { offset: 0.5 }); source.connect(node); node.connect(box.destination); source.start();',
  '    const hum = box.createOscillator(); hum.connect(node, 0, 1); hum.start();',
  '    await box.startRendering(); [said.worklet, said.workletTone] = await Promise.race([heard, new Promise((resolve) => setTimeout(() => resolve(["nothing heard", "nothing heard"]), 3000))]);',
  '    source.disconnect(node); try { source.disconnect(node); said.disconnected = "twice"; } catch (e) { said.disconnected = e.name; }',
  '  } catch (e) { said.worklet = "error " + e.message; }',
  '  document.title = "fp:" + JSON.stringify(said);',
  '})();',
].join('\n');

/**
 * A PDF of a page for each text, as little as makes one.
 *
 * @param {string[]} texts
 * @returns {string}
 */
function pdfOf(texts) {
  const pages = texts.map((_, i) => 4 + i * 2);
  const things = [
    '<</Type/Catalog/Pages 2 0 R>>',
    `<</Type/Pages/Kids[${pages.map((n) => `${n} 0 R`).join(' ')}]/Count ${texts.length}>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
    ...texts.flatMap((text, i) => {
      const draws = `BT /F1 24 Tf 40 100 Td (${text}) Tj ET`;
      return [
        `<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents ${pages[i] + 1} 0 R/Resources<</Font<</F1 3 0 R>>>>>>`,
        `<</Length ${draws.length}>>stream\n${draws}\nendstream`,
      ];
    }),
  ];
  let pdf = '%PDF-1.4\n';
  const at = things.map((thing, i) => {
    const from = pdf.length;
    pdf += `${i + 1} 0 obj${thing}endobj\n`;
    return `${String(from).padStart(10, '0')} 00000 n \n`;
  });
  const size = things.length + 1;
  return `${pdf}xref\n0 ${size}\n0000000000 65535 f \n${at.join('')}trailer<</Size ${size}/Root 1 0 R>>\nstartxref\n${pdf.length}\n%%EOF`;
}

// The page an AI agent uses in its checks (agents.js): what it did shows in
// its #did, and the password's never to be told.
const AGENTS_PAGE = `<h1>Orders</h1>
<p>Three orders are waiting.</p>
<form onsubmit="did.textContent = 'sent ' + who.value + ' ' + size.value + ' ' + agree.checked; return false">
<label>Your name <input id="who"></label>
<label>Password <input id="secret" type="password" value="hunter2"></label>
<label>Size <select id="size"><option>Small</option><option>Large</option></select></label>
<label><input id="agree" type="checkbox"> I agree</label>
<button>Send order</button>
</form>
<button id="ask" onclick="did.textContent = confirm('Delete it?') ? 'deleted' : 'kept'">Delete</button>
<a href="/article" target="_blank">The article</a>
<input id="file" type="file" aria-label="Attachment" onchange="did.textContent = this.files[0].name">
<p id="did">nothing yet</p>
<script>let secretCount = 7; console.warn('stock is low');</script>`;

// What a /dialogs page asks as its address's #... changes: what's answered
// in its title.
const DIALOGS_SCRIPT = [
  'addEventListener("hashchange", () => {',
  '  const asked = location.hash.slice(1);',
  '  if (asked === "prompt") document.title = "prompt:" + prompt("Your name?", "x");',
  '  else if (asked.startsWith("confirm")) document.title = asked + ":" + confirm("Sure?");',
  '  else if (asked === "alert") { alert("Hello"); document.title = "alert:done"; }',
  '  else if (asked === "leave") { addEventListener("beforeunload", (e) => { e.preventDefault(); e.returnValue = ""; }); document.title = "leave:armed"; }',
  '});',
].join('\n');

/**
 * A site's sign-in page (/login: a form posting to /done), for the
 * passwords' checks; and its checkout (/card), for the cards'. Its icons: a
 * small favicon, /apple-touch-icon.png (180 px) and, linked from its pages,
 * a 192 px touch icon (the new tab page's checks).
 *
 * @returns {Promise<import('node:http').Server>} the server, once it's
 *   listening (127.0.0.1:2830)
 */
function serveSignIn() {
  const page = (body) =>
    '<!doctype html><meta charset="utf-8"><title>Sign in</title><link rel="apple-touch-icon" sizes="192x192" href="/touch-192.png"><body>' +
    body +
    '</body>';
  const icons = {
    '/touch-192.png': testPng(192, [40, 120, 220, 255]),
    '/apple-touch-icon.png': testPng(180, [220, 60, 60, 255]),
    '/favicon.ico': testPng(16, [20, 160, 80, 255]),
    '/dark-icon.png': testPng(16, [24, 23, 23, 255]), // (one that can't be made out on the dark theme)
  };
  let listVersion = 1;
  const parts = {}; // (what each /parts page and frame last said, and how often: key:role -> { count, info })
  /** @type {Record<string, string>} */
  const sentReferers = {}; // (the Referer /pb-own-server/ and /pb-elsewhere/ were last sent, by what was asked for)
  let insideAsked = 0; // (how many times /pb-list-inside was asked for)
  const server = http.createServer((request, response) => {
    // (Asked as a proxy would be, for a list "on the internet": the redirected list's check.)
    if (request.url.startsWith('http://pb-list.example/'))
      request.url = request.url.slice('http://pb-list.example'.length);
    // The redirected list's check: a list that sends on to one on this
    // computer (/pb-list-inside, which counts how often it's asked for:
    // /pb-list-inside-asked says).
    if (request.url.startsWith('/pb-list-sends-on')) {
      response.writeHead(302, { Location: SIGN_IN + '/pb-list-inside' });
      return response.end();
    }
    if (request.url.startsWith('/pb-list-inside-asked')) return response.end(String(insideAsked));
    if (request.url.startsWith('/pb-list-inside')) {
      insideAsked++;
      response.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return response.end('! Title: PB inside list\n||pb-list-inside.example^\n');
    }
    const icon = icons[request.url.split('?')[0]];
    if (icon) {
      response.setHeader('Content-Type', 'image/png');
      return response.end(icon);
    }
    // (Tracking protection's check: what a page's told of where it came from,
    // the Referer it was sent and its document.referrer, in its title.)
    // (Fingerprinting's checks: what a page reads (FP_SCRIPT), and the
    // privacy signals' headers as they came, in its title.)
    // A DNS provider over http: each query answered with an address (its
    // question, then 127.0.0.1); /pb-dns-none, with nothing; /pb-dns-checks,
    // one that checks DNSSEC (dnssec-failed.org refused, unless told not to
    // check); /pb-dns-sometimes, one that refuses it every other time;
    // /pb-dns-fails, one whose refusal may be that name's being down (refused
    // either way, and nothing said to check out).
    if (request.url.startsWith('/pb-dns')) {
      const parts = [];
      request.on('data', (part) => parts.push(part));
      request.on('end', () => {
        if (
          request.url.startsWith('/pb-dns-none') ||
          request.headers['content-type'] !== 'application/dns-message' ||
          request.headers.cookie
        )
          return response.writeHead(400).end();
        const asked = Buffer.concat(parts);
        const head = Buffer.from(asked.subarray(0, 12));
        const refused =
          asked.includes('dnssec-failed') &&
          (request.url.startsWith('/pb-dns-fails') ||
            (request.url.startsWith('/pb-dns-sometimes') && dnsAsked++ % 2 === 0) ||
            (request.url.startsWith('/pb-dns-checks') && !(asked[3] & 0x10)));
        head[2] = 0x81;
        head[3] = refused ? 0x82 : 0x80;
        head[7] = refused ? 0 : 1;
        if (refused)
          return response
            .writeHead(200, { 'content-type': 'application/dns-message' })
            .end(Buffer.concat([head, asked.subarray(12)]));
        response.writeHead(200, { 'content-type': 'application/dns-message' });
        return response.end(
          Buffer.concat([
            head,
            asked.subarray(12),
            Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 60, 0, 4, 127, 0, 0, 1]),
          ]),
        );
      });
      return;
    }
    // (Gaming mode's speed limits: a file of 8 MB sent over a second or so,
    // quicker than the limit it's checked against, and no quicker than
    // it's taken, as any server's is: while the browser holds the download
    // back nothing more is sent, so it isn't all there at once when it's
    // let go on. And an upload taken in, answered with how much came.)
    if (request.url.startsWith('/pb-gaming-file')) {
      const chunk = Buffer.alloc(64 * 1024, 1);
      let left = 256;
      response.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': chunk.length * left,
        'Content-Disposition': 'attachment; filename="pb-gaming.bin"',
      });
      let held = false; // the last chunk not taken yet
      response.on('drain', () => (held = false));
      const timer = setInterval(() => {
        if (response.destroyed || left <= 0) {
          clearInterval(timer);
          if (!response.destroyed) response.end();
          return;
        }
        if (held || untaken(response.socket) > 2 * chunk.length) return;
        held = !response.write(chunk);
        left--;
      }, 10);
      return;
    }
    if (request.url.startsWith('/pb-gaming-upload')) {
      let bytes = 0;
      request.on('data', (data) => (bytes += data.length));
      request.on('end', () => {
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ bytes }));
      });
      return;
    }
    if (request.url.startsWith('/pb-fp')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const sent = JSON.stringify({ dnt: request.headers.dnt ?? null, gpc: request.headers['sec-gpc'] ?? null });
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script>const said = ' +
          sent +
          ';\n' +
          FP_SCRIPT +
          '</script>',
      );
    }
    // (The embedded player's: a page of frames on another site, each saying
    // in a message to the page the Referer it was sent, gathered in its title.)
    if (request.url.startsWith('/pb-embedder')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const other = 'http://localhost:' + SIGN_IN_PORT;
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script>const got = {}; addEventListener("message", (e) => { got[e.data.name] = e.data.referer; if (Object.keys(got).length === 3) document.title = "frames:" + JSON.stringify(got); });</script><iframe src="' +
          other +
          '/pb-embed/player"></iframe><iframe src="' +
          other +
          '/pb-frame/other"></iframe><iframe referrerpolicy="no-referrer" src="' +
          other +
          '/pb-embed/asked"></iframe>',
      );
    }
    if (request.url.startsWith('/pb-embed/') || request.url.startsWith('/pb-frame/')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const said = JSON.stringify({
        name: request.url.split('/')[2].split('?')[0],
        referer: request.headers.referer ?? 'none',
      });
      return response.end(
        '<!doctype html><meta charset="utf-8"><script>parent.postMessage(' + said + ', "*");</script>',
      );
    }
    // (A site's own server under another name: a page that asks it, and another
    // of that name's, for something it can't read (no CORS: the Referer each was
    // sent is kept, and read after at /pb-sent), then for what it can (CORS).)
    if (request.url.startsWith('/pb-sent')) {
      response.setHeader('Content-Type', 'application/json');
      return response.end(JSON.stringify(sentReferers));
    }
    if (request.url.startsWith('/pb-own-server-page')) {
      // (Nothing kept from the page before: a request that fails now has none, not that one's.)
      for (const asked of Object.keys(sentReferers)) delete sentReferers[asked];
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const other = 'http://localhost:' + SIGN_IN_PORT;
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script>const at = "' +
          other +
          '"; const said = (path, init) => fetch(at + path, { cache: "no-store", ...init }).then((r) => r.text(), () => "failed"); (async () => { const mode = "no-cors"; await Promise.all([said("/pb-own-server/own", { mode }), said("/pb-elsewhere/other", { mode }), said("/pb-own-server/asked", { mode, referrerPolicy: "no-referrer" })]); const got = await (await fetch("/pb-sent", { cache: "no-store" })).json(); got.cors = await said("/pb-elsewhere/cors"); got.corsAsked = await said("/pb-elsewhere/cors-asked", { referrerPolicy: "no-referrer" }); got.corsSameOrigin = await said("/pb-elsewhere/cors-same-origin", { referrerPolicy: "same-origin" }); document.title = "fetched:" + JSON.stringify(got); })();</script>',
      );
    }
    if (request.url.startsWith('/pb-own-server/') || request.url.startsWith('/pb-elsewhere/')) {
      response.setHeader('Content-Type', 'text/plain');
      response.setHeader('Access-Control-Allow-Origin', '*');
      const referer = request.headers.referer ?? 'none';
      sentReferers[request.url.split('/')[2]] = referer;
      return response.end(referer);
    }
    if (request.url.startsWith('/pb-referrer')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const sent = encodeURIComponent(request.headers.referer ?? 'none');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script>document.title = "referrer:" + decodeURIComponent("' +
          sent +
          '") + "|" + document.referrer;</script>',
      );
    }
    // (Scriptlets': a page whose own rules let only its own script run, which
    // says at once what scriptlets changed: in an object it makes, as YouTube
    // makes its player's, and in what JSON.parse gives it.)
    // (A private tab's cookies' check: an answer setting lasting cookies, by
    // Max-Age and by Expires, and deleting one; its page setting one itself.)
    if (request.url.startsWith('/pb-session-cookies')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.setHeader('Set-Cookie', [
        'pbAge=1; Max-Age=3600; Path=/',
        'pbDate=1; Expires=' + new Date(Date.now() + 86400000).toUTCString() + '; Path=/',
        'pbGone=1; Max-Age=0; Path=/',
      ]);
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script>document.cookie = "pbScript=1; max-age=3600; path=/"; document.title = "cookies:" + document.cookie.split("; ").sort().join(",");</script>',
      );
    }
    if (request.url.startsWith('/pb-scriptlets')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.setHeader('Content-Security-Policy', "script-src 'nonce-pbscriptlets'");
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>loading</title><script nonce="pbscriptlets">window.pbPlayer = { adPlacements: [1], videoDetails: { id: "v" } }; const parsed = JSON.parse(\'{"adSlots":[1],"kept":1}\'); document.title = "scriptlets:ads=" + typeof pbPlayer.adPlacements + ",video=" + typeof pbPlayer.videoDetails + ",slots=" + ("adSlots" in parsed) + ",kept=" + parsed.kept;</script>',
      );
    }
    // (The page's own parts' check: /parts, with a frame of another site's
    // and a sandboxed one in it, each saying what it finds of itself to
    // /parts-seen; /parts-all, all that's been said.)
    if (request.url.startsWith('/parts-seen')) {
      const query = new URL(request.url, SIGN_IN).searchParams;
      const id = query.get('key') + ':' + query.get('role');
      let info = null;
      try {
        info = JSON.parse(query.get('info'));
      } catch {}
      parts[id] = { count: (parts[id]?.count ?? 0) + 1, info };
      response.setHeader('Access-Control-Allow-Origin', '*');
      return response.end('ok');
    }
    if (request.url.startsWith('/parts-all')) {
      response.setHeader('Content-Type', 'application/json');
      return response.end(JSON.stringify(parts));
    }
    if (request.url.startsWith('/parts')) {
      const query = new URL(request.url, SIGN_IN).searchParams;
      const key = encodeURIComponent(query.get('key') ?? '');
      const frames = query.get('role')
        ? ''
        : '<iframe src="' +
          SIGN_IN.replace('127.0.0.1', 'localhost') +
          '/parts?key=' +
          key +
          '&role=frame"></iframe><iframe sandbox="allow-scripts" src="/parts?key=' +
          key +
          '&role=boxed"></iframe>';
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>parts</title><body><audio id="a" src="/tone.wav"></audio>' +
          frames +
          '<script>' +
          PARTS_SCRIPT +
          '</script></body>',
      );
    }
    // (A page for an AI agent to use: fields, buttons, a question, a link to a
    // new tab, and a file's field; and a PDF of thirty pages.)
    if (request.url.startsWith('/pb-agents.pdf')) {
      response.setHeader('Content-Type', 'application/pdf');
      return response.end(pdfOf(Array.from({ length: 30 }, (_, i) => `Words of sheet ${i + 1}`)));
    }
    if (request.url.startsWith('/pb-agents')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end('<!doctype html><meta charset="utf-8"><title>For an agent</title>' + AGENTS_PAGE);
    }
    // (The page dialogs' check: a page asking with alert(), confirm() and
    // prompt(), or asking to be stayed on, as its address's #... says; and
    // a page that needs a username and password, HTTP's own.)
    if (request.url.startsWith('/dialogs')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>dialogs</title><script>' + DIALOGS_SCRIPT + '</script>',
      );
    }
    if (request.url.startsWith('/auth')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (request.headers.authorization === 'Basic ' + Buffer.from('pb:secret-word').toString('base64'))
        return response.end('<!doctype html><title>auth:ok</title>');
      response.statusCode = 401;
      response.setHeader('WWW-Authenticate', 'Basic realm="pb"');
      return response.end('<!doctype html><title>auth:no</title>');
    }
    // (The contained full screen's check: /fullscreen in a frame of another site's.)
    if (request.url.startsWith('/fullscreen-frame')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>fs:off</title><style>body { margin: 0; } iframe { border: 0; width: 420px; height: 300px; display: block; }</style><iframe allow="fullscreen" allowfullscreen src="' +
          SIGN_IN.replace('127.0.0.1', 'localhost') +
          '/fullscreen"></iframe><script>document.addEventListener("fullscreenchange", () => (document.title = document.fullscreenElement ? "fs:on" : "fs:off"));</script>',
      );
    }
    // (Ad blocking's: a page whose title says what's shown, loaded and
    // clicked on it (/adblock); its pictures; and a filter list, its second
    // filter changed by each /pb-list-bump, "not changed" its answer to a
    // request for its last version.)
    if (/^\/pb-[\w-]+\.png/.test(request.url)) {
      response.setHeader('Content-Type', 'image/png');
      return response.end(testPng(4, [200, 60, 60, 255]));
    }
    if (request.url.startsWith('/pb-slow-download.bin')) {
      // (A download that keeps coming, a little at a time, until it's cancelled.)
      response.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(64 * 1024 * 1024),
        'Content-Disposition': 'attachment; filename="pb-slow-download.bin"',
      });
      response.write(Buffer.alloc(64 * 1024));
      const timer = setInterval(() => response.write(Buffer.alloc(16 * 1024)), 100);
      const stop = () => clearInterval(timer);
      request.on('close', stop);
      response.on('error', stop);
      setTimeout(() => {
        stop();
        response.destroy();
      }, 60000);
      return undefined;
    }
    if (request.url.startsWith('/pb-list.txt')) {
      response.setHeader('Content-Type', 'text/plain; charset=utf-8');
      response.setHeader('ETag', '"v' + listVersion + '"');
      if (request.headers['if-none-match'] === '"v' + listVersion + '"') {
        response.statusCode = 304;
        return response.end();
      }
      return response.end(
        '! Title: PB test list\n! Version: ' +
          listVersion +
          '\n||127.0.0.1^*/pb-listed.png\n||127.0.0.1^*/pb-v' +
          listVersion +
          '.png\n',
      );
    }
    if (request.url.startsWith('/pb-list-bump')) {
      listVersion++;
      return response.end('ok');
    }
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (request.url.startsWith('/done')) return response.end(page('<p id="done">Signed in.</p>'));
    // A file to download (the private tabs' check).
    if (request.url.startsWith('/file.bin')) {
      response.setHeader('Content-Type', 'application/octet-stream');
      response.setHeader('Content-Disposition', 'attachment; filename="pb-test.bin"');
      return response.end('a file downloaded in a test');
    }
    // A release of ours, as GitHub's API tells one (the update check's), its
    // SHA256SUMS signed: /release-bad, its checksum wrong; /release-forged,
    // signed by a key the browser doesn't take; /release-relabeled, tagged
    // newer than the version signed; /release-unsigned, no signature.
    const kind = /^\/(?:release-|SHA256SUMS(?:\.sig)?\?)(\w+)/.exec(request.url)?.[1] ?? '';
    const sumsText =
      'version 999.0\n' +
      (kind === 'bad'
        ? '0'.repeat(64)
        : require('node:crypto').createHash('sha256').update(FAKE_INSTALLER_BODY).digest('hex')) +
      '  ' +
      FAKE_INSTALLER +
      '\n';
    // Every release, as GitHub's API lists them (the About section's
    // changelog's test): out of order, with a draft, a pre-release and a tag
    // that isn't a version to leave out, and one whose notes try HTML, a
    // javascript: link and a page elsewhere. And GitHub not answering.
    if (request.url.startsWith('/releases-list-down')) {
      response.statusCode = 503;
      return response.end('down');
    }
    if (request.url.startsWith('/releases-list')) {
      const mine = new URL(request.url, SIGN_IN).searchParams.get('mine') || '0.7';
      const notes = (version, extra = '') =>
        'Mosaic Browser: what every release says first.\n\n> **Experimental** release.\n\n## New in ' +
        version +
        '\n\n- **Bold** thing with `code` and a [link](https://github.com/Mosaic-Browser/mosaic-browser/releases) and [another](https://example.org/changelog).\n  - a point under it\n- another\n' +
        extra +
        '\n## Installing\n\nRun the installer.\n\n## Known limits\n\n- some limits\n';
      const ours = 'https://github.com/Mosaic-Browser/mosaic-browser/releases/tag/v';
      response.setHeader('Content-Type', 'application/json');
      return response.end(
        JSON.stringify([
          { tag_name: 'v' + mine, published_at: '2026-11-06T16:16:43Z', html_url: ours + mine, body: notes(mine) },
          {
            tag_name: 'v999.0',
            published_at: '2026-12-01T00:00:00Z',
            html_url: 'https://elsewhere.example/v999.0',
            body: notes(
              '999.0',
              '\nTried: <img src=x onerror="document.title=1"> and [run](javascript:document.title=2) and <script>document.title=3</script>\n',
            ),
          },
          { tag_name: 'v999.1', published_at: '2026-12-02T00:00:00Z', html_url: ours + '999.1', body: notes('999.1') },
          { tag_name: 'v0.0.1', published_at: '2026-01-01T00:00:00Z', html_url: ours + '0.0.1', body: notes('0.0.1') },
          { tag_name: 'v999.9', draft: true, body: 'a draft' },
          { tag_name: 'v999.8b', prerelease: true, body: 'a pre-release' },
          { tag_name: 'nightly', body: 'not a version' },
        ]),
      );
    }
    if (request.url.startsWith('/release')) {
      response.setHeader('Content-Type', 'application/json');
      const assets = [
        { name: FAKE_INSTALLER, size: FAKE_INSTALLER_BODY.length, browser_download_url: SIGN_IN + '/installer.exe' },
        { name: 'SHA256SUMS', browser_download_url: SIGN_IN + '/SHA256SUMS?' + (kind || 'good') },
      ];
      if (kind !== 'unsigned')
        assets.push({ name: 'SHA256SUMS.sig', browser_download_url: SIGN_IN + '/SHA256SUMS.sig?' + (kind || 'good') });
      return response.end(
        JSON.stringify({
          tag_name: kind === 'relabeled' ? 'v999.1' : 'v999.0',
          html_url: SIGN_IN + '/releases',
          assets,
        }),
      );
    }
    if (request.url.startsWith('/bomb-list')) {
      globalThis.bombList ??= require('node:zlib').gzipSync(
        Buffer.from('! Title: bomb\n' + '||bomb.example^\n'.repeat(2500000)),
      );
      response.setHeader('Content-Type', 'text/plain');
      response.setHeader('Content-Encoding', 'gzip');
      return response.end(globalThis.bombList);
    }
    if (request.url.startsWith('/installer.exe')) {
      response.setHeader('Content-Type', 'application/octet-stream');
      return response.end(FAKE_INSTALLER_BODY);
    }
    if (request.url.startsWith('/SHA256SUMS.sig')) {
      response.setHeader('Content-Type', 'text/plain');
      const by = kind === 'forged' ? NOT_SIGNER : SIGNER;
      return response.end(
        require('node:crypto').sign(null, Buffer.from(sumsText), by.privateKey).toString('base64') + '\n',
      );
    }
    if (request.url.startsWith('/SHA256SUMS')) {
      response.setHeader('Content-Type', 'text/plain');
      return response.end(sumsText);
    }
    // The picture-in-picture check: a page with a video drawn from a canvas,
    // at its top left (one with pictures: a video's menu), and one of a
    // minute of a tone under it (long enough, with sound, for Firefox to
    // count it: its tab's menu). Its title says when the drawn video has its
    // size ("Video, sized"): a moment after the page loads.
    if (request.url.startsWith('/pip-video')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><title>Video</title><style>body { margin: 0; } video { position: fixed; left: 0; width: 480px; height: 270px; background: #123; }</style>' +
          '<video id="drawn" autoplay muted style="top: 0"></video><video src="/tone.wav" controls style="top: 300px"></video><canvas width="160" height="90" hidden></canvas>' +
          '<script>const c = document.querySelector("canvas"); const g = c.getContext("2d"); let n = 0; setInterval(() => { g.fillStyle = n++ % 2 ? "#3a7" : "#37a"; g.fillRect(0, 0, 160, 90); }, 100); const v = document.getElementById("drawn"); const sized = () => { if (v.videoWidth) document.title = "Video, sized"; }; v.addEventListener("loadedmetadata", sized); v.addEventListener("resize", sized); v.srcObject = c.captureStream(10);</script>',
      );
    }
    // The media controls' check: a page playing a minute of a tone, again
    // and again, its media session naming it (with artwork, and previous
    // and next, each said in its title, as is where a seek lands).
    if (request.url.startsWith('/media-session')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>Media</title><audio src="/tone.wav" loop autoplay></audio><script>' +
          'const a = document.querySelector("audio"); a.addEventListener("seeked", () => (document.title = "at:" + Math.round(a.currentTime)));' +
          'navigator.mediaSession.metadata = new MediaMetadata({ title: "Test track", artist: "Test artist", artwork: [{ src: "/touch-192.png", sizes: "192x192", type: "image/png" }, { src: "/favicon.ico", sizes: "16x16", type: "image/png" }] });' +
          'navigator.mediaSession.setActionHandler("nexttrack", () => (document.title = "next"));' +
          'navigator.mediaSession.setActionHandler("previoustrack", () => (document.title = "previous"));</script>',
      );
    }
    // The pictures-as-pages check: a picture whose host, asked for a page,
    // sends it on to another page (as Reddit's send theirs to their viewer).
    if (request.url.startsWith('/pb-picture')) {
      if (/text\/html/.test(request.headers.accept ?? '')) {
        response.writeHead(307, { Location: '/done?viewer' });
        return response.end();
      }
      response.setHeader('Content-Type', 'image/png');
      return response.end(testPng(64, [40, 120, 220, 255]));
    }
    // The links dragged out of a page's check: a page taking a drag anywhere
    // on it (as Google's results do, for a picture let go on them), with a
    // list of its own at its left that takes one too, in the middle of the
    // way down.
    if (request.url.startsWith('/drops-anywhere')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>Drops</title><style>html, body { margin: 0; height: 100%; } #list { position: fixed; left: 0; top: 40%; width: 15%; height: 20%; background: #ddd; }</style><div id="list">Its own</div><script>' +
          'for (const type of ["dragover", "drop"]) document.addEventListener(type, (e) => e.preventDefault());' +
          'document.getElementById("list").addEventListener("dragover", (e) => e.preventDefault());</script>',
      );
    }
    if (request.url.startsWith('/tone.wav')) {
      const rate = 8000;
      const length = rate * 60;
      const wav = Buffer.alloc(44 + length);
      wav.write('RIFF', 0);
      wav.writeUInt32LE(36 + length, 4);
      wav.write('WAVEfmt ', 8);
      wav.writeUInt32LE(16, 16);
      wav.writeUInt16LE(1, 20);
      wav.writeUInt16LE(1, 22);
      wav.writeUInt32LE(rate, 24);
      wav.writeUInt32LE(rate, 28);
      wav.writeUInt16LE(1, 32);
      wav.writeUInt16LE(8, 34);
      wav.write('data', 36);
      wav.writeUInt32LE(length, 40);
      for (let i = 0; i < length; i++) wav[44 + i] = 128 + Math.round(20 * Math.sin(i / 10));
      response.setHeader('Content-Type', 'audio/wav');
      return response.end(wav);
    }
    // The pop-up's check: a page whose button opens a pop-up (a size asked
    // for), and the pop-up's page, telling its opener it's there.
    if (request.url.startsWith('/popup-opener')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><title>Opener</title><style>button { position: fixed; inset: 0; width: 100%; height: 100%; }</style><button onclick="window.open(\'/popup-page\', \'pb\', \'popup,width=420,height=380\')">Sign in</button><script>addEventListener("message", (e) => { document.title = "got " + e.data; });</script>',
      );
    }
    if (request.url.startsWith('/popup-page')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><title>Sign in</title><p>Choose an account</p><script>if (window.opener) window.opener.postMessage("hello", "*");</script>',
      );
    }
    // The sign-in prompt's check: a page that says it's dark (as x.com
    // does), or a light one that says nothing, and in it a frame from another site (localhost) like Google's
    // prompt: see-through, a rounded card on it, saying nothing of light or dark.
    if (request.url.startsWith('/gsi-host')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      const light = request.url.includes('?light');
      return response.end(
        '<!doctype html>' +
          (light ? '' : '<meta name="color-scheme" content="light dark">') +
          '<style>html, body { margin: 0; background: ' +
          (light ? '#fff' : '#000') +
          '; } iframe { border: 0; width: 320px; height: 170px; display: block; }</style><iframe src="' +
          SIGN_IN.replace('127.0.0.1', 'localhost') +
          '/gsi/iframe/select"></iframe>',
      );
    }
    if (request.url.startsWith('/gsi/iframe/select')) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(
        '<!doctype html><style>html, body { margin: 0; background: transparent; } .card { position: absolute; inset: 20px; border-radius: 24px; background: #fff; } @media (prefers-color-scheme: dark) { .card { background: #202124; } }</style><div class="card"></div>',
      );
    }
    // (?taken: the page takes the click itself. ?other: not a magnet link.)
    if (request.url.startsWith('/magnet'))
      return response.end(
        page(
          '<a id="m" href="' +
            (request.url.endsWith('?other')
              ? '#other'
              : 'magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&amp;dn=pb-magnet') +
            '" style="display: block; width: 200px; height: 40px">a magnet</a>' +
            (request.url.endsWith('?taken')
              ? '<script>document.getElementById("m").addEventListener("click", (event) => event.preventDefault());</script>'
              : ''),
        ),
      );
    if (request.url.startsWith('/card')) {
      const field = (id, ac) => '<input id="' + id + '" name="' + id + '" autocomplete="' + ac + '">';
      return response.end(
        page(
          '<form id="f" action="/done" method="post">' +
            field('ccname', 'cc-name') +
            field('ccnumber', 'cc-number') +
            field('ccmonth', 'cc-exp-month') +
            field('ccyear', 'cc-exp-year') +
            '<button id="go">Pay</button></form>',
        ),
      );
    }
    // (/login?report: what's in its fields, in its title, for the browser to read.)
    const report = request.url.includes('report')
      ? "<script>setInterval(() => { document.title = 'fields:' + document.getElementById('user').value + '|' + document.getElementById('pass').value; }, 100);</script>"
      : '';
    if (request.url.startsWith('/adblock-doc')) return response.end(page('<p>A page a filter says not to open.</p>'));
    // (Procedural filters': posts, whose title says which show; one added as
    // its address goes to #added, and one's text changed as it goes to #changed.)
    if (request.url.startsWith('/procedural')) {
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>procedural:</title><body>' +
          '<div class="post" id="p1">Hello world</div><div class="post" id="p2">Sponsored · Buy now</div>' +
          '<div class="card" id="card"><b>Card</b><div class="inner"><i class="pb-badge">ad</i></div></div>' +
          '<script>const shown = (id) => { const e = document.getElementById(id); return e ? (getComputedStyle(e).display !== "none" ? "shown" : "hidden") : "none"; }; ' +
          'setInterval(() => { document.title = "procedural: p1:" + shown("p1") + " p2:" + shown("p2") + " p3:" + shown("p3") + " card:" + shown("card"); }, 100); ' +
          'addEventListener("hashchange", () => { if (location.hash === "#added") { const d = document.createElement("div"); d.className = "post"; d.id = "p3"; d.textContent = "Sponsored again"; document.body.append(d); } ' +
          'if (location.hash === "#changed") document.getElementById("p2").textContent = "Just a post"; });</script></body>',
      );
    }
    // (Pop-ups': a page opening three, two of them one a filter names, one
    // as a window; and what they open.)
    if (request.url.startsWith('/popups')) {
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>popups</title><body><script>setTimeout(() => { window.open("/pb-popup-ad"); window.open("/pb-popup-fine"); ' +
          'window.open("/pb-popup-ad?window", "_blank", "width=400,height=300"); }, 300);</script></body>',
      );
    }
    if (request.url.startsWith('/pb-popup')) return response.end(page('<p>A pop-up.</p>'));
    if (request.url.startsWith('/adblock')) {
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>target:</title><body style="margin: 8px">' +
          '<div style="height: 60px">top</div>' +
          '<div class="pb-target" style="width: 300px; height: 80px; background: #c33"></div>' +
          '<div class="pb-other" style="width: 300px; height: 80px; background: #3c3"></div>' +
          '<div class="wrap" style="padding: 10px; background: #eee"><span class="pb-inner" style="display: inline-block; width: 120px; height: 30px; background: #36c; vertical-align: top"></span></div>' +
          '<img id="mine" src="/pb-mine.png"><img id="listed" src="/pb-listed.png">' +
          '<script>let clicked = false; addEventListener("mousedown", () => (clicked = true), true); addEventListener("click", () => (clicked = true), true); ' +
          'const loaded = (id) => { const i = document.getElementById(id); return i.complete && i.naturalWidth ? "ok" : "no"; }; ' +
          'setInterval(() => { const t = document.querySelector(".pb-target"); document.title = "target:" + (t && getComputedStyle(t).display !== "none" ? "shown" : "hidden") + " mine:" + loaded("mine") + " listed:" + loaded("listed") + " clicked:" + (clicked ? "yes" : "no") + " q:" + location.search; }, 100);</script></body>',
      );
    }
    // (/fullscreen: a box its button takes full screen (or its address
    // going to #go), and a click on it out; in its title whether it's full
    // screen, the page's size and the box's.)
    if (request.url.startsWith('/fullscreen')) {
      return response.end(
        page(
          '<div id="box" style="width: 200px; height: 100px; background: #345"></div><button id="go" style="display: block; width: 200px; height: 40px">Full screen</button><script>const box = document.getElementById("box"); document.getElementById("go").addEventListener("click", () => box.requestFullscreen()); const go = () => location.hash === "#go" && box.requestFullscreen().catch(() => {}); addEventListener("hashchange", go); go(); box.addEventListener("click", () => document.fullscreenElement && document.exitFullscreen()); document.addEventListener("fullscreenchange", () => (document.title = document.fullscreenElement ? "fs:on:" + innerWidth + "x" + innerHeight + ":" + box.clientWidth + "x" + box.clientHeight : "fs:off"));</script>',
        ),
      );
    }
    // (/otp: a site's two-factor code field, said to be one, and one only
    // named so; what's in them in the page's title, for the browser to read.)
    if (request.url.startsWith('/otp')) {
      return response.end(
        page(
          '<form><input id="said" autocomplete="one-time-code" inputmode="numeric" style="display: block; width: 200px; height: 30px"><input id="named" name="verification_code" style="display: block; width: 200px; height: 30px; margin-top: 20px"></form><script>for (const id of ["said", "named"]) document.getElementById(id).addEventListener("input", () => (document.title = id + ":" + document.getElementById(id).value));</script>',
        ),
      );
    }
    // (/dark-icon: a site whose own icon is all but black.)
    if (request.url === '/dark-icon')
      return response.end(
        '<!doctype html><meta charset="utf-8"><title>dark icon</title><link rel="icon" type="image/png" href="/dark-icon.png"><body>',
      );
    // (/titled: a page with a tooltip of its own, all over it; ?long, ?lines
    // and ?rtl: a very long one, one of hundreds of lines, one in Hebrew.)
    if (request.url.startsWith('/titled')) {
      const words =
        { long: 'A long note. '.repeat(150), lines: 'A line&#10;'.repeat(400), rtl: 'שלום' }[
          request.url.split('?')[1]
        ] ?? 'The site’s own words';
      const direction = request.url.endsWith('?rtl') ? 'rtl' : 'ltr';
      return response.end(
        `<!doctype html><meta charset="utf-8"><title>titled</title><body style="margin: 0"><div dir="${direction}" title="${words}" style="height: 100vh"></div>`,
      );
    }
    // (/article: a page reader view can read: an article, long enough.)
    if (request.url.startsWith('/article')) {
      const paragraph =
        '<p>Mosaic Browser keeps many pages side by side, each in a pane of its own, and rests the ones out of sight so the rest stay quick. This paragraph is here so that the page reads as an article, with enough text in it for reader view to offer itself, as it does for a real one.</p>';
      return response.end(page('<article><h1>A page to read</h1>' + paragraph.repeat(12) + '</article>'));
    }
    // (/drm: a page asking for protected content, as a streaming site's does:
    // Widevine. ClearKey, Firefox's own, is had even with DRM off.)
    if (request.url.startsWith('/drm')) {
      return response.end(
        page(
          "<p>protected</p><script>navigator.requestMediaKeySystemAccess('com.widevine.alpha', [{ initDataTypes: ['cenc'], videoCapabilities: [{ contentType: 'video/mp4; codecs=\"avc1.42E01E\"' }] }]).then(() => (document.title = 'drm:ok'), (e) => (document.title = 'drm:' + e.name));</script>",
        ),
      );
    }
    response.end(
      page(
        '<form id="f" action="/done" method="post"><input id="user" name="user" autocomplete="username"><input id="pass" name="pass" type="password" autocomplete="current-password"><button id="go">Sign in</button></form>' +
          report,
      ),
    );
  });
  return new Promise((resolve) => server.listen(SIGN_IN_PORT, '127.0.0.1', () => resolve(server)));
}

module.exports = { serveSignIn, testPng };
