<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CgxConfigProvider, CgxIcon, CgxInput, CgxScrollbar, enUS, localizeThemes, useTheme, zhCN } from '../../src/index'
import LegacyApp from '../App.vue'
import MemorialApp from '../memorial/MemorialApp.vue'
import ComponentPage from './ComponentPage.vue'
import DocSidebar from './DocSidebar.vue'
import HomePage from './HomePage.vue'
import { ALL_ENTRIES, findEntry } from './catalog'
import { go, route } from './router'

const { theme, setTheme, themes } = useTheme()

/** 组件内置文案的语言：文档自身文案暂只有中文 */
const LOCALE_KEY = 'cgx-doc-locale'
const lang = ref<'zh-CN' | 'en-US'>(
  typeof localStorage !== 'undefined' && localStorage.getItem(LOCALE_KEY) === 'en-US'
    ? 'en-US'
    : 'zh-CN',
)
const localePack = computed(() => (lang.value === 'zh-CN' ? zhCN : enUS))
function setLang(next: 'zh-CN' | 'en-US') {
  lang.value = next
  if (typeof localStorage !== 'undefined') localStorage.setItem(LOCALE_KEY, next)
}

/**
 * 主题按钮文字要跟着上面的中 / EN 开关走。useTheme() 返回的 themes 走 inject，
 * 而 provider 就在本组件的模板里 —— setup 时还没 provide，拿到的永远是默认语言，
 * 所以这里拿 localePack 自己算一遍。
 */
const themeList = computed(() => localizeThemes(localePack.value, themes.value))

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
  <CgxConfigProvider :locale="localePack" tag="template">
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
          v-for="t in themeList"
          :key="t.name"
          type="button"
          class="doc-theme"
          :class="{ 'is-active': theme === t.name }"
          @click="setTheme(t.name)"
        >
          {{ t.label }}
        </button>
      </div>

      <div class="doc-themes doc-langs">
        <button
          type="button"
          class="doc-theme"
          :class="{ 'is-active': lang === 'zh-CN' }"
          @click="setLang('zh-CN')"
        >
          中
        </button>
        <button
          type="button"
          class="doc-theme"
          :class="{ 'is-active': lang === 'en-US' }"
          @click="setLang('en-US')"
        >
          EN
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
  </CgxConfigProvider>
</template>
