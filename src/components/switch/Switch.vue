<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'

defineOptions({ name: 'CgxSwitch' })

type Value = boolean | string | number

const props = withDefaults(
  defineProps<{
    modelValue?: Value
    activeValue?: Value
    inactiveValue?: Value
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
    /** 轨道内显示文字 */
    inlinePrompt?: boolean
    activeText?: string
    inactiveText?: string
    /** 失败状态（红） */
    status?: 'default' | 'error'
    name?: string
  }>(),
  { modelValue: false, activeValue: true, inactiveValue: false, status: 'default' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Value): void
  (e: 'change', value: Value): void
}>()

const { b, e, m, is, join } = useNamespace('switch')

const checked = computed(() => props.modelValue === props.activeValue)
/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const blocked = computed(() => disabled.value || props.loading)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    is('checked', checked.value),
    is('disabled', disabled.value),
    is('loading', props.loading),
    is('inline', props.inlinePrompt),
  ),
)

const toggle = () => {
  if (blocked.value) return
  const next = checked.value ? props.inactiveValue : props.activeValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :class="classes"
    :aria-checked="checked"
    :aria-disabled="blocked || undefined"
    :disabled="disabled"
    :name="name"
    @click="toggle"
  >
    <span v-if="inlinePrompt && (activeText || inactiveText)" :class="e('label')">
      <!--
        两段文字都渲染、叠在同一个 grid 格子里，宽度取两者最大值：
        只用 v-if 切换的话，activeText / inactiveText 长度不同会让按钮在切换时跳宽。
      -->
      <span :class="join(e('label-text'), !checked && 'cgx-is-hidden')">{{ activeText }}</span>
      <span :class="join(e('label-text'), checked && 'cgx-is-hidden')">{{ inactiveText }}</span>
    </span>
    <span :class="e('handle')">
      <span v-if="loading" :class="e('spinner')" aria-hidden="true" />
    </span>
  </button>
</template>

<style>
.cgx-switch {
  --cgx-switch-w: 44px;
  --cgx-switch-h: 24px;
  --cgx-switch-gap: 2px;
  /* 滑块直径：跟着 sm / lg 的 --cgx-switch-h 自动变 */
  --cgx-switch-handle: calc(var(--cgx-switch-h) - var(--cgx-switch-gap) * 2 - 2px);
  /* 滑块加上它那一侧的间隙，就是文字要让出来的宽度 */
  --cgx-switch-handle-zone: calc(var(--cgx-switch-handle) + var(--cgx-switch-gap));
  /* inline 模式下文字与滑块之间至少留这么多 */
  --cgx-switch-inline-pad: 4px;
  /* inline 模式文字最长多宽，超出省略（相对 label 自己的 11px 字号） */
  --cgx-switch-label-max-width: 12em;
  --cgx-switch-bg: var(--cgx-color-surface-active);
  --cgx-switch-bg-on: var(--cgx-color-primary);

  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
  width: var(--cgx-switch-w);
  height: var(--cgx-switch-h);
  padding: var(--cgx-switch-gap);
  margin: 0;
  background: var(--cgx-switch-bg);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: background-color var(--cgx-duration) var(--cgx-ease),
    border-color var(--cgx-duration) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
  -webkit-tap-highlight-color: transparent;
}

.cgx-switch:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-switch.cgx-is-checked {
  background: var(--cgx-switch-bg-on);
  border-color: var(--cgx-switch-bg-on);
}

.cgx-switch--status-error.cgx-is-checked {
  --cgx-switch-bg-on: var(--cgx-color-danger);
}

.cgx-switch.cgx-is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cgx-switch--sm {
  --cgx-switch-w: 34px;
  --cgx-switch-h: 20px;
}
.cgx-switch--lg {
  --cgx-switch-w: 56px;
  --cgx-switch-h: 30px;
}

.cgx-switch__handle {
  position: absolute;
  top: 50%;
  left: var(--cgx-switch-gap);
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--cgx-switch-handle);
  height: var(--cgx-switch-handle);
  background: var(--cgx-color-surface);
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transform: translateY(-50%);
  /*
   * 用 left 定位，不用 translateX(固定像素)。
   * 原来位移是 calc(var(--cgx-switch-w) - var(--cgx-switch-h) - 1px)，
   * 按 44px 写死算出来只走 19px；而 inline 模式下按钮宽度随文字变长，
   * 滑块就会停在半路 —— 看着像「只开到了中间」。
   * left 的百分比按容器 padding box 算，宽度多少都能贴到最右。
   */
  transition: left var(--cgx-duration) var(--cgx-ease-out),
    background-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-switch.cgx-is-checked .cgx-switch__handle {
  left: calc(100% - var(--cgx-switch-gap) - var(--cgx-switch-handle));
}

.cgx-switch__spinner {
  width: 10px;
  height: 10px;
  border: 1.6px solid var(--cgx-color-text-3);
  border-top-color: transparent;
  border-radius: 50%;
  animation: cgx-switch-spin 0.7s linear infinite;
}

@keyframes cgx-switch-spin {
  to {
    transform: rotate(360deg);
  }
}

/*
 * 文字标签：只有 inline-prompt 且确实有文字时才渲染。
 *
 * 三条硬约束，缺一条就会「文字被滑块压住」：
 *   1. 文字必须待在滑块的对侧，并且自己撑开按钮宽度（流内元素，不能 absolute）；
 *   2. 文字在「滑块之外的剩余区域」里居中 —— 两侧留白要对称，
 *      所以 padding 写成 handleZone + pad / pad 的组合，而不是写死 20px / 2px；
 *   3. 文字与滑块之间保留 --cgx-switch-inline-pad 的间距，
 *      滑块的 box-shadow 才不会蹭到字上。
 *
 * 按钮宽度完全由 label 撑开（inline 模式不再设 min-width），
 * 所以不会出现「右侧多出一块空白、文字看着偏左」的情况。
 */
.cgx-switch__label {
  position: relative;
  display: grid;
  grid-template-areas: 'text';
  /* 列宽取两段文字里较长的那个，切换时不跳宽；minmax(0, ...) 让它可以被 max-width 压窄 */
  grid-template-columns: minmax(0, auto);
  align-items: center;
  justify-items: stretch;
  /* 超长文字不把开关撑爆，超出部分省略号 */
  max-width: var(--cgx-switch-label-max-width);
  /* 未选中：滑块在左，文字在右侧剩余区域居中 */
  padding: 0 var(--cgx-switch-inline-pad) 0
    calc(var(--cgx-switch-handle-zone) + var(--cgx-switch-inline-pad));
  font-family: var(--cgx-font-body);
  font-size: 11px;
  line-height: 1;
  color: var(--cgx-color-text-2);
  pointer-events: none;
  user-select: none;
  transition: color var(--cgx-duration) var(--cgx-ease);
}

.cgx-switch__label > span {
  grid-area: text;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}

.cgx-switch__label-text.cgx-is-hidden {
  visibility: hidden;
}

.cgx-switch.cgx-is-checked .cgx-switch__label {
  /* 选中：滑块在右，文字在左侧剩余区域居中 */
  padding: 0 calc(var(--cgx-switch-handle-zone) + var(--cgx-switch-inline-pad)) 0
    var(--cgx-switch-inline-pad);
  color: var(--cgx-color-text-inverse);
}

.cgx-switch.cgx-is-inline {
  /* 宽度交给文字撑开；min-width 只是空文字时的兜底形状 */
  width: auto;
  min-width: var(--cgx-switch-w);
  /* 万一还有富余空间，居中分配，不要全堆在右边 */
  justify-content: center;
}
</style>
