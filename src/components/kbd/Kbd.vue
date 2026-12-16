<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxKbd' })

const props = withDefaults(
  defineProps<{
    /** 一组按键：数组里每个元素单独一个键帽，中间用 separator 连起来 */
    keys?: string[]
    /** 组合键分隔符 */
    separator?: string
    size?: 'sm' | 'md' | 'lg'
    /** 键帽内边距更宽松一点（长文案用） */
    wide?: boolean
  }>(),
  { size: 'md', separator: ' + ', wide: false },
)

const { b, e, m, is, join } = useNamespace('kbd')

const classes = computed(() => join(b(), m(props.size), is('wide', props.wide)))
</script>

<template>
  <span :class="classes">
    <template v-if="keys?.length">
      <template v-for="(k, i) in keys" :key="i">
        <kbd :class="e('cap')">{{ k }}</kbd>
        <span v-if="i < keys.length - 1" :class="e('sep')" aria-hidden="true">{{ separator }}</span>
      </template>
    </template>
    <kbd v-else :class="e('cap')"><slot /></kbd>
  </span>
</template>

<style>
.cgx-kbd {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--cgx-font-body);
  vertical-align: baseline;
}

.cgx-kbd__cap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.6em;
  padding: 1px 6px;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--cgx-font-size-xs);
  line-height: 1.5;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-bottom-width: 2px;
  border-radius: var(--cgx-radius-sm);
  box-shadow: var(--cgx-shadow-xs, none);
  white-space: nowrap;
}

.cgx-kbd--sm .cgx-kbd__cap {
  padding: 0 4px;
  font-size: 10px;
}

.cgx-kbd--lg .cgx-kbd__cap {
  padding: 3px 9px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-kbd.cgx-is-wide .cgx-kbd__cap {
  padding: 1px 10px;
}

.cgx-kbd__sep {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  user-select: none;
}
</style>
