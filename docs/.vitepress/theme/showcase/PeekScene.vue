<script setup lang="ts">
// Peek at a link: Shift+click opens it in a card over the page; Esc puts it
// away.
import { computed, ref } from 'vue'
import Cursor from './Cursor.vue'
import Site from './Site.vue'
import Stage from './Stage.vue'
import Win, { type Tab } from './Win.vue'
import { useScene } from './scene'

const root = ref<HTMLElement>()
// 0 the pointer on a link; 1 Shift+click; 2 the card; 3 Esc; 4 the page.
const step = useScene(root, [1500, 550, 2800, 1000, 900], 2)
const tabs: Tab[] = [
  { id: 'article', title: 'A slow Sunday soup', icon: '#f97316', selected: true },
  { id: 'mail', title: 'Inbox', icon: '#3b82f6' },
  { id: 'notes', title: 'Notes on the move', icon: '#14b8a6' },
]
const pointer = computed(() => [{ x: 470, y: 311 }, { x: 470, y: 311, press: true }, { x: 560, y: 330 }, { x: 560, y: 330 }, { x: 470, y: 311 }][step.value])
</script>

<template>
  <div ref="root">
    <Stage :width="960" :height="540" label="A page with a link: Shift and a click on it opens the link in a card over the page, with buttons to copy its link, open it as a tab or open it beside the page; Esc puts the card away.">
      <Win :items="tabs" host="recipes.example.com" path="/sunday-soup">
        <div class="pane article" style="inset: 0" :class="{ under: step === 2 }">
          <div class="a-col">
            <i class="ln title" style="width: 70%" />
            <i class="ln" style="width: 34%" />
            <div class="a-para"><i v-for="w in [100, 97, 99, 70]" :key="w" class="ln" :style="{ width: `${w}%` }" /></div>
            <div class="a-para">
              <i class="ln" style="width: 100%" />
              <div class="a-line"><i class="ln" style="width: 160px" /><span class="a-link" :class="{ hot: step < 3 }">how to keep it warm</span><i class="ln" style="flex: 1" /></div>
              <i class="ln" style="width: 92%" />
              <i class="ln" style="width: 64%" />
            </div>
            <i class="a-pic" />
          </div>
        </div>
        <div class="peek" :class="{ shown: step === 2 }">
          <div class="peek-bar">
            <svg class="w-lock" viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
            <span class="w-host">video.example.com</span><span class="w-path">/keeping-it-warm</span>
            <span class="w-grow" />
            <span class="peek-btn">Copy link</span>
            <span class="peek-btn">Open as a tab</span>
            <span class="peek-btn">Open beside</span>
            <svg class="peek-close" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </div>
          <Site kind="video" brand="#f97316" class="peek-page" />
        </div>
        <template #over>
          <Cursor v-bind="pointer" />
          <div class="keys" :class="{ shown: step === 1 || step === 3, down: step === 1 || step === 3 }">
            <template v-if="step === 3"><kbd>Esc</kbd><span class="what">Puts it away</span></template>
            <template v-else><kbd>Shift</kbd>+ click<span class="what">Peek at link</span></template>
          </div>
        </template>
      </Win>
    </Stage>
  </div>
</template>

<style scoped>
.article {
  background: var(--w-page);
  transition: filter 400ms ease;
}
.article.under {
  filter: brightness(0.72);
}
.dark .article.under {
  filter: brightness(0.55);
}
.a-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 600px;
  margin: 0 auto;
  padding: 40px 0;
}
.a-para {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}
.a-line {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ln {
  display: block;
  height: 8px;
  border-radius: 4px;
  background: var(--w-ink);
}
.ln.title {
  height: 18px;
  border-radius: 6px;
  background: var(--w-ink-strong);
}
.a-link {
  color: var(--w-accent);
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: background-color 200ms ease;
  border-radius: 4px;
  padding: 2px 3px;
}
.a-link.hot {
  background: color-mix(in srgb, var(--w-accent) 14%, transparent);
}
.a-pic {
  height: 150px;
  margin-top: 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, #fdba74, #f97316 60%, #c2410c);
  opacity: 0.85;
}
.peek {
  position: absolute;
  left: 44px;
  right: 44px;
  top: 22px;
  bottom: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 12px 12px 0 0;
  background: var(--w-surface);
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--w-line);
  transform: translateY(105%);
  transition: transform 520ms var(--w-spring);
}
.peek.shown {
  transform: none;
}
.peek-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  height: 44px;
  padding: 0 8px 0 14px;
  border-bottom: 1px solid var(--w-line);
  white-space: nowrap;
}
.peek-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  background: var(--w-field);
  font-size: 12px;
  line-height: 28px;
}
.peek-close {
  width: 28px;
  height: 28px;
  padding: 7px;
  color: var(--w-muted);
}
.peek-page {
  position: relative;
  flex: 1;
}
</style>
