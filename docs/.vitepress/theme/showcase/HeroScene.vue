<script setup lang="ts">
// The front page's first picture: a tab dragged onto the page splits it;
// Ctrl+Shift+\ splits a pane down; the pointer at a pane's top brings its
// bar in, with its own tabs and address bar.
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 one page; 1 a tab picked up; 2 dragged over the page's right half;
// 3 dropped: a split; 4 split down; 5 a pane's bar.
const step = useScene(root, [1700, 650, 1300, 2100, 2300, 2500], 4)

const tabs = computed<Tab[]>(() => {
  const s = step.value
  const split = s >= 3
  const focused = s === 3 ? 'b' : s === 4 ? 'c' : 'a'
  const map: Tab['map'] =
    s >= 4
      ? [[0, 0, 9.5, 14, focused === 'a' ? 'focused' : ''], [10.5, 0, 9.5, 6.5], [10.5, 7.5, 9.5, 6.5, focused === 'c' ? 'focused' : '']]
      : [[0, 0, 9.5, 14, focused === 'a' ? 'focused' : ''], [10.5, 0, 9.5, 14, focused === 'b' ? 'focused' : '']]
  return [
    { id: 'inbox', title: !split ? 'Inbox' : { a: 'Inbox', b: 'Notes on the move', c: 'Morning playlist' }[focused], icon: '#3b82f6', selected: true, map: split ? map : undefined },
    { id: 'docs', title: 'Notes on the move', icon: '#14b8a6', lifted: s === 1, dim: s === 2, gone: split },
    { id: 'music', title: 'Morning playlist', icon: '#ec4899', gone: s >= 4, audio: true },
    { id: 'news', title: 'The Daily Example', icon: '#f97316' },
  ]
})

const pointer = computed(() => [
  { x: 262, y: 30 },
  { x: 262, y: 30, press: true },
  { x: 800, y: 330, press: true },
  { x: 800, y: 330 },
  { x: 770, y: 240 },
  { x: 240, y: 58 },
][step.value])
</script>

<template>
  <div ref="root" class="hero-scene" :class="`s${step}`">
    <Stage :width="1040" :height="620" label="A Mosaic Browser window: a tab dragged onto the page splits it into two panes side by side, then the right-hand pane splits again, top and bottom, and the pointer at a pane's top brings in that pane's own bar, with its tabs and address bar.">
      <Win :items="tabs" :split="step >= 3" host="mail.example.com" path="/inbox">
        <div class="pane a" :class="{ focused: step === 5 || step < 3 }">
          <Site kind="mail" brand="#3b82f6" account="A" account-color="#3b82f6" />
          <div class="pbar" :class="{ shown: step === 5 }">
            <div class="pbar-tabs"><div class="pbar-tab on"><i class="w-fav" style="--fav: #3b82f6" />Inbox</div></div>
            <div class="w-field"><svg class="w-lock" viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg><span class="w-host">mail.example.com</span><span class="w-path">/inbox</span></div>
          </div>
        </div>
        <div class="pane b" :class="{ focused: step === 3 }"><Site kind="doc" brand="#14b8a6" /></div>
        <div class="pane c" :class="{ focused: step === 4 }"><Site kind="music" brand="#ec4899" /></div>
        <div class="drop" :class="{ shown: step === 2 }" />
        <template #over>
          <div class="ghost" :class="{ shown: step === 2 }" :style="{ left: `${pointer.x - 40}px`, top: `${pointer.y - 14}px` }"><i class="w-fav" style="--fav: #14b8a6" />Notes on the move</div>
          <Cursor v-bind="pointer" />
          <div class="keys" :class="{ shown: step === 4 }"><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>\</kbd><span class="what">Split pane down</span></div>
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
/* The three panes: where each is at each step (s0 to s5 on the scene; the
   window's split once there are panes). */
.pane.a {
  inset: 0;
  width: 100%;
  height: 100%;
}
.pane.b {
  left: calc(100% + 8px);
  top: 0;
  width: calc(50% - 4px);
  height: 100%;
  opacity: 0;
}
.pane.c {
  left: calc(50% + 4px);
  top: calc(100% + 8px);
  width: calc(50% - 4px);
  height: calc(50% - 4px);
  opacity: 0;
}
.w.split .pane.a {
  width: calc(50% - 4px);
}
.w.split .pane.b {
  left: calc(50% + 4px);
  opacity: 1;
}
.s4 .pane.b,
.s5 .pane.b {
  height: calc(50% - 4px);
}
.s4 .pane.c,
.s5 .pane.c {
  top: calc(50% + 4px);
  opacity: 1;
}

/* Where the dragged tab will open: the page's right half. */
.drop {
  position: absolute;
  top: 8px;
  right: 8px;
  bottom: 8px;
  width: calc(50% - 12px);
  border: 2px solid var(--w-accent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--w-accent) 16%, transparent);
  opacity: 0;
  transform: scale(0.97);
  transition: opacity 200ms ease, transform 300ms var(--w-spring);
  pointer-events: none;
}
.drop.shown {
  opacity: 1;
  transform: none;
}

/* The tab, as it's dragged. */
.ghost {
  position: absolute;
  z-index: 19;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 172px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--w-surface);
  box-shadow: 0 10px 24px rgba(15, 20, 30, 0.25);
  white-space: nowrap;
  opacity: 0;
  transition:
    left 900ms cubic-bezier(0.45, 0.05, 0.25, 1),
    top 900ms cubic-bezier(0.45, 0.05, 0.25, 1),
    opacity 200ms ease;
}
.ghost.shown {
  opacity: 0.95;
}
</style>
