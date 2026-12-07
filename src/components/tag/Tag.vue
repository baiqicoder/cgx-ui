<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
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
  }>(),
  { type: 'default', size: 'md', bordered: true },
)

const emit = defineEmits<{ (e: 'close', event: MouseEvent): void }>()

const { b, m, is, join } = useNamespace('tag')

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.size),
    is('plain', props.plain),
    is('round', props.round),
    is('bordered', props.bordered),
  ),
)
</script>

<template>
  <span :class="classes">
    <slot name="icon" />
    <span v-if="$slots.default" :class="b('text')"><slot /></span>
    <button
      v-if="closable"
      type="button"
      :class="b('close')"
      aria-label="关闭"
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
  transform: translateY(0.5px);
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
