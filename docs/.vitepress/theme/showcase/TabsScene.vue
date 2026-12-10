<script setup lang="ts">
// Tab groups and workspaces: a group's label folds its tabs away and brings
// them back; the workspace pill switches the strip to another set of tabs.
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Group, type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 Work; 1 its group folded; 2 unfolded; 3 the workspace menu; 4 Home.
const step = useScene(root, [1500, 1700, 1200, 1000, 2400], 1)

const TRIP = '#22c55e'
const items = computed<(Tab | Group)[]>(() => {
  const s = step.value
  const home = s === 4
  const folded = s === 1
  return [
    { id: 'trip', label: 'Trip', color: TRIP, folded, count: 3, pressed: s === 1, gone: home },
    { id: 'flights', title: 'Flights to Lisbon', icon: '#06b6d4', group: TRIP, gone: home || folded },
    { id: 'hotel', title: 'Riverside rooms', icon: '#a855f7', group: TRIP, gone: home || folded },
    { id: 'map', title: 'Old town walk', icon: '#e8b10b', group: TRIP, gone: home || folded },
    { id: 'inbox', title: 'Inbox', icon: '#3b82f6', selected: !home, gone: home },
    { id: 'recipes', title: 'Sunday soup', icon: '#f97316', selected: home, gone: !home },
    { id: 'music', title: 'Morning playlist', icon: '#ec4899', audio: true, gone: !home },
    { id: 'news', title: 'The Daily Example', icon: '#ef4444', gone: !home },
  ]
})

const pointer = computed(() => [{ x: 136, y: 30 }, { x: 136, y: 30, press: true }, { x: 56, y: 30 }, { x: 60, y: 112 }, { x: 60, y: 112 }][step.value])
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="330" label="The tab strip: a green group labelled Trip folds its three tabs away behind its label, which then says 3, and opens them again; then the workspace pill at the strip's start switches from Work to Home, and the strip shows Home's tabs.">
      <Win
        :items="items"
        :workspace="step === 4 ? 'Home' : 'Work'"
        :workspace-pressed="step === 3"
        :host="step === 4 ? 'recipes.example.com' : 'mail.example.com'"
        :path="step === 4 ? '/sunday-soup' : '/inbox'"
      >
        <div class="pane" style="inset: 0">
          <Site kind="mail" brand="#3b82f6" account="A" account-color="#3b82f6" class="fade" :class="{ on: step !== 4 }" />
          <Site kind="doc" brand="#f97316" class="fade" :class="{ on: step === 4 }" />
        </div>
        <template #over>
          <div class="menu ws-menu" :class="{ shown: step === 3 }">
            <div class="menu-item">Work<span class="end">✓</span></div>
            <div class="menu-item hot">Home</div>
          </div>
          <Cursor v-bind="pointer" />
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
.ws-menu {
  left: 8px;
  top: 46px;
  min-width: 180px;
}
</style>
