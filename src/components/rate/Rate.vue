<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { range } from '../../utils'

defineOptions({ name: 'CgxRate' })

const props = withDefaults(
  defineProps<{
    modelValue?: number
    /** 星星总数 */
    count?: number
    /** 允许半星 */
    allowHalf?: boolean
    disabled?: boolean
    readonly?: boolean
    /** 再次点击同一值可清空 */
    clearable?: boolean
    size?: number | 'sm' | 'md' | 'lg'
    /** 显示右侧文字 */
    showText?: boolean
    /** 分档文字 */
    texts?: string[]
    /** 选中颜色（可传数组做渐变） */
    colors?: string[]
    /** 未选中颜色 */
    voidColor?: string
    /** 自定义图标名 */
    icon?: string
    voidIcon?: string
  }>(),
  {
    modelValue: 0,
    count: 5,
    size: 'md',
    colors: () => ['#c9a227', '#d19a6a', '#b23a2b'],
    voidIcon: 'star',
    icon: 'star',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

const { b, e, m, is, join } = useNamespace('rate')
const { locale, t } = useLocale()

const hoverValue = ref<number | null>(null)

const displayValue = computed(() => hoverValue.value ?? props.modelValue)

const interactive = computed(() => !props.disabled && !props.readonly)

const pxSize = computed(() => {
  const s = props.size
  if (typeof s === 'number') return s
  return s === 'sm' ? 16 : s === 'lg' ? 30 : 22
})

/** 每颗星的填充比例 0-1 */
const fillOf = (index: number) => {
  const v = displayValue.value
  if (v >= index) return 1
  if (props.allowHalf && v >= index - 0.5) return 0.5
  return 0
}

const colorFor = () => {
  const list = props.colors ?? []
  if (!list.length) return undefined
  if (list.length === 1) return list[0]
  // 按分数在色带里取色
  const ratio = Math.min(Math.max((displayValue.value - 1) / Math.max(props.count - 1, 1), 0), 1)
  const idx = Math.min(Math.floor(ratio * (list.length - 1)), list.length - 1)
  return list[idx] ?? undefined
}

const setValue = (index: number, half: boolean, live = false) => {
  if (!interactive.value) return
  let next = half && props.allowHalf ? index - 0.5 : index
  // 拖动时不要触发“再点一次清空”，否则经过当前值就闪一下
  if (props.clearable && !live && next === props.modelValue) next = 0
  if (next === props.modelValue) return
  emit('update:modelValue', next)
  emit('change', next)
}

/* ---------------- 按住拖动评分 ---------------- */

let dragging = false
let dragged = false
let downX = 0
let downY = 0

const pointToValue = (event: PointerEvent) => {
  if (typeof document === 'undefined') return null
  const el = document.elementFromPoint(event.clientX, event.clientY)
  const item = el?.closest?.('[data-cgx-rate-index]') as HTMLElement | null
  if (!item) return null
  const index = Number(item.dataset.cgxRateIndex)
  if (!index) return null
  const rect = item.getBoundingClientRect()
  const half = props.allowHalf && event.clientX - rect.left < rect.width / 2
  return { index, half }
}

const onDocMove = (event: PointerEvent) => {
  if (!dragging) return
  // 先过一个小阈值，避免单纯点击时手抖就当成拖动
  if (!dragged && Math.hypot(event.clientX - downX, event.clientY - downY) < 4) return
  dragged = true
  const hit = pointToValue(event)
  if (!hit) return
  hoverValue.value = hit.half ? hit.index - 0.5 : hit.index
  setValue(hit.index, hit.half, true)
}

const onDocUp = () => {
  dragging = false
  hoverValue.value = null
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onDocMove)
  window.removeEventListener('pointerup', onDocUp)
  window.removeEventListener('pointercancel', onDocUp)
}

const onItemDown = (event: PointerEvent, index: number) => {
  if (!interactive.value) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  dragging = true
  dragged = false
  downX = event.clientX
  downY = event.clientY
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onDocMove)
  window.addEventListener('pointerup', onDocUp)
  window.addEventListener('pointercancel', onDocUp)
}

onBeforeUnmount(onDocUp)

const onItemMove = (event: PointerEvent, index: number) => {
  if (!interactive.value) return
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const half = props.allowHalf && event.clientX - rect.left < rect.width / 2
  hoverValue.value = half ? index - 0.5 : index
}

const onItemClick = (event: PointerEvent, index: number) => {
  if (!interactive.value) return
  // 刚刚拖过一段，这次 click 不算“点击”
  if (dragged) {
    dragged = false
    return
  }
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const half = props.allowHalf && event.clientX - rect.left < rect.width / 2
  setValue(index, half)
}

const onKeydown = (event: KeyboardEvent) => {
  if (!interactive.value) return
  const step = props.allowHalf ? 0.5 : 1
  let next = props.modelValue
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(next + step, props.count)
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(next - step, 0)
  else return
  event.preventDefault()
  emit('update:modelValue', next)
  emit('change', next)
}

const text = computed(() => {
  if (!props.showText) return ''
  const v = Math.round(displayValue.value)
  return props.texts?.[v - 1] ?? (v ? t(locale.value.rateText, { value: v }) : '')
})

const classes = computed(() =>
  join(
    b(),
    is('disabled', props.disabled),
    is('readonly', props.readonly),
    is('active', interactive.value),
  ),
)
</script>

<template>
  <div
    :class="classes"
    role="slider"
    :aria-valuenow="modelValue"
    :aria-valuemax="count"
    :aria-valuemin="0"
    :tabindex="interactive ? 0 : -1"
    @keydown="onKeydown"
    @pointerleave="hoverValue = null"
  >
    <span
      v-for="index in range(1, count)"
      :key="index"
      :class="e('item')"
      :data-cgx-rate-index="index"
      :style="{ fontSize: `${pxSize}px` }"
      @pointerdown="onItemDown($event, index)"
      @pointermove="onItemMove($event, index)"
      @click="onItemClick($event, index)"
    >
      <!-- 底层：空心星 -->
      <svg :class="e('void')" viewBox="0 0 24 24" :width="pxSize" :height="pxSize" aria-hidden="true">
        <path
          d="M12 3.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.6l-5.4 2.9 1-6.1L3.2 10l6.1-.9z"
          fill="none"
          :stroke="voidColor ?? 'currentColor'"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </svg>
      <!-- 上层：实心星，按比例裁切 -->
      <span
        :class="e('fill')"
        :style="{ width: `${fillOf(index) * 100}%` }"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" :width="pxSize" :height="pxSize">
          <path
            d="M12 3.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.6l-5.4 2.9 1-6.1L3.2 10l6.1-.9z"
            :fill="fillOf(index) > 0 ? colorFor() : 'none'"
            :stroke="fillOf(index) > 0 ? colorFor() : 'none'"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </span>

    <span v-if="showText" :class="e('text')">{{ text }}</span>
  </div>
</template>

<style>
.cgx-rate {
  --cgx-rate-void: var(--cgx-color-border-strong);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--cgx-rate-void);
  line-height: 0;
}

.cgx-rate.cgx-is-active {
  cursor: pointer;
  user-select: none;
  /* 拖动评分时不要被页面滚动抢走手势 */
  touch-action: none;
}

.cgx-rate:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--cgx-color-primary-soft);
  border-radius: var(--cgx-radius-sm);
}

.cgx-rate__item {
  position: relative;
  display: inline-flex;
  line-height: 0;
  transition: transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rate.cgx-is-active .cgx-rate__item:hover {
  transform: scale(1.12);
}

.cgx-rate__void {
  display: block;
  opacity: 0.55;
}

.cgx-rate__fill {
  position: absolute;
  inset: 0;
  overflow: hidden;
  line-height: 0;
  transition: width var(--cgx-duration-fast) var(--cgx-ease-out);
}

.cgx-rate__fill svg {
  display: block;
}

.cgx-rate__text {
  margin-left: 8px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  line-height: 1.5;
}

.cgx-rate.cgx-is-disabled {
  opacity: 0.6;
}
</style>
