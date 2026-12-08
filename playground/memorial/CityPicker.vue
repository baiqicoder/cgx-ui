<script setup lang="ts">
/**
 * 城市选择面板
 *
 * 点城市按钮弹出一张网格，搜 / 点即选，选完自动刷新天气。
 * 面板 Teleport 到 body 并 position: fixed，这样不会被首屏的 overflow: hidden 裁掉。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { CgxScrollView } from '../../src/index'
import { CITIES } from './weather'

const props = withDefaults(
  defineProps<{
    open: boolean
    /** 当前城市（英文名，用于高亮） */
    current?: string
    /** 触发按钮，用来定位面板 */
    anchor?: HTMLElement | null
  }>(),
  { current: '', anchor: null },
)

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'select', city: string): void
}>()

const kw = ref('')
const panelRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const pos = ref({ top: 0, left: 0, width: 372 })

const PANEL_W = 372
const PANEL_H = 384

const list = computed(() => {
  const q = kw.value.trim().toLowerCase()
  if (!q) return CITIES
  return CITIES.filter(
    (c) => c.zh.includes(q) || c.en.toLowerCase().includes(q) || c.py.includes(q),
  )
})

const place = () => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(PANEL_W, vw - 24)
  const el = props.anchor

  if (!el) {
    pos.value = { top: Math.max(12, (vh - PANEL_H) / 2), left: (vw - width) / 2, width }
    return
  }

  const r = el.getBoundingClientRect()
  // 默认贴着按钮右下角；靠右边就改成右对齐，靠下就翻到上面
  let left = Math.max(12, Math.min(r.right - width, vw - width - 12))
  let top = r.bottom + 10
  if (top + PANEL_H > vh - 12) top = Math.max(12, r.top - PANEL_H - 10)
  pos.value = { top, left, width }
}

const close = () => emit('update:open', false)

const onPick = (en: string) => {
  emit('select', en)
  close()
}

const onDocDown = (event: PointerEvent) => {
  const t = event.target as Node | null
  if (!t) return
  if (panelRef.value?.contains(t)) return
  if (props.anchor?.contains(t)) return
  close()
}

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') close()
}

const onWinChange = () => place()

const bind = () => {
  document.addEventListener('pointerdown', onDocDown, true)
  document.addEventListener('keydown', onKey)
  window.addEventListener('resize', onWinChange)
  window.addEventListener('scroll', onWinChange, true)
}

const unbind = () => {
  document.removeEventListener('pointerdown', onDocDown, true)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onWinChange)
  window.removeEventListener('scroll', onWinChange, true)
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      kw.value = ''
      await nextTick()
      place()
      searchRef.value?.focus()
      bind()
    } else {
      unbind()
    }
  },
)

onBeforeUnmount(unbind)
</script>

<template>
  <Teleport to="body">
    <Transition name="city-pop">
      <div
        v-if="open"
        ref="panelRef"
        class="city-panel"
        :style="{ top: `${pos.top}px`, left: `${pos.left}px`, width: `${pos.width}px` }"
        role="dialog"
        aria-label="选择城市"
      >
        <div class="city-head">
          <span class="city-title">看哪儿的天气</span>
          <input
            ref="searchRef"
            v-model="kw"
            class="city-search"
            type="search"
            placeholder="搜城市：重庆 / chongqing / cq"
            spellcheck="false"
          />
        </div>

        <!-- 用组件库的滚动容器，不要原生滚动条 -->
        <CgxScrollView class="city-scroll" :max-height="248" scrollbar="hover" :fade="false">
          <div class="city-grid">
            <button
              v-for="c in list"
              :key="c.en"
              type="button"
              class="city-cell"
              :class="{ 'is-active': c.en.toLowerCase() === (current ?? '').toLowerCase() }"
              @click="onPick(c.en)"
            >
              {{ c.zh }}
            </button>
            <p v-if="!list.length" class="city-empty">没找到这个城市</p>
          </div>
        </CgxScrollView>

        <p class="city-foot">数据来自 wttr.in · 选完立刻刷新</p>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.city-panel {
  position: fixed;
  z-index: 1300;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: min(420px, calc(100vh - 24px));
  padding: 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-lg);
  color: var(--cgx-color-text);
}

.city-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.city-title {
  font-family: var(--cgx-font-display);
  font-size: 14px;
  letter-spacing: 0.08em;
}

.city-search {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface-2);
  color: var(--cgx-color-text);
  font: inherit;
  font-size: 12.5px;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.city-search:focus {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 3px var(--cgx-color-primary-soft);
}

.city-search::placeholder {
  color: var(--cgx-color-text-3);
}

/* 滚动交给 CgxScrollView，这里只管网格本身 */
.city-scroll {
  min-height: 0;
  margin-right: -4px;
}

.city-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(74px, 1fr));
  gap: 6px;
  /* 给自绘滚动条让出位置，别压住最后一列 */
  padding-right: 10px;
}

.city-cell {
  padding: 8px 6px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface-2);
  color: var(--cgx-color-text-2);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition:
    color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    transform var(--cgx-duration-fast) var(--cgx-ease);
}

.city-cell:hover {
  border-color: var(--cgx-color-primary-border);
  background: var(--cgx-color-surface-hover);
  color: var(--cgx-color-text);
  transform: translateY(-1px);
}

.city-cell.is-active {
  border-color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.city-empty {
  grid-column: 1 / -1;
  margin: 12px 0;
  text-align: center;
  font-size: 12px;
  color: var(--cgx-color-text-3);
}

.city-foot {
  margin: 0;
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

/* 弹出动画 */
.city-pop-enter-active,
.city-pop-leave-active {
  transition:
    opacity 0.16s var(--cgx-ease-out),
    transform 0.16s var(--cgx-ease-out);
}

.city-pop-enter-from,
.city-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.985);
}

@media (max-width: 520px) {
  .city-panel {
    left: 12px !important;
    right: 12px;
    width: auto !important;
  }

  .city-grid {
    grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  }
}
</style>
