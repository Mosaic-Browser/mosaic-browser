<script setup lang="ts">
// The vault, on the Passwords page: locked; the primary password typed; it
// opens; a sign-in with its two-factor code; and it locks itself again.
import { computed, ref } from 'vue'
import Stage from './Stage.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 locked; 1 the primary password typed; 2 unlocking; 3 the sign-ins;
// 4 a sign-in's two-factor code.
const step = useScene(root, [1400, 1300, 650, 1300, 3200], 4)
const open = computed(() => step.value >= 3)

const signIns = [
  { site: 'mail.example.com', user: 'a.reader@example.com', color: '#3b82f6' },
  { site: 'bank.example', user: 'areader', color: '#22c55e' },
  { site: 'news.example.org', user: 'a.reader', color: '#ef4444' },
  { site: 'notes.example.com', user: 'a.reader@example.com', color: '#14b8a6' },
  { site: 'shop.example', user: 'areader', color: '#f97316' },
]
</script>

<template>
  <div ref="root">
    <Stage :width="760" :height="500" label="The Passwords page, locked: the primary password is typed, the lock opens, and the saved sign-ins show, one of them with its two-factor code counting down; then it locks again by itself.">
      <div class="vault" :class="`s${step}`">
        <div class="v-locked" :class="{ gone: open }">
          <div class="v-lock">
            <svg viewBox="0 0 48 48"><path class="shackle" d="M15 21v-6a9 9 0 0 1 18 0v6" /><rect x="10" y="21" width="28" height="21" rx="6" /><circle cx="24" cy="31" r="2.6" class="keyhole" /></svg>
          </div>
          <h4>Your passwords are locked</h4>
          <p>They're encrypted with your primary password. Unlock them to see and change them; they lock again by themselves.</p>
          <div class="v-field">
            <span class="v-label">Primary password</span>
            <span class="v-dots"><i v-for="n in 14" :key="n" :style="{ transitionDelay: `${n * 55}ms` }" /></span>
          </div>
          <div class="v-buttons">
            <span class="v-btn brand" :class="{ pressed: step === 2 }">Unlock</span>
            <span class="v-btn">Use Windows Hello</span>
          </div>
        </div>
        <div class="v-open" :class="{ shown: open }">
          <div class="v-search"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>Search your passwords</div>
          <div class="v-list">
            <div v-for="(s, i) in signIns" :key="s.site" class="v-row" :class="{ hot: i === 1 && step === 4 }" :style="{ transitionDelay: `${i * 70}ms` }">
              <i class="v-fav" :style="{ background: s.color }" />
              <div class="v-who"><b>{{ s.site }}</b><span>{{ s.user }}</span></div>
              <span class="v-pass">••••••••••••</span>
            </div>
          </div>
          <div class="v-code" :class="{ shown: step === 4 }">
            <span class="v-code-label">Two-factor code</span>
            <span class="v-digits">482 913</span>
            <svg class="v-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="track" /><circle cx="18" cy="18" r="15" class="left" /></svg>
          </div>
        </div>
      </div>
    </Stage>
  </div>
</template>

<style scoped>
.vault {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 14px;
  background: var(--w-surface);
  box-shadow: var(--w-shadow);
  color: var(--w-text);
  font: 14px/1.4 "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
}
.vault svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.v-locked {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 90px;
  text-align: center;
  transition: opacity 400ms ease, transform 500ms var(--w-ease);
}
.v-locked.gone {
  opacity: 0;
  transform: scale(0.96);
}
.v-lock {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 24px;
  background: color-mix(in srgb, var(--w-accent) 14%, transparent);
  color: var(--w-accent);
}
.v-lock svg {
  width: 48px;
  height: 48px;
  overflow: visible;
}
.v-lock rect {
  fill: color-mix(in srgb, var(--w-accent) 22%, transparent);
}
.v-lock .keyhole {
  fill: currentColor;
  stroke: none;
}
.v-lock .shackle {
  transition: transform 420ms var(--w-spring);
}
.s2 .v-lock .shackle,
.s3 .v-lock .shackle {
  transform: translate(7px, -6px) rotate(18deg);
  transform-origin: 33px 21px;
}
h4 {
  margin: 20px 0 6px;
  font-size: 20px;
  font-weight: 700;
}
p {
  margin: 0;
  color: var(--w-muted);
}
.v-field {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 360px;
  height: 44px;
  margin-top: 26px;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--w-field);
  box-shadow: inset 0 0 0 2px var(--w-accent);
}
.v-label {
  color: var(--w-muted);
  font-size: 13px;
  white-space: nowrap;
}
.v-dots {
  display: flex;
  gap: 5px;
}
.v-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--w-text);
  opacity: 0;
  transform: scale(0.4);
  transition: opacity 120ms ease, transform 160ms var(--w-spring);
}
.s1 .v-dots i,
.s2 .v-dots i,
.s3 .v-dots i,
.s4 .v-dots i {
  opacity: 1;
  transform: none;
}
.s0 .v-dots i {
  transition-delay: 0ms !important;
}
.v-buttons {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
.v-btn {
  height: 36px;
  padding: 0 18px;
  border-radius: 9px;
  background: var(--w-field);
  font-weight: 600;
  line-height: 36px;
  transition: transform 140ms ease, filter 140ms ease;
}
.v-btn.brand {
  background: var(--w-accent);
  color: var(--w-on-accent);
}
.v-btn.pressed {
  transform: scale(0.95);
  filter: brightness(0.9);
}

.v-open {
  position: absolute;
  inset: 0;
  padding: 26px 30px;
  opacity: 0;
  transition: opacity 300ms ease;
  pointer-events: none;
}
.v-open.shown {
  opacity: 1;
}
.v-search {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--w-field);
  color: var(--w-muted);
}
.v-search svg {
  width: 16px;
  height: 16px;
}
.v-list {
  margin-top: 14px;
}
.v-row {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 58px;
  padding: 0 14px;
  border-radius: 10px;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 300ms ease, transform 400ms var(--w-spring), background-color 250ms ease;
}
.v-open.shown .v-row {
  opacity: 1;
  transform: none;
}
.v-row.hot {
  background: color-mix(in srgb, var(--w-accent) 10%, transparent);
}
.v-fav {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
}
.v-who {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.v-who span {
  color: var(--w-muted);
  font-size: 13px;
}
.v-pass {
  color: var(--w-muted);
  letter-spacing: 1px;
}
.v-code {
  position: absolute;
  right: 44px;
  top: 158px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--w-surface);
  box-shadow: var(--w-menu-shadow);
  opacity: 0;
  transform: translateY(8px) scale(0.96);
  transition: opacity 220ms ease, transform 300ms var(--w-spring);
}
.v-code.shown {
  opacity: 1;
  transform: none;
}
.v-code-label {
  color: var(--w-muted);
  font-size: 12px;
}
.v-digits {
  font: 700 22px/1 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.04em;
}
.v-ring {
  width: 26px;
  height: 26px;
  transform: rotate(-90deg);
}
.v-ring .track {
  stroke: var(--w-field);
  stroke-width: 4;
}
.v-ring .left {
  stroke: var(--w-accent);
  stroke-width: 4;
  stroke-dasharray: 94.25;
  stroke-dashoffset: 0;
}
.v-code.shown .v-ring .left {
  animation: v-countdown 3.2s linear forwards;
}
@keyframes v-countdown {
  to { stroke-dashoffset: 60; }
}
</style>
