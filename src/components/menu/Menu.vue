<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { MENU_CONTEXT_KEY, type MenuMode } from './context'

defineOptions({ name: 'CgxMenu' })

const props = withDefaults(
  defineProps<{
    /** 当前选中项 key（v-model） */
    modelValue?: string
    defaultActive?: string
    mode?: MenuMode
    /** 展开的子菜单 key（v-model:openKeys） */
    openKeys?: string[]
    defaultOpenKeys?: string[]
    /** 折叠（只显示图标） */
    collapsed?: boolean
    /** 手风琴：同级只展开一个 */
    accordion?: boolean
    /** 是否显示选中项的竖条指示 */
    indicator?: boolean
    /** 无背景的极简样式 */
    ghost?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    mode: 'vertical',
    collapsed: false,
    accordion: false,
    indicator: true,
    size: 'md',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', key: string): void
  (e: 'update:openKeys', keys: string[]): void
  (e: 'select', key: string): void
  (e: 'open-change', keys: string[]): void
}>()

const { b, m, is, join } = useNamespace('menu')

const innerActive = ref(props.defaultActive ?? props.modelValue ?? '')
const active = computed({
  get: () => (props.modelValue !== undefined ? props.modelValue : innerActive.value),
  set: (v: string) => {
    innerActive.value = v
  },
})

const innerOpen = ref<string[]>(props.defaultOpenKeys ?? props.openKeys ?? [])
const openKeys = computed(() =>
  props.openKeys !== undefined ? props.openKeys : innerOpen.value,
)

watch(
  () => props.openKeys,
  (v) => {
    if (v !== undefined) innerOpen.value = v
  },
)

const select = (key: string) => {
  active.value = key
  emit('update:modelValue', key)
  emit('select', key)
}

const toggleOpen = (key: string) => {
  const set = new Set(openKeys.value)
  const willOpen = !set.has(key)
  if (willOpen) {
    if (props.accordion) {
      // 手风琴：只保留同级（前缀相同）的一个
      const prefix = key.split(':').slice(0, -1).join(':')
      for (const k of [...set]) {
        if (k.split(':').slice(0, -1).join(':') === prefix) set.delete(k)
      }
    }
    set.add(key)
  } else {
    set.delete(key)
  }
  const next = [...set]
  innerOpen.value = next
  emit('update:openKeys', next)
  emit('open-change', next)
}

provide(MENU_CONTEXT_KEY, {
  mode: computed(() => props.mode),
  active,
  openKeys,
  collapsed: computed(() => !!props.collapsed),
  accordion: computed(() => !!props.accordion),
  level: ref(0),
  select,
  toggleOpen,
  isOpen: (key: string) => openKeys.value.includes(key),
})

const classes = computed(() =>
  join(
    b(),
    m(props.mode),
    m(props.size),
    is('collapsed', props.collapsed),
    is('indicator', props.indicator),
    is('ghost', props.ghost),
  ),
)
</script>

<template>
  <nav :class="classes" role="menu" :aria-orientation="mode">
    <slot />
  </nav>
</template>

<style>
.cgx-menu {
  --cgx-menu-item-height: 40px;
  display: flex;
  min-width: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
}

.cgx-menu--vertical {
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 6px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.cgx-menu--vertical.cgx-is-ghost {
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
}

.cgx-menu--horizontal {
  flex-direction: row;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.cgx-menu--sm {
  --cgx-menu-item-height: 32px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-menu--lg {
  --cgx-menu-item-height: 46px;
  font-size: var(--cgx-font-size-lg);
}
</style>
