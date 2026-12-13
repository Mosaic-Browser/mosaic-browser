<script setup lang="ts">
// The browser's window as the front page draws it, after the real one's
// look (mosaic/browser/content/ui: theme.css, shell.css, bar.css): the tab
// strip, which is the title bar too; the toolbar, joined to the selected tab
// like a folder's; and the page area, which a scene fills (the default slot)
// with a page, or a split's panes. In a split the toolbar fades and the
// pages slide up over it, and the selected entry is a pill like the tabs, as
// in the browser. The `over` slot is for what's over the whole window: the
// pointer, menus (and, in the gaming scene, the game that fills the screen).

/** A tab in the strip. `icon` is its site's colour (a square favicon). */
export interface Tab {
  id: string
  title: string
  icon?: string
  selected?: boolean
  /** Closed, folded into its group, or moved into a split: it shrinks away. */
  gone?: boolean
  /** A sandbox's, private tab's or Tor tab's mark, with its number. */
  mark?: 'sandbox' | 'private' | 'tor'
  markText?: string
  /** A split: the miniature of its layout, [x, y, w, h, class] in a 20 × 14 box. */
  map?: [number, number, number, number, string?][]
  audio?: boolean
  /** Its tab group's colour. */
  group?: string
  lifted?: boolean
  dim?: boolean
}
/** A tab group's label. */
export interface Group {
  id: string
  label: string
  color: string
  folded?: boolean
  count?: number
  pressed?: boolean
  /** In another workspace: it shrinks away with its tabs. */
  gone?: boolean
}

defineProps<{
  items: (Tab | Group)[]
  split?: boolean
  host?: string
  path?: string
  /** The address bar's sandbox mark. */
  addressMark?: 'sandbox' | 'private' | 'tor'
  addressMarkText?: string
  workspace?: string
  workspacePressed?: boolean
  /** How many the shields blocked, beside the address (none: not shown). */
  blocked?: number
  shieldPressed?: boolean
  /** The gaming button in the strip, just before the profile's (there while gaming mode's on). */
  gaming?: boolean
  gamingPressed?: boolean
}>()

const isGroup = (item: Tab | Group): item is Group => 'label' in item
</script>

<template>
  <div class="w" :class="{ split }">
    <div class="w-strip">
      <div v-if="workspace" class="w-ws" :class="{ pressed: workspacePressed }">
        <svg class="w-ws-mark" viewBox="0 0 16 16"><rect x="2" y="2" width="5" height="12" rx="1.5" /><rect x="9" y="2" width="5" height="5" rx="1.5" /><rect x="9" y="9" width="5" height="5" rx="1.5" /></svg>
        <span :key="workspace" class="w-pop">{{ workspace }}</span>
        <svg class="w-chev" viewBox="0 0 16 16"><path d="M4 6l4 4 4-4" /></svg>
      </div>
      <div class="w-tabs">
        <template v-for="item in items" :key="item.id">
          <div v-if="isGroup(item)" class="w-group" :class="{ folded: item.folded, pressed: item.pressed, gone: item.gone }" :style="{ '--g': item.color }">
            <span>{{ item.label }}</span>
            <b class="w-count">{{ item.count }}</b>
          </div>
          <div
            v-else
            class="w-tab"
            :class="{ selected: item.selected, gone: item.gone, grouped: item.group, lifted: item.lifted, dim: item.dim, first: item === items[0] }"
            :style="{ '--g': item.group, '--fav': item.icon }"
          >
            <svg v-if="item.map" class="w-map" viewBox="0 0 20 14">
              <rect v-for="(r, i) in item.map" :key="i" :x="r[0]" :y="r[1]" :width="r[2]" :height="r[3]" rx="1.5" :class="r[4]" />
            </svg>
            <i v-else-if="item.mark" class="w-mark" :class="item.mark">{{ item.markText }}</i>
            <i v-else class="w-fav" />
            <span class="w-title">{{ item.title }}</span>
            <svg v-if="item.audio" class="w-audio" viewBox="0 0 16 16"><path d="M3 6h2l3-3v10L5 10H3z" /><path class="wave" d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" /></svg>
          </div>
        </template>
        <div class="w-new"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" /></svg></div>
      </div>
      <div class="w-end">
        <span v-if="gaming !== undefined" class="w-game" :class="{ shown: gaming, pressed: gamingPressed }">
          <svg viewBox="0 0 16 16"><path d="M5.25 4.75h5.5a3.75 3.75 0 0 1 3.66 4.56l-.43 1.93a1.75 1.75 0 0 1-2.93.86L9.5 10.5h-3l-1.55 1.6a1.75 1.75 0 0 1-2.93-.86l-.43-1.93A3.75 3.75 0 0 1 5.25 4.75z" /><path d="M5.25 6.75v2.5M4 8h2.5M10.5 7.25v.01M11.75 8.5v.01" /></svg>
        </span>
        <span class="w-avatar">A</span>
        <svg viewBox="0 0 10 10"><path d="M1 5h8" /></svg>
        <svg viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" rx="1.5" /></svg>
        <svg viewBox="0 0 10 10"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" /></svg>
      </div>
    </div>
    <div class="w-body">
      <div class="w-toolbar">
        <svg class="w-ic" viewBox="0 0 16 16"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
        <svg class="w-ic faint" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
        <svg class="w-ic" viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.5-3.5M13 3v3h-3" /></svg>
        <div class="w-field">
          <i v-if="addressMark" class="w-mark" :class="addressMark">{{ addressMarkText }}</i>
          <svg v-else class="w-lock" viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
          <span class="w-host">{{ host }}</span><span class="w-path">{{ path }}</span>
          <span class="w-grow" />
          <span v-if="blocked !== undefined" class="w-shield" :class="{ pressed: shieldPressed }">
            <svg viewBox="0 0 16 16"><path d="M8 1.8l5 1.9v4c0 3.2-2.1 5.6-5 6.6-2.9-1-5-3.4-5-6.6v-4z" /></svg>
            <b :key="blocked" class="w-pop">{{ blocked }}</b>
          </span>
          <svg class="w-ic small" viewBox="0 0 16 16"><path d="M8 2l1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.3l-3.7 2 .8-4.1L2 6.3l4.2-.5z" /></svg>
        </div>
        <svg class="w-ic" viewBox="0 0 16 16"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
        <svg class="w-ic" viewBox="0 0 16 16"><path d="M2.5 4h11M2.5 8h11M2.5 12h11" /></svg>
      </div>
      <div class="w-area"><slot /></div>
    </div>
    <slot name="over" />
  </div>
</template>
