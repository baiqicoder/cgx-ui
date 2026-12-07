<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'
import { SPLITTER_CONTEXT_KEY } from './context'

defineOptions({ name: 'CgxSplitter' })

const props = withDefaults(
  defineProps<{
    /** 每块占比（%），长度需与块数一致（v-model） */
    modelValue?: number[]
    /** horizontal = 左右分栏；vertical = 上下分栏 */
    direction?: 'horizontal' | 'vertical'
    /** 分割条粗细 */
    gutterSize?: number
    /** 每块最小占比（%） */
    minSize?: number
    /** 高度 / 宽度（垂直方向建议给高度） */
    height?: number | string
  }>(),
  { direction: 'horizontal', gutterSize: 6, minSize: 10 },
)

const emit = defineEmits<{
  (e: 'update:modelValue', sizes: number[]): void
  (e: 'resize-start', index: number): void
  (e: 'resize', sizes: number[]): void
  (e: 'resize-end', sizes: number[]): void
}>()

const { b, m, is, join, cssVars } = useNamespace('splitter')

const rootRef = ref<HTMLElement | null>(null)
const innerSizes = ref<number[]>(props.modelValue ?? [])
const count = ref(0)
const dragging = ref(false)
const dragIndex = ref(-1)

const sizes = computed(() => {
  const list = props.modelValue ?? innerSizes.value
  return list
})

const setSizes = (next: number[]) => {
  if (props.modelValue === undefined) innerSizes.value = next
  emit('update:modelValue', next)
}

const register = () => {
  const index = count.value
  count.value += 1
  // 未传 modelValue 时自己维护一份均分比例
  if (props.modelValue === undefined) {
    innerSizes.value = [...innerSizes.value, 0]
    normalize()
  }
  return index
}

/** 均分（块数确定后调用） */
const normalize = () => {
  const total = props.modelValue?.length ?? innerSizes.value.length
  if (!total) return
  const even = Number((100 / total).toFixed(4))
  const next = Array.from({ length: total }, (_, i) =>
    i === total - 1 ? Number((100 - even * (total - 1)).toFixed(4)) : even,
  )
  if (props.modelValue === undefined) innerSizes.value = next
}

let startPos = 0
let startSizes: number[] = []
let containerSize = 1

const startDrag = (index: number, event: PointerEvent) => {
  const el = rootRef.value
  if (!el) return
  event.preventDefault()
  dragging.value = true
  dragIndex.value = index
  startPos = props.direction === 'horizontal' ? event.clientX : event.clientY
  startSizes = [...sizes.value]
  containerSize =
    props.direction === 'horizontal' ? el.clientWidth : el.clientHeight || 1
  emit('resize-start', index)
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp, { once: true })
}

const onMove = (event: PointerEvent) => {
  const index = dragIndex.value
  if (index < 0 || !startSizes.length) return
  const pos = props.direction === 'horizontal' ? event.clientX : event.clientY
  const deltaPct = ((pos - startPos) / containerSize) * 100

  const a = startSizes[index]
  const bVal = startSizes[index + 1]
  if (a === undefined || bVal === undefined) return

  const total = a + bVal
  let nextA = a + deltaPct
  let nextB = bVal - deltaPct

  const min = props.minSize
  if (nextA < min) {
    nextA = min
    nextB = total - min
  }
  if (nextB < min) {
    nextB = min
    nextA = total - min
  }

  const next = [...startSizes]
  next[index] = Number(nextA.toFixed(4))
  next[index + 1] = Number(nextB.toFixed(4))
  setSizes(next)
  emit('resize', next)
}

const onUp = () => {
  dragging.value = false
  dragIndex.value = -1
  window.removeEventListener('pointermove', onMove)
  emit('resize-end', sizes.value)
}

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
})

provide(SPLITTER_CONTEXT_KEY, {
  direction: computed(() => props.direction),
  sizes,
  count,
  minSize: computed(() => props.minSize),
  register,
  startDrag,
})

const classes = computed(() =>
  join(b(), m(props.direction), is('dragging', dragging.value)),
)

const style = computed(() => ({
  ...cssVars({ gutter: addUnit(props.gutterSize) }),
  height: addUnit(props.height),
}))

defineExpose({ normalize, sizes, setSizes })
</script>

<template>
  <div ref="rootRef" :class="classes" :style="style">
    <slot />
  </div>
</template>

<style>
.cgx-splitter {
  --cgx-splitter-gutter: 6px;
  display: flex;
  width: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.cgx-splitter--horizontal {
  flex-direction: row;
}

.cgx-splitter--vertical {
  flex-direction: column;
}

.cgx-splitter.cgx-is-dragging {
  user-select: none;
  cursor: grabbing;
}
</style>
