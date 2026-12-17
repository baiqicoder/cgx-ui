<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'
import { isLightColor } from '../color-picker/color-utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxTag' })

const props = withDefaults(
  defineProps<{
    type?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
    size?: 'sm' | 'md' | 'lg'
    plain?: boolean
    round?: boolean
    closable?: boolean
    /** 带左边框的「封条」样式 */
    bordered?: boolean
    /** 自定义颜色（覆盖 type 配色，自动选深浅文字色） */
    color?: string
    /** 可点击选中（配合 v-model:checked） */
    checkable?: boolean
    checked?: boolean
    disabled?: boolean
  }>(),
  { type: 'default', bordered: true, checked: false },
)

const emit = defineEmits<{
  (e: 'close', event: MouseEvent): void
  (e: 'update:checked', checked: boolean): void
  (e: 'change', checked: boolean, event: MouseEvent | KeyboardEvent): void
}>()

const { b, m, is, join } = useNamespace('tag')
const { locale } = useLocale()

/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(size.value),
    is('plain', props.plain),
    is('round', props.round),
    is('bordered', props.bordered),
    is('checkable', props.checkable),
    is('checked', props.checkable && props.checked),
    is('disabled', disabled.value),
    is('custom', !!props.color),
  ),
)

/** color 自定义配色：实色用对比文字，plain 用半透明底色 */
const customStyle = computed(() => {
  if (!props.color) return undefined
  const color = props.color
  if (props.plain) {
    return {
      '--cgx-tag-color': color,
      '--cgx-tag-bg': `color-mix(in srgb, ${color} 14%, transparent)`,
      '--cgx-tag-border': `color-mix(in srgb, ${color} 38%, transparent)`,
    }
  }
  return {
    '--cgx-tag-color': isLightColor(color) ? 'var(--cgx-color-text)' : '#fff',
    '--cgx-tag-bg': color,
    '--cgx-tag-border': color,
  }
})

const toggle = (event: MouseEvent | KeyboardEvent) => {
  if (!props.checkable || disabled.value) return
  const next = !props.checked
  emit('update:checked', next)
  emit('change', next, event)
}
</script>

<template>
  <span
    :class="classes"
    :style="customStyle"
    :role="checkable ? 'checkbox' : undefined"
    :aria-checked="checkable ? !!checked : undefined"
    :aria-disabled="checkable && disabled ? true : undefined"
    :tabindex="checkable && !disabled ? 0 : undefined"
    @click="toggle"
    @keydown.enter.prevent="toggle"
    @keydown.space.prevent="toggle"
  >
    <CgxIcon
      v-if="checkable && checked && !$slots.icon"
      name="check"
      :size="11"
      :stroke-width="2.6"
    />
    <slot name="icon" />
    <span v-if="$slots.default" :class="b('text')"><slot /></span>
    <button
      v-if="closable"
      type="button"
      :class="b('close')"
      :aria-label="locale.close"
      @click.stop="emit('close', $event)"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2" />
    </button>
  </span>
</template>

<style>
.cgx-tag {
  --cgx-tag-color: var(--cgx-color-text-2);
  --cgx-tag-bg: var(--cgx-color-surface-2);
  --cgx-tag-border: var(--cgx-color-border);

  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  font-size: var(--cgx-font-size-xs);
  font-family: var(--cgx-font-body);
  line-height: 1;
  color: var(--cgx-tag-color);
  background: var(--cgx-tag-bg);
  border: 1px solid var(--cgx-tag-border);
  border-radius: var(--cgx-radius-sm);
  white-space: nowrap;
  vertical-align: middle;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tag.cgx-is-round {
  border-radius: var(--cgx-radius-full);
  padding: 0 10px;
}

/* 可选中 */
.cgx-tag.cgx-is-checkable {
  cursor: pointer;
  user-select: none;
}

.cgx-tag.cgx-is-checkable:not(.cgx-is-checked) {
  border-style: dashed;
  opacity: 0.78;
}

.cgx-tag.cgx-is-checkable:not(.cgx-is-checked):hover {
  opacity: 1;
  border-color: var(--cgx-color-primary-border);
}

.cgx-tag.cgx-is-checked {
  font-weight: 500;
}

.cgx-tag.cgx-is-checkable:focus-visible {
  outline: 2px solid var(--cgx-color-primary-border);
  outline-offset: 1px;
}

.cgx-tag.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-tag--sm {
  height: 18px;
  padding: 0 6px;
  font-size: 11px;
}

.cgx-tag--lg {
  height: 28px;
  padding: 0 12px;
  font-size: var(--cgx-font-size-sm);
}

/* 实色 */
.cgx-tag--primary {
  --cgx-tag-color: var(--cgx-color-text-inverse);
  --cgx-tag-bg: var(--cgx-color-primary);
  --cgx-tag-border: var(--cgx-color-primary);
}
.cgx-tag--success {
  --cgx-tag-color: var(--cgx-color-text-inverse);
  --cgx-tag-bg: var(--cgx-color-success);
  --cgx-tag-border: var(--cgx-color-success);
}
.cgx-tag--warning {
  --cgx-tag-color: var(--cgx-color-text-inverse);
  --cgx-tag-bg: var(--cgx-color-warning);
  --cgx-tag-border: var(--cgx-color-warning);
}
.cgx-tag--danger {
  --cgx-tag-color: var(--cgx-color-text-inverse);
  --cgx-tag-bg: var(--cgx-color-danger);
  --cgx-tag-border: var(--cgx-color-danger);
}
.cgx-tag--info {
  --cgx-tag-color: var(--cgx-color-text-inverse);
  --cgx-tag-bg: var(--cgx-color-info);
  --cgx-tag-border: var(--cgx-color-info);
}

/* 淡色 */
.cgx-tag.cgx-is-plain.cgx-tag--primary {
  --cgx-tag-color: var(--cgx-color-primary);
  --cgx-tag-bg: var(--cgx-color-primary-soft);
  --cgx-tag-border: var(--cgx-color-primary-border);
}
.cgx-tag.cgx-is-plain.cgx-tag--success {
  --cgx-tag-color: var(--cgx-color-success);
  --cgx-tag-bg: var(--cgx-color-success-soft);
  --cgx-tag-border: color-mix(in srgb, var(--cgx-color-success) 32%, transparent);
}
.cgx-tag.cgx-is-plain.cgx-tag--warning {
  --cgx-tag-color: var(--cgx-color-warning);
  --cgx-tag-bg: var(--cgx-color-warning-soft);
  --cgx-tag-border: color-mix(in srgb, var(--cgx-color-warning) 32%, transparent);
}
.cgx-tag.cgx-is-plain.cgx-tag--danger {
  --cgx-tag-color: var(--cgx-color-danger);
  --cgx-tag-bg: var(--cgx-color-danger-soft);
  --cgx-tag-border: color-mix(in srgb, var(--cgx-color-danger) 32%, transparent);
}
.cgx-tag.cgx-is-plain.cgx-tag--info {
  --cgx-tag-color: var(--cgx-color-info);
  --cgx-tag-bg: var(--cgx-color-info-soft);
  --cgx-tag-border: color-mix(in srgb, var(--cgx-color-info) 32%, transparent);
}

.cgx-tag:not(.cgx-is-bordered) {
  border-color: transparent;
}

.cgx-tag__text {
  display: inline-block;
  /* 关键：line-height:1 的行盒（12px）比字体自然字高（微软雅黑 16px）小，半行距为负，
     字形整体被压到行盒下方 → 固定高度的标签里文字看着偏低。
     这里用字体自身的「大写字母高度 ~ 基线」把上下多余留白裁掉，
     剩下的盒高恰好包住文字主体，再交给 .cgx-tag 的 align-items:center 居中。 */
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
}

/* 老内核（不支持 text-box-trim）兜底：撤掉原来的 +0.5px 补丁，
   改为按字号向上补偿约 0.06em，避免文字明显偏下 */
@supports not (text-box-trim: trim-both) {
  .cgx-tag__text {
    transform: translateY(-0.06em);
  }
}

.cgx-tag__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-right: -2px;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 50%;
  opacity: 0.6;
  cursor: pointer;
  transition: opacity var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tag__close:hover {
  opacity: 1;
  background: rgba(0, 0, 0, 0.12);
}
</style>
