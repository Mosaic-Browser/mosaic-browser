<script setup lang="ts">
// The pointer in a scene, at (x, y) of the scene's own size; it glides there.
defineProps<{ x: number; y: number; press?: boolean; hide?: boolean }>()
</script>

<template>
  <div class="cursor" :class="{ press, hide }" :style="{ left: `${x}px`, top: `${y}px` }">
    <svg viewBox="0 0 22 22"><path class="tip" d="M3 2.5v15.2l4.1-3.9 2.7 6.1 2.8-1.2-2.7-6h5.8z" /></svg>
  </div>
</template>
