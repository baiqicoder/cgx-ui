<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { SPLITTER_CONTEXT_KEY } from './context'

defineOptions({ name: 'CgxSplitterPanel' })

const props = withDefaults(
  defineProps<{
    /** 最小占比（%），覆盖父级默认值 */
    minSize?: number
    /** 固定尺寸（px），给了就不参与百分比计算 */
    size?: number
  }>(),
  {},
)

const { b, e, is, join } = useNamespace('splitter-panel')
const splitter = inject(SPLITTER_CONTEXT_KEY, null)

const index = ref(-1)

onMounted(() => {
  if (splitter) index.value = splitter.register()
})

const isLast = computed(
  () => !!splitter && splitter.count.value > 0 && index.value === splitter.count.value - 1,
)

const style = computed(() => {
  if (props.size !== undefined) {
    return { flex: `0 0 ${props.size}px`, width: `${props.size}px` }
  }
  const pct = splitter?.sizes.value[index.value]
  return { flex: pct === undefined ? '1 1 0' : `0 0 ${pct}%` }
})

const classes = computed(() => join(b(), is('last', isLast.value)))

const onGutterDown = (event: PointerEvent) => {
  splitter?.startDrag(index.value, event)
}
</script>

<template>
  <div :class="classes" :style="style">
    <div :class="e('content')"><slot /></div>
    <div
      v-if="splitter && !isLast"
      :class="e('gutter')"
      role="separator"
      :aria-orientation="splitter.direction.value"
      tabindex="0"
      @pointerdown="onGutterDown"
    >
      <span :class="e('handle')" aria-hidden="true" />
    </div>
  </div>
</template>

<style>
.cgx-splitter-panel {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  /* 不裁切：分割条要往外溢出一半 */
  overflow: visible;
}

.cgx-splitter-panel__content {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

.cgx-splitter-panel__gutter {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--cgx-color-surface-2);
  border-left: 1px solid var(--cgx-color-border);
  cursor: col-resize;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
  touch-action: none;
}

.cgx-splitter--horizontal .cgx-splitter-panel__gutter {
  top: 0;
  right: calc(var(--cgx-splitter-gutter) * -1);
  bottom: 0;
  width: var(--cgx-splitter-gutter);
}

.cgx-splitter--vertical .cgx-splitter-panel__gutter {
  left: 0;
  right: 0;
  bottom: calc(var(--cgx-splitter-gutter) * -1);
  height: var(--cgx-splitter-gutter);
  border-left: 0;
  border-top: 1px solid var(--cgx-color-border);
  cursor: row-resize;
}

.cgx-splitter-panel__gutter:hover {
  background: var(--cgx-color-primary-soft);
}

.cgx-splitter.cgx-is-dragging .cgx-splitter-panel__gutter {
  background: var(--cgx-color-primary-soft);
}

.cgx-splitter-panel__gutter:focus-visible {
  outline: none;
  background: var(--cgx-color-primary-soft);
}

.cgx-splitter-panel__handle {
  border-radius: var(--cgx-radius-full);
  background: var(--cgx-color-border-strong);
  pointer-events: none;
}

.cgx-splitter--horizontal .cgx-splitter-panel__handle {
  width: 2px;
  height: 22px;
}

.cgx-splitter--vertical .cgx-splitter-panel__handle {
  width: 22px;
  height: 2px;
}

.cgx-splitter-panel__gutter:hover .cgx-splitter-panel__handle,
.cgx-splitter.cgx-is-dragging .cgx-splitter-panel__handle {
  background: var(--cgx-color-primary);
}
</style>
