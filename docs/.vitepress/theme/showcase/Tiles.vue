<script setup lang="ts">
// The front page's smaller features: a card each, with a small picture
// that loops by CSS alone, while the cards are on screen.
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { useOnScreen } from './scene'

const root = ref<HTMLElement>()
useOnScreen(root)

const languages = ['English', 'ქართული', 'Deutsch', 'العربية', '日本語', 'Français', 'Українська', 'हिन्दी', 'Español', '한국어', 'Türkçe', 'עברית']
</script>

<template>
  <div ref="root" class="tiles">
    <a class="tile" :href="withBase('/tabs/resting-tabs')">
      <div class="t-pic rest" aria-hidden="true">
        <div class="t-page"><i /><i /><i /><i /></div>
        <div class="t-card"><b>Hibernating</b><span>Wake up</span></div>
      </div>
      <h3>Resting tabs</h3>
      <p>Tabs you haven't looked at in a while hibernate, their memory handed back to Windows, and wake exactly as they were.</p>
    </a>

    <a class="tile" :href="withBase('/tabs/sound-and-media')">
      <div class="t-pic volume" aria-hidden="true">
        <div class="t-tab"><i class="fav" />Morning playlist<svg viewBox="0 0 16 16"><path d="M3 6h2l3-3v10L5 10H3z" /><path class="wave" d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" /></svg></div>
        <div class="t-slider"><i /></div>
      </div>
      <h3>A volume for each tab</h3>
      <p>Turn the wheel over a tab's speaker: a video can play quietly while a call stays loud. Every tab with sound is in the media controls.</p>
    </a>

    <a class="tile" :href="withBase('/tabs/picture-in-picture')">
      <div class="t-pic pip" aria-hidden="true">
        <div class="t-page"><i /><i /><i /></div>
        <div class="t-video"><span /></div>
      </div>
      <h3>Picture-in-picture</h3>
      <p>Pop a video out into a window of its own, from its tab's right-click menu, without going to the tab.</p>
    </a>

    <a class="tile" :href="withBase('/tabs/find')">
      <div class="t-pic find" aria-hidden="true">
        <div class="t-field"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>invoice</div>
        <div class="t-hit" style="--c: #3b82f6"><i /><span><b /><em /><b /></span></div>
        <div class="t-hit" style="--c: #14b8a6"><i /><span><b /><em /><b /></span></div>
        <div class="t-hit" style="--c: #f97316"><i /><span><b /><em /><b /></span></div>
      </div>
      <h3>Find in all open tabs</h3>
      <p>Ctrl+Shift+F lists every match in every open tab, under its tab, in the words around it.</p>
    </a>

    <a class="tile" :href="withBase('/tabs/sidebar')">
      <div class="t-pic side" aria-hidden="true">
        <div class="t-bar"><i /><i /><i /><i /><b style="--c: #ec4899" /><b style="--c: #22c55e" /></div>
        <div class="t-panel"><i /><i /><i /><i /><i /></div>
        <div class="t-page"><i /><i /><i /></div>
      </div>
      <h3>The sidebar</h3>
      <p>Bookmarks, history, downloads and notes, sites pinned apart from your tabs, and panels you write yourself.</p>
    </a>

    <a class="tile" :href="withBase('/browsing/tools')">
      <div class="t-pic shot" aria-hidden="true">
        <div class="t-page"><i /><i /><i /><i /></div>
        <div class="t-select" />
        <div class="t-flash" />
      </div>
      <h3>Screenshots</h3>
      <p>Ctrl+Shift+S: an area you drag out, the part in view, or the whole page, copied or saved.</p>
    </a>

    <a class="tile" :href="withBase('/browsing/torrents')">
      <div class="t-pic torrent" aria-hidden="true">
        <div class="t-dl"><i class="mag" /><div><b /><span><em /></span></div></div>
        <div class="t-dl two"><i class="mag" /><div><b /><span><em /></span></div></div>
        <div class="t-peers"><i /><i /><i /><i /><i /></div>
      </div>
      <h3>Torrents</h3>
      <p>Magnet links and .torrent files download among your other downloads, by a locked-down Transmission that comes with the browser.</p>
    </a>

    <a class="tile" :href="withBase('/browsing/languages')">
      <div class="t-pic langs" aria-hidden="true">
        <span v-for="(l, i) in languages" :key="l" :style="{ animationDelay: `${i * 1.2}s` }">{{ l }}</span>
      </div>
      <h3>26 languages</h3>
      <p>The whole browser, Firefox's own parts too; right to left for Arabic, Persian, Hebrew and Urdu.</p>
    </a>
  </div>
</template>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}
@media (max-width: 1000px) {
  .tiles {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 560px) {
  .tiles {
    grid-template-columns: 1fr;
  }
}
.tile {
  display: flex;
  flex-direction: column;
  padding: 14px 14px 18px;
  border-radius: 18px;
  background: var(--vp-c-bg-soft);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  color: inherit;
  text-decoration: none;
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.tile:hover {
  transform: translateY(-3px);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vp-c-brand-1) 50%, transparent), 0 16px 30px -18px rgba(0, 0, 0, 0.35);
}
.tile h3 {
  margin: 16px 4px 6px;
  font-size: 17px;
  font-weight: 700;
}
.tile p {
  margin: 0 4px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.5;
}
.tiles:not(.playing) .t-pic * {
  animation-play-state: paused !important;
}

/* The picture: a small page of the browser's. */
.t-pic {
  position: relative;
  height: 150px;
  overflow: hidden;
  border-radius: 12px;
  background: var(--w-backdrop);
  color: var(--w-text);
  font: 12px/1.3 "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
}
.t-pic svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.t-page {
  position: absolute;
  inset: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 16px;
  border-radius: 8px;
  background: var(--w-page);
}
.t-page i {
  height: 8px;
  border-radius: 4px;
  background: var(--w-ink);
}
.t-page i:first-child {
  width: 60%;
  height: 12px;
  background: var(--w-ink-strong);
}
.t-page i:nth-child(3) {
  width: 85%;
}
.t-page i:nth-child(4) {
  width: 70%;
}

/* Resting tabs: the page blurs under its card, and wakes. */
.rest .t-page {
  animation: rest-blur 6s ease-in-out infinite;
}
.rest .t-card {
  position: absolute;
  left: 50%;
  top: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-radius: 10px;
  background: var(--w-surface);
  box-shadow: var(--w-menu-shadow);
  transform: translate(-50%, -50%);
  animation: rest-card 6s ease-in-out infinite;
}
.rest .t-card span {
  padding: 4px 12px;
  border-radius: 6px;
  background: var(--w-accent);
  color: var(--w-on-accent);
  font-weight: 600;
}
@keyframes rest-blur {
  0%, 15% { filter: none; }
  30%, 70% { filter: blur(4px) grayscale(0.4); }
  85%, 100% { filter: none; }
}
@keyframes rest-card {
  0%, 22% { opacity: 0; transform: translate(-50%, -40%) scale(0.95); }
  32%, 68% { opacity: 1; transform: translate(-50%, -50%); }
  74% { transform: translate(-50%, -50%) scale(0.95); }
  80%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.95); }
}

/* A volume for each tab: the slider by a tab playing sound. */
.volume .t-tab {
  position: absolute;
  left: 18px;
  top: 22px;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 170px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--w-surface);
  white-space: nowrap;
}
.volume .fav {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: #ec4899;
}
.volume .t-tab svg {
  width: 16px;
  height: 16px;
  margin-inline-start: auto;
  color: var(--w-accent);
}
.volume .wave {
  animation: vol-wave 3.2s ease-in-out infinite;
}
@keyframes vol-wave {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}
.volume .t-slider {
  position: absolute;
  left: 30px;
  top: 74px;
  width: 150px;
  height: 6px;
  border-radius: 3px;
  background: var(--w-ink);
}
.volume .t-slider i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 3px;
  background: var(--w-accent);
  animation: vol-level 3.2s ease-in-out infinite;
}
.volume .t-slider i::after {
  content: "";
  position: absolute;
  right: -7px;
  top: -4px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--w-surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}
@keyframes vol-level {
  0%, 100% { width: 85%; }
  50% { width: 25%; }
}

/* Picture-in-picture: the video leaves the page for a corner. */
.pip .t-video {
  position: absolute;
  left: 28px;
  top: 58px;
  width: 120px;
  height: 68px;
  border-radius: 6px;
  background: radial-gradient(circle at 30% 30%, #7b4fd6, #10101a 80%);
  box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
  animation: pip-out 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.pip .t-video span {
  position: absolute;
  left: 50%;
  top: 50%;
  border-style: solid;
  border-width: 8px 0 8px 13px;
  border-color: transparent transparent transparent rgba(255, 255, 255, 0.9);
  transform: translate(-40%, -50%);
}
@keyframes pip-out {
  0%, 20% { left: 28px; top: 58px; width: 120px; height: 68px; box-shadow: none; }
  40%, 80% { left: calc(100% - 118px); top: calc(100% - 72px); width: 104px; height: 58px; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4); }
  100% { left: 28px; top: 58px; width: 120px; height: 68px; box-shadow: none; }
}

/* Find in all open tabs: matches turn up under their tabs. */
.find {
  padding: 14px;
}
.t-field {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--w-surface);
  font-weight: 600;
}
.t-field svg {
  width: 14px;
  height: 14px;
  color: var(--w-muted);
}
.t-hit {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  animation: hit-in 5s ease infinite both;
}
.t-hit:nth-child(3) { animation-delay: 0.25s; }
.t-hit:nth-child(4) { animation-delay: 0.5s; }
.t-hit i {
  flex: none;
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: var(--c);
}
.t-hit span {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 1;
}
.t-hit b {
  flex: 1;
  height: 7px;
  border-radius: 4px;
  background: var(--w-ink);
}
.t-hit em {
  width: 44px;
  height: 12px;
  border-radius: 3px;
  background: color-mix(in srgb, #e8b10b 70%, transparent);
}
@keyframes hit-in {
  0%, 8% { opacity: 0; transform: translateY(6px); }
  18%, 85% { opacity: 1; transform: none; }
  95%, 100% { opacity: 0; }
}

/* The sidebar: it slides in beside the page. */
.side .t-bar {
  position: absolute;
  left: 12px;
  top: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  width: 30px;
  padding-top: 6px;
}
.side .t-bar i {
  width: 16px;
  height: 16px;
  border-radius: 5px;
  background: var(--w-ink-strong);
}
.side .t-bar i:first-child {
  background: var(--w-accent);
}
.side .t-bar b {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--c);
}
.side .t-panel {
  position: absolute;
  left: 48px;
  top: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 0;
  padding: 14px 0;
  overflow: hidden;
  border-radius: 8px;
  background: var(--w-surface);
  animation: side-open 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.side .t-panel i {
  flex: none;
  width: 70px;
  height: 7px;
  margin-inline-start: 12px;
  border-radius: 4px;
  background: var(--w-ink);
}
.side .t-page {
  left: 48px;
  animation: side-page 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
@keyframes side-open {
  0%, 15% { width: 0; }
  30%, 80% { width: 96px; }
  95%, 100% { width: 0; }
}
@keyframes side-page {
  0%, 15% { left: 48px; }
  30%, 80% { left: 152px; }
  95%, 100% { left: 48px; }
}

/* Screenshots: an area dragged out, then taken. */
.shot .t-select {
  position: absolute;
  left: 40px;
  top: 34px;
  width: 0;
  height: 0;
  border: 2px dashed var(--w-accent);
  border-radius: 4px;
  box-shadow: 0 0 0 999px rgba(10, 12, 20, 0.35);
  animation: shot-drag 5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.shot .t-flash {
  position: absolute;
  inset: 0;
  background: #fff;
  opacity: 0;
  animation: shot-flash 5s ease infinite;
}
@keyframes shot-drag {
  0%, 10% { width: 0; height: 0; opacity: 0; }
  12% { opacity: 1; }
  45%, 62% { width: 150px; height: 76px; opacity: 1; }
  66%, 100% { width: 150px; height: 76px; opacity: 0; }
}
@keyframes shot-flash {
  0%, 62% { opacity: 0; }
  64% { opacity: 0.7; }
  74%, 100% { opacity: 0; }
}

/* Torrents: two downloads coming in, peers blinking. */
.torrent {
  padding: 16px 14px;
}
.t-dl {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 48px;
  margin-bottom: 10px;
  padding: 0 12px;
  border-radius: 10px;
  background: var(--w-surface);
}
.t-dl .mag {
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(135deg, #22c55e, #06b6d4);
}
.t-dl div {
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1;
}
.t-dl b {
  width: 70%;
  height: 7px;
  border-radius: 4px;
  background: var(--w-ink-strong);
}
.t-dl span {
  height: 5px;
  overflow: hidden;
  border-radius: 3px;
  background: var(--w-ink);
}
.t-dl em {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--w-accent);
  animation: dl-fill 6s ease-in-out infinite;
}
.t-dl.two em {
  animation-delay: -2.5s;
}
@keyframes dl-fill {
  0% { width: 5%; }
  85%, 100% { width: 100%; }
}
.t-peers {
  display: flex;
  gap: 6px;
  margin: 4px 0 0 4px;
}
.t-peers i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  animation: peer 1.6s ease-in-out infinite;
}
.t-peers i:nth-child(2) { animation-delay: 0.3s; }
.t-peers i:nth-child(3) { animation-delay: 0.6s; }
.t-peers i:nth-child(4) { animation-delay: 0.9s; }
.t-peers i:nth-child(5) { animation-delay: 1.2s; }
@keyframes peer {
  50% { opacity: 0.25; }
}

/* Languages: the browser's name for each, in turn. */
.langs {
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, color-mix(in srgb, var(--w-accent) 14%, var(--w-backdrop)), var(--w-backdrop));
}
.langs span {
  grid-area: 1 / 1;
  font-size: 30px;
  font-weight: 700;
  opacity: 0;
  animation: lang 14.4s ease-in-out infinite;
}
@keyframes lang {
  0% { opacity: 0; transform: translateY(14px); }
  2.5%, 6.5% { opacity: 1; transform: none; }
  8.3%, 100% { opacity: 0; transform: translateY(-14px); }
}
@media (prefers-reduced-motion: reduce) {
  .langs span:first-child {
    opacity: 1;
  }
}
</style>
