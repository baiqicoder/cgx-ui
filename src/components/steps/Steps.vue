<script setup lang="ts">
import { computed, provide } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { STEPS_CONTEXT_KEY, resetStepIndex, type StepStatus } from './context'

defineOptions({ name: 'CgxSteps' })

const props = withDefaults(
  defineProps<{
    /** 当前步骤（从 0 开始） */
    active?: number
    direction?: 'horizontal' | 'vertical'
    /** 当前步骤的状态 */
    processStatus?: 'process' | 'error' | 'finish'
    /** 已完成的步骤状态 */
    finishStatus?: 'finish' | 'success'
    /** 简洁模式 */
    simple?: boolean
    /** 标题与描述的位置 */
    labelPlacement?: 'horizontal' | 'vertical'
    /** 点击切换 */
    clickable?: boolean
    space?: number | string
  }>(),
  {
    active: 0,
    direction: 'horizontal',
    processStatus: 'process',
    finishStatus: 'finish',
    labelPlacement: 'horizontal',
  },
)

const emit = defineEmits<{ (e: 'change', index: number): void }>()

const { b, m, is, join } = useNamespace('steps')

// 每次 Steps 渲染都重置自动编号（子组件 setup 随后按顺序递增）
resetStepIndex()

const statusOf = (index: number): StepStatus => {
  if (index < props.active) return props.finishStatus === 'success' ? 'success' : 'finish'
  if (index === props.active) return props.processStatus
  return 'wait'
}

provide(STEPS_CONTEXT_KEY, {
  active: computed(() => props.active),
  direction: computed(() => props.direction),
  clickable: computed(() => !!props.clickable),
  statusOf,
  go: (index: number) => emit('change', index),
})

const classes = computed(() =>
  join(
    b(),
    m(props.direction),
    m(`label-${props.labelPlacement}`),
    is('simple', props.simple),
    is('clickable', props.clickable),
  ),
)

const style = computed(() =>
  props.space === undefined
    ? {}
    : { gap: typeof props.space === 'number' ? `${props.space}px` : props.space },
)
</script>

<template>
  <div :class="classes" :style="style">
    <slot />
  </div>
</template>

<style>
.cgx-steps {
  display: flex;
  width: 100%;
}

.cgx-steps--horizontal {
  flex-direction: row;
  align-items: flex-start;
}

.cgx-steps--vertical {
  flex-direction: column;
  align-items: stretch;
}

.cgx-steps.cgx-is-clickable .cgx-step {
  cursor: pointer;
}
</style>
