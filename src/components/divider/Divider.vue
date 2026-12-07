<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxDivider' })

const props = withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical'
    dashed?: boolean
    /** 文字位置（仅水平） */
    contentPosition?: 'left' | 'center' | 'right'
    /** 边框样式：实线 / 点线 / 虚线 */
    variant?: 'solid' | 'dotted' | 'double'
    color?: string
  }>(),
  { direction: 'horizontal', contentPosition: 'center', variant: 'solid' },
)

const { b, m, is, join } = useNamespace('divider')
const slots = useSlots()

const classes = computed(() =>
  join(
    b(),
    m(props.direction),
    m(`content-${props.contentPosition}`),
    m(props.variant),
    is('dashed', props.dashed),
    is('with-text', slots.default && props.direction === 'horizontal'),
  ),
)

const style = computed(() => (props.color ? { '--cgx-divider-color': props.color } : {}))
</script>

<template>
  <div
    :class="classes"
    :style="style"
    :role="direction === 'horizontal' ? 'separator' : 'separator'"
    :aria-orientation="direction"
  >
    <span v-if="$slots.default && direction === 'horizontal'" :class="b('text')">
      <slot />
    </span>
  </div>
</template>

<style>
.cgx-divider {
  --cgx-divider-color: var(--cgx-color-border);
  --cgx-divider-style: solid;
  --cgx-divider-size: 1px;

  border: 0;
  margin: 0;
  color: var(--cgx-color-text-3);
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.12em;
}

.cgx-divider.cgx-divider--dotted {
  --cgx-divider-style: dotted;
}
.cgx-divider.cgx-divider--double {
  --cgx-divider-size: 3px;
}
.cgx-divider.cgx-is-dashed {
  --cgx-divider-style: dashed;
}

.cgx-divider--horizontal {
  display: flex;
  align-items: center;
  width: 100%;
  margin: var(--cgx-space-4) 0;
  border-top: var(--cgx-divider-size) var(--cgx-divider-style) var(--cgx-divider-color);
}

.cgx-divider--horizontal.cgx-is-with-text {
  border-top: 0;
  gap: var(--cgx-space-3);
}

.cgx-divider--horizontal.cgx-is-with-text::before,
.cgx-divider--horizontal.cgx-is-with-text::after {
  content: '';
  flex: 1;
  border-top: var(--cgx-divider-size) var(--cgx-divider-style) var(--cgx-divider-color);
}

.cgx-divider--content-left::before {
  flex: 0 0 5% !important;
}
.cgx-divider--content-right::after {
  flex: 0 0 5% !important;
}

.cgx-divider__text {
  white-space: nowrap;
  font-family: var(--cgx-font-display);
}

.cgx-divider--vertical {
  display: inline-block;
  height: 1em;
  margin: 0 var(--cgx-space-2);
  vertical-align: middle;
  border-left: var(--cgx-divider-size) var(--cgx-divider-style) var(--cgx-divider-color);
}
</style>
