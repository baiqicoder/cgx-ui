<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxEmpty' })

const props = withDefaults(
  defineProps<{
    description?: string
    size?: 'sm' | 'md' | 'lg'
    /** 插图宽度 */
    imageSize?: number | string
    /** 用简笔线稿代替默认插图 */
    variant?: 'frame' | 'box' | 'simple'
  }>(),
  { size: 'md', variant: 'frame' },
)

const { b, m, e, join } = useNamespace('empty')
const { locale } = useLocale()
/** 没传 description 时用文案包里的默认描述 */
const mergedDescription = computed(() => props.description ?? locale.value.emptyDescription)

const style = computed(() => ({ '--cgx-empty-image': addUnit(props.imageSize ?? 96) }))
</script>

<template>
  <div :class="join(b(), m(size))" :style="style">
    <div :class="e('image')">
      <slot name="image">
        <!-- 一个空相框：暗角、斜靠的影子 -->
        <svg
          v-if="variant === 'frame'"
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="22" y="14" width="76" height="60" rx="3" fill="currentColor" opacity="0.06" />
          <rect
            x="22.75"
            y="14.75"
            width="74.5"
            height="58.5"
            rx="2.25"
            stroke="currentColor"
            stroke-opacity="0.42"
            stroke-width="1.5"
          />
          <path d="M30 64l14-15 10 10 7-7 12 12" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.4" stroke-linecap="round" />
          <circle cx="42" cy="32" r="4" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.4" />
          <path d="M34 78l6 8M86 78l-6 8" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.4" stroke-linecap="round" />
        </svg>
        <svg
          v-else-if="variant === 'box'"
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M26 40l34-16 34 16-34 16z" stroke="currentColor" stroke-opacity="0.38" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M26 40v22l34 16 34-16V40" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M60 56v22" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4" />
        </svg>
        <svg
          v-else
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="60" cy="48" r="26" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.5" stroke-dasharray="3 4" />
          <path d="M48 48h24" stroke="currentColor" stroke-opacity="0.34" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </slot>
    </div>
    <p v-if="mergedDescription || $slots.description" :class="e('description')">
      <slot name="description">{{ mergedDescription }}</slot>
    </p>
    <div v-if="$slots.default" :class="e('footer')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-empty {
  --cgx-empty-image: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--cgx-space-3);
  padding: var(--cgx-space-6) var(--cgx-space-4);
  text-align: center;
}

.cgx-empty__image {
  width: var(--cgx-empty-image);
  color: var(--cgx-color-text-3);
  line-height: 0;
}

.cgx-empty__image svg {
  width: 100%;
  height: auto;
}

.cgx-empty__description {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-3);
  letter-spacing: 0.04em;
}

.cgx-empty__footer {
  margin-top: var(--cgx-space-2);
}

.cgx-empty--sm {
  --cgx-empty-image: 64px;
  padding: var(--cgx-space-4) var(--cgx-space-3);
}

.cgx-empty--sm .cgx-empty__description {
  font-size: var(--cgx-font-size-sm);
}

.cgx-empty--lg {
  --cgx-empty-image: 136px;
  padding: var(--cgx-space-6) var(--cgx-space-5);
}

.cgx-empty--lg .cgx-empty__description {
  font-size: var(--cgx-font-size-lg);
}
</style>
