<script setup lang="ts">
// A scene's frame: the scene is drawn at a fixed size (`width` by `height`,
// as the browser's own window would be) and scaled to fit the room it has,
// so a phone sees the same picture, smaller. It's a picture to the screen
// reader too: `label` says what it shows.
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ width: number; height: number; label: string }>()
const box = ref<HTMLElement>()
const scale = ref(1)
const ready = ref(false)
let observer: ResizeObserver | undefined

onMounted(() => {
  const fit = () => {
    if (box.value) scale.value = box.value.clientWidth / props.width
  }
  observer = new ResizeObserver(fit)
  observer.observe(box.value!)
  fit()
  ready.value = true
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="stage" :class="{ ready }" role="img" :aria-label="label" :style="{ aspectRatio: `${width} / ${height}` }">
    <div class="stage-inner" aria-hidden="true" :style="{ width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` }">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 12px;
}
.stage-inner {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  opacity: 0;
  transition: opacity 300ms ease;
}
.stage.ready .stage-inner {
  opacity: 1;
}
</style>
