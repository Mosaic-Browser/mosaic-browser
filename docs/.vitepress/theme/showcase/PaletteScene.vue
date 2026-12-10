<script setup lang="ts">
// The command palette: Ctrl+K, a few letters, Enter: the command runs (here,
// Split pane right).
import { computed, ref } from 'vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 Ctrl+K; 1 the palette; 2-4 typing; 5 Enter; 6 the pane it split off.
const step = useScene(root, [1100, 900, 260, 260, 900, 700, 2600], 4)
// (Still "spl" as the palette fades out after Enter.)
const typed = computed(() => ['', '', 's', 'sp', 'spl', 'spl', 'spl'][step.value])
const open = computed(() => step.value >= 1 && step.value <= 5)

interface Row {
  label: string
  keys?: string
  history?: string
}
const all: Row[] = [
  { label: 'Find in all open tabs', keys: 'Ctrl+Shift+F' },
  { label: 'New sandbox tab' },
  { label: 'New private tab with Tor' },
  { label: 'Split pane right', keys: 'Ctrl+\\' },
  { label: 'Splitting the bill fairly', history: 'notes.example.com' },
  { label: 'Split pane down', keys: 'Ctrl+Shift+\\' },
]
const rows = computed(() => {
  const q = typed.value
  if (!q) return all.slice(0, 4)
  return all.filter((r) => r.label.toLowerCase().startsWith(q) || r.label.toLowerCase().includes(` ${q}`)).sort((a, b) => Number(!!a.history) - Number(!!b.history))
})
const parts = (label: string) => {
  const q = typed.value
  const at = label.toLowerCase().indexOf(q)
  if (!q || at < 0) return ['', '', label]
  return [label.slice(0, at), label.slice(at, at + q.length), label.slice(at + q.length)]
}
const tabs = computed<Tab[]>(() => [
  {
    id: 'notes',
    title: step.value === 6 ? 'New tab' : 'Notes on the move',
    icon: '#14b8a6',
    selected: true,
    map: step.value === 6 ? [[0, 0, 9.5, 14], [10.5, 0, 9.5, 14, 'focused']] : undefined,
  },
  { id: 'mail', title: 'Inbox', icon: '#3b82f6' },
  { id: 'music', title: 'Morning playlist', icon: '#ec4899', audio: true },
])
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="540" label="Ctrl+K opens the command palette over the page; typing spl finds Split pane right, and Enter splits the window, a new tab opening in a pane on the right.">
      <Win :items="tabs" :split="step === 6" host="notes.example.com" path="/on-the-move">
        <div class="pane left" :class="{ half: step === 6 }"><Site kind="doc" brand="#14b8a6" /></div>
        <div class="pane right" :class="{ shown: step === 6, focused: step === 6 }"><Site kind="newtab" /></div>
        <div class="dim" :class="{ shown: open }" />
        <template #over>
          <div class="palette" :class="{ shown: open }">
            <div class="p-input">
              <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
              <span v-if="typed" class="p-typed">{{ typed }}<i class="caret" /></span>
              <span v-else class="p-placeholder"><i class="caret" />Search commands and history, or enter an address</span>
            </div>
            <div class="p-rows">
              <div v-for="(r, i) in rows" :key="r.label" class="p-row" :class="{ hot: i === 0 && !!typed }">
                <i class="p-icon" :class="{ history: r.history }" />
                <span class="p-label">{{ parts(r.label)[0] }}<b>{{ parts(r.label)[1] }}</b>{{ parts(r.label)[2] }}</span>
                <span v-if="r.history" class="p-end">{{ r.history }}</span>
                <span v-else-if="r.keys" class="p-end"><kbd v-for="k in r.keys.split('+')" :key="k">{{ k }}</kbd></span>
              </div>
            </div>
          </div>
          <div class="keys" :class="{ shown: step === 0 || step === 5, down: step === 0 || step === 5 }">
            <template v-if="step === 5"><kbd>Enter</kbd></template>
            <template v-else><kbd>Ctrl</kbd>+<kbd>K</kbd><span class="what">Command palette</span></template>
          </div>
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
.pane.left {
  inset: 0;
  width: 100%;
}
.pane.left.half {
  width: calc(50% - 4px);
}
.pane.right {
  top: 0;
  left: calc(100% + 8px);
  width: calc(50% - 4px);
  height: 100%;
  opacity: 0;
}
.pane.right.shown {
  left: calc(50% + 4px);
  opacity: 1;
}
.dim {
  position: absolute;
  inset: 0;
  z-index: 4;
  border-radius: 0 0 8px 8px;
  background: rgba(10, 12, 18, 0.28);
  opacity: 0;
  transition: opacity 250ms ease;
}
.dim.shown {
  opacity: 1;
}
.palette {
  position: absolute;
  left: 50%;
  top: 78px;
  z-index: 16;
  width: 600px;
  overflow: hidden;
  border-radius: 12px;
  background: var(--w-surface);
  box-shadow: var(--w-menu-shadow);
  opacity: 0;
  transform: translate(-50%, -10px) scale(0.97);
  transition: opacity 180ms ease, transform 260ms var(--w-spring);
}
.palette.shown {
  opacity: 1;
  transform: translate(-50%, 0);
}
.p-input {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 50px;
  padding: 0 16px;
  border-bottom: 1px solid var(--w-line);
  font-size: 16px;
}
.p-input svg {
  width: 18px;
  height: 18px;
  color: var(--w-muted);
}
.p-placeholder {
  color: var(--w-muted);
}
.caret {
  display: inline-block;
  width: 1.5px;
  height: 18px;
  margin: 0 1px -3px;
  background: var(--w-accent);
  animation: caret 1s steps(1) infinite;
}
@keyframes caret {
  50% { opacity: 0; }
}
.p-rows {
  position: relative;
  padding: 6px;
}
.p-row {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 38px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 14px;
  white-space: nowrap;
}
.p-row.hot {
  background: color-mix(in srgb, var(--w-accent) 14%, transparent);
}
.p-row b {
  color: var(--w-accent);
}
.p-icon {
  flex: none;
  width: 18px;
  height: 18px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--w-accent) 30%, var(--w-field));
}
.p-icon.history {
  border-radius: 50%;
  background: color-mix(in srgb, #14b8a6 45%, var(--w-field));
}
.p-end {
  display: flex;
  gap: 4px;
  margin-inline-start: auto;
  color: var(--w-muted);
  font-size: 12px;
}
.p-end kbd {
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--w-field);
  font: inherit;
}
</style>
