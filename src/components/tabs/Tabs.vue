<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { TABS_CONTEXT_KEY, type TabPaneContext } from './context'

defineOptions({ name: 'CgxTabs' })

const props = withDefaults(
  defineProps<{
    modelValue?: string
    /** 默认激活项 */
    defaultActive?: string
    type?: 'line' | 'card' | 'segment'
    size?: 'sm' | 'md' | 'lg'
    /** 标签栏位置 */
    position?: 'top' | 'bottom' | 'left' | 'right'
    /** 内容居中 */
    centered?: boolean
    /** 可滚动（标签多时横向滚动） */
    scrollable?: boolean
    /** 标签栏撑满 */
    stretch?: boolean
    /** 内容区加内边距 */
    padded?: boolean
  }>(),
  { type: 'line', size: 'md', position: 'top', padded: true },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'tab-close', value: string): void
}>()

const { b, e, m, is, join } = useNamespace('tabs')
const { locale } = useLocale()

const panes = ref<TabPaneContext[]>([])
const innerActive = ref(props.defaultActive ?? props.modelValue ?? '')
const active = computed(() =>
  props.modelValue !== undefined ? props.modelValue : innerActive.value,
)

const register = (pane: TabPaneContext) => {
  panes.value.push(pane)
  if (!active.value) innerActive.value = pane.name
}
const unregister = (uid: number) => {
  const idx = panes.value.findIndex((p) => p.uid === uid)
  if (idx > -1) panes.value.splice(idx, 1)
}

const select = (name: string) => {
  const pane = panes.value.find((p) => p.name === name)
  if (!pane || pane.disabled || name === active.value) return
  innerActive.value = name
  emit('update:modelValue', name)
  emit('change', name)
}

provide(TABS_CONTEXT_KEY, { active, panes, register, unregister, select })

watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) innerActive.value = v
  },
)

const sortedPanes = computed(() => [...panes.value].sort((a, b) => a.uid - b.uid))

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.size),
    m(`position-${props.position}`),
    is('centered', props.centered),
    is('stretch', props.stretch),
    is('scrollable', props.scrollable),
    is('padded', props.padded),
  ),
)

const onTabClose = (event: MouseEvent, pane: TabPaneContext) => {
  event.stopPropagation()
  emit('tab-close', pane.name)
}
</script>

<template>
  <div :class="classes">
    <div :class="join(e('nav'), is('scrollable', scrollable) && 'cgx-scroll')" role="tablist">
      <button
        v-for="pane in sortedPanes"
        :key="pane.name"
        type="button"
        role="tab"
        :class="join(e('tab'), { 'cgx-is-active': pane.name === active, 'cgx-is-disabled': pane.disabled })"
        :aria-selected="pane.name === active"
        :aria-disabled="pane.disabled || undefined"
        :tabindex="pane.name === active ? 0 : -1"
        @click="select(pane.name)"
      >
        <span :class="e('tab-label')">{{ pane.label }}</span>
        <span
          v-if="pane.closable"
          :class="e('tab-close')"
          role="button"
          :aria-label="locale.closeTab"
          @click="onTabClose($event, pane)"
        >
          <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </span>
      </button>
      <span v-if="type === 'line'" :class="e('ink')" aria-hidden="true" />
    </div>

    <div :class="e('content')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-tabs {
  --cgx-tabs-nav-gap: 4px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cgx-tabs--position-bottom {
  flex-direction: column-reverse;
}

.cgx-tabs--position-left {
  flex-direction: row;
}
.cgx-tabs--position-right {
  flex-direction: row-reverse;
}

.cgx-tabs__nav {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--cgx-tabs-nav-gap);
  border-bottom: 1px solid var(--cgx-color-border);
  min-width: 0;
}

.cgx-tabs--position-bottom .cgx-tabs__nav {
  border-bottom: 0;
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-tabs--position-left .cgx-tabs__nav,
.cgx-tabs--position-right .cgx-tabs__nav {
  flex-direction: column;
  align-items: stretch;
  border-bottom: 0;
  border-right: 1px solid var(--cgx-color-border);
  padding-right: 0;
}

.cgx-tabs--position-right .cgx-tabs__nav {
  border-right: 0;
  border-left: 1px solid var(--cgx-color-border);
}

.cgx-tabs.cgx-is-scrollable .cgx-tabs__nav {
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.cgx-tabs.cgx-is-scrollable .cgx-tabs__nav::-webkit-scrollbar {
  display: none;
}

.cgx-tabs.cgx-is-stretch .cgx-tabs__tab {
  flex: 1;
}

.cgx-tabs.cgx-is-centered .cgx-tabs__nav {
  justify-content: center;
}

.cgx-tabs__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 38px;
  padding: 0 14px;
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm) var(--cgx-radius-sm) 0 0;
  cursor: pointer;
  white-space: nowrap;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tabs__tab:hover:not(.cgx-is-disabled) {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-tabs__tab.cgx-is-active {
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-tabs__tab.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-tabs__tab:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-tabs__tab-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-right: -4px;
  border-radius: 50%;
  opacity: 0.5;
  transition: opacity var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tabs__tab-close:hover {
  opacity: 1;
  background: var(--cgx-color-danger-soft);
  color: var(--cgx-color-danger);
}

/* 线条型：底部一条下划线 */
.cgx-tabs__ink {
  display: none;
}

.cgx-tabs--line .cgx-tabs__tab::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: -1px;
  height: 2px;
  background: var(--cgx-color-primary);
  border-radius: 2px 2px 0 0;
  transform: scaleX(0);
  transition: transform var(--cgx-duration) var(--cgx-ease-out);
}

.cgx-tabs--line .cgx-tabs__tab.cgx-is-active::after {
  transform: scaleX(1);
}

/* 卡片型 */
.cgx-tabs--card .cgx-tabs__nav {
  gap: 0;
  border-bottom-color: var(--cgx-color-border);
}

.cgx-tabs--card .cgx-tabs__tab {
  border: 1px solid transparent;
  border-bottom: 0;
  margin-bottom: -1px;
}

.cgx-tabs--card .cgx-tabs__tab.cgx-is-active {
  background: var(--cgx-color-surface);
  border-color: var(--cgx-color-border);
  border-bottom-color: var(--cgx-color-surface);
}

/* 分段控件型 */
.cgx-tabs--segment .cgx-tabs__nav {
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface-2);
}

.cgx-tabs--segment .cgx-tabs__tab {
  height: 30px;
  border-radius: var(--cgx-radius-sm);
}

.cgx-tabs--segment .cgx-tabs__tab.cgx-is-active {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-xs);
}

/* 尺寸 */
.cgx-tabs--sm .cgx-tabs__tab {
  height: 32px;
  padding: 0 10px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-tabs--lg .cgx-tabs__tab {
  height: 44px;
  padding: 0 20px;
  font-size: var(--cgx-font-size-lg);
}

.cgx-tabs__content {
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.cgx-tabs.cgx-is-padded .cgx-tabs__content {
  padding-top: var(--cgx-space-4);
}

.cgx-tabs--position-left.cgx-is-padded .cgx-tabs__content {
  padding-top: 0;
  padding-left: var(--cgx-space-4);
}

.cgx-tabs--position-right.cgx-is-padded .cgx-tabs__content {
  padding-top: 0;
  padding-right: var(--cgx-space-4);
}
</style>
