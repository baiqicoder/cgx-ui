<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import {
  useScrollLock,
  useEscapeKey,
  useFocusReturn,
  useFocusTrap,
} from '../../composables/use-overlay'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxDrawer' })

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    title?: string
    /** 从哪一侧滑出 */
    placement?: 'left' | 'right' | 'top' | 'bottom'
    /** 尺寸：左右为宽度，上下为高度 */
    size?: number | string
    closable?: boolean
    maskClosable?: boolean
    escClosable?: boolean
    destroyOnClose?: boolean
    /** 底部按钮区 */
    footer?: boolean
    padding?: number | string
    to?: string
  }>(),
  {
    placement: 'right',
    size: 380,
    closable: true,
    maskClosable: true,
    escClosable: true,
    destroyOnClose: false,
    footer: false,
    padding: 20,
    to: 'body',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'open'): void
  (e: 'close'): void
}>()

const { b, e, m, is, join } = useNamespace('drawer')
const { locale } = useLocale()

const open = computed(() => !!props.modelValue)

const panelRef = ref<HTMLElement | null>(null)

useScrollLock(open)
useFocusReturn(open)
useFocusTrap(open, panelRef)
useEscapeKey(() => {
  if (props.escClosable) close()
}, open)

watch(open, (v) => {
  if (v) emit('open')
})

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const onMaskClick = () => {
  if (props.maskClosable) close()
}

const panelStyle = computed(() => {
  const horizontal = props.placement === 'left' || props.placement === 'right'
  return horizontal
    ? { width: addUnit(props.size), maxWidth: '100vw', '--cgx-drawer-padding': addUnit(props.padding) }
    : { height: addUnit(props.size), maxHeight: '100vh', '--cgx-drawer-padding': addUnit(props.padding) }
})

const transitionName = computed(() => `cgx-slide-${props.placement}`)

const classes = computed(() => join(b(), m(props.placement)))
</script>

<template>
  <Teleport :to="to">
    <transition name="cgx-fade" appear>
      <div v-if="open" :class="b('mask')" @click="onMaskClick" />
    </transition>

    <transition :name="transitionName" appear>
      <aside
    v-if="open"
    ref="panelRef"
    :class="classes"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
    tabindex="-1"
  >
        <div :class="e('panel')" :style="panelStyle">
          <header v-if="title || $slots.header || closable" :class="e('header')">
            <div :class="e('heading')">
              <slot name="header">
                <h2 v-if="title" :class="e('title')">{{ title }}</h2>
              </slot>
            </div>
            <button
              v-if="closable"
              type="button"
              :class="e('close')"
              :aria-label="locale.close"
              @click="close"
            >
              <CgxIcon name="close" :size="16" :stroke-width="1.8" />
            </button>
          </header>

          <div :class="join(e('body'), 'cgx-scroll')">
            <slot />
          </div>

          <footer v-if="footer || $slots.footer" :class="e('footer')">
            <slot name="footer" />
          </footer>
        </div>
      </aside>
    </transition>
  </Teleport>
</template>

<style>
.cgx-drawer__mask {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-modal);
  background: var(--cgx-color-mask);
  backdrop-filter: blur(2px);
}

.cgx-drawer {
  position: fixed;
  z-index: var(--cgx-z-modal);
  display: flex;
}

.cgx-drawer--right {
  top: 0;
  right: 0;
  bottom: 0;
  align-items: stretch;
}

.cgx-drawer--left {
  top: 0;
  left: 0;
  bottom: 0;
  align-items: stretch;
}

.cgx-drawer--top {
  top: 0;
  left: 0;
  right: 0;
  justify-content: stretch;
}

.cgx-drawer--bottom {
  bottom: 0;
  left: 0;
  right: 0;
  justify-content: stretch;
}

.cgx-drawer__panel {
  display: flex;
  flex-direction: column;
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-drawer--right .cgx-drawer__panel {
  border-left: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg) 0 0 var(--cgx-radius-lg);
}

.cgx-drawer--left .cgx-drawer__panel {
  border-right: 1px solid var(--cgx-color-border);
  border-radius: 0 var(--cgx-radius-lg) var(--cgx-radius-lg) 0;
}

.cgx-drawer--top .cgx-drawer__panel {
  width: 100%;
  border-bottom: 1px solid var(--cgx-color-border);
  border-radius: 0 0 var(--cgx-radius-lg) var(--cgx-radius-lg);
}

.cgx-drawer--bottom .cgx-drawer__panel {
  width: 100%;
  border-top: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg) var(--cgx-radius-lg) 0 0;
}

.cgx-drawer__header {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-3);
  flex: none;
  padding: var(--cgx-drawer-padding);
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-drawer__heading {
  flex: 1;
  min-width: 0;
}

.cgx-drawer__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-lg);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
}

.cgx-drawer__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-drawer__close:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-drawer__body {
  flex: 1;
  min-height: 0;
  padding: var(--cgx-drawer-padding);
  overflow-y: auto;
  font-size: var(--cgx-font-size-md);
  line-height: var(--cgx-line-height);
  color: var(--cgx-color-text-2);
}

.cgx-drawer__footer {
  flex: none;
  display: flex;
  justify-content: flex-end;
  gap: var(--cgx-space-2);
  padding: 0 var(--cgx-drawer-padding) var(--cgx-drawer-padding);
}
</style>
