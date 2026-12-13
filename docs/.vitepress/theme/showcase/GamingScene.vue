<script setup lang="ts">
// Gaming mode: a game fills the screen, and the browser makes way behind it;
// Alt+Tab, and the browser's back, its gaming button in the tab strip, whose
// menu says what it's doing and how much the browser uses against its limits.
// (The game is a made-up one, drawn in shapes: no real game's look.)
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 the browser, a video playing; 1 the game fills the screen; 2 Alt+Tab;
// 3 the browser in front again, its gaming button there; 4 the button's menu.
const step = useScene(root, [1500, 2600, 1000, 1200, 3600], 4)
const playing = computed(() => step.value === 1 || step.value === 2)
const tabs: Tab[] = [
  { id: 'replay', title: 'Race replay, lap by lap', icon: '#f97316', selected: true, audio: true },
  { id: 'mail', title: 'Inbox', icon: '#3b82f6' },
  { id: 'guide', title: 'Track guide', icon: '#22c55e' },
]
// What the browser uses, each against its limit where one's set (Settings >
// Gaming mode), as the menu writes them.
const readings = [
  { label: 'Processor', value: '3% of 10%' },
  { label: 'Memory', value: '1.6 GB of 2.0 GB' },
  { label: 'Graphics card', value: '2%' },
  { label: 'Graphics memory', value: '412 MB of 1.0 GB' },
]
const pointer = computed(() => (step.value >= 3 ? { x: 783, y: 28 } : { x: 560, y: 340 }))
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="540" label="A video plays in Mosaic Browser; then a game fills the screen, and the browser waits behind it. Alt+Tab brings the browser back, with a gaming button in its tab strip. Its menu says gaming mode is on for game.exe, that nothing is limited while the browser is in front, and how much processor, memory and graphics memory the browser uses against the limits set.">
      <Win :items="tabs" host="video.example.com" path="/watch" :gaming="step >= 3" :gaming-pressed="step === 4">
        <div class="pane" style="inset: 0"><Site kind="video" brand="#f97316" /></div>
        <template #over>
          <div class="menu game-menu" :class="{ shown: step === 4 }">
            <div class="menu-item told strong">
              <svg viewBox="0 0 16 16"><path d="M5.25 4.75h5.5a3.75 3.75 0 0 1 3.66 4.56l-.43 1.93a1.75 1.75 0 0 1-2.93.86L9.5 10.5h-3l-1.55 1.6a1.75 1.75 0 0 1-2.93-.86l-.43-1.93A3.75 3.75 0 0 1 5.25 4.75z" /><path d="M5.25 6.75v2.5M4 8h2.5M10.5 7.25v.01M11.75 8.5v.01" /></svg>
              Gaming mode is on for game.exe
            </div>
            <div class="menu-item told bare">Nothing is limited while the browser is in front.</div>
            <div class="menu-sep" />
            <div v-for="r in readings" :key="r.label" class="menu-item told bare">{{ r.label }}<span class="end">{{ r.value }}</span></div>
            <div class="menu-item told">
              <svg viewBox="0 0 16 16"><path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z" /></svg>
              6 tabs put to rest
            </div>
            <div class="menu-sep" />
            <div class="menu-item">
              <svg viewBox="0 0 16 16"><rect x="4" y="4" width="8" height="8" rx="1.5" /></svg>
              Turn off
            </div>
            <div class="menu-item">
              <svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              Never for game.exe
            </div>
            <div class="menu-item">
              <svg viewBox="0 0 16 16"><path d="M12.76 6.82 14.33 7.05v1.9l-1.57.23-.56 1.35.95 1.27-1.35 1.35-1.27-.95-1.35.56-.23 1.57h-1.9l-.23-1.57-1.35-.56-1.27.95-1.35-1.35.95-1.27-.56-1.35-1.57-.23v-1.9l1.57-.23.56-1.35-.95-1.27 1.35-1.35 1.27.95 1.35-.56.23-1.57h1.9l.23 1.57 1.35.56 1.27-.95 1.35 1.35-.95 1.27z" /><circle cx="8" cy="8" r="2" /></svg>
              Gaming mode settings
            </div>
          </div>
          <!-- The game, over the whole screen. -->
          <div class="game" :class="{ shown: playing }">
            <i class="g-sun" />
            <i class="g-hill far" />
            <i class="g-hill near" />
            <div class="g-ground"><i class="g-road" /><i class="g-line" /></div>
            <div class="g-hud top">
              <span>LAP <b>2</b> / 3</span>
              <span><b>01:24.6</b></span>
            </div>
            <div class="g-hud bottom">
              <span class="g-boost"><i /></span>
              <span class="g-speed"><b>212</b> km/h</span>
            </div>
          </div>
          <div class="keys" :class="{ shown: step === 2, down: step === 2 }">
            <kbd>Alt</kbd>+<kbd>Tab</kbd><span class="what">Back to the browser</span>
          </div>
          <Cursor v-bind="pointer" :hide="playing" />
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
/* The gaming button's menu, under it: what's told (not to choose) is muted,
   as in the browser. */
.game-menu {
  right: 162px;
  top: 46px;
  width: 318px;
  transform-origin: top right;
}
.game-menu svg {
  flex: none;
  width: 16px;
  height: 16px;
  stroke-width: 1.3;
}
.game-menu .told {
  color: var(--w-muted);
}
.game-menu .strong {
  font-weight: 600;
}
.game-menu .bare {
  padding-inline-start: 36px;
}
.game-menu .end {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

/* The game: a road at dusk, its lines coming on, and a few numbers over it. */
.game {
  position: absolute;
  inset: 0;
  z-index: 16;
  overflow: hidden;
  background: linear-gradient(#1b1440 0%, #5a2a6e 38%, #e2674a 58%, #f7b267 66%);
  color: #fff;
  font: 600 13px/1 "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
  opacity: 0;
  transform: scale(0.92);
  pointer-events: none;
  transition: opacity 320ms ease, transform 420ms var(--w-spring);
}
.game.shown {
  opacity: 1;
  transform: none;
}
.g-sun {
  position: absolute;
  left: 50%;
  top: 232px;
  width: 150px;
  height: 150px;
  margin-left: -75px;
  border-radius: 50%;
  background: linear-gradient(#ffe9a8, #ff8f5e);
  box-shadow: 0 0 80px 20px rgba(255, 170, 110, 0.45);
}
.g-hill {
  position: absolute;
  inset: 0;
}
.g-hill.far {
  background: #3b2459;
  clip-path: polygon(0 62%, 9% 55%, 21% 60%, 33% 51%, 44% 59%, 57% 53%, 70% 60%, 82% 52%, 93% 58%, 100% 54%, 100% 100%, 0 100%);
}
.g-hill.near {
  background: #24173f;
  clip-path: polygon(0 66%, 14% 61%, 28% 65%, 41% 62%, 59% 62%, 73% 65%, 88% 60%, 100% 65%, 100% 100%, 0 100%);
}
.g-ground {
  position: absolute;
  inset: 64% 0 0;
  overflow: hidden;
  background: linear-gradient(#1a1230, #0d0a1c);
}
.g-road {
  position: absolute;
  inset: 0;
  background: #2b2540;
  clip-path: polygon(47% 0, 53% 0, 88% 100%, 12% 100%);
}
/* The road's middle line: dashes that widen as they come nearer, by the
   road's own slant. */
.g-line {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(#ffe9a8 0 26px, transparent 26px 64px);
  clip-path: polygon(49.7% 0, 50.3% 0, 52.4% 100%, 47.6% 100%);
  animation: g-road 520ms linear infinite;
  animation-play-state: paused;
}
.game.shown .g-line {
  animation-play-state: running;
}
@keyframes g-road {
  to {
    background-position-y: 64px;
  }
}
.g-hud {
  position: absolute;
  left: 26px;
  right: 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.06em;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
}
.g-hud.top {
  top: 24px;
}
.g-hud.bottom {
  bottom: 24px;
}
.g-hud b {
  color: #fff;
  font-size: 20px;
  font-variant-numeric: tabular-nums;
}
.g-speed b {
  font-size: 34px;
}
.g-boost {
  width: 190px;
  height: 10px;
  overflow: hidden;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.22);
}
.g-boost i {
  display: block;
  width: 68%;
  height: 100%;
  border-radius: 5px;
  background: linear-gradient(90deg, #6ea1ff, #a98bfa);
}
</style>
