<script setup lang="ts">
import { computed, inject } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import { STEPS_CONTEXT_KEY, nextStepIndex, resetStepIndex, type StepStatus } from './context'

defineOptions({ name: 'CgxStep' })

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    /** 覆盖自动计算的状态 */
    status?: StepStatus
    /** 内置图标名，替换序号 */
    icon?: string
    /** 步骤索引，不传则按顺序自动推断 */
    index?: number
  }>(),
  {},
)

const { b, e, m, is, join } = useNamespace('step')
const steps = inject(STEPS_CONTEXT_KEY, null)

/** 未传 index 时按挂载顺序自动编号（setup 按顺序执行，同步计数器即可） */
const selfIndex = props.index ?? nextStepIndex()

const status = computed<StepStatus>(
  () => props.status ?? steps?.statusOf(selfIndex) ?? 'wait',
)

const classes = computed(() =>
  join(
    b(),
    m(status.value),
    is('vertical', steps?.direction.value === 'vertical'),
    is('clickable', steps?.clickable.value),
  ),
)

const isIconStatus = computed(() => status.value === 'finish' || status.value === 'success')

const iconName = computed(() => {
  if (props.icon) return props.icon
  if (status.value === 'error') return 'close'
  return 'check'
})

const onClick = () => {
  if (steps?.clickable.value) steps.go(selfIndex)
}
</script>

<template>
  <div :class="classes" @click="onClick">
    <div :class="e('head')">
      <span :class="e('icon')">
        <slot name="icon">
          <CgxIcon v-if="isIconStatus || status === 'error'" :name="iconName" :size="14" :stroke-width="2.4" />
          <span v-else :class="e('number')">{{ selfIndex + 1 }}</span>
        </slot>
      </span>
      <span :class="e('tail')" aria-hidden="true" />
    </div>

    <div :class="e('content')">
      <div v-if="title || $slots.title" :class="e('title')">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="description || $slots.description" :class="e('description')">
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
  </div>
</template>

<style>
.cgx-step {
  --cgx-step-color: var(--cgx-color-text-3);
  --cgx-step-line: var(--cgx-color-border);

  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  gap: var(--cgx-space-2);
}

.cgx-step--process {
  --cgx-step-color: var(--cgx-color-primary);
}
.cgx-step--finish,
.cgx-step--success {
  --cgx-step-color: var(--cgx-color-primary);
}
.cgx-step--error {
  --cgx-step-color: var(--cgx-color-danger);
}

/* ---- 头部：序号圆点 + 连接线 ---- */
.cgx-step__head {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
}

.cgx-step__icon {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  font-weight: 600;
  color: var(--cgx-step-color);
  background: var(--cgx-color-surface);
  border: 1.5px solid var(--cgx-step-color);
  border-radius: 50%;
  transition: color var(--cgx-duration) var(--cgx-ease),
    background-color var(--cgx-duration) var(--cgx-ease),
    border-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-step--finish .cgx-step__icon,
.cgx-step--success .cgx-step__icon {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-step-color);
}

.cgx-step--process .cgx-step__icon {
  box-shadow: 0 0 0 4px var(--cgx-color-primary-soft);
}

.cgx-step--wait .cgx-step__icon {
  color: var(--cgx-color-text-3);
  border-color: var(--cgx-color-border-strong);
}

.cgx-step--error .cgx-step__icon {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-step-color);
}

.cgx-step__number {
  line-height: 1;
  /* 同上（Tag）：line-height:1 的行盒比字体自然字高小，数字会坐得偏低，
     用字体自身的「大写字母高度 ~ 基线」裁掉多余留白，序号才能真的居中在圆点里 */
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
}

@supports not (text-box-trim: trim-both) {
  .cgx-step__number {
    transform: translateY(-0.06em);
  }
}

.cgx-step__tail {
  flex: 1;
  height: 0;
  margin: 0 var(--cgx-space-2);
  border-top: 1.5px solid var(--cgx-step-line);
  transition: border-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-step--finish .cgx-step__tail,
.cgx-step--success .cgx-step__tail {
  border-color: var(--cgx-color-primary);
  opacity: 0.45;
}

.cgx-step:last-child .cgx-step__tail {
  display: none;
}

/* ---- 内容 ---- */
.cgx-step__content {
  flex: none;
  min-width: 0;
  padding-top: 2px;
}

.cgx-step__title {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--cgx-color-text);
  line-height: 1.4;
}

.cgx-step--wait .cgx-step__title {
  color: var(--cgx-color-text-3);
}

.cgx-step--process .cgx-step__title {
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-step--error .cgx-step__title {
  color: var(--cgx-color-danger);
}

.cgx-step__description {
  margin-top: 3px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.5;
  color: var(--cgx-color-text-3);
}

/* ---- 横向：内容在右，连接线水平 ---- */
.cgx-steps--horizontal .cgx-step {
  flex-direction: row;
  align-items: flex-start;
}

.cgx-steps--horizontal .cgx-step:last-child {
  flex: none;
}

/* ---- 纵向：连接线垂直 ---- */
.cgx-step.cgx-is-vertical {
  flex-direction: row;
  align-items: stretch;
  padding-bottom: var(--cgx-space-4);
}

.cgx-step.cgx-is-vertical:last-child {
  padding-bottom: 0;
}

.cgx-step.cgx-is-vertical .cgx-step__head {
  flex-direction: column;
  align-items: center;
}

.cgx-step.cgx-is-vertical .cgx-step__tail {
  flex: 1;
  width: 0;
  height: auto;
  min-height: 16px;
  margin: var(--cgx-space-1) 0;
  border-top: 0;
  border-left: 1.5px solid var(--cgx-step-line);
}

.cgx-step.cgx-is-vertical .cgx-step__content {
  padding-bottom: var(--cgx-space-3);
}

/* ---- 标题纵向排布 ---- */
.cgx-steps--label-vertical .cgx-step {
  flex-direction: column;
}

.cgx-steps--label-vertical .cgx-step__head {
  width: 100%;
}

.cgx-steps--label-vertical .cgx-step__content {
  padding-top: var(--cgx-space-2);
}
</style>
