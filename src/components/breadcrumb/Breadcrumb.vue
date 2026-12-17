<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { BREADCRUMB_KEY } from './context'

defineOptions({ name: 'CgxBreadcrumb' })

const props = withDefaults(
  defineProps<{
    /** 分隔符 */
    separator?: string
    /** 尺寸 */
    size?: 'sm' | 'md'
  }>(),
  { separator: '/', size: 'md' },
)

const { b, m, join } = useNamespace('breadcrumb')
const { locale } = useLocale()

const order = ref<number[]>([])

provide(BREADCRUMB_KEY, {
  separator: computed(() => props.separator),
  register: (uid: number) => {
    if (!order.value.includes(uid)) order.value.push(uid)
  },
  unregister: (uid: number) => {
    const idx = order.value.indexOf(uid)
    if (idx > -1) order.value.splice(idx, 1)
  },
  isLast: (uid: number) => order.value[order.value.length - 1] === uid,
})

const classes = computed(() => join(b(), m(props.size)))
</script>

<template>
  <nav :class="classes" :aria-label="locale.breadcrumbLabel">
    <ol :class="b('list')">
      <slot />
    </ol>
  </nav>
</template>

<style>
.cgx-breadcrumb {
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
}

.cgx-breadcrumb--sm {
  font-size: var(--cgx-font-size-xs);
}

.cgx-breadcrumb__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
