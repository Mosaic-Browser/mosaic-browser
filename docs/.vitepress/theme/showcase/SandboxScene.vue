<script setup lang="ts">
// Sandboxes: a tab's right-click menu opens a sandboxed copy of it beside it,
// signed out; signed in there as someone else, the same site's open twice,
// as two accounts.
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 one tab; 1 its right-click menu; 2 a sandboxed copy beside it, signed
// out; 3 signed in there as someone else.
const step = useScene(root, [1300, 1900, 1900, 3000], 3)

const tabs = computed<Tab[]>(() => {
  const split = step.value >= 2
  return [
    {
      id: 'mail',
      title: 'Inbox',
      icon: '#3b82f6',
      selected: true,
      map: split ? [[0, 0, 9.5, 14], [10.5, 0, 9.5, 14, 'sandboxed focused']] : undefined,
    },
    { id: 'notes', title: 'Notes on the move', icon: '#14b8a6' },
    { id: 'news', title: 'The Daily Example', icon: '#ef4444' },
  ]
})

const pointer = computed(() => [{ x: 70, y: 30 }, { x: 150, y: 194 }, { x: 700, y: 300 }, { x: 700, y: 300 }][step.value])
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="540" label="A tab's right-click menu: Open sandboxed copy beside it. The same mail site opens beside the first, signed out, outlined in the sandbox's yellow with its number, 1; signed in there as someone else, the two accounts are side by side.">
      <Win :items="tabs" :split="step >= 2" host="mail.example.com" path="/inbox">
        <div class="pane left" :class="{ half: step >= 2 }"><Site kind="mail" brand="#3b82f6" account="A" account-color="#3b82f6" /></div>
        <div class="pane right sandboxed" :class="{ shown: step >= 2 }">
          <Site kind="signin" brand="#3b82f6" class="fade" :class="{ on: step < 3 }" />
          <Site kind="mail" brand="#3b82f6" account="B" account-color="#22c55e" class="fade" :class="{ on: step >= 3 }" />
          <!-- Out while the tab's new in the pane, then away, as in the browser. -->
          <div class="pbar" :class="{ shown: step === 2 }">
            <div class="pbar-tabs"><div class="pbar-tab on"><i class="w-mark">1</i>Sign in</div></div>
            <div class="w-field"><i class="w-mark">1</i><span class="w-host">mail.example.com</span><span class="w-path">/sign-in</span></div>
          </div>
        </div>
        <template #over>
          <div class="menu tab-menu" :class="{ shown: step === 1 }">
            <div class="menu-item">Pin tab</div>
            <div class="menu-item">Add to new group</div>
            <div class="menu-item">Sandbox this tab<span class="end">›</span></div>
            <div class="menu-item">Make this tab private</div>
            <div class="menu-sep" />
            <div class="menu-item hot"><i class="w-mark">1</i>Open sandboxed copy beside it</div>
            <div class="menu-item"><i class="w-mark private" />Open private tab beside it</div>
            <div class="menu-item"><i class="w-mark tor" />Open private tab with Tor beside it</div>
            <div class="menu-sep" />
            <div class="menu-item">Close tab</div>
          </div>
          <Cursor v-bind="pointer" />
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
.tab-menu {
  left: 40px;
  top: 44px;
  min-width: 290px;
}
.tab-menu .w-mark {
  width: 16px;
  min-width: 0;
  padding: 0;
}
</style>
