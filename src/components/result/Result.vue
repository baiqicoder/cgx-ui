<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxResult' })

const props = withDefaults(
  defineProps<{
    status?: 'success' | 'error' | 'warning' | 'info' | '404' | '403' | '500'
    title?: string
    subtitle?: string
    /** 紧凑模式 */
    compact?: boolean
  }>(),
  { status: 'info' },
)

const { b, e, m, is, join } = useNamespace('result')

const ICON_MAP: Record<string, string> = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
}

const isCode = computed(() => ['404', '403', '500'].includes(props.status))

const classes = computed(() =>
  join(b(), m(props.status), is('compact', props.compact), is('code', isCode.value)),
)
</script>

<template>
  <div :class="classes">
    <div :class="e('icon')">
      <slot name="icon">
        <span v-if="isCode" :class="e('code')">{{ status }}</span>
        <CgxIcon
          v-else
          :name="ICON_MAP[status]"
          :size="48"
          :stroke-width="1.3"
        />
      </slot>
    </div>

    <h2 v-if="title || $slots.title" :class="e('title')">
      <slot name="title">{{ title }}</slot>
    </h2>

    <p v-if="subtitle || $slots.subtitle" :class="e('subtitle')">
      <slot name="subtitle">{{ subtitle }}</slot>
    </p>

    <div v-if="$slots.default" :class="e('extra')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-result {
  --cgx-result-color: var(--cgx-color-info);

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--cgx-space-3);
  padding: 48px var(--cgx-space-5);
  text-align: center;
}

.cgx-result--success {
  --cgx-result-color: var(--cgx-color-success);
}
.cgx-result--error,
.cgx-result--500 {
  --cgx-result-color: var(--cgx-color-danger);
}
.cgx-result--warning {
  --cgx-result-color: var(--cgx-color-warning);
}
.cgx-result--404,
.cgx-result--403 {
  --cgx-result-color: var(--cgx-color-text-3);
}

.cgx-result__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--cgx-result-color);
  line-height: 0;
}

.cgx-result__code {
  font-family: var(--cgx-font-display);
  font-size: 72px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.06em;
  color: var(--cgx-result-color);
  opacity: 0.6;
}

.cgx-result__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-2xl);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
}

.cgx-result__subtitle {
  margin: 0;
  max-width: 44ch;
  font-size: var(--cgx-font-size-md);
  line-height: var(--cgx-line-height);
  color: var(--cgx-color-text-3);
}

.cgx-result__extra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--cgx-space-2);
  margin-top: var(--cgx-space-2);
}

.cgx-result.cgx-is-compact {
  padding: var(--cgx-space-5) var(--cgx-space-4);
  gap: var(--cgx-space-2);
}

.cgx-result.cgx-is-compact .cgx-result__title {
  font-size: var(--cgx-font-size-lg);
}

.cgx-result.cgx-is-compact .cgx-result__code {
  font-size: 48px;
}
</style>
