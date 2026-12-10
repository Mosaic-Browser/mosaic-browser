<script setup lang="ts">
// A made-up site's page, drawn in bars and blocks (no real site's look):
// mail, a document, music, news (with ads and a cookie notice the shields can
// take away), a video, a sign-in page, and the browser's new tab page.
// `brand` is the site's colour; `account` the letter and colour of who's
// signed in, where the site shows one.
withDefaults(
  defineProps<{
    kind: 'mail' | 'doc' | 'music' | 'news' | 'video' | 'signin' | 'newtab'
    brand?: string
    account?: string
    accountColor?: string
    /** news: which of its three ads are still there, and its cookie notice. */
    ads?: boolean[]
    cookies?: boolean
  }>(),
  { brand: '#3b82f6', ads: () => [true, true, true], cookies: false },
)

const shortcuts = ['#ef4444', '#3b82f6', '#22c55e', '#f97316', '#a855f7', '#06b6d4', '#ec4899', '#e8b10b']
</script>

<template>
  <div class="site" :class="kind" :style="{ '--brand': brand }">
    <!-- Mail: a list of messages. -->
    <template v-if="kind === 'mail'">
      <div class="s-head">
        <i class="s-logo" /><i class="ln" style="width: 70px" />
        <i class="s-search" />
        <i class="s-account" :style="{ background: accountColor }">{{ account }}</i>
      </div>
      <div class="s-mail">
        <div class="s-nav">
          <i class="s-compose" />
          <i v-for="w in [80, 64, 72, 56, 68]" :key="w" class="ln" :style="{ width: `${w}%` }" />
        </div>
        <div class="s-list">
          <div v-for="n in 9" :key="n" class="s-row" :class="{ unread: n < 3 }">
            <i class="s-dot" :style="{ background: shortcuts[n % 8] }" />
            <i class="ln strong" :style="{ width: `${90 + ((n * 37) % 60)}px` }" />
            <i class="ln" :style="{ flex: 1 }" />
            <i class="ln" style="width: 34px" />
          </div>
        </div>
      </div>
    </template>

    <!-- A document: a title, paragraphs and a picture. -->
    <template v-else-if="kind === 'doc'">
      <div class="s-head"><i class="s-logo" /><i class="ln" style="width: 90px" /><i class="s-grow" /><i class="s-button" /></div>
      <div class="s-doc">
        <i class="ln title" style="width: 62%" />
        <i class="ln" style="width: 30%" />
        <div class="s-para"><i v-for="w in [100, 96, 98, 72]" :key="w" class="ln" :style="{ width: `${w}%` }" /></div>
        <i class="s-pic" />
        <div class="s-para"><i v-for="w in [97, 100, 88, 94, 60]" :key="w" class="ln" :style="{ width: `${w}%` }" /></div>
      </div>
    </template>

    <!-- Music: an album and its tracks. -->
    <template v-else-if="kind === 'music'">
      <div class="s-music">
        <div class="s-album">
          <i class="s-art" />
          <div class="s-album-text">
            <i class="ln" style="width: 40%" />
            <i class="ln title" style="width: 80%" />
            <i class="ln" style="width: 55%" />
            <div class="s-playrow"><i class="s-play" /><i class="s-eq"><b /><b /><b /><b /></i></div>
          </div>
        </div>
        <div v-for="n in 6" :key="n" class="s-track" :class="{ on: n === 2 }">
          <i class="ln" style="width: 14px" /><i class="ln strong" :style="{ width: `${120 + ((n * 41) % 90)}px` }" /><i class="s-grow" /><i class="ln" style="width: 30px" />
        </div>
      </div>
    </template>

    <!-- News: a headline story, columns, ads and a cookie notice. -->
    <template v-else-if="kind === 'news'">
      <div class="s-masthead"><i class="s-logo wide" /><i class="s-grow" /><i v-for="n in 5" :key="n" class="ln" style="width: 46px" /></div>
      <div class="s-ad top" :class="{ out: !ads[0] }"><span>Ad</span></div>
      <div class="s-news">
        <div class="s-story">
          <i class="s-pic tall" />
          <i class="ln title" style="width: 92%" />
          <i class="ln title" style="width: 70%" />
          <div class="s-para"><i v-for="w in [100, 94, 98, 66]" :key="w" class="ln" :style="{ width: `${w}%` }" /></div>
          <div class="s-ad inline" :class="{ out: !ads[2] }"><span>Ad</span></div>
          <div class="s-para"><i v-for="w in [96, 100, 90, 58]" :key="w" class="ln" :style="{ width: `${w}%` }" /></div>
        </div>
        <div class="s-side">
          <div class="s-ad box" :class="{ out: !ads[1] }"><span>Ad</span></div>
          <div v-for="n in 4" :key="n" class="s-teaser"><i class="s-thumb" /><div><i class="ln strong" style="width: 90%" /><i class="ln" style="width: 70%" /></div></div>
        </div>
      </div>
      <div class="s-cookies" :class="{ out: !cookies }">
        <div><i class="ln strong" style="width: 210px" /><i class="ln" style="width: 330px" /></div>
        <i class="s-btn soft" /><i class="s-btn" />
      </div>
    </template>

    <!-- A video page. -->
    <template v-else-if="kind === 'video'">
      <div class="s-head"><i class="s-logo" /><i class="ln" style="width: 64px" /><i class="s-search" /><i class="s-grow" /></div>
      <div class="s-video">
        <div class="s-player"><i class="s-playbig" /><i class="s-progress"><b /></i></div>
        <div class="s-video-side"><div v-for="n in 4" :key="n" class="s-teaser"><i class="s-thumb wide" /><div><i class="ln strong" style="width: 90%" /><i class="ln" style="width: 60%" /></div></div></div>
        <div class="s-video-text"><i class="ln title" style="width: 60%" /><i class="ln" style="width: 35%" /></div>
      </div>
    </template>

    <!-- A sign-in page: signed out. -->
    <template v-else-if="kind === 'signin'">
      <div class="s-signin">
        <i class="s-logo big" />
        <i class="ln title" style="width: 60%" />
        <i class="s-input" /><i class="s-input" />
        <i class="s-btn wide" />
      </div>
    </template>

    <!-- The browser's own new tab page: its shortcuts. -->
    <template v-else-if="kind === 'newtab'">
      <div class="s-newtab">
        <div class="s-shortcuts">
          <div v-for="(c, i) in shortcuts" :key="i" class="s-shortcut"><i :style="{ background: c }" /><b class="ln" /></div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.site {
  overflow: hidden;
  background: var(--w-page);
  color: var(--w-text);
}
.ln {
  display: block;
  height: 8px;
  border-radius: 4px;
  background: var(--w-ink);
}
.ln.strong {
  background: var(--w-ink-strong);
}
.ln.title {
  height: 16px;
  border-radius: 6px;
  background: var(--w-ink-strong);
}
.s-grow {
  flex: 1;
}
.s-head,
.s-masthead {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 52px;
  padding: 0 20px;
  border-bottom: 1px solid var(--w-line);
}
.s-logo {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--brand);
}
.s-logo.wide {
  width: 120px;
  height: 22px;
  border-radius: 6px;
}
.s-logo.big {
  width: 44px;
  height: 44px;
  border-radius: 12px;
}
.s-search {
  flex: 1;
  max-width: 340px;
  height: 30px;
  margin-inline-start: 24px;
  border-radius: 15px;
  background: var(--w-ink-soft);
}
.s-account {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-inline-start: auto;
  border-radius: 50%;
  color: #fff;
  font: 600 13px/1 system-ui, sans-serif;
  font-style: normal;
  transition: background-color 300ms ease;
}
.s-button,
.s-btn {
  width: 84px;
  height: 30px;
  border-radius: 8px;
  background: var(--brand);
}
.s-btn.soft {
  background: var(--w-ink-soft);
}
.s-btn.wide {
  width: 100%;
  height: 36px;
}

/* Mail */
.s-mail {
  display: flex;
  height: calc(100% - 52px);
}
.s-nav {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 170px;
  padding: 18px 20px;
}
.s-compose {
  width: 110px;
  height: 36px;
  margin-bottom: 6px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--brand) 25%, var(--w-page));
}
.s-list {
  flex: 1;
  padding: 8px 16px 0 0;
}
.s-row {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 42px;
  padding: 0 14px;
  border-bottom: 1px solid var(--w-line);
}
.s-row.unread .ln.strong {
  background: var(--w-text);
  opacity: 0.55;
}
.s-dot {
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  opacity: 0.85;
}

/* Document */
.s-doc {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 620px;
  margin: 0 auto;
  padding: 30px 32px;
}
.s-para {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 6px;
}
.s-pic {
  height: 120px;
  margin-top: 6px;
  border-radius: 10px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--brand) 55%, var(--w-page)), color-mix(in srgb, var(--brand) 20%, var(--w-page)));
}
.s-pic.tall {
  height: 170px;
  margin: 0 0 6px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--brand) 28%, var(--w-ink-soft)), color-mix(in srgb, #3b82f6 22%, var(--w-ink-soft)));
}

/* Music */
.s-music {
  height: 100%;
  padding: 24px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--brand) 22%, var(--w-page)), var(--w-page) 60%);
}
.s-album {
  display: flex;
  gap: 22px;
  margin-bottom: 18px;
}
.s-art {
  flex: none;
  width: 150px;
  height: 150px;
  border-radius: 10px;
  background: conic-gradient(from 210deg, var(--brand), #7b4fd6, #f97316, var(--brand));
  box-shadow: 0 12px 26px -10px rgba(0, 0, 0, 0.4);
}
.s-album-text {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 12px;
  flex: 1;
}
.s-playrow {
  display: flex;
  align-items: center;
  gap: 14px;
}
.s-play {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--brand);
}
.s-eq {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.s-eq b {
  width: 4px;
  height: 100%;
  border-radius: 2px;
  background: var(--brand);
  transform-origin: bottom;
  animation: s-eq 0.9s ease-in-out infinite;
}
.s-eq b:nth-child(2) { animation-delay: -0.3s; }
.s-eq b:nth-child(3) { animation-delay: -0.6s; }
.s-eq b:nth-child(4) { animation-delay: -0.15s; }
@keyframes s-eq {
  0%, 100% { transform: scaleY(0.3); }
  50% { transform: scaleY(1); }
}
.s-track {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 36px;
  padding: 0 10px;
  border-radius: 6px;
}
.s-track.on {
  background: color-mix(in srgb, var(--brand) 14%, transparent);
}
.s-track.on .ln.strong {
  background: var(--brand);
}

/* News */
.s-masthead {
  height: 56px;
}
.s-ad {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 8px;
  background: repeating-linear-gradient(-45deg, rgba(249, 115, 22, 0.16) 0 10px, rgba(249, 115, 22, 0.28) 10px 20px);
  outline: 1px dashed rgba(249, 115, 22, 0.6);
  outline-offset: -1px;
  color: #c2570c;
  font: 700 11px/1 system-ui, sans-serif;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: height 450ms var(--w-ease), margin 450ms var(--w-ease), opacity 250ms ease, transform 300ms ease;
}
.dark .s-ad {
  color: #fdba74;
}
.s-ad.top {
  height: 64px;
  margin: 14px 24px 0;
}
.s-ad.box {
  height: 170px;
  margin-bottom: 18px;
}
.s-ad.inline {
  height: 74px;
  margin: 18px 0 8px;
}
.s-ad.out {
  height: 0;
  margin-top: 0;
  margin-bottom: 0;
  opacity: 0;
  transform: scale(0.96);
}
.s-news {
  display: flex;
  gap: 26px;
  padding: 20px 24px;
}
.s-story {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s-side {
  width: 250px;
}
.s-teaser {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}
.s-teaser > div {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  padding-top: 4px;
}
.s-thumb {
  flex: none;
  width: 64px;
  height: 46px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--brand) 30%, var(--w-ink-soft));
}
.s-thumb.wide {
  width: 110px;
  height: 62px;
}
.s-cookies {
  position: absolute;
  left: 24px;
  right: 24px;
  bottom: 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 12px;
  background: var(--w-surface);
  box-shadow: 0 10px 30px rgba(15, 20, 30, 0.22), 0 0 0 1px var(--w-line);
  transition: transform 480ms var(--w-ease), opacity 300ms ease;
}
.s-cookies > div {
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
}
.s-cookies.out {
  opacity: 0;
  transform: translateY(140%);
}

/* Video */
.s-video {
  display: grid;
  grid-template-columns: 1fr 250px;
  gap: 16px 20px;
  padding: 18px 22px;
}
.s-player {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 12px;
  background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--brand) 60%, #111), #0d0d12 75%);
}
.s-playbig {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 18px 0 18px 30px;
  border-color: transparent transparent transparent rgba(255, 255, 255, 0.9);
  transform: translate(-40%, -50%);
}
.s-progress {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.25);
}
.s-progress b {
  display: block;
  width: 38%;
  height: 100%;
  border-radius: 2px;
  background: var(--brand);
}
.s-video-side {
  grid-row: span 2;
}
.s-video-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Sign-in */
.s-signin {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 260px;
  margin: 70px auto 0;
  padding: 30px 28px;
  border-radius: 16px;
  box-shadow: 0 0 0 1px var(--w-line);
}
.s-input {
  width: 100%;
  height: 34px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--w-ink);
}

/* New tab page */
.s-newtab {
  display: grid;
  place-items: center;
  height: 100%;
  background: radial-gradient(circle at 30% 20%, rgba(47, 111, 222, 0.12), transparent 60%), radial-gradient(circle at 80% 90%, rgba(123, 79, 214, 0.12), transparent 55%), var(--w-page);
}
.s-shortcuts {
  display: grid;
  grid-template-columns: repeat(4, 64px);
  gap: 22px 26px;
}
.s-shortcut {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.s-shortcut i {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  opacity: 0.85;
}
.s-shortcut .ln {
  width: 44px;
}
</style>
