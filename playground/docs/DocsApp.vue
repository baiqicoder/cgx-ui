<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CgxIcon, CgxInput, CgxScrollbar, THEMES, useTheme } from '../../src/index'
import LegacyApp from '../App.vue'
import MemorialApp from '../memorial/MemorialApp.vue'
import ComponentPage from './ComponentPage.vue'
import DocSidebar from './DocSidebar.vue'
import HomePage from './HomePage.vue'
import { ALL_ENTRIES, findEntry } from './catalog'
import { go, route } from './router'

const { theme, setTheme } = useTheme()

const keyword = ref('')
const asideOpen = ref(false)

const currentId = computed(() => (route.value.name === 'component' ? route.value.id : ''))

/** 主内容区的滚动容器是自绘滚动条，回到顶部要走它的实例 */
const mainScroll = ref<{ scrollTo: (opts: ScrollToOptions) => void } | null>(null)
/** 顶部阅读进度 0~100 */
const progress = ref(0)

function onMainScroll(evt: Event) {
  const el = evt.target as HTMLElement
  const max = el.scrollHeight - el.clientHeight
  progress.value = max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0
}

watch(
  () => route.value,
  () => {
    asideOpen.value = false
    progress.value = 0
    mainScroll.value?.scrollTo({ top: 0 })
  },
)

/** 搜索框回车：直接跳到第一个匹配的组件 */
function onSearchEnter() {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return
  const hit = ALL_ENTRIES.find((it) => `${it.title} ${it.id} ${it.desc}`.toLowerCase().includes(kw))
  if (hit) go(hit.id)
}
</script>

<template>
  <div v-if="route.name === 'legacy'" class="legacy-wrap">
    <LegacyApp />
    <button class="legacy-back" type="button" @click="go('')">← 返回文档</button>
  </div>

  <div v-else-if="route.name === 'memorial'" class="legacy-wrap">
    <MemorialApp />
    <button class="legacy-back" type="button" @click="go('')">← 返回文档</button>
  </div>

  <div v-else class="doc">
    <header class="doc-head">
      <div class="doc-brand" @click="go('')">
        <span class="doc-brand-mark"><CgxIcon name="camera" :size="18" /></span>
        <span class="doc-brand-text">
          <strong>cgx-ui</strong>
          <span>组件文档</span>
        </span>
      </div>

      <span class="doc-head-spacer" />

      <CgxInput
        v-model="keyword"
        class="doc-search"
        size="sm"
        clearable
        placeholder="搜索组件…"
        @keyup.enter="onSearchEnter"
      >
        <template #prefix><CgxIcon name="search" :size="14" /></template>
      </CgxInput>

      <div class="doc-themes">
        <button
          v-for="t in THEMES"
          :key="t.name"
          type="button"
          class="doc-theme"
          :class="{ 'is-active': theme === t.name }"
          @click="setTheme(t.name)"
        >
          {{ t.label }}
        </button>
      </div>

      <span
        class="doc-progress"
        :class="{ 'is-on': progress > 0.5 }"
        :style="{ transform: `scaleX(${progress / 100})` }"
      />
    </header>

    <div class="doc-body">
      <aside class="doc-aside" :class="{ 'is-open': asideOpen }">
        <CgxScrollbar class="doc-aside-scroll" :size="10" :idle-hide="1400">
          <DocSidebar :keyword="keyword" @navigate="asideOpen = false" />
        </CgxScrollbar>
      </aside>

      <main class="doc-main">
        <CgxScrollbar
          ref="mainScroll"
          class="doc-main-scroll"
          :size="12"
          :idle-hide="1400"
          @scroll="onMainScroll"
        >
          <div class="doc-main-pad">
            <HomePage v-if="route.name === 'home'" />
            <ComponentPage v-else :key="currentId" :id="currentId" />
          </div>
        </CgxScrollbar>
      </main>
    </div>

    <button class="doc-fab" type="button" @click="asideOpen = !asideOpen">
      <CgxIcon name="list" :size="16" />
    </button>
  </div>
</template>
