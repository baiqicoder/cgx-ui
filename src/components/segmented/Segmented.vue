<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useWindowEvents } from '../../composables/use-event-listener'
import type { SegmentedOption, SegmentedValue } from './types'

defineOptions({ name: 'CgxSegmented' })

const props = withDefaults(
  defineProps<{
    modelValue?: SegmentedValue
    options?: Array<SegmentedOption | SegmentedValue>
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    /** 撑满父容器 */
    block?: boolean
    /** 圆角胶囊 */
    round?: boolean
  }>(),
  { options: () => [], size: 'md' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: SegmentedValue): void
  (e: 'change', value: SegmentedValue): void
}>()

const { b, e, m, is, join } = useNamespace('segmented')

const rootRef = ref<HTMLElement | null>(null)
const itemRefs = ref<HTMLElement[]>([])

const normalized = computed<SegmentedOption[]>(() =>
  props.options.map((o) =>
    typeof o === 'object' ? o : { label: String(o), value: o as SegmentedValue },
  ),
)

const activeIndex = computed(() =>
  normalized.value.findIndex((o) => o.value === props.modelValue),
)

/** 滑块位置（用真实测量，支持不等宽选项） */
const thumb = ref({ left: 0, width: 0, ready: false })

const measure = () => {
  const idx = activeIndex.value
  const el = itemRefs.value[idx]
  if (!el) {
    thumb.value = { left: 0, width: 0, ready: false }
    return
  }
  thumb.value = { left: el.offsetLeft, width: el.offsetWidth, ready: true }
}

onMounted(() => nextTick(measure))
watch([activeIndex, normalized], () => nextTick(measure), { flush: 'post' })
useWindowEvents(measure)

const select = (option: SegmentedOption) => {
  if (props.disabled || option.disabled || option.value === props.modelValue) return
  emit('update:modelValue', option.value)
  emit('change', option.value)
}

const thumbStyle = computed(() => ({
  transform: `translateX(${thumb.value.left}px)`,
  width: `${thumb.value.width}px`,
  opacity: thumb.value.ready ? 1 : 0,
}))

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    is('block', props.block),
    is('round', props.round),
    is('disabled', props.disabled),
  ),
)
</script>

<template>
  <div ref="rootRef" :class="classes" role="radiogroup">
    <span :class="e('thumb')" :style="thumbStyle" aria-hidden="true" />
    <button
      v-for="(option, index) in normalized"
      :key="String(option.value)"
      :ref="(el) => { if (el) itemRefs[index] = el as HTMLElement }"
      type="button"
      role="radio"
      :class="
        join(
          e('item'),
          is('active', option.value === modelValue),
          is('item-disabled', option.disabled),
        )
      "
      :aria-checked="option.value === modelValue"
      :disabled="disabled || option.disabled"
      @click="select(option)"
    >
      <span :class="e('label')">{{ option.label }}</span>
    </button>
  </div>
</template>

<style>
.cgx-segmented {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  gap: 2px;
  padding: 3px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  user-select: none;
}

.cgx-segmented.cgx-is-round {
  border-radius: var(--cgx-radius-full);
}

.cgx-segmented.cgx-is-block {
  display: flex;
  width: 100%;
}

.cgx-segmented.cgx-is-block .cgx-segmented__item {
  flex: 1;
}

.cgx-segmented__thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  background: var(--cgx-color-surface);
  border-radius: var(--cgx-radius-sm);
  box-shadow: var(--cgx-shadow-xs);
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    width var(--cgx-duration) var(--cgx-ease-out),
    opacity var(--cgx-duration-fast) var(--cgx-ease);
  pointer-events: none;
}

.cgx-segmented.cgx-is-round .cgx-segmented__thumb {
  border-radius: var(--cgx-radius-full);
}

.cgx-segmented__item {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 30px;
  padding: 0 14px;
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  letter-spacing: 0.03em;
  color: var(--cgx-color-text-2);
  white-space: nowrap;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-segmented.cgx-is-round .cgx-segmented__item {
  border-radius: var(--cgx-radius-full);
}

.cgx-segmented__item:hover:not(:disabled) {
  color: var(--cgx-color-text);
}

.cgx-segmented__item.cgx-is-active {
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-segmented__item.cgx-is-item-disabled,
.cgx-segmented__item:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.cgx-segmented__item:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-segmented--sm .cgx-segmented__item {
  height: 24px;
  padding: 0 10px;
  font-size: var(--cgx-font-size-xs);
}

.cgx-segmented--lg .cgx-segmented__item {
  height: 38px;
  padding: 0 20px;
  font-size: var(--cgx-font-size-md);
}

.cgx-segmented.cgx-is-disabled {
  opacity: 0.7;
}
</style>
