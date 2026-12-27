<script setup lang="ts">
// The front page of the site (docs/index.md): what Mosaic Browser is, shown
// in moving pictures of it, each part linking to its pages in the
// documentation. The pictures are drawn, not screenshots (Win.vue, Site.vue,
// the scenes), after the browser's own look and with its own words.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import GamingScene from './GamingScene.vue'
import HeroScene from './HeroScene.vue'
import PaletteScene from './PaletteScene.vue'
import PeekScene from './PeekScene.vue'
import SandboxScene from './SandboxScene.vue'
import ShieldsScene from './ShieldsScene.vue'
import TabsScene from './TabsScene.vue'
import Tiles from './Tiles.vue'
import VaultScene from './VaultScene.vue'
import './showcase.css'

// Set from the repository when the site's built (config.mts: RELEASE).
declare const __MOSAIC_RELEASE__: { version: string; firefox: string }
const release = __MOSAIC_RELEASE__
const REPO = 'https://github.com/Mosaic-Browser/mosaic-browser'
const DOWNLOAD = `${REPO}/releases/latest`

// The hero's backdrop: tiles in the logo's shapes, lighting up in a slow
// wave (each its own delay, worked out, not random, so the page as built and
// as run agree).
const tiles = Array.from({ length: 84 }, (_, i) => ({ delay: `${((i * 7) % 17) * 0.42}s`, tall: i % 9 === 4 }))

// What the browser never sends, struck through one by one.
const notSent = ['Telemetry', 'Studies', 'Crash reports', 'Installer pings', 'A Firefox account', 'Sponsored tiles', 'AI chat', 'Promotions']

// Sections come up as they're scrolled to (once scripts run: before, and
// with reduced motion, they're simply there).
const root = ref<HTMLElement>()
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in')
        observer!.unobserve(entry.target)
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  )
  for (const el of root.value!.querySelectorAll('.reveal')) observer.observe(el)
  root.value!.classList.add('revealing')
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="showcase">
    <!-- What it is -->
    <section class="hero">
      <div class="hero-tiles" aria-hidden="true">
        <i v-for="(t, i) in tiles" :key="i" :class="{ tall: t.tall }" :style="{ animationDelay: t.delay }" />
      </div>
      <div class="hero-text">
        <p class="eyebrow">A browser for Windows and Arch Linux, built on Firefox</p>
        <h1>Many pages at once, <span class="grad">kept apart and kept private.</span></h1>
        <p class="lead">
          Split any tab into panes, keep a second account in a sandbox beside the first, and block ads and trackers everywhere. Your passwords stay in a vault on your computer, and nothing about you is sent to Mozilla.
        </p>
        <div class="actions">
          <a class="btn brand" :href="DOWNLOAD">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
            Download for Windows
          </a>
          <a class="btn alt" :href="withBase('/guide/')">Read the documentation</a>
        </div>
        <p class="meta">
          <span v-if="release.version">Version {{ release.version }}</span>
          <span v-if="release.firefox">Firefox {{ release.firefox }}</span>
          <span>Windows, 64-bit</span>
          <span><a :href="withBase('/guide/linux')">Arch Linux and CachyOS</a></span>
          <span>Free and open source</span>
        </p>
      </div>
      <div class="hero-stage">
        <div class="glow" aria-hidden="true" />
        <HeroScene />
        <p class="caption">
          Drag a tab onto a page to split it, or press <kbd>Ctrl</kbd>+<kbd>\</kbd>. Every pane has its own tabs and address bar.
          <a :href="withBase('/tabs/splits')">Splits</a>
        </p>
      </div>
    </section>

    <!-- Tabs -->
    <section class="feature reveal">
      <div class="f-text">
        <p class="kicker">Tabs and windows</p>
        <h2>A tab strip that keeps up with you</h2>
        <p>
          Fold tabs away under a coloured label, and keep whole sets of them in workspaces: a "Work" and a "Home" in one window, the strip showing one at a time. Profiles go further: each is a browser of its own, in windows of its own, with its own sign-ins, history and settings.
        </p>
        <div class="f-links">
          <a :href="withBase('/tabs/tab-groups')">Tab groups</a>
          <a :href="withBase('/tabs/workspaces')">Workspaces</a>
          <a :href="withBase('/tabs/profiles')">Profiles</a>
        </div>
      </div>
      <div class="f-stage"><TabsScene /></div>
    </section>

    <!-- Sandboxes -->
    <section class="feature flip reveal">
      <div class="f-text">
        <p class="kicker">Sandboxes and private tabs</p>
        <h2>Two accounts, side by side</h2>
        <p>
          A sandboxed tab has sign-ins of its own, so one site can be open twice, as two people. It's wiped when its last tab closes, or kept, with a name, for next time. Private tabs sit right beside normal ones, and keep nothing once they close.
        </p>
        <ul class="f-marks">
          <li><i class="m sandbox">1</i>Sandbox</li>
          <li><i class="m private" />Private</li>
        </ul>
        <div class="f-links">
          <a :href="withBase('/privacy/sandboxes')">Sandboxes</a>
          <a :href="withBase('/privacy/private-tabs')">Private tabs</a>
        </div>
      </div>
      <div class="f-stage"><SandboxScene /></div>
    </section>

    <!-- Shields -->
    <section class="feature reveal">
      <div class="f-text">
        <p class="kicker">Shields</p>
        <h2>The ads go. So do the trackers.</h2>
        <p>
          Filter lists you choose from 65, uBlock Origin's own among them, block ads and trackers on every site, hide cookie notices, and take tracking out of addresses. Firefox's protections are on in every window, with fingerprinting protection on top, and a tracker hiding under a site's own name is found out.
        </p>
        <div class="f-links">
          <a :href="withBase('/privacy/shields')">Shields</a>
          <a :href="withBase('/privacy/filter-lists')">Filter lists</a>
          <a :href="withBase('/privacy/tracking-protection')">Tracking protection</a>
        </div>
      </div>
      <div class="f-stage"><ShieldsScene /></div>
    </section>

    <!-- Peek -->
    <section class="feature flip reveal">
      <div class="f-text">
        <p class="kicker">Peek at a link</p>
        <h2>Look before you leave</h2>
        <p>
          <kbd>Shift</kbd>+click a link and it opens in a card over the page you're on. <kbd>Esc</kbd> puts it away; or keep it, as a tab, or in a pane beside the page. A card stays with its tab, there when you come back.
        </p>
        <div class="f-links">
          <a :href="withBase('/tabs/peek')">Peek at a link</a>
        </div>
      </div>
      <div class="f-stage"><PeekScene /></div>
    </section>

    <!-- The palette -->
    <section class="feature reveal">
      <div class="f-text">
        <p class="kicker">The command palette</p>
        <h2>Everything, a few keys away</h2>
        <p>
          <kbd>Ctrl</kbd>+<kbd>K</kbd> has every command the browser has, and your history: type a few letters of what you're after. Every shortcut can be changed, and a site's own keys still work on its pages.
        </p>
        <div class="f-links">
          <a :href="withBase('/tabs/command-palette')">The command palette</a>
          <a :href="withBase('/reference/keyboard-shortcuts')">Keyboard shortcuts</a>
        </div>
      </div>
      <div class="f-stage"><PaletteScene /></div>
    </section>

    <!-- The vault -->
    <section class="feature flip reveal">
      <div class="f-text">
        <p class="kicker">Passwords, addresses and cards</p>
        <h2>Your passwords never leave your computer</h2>
        <p>
          No sync, no account, no cloud. They're kept in an encrypted vault of their own under your primary password (Argon2id, then AES-256-GCM), sites and usernames too. It locks itself when you step away, opens with Windows Hello if you like, and makes two-factor codes as an authenticator app does.
        </p>
        <div class="f-links">
          <a :href="withBase('/passwords/')">The vault</a>
          <a :href="withBase('/passwords/how-its-protected')">How it's protected</a>
          <a :href="withBase('/passwords/two-factor-codes')">Two-factor codes</a>
        </div>
      </div>
      <div class="f-stage narrow"><VaultScene /></div>
    </section>

    <!-- Gaming mode -->
    <section class="feature reveal">
      <div class="f-text">
        <p class="kicker">Gaming mode</p>
        <h2>Out of your game's way</h2>
        <p>
          When a game fills the screen, the browser makes way for it: it runs at a lower priority, in Windows' efficiency mode, and its work on the graphics card waits behind the game's. Set limits, too, on the processor, memory, graphics memory, frame rate and network speed it may use while you play. Come back to it and nothing is limited.
        </p>
        <div class="f-links">
          <a :href="withBase('/browsing/gaming-mode')">Gaming mode</a>
        </div>
      </div>
      <div class="f-stage"><GamingScene /></div>
    </section>

    <!-- The rest -->
    <section class="more reveal">
      <h2 class="center">And the rest of it</h2>
      <p class="center sub">A few more of the things it does. The documentation has every one, a page each.</p>
      <Tiles />
    </section>

    <!-- Nothing sent -->
    <section class="nothing reveal">
      <h2 class="center">Nothing about you is sent to Mozilla</h2>
      <ul class="struck" aria-label="What Mosaic Browser doesn't have">
        <li v-for="(n, i) in notSent" :key="n" :style="{ transitionDelay: `${300 + i * 120}ms` }">{{ n }}</li>
      </ul>
      <p class="center sub">
        What it does connect to, and why, is all written down.
        <a :href="withBase('/privacy/what-is-sent')">What the browser connects to</a>
      </p>
    </section>

    <!-- Get it -->
    <section class="cta reveal">
      <img :src="withBase('/logo.png')" alt="" width="88" height="88" />
      <h2>Get Mosaic Browser</h2>
      <p>
        Free and open source, for 64-bit Windows and Arch Linux. It tells you when a new version is out, and takes only one signed with the project's key.
      </p>
      <div class="actions">
        <a class="btn brand" :href="DOWNLOAD">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
          Download for Windows
        </a>
        <a class="btn alt" :href="withBase('/guide/installing')">How to install it</a>
        <a class="btn alt" :href="withBase('/guide/linux')">Get it for Linux</a>
        <a class="btn alt" :href="REPO">The source on GitHub</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.showcase {
  --sc-brand: #2f6fde;
  --sc-violet: #7b4fd6;
  --sc-grad: linear-gradient(120deg, #2f6fde 15%, #7b4fd6 85%);
  overflow-x: clip;
  color: var(--vp-c-text-1);
}
.dark .showcase {
  --sc-brand: #6ea1ff;
  --sc-violet: #a98bfa;
  --sc-grad: linear-gradient(120deg, #6ea1ff 15%, #a98bfa 85%);
}
section {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}
h2 {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 40px);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.025em;
}
.center {
  text-align: center;
}
.sub {
  max-width: 640px;
  margin: 14px auto 0;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 1.55;
}
a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
kbd {
  display: inline-block;
  min-width: 1.6em;
  padding: 0.05em 0.45em;
  border: 1px solid var(--vp-c-divider);
  border-bottom-width: 2px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-family: var(--vp-font-family-mono);
  font-size: 0.8em;
  line-height: 1.5;
  text-align: center;
  white-space: nowrap;
}

/* ---- Hero ---- */

.hero {
  position: relative;
  max-width: none;
  padding-top: 72px;
}
.hero-tiles {
  position: absolute;
  inset: -40px 0 auto;
  display: grid;
  grid-template-columns: repeat(14, 1fr);
  gap: 14px;
  height: 640px;
  padding: 0 14px;
  -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 35%, #000 20%, transparent 75%);
  mask-image: radial-gradient(ellipse 70% 60% at 50% 35%, #000 20%, transparent 75%);
  pointer-events: none;
}
.hero-tiles i {
  aspect-ratio: 1;
  border-radius: 22%;
  background: color-mix(in srgb, var(--sc-brand) 7%, transparent);
  animation: tile-glow 7.2s ease-in-out infinite;
}
.hero-tiles i.tall {
  grid-row: span 2;
  aspect-ratio: auto;
}
@keyframes tile-glow {
  0%, 100% { background: color-mix(in srgb, var(--sc-brand) 7%, transparent); }
  45% { background: color-mix(in srgb, var(--sc-violet) 22%, transparent); }
}
.hero-text {
  position: relative;
  max-width: 840px;
  margin: 0 auto;
  text-align: center;
}
.eyebrow {
  display: inline-block;
  margin: 0 0 20px;
  padding: 6px 14px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--sc-brand) 12%, transparent);
  color: var(--sc-brand);
  font-size: 14px;
  font-weight: 600;
}
h1 {
  margin: 0;
  font-size: clamp(40px, 6.4vw, 72px);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.035em;
}
.grad {
  background: var(--sc-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.lead {
  max-width: 660px;
  margin: 24px auto 0;
  color: var(--vp-c-text-2);
  font-size: clamp(17px, 2vw, 20px);
  line-height: 1.55;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none !important;
  transition: transform 160ms ease, box-shadow 200ms ease, background-color 200ms ease;
}
.btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.btn.brand {
  background: var(--sc-grad);
  color: #fff;
  box-shadow: 0 10px 30px -10px color-mix(in srgb, var(--sc-brand) 70%, transparent);
}
.btn.brand:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 36px -12px color-mix(in srgb, var(--sc-brand) 85%, transparent);
}
.btn.alt {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
}
.btn.alt:hover {
  transform: translateY(-2px);
  background: var(--vp-c-bg-mute);
}
.meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 0;
  margin: 22px 0 0;
  color: var(--vp-c-text-3);
  font-size: 14px;
}
.meta span + span::before {
  content: "·";
  padding: 0 10px;
}
/* Where it wraps, no dot to start a line with. */
@media (max-width: 640px) {
  .meta {
    gap: 4px 16px;
  }
  .meta span + span::before {
    content: none;
  }
}
.hero-stage {
  position: relative;
  max-width: 1040px;
  margin: 56px auto 0;
  animation: hero-rise 1.1s cubic-bezier(0.2, 0.8, 0.2, 1) both 0.15s;
}
.glow {
  position: absolute;
  inset: 8% 4% 10%;
  border-radius: 50%;
  background: var(--sc-grad);
  filter: blur(70px);
  opacity: 0.35;
}
.dark .glow {
  opacity: 0.28;
}
@keyframes hero-rise {
  from {
    opacity: 0;
    transform: perspective(1600px) translateY(60px) rotateX(14deg) scale(0.96);
  }
}
.caption {
  position: relative;
  margin: 22px auto 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
  text-align: center;
}
.caption a {
  margin-inline-start: 6px;
}
.caption a::after,
.f-links a::after {
  content: " →";
}

/* ---- Features: words on one side, a picture on the other ---- */

.feature {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
  align-items: center;
  gap: 48px;
  margin-top: 150px;
}
.feature.flip {
  grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
}
.feature.flip .f-text {
  order: 2;
}
.kicker {
  margin: 0 0 12px;
  color: var(--sc-brand);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.f-text > p:not(.kicker) {
  margin: 18px 0 0;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 1.65;
}
.f-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 22px;
  font-size: 15px;
}
.f-marks {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
.f-marks li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.f-marks .m {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 5px;
  color: #2b1d00;
  font: 700 11px/1 system-ui, sans-serif;
  font-style: normal;
}
.m.sandbox { background: #f2b31b; }
.m.private { background: #f0525f; }
.f-stage.narrow {
  max-width: 600px;
  justify-self: center;
  width: 100%;
}
@media (max-width: 900px) {
  .feature,
  .feature.flip {
    grid-template-columns: 1fr;
    gap: 32px;
    margin-top: 110px;
  }
  .feature.flip .f-text {
    order: 0;
  }
}

/* ---- The rest, nothing sent, get it ---- */

.more {
  margin-top: 160px;
}
.more :deep(.tiles) {
  margin-top: 40px;
}
.nothing {
  margin-top: 150px;
}
.struck {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  max-width: 820px;
  margin: 34px auto 0;
  padding: 0;
  list-style: none;
}
.struck li {
  position: relative;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 16px;
  font-weight: 600;
}
.struck li::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  top: 50%;
  height: 2px;
  border-radius: 1px;
  background: #f0525f;
  transform: scaleX(1);
  transform-origin: left;
  transition: transform 500ms cubic-bezier(0.4, 0, 0.2, 1);
  transition-delay: inherit;
}
.nothing .sub a {
  display: inline-block;
  margin-inline-start: 4px;
}
.nothing .sub a::after {
  content: " →";
}
.cta {
  margin: 160px auto 120px;
  padding: 64px 24px;
  border-radius: 32px;
  background: radial-gradient(circle at 20% 0%, color-mix(in srgb, var(--sc-brand) 22%, transparent), transparent 55%), radial-gradient(circle at 90% 100%, color-mix(in srgb, var(--sc-violet) 22%, transparent), transparent 55%), var(--vp-c-bg-soft);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  text-align: center;
}
.cta img {
  display: block;
  margin: 0 auto 18px;
}
.cta p {
  max-width: 560px;
  margin: 14px auto 0;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 1.55;
}

/* ---- Coming up as they're scrolled to ---- */

.revealing .reveal:not(.in) {
  opacity: 0;
  transform: translateY(36px);
}
.reveal {
  transition: opacity 700ms ease, transform 800ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.revealing .nothing:not(.in) .struck li::after {
  transform: scaleX(0);
}

@media (prefers-reduced-motion: reduce) {
  .hero-tiles i,
  .hero-stage {
    animation: none;
  }
  .reveal,
  .struck li::after {
    transition: none;
  }
}
</style>
