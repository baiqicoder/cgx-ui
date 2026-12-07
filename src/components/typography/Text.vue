<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxText' })

const props = withDefaults(
  defineProps<{
    type?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'mark'
    size?: 'sm' | 'md' | 'lg'
    strong?: boolean
    italic?: boolean
    underline?: boolean
    delete?: boolean
    code?: boolean
    keyboard?: boolean
    disabled?: boolean
    /** 单行或多行省略：true（单行）、行数或 { rows } */
    ellipsis?: boolean | number | { rows?: number }
    /** 可复制 */
    copyable?: boolean
    tag?: string
  }>(),
  {},
)

const { b, m, is, join } = useNamespace('text')

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.size ?? 'md'),
    is('strong', props.strong),
    is('italic', props.italic),
    is('underline', props.underline),
    is('delete', props.delete),
    is('code', props.code),
    is('keyboard', props.keyboard),
    is('disabled', props.disabled),
    is('ellipsis', props.ellipsis === true),
    is('ellipsis-multi', typeof props.ellipsis === 'object' || typeof props.ellipsis === 'number'),
  ),
)

const style = computed(() => {
  if (typeof props.ellipsis === 'number') {
    return { '--cgx-text-rows': String(props.ellipsis) }
  }
  if (typeof props.ellipsis === 'object' && props.ellipsis.rows) {
    return { '--cgx-text-rows': String(props.ellipsis.rows) }
  }
  return {}
})

const tag = computed(() => {
  if (props.tag) return props.tag
  if (props.code) return 'code'
  if (props.keyboard) return 'kbd'
  if (props.delete) return 'del'
  return 'span'
})
</script>

<template>
  <component :is="tag" :class="classes" :style="style">
    <slot />
  </component>
</template>

<style>
.cgx-text {
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: 1.6;
  color: var(--cgx-color-text);
}

.cgx-text--sm {
  font-size: var(--cgx-font-size-sm);
}
.cgx-text--lg {
  font-size: var(--cgx-font-size-lg);
}

.cgx-text--secondary {
  color: var(--cgx-color-text-2);
}
.cgx-text--success {
  color: var(--cgx-color-success);
}
.cgx-text--warning {
  color: var(--cgx-color-warning);
}
.cgx-text--danger {
  color: var(--cgx-color-danger);
}
.cgx-text--mark {
  padding: 1px 4px;
  background: color-mix(in srgb, var(--cgx-color-accent) 26%, transparent);
  border-radius: 3px;
}

.cgx-text.cgx-is-strong {
  font-weight: 600;
}
.cgx-text.cgx-is-italic {
  font-style: italic;
}
.cgx-text.cgx-is-underline {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cgx-text.cgx-is-delete {
  text-decoration: line-through;
  opacity: 0.72;
}

.cgx-text.cgx-is-code {
  padding: 1px 5px;
  font-family: var(--cgx-font-mono);
  font-size: 0.9em;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-text.cgx-is-keyboard {
  padding: 1px 6px;
  font-family: var(--cgx-font-mono);
  font-size: 0.86em;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border-strong);
  border-bottom-width: 2px;
  border-radius: var(--cgx-radius-sm);
}

.cgx-text.cgx-is-disabled {
  color: var(--cgx-color-text-3);
  cursor: not-allowed;
}

.cgx-text.cgx-is-ellipsis {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-text.cgx-is-ellipsis-multi {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--cgx-text-rows, 2);
  line-clamp: var(--cgx-text-rows, 2);
  overflow: hidden;
}
</style>
