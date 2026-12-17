<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxSider' })

const props = withDefaults(
  defineProps<{
    /** 宽度，数字按 px */
    width?: number | string
    /** 折叠后宽度 */
    collapsedWidth?: number | string
    /** 受控折叠（v-model:collapsed） */
    collapsed?: boolean
    /** 显示底部折叠按钮 */
    collapsible?: boolean
    /** 折叠按钮位置 */
    triggerPosition?: 'bottom' | 'none'
    /** 主题 */
    theme?: 'light' | 'dark' | 'transparent'
    /** 固定在视口 */
    fixed?: boolean
    /** 折叠时是否完全隐藏（0 宽） */
    breakpoint?: number
  }>(),
  {
    width: 220,
    collapsedWidth: 64,
    collapsible: true,
    triggerPosition: 'bottom',
    theme: 'light',
  },
)

const emit = defineEmits<{
  (e: 'update:collapsed', value: boolean): void
  (e: 'collapse', value: boolean): void
}>()

const { b, e, m, is, join } = useNamespace('sider')
const { locale } = useLocale()

const innerCollapsed = ref(props.collapsed ?? false)
const collapsedState = computed(() => (props.collapsed !== undefined ? props.collapsed : innerCollapsed.value))

watch(
  () => props.collapsed,
  (v) => {
    if (v !== undefined) innerCollapsed.value = v
  },
)

const toggle = () => {
  const next = !collapsedState.value
  innerCollapsed.value = next
  emit('update:collapsed', next)
  emit('collapse', next)
}

const toPx = (v: number | string) => (typeof v === 'number' ? `${v}px` : v)

const style = computed(() => ({
  '--cgx-sider-width': toPx(props.width),
  '--cgx-sider-collapsed-width': toPx(props.collapsedWidth),
}))

const classes = computed(() =>
  join(b(), m(props.theme), is('collapsed', collapsedState.value), is('fixed', props.fixed)),
)
</script>

<template>
  <aside :class="classes" :style="style">
    <div :class="e('content')">
      <slot :collapsed="collapsedState" />
    </div>

    <button
      v-if="collapsible && triggerPosition === 'bottom'"
      type="button"
      :class="e('trigger')"
      :aria-label="collapsedState ? locale.siderExpand : locale.siderCollapse"
      :aria-expanded="!collapsedState"
      @click="toggle"
    >
      <CgxIcon
        :name="collapsedState ? 'chevron-right' : 'chevron-left'"
        :size="14"
        :stroke-width="2"
      />
    </button>
  </aside>
</template>

<style>
.cgx-sider {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: none;
  width: var(--cgx-sider-width, 220px);
  min-height: 100%;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border-right: 1px solid var(--cgx-color-border);
  transition: width var(--cgx-duration) var(--cgx-ease-out);
}

.cgx-sider.cgx-is-collapsed {
  width: var(--cgx-sider-collapsed-width, 64px);
}

.cgx-sider--dark {
  color: color-mix(in srgb, var(--cgx-color-text) 78%, transparent);
  background: color-mix(in srgb, var(--cgx-color-text) 92%, black);
  border-right-color: transparent;
}

.cgx-sider--transparent {
  background: transparent;
  border-right-color: transparent;
}

.cgx-sider.cgx-is-fixed {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.cgx-sider__content {
  flex: 1;
  min-height: 0;
  padding: var(--cgx-space-3);
  overflow: hidden;
}

.cgx-sider__trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: 40px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-top: 1px solid var(--cgx-color-border);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-sider__trigger:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-surface-hover);
}
</style>
