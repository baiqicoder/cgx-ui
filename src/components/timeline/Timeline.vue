<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxTimeline' })

const props = withDefaults(
  defineProps<{
    /** 时间线节点是否反序排列 */
    reverse?: boolean
    /** 是否显示时间列 */
    timeLabel?: boolean
    /** 交替显示在两侧（宽屏） */
    alternate?: boolean
    /** 节点线条样式 */
    lineStyle?: 'solid' | 'dashed' | 'dotted'
  }>(),
  { lineStyle: 'solid' },
)

const { b, m, is, join } = useNamespace('timeline')

const classes = computed(() =>
  join(b(), m(props.lineStyle), is('reverse', props.reverse), is('alternate', props.alternate)),
)
</script>

<template>
  <ul :class="classes">
    <slot />
  </ul>
</template>

<style>
.cgx-timeline {
  --cgx-timeline-line: var(--cgx-color-border);
  --cgx-timeline-line-style: solid;

  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.cgx-timeline.cgx-timeline--dashed {
  --cgx-timeline-line-style: dashed;
}
.cgx-timeline.cgx-timeline--dotted {
  --cgx-timeline-line-style: dotted;
}

.cgx-timeline.cgx-is-reverse {
  flex-direction: column-reverse;
}
</style>
