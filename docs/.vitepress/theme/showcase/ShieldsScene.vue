<script setup lang="ts">
// Shields: a news site's ads go one after another, the count by the address
// going up; its cookie notice goes; the site menu says how many were blocked.
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 the page as the site sent it; 1-3 its ads blocked; 4 its cookie notice
// gone; 5 the site menu.
const step = useScene(root, [1300, 650, 650, 650, 1300, 2600], 5)
const blocked = computed(() => [0, 7, 12, 16, 16, 16][step.value])
const tabs: Tab[] = [
  { id: 'news', title: 'The Daily Example', icon: '#ef4444', selected: true },
  { id: 'mail', title: 'Inbox', icon: '#3b82f6' },
  { id: 'music', title: 'Morning playlist', icon: '#ec4899', audio: true },
]
const pointer = computed(() => (step.value === 5 ? { x: 808, y: 70 } : { x: 640, y: 330 }))
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="540" label="A news site in Mosaic Browser: its three ads disappear one after another while the shield by the address counts up to 16, then its cookie notice slides away; the site menu says 16 blocked on this page.">
      <Win :items="tabs" host="news.example.org" path="/world" :blocked="blocked" :shield-pressed="step === 5">
        <div class="pane" style="inset: 0">
          <Site kind="news" brand="#ef4444" :ads="[step < 1, step < 2, step < 3]" :cookies="step < 4" />
        </div>
        <template #over>
          <div class="menu site-menu" :class="{ shown: step === 5 }">
            <div class="sm-head">
              <svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
              <div><b>Connection is secure</b><span>What you send this site is private.</span></div>
            </div>
            <div class="menu-sep" />
            <div class="sm-shields">
              <div><b>Block ads and trackers on news.example.org</b><span>16 blocked on this page</span></div>
              <i class="switch" />
            </div>
          </div>
          <Cursor v-bind="pointer" />
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
.site-menu {
  right: 96px;
  top: 92px;
  width: 330px;
  padding: 8px;
  transform-origin: top right;
}
.sm-head,
.sm-shields {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
}
.sm-head svg {
  flex: none;
  width: 18px;
  height: 18px;
  color: var(--w-muted);
}
.sm-head div,
.sm-shields div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  white-space: normal;
}
.sm-head span,
.sm-shields span {
  color: var(--w-muted);
  font-size: 12px;
}
.sm-shields span {
  color: var(--w-accent);
  font-weight: 600;
}
.switch {
  position: relative;
  flex: none;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: var(--w-accent);
}
.switch::after {
  content: "";
  position: absolute;
  top: 3px;
  right: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--w-on-accent);
}
</style>
