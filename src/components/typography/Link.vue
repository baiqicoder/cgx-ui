<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxLink' })

const props = withDefaults(
  defineProps<{
    href?: string
    type?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    underline?: 'auto' | 'always' | 'never'
    disabled?: boolean
    /** 外链自动加 target 与图标 */
    external?: boolean
    target?: string
  }>(),
  { type: 'primary', underline: 'auto' },
)

const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()

const { b, m, is, join } = useNamespace('link')

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.size ?? 'md'),
    m(`underline-${props.underline}`),
    is('disabled', props.disabled),
  ),
)

const realTarget = computed(() => props.target ?? (props.external ? '_blank' : undefined))

const rel = computed(() => (realTarget.value === '_blank' ? 'noopener noreferrer' : undefined))

const onClick = (event: MouseEvent) => {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <a
    :href="disabled ? undefined : href"
    :target="realTarget"
    :rel="rel"
    :class="classes"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : undefined"
    @click="onClick"
  >
    <slot />
    <CgxIcon v-if="external" name="arrow-right" :size="12" :class="b('icon')" />
  </a>
</template>

<style>
.cgx-link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  text-decoration: none;
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    opacity var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-link--sm {
  font-size: var(--cgx-font-size-sm);
}
.cgx-link--lg {
  font-size: var(--cgx-font-size-lg);
}

.cgx-link--primary {
  color: var(--cgx-color-primary);
}
.cgx-link--success {
  color: var(--cgx-color-success);
}
.cgx-link--warning {
  color: var(--cgx-color-warning);
}
.cgx-link--danger {
  color: var(--cgx-color-danger);
}

.cgx-link:hover:not(.cgx-is-disabled) {
  opacity: 0.78;
}

.cgx-link--underline-auto:hover:not(.cgx-is-disabled) {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cgx-link--underline-always {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cgx-link--underline-never,
.cgx-link--underline-never:hover {
  text-decoration: none;
}

.cgx-link.cgx-is-disabled {
  color: var(--cgx-color-text-3);
  cursor: not-allowed;
  opacity: 0.7;
}

.cgx-link:focus-visible {
  outline: none;
  border-radius: 2px;
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-link__icon {
  flex: none;
  transform: rotate(-45deg);
}
</style>
