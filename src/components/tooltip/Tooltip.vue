<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useFloating, type Placement } from '../../composables/use-floating'
import { useId } from '../../composables/use-id'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxTooltip', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    content?: string
    placement?: Placement
    /** 显示延迟（ms） */
    delay?: number
    /** 隐藏延迟（ms） */
    hideDelay?: number
    disabled?: boolean
    /** 触发方式 */
    trigger?: 'hover' | 'focus' | 'click'
    /** 最大宽度 */
    maxWidth?: number | string
    /** 与触发元素的间距 */
    offset?: number
    /** 是否显示小箭头 */
    arrow?: boolean
    /** 主题 */
    theme?: 'dark' | 'light'
    /** 常显（调试用） */
    visible?: boolean
    to?: string
  }>(),
  {
    placement: 'top',
    delay: 120,
    hideDelay: 80,
    trigger: 'hover',
    maxWidth: 260,
    offset: 8,
    arrow: true,
    theme: 'dark',
    to: 'body',
  },
)

const { b, e, is, join } = useNamespace('tooltip')

const triggerRef = ref<HTMLElement | null>(null)
const tooltipRef = ref<HTMLElement | null>(null)
const shown = ref(!!props.visible)
/** 气泡的 id，触发元素用 aria-describedby 指过去，读屏才能把内容念出来 */
const tipId = useId('cgx-tooltip')

let showTimer: ReturnType<typeof setTimeout> | null = null
let hideTimer: ReturnType<typeof setTimeout> | null = null

const clearTimers = () => {
  if (showTimer) clearTimeout(showTimer)
  if (hideTimer) clearTimeout(hideTimer)
  showTimer = null
  hideTimer = null
}

const open = () => {
  if (props.disabled) return
  clearTimers()
  showTimer = setTimeout(() => {
    shown.value = true
  }, props.delay)
}

const close = () => {
  clearTimers()
  hideTimer = setTimeout(() => {
    shown.value = false
  }, props.hideDelay)
}

const toggle = () => {
  if (props.disabled) return
  clearTimers()
  shown.value = !shown.value
}

const isVisible = computed(() => props.visible || shown.value)

const floating = useFloating({
  reference: triggerRef,
  floating: tooltipRef,
  placement: computed(() => props.placement),
  offset: props.offset,
  visible: () => isVisible.value,
})

const tooltipStyle = computed(() => ({
  ...floating.floatingStyle.value,
  maxWidth: addUnit(props.maxWidth),
}))

const classes = computed(() =>
  join(b(), `cgx-tooltip--${props.theme}`, is('shown', isVisible.value)),
)

const sideClass = computed(() => `cgx-tooltip--${floating.actualSide.value}`)

const onTriggerEnter = () => {
  if (props.trigger === 'hover') open()
}
const onTriggerLeave = () => {
  if (props.trigger === 'hover') close()
}
const onTriggerFocus = () => {
  if (props.trigger === 'focus' || props.trigger === 'hover') open()
}
const onTriggerBlur = () => {
  if (props.trigger === 'focus' || props.trigger === 'hover') close()
}
const onTriggerClick = () => {
  if (props.trigger === 'click') toggle()
}
</script>

<template>
  <span
    v-bind="$attrs"
    ref="triggerRef"
    :class="b('trigger')"
    :aria-describedby="isVisible ? tipId : undefined"
    @mouseenter="onTriggerEnter"
    @mouseleave="onTriggerLeave"
    @focusin="onTriggerFocus"
    @focusout="onTriggerBlur"
    @click="onTriggerClick"
  >
    <slot />
  </span>

  <Teleport :to="to">
    <transition name="cgx-fade">
      <div
        v-if="isVisible"
        ref="tooltipRef"
        :class="[classes, sideClass]"
        :style="tooltipStyle"
        :id="tipId"
        role="tooltip"
      >
        <span v-if="arrow" :class="e('arrow')" aria-hidden="true" />
        <slot name="content">{{ content }}</slot>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-tooltip__trigger {
  display: inline-flex;
  max-width: 100%;
}

.cgx-tooltip {
  z-index: var(--cgx-z-dropdown);
  padding: 7px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  line-height: 1.55;
  border-radius: var(--cgx-radius-sm);
  box-shadow: var(--cgx-shadow-md);
  pointer-events: none;
  word-break: break-word;
}

.cgx-tooltip--dark {
  color: var(--cgx-color-text-inverse);
  background: color-mix(in srgb, var(--cgx-color-text) 94%, black);
}

.cgx-tooltip--light {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
}

.cgx-tooltip__arrow {
  position: absolute;
  width: 7px;
  height: 7px;
  background: inherit;
  border: inherit;
  transform: rotate(45deg);
}

.cgx-tooltip--bottom .cgx-tooltip__arrow {
  top: -4px;
  left: calc(50% - 4px);
  border-right: 0;
  border-bottom: 0;
}

.cgx-tooltip--top .cgx-tooltip__arrow {
  bottom: -4px;
  left: calc(50% - 4px);
  border-left: 0;
  border-top: 0;
}

.cgx-tooltip--right .cgx-tooltip__arrow {
  left: -4px;
  top: calc(50% - 4px);
  border-right: 0;
  border-top: 0;
}

.cgx-tooltip--left .cgx-tooltip__arrow {
  right: -4px;
  top: calc(50% - 4px);
  border-left: 0;
  border-bottom: 0;
}
</style>
