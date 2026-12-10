<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useFloating, type Placement } from '../../composables/use-floating'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxPopover', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控显示 */
    modelValue?: boolean
    title?: string
    content?: string
    placement?: Placement
    trigger?: 'hover' | 'click' | 'focus' | 'manual'
    width?: number | string
    /** 与触发元素的间距 */
    offset?: number
    disabled?: boolean
    /** 显示箭头 */
    arrow?: boolean
    /** 点击外部关闭（click 触发时） */
    closeOnOutside?: boolean
    /** 深色主题 */
    dark?: boolean
    to?: string
  }>(),
  {
    placement: 'bottom',
    trigger: 'click',
    offset: 10,
    arrow: true,
    closeOnOutside: true,
    to: 'body',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'show'): void
  (e: 'hide'): void
}>()

const { b, e, is, join } = useNamespace('popover')

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const inner = ref(false)

let hoverTimer: ReturnType<typeof setTimeout> | null = null

const visible = computed(() => props.modelValue ?? inner.value)

const setVisible = (next: boolean) => {
  if (props.disabled || visible.value === next) return
  inner.value = next
  emit('update:modelValue', next)
  if (next) emit('show')
  else emit('hide')
}

const toggle = () => setVisible(!visible.value)

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: computed(() => props.placement),
  offset: props.offset,
  visible: () => visible.value,
})

const panelStyle = computed(() => ({
  ...floating.floatingStyle.value,
  width: addUnit(props.width),
}))

/* ---- 事件 ---- */
const onEnter = () => {
  if (props.trigger !== 'hover') return
  if (hoverTimer) clearTimeout(hoverTimer)
  setVisible(true)
}
const onLeave = () => {
  if (props.trigger !== 'hover') return
  hoverTimer = setTimeout(() => setVisible(false), 120)
}
const onClickTrigger = () => {
  if (props.trigger === 'click') toggle()
}
const onFocusIn = () => {
  if (props.trigger === 'focus') setVisible(true)
}
const onFocusOut = () => {
  if (props.trigger === 'focus') setVisible(false)
}

const onDocumentPointer = (event: PointerEvent) => {
  if (!visible.value || !props.closeOnOutside) return
  if (props.trigger === 'manual') return
  const path = event.composedPath()
  if (triggerRef.value && path.includes(triggerRef.value)) return
  if (panelRef.value && path.includes(panelRef.value)) return
  setVisible(false)
}

const onDocumentKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && visible.value) setVisible(false)
}

onMounted(() => {
  if (typeof document === 'undefined') return
  document.addEventListener('pointerdown', onDocumentPointer, true)
  document.addEventListener('keydown', onDocumentKey)
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointer, true)
  document.removeEventListener('keydown', onDocumentKey)
  if (hoverTimer) clearTimeout(hoverTimer)
})

const sideClass = computed(() => `cgx-popover--${floating.actualSide.value}`)

const classes = computed(() =>
  join(b(), is('dark', props.dark), is('shown', visible.value)),
)

defineExpose({ show: () => setVisible(true), hide: () => setVisible(false), toggle })
</script>

<template>
  <span
    v-bind="$attrs"
    ref="triggerRef"
    :class="b('trigger')"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @click="onClickTrigger"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <!-- 写了 #reference 就用它，否则把默认插槽当触发器 -->
    <slot v-if="$slots.reference" name="reference" />
    <slot v-if="!$slots.reference" />
  </span>

  <Teleport :to="to">
    <transition name="cgx-zoom">
      <div
        v-if="visible"
        ref="panelRef"
        :class="[classes, sideClass]"
        :style="panelStyle"
        role="dialog"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
      >
        <span v-if="arrow" :class="e('arrow')" aria-hidden="true" />

        <div v-if="title || $slots.title" :class="e('title')">
          <slot name="title">{{ title }}</slot>
        </div>

        <div :class="e('content')">
          <!-- 写了 #reference 时默认插槽归面板；否则默认插槽是触发器，面板用 content prop / #content -->
          <slot v-if="$slots.reference" />
          <slot v-if="!$slots.reference" name="content">
            <span v-if="content">{{ content }}</span>
          </slot>
        </div>

        <div v-if="$slots.footer" :class="e('footer')">
          <slot name="footer" />
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-popover__trigger {
  display: inline-flex;
  max-width: 100%;
}

.cgx-popover {
  z-index: var(--cgx-z-dropdown);
  max-width: min(92vw, 380px);
  padding: 12px 14px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.6;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  word-break: break-word;
}

.cgx-popover.cgx-is-dark {
  color: var(--cgx-color-text-inverse);
  background: color-mix(in srgb, var(--cgx-color-text) 94%, black);
  border-color: transparent;
}

.cgx-popover__title {
  margin-bottom: 6px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--cgx-color-text);
}

.cgx-popover.cgx-is-dark .cgx-popover__title {
  color: var(--cgx-color-text-inverse);
}

.cgx-popover__content {
  min-width: 0;
}

.cgx-popover__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--cgx-space-2);
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-popover.cgx-is-dark .cgx-popover__footer {
  border-top-color: rgba(255, 255, 255, 0.14);
}

.cgx-popover__arrow {
  position: absolute;
  width: 8px;
  height: 8px;
  background: inherit;
  border: inherit;
  transform: rotate(45deg);
}

.cgx-popover--bottom .cgx-popover__arrow {
  top: -5px;
  left: calc(50% - 4px);
  border-right: 0;
  border-bottom: 0;
}

.cgx-popover--top .cgx-popover__arrow {
  bottom: -5px;
  left: calc(50% - 4px);
  border-left: 0;
  border-top: 0;
}

.cgx-popover--right .cgx-popover__arrow {
  left: -5px;
  top: calc(50% - 4px);
  border-right: 0;
  border-top: 0;
}

.cgx-popover--left .cgx-popover__arrow {
  right: -5px;
  top: calc(50% - 4px);
  border-left: 0;
  border-bottom: 0;
}

.cgx-popover.cgx-is-dark .cgx-popover__arrow {
  border-color: transparent;
}
</style>
