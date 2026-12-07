<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import type { ColSize } from './types'

defineOptions({ name: 'CgxCol' })

const props = withDefaults(
  defineProps<{
    /** 占几格（共 24 格） */
    span?: number
    /** 左偏移几格 */
    offset?: number
    push?: number
    pull?: number
    /** 响应式：数字或 { span, offset } */
    xs?: number | ColSize
    sm?: number | ColSize
    md?: number | ColSize
    lg?: number | ColSize
    xl?: number | ColSize
    xxl?: number | ColSize
    /** 渲染成别的标签 */
    tag?: string
  }>(),
  { span: 24, tag: 'div' },
)

const { b } = useNamespace('col')

const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const

/**
 * 响应式靠 CSS 变量的链式回退实现（见下方 style 里的媒体查询）：
 *   --_span: var(--cgx-col-md, var(--cgx-col-sm, var(--cgx-col-span, 24)))
 * 这样只需给用到的断点写 inline 变量，未设置的自动沿用更小的断点，
 * 避免为 24×6 个组合生成一堆 class。
 */
const style = computed(() => {
  const out: Record<string, string> = {}

  if (props.span !== undefined) out['--cgx-col-span'] = String(props.span)
  if (props.offset !== undefined) out['--cgx-col-offset'] = String(props.offset)
  if (props.push !== undefined) out['--cgx-col-push'] = String(props.push)
  if (props.pull !== undefined) out['--cgx-col-pull'] = String(props.pull)

  for (const bp of BREAKPOINTS) {
    const v = props[bp]
    if (v === undefined) continue
    if (typeof v === 'number') {
      out[`--cgx-col-${bp}`] = String(v)
      continue
    }
    if (v.span !== undefined) out[`--cgx-col-${bp}`] = String(v.span)
    if (v.offset !== undefined) out[`--cgx-col-offset-${bp}`] = String(v.offset)
    if (v.push !== undefined) out[`--cgx-col-push-${bp}`] = String(v.push)
    if (v.pull !== undefined) out[`--cgx-col-pull-${bp}`] = String(v.pull)
  }

  return out
})

const hasResponsive = computed(() => BREAKPOINTS.some((bp) => props[bp] !== undefined))
</script>

<template>
  <component :is="tag" :class="[b(), hasResponsive && 'cgx-is-responsive']" :style="style">
    <slot />
  </component>
</template>

<style>
.cgx-col {
  --_span: var(--cgx-col-span, 24);
  --_offset: var(--cgx-col-offset, 0);

  position: relative;
  box-sizing: border-box;
  flex: 0 0 calc(var(--_span) * 100% / 24);
  max-width: calc(var(--_span) * 100% / 24);
  margin-left: calc(var(--_offset) * 100% / 24);
  padding-left: calc(var(--cgx-row-gutter-x, 0px) / 2);
  padding-right: calc(var(--cgx-row-gutter-x, 0px) / 2);
  padding-top: calc(var(--cgx-row-gutter-y, 0px) / 2);
  padding-bottom: calc(var(--cgx-row-gutter-y, 0px) / 2);
}

/* 断点顺序覆盖，形成回退链：md 没设就用 sm，sm 没设就用 span */
@media (min-width: 576px) {
  .cgx-col.cgx-is-responsive {
    --_span: var(--cgx-col-sm, var(--cgx-col-span, 24));
    --_offset: var(--cgx-col-offset-sm, var(--cgx-col-offset, 0));
  }
}

@media (min-width: 768px) {
  .cgx-col.cgx-is-responsive {
    --_span: var(--cgx-col-md, var(--cgx-col-sm, var(--cgx-col-span, 24)));
    --_offset: var(--cgx-col-offset-md, var(--cgx-col-offset-sm, var(--cgx-col-offset, 0)));
  }
}

@media (min-width: 992px) {
  .cgx-col.cgx-is-responsive {
    --_span: var(--cgx-col-lg, var(--cgx-col-md, var(--cgx-col-sm, var(--cgx-col-span, 24))));
    --_offset: var(
      --cgx-col-offset-lg,
      var(--cgx-col-offset-md, var(--cgx-col-offset-sm, var(--cgx-col-offset, 0)))
    );
  }
}

@media (min-width: 1200px) {
  .cgx-col.cgx-is-responsive {
    --_span: var(
      --cgx-col-xl,
      var(--cgx-col-lg, var(--cgx-col-md, var(--cgx-col-sm, var(--cgx-col-span, 24))))
    );
    --_offset: var(
      --cgx-col-offset-xl,
      var(--cgx-col-offset-lg, var(--cgx-col-offset-md, var(--cgx-col-offset-sm, var(--cgx-col-offset, 0))))
    );
  }
}

@media (min-width: 1600px) {
  .cgx-col.cgx-is-responsive {
    --_span: var(
      --cgx-col-xxl,
      var(--cgx-col-xl, var(--cgx-col-lg, var(--cgx-col-md, var(--cgx-col-sm, var(--cgx-col-span, 24)))))
    );
    --_offset: var(
      --cgx-col-offset-xxl,
      var(
        --cgx-col-offset-xl,
        var(--cgx-col-offset-lg, var(--cgx-col-offset-md, var(--cgx-col-offset-sm, var(--cgx-col-offset, 0))))
      )
    );
  }
}
</style>
